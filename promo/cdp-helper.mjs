import path from 'node:path';
import { spawn } from 'node:child_process';

export const CHROME_HEADLESS_BIN = path.join(
  process.env.LOCALAPPDATA,
  'ms-playwright',
  'chromium_headless_shell-1255',
  'chrome-headless-shell-win64',
  'chrome-headless-shell.exe'
);

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function waitForHttp(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {}
    await sleep(200);
  }
  throw new Error(`Timeout waiting for ${url}`);
}

export class CDPClient {
  constructor(wsUrl, defaultSessionId = null) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.sessionId = defaultSessionId;
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }

  async send(method, params = {}, sessionId = this.sessionId) {
    await this.ready;
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
      this.ws.send(JSON.stringify(payload));
    });
  }

  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

export async function launchHeadlessSession({ port = 9335, width = 1440, height = 900 } = {}) {
  const proc = spawn(
    CHROME_HEADLESS_BIN,
    [
      `--remote-debugging-port=${port}`,
      '--no-sandbox',
      '--autoplay-policy=no-user-gesture-required',
      `--window-size=${width},${height}`,
      '--hide-scrollbars',
      'about:blank'
    ],
    { stdio: 'ignore' }
  );

  await waitForHttp(`http://127.0.0.1:${port}/json/version`);
  const ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const target = list.find((t) => t.type === 'page') || list[0];
  if (!target?.id) {
    proc.kill();
    throw new Error('No page target available');
  }

  const cdp = new CDPClient(ver.webSocketDebuggerUrl);
  await cdp.send('Target.activateTarget', { targetId: target.id }, null);
  const { sessionId } = await cdp.send(
    'Target.attachToTarget',
    { targetId: target.id, flatten: true },
    null
  );
  cdp.sessionId = sessionId;

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Page.bringToFront');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false
  });

  return { proc, cdp, targetId: target.id };
}

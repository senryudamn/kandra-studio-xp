import test from 'node:test';
import assert from 'node:assert/strict';
import { collectDownstreamTargets, onRequestPost } from '../functions/api/trakteer-webhook.js';

test('collectDownstreamTargets keeps KDR Pro codes isolated inside Kandra Studio', () => {
  const env = {
    URAIPELAN_WEBHOOK_URL: 'https://uraipelan.workers.dev/api/trakteer/webhook',
    SKRIPKIT_WEBHOOK_URL: 'https://skripkit.pages.dev/api/trakteer-webhook'
  };

  assert.deepEqual(collectDownstreamTargets(env, 'KDR-AB12CD aktifkan pro'), []);
  assert.deepEqual(collectDownstreamTargets(env, 'URAI-9988AA semangat'), [
    'https://uraipelan.workers.dev/api/trakteer/webhook'
  ]);
  assert.deepEqual(collectDownstreamTargets(env, 'SKRP-1122BB'), [
    'https://skripkit.pages.dev/api/trakteer-webhook'
  ]);
  assert.deepEqual(collectDownstreamTargets(env, 'Kopi pagi untuk kreator'), [
    'https://uraipelan.workers.dev/api/trakteer/webhook',
    'https://skripkit.pages.dev/api/trakteer-webhook'
  ]);
});

test('onRequestPost forwards URAI tips via waitUntil without breaking Kandra ignored response', async () => {
  const forwarded = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    forwarded.push({ url, token: init.headers['X-Webhook-Token'], body: init.body });
    return new Response(JSON.stringify({ status: 'success' }), { status: 200 });
  };

  const pending = [];
  try {
    const req = new Request('https://kandra-studio-xp.pages.dev/api/trakteer-webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Token': 'trhook-test-123'
      },
      body: JSON.stringify({
        type: 'tip',
        supporter_name: 'Sinta',
        supporter_message: 'URAI-AB12CD pelan-pelan ya',
        price: 5000,
        quantity: 1
      })
    });

    const res = await onRequestPost({
      request: req,
      env: {
        TRAKTEER_WEBHOOK_TOKEN: 'trhook-test-123',
        URAIPELAN_WEBHOOK_URL: 'https://uraipelan.workers.dev/api/trakteer/webhook',
        SKRIPKIT_WEBHOOK_URL: 'https://skripkit.pages.dev/api/trakteer-webhook'
      },
      waitUntil: (promise) => pending.push(promise)
    });

    await Promise.all(pending);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.ignored, true);
    assert.equal(forwarded.length, 1);
    assert.equal(forwarded[0].url, 'https://uraipelan.workers.dev/api/trakteer/webhook');
    assert.equal(forwarded[0].token, 'trhook-test-123');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

import QRCode from 'qrcode';

const VALID_KINDS = new Set(['track', 'album', 'playlist', 'episode', 'show', 'artist']);

/**
 * Validates and normalizes an optional Spotify link into a compact URL for cleaner QR codes.
 */
export function parseSpotifyUrl(rawInput = '') {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    return { valid: true, normalizedUrl: '', kind: '', id: '', error: '' };
  }

  // Support Spotify URI scheme: spotify:track:4cOdK2wGLETKBW3PvgPWqT
  const uriMatch = /^spotify:(track|album|playlist|episode|show|artist):([A-Za-z0-9]{10,})$/i.exec(trimmed);
  if (uriMatch) {
    const kind = uriMatch[1].toLowerCase();
    const id = uriMatch[2];
    return {
      valid: true,
      normalizedUrl: `https://open.spotify.com/${kind}/${id}`,
      kind,
      id,
      error: ''
    };
  }

  let candidate = trimmed;
  if (/^(open\.spotify\.com|spotify\.link)\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      kind: '',
      id: '',
      error: 'Format link tidak valid. Tempel link dari tombol Share di Spotify.'
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (host === 'spotify.link' || host === 'spoti.fi') {
    const pathClean = parsed.pathname.replace(/\/+$/, '');
    if (pathClean.length > 1) {
      return {
        valid: true,
        normalizedUrl: `https://${host}${pathClean}`,
        kind: 'shortlink',
        id: pathClean.slice(1),
        error: ''
      };
    }
  }

  if (host !== 'open.spotify.com' && host !== 'play.spotify.com') {
    return {
      valid: false,
      normalizedUrl: '',
      kind: '',
      id: '',
      error: 'Gunakan link Spotify resmi (open.spotify.com/... atau spotify.link/...).'
    };
  }

  const parts = parsed.pathname.split('/').filter(Boolean);
  const offset = parts[0] && /^intl-[a-z-]+$/i.test(parts[0]) ? 1 : 0;
  const kind = (parts[offset] || '').toLowerCase();
  const id = parts[offset + 1] || '';

  if (!VALID_KINDS.has(kind) || !/^[A-Za-z0-9]{10,}$/.test(id)) {
    return {
      valid: false,
      normalizedUrl: '',
      kind: '',
      id: '',
      error: 'Link Spotify harus menuju lagu, album, atau playlist (contoh: /track/...).'
    };
  }

  return {
    valid: true,
    normalizedUrl: `https://open.spotify.com/${kind}/${id}`,
    kind,
    id,
    error: ''
  };
}

/**
 * Fetches track/playlist title cleanly via keyless Spotify oEmbed endpoint.
 */
export async function fetchSpotifyTrackMeta(rawUrl, fetchImpl = globalThis.fetch) {
  const parsed = parseSpotifyUrl(rawUrl);
  if (!parsed.valid || !parsed.normalizedUrl || typeof fetchImpl !== 'function') {
    return { ok: false, title: '', normalizedUrl: parsed.normalizedUrl || '' };
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;

  try {
    const endpoint = `https://open.spotify.com/oembed?url=${encodeURIComponent(parsed.normalizedUrl)}`;
    const res = await fetchImpl(endpoint, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) return { ok: false, title: '', normalizedUrl: parsed.normalizedUrl };
    const data = await res.json();
    const title = typeof data?.title === 'string' ? data.title.trim() : '';
    return {
      ok: Boolean(title),
      title,
      normalizedUrl: parsed.normalizedUrl
    };
  } catch {
    return { ok: false, title: '', normalizedUrl: parsed.normalizedUrl };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function drawSpotifyLogoMark(ctx, cx, cy, r) {
  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  [
    { dy: -0.22, span: 0.56, lw: 0.16, arch: 0.24 },
    { dy: 0.08, span: 0.46, lw: 0.14, arch: 0.19 },
    { dy: 0.34, span: 0.34, lw: 0.12, arch: 0.14 }
  ].forEach((arc) => {
    ctx.lineWidth = Math.max(1.5, r * arc.lw);
    ctx.beginPath();
    ctx.moveTo(cx - r * arc.span, cy + r * arc.dy);
    ctx.quadraticCurveTo(
      cx + r * 0.04,
      cy + r * (arc.dy - arc.arch),
      cx + r * arc.span,
      cy + r * (arc.dy + 0.06)
    );
    ctx.stroke();
  });
  ctx.restore();
}

function drawWrappedCardTitle(ctx, text, x, y, maxW, lineH, maxLines = 2) {
  const words = String(text || 'SPOTIFY TRACK')
    .trim()
    .split(/\s+/);
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const test = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(test).width <= maxW || !current) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(' ');
        current = rest;
        break;
      }
    }
  }
  if (current) lines.push(current);

  const visible = lines.slice(0, maxLines);
  if (visible.length === maxLines) {
    let last = visible[maxLines - 1];
    while (ctx.measureText(last).width > maxW && last.length > 3) {
      last = `${last.slice(0, -4)}...`;
    }
    visible[maxLines - 1] = last;
  }

  visible.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineH, maxW);
  });
  return visible.length;
}

function drawScannableQrBox(ctx, url, qx, qy, qSize) {
  let qr;
  try {
    qr = QRCode.create(url, { errorCorrectionLevel: 'M' });
  } catch {
    return;
  }
  const modules = qr.modules;
  const count = modules.size;
  const quiet = 2;
  const cell = Math.max(1, Math.floor(qSize / (count + quiet * 2)));
  const totalPx = cell * (count + quiet * 2);
  const ox = Math.round(qx + (qSize - totalPx) * 0.5);
  const oy = Math.round(qy + (qSize - totalPx) * 0.5);

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qx, qy, qSize, qSize);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = Math.max(1, Math.round(qSize * 0.015));
  ctx.strokeRect(qx, qy, qSize, qSize);

  ctx.fillStyle = '#090d16';
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (modules.get(r, c)) {
        ctx.fillRect(ox + (c + quiet) * cell, oy + (r + quiet) * cell, cell, cell);
      }
    }
  }
  ctx.restore();
}

/**
 * Draws a crisp "NOW PLAYING" card with real scannable Spotify QR code & wave bars.
 */
export function drawSpotifyNowPlayingCard(ctx, x, y, w, h, { url, title }) {
  const parsed = parseSpotifyUrl(url);
  if (!parsed.valid || !parsed.normalizedUrl) return;

  ctx.save();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(2, Math.round(h * 0.018));
  ctx.strokeRect(x, y, w, h);

  const pad = Math.round(h * 0.1);
  const qrSize = Math.max(64, h - pad * 2);
  const qrX = x + w - pad - qrSize;
  const qrY = y + Math.round((h - qrSize) * 0.5);

  // Scannable QR Code on right
  drawScannableQrBox(ctx, parsed.normalizedUrl, qrX, qrY, qrSize);

  const contentX = x + pad;
  const contentW = Math.max(120, qrX - contentX - pad);

  // Top Pill "NOW PLAYING:" + circular play icon
  const pillH = Math.max(20, Math.round(h * 0.22));
  const pillW = Math.min(contentW * 0.62, Math.round(pillH * 5.2));
  ctx.fillStyle = '#4a6f9c';
  ctx.beginPath();
  ctx.roundRect(contentX, y + pad, pillW, pillH, Math.round(pillH * 0.24));
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.max(10, Math.round(pillH * 0.54))}px "Space Mono", monospace`;
  ctx.textBaseline = 'middle';
  ctx.fillText('NOW PLAYING:', contentX + Math.round(pillH * 0.35), y + pad + pillH * 0.53);

  const playR = Math.round(pillH * 0.45);
  const playCx = contentX + contentW - playR;
  const playCy = y + pad + pillH * 0.5;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(playCx, playCy, playR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(playCx - playR * 0.26, playCy - playR * 0.38);
  ctx.lineTo(playCx + playR * 0.44, playCy);
  ctx.lineTo(playCx - playR * 0.26, playCy + playR * 0.38);
  ctx.closePath();
  ctx.fill();

  // Song Title / Artist Line
  const songLabel = String(title || '').trim() || 'SPOTIFY TRACK';
  const titleFontPx = Math.max(13, Math.round(h * 0.165));
  ctx.fillStyle = '#0f172a';
  ctx.textBaseline = 'top';
  ctx.font = `900 ${titleFontPx}px "Bahnschrift", "Trebuchet MS", sans-serif`;
  const titleY = y + pad + pillH + Math.round(h * 0.08);
  const lineH = Math.round(titleFontPx * 1.15);
  const maxLines = contentW < 340 ? 1 : 2;
  drawWrappedCardTitle(ctx, songLabel.toUpperCase(), contentX, titleY, contentW, lineH, maxLines);

  // Bottom Row: Spotify Emblem + Audio Wave Bars Motif + Scan hint
  const emblemR = Math.max(9, Math.round(h * 0.11));
  const emblemCx = contentX + emblemR;
  const emblemCy = y + h - pad - emblemR;
  drawSpotifyLogoMark(ctx, emblemCx, emblemCy, emblemR);

  const barsStartX = emblemCx + emblemR + Math.round(h * 0.075);
  const barHeights = [0.28, 0.55, 0.42, 0.88, 0.5, 0.95, 0.62, 0.34, 0.78, 0.46, 0.85, 0.52, 0.68, 0.3];
  const barW = Math.max(2, Math.round(h * 0.022));
  const barGap = Math.max(2, Math.round(barW * 0.9));
  const maxBarH = Math.round(emblemR * 1.75);
  ctx.fillStyle = '#0f172a';
  barHeights.forEach((ratio, i) => {
    const bx = barsStartX + i * (barW + barGap);
    if (bx + barW > qrX - pad) return;
    const bh = Math.max(4, Math.round(maxBarH * ratio));
    ctx.beginPath();
    ctx.roundRect(bx, emblemCy - bh * 0.5, barW, bh, barW * 0.5);
    ctx.fill();
  });

  const hintX = barsStartX + barHeights.length * (barW + barGap) + Math.round(h * 0.08);
  if (qrX - hintX > 110) {
    ctx.fillStyle = '#475569';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.max(9, Math.round(h * 0.082))}px "Space Mono", monospace`;
    ctx.fillText('SCAN QR SPOTIFY', hintX, emblemCy);
  }

  ctx.restore();
}

/**
 * Extends any rendered photobooth/strip canvas cleanly with a bottom Spotify Now Playing QR strip.
 */
export function appendSpotifyFooterCanvas(sourceCanvas, spotifyConfig = {}) {
  if (!sourceCanvas || !spotifyConfig?.url) return sourceCanvas;
  const parsed = parseSpotifyUrl(spotifyConfig.url);
  if (!parsed.valid || !parsed.normalizedUrl) return sourceCanvas;

  const w = sourceCanvas.width;
  const oldH = sourceCanvas.height;
  const footerH = Math.max(152, Math.round(w * 0.165));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = oldH + footerH;
  if (Array.isArray(sourceCanvas._slotRects)) {
    out._slotRects = sourceCanvas._slotRects;
  }

  const ctx = out.getContext('2d');
  ctx.drawImage(sourceCanvas, 0, 0);

  // Crisp archival paper dock below the main frame
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(0, oldH, w, footerH);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, oldH, w, 3);

  const padX = Math.max(16, Math.round(w * 0.032));
  const padY = Math.max(12, Math.round(footerH * 0.095));
  drawSpotifyNowPlayingCard(ctx, padX, oldH + padY, w - padX * 2, footerH - padY * 2, {
    url: parsed.normalizedUrl,
    title: spotifyConfig.title || ''
  });

  return out;
}

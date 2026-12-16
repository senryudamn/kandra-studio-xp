const DEFAULT_MIN_AMOUNT_IDR = 5000;
const PRO_DURATION_MS = 24 * 60 * 60 * 1000; // 24 jam

export function collectDownstreamTargets(env, supporterMessage) {
  const targets = [];
  const msg = String(supporterMessage || '');
  const hasKdrCode = /\bKDR-[A-Z0-9]{6}\b/i.test(msg);

  // Jangan pernah meneruskan kode sesi KDR Pro ke aplikasi lain
  if (hasKdrCode) {
    return targets;
  }

  const hasUraiCode = /\bURAI-[A-Z0-9]{4,8}\b/i.test(msg);
  const hasSkrpCode = /\bSKRP-[A-Z0-9]{4,8}\b/i.test(msg);
  const isSpecificOther = hasUraiCode || hasSkrpCode;

  const uraiUrl = String(env.URAIPELAN_WEBHOOK_URL || '').trim();
  const skripkitUrl = String(env.SKRIPKIT_WEBHOOK_URL || '').trim();

  if (uraiUrl && (!isSpecificOther || hasUraiCode)) {
    targets.push(uraiUrl);
  }
  if (skripkitUrl && (!isSpecificOther || hasSkrpCode)) {
    targets.push(skripkitUrl);
  }

  const extraRaw = String(env.EXTRA_TRAKTEER_WEBHOOK_URLS || '').trim();
  if (extraRaw) {
    for (const part of extraRaw.split(',')) {
      const cleaned = part.trim();
      if (cleaned.startsWith('https://') && !targets.includes(cleaned)) {
        targets.push(cleaned);
      }
    }
  }

  return targets;
}

async function forwardDownstreamWebhooks(context, rawBody, incomingToken, supporterMessage) {
  const targets = collectDownstreamTargets(context.env || {}, supporterMessage);
  if (targets.length === 0) return;

  const jobs = Promise.allSettled(
    targets.map((targetUrl) =>
      fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Token': incomingToken
        },
        body: rawBody
      })
    )
  );

  if (typeof context.waitUntil === 'function') {
    context.waitUntil(jobs);
  } else {
    await jobs;
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function base64UrlEncode(input) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function getGoogleAccessToken(clientEmail, rawPrivateKey) {
  const pem = rawPrivateKey
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');

  const binary = atob(pem);
  const keyBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    keyBytes[i] = binary.charCodeAt(i);
  }

  const privateKey = await crypto.subtle.importKey(
    'pkcs8',
    keyBytes.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: clientEmail,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600
    })
  );

  const signingInput = `${header}.${claim}`;
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    privateKey,
    new TextEncoder().encode(signingInput)
  );
  const jwt = `${signingInput}.${base64UrlEncode(signature)}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });

  if (!tokenRes.ok) {
    throw new Error(`Google OAuth gagal: ${await tokenRes.text()}`);
  }
  const tokenData = await tokenRes.json();
  return tokenData.access_token;
}

// Tolak akses GET langsung dari browser
export async function onRequestGet() {
  return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    // Fail-closed: TRAKTEER_WEBHOOK_TOKEN wajib diset di Cloudflare Pages Environment
    const expectedToken = String(env.TRAKTEER_WEBHOOK_TOKEN || '').trim();
    if (!expectedToken) {
      return jsonResponse({ ok: false, error: 'TRAKTEER_WEBHOOK_TOKEN not configured' }, 500);
    }

    // Verifikasi header resmi Trakteer: X-Webhook-Token
    const incomingToken = String(request.headers.get('X-Webhook-Token') || '').trim();
    if (!incomingToken || !timingSafeEqual(incomingToken, expectedToken)) {
      return jsonResponse({ ok: false, error: 'Invalid X-Webhook-Token' }, 401);
    }

    const rawBody = await request.text();
    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload' }, 400);
    }

    // Parsing field resmi payload Tip Event Trakteer
    const txId = String(payload.transaction_id || payload.id || '').trim();
    const supporterName = String(payload.supporter_name || 'Supporter').trim().slice(0, 60);
    const supporterMessage = String(payload.supporter_message || payload.message || '');
    const unitName = String(payload.unit || 'Unit').trim().slice(0, 40);
    const quantity = Number(payload.quantity || 1);
    const price = Number(payload.price ?? payload.amount ?? 0);
    const netAmount = Number(payload.net_amount ?? price);
    const minAmount = Math.max(1000, Number(env.PRO_MIN_AMOUNT_IDR || DEFAULT_MIN_AMOUNT_IDR));

    const codeMatch = supporterMessage.match(/\b(KDR-[A-Z0-9]{6})\b/i);

    // Loloskan "Send Webhook Test" atau traktiran aplikasi lain (URAI-/SKRP-/umum)
    // tanpa mengubah alur Kandra Pro
    if (!codeMatch) {
      await forwardDownstreamWebhooks(context, rawBody, incomingToken, supporterMessage);
      return jsonResponse({
        ok: true,
        ignored: true,
        reason: 'No KDR code found in supporter_message'
      });
    }

    if (!txId || !Number.isFinite(price) || price < minAmount) {
      return jsonResponse({
        ok: true,
        ignored: true,
        reason: `Minimum amount Rp${minAmount} required (received Rp${price})`
      });
    }

    const code = codeMatch[1].toUpperCase();
    const projectId = env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID;
    if (!projectId || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
      return jsonResponse({ ok: false, error: 'Firebase service account not configured' }, 500);
    }

    const accessToken = await getGoogleAccessToken(
      env.FIREBASE_CLIENT_EMAIL,
      env.FIREBASE_PRIVATE_KEY
    );

    const nowMs = Date.now();
    const expiresAtMs = nowMs + PRO_DURATION_MS;
    const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/pro_passes/${encodeURIComponent(code)}`;

    const firestoreRes = await fetch(docUrl, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fields: {
          active: { booleanValue: true },
          code: { stringValue: code },
          source: { stringValue: 'trakteer' },
          unit: { stringValue: unitName },
          quantity: { integerValue: String(Math.max(1, Math.round(quantity))) },
          amount: { integerValue: String(Math.round(price)) },
          netAmount: { integerValue: String(Math.round(Number.isFinite(netAmount) ? netAmount : price)) },
          donatorName: { stringValue: supporterName },
          transactionId: { stringValue: txId.slice(0, 80) },
          createdAtMs: { integerValue: String(nowMs) },
          expiresAtMs: { integerValue: String(expiresAtMs) },
          expiresAt: { timestampValue: new Date(expiresAtMs).toISOString() }
        }
      })
    });

    if (!firestoreRes.ok) {
      throw new Error(`Firestore write failed: ${await firestoreRes.text()}`);
    }

    return jsonResponse({ ok: true, provider: 'trakteer', activated: code, expiresAtMs });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || 'Internal Server Error' }, 500);
  }
}

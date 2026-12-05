const MIN_AMOUNT_IDR = 5000;
const PRO_DURATION_MS = 24 * 60 * 60 * 1000; // 24 jam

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
  let bytes;
  if (typeof input === 'string') {
    bytes = new TextEncoder().encode(input);
  } else {
    bytes = new Uint8Array(input);
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmacSha256Hex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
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

// Tolak akses GET langsung dari browser agar endpoint tidak mudah dipantau
export async function onRequestGet() {
  return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    // Fail-closed: kedua secret wajib ada di Cloudflare Environment
    if (!env.SAWERIA_WEBHOOK_SECRET || !env.SAWERIA_STREAM_KEY) {
      return jsonResponse({ ok: false, error: 'Server security configuration incomplete' }, 500);
    }

    const rawBody = await request.text();
    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload' }, 400);
    }

    // LAPIS 1: Verifikasi URL ?secret=...
    const url = new URL(request.url);
    const urlSecret = url.searchParams.get('secret') || '';
    if (!timingSafeEqual(urlSecret, env.SAWERIA_WEBHOOK_SECRET)) {
      return jsonResponse({ ok: false, error: 'Unauthorized' }, 401);
    }

    // LAPIS 2: WAJIB verifikasi tanda tangan HMAC-SHA256 asli dari Saweria
    const sigHeader = (request.headers.get('Saweria-Callback-Signature') || '')
      .trim()
      .toLowerCase();

    if (!sigHeader) {
      return jsonResponse({ ok: false, error: 'Missing Saweria signature' }, 401);
    }

    const expectedRaw = await hmacSha256Hex(env.SAWERIA_STREAM_KEY, rawBody);
    const fieldsStr = `${payload.version || ''}${payload.id || ''}${payload.amount_raw ?? ''}${payload.donator_name || ''}${payload.donator_email || ''}`;
    const expectedFields = await hmacSha256Hex(env.SAWERIA_STREAM_KEY, fieldsStr);

    const isSignatureValid =
      timingSafeEqual(sigHeader, expectedRaw) || timingSafeEqual(sigHeader, expectedFields);

    if (!isSignatureValid) {
      return jsonResponse({ ok: false, error: 'Invalid Saweria signature' }, 401);
    }

    // Validasi payload transaksi Saweria
    const txId = String(payload.id || '').trim();
    const amount = Number(payload.amount_raw ?? payload.amount ?? 0);
    const message = String(payload.message || '');
    const codeMatch = message.match(/\b(KDR-[A-Z0-9]{6})\b/i);

    // Loloskan notifikasi tes Saweria (200 OK) tanpa mengaktifkan kode apa pun
    if (!codeMatch) {
      return jsonResponse({
        ok: true,
        ignored: true,
        reason: 'No KDR code found in message'
      });
    }

    if (!txId || !Number.isFinite(amount) || amount < MIN_AMOUNT_IDR) {
      return jsonResponse({
        ok: true,
        ignored: true,
        reason: `Minimum amount Rp${MIN_AMOUNT_IDR} required`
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
          amount: { integerValue: String(Math.round(amount)) },
          donatorName: { stringValue: String(payload.donator_name || 'Supporter').slice(0, 60) },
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

    return jsonResponse({ ok: true, activated: code, expiresAtMs });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || 'Internal Server Error' }, 500);
  }
}
const MIN_AMOUNT_IDR = 5000;
const PRO_DURATION_MS = 24 * 60 * 60 * 1000; // 24 jam

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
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

export async function onRequestGet() {
  return jsonResponse({ ok: true, service: 'Kandra Studio Saweria Webhook Active' });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const rawBody = await request.text();
    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ ok: false, error: 'Payload bukan JSON valid' }, 400);
    }

    // Verifikasi keamanan via URL ?secret=... ATAU header Saweria-Callback-Signature
    const url = new URL(request.url);
    const urlSecret = url.searchParams.get('secret') || '';
    const sigHeader = (request.headers.get('Saweria-Callback-Signature') || '').toLowerCase();

    let authorized = false;
    if (env.SAWERIA_WEBHOOK_SECRET && urlSecret === env.SAWERIA_WEBHOOK_SECRET) {
      authorized = true;
    }
    if (!authorized && env.SAWERIA_STREAM_KEY && sigHeader) {
      const expectedRaw = await hmacSha256Hex(env.SAWERIA_STREAM_KEY, rawBody);
      const fieldsStr = `${payload.version || ''}${payload.id || ''}${payload.amount_raw || ''}${payload.donator_name || ''}${payload.donator_email || ''}`;
      const expectedFields = await hmacSha256Hex(env.SAWERIA_STREAM_KEY, fieldsStr);
      if (sigHeader === expectedRaw || sigHeader === expectedFields) {
        authorized = true;
      }
    }
    if (!env.SAWERIA_WEBHOOK_SECRET && !env.SAWERIA_STREAM_KEY) {
      authorized = true;
    }

    if (!authorized) {
      return jsonResponse({ ok: false, error: 'Unauthorized webhook signature' }, 401);
    }

    const amount = Number(payload.amount_raw ?? payload.amount ?? 0);
    const message = String(payload.message || '');
    const codeMatch = message.match(/\b(KDR-[A-Z0-9]{6})\b/i);

    // Biarkan tes webhook Saweria tetap lolos 200 OK meski belum berisi kode KDR
    if (!codeMatch) {
      return jsonResponse({
        ok: true,
        ignored: true,
        reason: 'Tidak ditemukan kode KDR-XXXXXX pada pesan donasi.'
      });
    }

    if (amount < MIN_AMOUNT_IDR) {
      return jsonResponse({
        ok: true,
        ignored: true,
        reason: `Nominal Rp${amount} di bawah minimal Rp${MIN_AMOUNT_IDR}.`
      });
    }

    const code = codeMatch[1].toUpperCase();
    const projectId = env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID;
    if (!projectId || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
      return jsonResponse({ ok: false, error: 'Env Firebase Service Account belum lengkap.' }, 500);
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
          transactionId: { stringValue: String(payload.id || '') },
          createdAtMs: { integerValue: String(nowMs) },
          expiresAtMs: { integerValue: String(expiresAtMs) },
          expiresAt: { timestampValue: new Date(expiresAtMs).toISOString() }
        }
      })
    });

    if (!firestoreRes.ok) {
      throw new Error(`Gagal menulis Firestore: ${await firestoreRes.text()}`);
    }

    return jsonResponse({ ok: true, activated: code, expiresAtMs });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || 'Server error' }, 500);
  }
}
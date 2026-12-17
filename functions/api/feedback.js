const maxBytes = 16 * 1024;
const providers = {
  turnstile: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
  resend: 'https://api.resend.com/emails',
};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const domainLabel = /^[\p{L}\p{N}][\p{L}\p{N}\p{M}-]*(?<!-)$/u;

function validAddress(address) {
  const [local, domain, extra] = address.split('@');
  if (extra !== undefined || !domain?.includes('.')) return false;
  return (
    local.split('.').every((part) => /^[^\s\p{Cc},;<>":()\\[\]]+$/u.test(part)) &&
    domain.split('.').every((label) => domainLabel.test(label))
  );
}

function reply(status, body = { ok: false }) {
  // Pages applies _headers only to static assets.
  const headers = {
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
    'Strict-Transport-Security': 'max-age=31536000',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
  };
  if (status === 405) headers.Allow = 'GET, POST';
  return Response.json(body, { status, headers });
}

// Best-effort per-location limit. The Pages Cache API does not provide atomic increments.
async function retryAfter(request, secret) {
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip || !globalThis.caches) return 0;
  const now = Math.floor(Date.now() / 1000);
  const minute = Math.floor(now / 60);
  const remaining = 60 - (now % 60);
  try {
    // Rotate the identifier each minute and keep IP addresses out of cache keys.
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const hash = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(`algoatlas-feedback:${minute}:${ip}`),
    );
    const id = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join(
      '',
    );
    const cache = await caches.open('feedback-limits');
    const url = new URL('/api/feedback/' + id, request.url).href;
    const entry = await cache.match(url);
    const count = entry ? Number(await entry.text()) : 0;
    if (count >= 5) return remaining;
    await cache.put(
      url,
      new Response(String(count + 1), {
        headers: { 'Cache-Control': 'max-age=' + remaining },
      }),
    );
  } catch {
    // Cache outages must not disable verified feedback. Siteverify is still mandatory.
    console.warn('Feedback rate limit cache unavailable');
  }
  return 0;
}

function validFeedback(data) {
  if (!data || typeof data !== 'object') return false;
  const { id, message, page, rating, token } = data;
  return (
    typeof id === 'string' &&
    uuid.test(id) &&
    typeof page === 'string' &&
    page.length <= 160 &&
    /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(page) &&
    typeof token === 'string' &&
    token.length <= 2048 &&
    token.trim() !== '' &&
    typeof message === 'string' &&
    message.length <= 2000 &&
    (rating === null || (Number.isInteger(rating) && rating >= 1 && rating <= 5)) &&
    (rating !== null || message.trim() !== '')
  );
}

async function postJson(provider, payload, headers = {}) {
  let response;
  try {
    response = await fetch(providers[provider], {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(payload),
      // Older Workers runtimes reject redirect: 'error' before sending the request.
      // Return redirects to the non-2xx check without forwarding credentials.
      redirect: 'manual',
      signal: AbortSignal.timeout(6000),
    });
    if (response.ok) return await response.json();
    console.error('Feedback provider rejected request', { provider, status: response.status });
  } catch {
    // Error messages and response bodies may contain private data.
    console.error('Feedback provider failed', { provider, stage: response ? 'decode' : 'fetch' });
  }
  return null;
}

export async function onRequest({ request, env }) {
  if (request.method !== 'GET' && request.method !== 'POST') return reply(405);
  const siteKey = env.PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.FEEDBACK_FROM_EMAIL?.trim() ?? '';
  const recipient = env.FEEDBACK_TO_EMAIL?.trim() ?? '';
  if (!siteKey || !secret || !apiKey || !validAddress(from) || !validAddress(recipient)) {
    return reply(503);
  }
  if (request.method === 'GET') return reply(200, { siteKey });

  const url = new URL(request.url);
  if (request.headers.get('Origin') !== url.origin) return reply(403);
  const type = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') return reply(415);
  if (Number(request.headers.get('Content-Length')) > maxBytes) return reply(413);
  if (!request.body) return reply(400);

  let data;
  try {
    // Bound the bytes actually received, including requests without Content-Length.
    const bytes = new Uint8Array(maxBytes);
    let size = 0;
    for await (const chunk of request.body) {
      if (size + chunk.byteLength > maxBytes) return reply(413);
      bytes.set(chunk, size);
      size += chunk.byteLength;
    }
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size)));
  } catch {
    return reply(400);
  }
  if (!validFeedback(data)) return reply(400);

  const wait = await retryAfter(request, secret);
  if (wait) {
    const response = reply(429);
    response.headers.set('Retry-After', String(wait));
    return response;
  }

  const verified = await postJson('turnstile', { secret, response: data.token });
  if (!verified) return reply(502);
  if (verified.success !== true) {
    const codes = verified['error-codes'];
    if (Array.isArray(codes) && codes.includes('invalid-input-secret')) {
      console.error('Feedback Turnstile secret rejected');
    }
    return reply(403);
  }
  if (verified.action !== 'feedback' || verified.hostname !== url.hostname) {
    console.warn('Feedback Turnstile action or hostname mismatch');
    return reply(403);
  }

  const rating = data.rating === null ? 'Unrated' : `${data.rating}/5 stars`;
  const sent = await postJson(
    'resend',
    {
      from,
      to: [recipient],
      subject: 'AlgoAtlas feedback',
      text: [`Page · ${data.page}`, rating, '', data.message.trim() || 'No comment'].join('\n'),
    },
    {
      Authorization: `Bearer ${apiKey}`,
      // Pages rejects JSON import attributes. The Node tests check this against package.json.
      'User-Agent': 'AlgoAtlas/1.1.1',
      'Idempotency-Key': `algoatlas-feedback/${data.id}`,
    },
  );
  if (typeof sent?.id !== 'string' || !sent.id.trim()) return reply(502);
  return reply(200, { ok: true });
}

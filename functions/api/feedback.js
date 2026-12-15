const maxBytes = 16 * 1024;
const providers = {
  turnstile: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
  resend: 'https://api.resend.com/emails',
};
const singleAddress = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function reply(status, body = { ok: false }) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (status === 405) headers.Allow = 'GET, POST';
  return Response.json(body, { status, headers });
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
  if (
    !siteKey ||
    !secret ||
    !apiKey ||
    !singleAddress.test(from) ||
    !singleAddress.test(recipient)
  ) {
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
      'User-Agent': 'AlgoAtlas/1.0',
      'Idempotency-Key': `algoatlas-feedback/${data.id}`,
    },
  );
  if (typeof sent?.id !== 'string' || !sent.id.trim()) return reply(502);
  return reply(200, { ok: true });
}

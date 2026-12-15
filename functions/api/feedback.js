const maxBytes = 16 * 1024;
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

async function postJson(url, payload, headers = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(payload),
    redirect: 'error',
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error('Upstream request failed');
  return response.json();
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

  try {
    const verified = await postJson('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      secret,
      response: data.token,
    });
    if (
      verified.success !== true ||
      verified.action !== 'feedback' ||
      verified.hostname !== url.hostname
    ) {
      return reply(403);
    }

    const rating = data.rating === null ? 'Unrated' : `${data.rating}/5 stars`;
    const sent = await postJson(
      'https://api.resend.com/emails',
      {
        from,
        to: [recipient],
        subject: 'AlgoAtlas feedback',
        text: [`Page · ${data.page}`, rating, '', data.message.trim() || 'No comment'].join('\n'),
      },
      {
        Authorization: `Bearer ${apiKey}`,
        'Idempotency-Key': `algoatlas-feedback/${data.id}`,
      },
    );
    if (typeof sent.id !== 'string' || !sent.id.trim()) return reply(502);
    return reply(200, { ok: true });
  } catch {
    return reply(502);
  }
}

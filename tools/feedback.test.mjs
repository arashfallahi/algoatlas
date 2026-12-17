import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { onRequest } from '../functions/api/feedback.js';
import pkg from '../package.json' with { type: 'json' };

const origin = 'https://algoatlas.pages.dev';
const endpoint = origin + '/api/feedback';
const env = {
  PUBLIC_TURNSTILE_SITE_KEY: 'public-key',
  TURNSTILE_SECRET_KEY: 'verification-secret',
  RESEND_API_KEY: 'email-secret',
  FEEDBACK_FROM_EMAIL: '  notifier@example.org ',
  FEEDBACK_TO_EMAIL: ' owner@example.org  ',
};
const feedback = {
  id: 'b6f89649-fcd1-4b24-a624-e4c7e45c060f',
  message: '  Could you explain i < j?\nThanks!  ',
  page: '/lessons/bubble-sort',
  rating: 4,
  token: 'challenge-token',
};
const verified = { success: true, action: 'feedback', hostname: 'algoatlas.pages.dev' };

beforeEach((t) => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(console, 'warn', () => {});
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      return Response.json(verified);
    }
    if (url === 'https://api.resend.com/emails') return Response.json({ id: 'email-id' });
    throw new Error('Unexpected request');
  });
});

function post(payload = feedback, headers = {}, bindings = env) {
  const request = new Request(endpoint, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json; charset=utf-8', ...headers },
    body: payload instanceof ReadableStream ? payload : JSON.stringify(payload),
    duplex: 'half',
  });
  return onRequest({ request, env: bindings });
}

test('only exposes the public site key', async () => {
  const request = new Request(endpoint);
  const response = await onRequest({ request, env });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.match(response.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
  assert.deepEqual(await response.json(), { siteKey: env.PUBLIC_TURNSTILE_SITE_KEY });
  assert.equal(fetch.mock.callCount(), 0);
});

function stubCaches(t, open) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'caches');
  Object.defineProperty(globalThis, 'caches', { value: { open }, configurable: true });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'caches', original);
    else delete globalThis.caches;
  });
}

test('limits well-formed attempts per IP and minute without caching feedback or blocking configuration', async (t) => {
  const entries = new Map();
  const client = { 'CF-Connecting-IP': '192.0.2.1' };
  let now = Date.UTC(2026, 11, 15, 11, 0, 15);
  t.mock.method(Date, 'now', () => now);
  const cache = {
    match: (url) => entries.get(url)?.clone(),
    put: (url, response) => entries.set(url, response),
  };
  stubCaches(t, async () => cache);
  assert.equal((await post(null, client)).status, 400);
  assert.equal(entries.size, 0);
  // The quota counts attempts even if a provider rejects the challenge.
  fetch.mock.mockImplementationOnce(async () => Response.json({ success: false }));
  assert.equal((await post(feedback, client)).status, 403);
  for (let i = 0; i < 4; i++) {
    assert.equal((await post({ ...feedback, id: crypto.randomUUID() }, client)).status, 200);
  }
  const callsBeforeLimit = fetch.mock.callCount();
  const result = await post(feedback, client);
  assert.equal(result.status, 429);
  assert.equal(result.headers.get('Retry-After'), '45');
  assert.equal(result.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await result.json(), { ok: false });
  assert.equal(fetch.mock.callCount(), callsBeforeLimit);
  assert.equal(entries.size, 1);
  const [[url, value]] = entries;
  assert.match(url, /^https:\/\/algoatlas\.pages\.dev\/api\/feedback\/[a-f0-9]{64}$/);
  assert.equal(await value.clone().text(), '5');
  assert.equal(value.headers.get('Cache-Control'), 'max-age=45');
  const request = new Request(endpoint, { headers: client });
  assert.equal((await onRequest({ request, env })).status, 200);
  assert.equal((await post(feedback, { 'CF-Connecting-IP': '192.0.2.2' })).status, 200);
  now += 45000;
  assert.equal((await post(feedback, client)).status, 200);
  assert.equal(entries.size, 3);
});

test('still verifies and delivers valid feedback during a rate limit cache outage', async (t) => {
  stubCaches(t, async () => {
    throw new Error('Cache unavailable');
  });
  const client = { 'CF-Connecting-IP': '192.0.2.1' };
  fetch.mock.mockImplementationOnce(async () => Response.json({ success: false }));
  assert.equal((await post(feedback, client)).status, 403);
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(console.warn.mock.callCount(), 1);

  assert.equal((await post(feedback, client)).status, 200);
  assert.equal(fetch.mock.callCount(), 3);
});

test('requires all bindings and one bare address per email setting', async () => {
  const invalidAddresses = [
    'missing-domain',
    'Owner <owner@example.org>',
    'two words@example.org',
    '"owner@example.org"',
    'owner..alias@example.org',
    'owner@.example.org',
    'owner@example..org',
    'owner@example-.org',
    'owner@example.org.',
    'owner@example.org:443',
    'one@example.org,two@example.org',
    'one@example.org\r\nBcc: two@example.org',
  ];
  for (const key of Object.keys(env)) {
    const invalid = [undefined, '', ' '];
    if (key.endsWith('_EMAIL')) invalid.push(...invalidAddresses);
    for (const value of invalid) {
      const bindings = { ...env, [key]: value };
      const response = await onRequest({ request: new Request(endpoint), env: bindings });
      assert.equal(response.status, 503, `${key} = ${value}`);
      assert.deepEqual(await response.json(), { ok: false });
      assert.equal((await post(feedback, {}, bindings)).status, 503, key);
    }
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test('allows aliases, subdomains and internationalized domains in dashboard addresses', async () => {
  for (const address of ['team.owner+feedback@mail.example-site.org', 'owner@example.भारत']) {
    const response = await onRequest({
      request: new Request(endpoint),
      env: { ...env, FEEDBACK_TO_EMAIL: address },
    });
    assert.equal(response.status, 200, address);
  }
});

test('advertises supported methods and rejects invalid POST headers before contacting providers', async () => {
  const request = new Request(endpoint, { method: 'DELETE' });
  const response = await onRequest({ request, env });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('Allow'), 'GET, POST');
  assert.equal((await post(feedback, { Origin: 'https://example.com' })).status, 403);
  assert.equal((await post(feedback, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post(feedback, { 'Content-Length': '20000' })).status, 413);
  assert.equal(fetch.mock.callCount(), 0);
});

function stream(...chunks) {
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
}

test('counts actual bytes across chunks and accepts a split UTF-8 character at the size limit', async () => {
  const json = JSON.stringify({ ...feedback, message: '💡' });
  const bytes = new TextEncoder().encode(json);
  const padding = new Uint8Array(16 * 1024 - bytes.length).fill(0x20);
  const split = bytes.indexOf(0xf0) + 1;
  const chunks = [bytes.slice(0, split), bytes.slice(split), padding];
  assert.equal((await post(stream(...chunks, Uint8Array.of(0x20)))).status, 413);
  assert.equal(fetch.mock.callCount(), 0);

  assert.equal((await post(stream(...chunks))).status, 200);
  const email = JSON.parse(fetch.mock.calls[1].arguments[1].body);
  assert.ok(email.text.endsWith('💡'));
});

test('rejects missing data, malformed JSON and invalid UTF-8 before contacting providers', async () => {
  const request = new Request(endpoint, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
  });
  assert.equal((await onRequest({ request, env })).status, 400);
  assert.equal((await post(new Blob(['{']).stream())).status, 400);
  // A permissive decoder would replace the bad byte and send a corrupted but valid comment.
  const bytes = new TextEncoder().encode(JSON.stringify({ ...feedback, message: '~' }));
  bytes[bytes.indexOf(0x7e)] = 0xff;
  assert.equal((await post(stream(bytes))).status, 400);
  assert.equal(fetch.mock.callCount(), 0);
});

test('rejects invalid feedback fields before contacting either provider', async () => {
  assert.equal((await post(null)).status, 400);
  for (const invalid of [
    { rating: null, message: '  ' },
    ...[0, 6, 3.5, '4', false].map((rating) => ({ rating })),
    { message: 'a'.repeat(2001) },
    { message: 42 },
    { page: '/?q=private' },
    { page: '//bad.example' },
    { page: '/' + 'a'.repeat(160) },
    { id: 'invalid' },
    { token: ' ' },
    { token: 'x'.repeat(2049) },
  ]) {
    assert.equal(
      (await post({ ...feedback, ...invalid })).status,
      400,
      Object.keys(invalid).join(', '),
    );
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test('requires a successful challenge for this hostname and action', async () => {
  const invalidChecks = [
    { success: false },
    { success: 'true' },
    { hostname: 'example.com' },
    { action: 'contact' },
    { action: undefined },
  ];
  for (const invalid of invalidChecks) {
    fetch.mock.mockImplementationOnce(async () => Response.json({ ...verified, ...invalid }));
    assert.equal((await post()).status, 403, JSON.stringify(invalid));
  }
  assert.equal(fetch.mock.callCount(), invalidChecks.length);
});

test('reports an invalid Turnstile secret only in the Function logs', async () => {
  fetch.mock.mockImplementationOnce(async () =>
    Response.json({ success: false, 'error-codes': ['invalid-input-secret'] }),
  );
  const result = await post();
  assert.equal(result.status, 403);
  assert.deepEqual(await result.json(), { ok: false });
  assert.equal(fetch.mock.callCount(), 1);
  assert.deepEqual(console.error.mock.calls[0].arguments, ['Feedback Turnstile secret rejected']);
});

test('verifies first and sends plain text using only the trimmed dashboard addresses', async () => {
  const response = await post({
    ...feedback,
    from: 'spoofed@example.org',
    to: 'someone@example.org',
    subject: 'override',
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(fetch.mock.callCount(), 2);
  const [[verificationUrl, verification], [mailUrl, mail]] = fetch.mock.calls.map(
    (c) => c.arguments,
  );
  assert.equal(verificationUrl, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.equal(verification.method, 'POST');
  assert.equal(verification.redirect, 'manual');
  assert.deepEqual(JSON.parse(verification.body), {
    secret: env.TURNSTILE_SECRET_KEY,
    response: feedback.token,
  });
  assert.equal(mailUrl, 'https://api.resend.com/emails');
  assert.equal(mail.method, 'POST');
  assert.equal(mail.redirect, 'manual');
  assert.equal(mail.headers['User-Agent'], `AlgoAtlas/${pkg.version}`);
  assert.equal(mail.headers.Authorization, 'Bearer ' + env.RESEND_API_KEY);
  assert.equal(mail.headers['Idempotency-Key'], 'algoatlas-feedback/' + feedback.id);
  assert.deepEqual(JSON.parse(mail.body), {
    from: 'notifier@example.org',
    to: ['owner@example.org'],
    subject: 'AlgoAtlas feedback',
    text: 'Page · /lessons/bubble-sort\n4/5 stars\n\nCould you explain i < j?\nThanks!',
  });
});

test('rejects redirects from either provider without following them or exposing upstream data', async () => {
  for (const provider of ['turnstile', 'resend']) {
    const calls = fetch.mock.callCount() + (provider === 'resend' ? 1 : 0);
    fetch.mock.mockImplementationOnce(
      async () => Response.redirect('https://example.org/private', 307),
      calls,
    );
    const response = await post();
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { ok: false });
    assert.equal(fetch.mock.callCount(), calls + 1);
    assert.deepEqual(console.error.mock.calls.at(-1).arguments, [
      'Feedback provider rejected request',
      { provider, status: 307 },
    ]);
  }
});

test('delivers a comment alone at the inclusive field limits', async () => {
  const page = '/' + 'a'.repeat(159);
  const token = 'x'.repeat(2048);
  const message = 'م'.repeat(2000);
  const response = await post({ ...feedback, rating: null, message, page, token });
  assert.equal(response.status, 200);
  const [verification, email] = fetch.mock.calls.map((call) => JSON.parse(call.arguments[1].body));
  assert.equal(verification.response, token);
  assert.equal(email.text, `Page · ${page}\nUnrated\n\n${message}`);
});

test('delivers the rating alone when the comment is empty or blank', async () => {
  for (const input of [
    { rating: 1, message: '' },
    { rating: 5, message: ' ' },
  ]) {
    const response = await post({ ...feedback, id: crypto.randomUUID(), page: '/', ...input });
    assert.equal(response.status, 200);
    const email = JSON.parse(fetch.mock.calls.at(-1).arguments[1].body);
    assert.equal(email.text, `Page · /\n${input.rating}/5 stars\n\nNo comment`);
  }
});

for (const provider of ['turnstile', 'resend']) {
  for (const stage of ['fetch', 'decode']) {
    test(`keeps private data out of responses and logs when ${provider} fails at ${stage}`, async () => {
      const index = provider === 'turnstile' ? 0 : 1;
      fetch.mock.mockImplementationOnce(async () => {
        if (stage === 'fetch') throw new Error('Private provider error');
        return new Response('Private non-JSON response');
      }, index);
      const response = await post();
      assert.equal(response.status, 502);
      assert.deepEqual(await response.json(), { ok: false });
      assert.equal(fetch.mock.callCount(), index + 1);
      assert.deepEqual(
        console.error.mock.calls.map((call) => call.arguments),
        [['Feedback provider failed', { provider, stage }]],
      );
    });
  }
}

test('requires a nonblank email ID before confirming delivery', async () => {
  for (const response of [
    new Response('private error', { status: 429 }),
    Response.json({}),
    Response.json({ id: ' ' }),
  ]) {
    fetch.mock.mockImplementationOnce(async () => response, fetch.mock.callCount() + 1);
    const result = await post();
    assert.equal(result.status, 502);
    assert.deepEqual(await result.json(), { ok: false });
  }
});

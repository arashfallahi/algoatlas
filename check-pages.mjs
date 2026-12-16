import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parse } from 'acorn';
import { onRequest } from './functions/api/feedback.js';

const output = 'dist/angular-algorithm/browser';
const read = (file) => readFileSync(output + '/' + file, 'utf8');

const html = read('index.html');
assert.match(html, /<base href="\/"\s*\/?>/);
// Inline script loaders and event handlers are blocked by the static Pages policy.
assert.doesNotMatch(html, /<script\b(?![^>]*\ssrc=)|\son[a-z]+\s*=/i);
const headers = read('_headers');
assert.match(headers, /^\/\*\s*$/m);
const policy = headers.match(/^\s*Content-Security-Policy:\s*(.+)$/im)?.[1];
assert.ok(policy, 'Missing Pages content security policy');
const directives = policy.split(';').map((directive) => directive.trim());
for (const required of [
  "default-src 'none'",
  "frame-ancestors 'none'",
  "worker-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com",
  'frame-src https://challenges.cloudflare.com',
]) {
  assert(directives.includes(required), 'Check CSP directive: ' + required);
}
assert.match(read('licenses.txt'), /MIT License/);
assert.deepEqual(JSON.parse(read('_routes.json')), {
  version: 1,
  include: ['/api/feedback'],
  exclude: [],
});

// A root 404 disables Pages' built-in SPA fallback. A Worker overrides Functions.
for (const path of ['404.html', '_worker.js']) {
  assert(!existsSync(output + '/' + path), 'Unexpected Pages asset: ' + path);
}

// Check every output directory even if an asset bypasses Angular's copy exclusions.
for (const path of readdirSync(output, { recursive: true })) {
  assert(!/^\.(env|dev\.vars)/i.test(basename(path)), 'Environment file in Pages output: ' + path);
}

// Pages bundles Functions separately with an older Wrangler that rejects import attributes.
const feedbackSource = readFileSync('functions/api/feedback.js', 'utf8');
assert.doesNotThrow(
  () => parse(feedbackSource, { ecmaVersion: 2022, sourceType: 'module' }),
  'Check functions/api/feedback.js for syntax incompatible with the Pages bundler',
);

// Exercise configuration discovery without contacting Turnstile or Resend.
const request = new Request('https://example.org/api/feedback');
const response = await onRequest({ request, env: {} });
assert.equal(response.status, 503);
assert.equal(response.headers.get('cache-control'), 'no-store');
console.log('Pages assets, SPA fallback prerequisites and feedback route verified.');

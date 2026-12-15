import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { onRequest } from './functions/api/feedback.js';

const output = 'dist/angular-algorithm/browser';
const read = (file) => readFileSync(output + '/' + file, 'utf8');

assert.match(read('index.html'), /<base href="\/">/);
assert.match(read('licenses.txt'), /MIT License/);
assert.deepEqual(JSON.parse(read('_routes.json')), {
  version: 1,
  include: ['/api/feedback'],
  exclude: [],
});

// A root 404 disables Pages' built-in SPA fallback. A Worker overrides Functions.
for (const path of ['404.html', '_worker.js', '.dev.vars', '.env']) {
  assert(!existsSync(output + '/' + path), 'Unexpected Pages asset: ' + path);
}

// Exercise configuration discovery without contacting Turnstile or Resend.
const request = new Request('https://example.org/api/feedback');
const response = await onRequest({ request, env: {} });
assert.equal(response.status, 503);
assert.equal(response.headers.get('cache-control'), 'no-store');
console.log('Pages assets, SPA fallback prerequisites and feedback route verified.');

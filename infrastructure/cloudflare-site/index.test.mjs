import assert from 'node:assert/strict';
import test from 'node:test';
import worker, { BANK_PARTS, BANK_PATH } from './index.mjs';

const origin = 'https://test.invalid';
const call = (path, assets, method = 'GET') =>
  worker.fetch(new Request(origin + path, {method}), {ASSETS: assets});

test('fallback streams the exact bytes in order, including a split UTF-8 character', async () => {
  const expected = new TextEncoder().encode('{"shufen":{"items":["泰勒"]}}');
  const offset = expected.indexOf(0xe6) + 1;
  assert.ok(offset > 0);
  const pieces = [expected.slice(0, offset), expected.slice(offset)];
  const seen = [];
  const response = await call(BANK_PATH + '?v=1', { fetch(request) {
    const path = new URL(request.url).pathname;
    seen.push(path);
    return new Response(pieces[BANK_PARTS.indexOf(path)]);
  }});
  assert.deepEqual(seen, BANK_PARTS);
  assert.match(response.headers.get('content-type'), /application\/json/);
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), expected);
});

test('a missing fallback part returns a non-cacheable 503', async () => {
  const response = await call(BANK_PATH, { fetch(request) {
    return new URL(request.url).pathname === BANK_PARTS[0]
      ? new Response('first healthy part') : new Response(null, {status: 404});
  }});
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('regular static assets are handed to the binding unchanged', async () => {
  const response = await call('/data/bank-shufen.json?v=latest', {fetch: req => new Response(req.url)});
  assert.equal(await response.text(), origin + '/data/bank-shufen.json?v=latest');
});

test('HEAD returns matching metadata and writes are rejected', async () => {
  const binding = {fetch(request) {
    assert.equal(request.method, 'HEAD');
    return new Response(null);
  }};
  const head = await call(BANK_PATH, binding, 'HEAD');
  assert.equal(head.status, 200);
  assert.match(head.headers.get('content-type'), /application\/json/);
  assert.equal(await head.text(), '');
  const post = await call(BANK_PATH, binding, 'POST');
  assert.equal(post.status, 405);
});

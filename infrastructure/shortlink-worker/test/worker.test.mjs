import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp, MAX_PAYLOAD_BYTES, MIN_EXPIRES_SECONDS, POW_DIFFICULTY } from '../src/app.js';

class MemoryStore {
  constructor() { this.rows = new Map(); this.rates = new Map(); this.fail = ''; this.duplicateOnce = false; }
  async health() { if (this.fail === 'health') throw new Error('db down'); return true; }
  async insert(row) {
    if (this.duplicateOnce) { this.duplicateOnce = false; const e = new Error('duplicate'); e.code = 'DUPLICATE_CODE'; throw e; }
    if (this.rows.has(row.code)) { const e = new Error('duplicate'); e.code = 'DUPLICATE_CODE'; throw e; }
    this.rows.set(row.code, Object.assign({}, row));
    return row;
  }
  async findByCode(code) { if (this.fail === 'find') throw new Error('db down'); return this.rows.get(code) || null; }
  async revoke(code, now) { const row = this.rows.get(code); if (row) { row.status = 'revoked'; row.revoked_at = now; row.payload = null; } }
  async hitRateLimit(key, windowStart) {
    if (this.fail === 'rate') throw new Error('db down');
    const k = key + ':' + windowStart;
    const next = (this.rates.get(k) || 0) + 1;
    this.rates.set(k, next);
    return next;
  }
  async cleanup(now, cutoff) {
    for (const [code, row] of this.rows) {
      if (row.status === 'active' && row.expires_at && row.expires_at <= now) { row.status = 'expired'; row.payload = null; }
      if (row.status !== 'active' && (row.revoked_at || row.expires_at || row.created_at) <= cutoff) this.rows.delete(code);
    }
  }
}

const ENV = { OWNER_TOKEN_PEPPER: 'test-pepper', PUBLIC_ORIGIN: 'https://example.test', ALLOW_INSECURE_DEV: 'true' };
let clock = 1795850000;
const now = () => clock;

function setup(env) {
  const store = new MemoryStore();
  const logs = [];
  const app = createApp({ store, env: Object.assign({}, ENV, env || {}), now, log: (name, detail) => logs.push([name, detail]) });
  return { store, logs, app };
}

function req(method, path, body, headers) {
  const init = { method, headers: Object.assign({ 'Content-Type': 'application/json', Origin: 'https://example.test' }, headers || {}) };
  if (body !== undefined) init.body = typeof body === 'string' ? body : JSON.stringify(body);
  return new Request('https://worker.test' + path, init);
}

async function createShare(app, payload, extra) {
  const res = await app.fetch(req('POST', '/v1/shares', Object.assign({
    payload: payload || 'g.test-payload', payloadVersion: 1, expiresInSeconds: null, turnstileToken: 'x'
  }, extra || {})));
  const json = await res.json();
  return { res, json };
}

async function solvePow(challenge) {
  const prefix = '0'.repeat(challenge.difficulty);
  for (let nonce = 0; nonce < 500000; nonce += 1) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(challenge.challenge + ':' + nonce));
    const hex = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (hex.startsWith(prefix)) return { challenge: challenge.challenge, nonce: String(nonce), signature: challenge.signature, difficulty: challenge.difficulty, expiresAt: challenge.expiresAt };
  }
  throw new Error('pow not solved');
}

test('health reports service without secrets', async () => {
  const { app } = setup();
  const res = await app.fetch(req('GET', '/v1/health'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body, { ok: true, service: 'four-subject-shortlink', version: '1.0.0' });
  assert.equal(body.env, undefined);
});

test('challenge and proof-of-work allow creation without Turnstile', async () => {
  const { app } = setup({ ENVIRONMENT: 'production' });
  const challengeRes = await app.fetch(req('GET', '/v1/challenge'));
  assert.equal(challengeRes.status, 200);
  const challenge = (await challengeRes.json()).data;
  assert.match(challenge.challenge, /^[0-9a-f]{32}$/);
  assert.equal(challenge.difficulty, POW_DIFFICULTY);
  assert.match(challenge.signature, /^[0-9a-f]{64}$/);
  const rejected = await createShare(app, 'g.no-pow', { turnstileToken: '' });
  assert.equal(rejected.res.status, 403);
  const pow = await solvePow(challenge);
  const created = await createShare(app, 'g.pow', { pow: pow, turnstileToken: '' });
  assert.equal(created.res.status, 201);
  assert.equal(created.json.ok, true);
  const wrong = await createShare(app, 'g.bad-pow', { pow: Object.assign({}, pow, { nonce: String(Number(pow.nonce) + 1) }), turnstileToken: '' });
  assert.equal(wrong.res.status, 403);
});

test('status for a missing share is an empty not-found result', async () => {
  const { app, store } = setup();
  const res = await app.fetch(req('GET', '/v1/shares/Status404/status'));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, data: {
    code: 'Status404', status: 'not_found', serverTime: now(),
    createdAt: null, expiresAt: null, revokedAt: null
  } });
  assert.equal(store.rows.size, 0);
});

test('create, read, status and revoke happy path', async () => {
  const { app, store, logs } = setup();
  const created = await createShare(app, 'g.hello');
  assert.equal(created.res.status, 201);
  assert.equal(created.json.ok, true);
  const data = created.json.data;
  assert.match(data.code, /^[0-9A-Za-z]{9}$/);
  assert.match(data.ownerToken, /^[A-Za-z0-9_-]{40,}$/);
  assert.equal(data.shortUrl, 'https://example.test/#/s/' + data.code);
  assert.equal(data.expiresAt, null);
  const stored = store.rows.get(data.code);
  assert.ok(stored);
  assert.notEqual(stored.owner_token_hash, data.ownerToken, 'D1 must only store a hash');

  const read = await app.fetch(req('GET', '/v1/shares/' + data.code));
  assert.equal(read.status, 200);
  const readBody = await read.json();
  assert.equal(readBody.data.payload, 'g.hello');
  assert.equal(readBody.data.payloadVersion, 1);
  assert.equal(read.headers.get('Cache-Control'), 'no-store');
  assert.equal(read.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal(readBody.data.ownerToken, undefined);

  const status = await app.fetch(req('GET', '/v1/shares/' + data.code + '/status'));
  assert.equal((await status.json()).data.status, 'active');

  const revoked = await app.fetch(req('DELETE', '/v1/shares/' + data.code, undefined, { Authorization: 'Bearer ' + data.ownerToken }));
  assert.equal(revoked.status, 200);
  const after = await app.fetch(req('GET', '/v1/shares/' + data.code));
  assert.equal(after.status, 410);
  assert.equal((await after.json()).error.code, 'SHARE_REVOKED');

  const again = await app.fetch(req('DELETE', '/v1/shares/' + data.code, undefined, { Authorization: 'Bearer ' + data.ownerToken }));
  assert.equal(again.status, 200, 'revoke is idempotent');

  const text = JSON.stringify(logs);
  assert.equal(text.includes('g.hello'), false, 'payload must not be logged');
  assert.equal(text.includes(data.ownerToken), false, 'owner token must not be logged');
});

test('invalid code, not found and wrong token', async () => {
  const { app } = setup();
  assert.equal((await app.fetch(req('GET', '/v1/shares/short'))).status, 400);
  assert.equal((await app.fetch(req('GET', '/v1/shares/AAAAAAAAA'))).status, 404);
  const created = await createShare(app);
  assert.equal((await app.fetch(req('DELETE', '/v1/shares/' + created.json.data.code, undefined, { Authorization: 'Bearer wrong-token-wrong-token-wrong' }))).status, 401);
});

test('payload size is measured in UTF-8 bytes', async () => {
  const { app } = setup();
  const exact = 'a'.repeat(MAX_PAYLOAD_BYTES);
  assert.equal((await createShare(app, exact)).res.status, 201, 'exactly 256 KiB is allowed');
  const tooLarge = '中'.repeat(Math.floor(MAX_PAYLOAD_BYTES / 3) + 20);
  const result = await createShare(app, tooLarge);
  assert.equal(result.res.status, 400);
  assert.equal(result.json.error.code, 'PAYLOAD_TOO_LARGE');
});

test('malformed percent-encoded code is rejected without a crash', async () => {
  const { app } = setup();
  const res = await app.fetch(req('GET', '/v1/shares/%E0%A4%A'));
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, 'INVALID_CODE');
});

test('unsupported version, bad expires and invalid json are rejected', async () => {
  const { app } = setup();
  assert.equal((await createShare(app, 'x', { payloadVersion: 2 })).res.status, 400);
  assert.equal((await createShare(app, 'x', { expiresInSeconds: 9 })).res.status, 400);
  assert.equal((await createShare(app, 'x', { expiresInSeconds: -100 })).res.status, 400);
  assert.equal((await createShare(app, 'x', { expiresInSeconds: 94608001 })).res.status, 400);
  const tenSeconds = await createShare(app, 'g.ten-exp', { expiresInSeconds: 10 });
  assert.equal(tenSeconds.res.status, 201);
  assert.equal(tenSeconds.json.data.expiresAt, clock + 10);
  const maxOk = await createShare(app, 'g.max-exp', { expiresInSeconds: 94608000 });
  assert.equal(maxOk.res.status, 201);
  assert.equal(maxOk.json.data.expiresAt, clock + 94608000);
  const bad = await app.fetch(req('POST', '/v1/shares', '{oops'));
  assert.equal(bad.status, 400);
});

test('expiry is enforced and status reports expired', async () => {
  const { app } = setup();
  clock = 1795850000;
  const created = await createShare(app, 'g.exp', { expiresInSeconds: 60 });
  assert.equal(created.json.data.expiresAt, clock + 60);
  clock += 61;
  assert.equal((await app.fetch(req('GET', '/v1/shares/' + created.json.data.code))).status, 410);
  const st = await app.fetch(req('GET', '/v1/shares/' + created.json.data.code + '/status'));
  assert.equal((await st.json()).data.status, 'expired');
});

test('code collision is retried', async () => {
  const { app, store } = setup();
  store.duplicateOnce = true;
  const created = await createShare(app);
  assert.equal(created.res.status, 201);
});

test('production without Turnstile secret fails closed', async () => {
  const { app } = setup({ ENVIRONMENT: 'production' });
  const result = await createShare(app);
  assert.equal(result.res.status, 403);
  assert.equal(result.json.error.code, 'TURNSTILE_FAILED');
});

test('Turnstile failure rejects create when secret configured', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ success: false }), { status: 200 });
  try {
    const { app } = setup({ TURNSTILE_SECRET_KEY: 'secret', ENVIRONMENT: 'production' });
    const result = await createShare(app);
    assert.equal(result.res.status, 403);
  } finally { globalThis.fetch = realFetch; }
});

test('Turnstile success allows create when secret configured', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ success: true }), { status: 200 });
  try {
    const { app } = setup({ TURNSTILE_SECRET_KEY: 'secret', ENVIRONMENT: 'production' });
    const result = await createShare(app);
    assert.equal(result.res.status, 201);
  } finally { globalThis.fetch = realFetch; }
});

test('rate limiting rejects the eleventh create in the same window', async () => {
  const { app } = setup();
  for (let i = 1; i <= 10; i++) {
    const r = await createShare(app, 'g.' + i);
    assert.equal(r.res.status, 201, 'request ' + i);
  }
  const last = await createShare(app, 'g.11');
  assert.equal(last.res.status, 429);
  assert.equal(last.json.error.code, 'RATE_LIMITED');
});

test('database errors fail safely', async () => {
  const { app, store } = setup();
  store.fail = 'find';
  const res = await app.fetch(req('GET', '/v1/shares/AAAAAAAAA'));
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error.code, 'SERVICE_UNAVAILABLE');
});

test('CORS preflight only allows configured origins', async () => {
  const { app } = setup();
  const good = await app.fetch(new Request('https://worker.test/v1/shares', { method: 'OPTIONS', headers: { Origin: 'https://example.test' } }));
  assert.equal(good.status, 204);
  assert.equal(good.headers.get('Access-Control-Allow-Origin'), 'https://example.test');
  const bad = await app.fetch(new Request('https://worker.test/v1/shares', { method: 'OPTIONS', headers: { Origin: 'https://evil.test' } }));
  assert.equal(bad.status, 403);
  assert.equal(bad.headers.get('Access-Control-Allow-Origin'), null);
});

test('unknown routes are rejected and non-json create is rejected', async () => {
  const { app } = setup();
  assert.equal((await app.fetch(req('GET', '/v1/unknown'))).status, 400);
  const res = await app.fetch(new Request('https://worker.test/v1/shares', {
    method: 'POST', headers: { 'Content-Type': 'text/plain', Origin: 'https://example.test' }, body: 'payload=x'
  }));
  assert.equal(res.status, 400);
});

test('cleanup expires payloads and keeps recent tombstones', async () => {
  const { app, store } = setup();
  const created = await createShare(app, 'g.clean', { expiresInSeconds: 60 });
  const code = created.json.data.code;
  clock += 61;
  await store.cleanup(clock, clock - 30 * 24 * 60 * 60);
  assert.equal(store.rows.get(code).payload, null);
  assert.equal(store.rows.get(code).status, 'expired');
});

test('legacy millisecond timestamps do not expire a link early', async () => {
  const { app, store } = setup();
  clock = 1795850000;
  const created = await createShare(app, 'g.ms-epoch', { expiresInSeconds: 3600 });
  const code = created.json.data.code;
  const row = store.rows.get(code);
  row.created_at = row.created_at * 1000;
  row.expires_at = row.expires_at * 1000;
  const read = await app.fetch(req('GET', '/v1/shares/' + code));
  assert.equal(read.status, 200, 'a millisecond expiry in the future must still be active');
  const status = await app.fetch(req('GET', '/v1/shares/' + code + '/status'));
  const body = await status.json();
  assert.equal(body.data.status, 'active');
  assert.equal(body.data.expiresAt, Math.floor((clock + 3600)));
  assert.equal(body.data.serverTime, clock);
  clock += 3601;
  assert.equal((await app.fetch(req('GET', '/v1/shares/' + code))).status, 410);
});

test('string timestamps from D1 are normalized instead of compared lexically', async () => {
  const { app, store } = setup();
  clock = 1795850000;
  const created = await createShare(app, 'g.string-epoch', { expiresInSeconds: 600 });
  const code = created.json.data.code;
  const row = store.rows.get(code);
  row.created_at = String(row.created_at);
  row.expires_at = String(row.expires_at);
  const status = await app.fetch(req('GET', '/v1/shares/' + code + '/status'));
  assert.equal((await status.json()).data.status, 'active');
  clock += 601;
  assert.equal((await app.fetch(req('GET', '/v1/shares/' + code))).status, 410);
});

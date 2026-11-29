#!/usr/bin/env node
/* 本地短链接 API 模拟器：只用于浏览器 QA，不是生产 Worker。 */
'use strict';
const http = require('http');
const crypto = require('crypto');
const PORT = Number(process.env.PORT || 8787);
const rows = new Map();
const rates = new Map();
const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const POW_SECRET = 'qa-pow-secret';
const POW_DIFFICULTY = 2;
function hmac(text) { return crypto.createHmac('sha256', POW_SECRET).update(text).digest('hex'); }
function sha256(text) { return crypto.createHash('sha256').update(text).digest('hex'); }
function powOk(pow) {
  if (!pow || typeof pow !== 'object') return false;
  if (!/^[0-9a-f]{32}$/.test(String(pow.challenge || ''))) return false;
  if (!/^\d{1,12}$/.test(String(pow.nonce || ''))) return false;
  if (Number(pow.difficulty) !== POW_DIFFICULTY) return false;
  const now = Math.floor(Date.now() / 1000);
  const exp = Number(pow.expiresAt);
  if (!Number.isFinite(exp) || exp <= now || exp > now + 330) return false;
  const expect = hmac('pow:' + pow.challenge + ':' + pow.difficulty + ':' + exp + ':qa');
  if (String(pow.signature) !== expect) return false;
  return sha256(pow.challenge + ':' + pow.nonce).startsWith('0'.repeat(POW_DIFFICULTY));
}
function code() {
  let s = '';
  while (s.length < 9) s += ALPHABET[crypto.randomBytes(1)[0] % 62];
  return s;
}
function json(res, status, body, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
  if (origin) headers['Access-Control-Allow-Origin'] = origin;
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}
function error(res, status, codeName, message, origin) {
  json(res, status, { ok: false, error: { code: codeName, message: message } }, origin);
}
function originOf(req) {
  const o = req.headers.origin || '';
  return /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(o) ? o : '';
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', c => { size += c.length; if (size > 400000) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
const server = http.createServer(async (req, res) => {
  const origin = originOf(req);
  if (req.method === 'OPTIONS') {
    if (!origin) { error(res, 403, 'INVALID_REQUEST', 'origin', ''); return; }
    res.writeHead(204, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '600' });
    res.end();
    return;
  }
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/v1/health') { json(res, 200, { ok: true, service: 'four-subject-shortlink', version: '1.0.0' }, origin); return; }
  if (url.pathname === '/v1/challenge' && req.method === 'GET') {
    if (!origin) { error(res, 403, 'INVALID_REQUEST', 'origin', ''); return; }
    const challenge = crypto.randomBytes(16).toString('hex');
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + 300;
    const signature = hmac('pow:' + challenge + ':' + POW_DIFFICULTY + ':' + expiresAt + ':qa');
    json(res, 200, { ok: true, data: { challenge: challenge, difficulty: POW_DIFFICULTY, expiresAt: expiresAt, signature: signature } }, origin);
    return;
  }
  if (url.pathname === '/v1/shares' && req.method === 'POST') {
    if (!/^application\/json/i.test(req.headers['content-type'] || '')) { error(res, 400, 'INVALID_REQUEST', 'content-type', origin); return; }
    let body;
    try { body = JSON.parse(await readBody(req)); } catch (e) { error(res, 400, 'INVALID_REQUEST', 'json', origin); return; }
    if (!body || typeof body.payload !== 'string' || !body.payload) { error(res, 400, 'INVALID_REQUEST', 'payload', origin); return; }
    if (body.payloadVersion !== 1) { error(res, 400, 'UNSUPPORTED_VERSION', 'version', origin); return; }
    if (Buffer.byteLength(body.payload, 'utf8') > 256 * 1024) { error(res, 400, 'PAYLOAD_TOO_LARGE', 'size', origin); return; }
    if (!powOk(body.pow)) { error(res, 403, 'TURNSTILE_FAILED', 'pow', origin); return; }
    const ip = req.socket.remoteAddress || 'local';
    const bucket = 'create:' + ip;
    const count = (rates.get(bucket) || 0) + 1;
    rates.set(bucket, count);
    const c = code();
    const token = crypto.randomBytes(32).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    rows.set(c, { code: c, payload: body.payload, payloadVersion: 1, createdAt: now, expiresAt: body.expiresInSeconds ? now + Number(body.expiresInSeconds) : null, status: 'active', token });
    const site = origin || 'http://127.0.0.1:4199';
    json(res, 201, { ok: true, data: { code: c, shortUrl: site + '/#/s/' + c, ownerToken: token, createdAt: now, expiresAt: body.expiresInSeconds ? now + Number(body.expiresInSeconds) : null } }, origin);
    return;
  }
  const m = url.pathname.match(/^\/v1\/shares\/([^/]+)(\/status)?$/);
  if (m) {
    const c = decodeURIComponent(m[1]);
    if (!/^[0-9A-Za-z]{9}$/.test(c)) { error(res, 400, 'INVALID_CODE', 'code', origin); return; }
    const row = rows.get(c);
    if (m[2] && req.method === 'GET') {
      if (!row) { json(res, 200, { ok: true, data: { code: c, status: 'not_found' } }, origin); return; }
      const st = row.status === 'revoked' ? 'revoked' : (row.expiresAt && row.expiresAt <= Math.floor(Date.now() / 1000) ? 'expired' : 'active');
      json(res, 200, { ok: true, data: { code: c, status: st, serverTime: Math.floor(Date.now() / 1000), createdAt: row.createdAt, expiresAt: row.expiresAt, revokedAt: row.status === 'revoked' ? Math.floor(Date.now() / 1000) : null } }, origin);
      return;
    }
    if (req.method === 'GET') {
      if (!row) { error(res, 404, 'SHARE_NOT_FOUND', 'not found', origin); return; }
      if (row.status === 'revoked') { error(res, 410, 'SHARE_REVOKED', 'revoked', origin); return; }
      if (row.expiresAt && row.expiresAt <= Math.floor(Date.now() / 1000)) { error(res, 410, 'SHARE_EXPIRED', 'expired', origin); return; }
      json(res, 200, { ok: true, data: { code: row.code, payload: row.payload, payloadVersion: 1, createdAt: row.createdAt, expiresAt: row.expiresAt } }, origin);
      return;
    }
    if (req.method === 'DELETE') {
      if (!row) { error(res, 404, 'SHARE_NOT_FOUND', 'not found', origin); return; }
      const auth = String(req.headers.authorization || '');
      if (auth !== 'Bearer ' + row.token) { error(res, 401, 'INVALID_OWNER_TOKEN', 'token', origin); return; }
      row.status = 'revoked'; row.payload = null;
      json(res, 200, { ok: true, message: '分享已撤销' }, origin);
      return;
    }
  }
  error(res, 400, 'INVALID_REQUEST', 'route', origin);
});
server.listen(PORT, '127.0.0.1', () => console.log('shortlink mock listening on http://127.0.0.1:' + PORT));

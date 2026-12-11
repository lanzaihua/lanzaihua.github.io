/*
 * 四科错题本 · 短链接分享 v1.0 · Worker 业务层
 *
 * 这一层不直接依赖 D1：store 由 src/store.js 注入，测试用内存实现。
 * 只负责协议、校验、安全与状态转换；分享载荷始终当作不透明字符串。
 */
export const SERVICE = 'four-subject-shortlink';
export const VERSION = '1.0.0';
export const MAX_PAYLOAD_BYTES = 256 * 1024;
export const CODE_LENGTH = 9;
export const PAYLOAD_VERSION = 1;
export const MIN_EXPIRES_SECONDS = 10;
export const MAX_EXPIRES_SECONDS = 3 * 365 * 24 * 60 * 60;
/* Turnstile 在部分网络下无法连接挑战节点，提供同源的轻量工作量校验作为兜底。 */
export const POW_DIFFICULTY = 3;
export const POW_TTL_SECONDS = 300;
export const CODE_RE = /^[0-9A-Za-z]{9}$/;
export const TOMBSTONE_SECONDS = 30 * 24 * 60 * 60;
const MAX_JSON_BYTES = 2 * 1024 * 1024;
const CREATE_LIMIT = 10;
const CREATE_WINDOW = 10 * 60;
const READ_LIMIT = 240;
const READ_WINDOW = 60;

const ERRORS = {
  INVALID_REQUEST: [400, '请求格式错误'],
  INVALID_CODE: [400, '短码格式错误'],
  PAYLOAD_TOO_LARGE: [400, '分享数据过大'],
  UNSUPPORTED_VERSION: [400, '不支持的载荷版本'],
  INVALID_OWNER_TOKEN: [401, '撤销令牌错误'],
  TURNSTILE_FAILED: [403, '人机校验失败，请重试'],
  SHARE_NOT_FOUND: [404, '分享链接不存在'],
  SHARE_EXPIRED: [410, '分享已过期'],
  SHARE_REVOKED: [410, '分享已撤销'],
  REQUEST_TOO_LARGE: [413, '请求体过大'],
  RATE_LIMITED: [429, '请求过于频繁'],
  INTERNAL_ERROR: [500, '内部错误'],
  SERVICE_UNAVAILABLE: [503, '服务暂不可用']
};

function headers(extra) {
  return Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Pragma': 'no-cache'
  }, extra || {});
}

function json(body, status, origin, extra) {
  const h = headers(extra);
  if (origin) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Vary'] = 'Origin';
  }
  return new Response(JSON.stringify(body), { status: status || 200, headers: h });
}

function ok(data, status, origin) { return json({ ok: true, data: data }, status || 200, origin); }
function fail(code, origin, message) {
  const spec = ERRORS[code] || ERRORS.INTERNAL_ERROR;
  return json({ ok: false, error: { code: code, message: message || spec[1] } }, spec[0], origin);
}

function allowedOrigins(env) {
  const list = [env.PUBLIC_ORIGIN || 'https://lanzaihua.github.io'];
  String(env.DEV_ORIGINS || '').split(',').forEach(function (x) {
    const v = x.trim().replace(/\/$/, '');
    if (v) list.push(v);
  });
  return list;
}

function resolveOrigin(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin) return '';
  return allowedOrigins(env).indexOf(origin.replace(/\/$/, '')) >= 0 ? origin : null;
}

function preflight(request, env) {
  const origin = resolveOrigin(request, env);
  if (!origin) return new Response(null, { status: 403, headers: headers({ 'Cache-Control': 'no-store' }) });
  return new Response(null, {
    status: 204,
    headers: headers({
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '600',
      'Vary': 'Origin'
    })
  });
}

function validCode(code) { return typeof code === 'string' && CODE_RE.test(code); }
function randomCode(bytes) {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // 拒绝采样消除 256 % 62 的偏置；9 位 Base62 约 53.6 bit。
  let out = '';
  while (out.length < CODE_LENGTH) {
    const buf = bytes(CODE_LENGTH * 2);
    for (let i = 0; i < buf.length && out.length < CODE_LENGTH; i++) {
      if (buf[i] < 248) out += alphabet[buf[i] % 62];
    }
  }
  return out;
}

function randomToken(bytes) {
  const buf = bytes(32);
  let bin = '';
  for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function encoder() { return new TextEncoder(); }

async function hmacHex(secret, text) {
  const key = await crypto.subtle.importKey('raw', encoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, encoder().encode(text));
  return [...new Uint8Array(sig)].map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
}

function constantTimeEqual(a, b) {
  const x = String(a || ''), y = String(b || '');
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

function clientIp(request) {
  const cf = request.headers.get('CF-Connecting-IP');
  if (cf) return cf.trim();
  const xff = request.headers.get('X-Forwarded-For');
  if (xff) return xff.split(',')[0].trim();
  return 'unknown';
}

function publicOrigin(env) { return String(env.PUBLIC_ORIGIN || 'https://lanzaihua.github.io').replace(/\/$/, ''); }

function epochSeconds(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  // 兼容历史上可能以毫秒写入的时间戳；只做向下归一，不改变有效记录。
  return n > 1e12 ? Math.floor(n / 1000) : Math.floor(n);
}

function statusOf(row, now) {
  if (!row) return 'not_found';
  if (row.status === 'revoked' || epochSeconds(row.revoked_at)) return 'revoked';
  const expiresAt = epochSeconds(row.expires_at);
  const current = epochSeconds(now) || Math.floor(Date.now() / 1000);
  if (expiresAt && expiresAt <= current) return 'expired';
  return 'active';
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', encoder().encode(text));
  return [...new Uint8Array(digest)].map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
}

function powIpHash(env, request) {
  return hmacHex(env.OWNER_TOKEN_PEPPER || 'shortlink-pow', 'powip:' + clientIp(request));
}

async function powSignature(env, request, challenge, difficulty, expiresAt) {
  const ipHash = await powIpHash(env, request);
  return await hmacHex(env.OWNER_TOKEN_PEPPER || 'shortlink-pow', 'pow:' + challenge + ':' + difficulty + ':' + expiresAt + ':' + ipHash);
}

async function makeChallenge(request, env, origin) {
  const challenge = bytesHex(16);
  const difficulty = POW_DIFFICULTY;
  const expiresAt = Math.floor(Date.now() / 1000) + POW_TTL_SECONDS;
  const signature = await powSignature(env, request, challenge, difficulty, expiresAt);
  return ok({ challenge: challenge, difficulty: difficulty, expiresAt: expiresAt, signature: signature }, 200, origin);
}

function bytesHex(n) {
  const buf = crypto.getRandomValues(new Uint8Array(n));
  return [...buf].map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
}

async function verifyPow(request, env, pow) {
  if (!pow || typeof pow !== 'object') return false;
  const challenge = String(pow.challenge || '');
  const nonce = String(pow.nonce || '');
  const signature = String(pow.signature || '');
  const difficulty = Number(pow.difficulty);
  const expiresAt = Number(pow.expiresAt);
  if (!/^[0-9a-f]{32}$/.test(challenge) || !/^[0-9]{1,12}$/.test(nonce)) return false;
  if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) return false;
  if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) return false;
  if (expiresAt > Math.floor(Date.now() / 1000) + POW_TTL_SECONDS + 30) return false;
  const expected = await powSignature(env, request, challenge, difficulty, expiresAt);
  if (!constantTimeEqual(expected, signature)) return false;
  const hash = await sha256Hex(challenge + ':' + nonce);
  return hash.startsWith('0'.repeat(difficulty));
}

async function verifyTurnstile(request, env, token) {
  if (!env.TURNSTILE_SECRET_KEY) {
    // 生产环境缺少 Secret 时失败关闭，避免误把无验证服务上线。
    if (env.ENVIRONMENT === 'production' || env.REQUIRE_TURNSTILE === 'true') return false;
    return true;
  }
  if (!token || typeof token !== 'string' || token.length > 2048) return false;
  const form = new URLSearchParams();
  form.set('secret', env.TURNSTILE_SECRET_KEY);
  form.set('response', token);
  const ip = clientIp(request);
  if (ip && ip !== 'unknown') form.set('remoteip', ip);
  try {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, 8000);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', body: form, signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return false;
    const out = await res.json();
    return !!(out && out.success === true);
  } catch (e) {
    return false;
  }
}

async function readJson(request) {
  const len = Number(request.headers.get('Content-Length') || 0);
  if (len > MAX_JSON_BYTES) return { error: 'REQUEST_TOO_LARGE' };
  const text = await request.text();
  if (encoder().encode(text).length > MAX_JSON_BYTES) return { error: 'REQUEST_TOO_LARGE' };
  if (!text.trim()) return { error: 'INVALID_REQUEST' };
  try { return { data: JSON.parse(text) }; }
  catch (e) { return { error: 'INVALID_REQUEST' }; }
}

function contentTypeJson(request) {
  return /^application\/json\b/i.test(request.headers.get('Content-Type') || '');
}

export function createApp(options) {
  const store = options.store;
  const env = options.env || {};
  const now = options.now || function () { return Math.floor(Date.now() / 1000); };
  const bytes = options.randomBytes || function (n) { return crypto.getRandomValues(new Uint8Array(n)); };
  const log = options.log || function () {};

  async function health(origin) {
    try {
      await store.health();
      return json({ ok: true, service: SERVICE, version: VERSION }, 200, origin);
    } catch (e) {
      return fail('SERVICE_UNAVAILABLE', origin);
    }
  }

  async function create(request, origin) {
    if (!contentTypeJson(request)) return fail('INVALID_REQUEST', origin, 'Content-Type 必须是 application/json');
    const parsed = await readJson(request);
    if (parsed.error) return fail(parsed.error, origin);
    const body = parsed.data || {};
    if (typeof body.payload !== 'string' || !body.payload) return fail('INVALID_REQUEST', origin, 'payload 必填');
    if (!Number.isInteger(body.payloadVersion) || body.payloadVersion !== PAYLOAD_VERSION) return fail('UNSUPPORTED_VERSION', origin);
    if (body.expiresInSeconds !== null && body.expiresInSeconds !== undefined) {
      if (!Number.isInteger(body.expiresInSeconds) || body.expiresInSeconds < MIN_EXPIRES_SECONDS || body.expiresInSeconds > MAX_EXPIRES_SECONDS) return fail('INVALID_REQUEST', origin, '有效期无效');
    }
    const payloadBytes = encoder().encode(body.payload).length;
    if (payloadBytes > MAX_PAYLOAD_BYTES) return fail('PAYLOAD_TOO_LARGE', origin);
    const powOk = await verifyPow(request, env, body.pow);
    if (!powOk && !await verifyTurnstile(request, env, body.turnstileToken)) return fail('TURNSTILE_FAILED', origin);
    const pepper = env.OWNER_TOKEN_PEPPER || '';
    if (!pepper) return fail('SERVICE_UNAVAILABLE', origin, '服务未完成安全配置');
    const ipHash = await hmacHex(pepper, 'ip:' + clientIp(request));
    const windowStart = Math.floor(now() / CREATE_WINDOW) * CREATE_WINDOW;
    let count = 0;
    try { count = await store.hitRateLimit('create:' + ipHash, windowStart, CREATE_LIMIT); }
    catch (e) { return fail('SERVICE_UNAVAILABLE', origin); }
    if (count > CREATE_LIMIT) return fail('RATE_LIMITED', origin);
    const createdAt = epochSeconds(now()) || Math.floor(Date.now() / 1000);
    const expiresAt = body.expiresInSeconds == null ? null : createdAt + body.expiresInSeconds;
    const ownerToken = randomToken(bytes);
    const ownerHash = await hmacHex(pepper, ownerToken);
    const base = publicOrigin(env);
    let lastError = null;
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = randomCode(bytes);
      try {
        await store.insert({
          code: code, payload: body.payload, payload_version: PAYLOAD_VERSION,
          payload_bytes: payloadBytes, created_at: createdAt, expires_at: expiresAt,
          revoked_at: null, status: 'active', owner_token_hash: ownerHash
        });
        log('share.create', { bytes: payloadBytes, expires: expiresAt ? true : false });
        return ok({
          code: code, shortUrl: base + '/#/s/' + code, ownerToken: ownerToken,
          createdAt: createdAt, expiresAt: expiresAt
        }, 201, origin);
      } catch (e) {
        lastError = e;
        if (!e || e.code !== 'DUPLICATE_CODE') break;
      }
    }
    log('share.create.error', { type: lastError && lastError.code || 'db' });
    return fail('INTERNAL_ERROR', origin);
  }

  async function readShare(code, origin) {
    if (!validCode(code)) return fail('INVALID_CODE', origin);
    let row;
    try { row = await store.findByCode(code); }
    catch (e) { return fail('SERVICE_UNAVAILABLE', origin); }
    if (!row) return fail('SHARE_NOT_FOUND', origin);
    const state = statusOf(row, now());
    if (state === 'revoked') return fail('SHARE_REVOKED', origin);
    if (state === 'expired') return fail('SHARE_EXPIRED', origin);
    return ok({
      code: row.code, payload: row.payload, payloadVersion: row.payload_version,
      createdAt: epochSeconds(row.created_at), expiresAt: epochSeconds(row.expires_at)
    }, 200, origin);
  }

  async function status(code, origin) {
    if (!validCode(code)) return fail('INVALID_CODE', origin);
    let row;
    try { row = await store.findByCode(code); }
    catch (e) { return fail('SERVICE_UNAVAILABLE', origin); }
    const current = epochSeconds(now()) || Math.floor(Date.now() / 1000);
    return ok({
      code: code, status: statusOf(row, current), serverTime: current,
      createdAt: epochSeconds(row?.created_at), expiresAt: epochSeconds(row?.expires_at), revokedAt: epochSeconds(row?.revoked_at)
    }, 200, origin);
  }

  async function revoke(request, code, origin) {
    if (!validCode(code)) return fail('INVALID_CODE', origin);
    const auth = request.headers.get('Authorization') || '';
    const m = auth.match(/^Bearer\s+([A-Za-z0-9_-]{20,200})$/);
    if (!m) return fail('INVALID_OWNER_TOKEN', origin);
    let row;
    try { row = await store.findByCode(code); }
    catch (e) { return fail('SERVICE_UNAVAILABLE', origin); }
    if (!row) return fail('SHARE_NOT_FOUND', origin);
    const pepper = env.OWNER_TOKEN_PEPPER || '';
    if (!pepper) return fail('SERVICE_UNAVAILABLE', origin, '服务未完成安全配置');
    const hash = await hmacHex(pepper, m[1]);
    if (!constantTimeEqual(hash, row.owner_token_hash)) return fail('INVALID_OWNER_TOKEN', origin);
    if (row.status !== 'revoked') {
      try { await store.revoke(code, now()); }
      catch (e) { return fail('SERVICE_UNAVAILABLE', origin); }
    }
    log('share.revoke', { ok: true });
    return json({ ok: true, message: '分享已撤销' }, 200, origin);
  }

  return {
    async fetch(request) {
      const url = new URL(request.url);
      const path = url.pathname.replace(/\/+$/, '') || '/';
      const origin = resolveOrigin(request, env);
      if (origin === null && request.headers.get('Origin')) {
        return new Response(JSON.stringify({ ok: false, error: { code: 'INVALID_REQUEST', message: '不允许的来源' } }), { status: 403, headers: headers() });
      }
      if (request.method === 'OPTIONS') return preflight(request, env);
      if (path === '/v1/health' && request.method === 'GET') return health(origin);
      if (path === '/v1/challenge' && request.method === 'GET') return makeChallenge(request, env, origin);
      if (path === '/v1/shares' && request.method === 'POST') return create(request, origin);
      const m = path.match(/^\/v1\/shares\/([^/]+)(\/status)?$/);
      if (m) {
        let code;
        try { code = decodeURIComponent(m[1]); }
        catch (e) { return fail('INVALID_CODE', origin); }
        if (m[2]) {
          if (request.method !== 'GET') return fail('INVALID_REQUEST', origin);
          return status(code, origin);
        }
        if (request.method === 'GET') {
          const windowStart = Math.floor(now() / READ_WINDOW) * READ_WINDOW;
          try {
            const pepper = env.OWNER_TOKEN_PEPPER || env.RATE_PEPPER || 'shortlink-read';
            const ipHash = await hmacHex(pepper, 'read:' + clientIp(request));
            const count = await store.hitRateLimit('read:' + ipHash, windowStart, READ_LIMIT);
            if (count > READ_LIMIT) return fail('RATE_LIMITED', origin);
          } catch (e) { /* 限流表故障不应阻断仅读接口；继续查询 */ }
          return readShare(code, origin);
        }
        if (request.method === 'DELETE') return revoke(request, code, origin);
      }
      return fail('INVALID_REQUEST', origin, '接口不存在');
    }
  };
}

export async function scheduled(env, store, nowSeconds) {
  const now = nowSeconds || Math.floor(Date.now() / 1000);
  await store.cleanup(now, now - TOMBSTONE_SECONDS);
}

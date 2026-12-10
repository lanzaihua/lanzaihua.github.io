import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { promisify } from 'node:util';
import { accountPage, loginPath } from './account-page.mjs';

const COOKIE = '__Host-notebook-session';
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const FORM_LIMIT = 8192;
const USERNAME = /^[a-z0-9][a-z0-9_.-]{2,31}$/;
const HASH_OPTIONS = { N: 16384, r: 8, p: 5, maxmem: 24 * 1024 * 1024 };
const passwordHash = promisify(scrypt);
const ACCOUNT_PATH = '/notebook/account';

function digest(value) {
  return createHash('sha256').update(value).digest('hex');
}

function platformAccount(request) {
  const identity = request.headers.get('oai-authenticated-user-id');
  return identity ? digest(identity) : '';
}

function sessionTokenHash(request) {
  const token = request.headers.get('Cookie')?.split(';').map(value => value.trim())
    .find(value => value.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
  return /^[A-Za-z0-9_-]{43}$/.test(token || '') ? digest(token) : '';
}

export async function notebookSession(request, db, identity = platformAccount(request)) {
  const tokenHash = sessionTokenHash(request);
  if (!identity || !tokenHash) return null;
  const row = await db.prepare(`SELECT s.account_key, c.username FROM notebook_account_sessions s
    JOIN notebook_credentials c ON c.account_key = s.account_key
    WHERE s.token_hash = ? AND s.identity_key = ? AND s.expires_at > ?`)
    .bind(tokenHash, identity, Date.now()).first();
  return row ? { account: row.account_key, username: row.username, tokenHash, legacyScope: row.account_key === identity } : null;
}

function redirect(path, cookie) {
  const headers = new Headers({ Location: path, 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' });
  if (cookie) headers.set('Set-Cookie', cookie);
  return new Response(null, { status: 303, headers });
}

function sessionCookie(token, maxAge) {
  return COOKIE + '=' + token + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + maxAge;
}

function nextPath(value) {
  if (typeof value !== 'string' || value.length > 1600 || /[\\\u0000-\u0020\u007f#]/.test(value)) return '/';
  if (/^\/(?:index\.html|notebook(?:\/[a-z/]+)?)(?:\?.*)?$/.test(value) &&
      !/^\/notebook\/(login|account)(?:\/|\?|$)/.test(value)) return value;
  return /^\/(?:\?.*)?$/.test(value) ? value : '/';
}

export function notebookLoginRedirect(url) {
  return redirect(loginPath('', nextPath(url.pathname + url.search)));
}

function credential(db, username) {
  return db.prepare('SELECT account_key, username, password_salt, password_hash FROM notebook_credentials WHERE username = ?')
    .bind(username).first();
}

async function boundAccounts(db, identity) {
  const { results } = await db.prepare(`SELECT username FROM notebook_credentials c
    WHERE c.account_key = ? OR EXISTS (
      SELECT 1 FROM notebook_account_members m WHERE m.identity_key = ? AND m.account_key = c.account_key
    )
    ORDER BY username`).bind(identity, identity).all();
  return results.map(row => row.username);
}

async function countAttempt(db, identity) {
  const windowStart = Math.floor(Date.now() / 600_000) * 600_000;
  const { attempts } = await db.prepare(`
    INSERT INTO notebook_login_limits (account_key, window_start, attempts) VALUES (?, ?, 1)
    ON CONFLICT (account_key) DO UPDATE SET
      attempts = CASE WHEN window_start = excluded.window_start THEN MIN(attempts + 1, 9) ELSE 1 END,
      window_start = excluded.window_start
    RETURNING attempts
  `).bind(identity, windowStart).first();
  return attempts;
}

async function readForm(request) {
  if (!/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '') ||
      !request.body || Number(request.headers.get('Content-Length')) > FORM_LIMIT) return null;
  const buffer = new Uint8Array(FORM_LIMIT);
  const reader = request.body.getReader();
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return new URLSearchParams(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size)));
      if (size + value.length > FORM_LIMIT) { await reader.cancel(); return null; }
      buffer.set(value, size);
      size += value.length;
    }
  } catch { return null; }
  finally { reader.releaseLock(); }
}

function validPassword(password) {
  const length = [...password].length;
  return length >= 12 && length <= 128;
}

async function verifyPassword(password, row) {
  // Missing and existing usernames consume comparable work.
  const salt = row?.password_salt ?? '0'.repeat(32);
  const expected = Buffer.from(row?.password_hash ?? '0'.repeat(64), 'hex');
  const derived = await passwordHash(password, salt, 32, HASH_OPTIONS);
  return timingSafeEqual(derived, expected) && !!row;
}

function createSession(db, identity, username, salt, token) {
  return db.prepare(`INSERT INTO notebook_account_sessions (token_hash, identity_key, account_key, expires_at)
    SELECT ?, ?, account_key, ? FROM notebook_credentials WHERE username = ? AND password_salt = ?`)
    .bind(digest(token), identity, Date.now() + SESSION_SECONDS * 1000, username, salt);
}

function bindAccount(db, identity, username, salt) {
  return db.prepare(`INSERT OR IGNORE INTO notebook_account_members (identity_key, account_key)
    SELECT ?, account_key FROM notebook_credentials WHERE username = ? AND password_salt = ?`)
    .bind(identity, username, salt);
}

function endSession(db, identity, tokenHash) {
  return db.prepare('DELETE FROM notebook_account_sessions WHERE identity_key = ? AND token_hash = ?').bind(identity, tokenHash);
}

function resetAttempts(db, identity) {
  return db.prepare('DELETE FROM notebook_login_limits WHERE account_key = ?').bind(identity).run();
}

async function submitAccess(db, identity, session, form, mode, next, show) {
  if (mode !== 'register' && mode !== 'login') return show('表单无效，请重试。', 400);
  const username = (form.get('username') || '').trim().toLowerCase();
  const password = form.get('password') || '';
  if (!USERNAME.test(username) || !validPassword(password)) {
    return show(mode === 'login' ? '用户名或密码有误。' : '请使用有效的用户名和 12–128 个字符的密码。', 400);
  }
  if (mode === 'register' && password !== form.get('confirm')) return show('两次输入的密码不一致。', 400);
  if (await countAttempt(db, identity) > 8) return show('尝试次数过多，请在 10 分钟后重试。', 429);

  const actions = [];
  let salt;
  if (mode === 'register') {
    salt = randomBytes(16).toString('hex');
    const hash = await passwordHash(password, salt, 32, HASH_OPTIONS);
    // The first account retains the old identity key for existing cloud and browser data.
    actions.push(db.prepare(`INSERT INTO notebook_credentials (account_key, username, password_salt, password_hash)
      VALUES (CASE WHEN EXISTS (SELECT 1 FROM notebook_credentials WHERE account_key = ?) THEN ? ELSE ? END, ?, ?, ?)
      ON CONFLICT DO NOTHING`).bind(identity, randomBytes(32).toString('hex'), identity, username, salt, hash.toString('hex')));
  } else {
    const row = await credential(db, username);
    if (!await verifyPassword(password, row)) return show('用户名或密码有误。', 401);
    salt = row.password_salt;
  }

  const token = randomBytes(32).toString('base64url');
  actions.push(bindAccount(db, identity, username, salt), createSession(db, identity, username, salt, token));
  const sessionPosition = actions.length - 1;
  if (session) {
    actions.push(db.prepare(`DELETE FROM notebook_account_sessions WHERE identity_key = ? AND token_hash = ?
      AND EXISTS (SELECT 1 FROM notebook_account_sessions WHERE token_hash = ?)`)
      .bind(identity, session.tokenHash, digest(token)));
  }
  const results = await db.batch(actions);
  if (results[sessionPosition].meta.changes !== 1) {
    return show(mode === 'register' ? '用户名已被使用，请换一个。' : '密码已更新，请重新登录。', 409);
  }
  await resetAttempts(db, identity).catch(() => {});
  return redirect(next, sessionCookie(token, SESSION_SECONDS));
}

async function changePassword(db, identity, session, form, show) {
  const current = form.get('password') || '';
  const replacement = form.get('newPassword') || '';
  if (!validPassword(replacement)) return show('新密码须为 12–128 个字符。', 400);
  if (replacement !== form.get('confirm')) return show('两次输入的新密码不一致。', 400);
  if (!validPassword(current)) return show('当前密码有误。', 401);
  if (await countAttempt(db, identity) > 8) return show('尝试次数过多，请在 10 分钟后重试。', 429);
  const row = await credential(db, session.username);
  if (!await verifyPassword(current, row)) return show('当前密码有误。', 401);

  const salt = randomBytes(16).toString('hex');
  const hash = await passwordHash(replacement, salt, 32, HASH_OPTIONS);
  const token = randomBytes(32).toString('base64url');
  const [update] = await db.batch([
    db.prepare(`UPDATE notebook_credentials SET password_salt = ?, password_hash = ?
      WHERE account_key = ? AND password_salt = ? AND EXISTS (
        SELECT 1 FROM notebook_account_sessions
        WHERE account_key = ? AND identity_key = ? AND token_hash = ? AND expires_at > ?
      )`).bind(salt, hash.toString('hex'), session.account, row.password_salt,
        session.account, identity, session.tokenHash, Date.now()),
    db.prepare(`DELETE FROM notebook_account_sessions WHERE account_key = ? AND EXISTS (
      SELECT 1 FROM notebook_credentials WHERE account_key = ? AND password_salt = ?
    )`).bind(session.account, session.account, salt),
    createSession(db, identity, session.username, salt, token)
  ]);
  if (update.meta.changes !== 1) return redirect(loginPath('login'));
  await resetAttempts(db, identity).catch(() => {});
  return redirect(ACCOUNT_PATH + '?changed=1', sessionCookie(token, SESSION_SECONDS));
}

export async function notebookLogin(request, db) {
  const url = new URL(request.url);
  const { method } = request;
  if (method !== 'GET' && method !== 'HEAD' && method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD, POST', 'Cache-Control': 'no-store' } });
  }
  if (method === 'POST' && request.headers.get('Origin') !== url.origin) {
    return new Response('请求来源无效', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  }
  let next = nextPath(url.searchParams.get('next'));
  try {
    const identity = platformAccount(request);
    if (!identity) return accountPage({ mode: 'platform', next }, method === 'POST' ? 401 : 200, method === 'HEAD');
    const session = await notebookSession(request, db, identity);
    if (url.pathname === ACCOUNT_PATH) {
      if (!session) return redirect(loginPath('login'));
      const change = url.searchParams.get('changed') === '1';
      const show = (message, status = 200) => accountPage({ mode: 'account', username: session.username,
        message, sessionChanged: change }, status, method === 'HEAD');
      if (method !== 'POST') return show(change ? '密码已更新，其他设备需要重新登录。' : '');
      const form = await readForm(request);
      if (form?.get('intent') === 'logout') {
        await endSession(db, identity, session.tokenHash).run();
        return redirect('/notebook/login?mode=login&signedOut=1', sessionCookie('', 0));
      }
      if (form?.get('intent') === 'change') return await changePassword(db, identity, session, form, show);
      return show('表单无效，请重试。', 400);
    }

    const accounts = await boundAccounts(db, identity);
    const explicit = url.searchParams.get('mode');
    const signedOut = url.searchParams.get('signedOut') === '1';
    if (method !== 'POST' && session && explicit !== 'login' && explicit !== 'register') return redirect(next);
    const form = method === 'POST' ? await readForm(request) : null;
    const intent = form?.get('intent') ?? explicit;
    if (form) next = nextPath(form.get('next'));
    const mode = intent === 'login' || intent === 'register' ? intent : accounts.length ? 'login' : 'register';
    const username = form?.get('username') ?? url.searchParams.get('username') ?? '';
    const show = (message, status = 200) => accountPage({ mode, next, message, username: username.slice(0, 32),
      accounts, active: session?.username, sessionChanged: signedOut }, status, method === 'HEAD');
    if (method !== 'POST') return show(signedOut ? '已退出错题本。' : '');
    if (!form || intent !== mode) return show('表单无效，请重试。', 400);
    return await submitAccess(db, identity, session, form, mode, next, show);
  } catch (error) {
    console.error('Notebook account operation failed', error?.name);
    return accountPage({ mode: 'unavailable', next }, 503, method === 'HEAD');
  }
}

export async function pruneNotebookSessions(db) {
  const now = Date.now();
  await db.batch([
    db.prepare('DELETE FROM notebook_sessions WHERE expires_at <= ?').bind(now),
    db.prepare('DELETE FROM notebook_account_sessions WHERE expires_at <= ?').bind(now),
    db.prepare('DELETE FROM notebook_login_limits WHERE window_start < ?').bind(now - 600_000)
  ]);
}

import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const project = fileURLToPath(new URL('../..', import.meta.url));
const { default: worker } = await import(project + '/dist/server/index.js');
const { parseHTML } = await import(project + '/dist/server/linkedom.js');
const db = new DatabaseSync(':memory:');
db.exec('PRAGMA foreign_keys = ON');
for (const file of ['0000_shortlink.sql', '0001_notebook_accounts.sql', '0002_notebook_login.sql', '0003_notebook_account_members.sql']) db.exec(await readFile(project + '/drizzle/' + file, 'utf8'));
const objects = new Map();
let shellReads = 0;
const env = {
  OWNER_TOKEN_PEPPER: 'fixture-only',
  DB: {
    prepare(sql) {
      function runBindings(bindings) {
        const runSync = () => ({ meta: db.prepare(sql).run(...bindings) });
        return { first: async () => db.prepare(sql).get(...bindings), all: async () => ({ results: db.prepare(sql).all(...bindings) }), run: async () => runSync(), runSync };
      }
      return { bind: (...args) => runBindings(args), ...runBindings([]) };
    },
    async batch(statements) {
      db.exec('BEGIN');
      try {
        const results = statements.map(statement => statement.runSync());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }
  },
  NOTEBOOKS: {
    put: async (key, body) => objects.set(key, body),
    get: async key => objects.has(key) ? { body: new Response(objects.get(key)).body } : null,
    delete: async key => objects.delete(key)
  },
  ASSETS: { async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === '/notebook-shell.html') shellReads++;
    try { return new Response(await readFile(project + '/dist/client' + path)); }
    catch { return new Response('missing', { status: 404 }); }
  } }
};
const origin = 'https://notebook.invalid';
const scopeOf = identity => createHash('sha256').update(identity).digest('hex');
const sessions = new Map();
const response = (path, { identity, scope, method = 'GET', payload, form, cookie = sessions.get(identity), requestOrigin = origin } = {}) => worker.fetch(
  new Request(origin + path, {
    method,
    headers: {
      ...(identity ? { 'oai-authenticated-user-id': identity, 'X-Notebook-Account': scope ?? scopeOf(identity) } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...(method === 'PUT' || method === 'POST' ? { Origin: requestOrigin } : {}),
      ...(payload ? { 'Content-Type': 'application/json' } : {})
    },
    body: form != null ? new URLSearchParams(form) : payload == null ? undefined : JSON.stringify(payload)
  }), env, { waitUntil: promise => { void promise; } }
);
const password = 'fixture passphrase 728';
const submit = (identity, username, intent, options = {}) => response('/notebook/login', {
  identity, method: 'POST', cookie: '', ...options,
  form: { intent, username, password, confirm: password, next: '/', ...options.form }
});
async function enter(identity, username, intent = 'register', options) {
  const result = await submit(identity, username, intent, options);
  assert.equal(result.status, 303);
  const cookie = result.headers.get('set-cookie');
  assert.match(cookie, /^__Host-notebook-session=[A-Za-z0-9_-]{43}; Path=\/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800$/);
  sessions.set(identity, cookie.split(';')[0]);
  return result;
}
const loginRedirect = await response('/notebook/gaodai/entries?chapter=1', { identity: 'alice' });
assert.equal(loginRedirect.status, 303);
assert.equal(loginRedirect.headers.get('location'), '/notebook/login?next=%2Fnotebook%2Fgaodai%2Fentries%3Fchapter%3D1');
assert.match(await (await response('/notebook/login')).text(), /验证访问身份/);
const registerMarkup = await (await response('/notebook/login', { identity: 'alice' })).text();
assert.match(registerMarkup, /第一次使用[？?][\s\S]*设置错题本用户名和密码/);
assert.match(registerMarkup, /已有账号，去登录/);
assert.match(registerMarkup, /确认密码/);
const registerPage = parseHTML(registerMarkup).document;
assert.ok(registerPage.querySelector('link[rel="stylesheet"][href="/notebook-account.css"]'));
assert.ok(registerPage.querySelector('link[rel="icon"][href="/favicon.svg"]'));
assert.equal(registerPage.querySelector('.home-brand .brand-seal').textContent, '题');
assert.ok(registerPage.querySelector('form .btn.btn-primary'));
const accountStyles = await (await response('/notebook-account.css')).text();
const notebookStyles = await readFile(project + '/src/styles.css', 'utf8');
assert.ok(accountStyles.startsWith(notebookStyles + '\n'), 'The account pages use the notebook stylesheet verbatim.');
const brandIcon = await (await response('/favicon.svg')).text();
assert.equal(brandIcon, await readFile(project + '/src/static/favicon.svg', 'utf8'));
assert.equal((await response('/api/state', { identity: 'alice' })).status, 401);
assert.equal((await response('/notebook-shell.html')).status, 404);
assert.match(await (await response('/notebook-offline.html')).text(), /当前处于离线状态[\s\S]*连接网络后/);
assert.match(await (await response('/404.html')).text(), /这个页面不存在[\s\S]*返回错题本/);
assert.equal(await (await response('/robots.txt')).text(), 'User-agent: *\nDisallow: /\n');
assert.equal((await response('/notebook/help', { identity: 'alice' })).headers.get('Location'), '/notebook/login?next=%2Fnotebook%2Fhelp');
assert.equal((await submit('alice', 'alice', 'register', { form: { confirm: 'different' } })).status, 400);
assert.equal((await submit('alice', 'alice', 'register', { requestOrigin: 'https://other.invalid' })).status, 403);

const registered = await enter('alice', 'Alice', 'register', { form: { next: '/notebook/gaodai/entries?chapter=1' } });
assert.equal(registered.headers.get('location'), '/notebook/gaodai/entries?chapter=1');
const siteHelp = await response('/notebook/help', { identity: 'alice' });
assert.equal(siteHelp.status, 200);
const guideText = (await siteHelp.text());
for (const topic of ['动态版使用说明', '云同步与备份', '当前站点网址', 'API Key']) assert.ok(guideText.includes(topic));
assert.doesNotMatch(guideText, /GitHub Pages|静态版|server\.js/);
assert.match(registered.headers.get('cache-control'), /no-store/);
const savedCredential = db.prepare('SELECT * FROM notebook_credentials WHERE account_key = ?').get(scopeOf('alice'));
assert.equal(savedCredential.username, 'alice');
assert.match(savedCredential.password_hash, /^[a-f0-9]{64}$/);
assert.match(savedCredential.password_salt, /^[a-f0-9]{32}$/);
assert.ok(!JSON.stringify(savedCredential).includes(password));
assert.match(await (await response('/notebook/login', { identity: 'alice', cookie: '' })).text(), /登录错题本/);
assert.equal((await submit('bob', 'ALICE', 'register')).status, 409);
const firstAliceSession = sessions.get('alice');
await enter('alice', 'alice_second', 'register', { cookie: firstAliceSession });
const secondAliceSession = sessions.get('alice');
const secondAccount = db.prepare('SELECT account_key FROM notebook_credentials WHERE username = ?').get('alice_second').account_key;
assert.notEqual(secondAccount, scopeOf('alice'));
assert.equal((await response('/api/state', { identity: 'alice', cookie: firstAliceSession })).status, 401);
assert.equal((await response('/api/state', { identity: 'alice', scope: scopeOf('alice') })).status, 403);
assert.equal((await (await response('/api/state', { identity: 'alice', scope: secondAccount })).json()).state, null);
assert.match(await (await response('/notebook/login?mode=login', { identity: 'alice' })).text(), /已绑定账号[\s\S]*alice_second/);
await enter('alice', 'alice', 'login', { cookie: secondAliceSession });
assert.equal((await response('/api/state', { identity: 'alice', scope: secondAccount, cookie: secondAliceSession })).status, 401);
assert.equal((await submit('alice', 'alice', 'login', { form: { password: 'incorrect passphrase' } })).status, 401);
assert.equal((await response('/api/state', { identity: 'bob', cookie: sessions.get('alice') })).status, 401);
assert.equal((await response('/api/state', { cookie: sessions.get('alice') })).status, 401);
await enter('bob', 'bob');

// The previous hosted version indexed saved data by the platform identity.
const legacyAccount = scopeOf('legacy');
const legacySnapshot = JSON.stringify({ entries: { gaodai: [{ id: 'legacy-entry' }] } });
const legacyObject = 'notebooks/' + legacyAccount + '/existing.json';
objects.set(legacyObject, legacySnapshot);
db.prepare('INSERT INTO notebook_accounts VALUES (?, ?, ?, ?, ?, ?)')
  .run(legacyAccount, 4, randomUUID(), legacyObject, '2026-11-30T08:00:00Z', '{}');
assert.equal((await response('/api/state', { identity: 'legacy' })).status, 401);
await enter('legacy', 'legacy');
const existingNotebook = await (await response('/api/state', { identity: 'legacy' })).json();
assert.equal(existingNotebook.rev, 4);
assert.equal(existingNotebook.state.entries.gaodai[0].id, 'legacy-entry');

const signOut = await response('/notebook/account', { identity: 'bob', method: 'POST', form: { intent: 'logout' } });
assert.equal(signOut.status, 303);
assert.match(signOut.headers.get('set-cookie'), /Max-Age=0/);
assert.equal((await response('/api/state', { identity: 'bob' })).status, 401);
const signedIn = await enter('bob', 'bob', 'login', { form: { next: '//other.invalid' } });
assert.equal(signedIn.headers.get('location'), '/');
const bobTokenHash = createHash('sha256').update(sessions.get('bob').split('=')[1]).digest('hex');
db.prepare('UPDATE notebook_account_sessions SET expires_at = 0 WHERE token_hash = ?').run(bobTokenHash);
assert.equal((await response('/api/state', { identity: 'bob' })).status, 401);
await enter('bob', 'bob', 'login');
db.prepare('INSERT INTO notebook_login_limits VALUES (?, ?, ?)').run(scopeOf('rate-limited'), Math.floor(Date.now() / 600_000) * 600_000, 8);
assert.equal((await submit('rate-limited', 'valid-name', 'register')).status, 429);
console.log('Account interface, registration, password verification, rate limits, session expiration and sign-out passed.');

const snapshots = {
  entries: { gaodai: [{ id: 'example-entry', title: '跨设备测试错题', status: 'mastered', chapter: '第一章 多项式',
    blocks: [{ key: 'original', md: '我是一道测试题' }] }] },
  noteBooks: [{ id: 'note-test', title: '同步验证笔记<svg onload=boom>', pages: [
    { id: 'page-test', thumb: 'data:image/png;base64,' + 'A'.repeat(2_300_000) }
  ] }],
  finalExam: { date: '2027-01-22', duration: 90, done: { '2026-12-04': true }, papers: [{ id: 'paper-1', title: '模拟考一' }] },
  prefs: { userName: '测试账号', apiKey: 'fake-key' },
  ai: { apiKey: 'fake-key' }
};
const payload = { baseRev: 0, writeId: randomUUID(), state: snapshots };
assert.equal((await response('/api/state')).status, 401);
assert.equal((await response('/api/state', { identity: 'alice', scope: scopeOf('bob') })).status, 403);
assert.equal((await response('/api/state', { identity: 'alice', method: 'PUT', requestOrigin: 'https://other.invalid', payload })).status, 403);
const send = (value, identity = 'alice') => response('/api/state', { identity, method: 'PUT', payload: value });
assert.equal((await send(payload)).status, 200);
assert.equal((await send(payload)).status, 200);
assert.equal((await send({ ...payload, writeId: randomUUID() })).status, 409);
const readBack = await (await response('/api/state', { identity: 'alice' })).json();
assert.equal(readBack.state.noteBooks[0].pages[0].thumb, snapshots.noteBooks[0].pages[0].thumb);
assert.equal(readBack.state.finalExam.done['2026-12-04'], true);
assert.equal(readBack.state.ai, undefined);
assert.equal(readBack.state.prefs.apiKey, undefined);
assert.equal((await (await response('/api/state', { identity: 'bob' })).json()).state, null);
await enter('collaborator', 'alice', 'login');
const collaboratorSession = sessions.get('collaborator');
assert.equal((await response('/api/state', { identity: 'another', scope: scopeOf('alice'), cookie: collaboratorSession })).status, 401);
assert.equal((await response('/api/state', { identity: 'collaborator', scope: scopeOf('alice'), cookie: '' })).status, 401);
const sharedResponse = await response('/api/state', { identity: 'collaborator', scope: scopeOf('alice') });
assert.equal((await sharedResponse.json()).state.entries.gaodai[0].id, 'example-entry');
assert.match(await (await response('/notebook/gaodai/entries', { identity: 'collaborator' })).text(), /跨设备测试错题/);
const boundLogin = await response('/notebook/login', { identity: 'collaborator', cookie: '' });
assert.match(await boundLogin.text(), /已绑定账号[\s\S]*alice/);

await enter('alice', 'alice_second', 'login', { cookie: sessions.get('alice') });
const secondPayload = { baseRev: 0, writeId: randomUUID(), state: { entries: { gaodai: [{ id: 'second-private-entry' }] } } };
assert.equal((await response('/api/state', { identity: 'alice', scope: secondAccount, method: 'PUT', payload: secondPayload })).status, 200);
assert.equal((await (await response('/api/state', { identity: 'collaborator', scope: scopeOf('alice') })).json()).state.entries.gaodai[0].id, 'example-entry');
await enter('alice', 'alice', 'login', { cookie: sessions.get('alice') });
assert.equal((await response('/api/state', { identity: 'alice', scope: secondAccount })).status, 403);

const concurrent = await Promise.all([0, 1].map(() => send({ ...payload, baseRev: 1, writeId: randomUUID() })));
assert.deepEqual(concurrent.map(item => item.status).sort(), [200, 409]);
console.log('Cloud API passed authentication, account isolation, over-2-MB snapshot, retry and competing writes.');

const routes = {
  '/': ['2429 题库', '8352 题库', '测试账号', '/notebook/gaodai/entries'],
  '/notebook/gaodai/overview': ['总览'],
  '/notebook/gaodai/stats': ['统计'],
  '/notebook/gaodai/entries': ['跨设备测试错题'],
  '/notebook/gaodai/templates': ['模板'],
  '/notebook/gaodai/bank': ['题库共 2429 题', 'GA-B'],
  '/notebook/gaodai/guide': ['规范'],
  '/notebook/notes': ['同步验证笔记&lt;svg onload=boom&gt;'],
  '/notebook/notes/kb': ['知识笔记'],
  '/notebook/final/plan': ['2027-01-22'],
  '/notebook/final/paper': ['模拟考一'],
  '/notebook/final/exam': ['模拟考'],
  '/notebook/shares': ['分享']
};
for (const [path, expected] of Object.entries(routes)) {
  const result = await response(path, { identity: 'alice' });
  assert.equal(result.status, 200, path);
  assert.equal(result.headers.get('vary'), '*');
  const html = await result.text();
  const rendered = html.slice(0, html.indexOf('<script>window.__PAGES__'));
  assert.ok(rendered.includes('data-server-rendered="true"'), path);
  assert.ok(!rendered.includes('id="storageGuardBanner"'), path);
  for (const value of expected) assert.ok(rendered.includes(value), `${path}: missing ${value}`);
  assert.ok(!html.includes('data:image/png;base64,AAAAAAA'), path);
  const page = parseHTML(rendered).document;
  if (path === '/') {
    assert.equal(page.querySelector('.home-repo-link').getAttribute('href'), '/notebook/help');
    assert.ok(page.querySelector('meta[property="og:description"]').content.includes('跨设备'));
    assert.equal(page.querySelector('link[rel="canonical"]'), null);
  }
  if (path === '/notebook/gaodai/guide') {
    const copy = page.querySelector('#guide-data').textContent;
    assert.match(copy, /账号[\s\S]*24 MiB/);
    assert.doesNotMatch(copy, /GitHub Pages|静态版|server\.js/);
  }
  assert.equal(parseHTML(rendered).document.querySelector('[onload="boom"]'), null, path);
  console.log(`Rendered ${path}`);
}
const other = await (await response('/notebook/notes', { identity: 'bob' })).text();
assert.ok(!other.includes('同步验证笔记'));
assert.equal(shellReads, 1);
db.prepare('UPDATE notebook_accounts SET summary = ? WHERE account_key = ?').run('broken json', scopeOf('alice'));
const degraded = await response('/notebook/notes', { identity: 'alice' });
assert.equal(degraded.status, 200);
const degradedHtml = await degraded.text();
assert.ok(degradedHtml.includes('data-server-rendered="true"'));
assert.ok(degradedHtml.includes('"cloudRev":2'));
assert.ok(!degradedHtml.includes('同步验证笔记'));
assert.equal((await response('/api/v1/health')).status, 200);
console.log('SSR account separation and existing shortlink API passed.');

const deviceIdentity = 'receipt-device';
await enter(deviceIdentity, deviceIdentity);
const local = { entries: { gaodai: [{ id: 'g1', summary: '断网后恢复' }] }, prefs: {}, rev: 15, updatedAt: '2026-12-01T08:00:00Z', syncDirty: true };
assert.equal((await send({ baseRev: 0, writeId: randomUUID(), state: local }, deviceIdentity)).status, 200);
const storage = new Map();
const deferred = [];
let dropped = 2;
let requests = 0;
let downloaded;
const context = {
  NOTEBOOK_SITE: { account: scopeOf(deviceIdentity) },
  state: local,
  sync: { available: true, baseRev: 1, enabled: true },
  navigator: { onLine: true },
  ui: {},
  storageRecoveryBlocked: false,
  Blob,
  AbortSignal,
  crypto: { randomUUID },
  fetch: async (path, init) => {
    requests++;
    const result = await response(path, {
      identity: deviceIdentity, method: init.method, scope: init.headers['X-Notebook-Account'],
      payload: init.body ? JSON.parse(init.body) : undefined
    });
    if (init.method === 'PUT' && dropped-- > 0) throw new Error('Response lost after commit');
    return result;
  },
  safeStorage: {
    getJSON: (key, fallback) => JSON.parse(storage.get(key) ?? JSON.stringify(fallback)),
    set: (key, value) => storage.set(key, value),
    remove: key => storage.delete(key)
  },
  setSyncState: (mode, detail) => Object.assign(context.sync, { mode, detail }),
  persistLocal: () => true,
  renderSyncStatus: () => {},
  schedulePush: value => deferred.push(value),
  syncToast: () => {},
  adoptRemote: remote => {
    context.state = { ...remote.state, syncBaseRev: remote.rev, syncDirty: false };
    context.sync.baseRev = remote.rev;
  },
  nowIso: () => '2026-12-01T09:00:00Z',
  todayStamp: () => '20261201',
  downloadNotebookBackup: (blob, name) => { downloaded = { blob, name }; }
};
runInNewContext(await readFile(project + '/src/js/05-site-sync.js', 'utf8'), context);
await context.pushSiteSync(false);
assert.equal(context.sync.mode, 'offline');
assert.ok(storage.has(context.SITE_WRITE_RECEIPT));
context.navigator.onLine = false;
const offlineRequests = requests;
await context.pullSiteSync(false);
assert.equal(requests, offlineRequests);
context.navigator.onLine = true;
await context.pullSiteSync(false);
assert.equal(context.sync.mode, 'online');
assert.equal(context.sync.baseRev, 2);
assert.equal(context.state.syncDirty, false);
assert.ok(!storage.has(context.SITE_WRITE_RECEIPT));
assert.equal(deferred.length, 0);

const later = { ...local, entries: { gaodai: [{ id: 'g2', summary: '另一台设备的改动' }] } };
assert.equal((await send({ baseRev: 2, writeId: randomUUID(), state: later }, deviceIdentity)).status, 200);
context.state.activeView = 'notes';
context.ui.noteLibrary = false;
await context.pullSiteSync(false);
assert.equal(context.sync.mode, 'deferred');
assert.equal(context.state.entries.gaodai[0].id, 'g1');
context.ui.noteLibrary = true;
await context.pullSiteSync(false);
assert.equal(context.sync.baseRev, 3);
assert.equal(context.state.entries.gaodai[0].id, 'g2');
await context.exportSiteBackup();
assert.match(downloaded.name, /-v3-/);
assert.equal(JSON.parse(await downloaded.blob.text()).state.entries.gaodai[0].id, 'g2');
console.log('Browser sync passed lost-response recovery, offline resume, editor deferral and cloud backup export.');

const current = sessions.get('alice');
const bobSession = sessions.get('bob');
const newPassword = 'a changed shared passphrase';
const resetForm = { intent: 'change', password, newPassword, confirm: newPassword };
const wrongReset = await response('/notebook/account', { identity: 'alice', method: 'POST', form: { ...resetForm, password: 'incorrect password' } });
assert.equal(wrongReset.status, 401);
const changed = await response('/notebook/account', { identity: 'alice', method: 'POST', form: resetForm });
assert.equal(changed.status, 303);
assert.equal(changed.headers.get('Location'), '/notebook/account?changed=1');
assert.equal((await response('/api/state', { identity: 'alice', cookie: current })).status, 401);
assert.equal((await response('/api/state', { identity: 'collaborator', cookie: collaboratorSession, scope: scopeOf('alice') })).status, 401);
assert.equal((await response('/api/state', { identity: 'bob', cookie: bobSession })).status, 200);
assert.equal((await submit('collaborator', 'alice', 'login')).status, 401);
await enter('collaborator', 'alice', 'login', { form: { password: newPassword } });
assert.equal((await (await response('/api/state?metadata=1', { identity: 'collaborator', scope: scopeOf('alice') })).json()).rev, 2);
await enter('alice', 'alice_second', 'login');
assert.equal((await (await response('/api/state', { identity: 'alice', scope: secondAccount })).json()).state.entries.gaodai[0].id, 'second-private-entry');
console.log('Multiple accounts, shared access, account switching and password rotation passed.');

const longShareContext = { NOTEBOOK_SITE: {}, location: { protocol: 'https:', origin, pathname: '/notebook/notes' } };
const shareCode = await readFile(project + '/src/js/05-share.js', 'utf8');
runInNewContext(shareCode.slice(shareCode.indexOf('function shareBaseUrl'), shareCode.indexOf('function shareNowText')), longShareContext);
assert.equal(longShareContext.shareUrl('book', 'g.payload'), origin + '/#/share/book/g.payload');
const challenge = (await (await response('/api/v1/challenge')).json()).data;
let nonce = 0;
while (!createHash('sha256').update(challenge.challenge + ':' + nonce).digest('hex').startsWith('0'.repeat(challenge.difficulty))) nonce++;
const short = await response('/api/v1/shares', { identity: 'alice', method: 'POST',
  payload: { payload: 'g.payload', payloadVersion: 1, expiresInSeconds: 10, pow: { ...challenge, nonce: String(nonce) } } });
assert.equal(short.status, 201);
const link = (await short.json()).data;
assert.equal(link.shortUrl, origin + '/#/s/' + link.code);
assert.equal((await response('/api/v1/shares/' + link.code)).status, 200);
console.log('Long and short shares use the dynamic origin.');

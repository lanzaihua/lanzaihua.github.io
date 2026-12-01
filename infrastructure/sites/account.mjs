import { summarizeNotebook } from './projection.mjs';
import { notebookSession } from './login.mjs';

const MAX_BYTES = 24 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const SUBJECTS = ['gaodai', 'shufen', 'jieji', 'xijing'];
const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };

export function readNotebookSummary(db, account) {
  return db.prepare('SELECT revision, summary FROM notebook_accounts WHERE account_key = ?').bind(account).first();
}

function readNotebook(db, account) {
  return db.prepare('SELECT revision, write_id, object_key, updated_at FROM notebook_accounts WHERE account_key = ?').bind(account).first();
}

function json(body, status = 200) {
  return Response.json(body, { status, headers: PRIVATE_HEADERS });
}

function metadata(record) {
  return { rev: record?.revision ?? 0, updatedAt: record?.updated_at ?? null, writeId: record?.write_id ?? null };
}

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function cleanSnapshot(state) {
  if (!object(state) || !object(state.entries)) return false;
  if (!SUBJECTS.every(id => state.entries[id] == null || Array.isArray(state.entries[id]))) return false;
  for (const key of ['noteBooks', 'knowledgeNotes', 'notifications']) {
    if (state[key] != null && !Array.isArray(state[key])) return false;
  }
  for (const key of ['apiKey', 'dshToken', 'accessToken', 'syncToken', 'ai', 'sync', 'syncBaseRev', 'syncDirty']) delete state[key];
  if (object(state.prefs)) {
    for (const key of ['apiKey', 'dshToken', 'accessToken', 'syncToken', 'lastRoute', 'apiNoticeDismissed', 'lastBackupAt']) delete state.prefs[key];
  }
  for (const key of ['activeSubject', 'activeView', 'notifications', 'notifVersion', 'notifBuildId', 'notifUpdateItems']) delete state[key];
  return true;
}

async function readJson(request) {
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) throw new RangeError();
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let value = '';
  try {
    for (;;) {
      const { done, value: chunk } = await reader.read();
      if (done) break;
      bytes += chunk.byteLength;
      if (bytes > MAX_BYTES) {
        await reader.cancel();
        throw new RangeError();
      }
      value += decoder.decode(chunk, { stream: true });
    }
    return JSON.parse(value + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

async function getState(env, account, record) {
  if (!record) return json({ ...metadata(null), state: null });
  let snapshot = await env.NOTEBOOKS.get(record.object_key);
  if (!snapshot) {
    const current = await readNotebook(env.DB, account);
    if (current && current.revision !== record.revision) {
      record = current;
      snapshot = await env.NOTEBOOKS.get(record.object_key);
    }
  }
  if (!snapshot) return json({ error: '云端版本暂不可读，请重试' }, 503);
  const { rev, updatedAt } = metadata(record);
  const prefix = JSON.stringify({ rev, updatedAt }).slice(0, -1) + ',"state":';
  const encoder = new TextEncoder();
  const reader = snapshot.body.getReader();
  const body = new ReadableStream({
    start(controller) { controller.enqueue(encoder.encode(prefix)); },
    async pull(controller) {
      const chunk = await reader.read();
      if (!chunk.done) { controller.enqueue(chunk.value); return; }
      controller.enqueue(encoder.encode('}'));
      controller.close();
    },
    cancel(reason) { return reader.cancel(reason); }
  });
  return new Response(body, { headers: { ...PRIVATE_HEADERS, 'Content-Type': 'application/json; charset=utf-8' } });
}

async function putState(request, env, ctx, account, record) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) return json({ error: '需要 JSON 数据' }, 415);
  let payload;
  try { payload = await readJson(request); }
  catch (e) { return e instanceof RangeError ? json({ error: '单次云同步上限为 24 MiB' }, 413) : json({ error: '数据格式无效' }, 400); }
  const { baseRev, writeId, state } = payload || {};
  if (!Number.isSafeInteger(baseRev) || baseRev < 0 || typeof writeId !== 'string' || !UUID.test(writeId) || !cleanSnapshot(state)) {
    return json({ error: '错题本数据或版本无效' }, 400);
  }
  if (record?.write_id === writeId && record.revision === baseRev + 1) return json(metadata(record));
  if (baseRev !== (record?.revision ?? 0)) return json(metadata(record), 409);
  const revision = baseRev + 1;
  const updatedAt = new Date().toISOString();
  state.rev = revision;
  state.updatedAt = updatedAt;
  const summary = JSON.stringify(summarizeNotebook(state));
  const objectKey = `notebooks/${account}/${crypto.randomUUID()}.json`;
  await env.NOTEBOOKS.put(objectKey, JSON.stringify(state));
  const result = record
    ? await env.DB.prepare('UPDATE notebook_accounts SET revision = ?, write_id = ?, object_key = ?, updated_at = ?, summary = ? WHERE account_key = ? AND revision = ?')
      .bind(revision, writeId, objectKey, updatedAt, summary, account, baseRev).run()
    : await env.DB.prepare('INSERT INTO notebook_accounts (account_key, revision, write_id, object_key, updated_at, summary) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (account_key) DO NOTHING')
      .bind(account, revision, writeId, objectKey, updatedAt, summary).run();
  if (result.meta.changes !== 1) {
    ctx.waitUntil(env.NOTEBOOKS.delete(objectKey).catch(() => {}));
    const current = await readNotebook(env.DB, account);
    return json(metadata(current), current?.write_id === writeId && current.revision === revision ? 200 : 409);
  }
  if (record) ctx.waitUntil(env.NOTEBOOKS.delete(record.object_key).catch(() => {}));
  return json({ rev: revision, updatedAt });
}

export async function notebookApi(request, env, ctx) {
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'PUT') return json({ error: '不支持的请求方式' }, 405);
  if (request.method === 'PUT' && request.headers.get('Origin') !== url.origin) return json({ error: '请求来源无效' }, 403);
  try {
    const session = await notebookSession(request, env.DB);
    if (!session) return json({ error: '请先登录错题本' }, 401);
    const { account } = session;
    if (request.headers.get('X-Notebook-Account') !== account) return json({ error: '账号会话已变更，请刷新页面' }, 403);
    const record = await readNotebook(env.DB, account);
    if (request.method === 'PUT') return await putState(request, env, ctx, account, record);
    if (url.searchParams.get('metadata') === '1') return json(metadata(record));
    return await getState(env, account, record);
  } catch {
    return json({ error: '云同步暂不可用，本机数据仍可保存' }, 503);
  }
}

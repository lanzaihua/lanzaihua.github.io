import { parseHTML } from './linkedom.js';
import { renderNotebook } from './notebook-renderer.js';
import { readNotebookSummary } from './account.mjs';
import { notebookLoginRedirect, notebookSession } from './login.mjs';
import { accountPage, restoreLoginReturn } from './account-page.mjs';

const ROUTE = /^(?:\/(?:home|welcome|notes(?:\/kb)?|final(?:\/(?:plan|paper|exam|review))?|shares|(?:gaodai|shufen|jieji|xijing|xifang)(?:\/(?:overview|stats|entries|bank|templates|guide|notes))?))?\/?$/;
const SHELL = '/notebook-shell.html';
let cachedShell;

export function notebookRoute(pathname) {
  if (pathname === '/' || pathname === '/index.html') return '/';
  if (!pathname.startsWith('/notebook/')) return null;
  const route = pathname.slice('/notebook'.length);
  return ROUTE.test(route) ? route.replace(/\/$/, '') || '/' : null;
}

function navigationPath(href) {
  const value = href.slice(1);
  const path = value.split('?')[0];
  if (!ROUTE.test(path) || !path.startsWith('/')) return null;
  return path === '/' || path === '/home' || path === '/welcome' ? '/' : '/notebook' + value;
}

async function loadShell(assets, assetUrl) {
  let asset = await assets.fetch(new Request(assetUrl));
  if (asset.status >= 300 && asset.status < 400 && asset.headers.get('Location')) {
    const redirect = new URL(asset.headers.get('Location'), assetUrl);
    if (redirect.origin === assetUrl.origin && redirect.pathname === '/notebook-shell') {
      asset = await assets.fetch(new Request(redirect));
    }
  }
  if (!asset.ok) throw new Error('Notebook shell HTTP ' + asset.status);
  const html = await asset.text();
  const bodyStart = html.indexOf('<body>') + '<body>'.length;
  const appStart = html.indexOf('<script>window.__PAGES__');
  const headEnd = html.indexOf('>');
  const htmlTagEnd = html.indexOf('>', html.indexOf('<html', headEnd));
  const body = html.slice(bodyStart, appStart);
  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'Vary': '*',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  });
  for (const name of ['Content-Security-Policy', 'Permissions-Policy', 'X-Frame-Options']) {
    if (asset.headers.has(name)) headers.set(name, asset.headers.get(name));
  }
  return {
    doctype: html.slice(0, headEnd + 1),
    htmlTag: html.slice(html.indexOf('<html', headEnd), htmlTagEnd + 1),
    head: html.slice(htmlTagEnd + 1, bodyStart),
    body,
    suffix: html.slice(appStart),
    documentSource: '<!doctype html><html lang="zh-CN" data-theme="auto"><head></head><body>' + body + '</body></html>',
    headers
  };
}

function paintShell(shell, url, state, revision) {
  const { document } = parseHTML(shell.documentSource);
  renderNotebook(document, url, state, revision);
  for (const link of document.querySelectorAll('a[href^="#/"]')) {
    const path = navigationPath(link.getAttribute('href'));
    if (path) link.setAttribute('href', path);
  }
  document.documentElement.setAttribute('data-server-rendered', 'true');
  return { htmlTag: document.documentElement.toString().split('>', 1)[0] + '>', body: document.body.innerHTML };
}

export async function renderPage(request, env, route) {
  const requestUrl = new URL(request.url);
  let session;
  try { session = await notebookSession(request, env.DB); }
  catch { return accountPage({ mode: 'unavailable', next: requestUrl.pathname }, 503, request.method === 'HEAD'); }
  if (!session) return notebookLoginRedirect(requestUrl);
  const { account, username, legacyScope } = session;
  let shell = cachedShell;
  try { if (!shell) cachedShell = shell = await loadShell(env.ASSETS, new URL(SHELL, requestUrl)); }
  catch { return new Response('错题本暂时无法加载，请刷新页面', { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
  if (request.method === 'HEAD') return new Response(null, { headers: shell.headers });

  const record = await readNotebookSummary(env.DB, account).catch(() => null);
  const hash = '#' + route + requestUrl.search;
  const url = new URL('/' + hash, requestUrl);
  const cloudRev = record?.revision ?? 0;
  let rendered;
  try { rendered = paintShell(shell, url, record ? JSON.parse(record.summary) : null, cloudRev); }
  catch {
    // A damaged or stale projection must not prevent the browser from opening its local data.
    try { rendered = paintShell(shell, url, null, cloudRev); }
    catch { rendered = shell; }
  }
  const siteData = JSON.stringify({ account, username, legacyScope, hash, cloudRev }).replace(/</g, '\\u003c');
  const bootstrap = '<script>window.__NOTEBOOK_SITE__=' + siteData + ';</script>';
  const head = shell.head.replace('<script>window.__NOTEBOOK_SITE__={offline:true};</script>', bootstrap + restoreLoginReturn);
  return new Response(shell.doctype + '\n' + rendered.htmlTag + head + rendered.body + shell.suffix, { headers: shell.headers });
}

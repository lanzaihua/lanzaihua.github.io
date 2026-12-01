import { createApp, scheduled } from './app.js';
import { D1Store } from './store.js';
import { notebookApi } from './account.mjs';
import { notebookRoute, renderPage } from './render-page.mjs';
import { notebookLogin, notebookLoginRedirect, notebookSession, pruneNotebookSessions } from './login.mjs';
import { accountPage } from './account-page.mjs';

async function serveFullBank(request, assets) {
  const assetUrl = new URL(request.url);
  assetUrl.pathname = '/data/bank-fallback.json.gz';
  const response = await assets.fetch(new Request(assetUrl, { method: request.method }));
  if (!response.ok) return response;
  const headers = new Headers({
    'Cache-Control': 'no-cache',
    'Content-Type': 'application/json; charset=utf-8'
  });
  const body = response.body?.pipeThrough(new DecompressionStream('gzip'));
  return new Response(body, { headers });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/notebook/login' || url.pathname === '/notebook/account') return notebookLogin(request, env.DB);
    if (url.pathname === '/notebook/help' && ['GET', 'HEAD'].includes(request.method)) {
      const head = request.method === 'HEAD';
      try {
        return await notebookSession(request, env.DB) ? accountPage({ mode: 'help' }, 200, head) : notebookLoginRedirect(url);
      } catch {
        return accountPage({ mode: 'unavailable', next: '/notebook/help' }, 503, head);
      }
    }
    if (url.pathname === '/notebook-shell.html') return new Response(null, { status: 404 });
    if (url.pathname === '/api/state') return notebookApi(request, env, ctx);
    const route = notebookRoute(url.pathname);
    if (route && (request.method === 'GET' || request.method === 'HEAD')) return renderPage(request, env, route);
    if (url.pathname.startsWith('/api/')) {
      const app = createApp({
        store: new D1Store(env.DB),
        env: {
          ENVIRONMENT: 'production',
          OWNER_TOKEN_PEPPER: env.OWNER_TOKEN_PEPPER,
          PUBLIC_ORIGIN: url.origin
        }
      });
      url.pathname = url.pathname.slice('/api'.length);
      return app.fetch(new Request(url, request));
    }
    if (url.pathname === '/data/bank.json' && ['GET', 'HEAD'].includes(request.method)) {
      return serveFullBank(request, env.ASSETS);
    }
    return env.ASSETS.fetch(request);
  },
  scheduled(_event, env, ctx) {
    ctx.waitUntil(scheduled(env, new D1Store(env.DB)));
    ctx.waitUntil(pruneNotebookSessions(env.DB));
  }
};

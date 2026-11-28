/*
 * 同源短链代理：浏览器只访问 Pages 域，Functions 在 Cloudflare 网络内转发到 Worker。
 * 这样 GitHub Pages / Pages 镜像都不依赖 workers.dev 的本机可达性，也不把 Worker 暴露成开放代理。
 */
const PROD_UPSTREAM = 'https://four-subject-shortlink.lanzaihua.workers.dev';
const STAGING_UPSTREAM = 'https://four-subject-shortlink-staging.lanzaihua.workers.dev';

function upstreamFor(hostname) {
  return String(hostname || '').toLowerCase().indexOf('four-subject-notebook-staging.') === 0
    ? STAGING_UPSTREAM
    : PROD_UPSTREAM;
}

function responseHeaders(source, origin) {
  const out = new Headers();
  source.forEach(function (value, key) {
    const name = key.toLowerCase();
    if (name === 'content-encoding' || name === 'content-length' || name === 'transfer-encoding') return;
    if (name === 'access-control-allow-origin' || name === 'vary') return;
    out.set(key, value);
  });
  if (origin) {
    out.set('Access-Control-Allow-Origin', origin);
    out.set('Vary', 'Origin');
  }
  out.set('Cache-Control', 'no-store');
  return out;
}

export async function onRequest(context) {
  const request = context.request;
  const url = new URL(request.url);
  const origin = request.headers.get('Origin') || '';
  const upstream = upstreamFor(url.hostname) + url.pathname.replace(/^\/api/, '') + url.search;

  const headers = new Headers();
  request.headers.forEach(function (value, key) {
    const name = key.toLowerCase();
    if (name === 'host' || name === 'origin' || name === 'cf-connecting-ip' || name === 'x-forwarded-for' || name === 'content-length') return;
    headers.set(key, value);
  });
  if (origin) headers.set('Origin', origin);
  const clientIp = request.headers.get('CF-Connecting-IP');
  if (clientIp) headers.set('X-Forwarded-For', clientIp);

  const init = { method: request.method, headers: headers, redirect: 'manual' };
  if (request.method !== 'GET' && request.method !== 'HEAD') init.body = request.body;

  let upstreamResponse;
  try {
    upstreamResponse = await fetch(upstream, init);
  } catch (error) {
    return new Response(JSON.stringify({ ok: false, error: { code: 'SERVICE_UNAVAILABLE', message: '短链服务暂不可用' } }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    headers: responseHeaders(upstreamResponse.headers, origin)
  });
}

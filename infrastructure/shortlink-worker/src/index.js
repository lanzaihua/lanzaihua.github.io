import { createApp, scheduled } from './app.js';
import { D1Store } from './store.js';

function logEvent(name, detail) {
  // 只记录事件类型、字节数、是否过期等统计；绝不记录 payload、token、完整 URL。
  try { console.log(JSON.stringify({ event: name, detail: detail || {} })); } catch (e) { /* logging is best effort */ }
}

export default {
  async fetch(request, env) {
    const app = createApp({
      store: new D1Store(env.DB),
      env: env,
      log: logEvent
    });
    return app.fetch(request);
  },

  async scheduled(event, env, ctx) {
    const store = new D1Store(env.DB);
    ctx.waitUntil(scheduled(env, store, Math.floor(Date.now() / 1000)));
  }
};

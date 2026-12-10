import { createHash } from 'node:crypto';

const RETURN_KEY = 'notebook-login-return';
const THEME_SCRIPT = `(() => {
  try {
    const theme = localStorage.getItem('notebook-sites-ui-theme');
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  } catch {}
  const theme = document.documentElement.dataset.theme;
  const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]').content = dark ? '#161813' : '#f4f1e9';
})();`;
const SCRIPT = `
const target = document.querySelector('input[name="next"]')?.value || document.body.dataset.next;
if (target && location.hash.startsWith('#/')) {
  try { sessionStorage.setItem('${RETURN_KEY}', JSON.stringify([target, location.hash])); } catch {}
}
if (document.body.dataset.sessionChanged === 'true') {
  try { localStorage.setItem('notebook-session-change', String(Date.now())); } catch {}
  const url = new URL(location.href);
  url.searchParams.delete('signedOut');
  url.searchParams.delete('changed');
  history.replaceState(null, '', url.pathname + url.search + url.hash);
}
`;
export const restoreLoginReturn = `<script>(() => {
  try {
    const raw = sessionStorage.getItem('${RETURN_KEY}');
    if (!raw) return;
    sessionStorage.removeItem('${RETURN_KEY}');
    const [path, hash] = JSON.parse(raw);
    if (!location.hash && location.pathname + location.search === path && typeof hash === 'string' && hash.startsWith('#/')) {
      history.replaceState(null, '', path + hash);
    }
  } catch {}
})();</script>`;

export function loginPath(mode, next = '/', username = '') {
  const query = new URLSearchParams();
  if (mode) query.set('mode', mode);
  if (next !== '/') query.set('next', next);
  if (username) query.set('username', username);
  return '/notebook/login' + (query.size ? '?' + query.toString() : '');
}

const scriptSources = [SCRIPT, THEME_SCRIPT]
  .map(script => "'sha256-" + createHash('sha256').update(script).digest('base64') + "'").join(' ');
const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'self'; script-src " + scriptSources + "; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin'
};
const copy = {
  register: ['注册错题本账号', '第一次使用？请设置错题本用户名和密码。已有错题本账号（包括获准共用的账号）请登录，不必重新注册。'],
  login: ['登录错题本', '输入这个错题本的用户名和对应密码。验证通过后才会绑定；不同错题本账号的资料不会混在一起。'],
  account: ['错题本账号', '你可以创建、绑定或切换多个错题本账号。修改当前账号的密码后，包括共享成员在内的其他设备须用新密码重新登录。'],
  platform: ['验证访问身份', '此私有试点须先通过受邀身份验证。新用户随后设置错题本用户名和密码，已有错题本账号可直接登录。'],
  unavailable: ['暂时无法连接', '账号服务暂不可用，请稍后再试。'],
  offline: ['当前处于离线状态', '连接网络后可重新打开错题本。已打开的页面可继续编辑，恢复连接后可同步已保存的改动。'],
  help: ['动态版使用说明', '通过错题本账号保存、同步与管理四科学习记录。'],
  notFound: ['这个页面不存在', '链接可能写错了，或者页面已移动。']
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export function accountPage({ mode, next = '/', username = '', message = '', accounts = [], active, sessionChanged = false }, status = 200, head = false) {
  if (head) return new Response(null, { status, headers });
  const [title, description] = copy[mode];
  const register = mode === 'register';
  let body;
  if (mode === 'login' || register) {
    body = `<form class="notebook-account-form" method="post" action="/notebook/login">
        <input type="hidden" name="intent" value="${mode}">
        <input type="hidden" name="next" value="${escapeHtml(next)}">
        <div class="field"><label for="username">用户名</label>
        <input id="username" name="username" value="${escapeHtml(username)}" autocomplete="username" required minlength="3" maxlength="32" pattern="[A-Za-z0-9][A-Za-z0-9_.\\-]{2,31}" autocapitalize="none" spellcheck="false" ${register ? 'aria-describedby="username-hint"' : ''}>
        ${register ? '<small class="hint" id="username-hint">3–32 个字符，以英文字母或数字开头，可用下划线、点和连字符。</small>' : ''}</div>
        <div class="field"><label for="password">密码</label>
        <input id="password" type="password" name="password" autocomplete="${register ? 'new-password' : 'current-password'}" required maxlength="256" ${register ? 'minlength="12" aria-describedby="password-hint"' : ''}>
        ${register ? '<small class="hint" id="password-hint">12–128 个字符。</small>' : ''}</div>
        ${register ? '<div class="field"><label for="confirm">确认密码</label><input id="confirm" type="password" name="confirm" autocomplete="new-password" maxlength="256" required></div>' : ''}
        <button class="btn btn-primary" type="submit">${register ? '开通并进入' : '登录'}</button>
      </form>
      <nav class="notebook-account-actions" aria-label="错题本账号入口">
        <a class="linkish" href="${escapeHtml(loginPath(register ? 'login' : 'register', next))}">${register ? '已有账号，去登录' : '注册新账号'}</a>
        ${active ? '<a class="linkish" href="/notebook/account">返回当前账号</a>' : '<a class="linkish" href="/signout-with-chatgpt?return_to=%2Fnotebook%2Flogin" target="_top">切换 ChatGPT 账号</a>'}
      </nav>
      ${!register && accounts.length ? `<nav class="notebook-account-links" aria-label="已绑定账号"><p>已绑定账号</p><ul>
        ${accounts.map(account => `<li><a class="linkish" href="${escapeHtml(loginPath('login', next, account))}">${escapeHtml(account)}</a></li>`).join('')}
      </ul></nav>` : ''}`;
  } else if (mode === 'account') {
    body = `<form class="notebook-account-form" method="post" action="/notebook/account">
      <input type="hidden" name="intent" value="change">
      <div class="field"><label for="account-username">当前用户名</label>
      <input id="account-username" name="username" value="${escapeHtml(username)}" readonly autocomplete="username"></div>
      <div class="field"><label for="password">当前密码</label>
      <input id="password" type="password" name="password" autocomplete="current-password" maxlength="256" required></div>
      <div class="field"><label for="new-password">新密码</label>
      <input id="new-password" type="password" name="newPassword" autocomplete="new-password" minlength="12" maxlength="256" required aria-describedby="password-hint">
      <small class="hint" id="password-hint">12–128 个字符。</small></div>
      <div class="field"><label for="confirm">确认新密码</label>
      <input id="confirm" type="password" name="confirm" autocomplete="new-password" maxlength="256" required></div>
      <button class="btn btn-primary" type="submit">更新密码</button>
      </form>
      <nav class="notebook-account-actions" aria-label="账号管理">
        <a class="linkish" href="/notebook/login?mode=login">切换或绑定账号</a>
        <a class="linkish" href="/notebook/login?mode=register">注册新账号</a>
        <a class="linkish" href="/">返回错题本</a>
      </nav>
      <form class="notebook-account-form" method="post" action="/notebook/account"><button class="btn" name="intent" value="logout" type="submit">退出当前账号</button></form>`;
  } else if (mode === 'help') {
    body = `<div class="md">
      <h2>账号</h2>
      <p>通过 ChatGPT 验证站点访问权限后，注册或登录错题本账号。在「设置与同步 → 管理账号」可以创建、绑定或切换账号，也可以修改密码。获准用户可凭同一组用户名和密码共用一个错题本，不同错题本账号的数据彼此独立。</p>
      <h2>云同步与备份</h2>
      <p>改动先写入浏览器。云同步开启后，错题、笔记及图片、试卷和复习进度会保存到当前账号。用同一账号登录另一台设备，即可加载已同步的记录。已有本机数据时，可在设置中确认上传，也可分别导出本机和云端备份。</p>
      <h2>分享</h2>
      <p>长链接在浏览器生成，短链接将分享内容上传到本站的短链服务。两种链接都使用当前站点网址。接收者需获准访问本站。登录任一错题本账号后，即可查看有效分享。</p>
      <h2>AI 服务</h2>
      <p>AI 功能由浏览器直接连接你在设置中配置的模型服务。API Key 保存在当前浏览器，换设备后需单独配置。</p>
    </div><a class="btn btn-primary" href="/">返回错题本</a>`;
  } else if (mode === 'platform') {
    body = `<a class="btn btn-primary" href="/signin-with-chatgpt?return_to=${encodeURIComponent(loginPath('', next))}" target="_top">继续使用 ChatGPT</a>`;
  } else {
    body = `<a class="btn btn-primary" href="${escapeHtml(next)}">${mode === 'notFound' ? '返回错题本' : '重新打开'}</a>`;
  }

  return new Response(`<!doctype html>
<html lang="zh-CN" data-lang="zh-CN" data-lang-group="cjk" data-theme="auto"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f4f1e9">
<title>${title} · 四科错题本</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="color-scheme" content="light dark">
<script>${THEME_SCRIPT}</script>
<link rel="stylesheet" href="/notebook-account.css">
</head><body class="notebook-account-page" data-next="${escapeHtml(next)}"${sessionChanged ? ' data-session-changed="true"' : ''}>
<main class="panel notebook-account">
  <header class="home-brand"><span class="brand-seal" aria-hidden="true">题</span><span class="home-brand-name">四科错题本</span></header>
  <h1 class="page-title">${title}</h1>${description ? '<p class="notebook-account-intro">' + description + '</p>' : ''}
  ${message ? `<p class="action-message" role="${status >= 400 ? 'alert' : 'status'}">${escapeHtml(message)}</p>` : ''}
  ${body}
</main>${mode !== 'offline' ? '<script>' + SCRIPT + '</script>' : ''}</body></html>`, { status, headers });
}

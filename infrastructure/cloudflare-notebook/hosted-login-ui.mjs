import {hostedAccountSubmitSource} from './hosted-account-submit.mjs';
// Notebook sign-in presentation only. No storage, network calls, or credential handling.
const style=`
:root{color-scheme:light;--paper:#F6F4EE;--surface:#fff;--ink:#302C28;--muted:#655D53;--line:#D8D0C4;--soft:#F0ECE3;--seal:#C8754D;--action:#8F482C;--hover:#773C25;--error:#8F3028;--error-bg:#F7E5E2;--serif:"Noto Serif SC","Songti SC","STSong","SimSun",serif}
@media(prefers-color-scheme:dark){:root{color-scheme:dark;--paper:#1D1B18;--surface:#26231F;--ink:#F2EEE6;--muted:#C1B5A7;--line:#645747;--soft:#302C27;--seal:#D98A61;--action:#E09A72;--hover:#E6A07C;--error:#F3A499;--error-bg:#3D2421}}
*{box-sizing:border-box}body{margin:0;color:var(--ink);background:var(--paper);font:16px/1.6 "Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif}
.shell{width:min(100% - 48px,970px);min-height:100svh;margin:auto;display:grid;align-content:center;padding-block:38px;gap:22px}
header{display:flex;align-items:center;justify-content:space-between;gap:16px}.brand{display:flex;align-items:center;gap:12px;font:700 20px/1.3 var(--serif);text-decoration:none;color:var(--ink)}
.brand-seal{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:9px;background:var(--seal);color:#fff;font:600 22px/1 var(--serif)}
a{color:var(--action);text-underline-offset:4px}a:not(.brand){display:inline-flex;align-items:center;min-height:44px}a:hover{text-decoration:underline}a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--action);outline-offset:3px}
.card{display:grid;grid-template-columns:.84fr 1.16fr;border:1px solid var(--line);border-radius:20px;overflow:clip;background:var(--surface);box-shadow:0 24px 56px -42px #302C2870}
.editorial{padding:clamp(26px,5vw,54px);display:flex;flex-direction:column;justify-content:space-between;gap:28px;background:var(--soft);border-right:1px solid var(--line)}
.kicker{margin:0;color:var(--action);font-size:.78rem;font-weight:700;letter-spacing:.12em}
.editorial h2{margin:14px 0 10px;font:700 clamp(25px,3.4vw,39px)/1.3 var(--serif);letter-spacing:.02em}
p{margin:0}.muted{color:var(--muted)}.subjects{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;list-style:none;padding:14px 0 0;margin:0;border-top:1px solid var(--line);color:var(--muted);font-size:.85rem}
.subjects li::before{content:"";display:inline-block;width:6px;height:6px;background:var(--seal);border-radius:100%;margin-right:8px;vertical-align:2px}
.signin{padding:clamp(24px,5vw,52px);min-width:0}.signin h1{margin:0 0 8px;font:700 clamp(28px,4vw,40px)/1.22 var(--serif);letter-spacing:.01em}
form{display:grid;gap:17px;margin-top:25px}.field{display:grid;gap:7px}.field label{font-size:.91rem;font-weight:650}
input{width:100%;min-width:0;min-height:48px;padding:10px 13px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit}
.password-control{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}.password-control:not(:has(button:not([hidden]))){grid-template-columns:minmax(0,1fr)}
button{cursor:pointer;font:inherit;border-radius:8px}.toggle{color:var(--ink);background:var(--surface);border:1px solid var(--line);padding:0 12px;min-height:48px;white-space:nowrap;font-size:.88rem}.toggle:hover{background:var(--soft)}
.primary{min-height:48px;background:var(--action);color:white;border:1px solid transparent;font-weight:700;margin-top:3px}.primary:hover{background:var(--hover)}
@media(prefers-color-scheme:dark){.primary,.brand-seal{color:#24140C}}
.error{margin-top:16px;padding:11px 13px;color:var(--error);background:var(--error-bg);border-radius:8px;font-size:.9rem}
.footer{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin-top:14px;color:var(--muted);font-size:.87rem}.footer a{font-weight:650}
[hidden]{display:none!important}
@media(max-width:650px){.shell{width:min(100% - 32px,440px);min-height:auto;padding-block:20px 32px;gap:16px}.card{display:block;border-radius:15px}.editorial{display:none}.signin{padding:24px 20px}.brand{font-size:18px}.brand-seal{width:36px;height:36px}header>a:last-child:not(.brand){font-size:.88rem}}
@media(max-width:340px){.shell{width:calc(100% - 24px)}.signin{padding-inline:16px}header{gap:8px}}
`;
const script=`const button=document.getElementById("password-toggle"),input=document.getElementById("login-password");button.hidden=false;button.addEventListener("click",()=>{const reveal=input.type==="password";input.type=reveal?"text":"password";button.textContent=reveal?"隐藏":"显示";button.setAttribute("aria-label",reveal?"隐藏密码":"显示密码");});`;

export function loginMarkup({nonce,escape,action,flow='',register='',back='',error='',username=''}) {
 const esc=escape, n=esc(nonce);
 const brand='<span class="brand"><span class="brand-seal" aria-hidden="true">题</span>四科错题本</span>';
 const notice=error?'<p class="error" id="login-error" role="alert">'+esc(error)+'</p>':'';
 const secretLabel=error?' aria-describedby="login-error"':'';
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta name="robots" content="noindex,nofollow"><title>登录 · 四科错题本</title><style nonce="'+n+'">'+style+'</style></head><body>'+
  '<div class="shell"><header>'+brand+(back?'<a href="'+esc(back)+'" rel="noreferrer">返回错题本</a>':'')+'</header>'+
  '<main class="card"><aside class="editorial" aria-labelledby="study-title"><div><p class="kicker">学习工作台</p><h2 id="study-title">接着上次继续。</h2>'+
  '<p class="muted">把错题、笔记和复习进度接在一起。</p></div><ul class="subjects" aria-label="科目"><li>高等代数</li><li>数学分析</li><li>解析几何</li><li>西方经济学</li></ul></aside>'+
  '<section class="signin" aria-labelledby="login-title"><h1 id="login-title">登录错题本</h1><p class="muted">使用你的错题本账号登录。</p>'+notice+
  '<form data-account-submit="login" method="post" action="'+esc(action)+'">'+(flow?'<input type="hidden" name="cloud_flow" value="'+esc(flow)+'">':'')+
  '<div class="field"><label for="login-username">用户名</label><input id="login-username" name="username" required maxlength="32" autocomplete="username" autocapitalize="none" spellcheck="false" value="'+esc(username)+'"'+secretLabel+'></div>'+
  '<div class="field"><label for="login-password">账号密码</label><div class="password-control"><input id="login-password" type="password" name="password" required autocomplete="current-password" maxlength="256"'+secretLabel+'>'+
  '<button id="password-toggle" class="toggle" type="button" aria-label="显示密码" aria-controls="login-password" hidden>显示</button></div></div>'+
  '<button class="primary" type="submit">登录</button><p class="muted" id="account-submit-status" role="status"></p></form>'+
  (register?'<div class="footer">还没有账号？<a href="'+esc(register)+'">注册账号</a></div>':'')+
  '</section></main></div><script nonce="'+n+'">'+script+hostedAccountSubmitSource+'</script></body></html>';
}

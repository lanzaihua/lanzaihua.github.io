import {hostedAccountSubmitSource} from './hosted-account-submit.mjs';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {loginMarkup} from './hosted-login-ui.mjs';
import {browserChallenge,redeemContinuityProof,hostedLogin,hostedLogout,registerNative,exactOrigin,isOpaque,samePost,passwordConfigOk,getHostedSession,rotateHostedPassword,meetsPasswordPolicy,scoreNewPassword} from './native-credentials.mjs';
const START='/notebook-account/start', SOURCE='/notebook-account/connect', CALLBACK='/notebook-account/callback', CLAIM='/notebook-account/claim', LOGIN='/notebook-account/login', LOGOUT='/notebook-account/logout';
const PASSWORD='/notebook-account/password', DELETE='/notebook-account/delete', REGISTER='/notebook-account/register', CSRF='__Host-notebook-registration-csrf';
const csrfCookie=(v,age)=>CSRF+'='+v+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
const FLOW='__Host-notebook-link-flow', LIMIT=8192;
const policy='密码至少 8 位，须包含大写字母、小写字母和数字；特殊符号可选。';
const tooWeak='密码强度不足。'+policy;
const updateNotice='当前密码强度不足。你可以继续登录，之后在错题本设置中修改密码。'+policy;
const random=()=>randomBytes(32).toString('base64url');
const esc=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const base={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'};
const csp=n=>"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; "+(n?"script-src 'nonce-"+n+"';":'');
// Fixed labels and local scoring only: no requests, persistence, or input logging.
const meterMarker='data-password-strength';
const meter='<div '+meterMarker+' hidden><label>密码强度（估算） <meter min="0" max="3" low="1.5" high="2.5" optimum="3" value="0"></meter></label> <span role="status" aria-live="polite">尚未输入</span></div> ';
function meterScript(nonce){
 return '<script nonce="'+nonce+'">const scorePassword=('+scoreNewPassword.toString()+');const labels=["尚未输入","低：未达到设置要求","中：已达到设置要求","高：建议仍使用独一无二的密码"];for(const panel of document.querySelectorAll("[data-password-strength]")){const input=panel.closest("form").querySelector("input[name=password]"),meter=panel.querySelector("meter"),status=panel.querySelector("[role=status]");const draw=()=>{const level=scorePassword(input.value);meter.value=level;if(status.textContent!==labels[level])status.textContent=labels[level];};panel.hidden=false;input.addEventListener("input",draw);input.addEventListener("change",draw);draw();}</script>';
}
export const page=(title,body,status=200,nonce='')=>{
 const showMeter=body.includes('<div '+meterMarker+' hidden>');
 if(showMeter&&!nonce)nonce=random();
 const html='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><main><h1>'+esc(title)+'</h1>'+body+'</main>'+(showMeter?meterScript(nonce):'')+'</html>';
 return new Response(html,{status,headers:{...base,'Referrer-Policy':'same-origin','Content-Type':'text/html; charset=utf-8','Content-Security-Policy':csp(nonce)}});
};
export const redirect=(url,cookie)=>new Response(null,{status:303,headers:{...base,Location:url,...(cookie?{'Set-Cookie':cookie}:{})}});
// A strict form-action policy must not be relaxed to allow cross-site
// 303s. Serve a same-origin page, then navigate to a validated target.
export function browserHandoff(url,expectedOrigin,path,valid,cookie,passwordNotice=false){
 let target;
 try{
   target=new URL(url);
   if(!exactOrigin(expectedOrigin)||target.origin!==expectedOrigin||target.pathname!==path||
      target.username||target.password||!valid(target))return deny();
 }catch{return deny();}
 const nonce=random();
 const res=page('正在继续',(passwordNotice?'<p role="status">'+esc(updateNotice)+'</p>':'<p>正在跳转…</p>')+
   '<a id="notebook-handoff" href="'+esc(target.href)+'" rel="noreferrer">继续</a>'+
   (passwordNotice?'':'<script nonce="'+nonce+'">location.replace(document.getElementById("notebook-handoff").href)</script>'),200,passwordNotice?'':nonce);
 res.headers.set('Referrer-Policy','no-referrer');
 if(cookie)res.headers.set('Set-Cookie',cookie);
 return res;
}
const flowCookie=(value,max)=>FLOW+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+max;
const deny=()=>page('无法继续','<p>请从错题本的账号页面重新开始。</p>',403),notFound=()=>new Response(null,{status:404,headers:base});
function validPost(r,origin){return samePost(r,origin)&&/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(r.headers.get('Content-Type')||'')&&!(Number(r.headers.get('Content-Length'))>LIMIT);}
export async function readNativeForm(r,origin){
 if(!validPost(r,origin)||!r.body)return null;
 const reader=r.body.getReader(), buf=new Uint8Array(LIMIT);let used=0;
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;if(used+value.length>LIMIT){await reader.cancel();return null;}buf.set(value,used);used+=value.length;}
  const p=new URLSearchParams(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,used)));
  if(new Set(p.keys()).size!==[...p.keys()].length)return null;
  return Object.fromEntries(p);
 }catch{return null;}finally{reader.releaseLock();}
}
function flowVerifier(r){
 const list=(r.headers.get('Cookie')||'').split(';').map(s=>s.trim()).filter(x=>x.startsWith(FLOW+'=')).map(x=>x.slice(FLOW.length+1));
 return list.length===1&&isOpaque(list[0])?list[0]:'';
}
export const consent='<label><input type="checkbox" name="consent" value="yes" required> 我同意接续此账号（不会传输旧密码或笔记）</label> ';
export const passwordInput=(n,ac,cap,showStrength=false)=>'<label>'+esc(cap)+' <input type="password" name="'+esc(n)+'" required autocomplete="'+esc(ac)+'" maxlength="256"></label> '+(showStrength&&n==='password'&&ac==='new-password'?meter:'');
function callbackPage(){
 const n=random();
 const cleanup='const p=new URLSearchParams(location.hash.slice(1)).get("proof");history.replaceState(null,"",location.pathname);document.addEventListener("DOMContentLoaded",()=>{const f=document.querySelector("form");if(!p||p.length>3072||!/^[A-Za-z0-9_.-]+$/.test(p)){f.remove();document.querySelector("main").append("请重新开始账号接续。");return;}f.elements.proof.value=p;f.hidden=false;});';
 return page('确认账号接续','<p>保留原用户名；请设置新站密码。不会自动迁移错题资料。</p><p>'+esc(policy)+'</p><form hidden method="post" action="'+CLAIM+'"><input type="hidden" name="proof">'+passwordInput('password','new-password','新站密码')+passwordInput('confirmPassword','new-password','确认新密码')+consent+'<button>接续账号</button></form><script nonce="'+n+'">'+cleanup+'</script>',200,n);
}
function loginPage(cfg,flow='',status=200,username=''){
 const nonce=random(), registration=cfg.registrationEnabled?REGISTER+(flow?'?cloud_flow='+flow:''):'';
 const back=exactOrigin(cfg.frontendOrigin)&&['/','/test/'].includes(cfg.returnPath)
  ?cfg.frontendOrigin+cfg.returnPath:'';
 const error=status===429?'尝试次数较多，请稍后再试。':status===401?'用户名或密码不正确，请核对后重试。':'';
 const html=loginMarkup({nonce,escape:esc,action:LOGIN,flow,register:registration,back,error,username});
 return new Response(html,{status,headers:{...base,'Referrer-Policy':'same-origin','Content-Type':'text/html; charset=utf-8',
  'Content-Security-Policy':csp(nonce)+" style-src 'nonce-"+nonce+"';"}});
}
export async function destinationRoute(request,cfg){
 const c=cfg?.config,u=new URL(request.url);
 if(!passwordConfigOk(c)||u.origin!==c.audience||
   !cfg.destinationDb||typeof cfg.rateLimit!=='function')return notFound();
 if([START,CALLBACK,CLAIM].includes(u.pathname)&&(!cfg.enrollmentEnabled||!exactOrigin(c.issuer)||!cfg.verificationKey))return notFound();
 const rate=key=>cfg.rateLimit(key,request);
 if(u.pathname===START){
   if(request.method==='GET')return page('使用原错题本账号','<p>只接续本人有权使用的原账号。</p><form method="post" action="'+START+'"><button>前往原站验证</button></form>');
   if(!validPost(request,c.audience)||!await rate('start:edge'))return deny();
   const v=random();return browserHandoff(c.issuer+SOURCE+'?challenge='+browserChallenge(v),c.issuer,SOURCE,
     t=>!t.hash&&t.searchParams.size===1&&isOpaque(t.searchParams.get('challenge')),flowCookie(v,300));
 }
 if(u.pathname===CALLBACK)return request.method==='GET'&&!u.search&&flowVerifier(request)?callbackPage():deny();
 if(u.pathname===CLAIM){
   const f=await readNativeForm(request,c.audience),v=flowVerifier(request);
   if(!f||!v||!await rate('claim:edge'))return deny();
   if(!meetsPasswordPolicy(f.password))return page('密码强度不足','<p role="alert">'+esc(policy)+'</p><a href="'+START+'">重新开始接续</a>',400);
   const r=await redeemContinuityProof({request,fields:{...f,verifier:v},config:c,verificationKey:cfg.verificationKey,db:cfg.destinationDb,rateLimit:rate});
   if(!r.ok){
     if(r.code==='WAIT')return page('请稍后再试','<p>暂时无法继续，原有账号和资料未改动。</p><a href="'+START+'">重新开始验证</a>',429);
     const hint=r.code==='NEEDS_REVIEW'
       ?'没有覆盖任何账号或资料。如果你曾接续成功，请用原用户名和当时设置的新站密码登录。若仍不能登录，请联系站点支持核对。'
       :'请重新在旧站验证。原有账号和资料未改动。';
     const signin=' <a href="'+esc(cfg.claimReturnUrl||LOGIN)+'" rel="noreferrer">返回登录</a>';
     return page('暂未接续账号','<p>'+hint+'</p><a href="'+START+'">重新开始验证</a>'+signin,409);
   }
   if(cfg.afterClaim)return cfg.afterClaim(flowCookie('',0));
   return browserHandoff(c.audience+LOGIN,c.audience,LOGIN,t=>!t.search&&!t.hash,flowCookie('',0));
 }
 if(u.pathname===REGISTER){
   if(!cfg.registrationEnabled)return notFound();
   if(request.method==='GET'){
     const flow=u.searchParams.get('cloud_flow');
     if(u.search&&(!isOpaque(flow)||u.searchParams.size!==1))return deny();
     const field=flow?'<input type="hidden" name="cloud_flow" value="'+esc(flow)+'">':'';
     if(!await rate('register:edge'))return deny();
     const csrf=random();
     const result=page('注册错题本','<p>仅限已获准的新用户。旧账号请走原账号接续流程。</p><p>'+esc(policy)+'</p><form method="post" action="'+REGISTER+'"><input type="hidden" name="csrf" value="'+csrf+'">'+field+'<label>用户名 <input name="username" required maxlength="32" autocomplete="username"></label> <label>一次性注册码 <input name="grant" required maxlength="43" autocomplete="off"></label> '+passwordInput('password','new-password','设置密码',true)+passwordInput('confirmPassword','new-password','确认密码')+'<label><input type="checkbox" name="consent" value="yes" required> 我同意创建新账号</label> <button>注册</button></form>');
     result.headers.set('Set-Cookie',csrfCookie(csrf,300));return result;
   }
   if(u.search)return deny();
   const f=await readNativeForm(request,c.audience);
   if(f?.cloud_flow!==undefined&&!isOpaque(f.cloud_flow))return deny();
   const tags=(request.headers.get('Cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(CSRF+'=')).map(x=>x.slice(CSRF.length+1));
   if(!f||tags.length!==1||!isOpaque(tags[0])||!isOpaque(f.csrf)||!timingSafeEqual(new TextEncoder().encode(tags[0]),new TextEncoder().encode(f.csrf))||!await rate('register:edge'))return deny();
   if(!meetsPasswordPolicy(f.password)){
     const retry=REGISTER+(f.cloud_flow?'?cloud_flow='+f.cloud_flow:'');
     return page('密码强度不足','<p role="alert">'+esc(policy)+'</p><a href="'+esc(retry)+'">返回注册</a>',400);
   }
   if(!await registerNative({request,fields:f,config:c,db:cfg.destinationDb,rateLimit:rate}))return page('暂不能注册','<p>请核对注册信息，或使用原账号接续。</p>',409);
   return browserHandoff(c.audience+LOGIN+(f.cloud_flow?'?cloud_flow='+f.cloud_flow:''),c.audience,LOGIN,
     dst=>!dst.hash&&(!f.cloud_flow?!dst.search:dst.searchParams.size===1&&dst.searchParams.get('cloud_flow')===f.cloud_flow),csrfCookie('',0));
 }
 if(u.pathname===LOGIN){
   if(request.method==='GET'){
     const f=u.searchParams.get('cloud_flow');
     if(u.search&&(!isOpaque(f)||u.searchParams.size!==1))return deny();
     return loginPage(cfg,f||'');
   }
   const f=await readNativeForm(request,c.audience);
   if(!f||!await rate('login:edge')||f.cloud_flow&&!isOpaque(f.cloud_flow))return deny();
   const r=await hostedLogin({request,fields:f,config:c,db:cfg.destinationDb,rateLimit:rate});
   if(!r.ok){
     const browser=(request.headers.get('Accept')||'').includes('text/html');
     if(browser&&(r.status===401||r.status===429)){
       const username=typeof f.username==='string'&&f.username.length<=32?f.username:'';
       return loginPage(cfg,f.cloud_flow||'',r.status,username);
     }
     return r;
   }
   const passwordNotice=!meetsPasswordPolicy(f.password);
   if(f.cloud_flow&&cfg.afterLogin)return cfg.afterLogin({request,flow:f.cloud_flow,result:r,passwordNotice});
   if(passwordNotice&&(request.headers.get('Accept')||'').includes('text/html')){
     const out=page('登录成功','<p role="status">'+esc(updateNotice)+'</p>'+(cfg.rotationEnabled?'<a href="'+PASSWORD+'">修改密码</a>':''));
     out.headers.set('Set-Cookie',r.headers.get('Set-Cookie'));
     return out;
   }
   return r;
 }
 if(u.pathname===DELETE){
   if(typeof cfg.accountDelete!=='function'||u.search)return notFound();
   const session=await getHostedSession({request,config:c,db:cfg.destinationDb});
   if(!session)return page('确认当前账号','<p>继续核对浏览器中的登录状态；若会话已失效，请回到错题本重新登录。</p><a href="'+DELETE+'">继续验证</a>',401);
   if(request.method==='GET'){
     return page('永久删除错题本账号','<dialog open><p>正在操作：<strong>'+esc(session.username)+'</strong></p>'+
       '<p>删除后，所有共用此账号的人都会失去云端错题、笔记与同步历史，且无法恢复。各设备已保存的本地副本不会自动删除。</p>'+
       '<form method="post" action="'+DELETE+'"><input type="hidden" name="expectedUsername" value="'+esc(session.username)+'">'+
       passwordInput('currentPassword','current-password','当前密码')+
       '<label><input name="decision" type="checkbox" value="permanently-delete" required> 我确认永久删除这个账号及其云端资料</label> '+
       '<button>确认永久删除</button></form><a href="'+LOGIN+'">取消</a></dialog>');
   }
   const f=await readNativeForm(request,c.audience);
   if(!f||!await rate('delete:edge'))return deny();
   const result=await cfg.accountDelete(request,f);
   if(!result)return page('未删除账号','<p>请核对当前密码和确认项。没有清除资料。</p><a href="'+DELETE+'">返回确认</a>',403);
   const out=result==='removed-released'?page('账号及云端资料已删除','<p>所有设备的云端会话已退出。清理已核实，用户名已释放。</p>'):
     result==='removed-held'?page('新版云端工作区已清空','<p>所有设备的新版云端会话已退出；旧站资料及用户名预留还需核实，因此尚未释放用户名。</p>'):
     page('删除处理中','<p>账号已停止登录，云端资料正在清理。未确认清理完毕前不会显示已删除。</p>',202);
   out.headers.set('Set-Cookie','__Host-notebook-continuity=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0');
   return out;
 }
 if(u.pathname===PASSWORD){
   if(cfg.rotationEnabled!==true||u.search)return notFound();
   const show=(message='',status=200,username='')=>{const nonce=random();return page('修改错题本密码',(message?'<p role="status">'+esc(message)+'</p>':'')+
     (username?'<p>正在修改账号：<strong>'+esc(username)+'</strong></p>':'')+
     '<p>修改后，这个错题本账号在其他设备和共享成员的旧会话也会退出。学习记录不变。</p><p>'+esc(policy)+'</p>'+
     '<form data-account-submit="password" method="post" action="'+PASSWORD+'">'+(username?'<input type="hidden" name="expectedUsername" value="'+esc(username)+'">':'')+passwordInput('currentPassword','current-password','当前密码')+
     passwordInput('password','new-password','新密码',true)+passwordInput('confirmPassword','new-password','确认新密码')+
     '<button type="submit">保存新密码</button><p id="account-submit-status" role="status"></p></form>'+
     '<script nonce="'+nonce+'">'+hostedAccountSubmitSource+'</script>',status,nonce);};
   if(request.method==='GET'){
    const session=await getHostedSession({request,config:c,db:cfg.destinationDb});
    if(!session) return page('请先重新登录','<p>请回到错题本重新登录，再从设置进入修改密码。</p>',401);
    return show('',200,c.requireRotationAccount===true?session.username:'');
   }
   const f=await readNativeForm(request,c.audience);
   if(!f||!await rate('rotate:edge'))return deny();
   let expected='';
   if(c.requireRotationAccount===true){
    const session=await getHostedSession({request,config:c,db:cfg.destinationDb});
    if(!session||f.expectedUsername!==session.username)return page('未修改密码','<p>当前登录账号已改变或会话已过期，请重新打开设置确认账号。</p>',403);
    expected=session.username;
   }
   if(!meetsPasswordPolicy(f.password))return show(tooWeak,400,expected);
   const rotated=await rotateHostedPassword({request,fields:f,config:c,db:cfg.destinationDb,rateLimit:rate});
   if(!rotated.ok)return show('未修改密码。请核对当前密码、新密码和确认项；会话过期后请重新登录。',rotated.status,expected);
   const result=page('密码已修改','<p>这个账号的旧会话已退出。请回错题本用新密码登录。</p>');
   result.headers.set('Set-Cookie',rotated.headers.get('Set-Cookie'));
   return result;
 }
 if(u.pathname===LOGOUT)return hostedLogout({request,config:c,db:cfg.destinationDb});
 return notFound();
}

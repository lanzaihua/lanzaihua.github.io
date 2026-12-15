import {randomBytes,timingSafeEqual} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {verifyPublicRegistrationChallenge,publicRegistrationChallengeBinding} from './challenge.mjs';
import {commitPublicRegistration,commitWindowedPublicRegistration} from './commit.mjs';
const route='/notebook-account/register', login='/notebook-account/login';
const csrf='__Host-notebook-public-signup';
const widgetOrigin='https://challenges.cloudflare.com';
export const publicSignupProofClient=String.raw`(()=>{const form=document.getElementById('signup-verified-form'),proof=document.getElementById('signup-proof'),submit=document.getElementById('signup-submit'),status=document.getElementById('signup-verification-status');let locked=false,slowSubmit;
const pending=setTimeout(()=>{if(!locked&&!proof.value&&!status.textContent)status.textContent='如果验证组件没有显示，请重新打开本页，或先用已有账号登录。';},8000);
const clear=message=>{clearTimeout(pending);proof.value='';submit.disabled=true;status.textContent=message;};
window.signupAcceptProof=token=>{if(locked)return;if(typeof token!=='string'||!token||token.length>2048||/[^!-~]/.test(token)){clear('验证未完成，请重试。');return;}clearTimeout(pending);proof.value=token;submit.disabled=false;status.textContent='';};
window.signupClearProof=()=>{if(!locked)clear('验证已失效，请重新完成验证。');};
window.addEventListener('pageshow',e=>{if(e.persisted){clearTimeout(slowSubmit);locked=true;clear('请重新打开注册页，再完成验证。');}});
window.addEventListener('error',e=>{if(!locked&&e.target?.id==='signup-turnstile-sdk')clear('验证组件未加载，请重新打开注册页。');},true);
form.addEventListener('submit',e=>{
 if(e.defaultPrevented)return;
 if(locked||!proof.value){e.preventDefault();return;}
 if(window.navigator.onLine===false){e.preventDefault();status.textContent='当前设备未联网。连接恢复后再提交。';return;}
 locked=true;submit.disabled=true;status.textContent='正在提交，请勿重复操作。';
 slowSubmit=setTimeout(()=>{status.textContent='响应较慢，暂不能确认是否已注册。请勿重复提交；网络恢复后可先尝试登录。';},8000);
});
})();`;
const opaque=/^[A-Za-z0-9_-]{43}$/;
const keyShape=/^0x[A-Za-z0-9_-]{10,100}$/;
const esc=v=>String(v).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const notFound=()=>new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}});
const cookie=(value,age=300)=>csrf+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
const csrfValue=(request)=>{
 const a=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(csrf+'='));
 return a.length===1?a[0].slice(csrf.length+1):'';
};
const sameToken=(a,b)=>typeof a==='string'&&typeof b==='string'&&opaque.test(a)&&opaque.test(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const policy='密码至少 8 位，须包含大写字母、小写字母和数字；特殊符号可选。';
function exactAudience(u,s){return typeof s==='string'&&u.protocol==='https:'&&!u.port&&u.origin===s&&!u.username&&!u.password;}

export function createLocalPublicSignupRoute({incumbent,page,passwordInput,browserHandoff,readNativeForm,meetsPasswordPolicy}){
 return async (request,cfg)=>{
  const url=new URL(request.url);
  if(url.pathname!==route||cfg?.publicRegistrationEnabled!==true)return incumbent(request,cfg);
  const pub=cfg.publicSignup;
  if(!exactAudience(url,cfg?.config?.audience)||!pub||!keyShape.test(pub.siteKey||'')||typeof pub.secret!=='string'||
     !/^[^\s]{20,256}$/.test(pub.secret)||typeof pub.digestKey!=='string'||!opaque.test(pub.digestKey)||
     !cfg.destinationDb||typeof cfg.rateLimit!=='function'||typeof pub.ready!=='function'||
     typeof cfg.config.derivePassword!=='function')return notFound();
  if(request.method!=='GET'&&(request.method!=='POST'||request.headers.get('Origin')!==url.origin))return notFound();
  const limit=async key=>{try{return await cfg.rateLimit(key,request)===true;}catch{return false;}};
  if(await limit('public-signup:form-edge')!==true)return new Response(null,{status:429,headers:{'Cache-Control':'private, no-store'}});
  try{if(await pub.ready()!==true)return notFound();}catch{return notFound();}
  const fail=(status=409,weak=false,cloudFlow='')=>{const r=page(weak?'密码强度不足':'暂不能注册',
    '<p role="alert">'+(weak?esc(policy):'请重试注册，或使用原账号登录。')+'</p><a href="'+route+(cloudFlow?'?cloud_flow='+esc(cloudFlow):'')+'">重新开始</a>',status);
    r.headers.set('Referrer-Policy','no-referrer');r.headers.set('Set-Cookie',cookie('',0));return r;};
  if(request.method==='GET'){
   const flow=url.searchParams.get('cloud_flow');
   if(url.search&&(!opaque.test(flow||'')||url.searchParams.size!==1))return fail(400);
   const nonce=randomBytes(32).toString('base64url');
   const scriptNonce=randomBytes(18).toString('base64url');
   const body='<p>'+esc(policy)+'</p><form id="signup-verified-form" method="post" action="'+route+'">'
    +'<input type="hidden" name="csrf" value="'+nonce+'">'+(flow?'<input type="hidden" name="cloud_flow" value="'+esc(flow)+'">':'')
    +'<label>用户名 <input name="username" required maxlength="32" autocomplete="username"></label> '
    +passwordInput('password','new-password','设置密码',true)+passwordInput('confirmPassword','new-password','确认密码')
    +'<p>如果人机验证一直未显示，可以重新打开本页，或先用已有账号登录。</p>'
    +'<noscript><p role="alert">注册需要加载人机验证。请开启 JavaScript 后重试。</p></noscript>'
    +'<div class="cf-turnstile" data-sitekey="'+esc(pub.siteKey)+'" data-action="notebook-public-registration" data-cdata="'+publicRegistrationChallengeBinding(nonce)+'" data-response-field="false" data-callback="signupAcceptProof" data-expired-callback="signupClearProof" data-error-callback="signupClearProof" data-timeout-callback="signupClearProof" data-unsupported-callback="signupClearProof"></div>'
    +'<input id="signup-proof" name="cf-turnstile-response" type="hidden" value=""><p id="signup-verification-status" aria-live="polite">等待验证凭证…</p>'
    +'<label><input type="checkbox" name="consent" value="yes" required> 我同意创建新账号</label> <button id="signup-submit" type="submit" disabled>注册</button></form>'
    +'<script nonce="'+scriptNonce+'">'+publicSignupProofClient+'</script><script id="signup-turnstile-sdk" nonce="'+scriptNonce+'" src="'+widgetOrigin+'/turnstile/v0/api.js" defer></script>';
   const response=page('注册错题本',body,200,scriptNonce);
   const csp=response.headers.get('Content-Security-Policy');
   const localScript=/script-src 'nonce-[A-Za-z0-9_-]+';/;
   if(!csp||!localScript.test(csp))return notFound();
   response.headers.set('Content-Security-Policy',csp.replace(localScript,x=>x.slice(0,-1)+' '+widgetOrigin+';')+' frame-src '+widgetOrigin+';');
   response.headers.set('Referrer-Policy','same-origin');response.headers.set('Set-Cookie',cookie(nonce));return response;
  }
  if(request.method!=='POST'||url.search)return fail(403);
  const fields=await readNativeForm(request,url.origin);
  if(!fields||!sameToken(fields.csrf,csrfValue(request))||
     (fields.cloud_flow!==undefined&&!opaque.test(fields.cloud_flow)))return fail(403);
  const flow=fields.cloud_flow||'';
  if(!meetsPasswordPolicy(fields.password))return fail(400,true,flow);
  if(typeof fields['cf-turnstile-response']!=='string'||!fields['cf-turnstile-response'].trim()){
   // Missing widget output is independent of username and reveals nothing about availability.
   const r=page('人机验证未完成','<p role="alert">没有收到人机验证结果。请重新打开注册页重试，或使用已有账号登录。</p>'+
     '<a href="'+route+(flow?'?cloud_flow='+esc(flow):'')+'">重新打开注册页</a> <a href="'+login+'">已有账号登录</a>',409);
   r.headers.set('Referrer-Policy','no-referrer');r.headers.set('Set-Cookie',cookie('',0));return r;
  }
  const options={enabled:true,db:cfg.destinationDb,username:fields.username,
    token:fields['cf-turnstile-response'],nonce:fields.csrf,password:fields.password,confirmation:fields.confirmPassword,
    consent:fields.consent,digestKey:pub.digestKey,derivePassword:cfg.config.derivePassword,meetsPasswordPolicy,
    rateLimit:limit,verifyChallenge:({token,formNonce})=>verifyPublicRegistrationChallenge({enabled:true,audience:url.origin,
      secret:pub.secret,token,formNonce,...(pub.providerFetch?{fetchImpl:pub.providerFetch}:{})})};
  const ok=pub.requireMutationWindow===true?await commitWindowedPublicRegistration(options,pub.window):await commitPublicRegistration(options);
  if(!ok)return fail(409,false,flow);
  const loginUrl=url.origin+login+(flow?'?cloud_flow='+flow:'');
  return browserHandoff(loginUrl,url.origin,login,u=>!u.hash&&(flow?u.searchParams.size===1&&u.searchParams.get('cloud_flow')===flow:!u.search),cookie('',0));
 };
}

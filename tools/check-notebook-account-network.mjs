import {pathToFileURL} from 'node:url';

const origin='https://lanzaihua.github.io';
const targets={
 formal:'https://four-subject-notebook-cloud-release.lanzaihua.workers.dev',
 isolated:'https://notebook-hosted-check-dec11.lanzaihua.workers.dev',
 inline:'https://four-subject-notebook-human-check.lanzaihua.workers.dev',
};
const widget='https://challenges.cloudflare.com/turnstile/v0/api.js';
const split=s=>(s??'').toLowerCase().split(',').map(x=>x.trim());
const preflight=(method,headers)=>({Origin:origin,'Access-Control-Request-Method':method,'Access-Control-Request-Headers':headers});
export async function checkAccountNetwork({target='formal',fetchImpl=fetch,timeoutMs=10000}={}){
 if(!Object.hasOwn(targets,target))throw Error('choose an exact known account service');
 const back=targets[target];
 const entry=origin+(target==='formal'?'/':'/test/');
 const authProbe=(check,path,method,headers)=>[check,back+path,'OPTIONS',preflight(method,headers)];
 const checks=target==='inline'?[
  ['site',entry,'GET',{}],
  authProbe('accountLogin','/v1/account/login','POST','content-type'),
  authProbe('accountSignupProof','/v1/account/signup-proof','POST','content-type'),
  authProbe('accountRegister','/v1/account/register','POST','content-type'),
  authProbe('accountPassword','/v1/account/change-password','POST','authorization, content-type'),
  authProbe('accountSession','/v1/notebook/meta','GET','authorization'),
  authProbe('accountSwitchLogout','/v1/auth/logout','POST','authorization'),
  ['verificationScript',widget,'GET',{}]
 ]:[
  ['site',entry,'GET',{}],
  ['accountLogin',back+'/notebook-account/login','GET',{}],
  ['accountHandshake',back+'/v1/auth/start','OPTIONS',preflight('POST','content-type')],
  ['accountCallback',back+'/v1/auth/exchange','OPTIONS',preflight('POST','content-type')],
  ['accountSession',back+'/v1/notebook/meta','OPTIONS',preflight('GET','authorization')],
  ['accountSwitchLogout',back+'/v1/auth/logout','OPTIONS',preflight('POST','authorization')],
  ['accountRegister',back+'/notebook-account/register','GET',{}],
  ['accountPassword',back+'/notebook-account/password','GET',{}],
  ['verificationScript',widget,'GET',{}],
 ];
 return await Promise.all(checks.map(async([check,url,method,headers])=>{
  const t=performance.now();
  try{
   const r=await fetchImpl(url,{method,headers,redirect:'manual',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(timeoutMs)});
   let outcome='unexpected-response';
   if(r.status===404&&(method==='OPTIONS'||['accountLogin','accountRegister','accountPassword'].includes(check)))outcome='account-route-not-open';
   else if(check==='site'&&target!=='formal'&&r.status===404)outcome='acceptance-entry-closed';
   else if(r.status>=300&&r.status<400)outcome='redirect-not-followed';
   else if(r.status===429)outcome='rate-limited';
   else if(r.status>=500)outcome='service-unavailable';
   else if(method==='OPTIONS'&&r.status===204){
    const methods=split(r.headers.get('Access-Control-Allow-Methods'));
    const allowed=split(r.headers.get('Access-Control-Allow-Headers'));
    outcome=r.headers.get('Access-Control-Allow-Origin')===origin&&
     (target!=='inline'||r.headers.get('Access-Control-Allow-Credentials')?.toLowerCase()!=='true')&&
     methods.includes(headers['Access-Control-Request-Method'].toLowerCase())&&
     split(headers['Access-Control-Request-Headers']).every(h=>allowed.includes(h))?'preflight-ok':'preflight-cors-mismatch';
   }else if(method==='OPTIONS'&&r.status===403)outcome='preflight-rejected';
   else if(check==='accountPassword'&&r.status===401)outcome='reachable-sign-in-required';
   else if(r.ok&&check==='verificationScript'&&/javascript|ecmascript/i.test(r.headers.get('Content-Type')||''))outcome='script-reached-not-verified';
   else if(r.ok&&['site','accountLogin','accountRegister'].includes(check)&&/text\/html/i.test(r.headers.get('Content-Type')||''))outcome='page-reached-not-tested';
   if(r.body)await r.body.cancel().catch(()=>{});
   return {check,http:r.status,outcome,elapsedMs:Math.round(performance.now()-t)};
  }catch(error){
   const e=error?.cause?.code??error?.name;
   const outcome=['ENOTFOUND','EAI_AGAIN'].includes(e)?'dns-unresolved':
    ['TimeoutError','UND_ERR_CONNECT_TIMEOUT','ETIMEDOUT'].includes(e)?'network-timeout':'connection-failed';
   return {check,http:null,outcome,elapsedMs:Math.round(performance.now()-t)};
  }
 }));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const target=process.argv[2]||'formal';
 const checks=await checkAccountNetwork({target});
 console.log(JSON.stringify({target,networkLocationVerified:false,checks},null,2));
 if(checks.some(x=>!['preflight-ok','page-reached-not-tested','script-reached-not-verified','reachable-sign-in-required'].includes(x.outcome)))process.exitCode=1;
}

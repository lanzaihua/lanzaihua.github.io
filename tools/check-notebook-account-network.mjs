import {pathToFileURL} from 'node:url';

const origin='https://lanzaihua.github.io';
const targets={
 formal:'https://four-subject-notebook-cloud-release.lanzaihua.workers.dev',
 isolated:'https://notebook-hosted-check-dec11.lanzaihua.workers.dev',
};
const widget='https://challenges.cloudflare.com/turnstile/v0/api.js';
const split=s=>(s??'').toLowerCase().split(',').map(x=>x.trim());
export async function checkAccountNetwork({target='formal',fetchImpl=fetch,timeoutMs=10000}={}){
 if(!Object.hasOwn(targets,target))throw Error('choose an exact known account service');
 const back=targets[target];
 const checks=[
  ['site',origin+(target==='isolated'?'/test/':'/'), 'GET',{}],
  ['accountLogin',back+'/notebook-account/login','GET',{}],
  ['accountHandshake',back+'/v1/auth/start','OPTIONS',{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}],
  ['accountRegister',back+'/notebook-account/register','GET',{}],
  ['accountPassword',back+'/notebook-account/password','GET',{}],
  ['verificationScript',widget,'GET',{}],
 ];
 return await Promise.all(checks.map(async([check,url,method,headers])=>{
  const t=performance.now();
  try{
   const r=await fetchImpl(url,{method,headers,redirect:'manual',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(timeoutMs)});
   let outcome='unexpected-response';
   if(r.status===404&&['accountLogin','accountHandshake','accountRegister','accountPassword'].includes(check))outcome='account-route-not-open';
   else if(r.status===429)outcome='rate-limited';
   else if(r.status>=500)outcome='service-unavailable';
   else if(check==='accountHandshake'&&r.status===204&&r.headers.get('Access-Control-Allow-Origin')===origin&&
    split(r.headers.get('Access-Control-Allow-Methods')).includes('post')&&split(r.headers.get('Access-Control-Allow-Headers')).includes('content-type'))outcome='preflight-ok';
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

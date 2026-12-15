import {importJWK} from 'jose';
import {createPasswordAppBridge} from './app-session.mjs';
import {browserHandoff,destinationRoute} from './native-hosted.mjs';
import {queueNativeAccountDeletion,purgeQueuedNativeAccount,canRecoverNativeAccountDeletion} from './native-account-deletion.mjs';
import {exactOrigin} from './native-credentials.mjs';
import {bindNotebookPasswordCompute} from './password-compute.mjs';
// Reuse B's applicationSettings for the exact frontend/backend production gate.
export function passwordSettings(env,common){
 if(!common||env.NOTEBOOK_PASSWORD_ENABLED!=='1'||env.NOTEBOOK_OIDC_ENABLED==='1'||!env.NATIVE_AUTH_DB)return null;
 const useCompute=env.NOTEBOOK_PASSWORD_COMPUTE_REQUIRED==='1';
 // D1 release authentication must not run scrypt in the request Worker.
 if(env.NOTEBOOK_RELEASE_D1_SNAPSHOTS==='1'&&env.NOTEBOOK_PILOT_MODE!=='1'&&!useCompute)return null;
 const derivePassword=useCompute?bindNotebookPasswordCompute(env.NOTEBOOK_PASSWORD_COMPUTE):null;
 if(useCompute&&!derivePassword)return null;
 const {frontend,backend}=common, source=env.NOTEBOOK_PASSWORD_LEGACY_ORIGIN||null;
 const enrollment=env.NOTEBOOK_PASSWORD_ENROLLMENT_ENABLED==='1';
 if((source!==null&&(!exactOrigin(source)||source===frontend.origin||source===backend.origin))||(enrollment&&!source))return null;
 const keyId=env.NOTEBOOK_PASSWORD_LEGACY_KEY_ID||'native-password';
 if(!/^[A-Za-z0-9_-]{3,40}$/.test(keyId))return null;
 let proofJwk;
 try{if(enrollment){
  proofJwk=JSON.parse(env.NOTEBOOK_PASSWORD_LEGACY_PUBLIC_JWK||'null');
  if(!proofJwk||proofJwk.kty!=='EC'||proofJwk.crv!=='P-256'||proofJwk.d!==undefined)return null;
 }}catch{return null;}
 const releaseNative=env.NOTEBOOK_PILOT_MODE!=='1'&&frontend.origin==='https://lanzaihua.github.io'&&env.NOTEBOOK_RELEASE_D1_SNAPSHOTS==='1';
 const releaseLineage=releaseNative&&env.NOTEBOOK_RELEASE_SESSION_LINEAGE==='1';
 const releaseAccounts=releaseNative&&env.NOTEBOOK_RELEASE_ACCOUNT_FLOWS_ENABLED==='1';
 const acceptance=env.NOTEBOOK_MAIN_ACCEPTANCE==='1';
 const acceptanceEnd=Number(env.NOTEBOOK_MAIN_ACCEPTANCE_UNTIL);
 const cutoff=Math.floor(Date.now()/1000);
 if(acceptance&&(!releaseLineage||releaseAccounts||!Number.isInteger(acceptanceEnd)||
   acceptanceEnd<=cutoff||acceptanceEnd>cutoff+3600||
   backend.origin!=='https://notebook-hosted-check-dec11.lanzaihua.workers.dev'||
   (enrollment&&source!=='https://legacy-v10-acceptance-pilot.electeft65.chatgpt.site')))return null;
 if(releaseAccounts&&!releaseLineage)return null;
 const isolated=env.NOTEBOOK_PILOT_MODE==='1'&&frontend.origin!=='https://lanzaihua.github.io'&&frontend.origin===env.NOTEBOOK_PILOT_FRONTEND;
 // Release enrollment remains grant-only: registration verifies complete username
 // reservations and single-use grants in the credential DB before writing.
 const accountDeletionEnabled=env.NOTEBOOK_RELEASE_ACCOUNT_DELETION_ENABLED==='1';
 if(accountDeletionEnabled&&(!releaseAccounts||!canRecoverNativeAccountDeletion(env)))return null;
 // Turning on existing-account settings must never expose registration by itself.
 const registration=(releaseAccounts||isolated)&&env.NOTEBOOK_PASSWORD_REGISTRATION_ENABLED==='1';
 const rotation=releaseAccounts||isolated&&env.NOTEBOOK_PASSWORD_ROTATION_ENABLED==='1';
 const lineage=rotation||releaseLineage;
 const legacyAdmission=enrollment&&(acceptance||isolated)&&env.NOTEBOOK_PASSWORD_LEGACY_ADMISSION_ENABLED==='1';
 return {...common,acceptance,returnPath:acceptance?'/test/':'/',mode:'password',registration,rotation,lineage,enrollment,legacyAdmission,releaseAccounts,proofJwk,loginConfig:{enabled:true,issuer:source,audience:backend.origin,keyId,requireRotationAccount:releaseAccounts,accountDeletionEnabled,...(derivePassword?{derivePassword}:{})}};
}
export function mountPasswordMode(env,config){
 if(config?.mode!=='password')return null;
 const rateLimit=async(key,req)=>{
  // CF-Connecting-IP only from the deployed real edge/runtime. This rate
  // binding is preliminary; a strict across-colo auth quota is also needed.
  const edge=req.headers.get('CF-Connecting-IP')||'unknown';
  if(key==='register:global')return config.releaseAccounts
   ? (await env.AUTH_LIMIT.limit({key:'release-registration-global'})).success
   : Boolean(env.NATIVE_REGISTRATION_GLOBAL_LIMIT && (await env.NATIVE_REGISTRATION_GLOBAL_LIMIT.limit({key:'notebook-registration'})).success);
  const bucket=key.endsWith(':edge')||key.startsWith('password-app-')?'native-edge:'+key+':'+edge:'native-account:'+key;
  return (await env.AUTH_LIMIT.limit({key:bucket})).success;
 };
 const bridge=createPasswordAppBridge({enabled:true,frontend:config.frontend.origin,backend:config.backend.origin,
  loginPath:'/notebook-account/login',registrationEnabled:config.registration,rotationEnabled:config.lineage,legacyAdmissionEnabled:config.legacyAdmission,returnPath:config.returnPath,appDb:env.DB,credentialDb:env.NATIVE_AUTH_DB,
  loginConfig:config.loginConfig,rateLimit});
 if(!bridge)return null;
 const claimReturnUrl=config.acceptance&&config.legacyAdmission?new URL(config.returnPath,config.frontend.origin).href:null;
 return {start:bridge.start,
  async hosted(request){
   return destinationRoute(request,{config:config.loginConfig,destinationDb:env.NATIVE_AUTH_DB,
    frontendOrigin:config.frontend.origin,returnPath:config.returnPath,
    registrationEnabled:config.registration,rotationEnabled:config.rotation,enrollmentEnabled:config.enrollment,verificationKey:config.enrollment?await importJWK(config.proofJwk,'ES256'):null,rateLimit,
    ...(config.loginConfig.accountDeletionEnabled?{async accountDelete(request,fields){
      const input={request,fields,authDb:env.NATIVE_AUTH_DB,config:config.loginConfig,rateLimit:key=>rateLimit(key,request)};
      const accountKey=await queueNativeAccountDeletion(input);
      if(!accountKey)return null;
      try{const result=await purgeQueuedNativeAccount({appDb:env.DB,authDb:env.NATIVE_AUTH_DB,accountKey});
        return result?.removed?(result.usernameReleased?'removed-released':'removed-held'):'pending';}
      catch{return 'pending';}
    }}:{}),
    ...(claimReturnUrl?{claimReturnUrl,afterClaim:cookie=>browserHandoff(
      claimReturnUrl,config.frontend.origin,config.returnPath,
      dst=>!dst.search&&!dst.hash,cookie)}:{}),
    afterLogin:async({request,flow,result,passwordNotice})=>{
      const cookie=result.headers.get('Set-Cookie');
      if(!cookie)return new Response(null,{status:403,headers:{'Cache-Control':'private, no-store'}});
      // Only the new native session minted by the current validated login may
      // become the app principal. Ignore user-supplied cookies for this hop.
      const edgeIp=request.headers.get('CF-Connecting-IP');
      const req=new Request(request.url,{method:'POST',headers:{
       Origin:config.backend.origin,Cookie:cookie.split(';')[0],...(edgeIp?{'CF-Connecting-IP':edgeIp}:{})
      }});
      const completed=await bridge.completeHosted(req,{flow});
      return completed?browserHandoff(completed.location,config.frontend.origin,config.returnPath,
        t=>!t.search&&/^#cloud_ticket=[A-Za-z0-9_-]{43}$/.test(t.hash),cookie,passwordNotice):new Response(null,{status:403,headers:{'Cache-Control':'private, no-store'}});
    }});
 }};

}

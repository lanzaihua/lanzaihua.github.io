// Dormant recovered native-only gateway; no route bindings or deployment file.
import {createHash} from 'node:crypto';
import {releaseRateLimitedEnvironment} from '../release-rate-limit.mjs';
import {passwordSettings,mountPasswordMode} from '../native-mode.mjs';
import {exactOrigin} from '../native-credentials.mjs';
import {exchangeAppTicket,resolveAppPrincipal} from '../app-session.mjs';
import {recoverQueuedNativeAccountDeletions} from '../native-account-deletion.mjs';
import {notebookStore,readJson} from './notebook-store.mjs';
import {snapshotStorage} from './pilot-snapshots.mjs';
import {attachmentRoute,serveAttachments,expireIncompleteAttachments} from './attachment-chunks.mjs';
import {sweepUnreferencedAttachments} from './attachment-retention.mjs';
const PAGE='https://lanzaihua.github.io';
const base={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"};
const routes=new Map([
 ['/v1/auth/start','POST'],['/v1/auth/exchange','POST'],['/v1/auth/logout','POST'],['/v1/notebook/meta','GET'],
 ['/v1/notebook/state','GET,PUT'],['/v1/notebook/import','PUT']
]);
const nativePages=new Set(['/notebook-account/login','/notebook-account/logout','/notebook-account/password','/notebook-account/start','/notebook-account/callback','/notebook-account/claim','/notebook-account/register','/notebook-account/delete']);
const resp=(body,status=200,cors={})=>Response.json(body,{status,headers:{...base,...cors}});
const fail=(status,cors)=>resp({error:status===503?'temporarily_unavailable':'request_not_accepted'},status,cors);
const digest=x=>createHash('sha256').update(x).digest('base64url');
function settings(env) {
 const front=env.NOTEBOOK_FRONTEND, back=env.NOTEBOOK_BACKEND;
 if(!env.DB||!snapshotStorage(env)||!env.AUTH_LIMIT||!exactOrigin(front)||!exactOrigin(back)||front===back)return null;
 if(env.NOTEBOOK_PILOT_MODE==='1'){
  if(front===PAGE||front!==env.NOTEBOOK_PILOT_FRONTEND)return null;
 }else if(front!==PAGE)return null;
 return passwordSettings(env,{frontend:new URL(front),backend:new URL(back)});
}
export function createWorker() {
 return {async fetch(request,env,ctx){
  env=releaseRateLimitedEnvironment(env);
  if(!env)return fail(404);
  const c=settings(env),u=new URL(request.url);
  if(!c||u.origin!==c.backend.origin)return fail(404);
  const native=mountPasswordMode(env,c);
  if(!native)return fail(404);
  if(nativePages.has(u.pathname)){
   try{return await native.hosted(request);}catch{return fail(503);}
  }
  const restore=u.pathname==='/v1/notebook/restore';
  const restoreEnabled=env.NOTEBOOK_PILOT_MODE==='1'?env.NOTEBOOK_RESTORE_ENABLED==='1':
   env.NOTEBOOK_RELEASE_D1_SNAPSHOTS==='1'&&env.NOTEBOOK_RELEASE_RESTORE_ENABLED==='1';
  const attachmentEnabled=env.NOTEBOOK_PILOT_MODE==='1'&&env.NOTEBOOK_PILOT_D1_SNAPSHOTS==='1'&&env.NOTEBOOK_ATTACHMENTS_ENABLED==='1'&&env.ATTACHMENT_LIMIT;
  const fileRoute=attachmentEnabled?attachmentRoute(u.pathname):null;
  const allow=fileRoute?.methods||(restore?(restoreEnabled?'GET,PUT':undefined):routes.get(u.pathname));
  if(!allow||u.search)return fail(404);
  if(request.headers.get('Origin')!==c.frontend.origin)return fail(403);
  const cross={'Access-Control-Allow-Origin':c.frontend.origin,Vary:'Origin'};
  if(request.method==='OPTIONS'){
    const headers=(request.headers.get('Access-Control-Request-Headers')||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
    if(!allow.split(',').includes(request.headers.get('Access-Control-Request-Method'))||headers.some(x=>!['authorization','content-type'].includes(x)))return fail(403,cross);
    return new Response(null,{status:204,headers:{...base,...cross,Vary:'Origin, Access-Control-Request-Method, Access-Control-Request-Headers','Access-Control-Allow-Methods':allow,'Access-Control-Allow-Headers':'Authorization, Content-Type'}});
  }
  if(!allow.split(',').includes(request.method))return fail(405,cross);
  const front=c.frontend.origin,back=c.backend.origin;
  try{
   if(u.pathname==='/v1/auth/start'||u.pathname==='/v1/auth/exchange'){
    const edge=request.headers.get('CF-Connecting-IP')||'unknown';
    if(!(await env.AUTH_LIMIT.limit({key:'native-app:'+edge})).success)return fail(429,cross);
    let body;try{body=await readJson(request,1024);}catch{return fail(400,cross);}
    if(!body||typeof body!=='object'||Array.isArray(body))return fail(400,cross);
    if(u.pathname.endsWith('/start')){
     if(Object.keys(body).some(k=>k!=='challenge'&&k!=='mode'))return fail(400,cross);
     const started=await native.start(request,body);return started?resp(started,200,cross):fail(400,cross);
    }
    if(Object.keys(body).length!==2)return fail(400,cross);
    const issued=await exchangeAppTicket({request,frontend:front,backend:back,db:env.DB,ticket:body.ticket,verifier:body.verifier,credentialDb:c.lineage?env.NATIVE_AUTH_DB:undefined});
    return issued?resp(issued,200,cross):fail(401,cross);
   }
   const principal=await resolveAppPrincipal({request,frontend:front,backend:back,db:env.DB,credentialDb:c.lineage?env.NATIVE_AUTH_DB:undefined});
   if(!principal||!/^[a-f0-9]{64}$/.test(principal.account))return fail(401,cross);
   if(u.pathname==='/v1/auth/logout'){
    await env.DB.withSession('first-primary').prepare('DELETE FROM oidc_sessions WHERE token_hash=?')
     .bind(digest(request.headers.get('Authorization').slice('Bearer '.length))).run();
    return resp({ok:true},200,cross);
   }
   if(fileRoute){
    if(!(await env.ATTACHMENT_LIMIT.limit({key:'attachment:'+principal.account})).success)return fail(429,cross);
    // A valid reservation may reclaim only this owner's unattached files.
    const res=await serveAttachments(request,env.DB,principal,fileRoute,
     env.NOTEBOOK_ATTACHMENT_GC_ENABLED==='1'?sweepUnreferencedAttachments:null);
    return new Response(res.body,{status:res.status,headers:{...Object.fromEntries(res.headers),...base,...cross}});
   }
   if(!(await env.AUTH_LIMIT.limit({key:'native-account:'+principal.account})).success)return fail(429,cross);

   const res=await notebookStore(request,{DB:env.DB,NOTEBOOKS:snapshotStorage(env),ATTACHMENTS_ENABLED:attachmentEnabled?'1':'0',AUTOSYNC_SCOPE:c.releaseAccounts||c.acceptance||env.NOTEBOOK_PILOT_MODE==='1'&&env.NOTEBOOK_AUTOSYNC_ENABLED==='1'?'1':'0'},ctx,principal,u.pathname.split('/').pop());
   return new Response(res.body,{status:res.status,headers:{...Object.fromEntries(res.headers),...base,...cross}});
  }catch{return fail(503,cross);}
 },async scheduled(_event,env){
  // Confirmed jobs are completed even during a deliberate pause of login and deletion.
  await recoverQueuedNativeAccountDeletions(env);
  env=releaseRateLimitedEnvironment(env);
  if(!env||!settings(env))return;
  if(env.NOTEBOOK_RELEASE_D1_SNAPSHOTS==='1'&&env.NOTEBOOK_PILOT_MODE!=='1')await env.AUTH_LIMIT.prune();
  const n=Math.floor(Date.now()/1000), app=env.DB.withSession('first-primary');
  await app.batch(['app_password_flows','oidc_tickets','oidc_sessions'].map(k=>app.prepare('DELETE FROM '+k+' WHERE expires<=?').bind(n)));
  if(passwordSettings(env,{frontend:new URL(env.NOTEBOOK_FRONTEND),backend:new URL(env.NOTEBOOK_BACKEND)})?.lineage)
    await app.prepare('DELETE FROM native_session_lineage WHERE expires<=?').bind(n).run();
  await env.NATIVE_AUTH_DB.withSession('first-primary').prepare('DELETE FROM notebook_sessions WHERE expires_at<=?').bind(n).run();
  if(env.NOTEBOOK_PILOT_MODE==='1'&&env.NOTEBOOK_PILOT_D1_SNAPSHOTS==='1'&&env.NOTEBOOK_ATTACHMENTS_ENABLED==='1'&&env.ATTACHMENT_LIMIT)await expireIncompleteAttachments(env.DB);
  // Completed attachments are handled only by the separately gated per-owner sweep.
 }};
}
export {NotebookPasswordCompute} from '../password-compute.mjs';
export default createWorker();

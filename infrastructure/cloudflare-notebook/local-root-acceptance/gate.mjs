// Standalone acceptance gate. Never imported by the regular release Worker.
const FRONT='https://lanzaihua.github.io';
const BACK='https://four-subject-notebook-cloud-release.lanzaihua.workers.dev';
import { ROOT_ACCEPTANCE_BACKEND } from './origins.mjs';
const ROUTES=new Map([
 ['/notebook-account/login',['GET','POST']],
 ['/notebook-account/logout',['POST']],
 ['/v1/auth/start',['POST','OPTIONS']], ['/v1/auth/exchange',['POST','OPTIONS']],
 ['/v1/auth/logout',['POST','OPTIONS']], ['/v1/notebook/meta',['GET','OPTIONS']],
 ['/v1/notebook/state',['GET','PUT','OPTIONS']], ['/v1/notebook/import',['PUT','OPTIONS']],
 ['/v1/notebook/restore',['GET','PUT','OPTIONS']]
]);
const hidden=()=>new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}});
const hex=/^[a-f0-9]{64}$/;
const markerSql='SELECT role, marker FROM notebook_fixture_marker WHERE slot = 1';
const accountSql='SELECT account_key FROM notebook_credentials LIMIT 3';
export function createRootAcceptance(app, now=()=>Math.floor(Date.now()/1000), backend=BACK){
  if(backend!==BACK&&backend!==ROOT_ACCEPTANCE_BACKEND)throw new Error('Unexpected acceptance backend');
  return {async fetch(request,env,ctx){
    const end=Number(env.ROOT_ACCEPTANCE_END), start=Number(env.ROOT_ACCEPTANCE_START);
    const active=()=>env.ROOT_ACCEPTANCE_ENABLED==='1'&&Number.isSafeInteger(start)&&
      Number.isSafeInteger(end)&&end>start&&end-start<=1800&&now()>=start&&now()<end;
    if(!active())return hidden();
    const url=new URL(request.url);
    if(url.origin!==backend||!ROUTES.get(url.pathname)?.includes(request.method))return hidden();
    if(url.pathname.startsWith('/v1/')&&request.headers.get('Origin')!==FRONT)return hidden();
    const {FIXTURE_DATA, FIXTURE_AUTH, ROOT_FIXTURE_MARKER, ROOT_FIXTURE_KEYS}=env;
    const allowed=typeof ROOT_FIXTURE_KEYS==='string'?ROOT_FIXTURE_KEYS.split(','):[];
    if(allowed.length!==2||new Set(allowed).size!==2||allowed.some(k=>!hex.test(k))||
       typeof ROOT_FIXTURE_MARKER!=='string'||!hex.test(ROOT_FIXTURE_MARKER)||
       !FIXTURE_DATA||!FIXTURE_AUTH||FIXTURE_DATA===FIXTURE_AUTH||env.DB||env.NATIVE_AUTH_DB||
       !env.NOTEBOOK_PASSWORD_COMPUTE||!env.NOTEBOOK_RELEASE_RATE_KEY)return hidden();
    try{
      const data=FIXTURE_DATA.withSession('first-primary'),auth=FIXTURE_AUTH.withSession('first-primary');
      const [a,b]=await Promise.all([data.prepare(markerSql).first(),auth.prepare(markerSql).first()]);
      if(a?.marker!==ROOT_FIXTURE_MARKER||a.role!=='data'||b?.marker!==ROOT_FIXTURE_MARKER||b.role!=='auth'||!active())return hidden();
      const {results}=await auth.prepare(accountSql).all();
      const keys=results?.map(r=>r.account_key);
      if(keys?.length!==2||new Set(keys).size!==2||!keys.every(k=>allowed.includes(k))||!active())return hidden();
      // Build the environment from an allowlist. No enrollment, live D1, Cron, or deletion.
      return await app.fetch(request,{
        DB:FIXTURE_DATA,NATIVE_AUTH_DB:FIXTURE_AUTH,NOTEBOOK_FRONTEND:FRONT,NOTEBOOK_BACKEND:backend,
        NOTEBOOK_PASSWORD_ENABLED:'1',NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1',
        NOTEBOOK_PASSWORD_COMPUTE_REQUIRED:'1',NOTEBOOK_PASSWORD_COMPUTE:env.NOTEBOOK_PASSWORD_COMPUTE,
        NOTEBOOK_RELEASE_RATE_KEY:env.NOTEBOOK_RELEASE_RATE_KEY,NOTEBOOK_RELEASE_ACCOUNT_FLOWS_ENABLED:'1',
        NOTEBOOK_RELEASE_SESSION_LINEAGE:'1',NOTEBOOK_RELEASE_RESTORE_ENABLED:'1'
      },ctx);
    }catch{return hidden();}
  }};
}

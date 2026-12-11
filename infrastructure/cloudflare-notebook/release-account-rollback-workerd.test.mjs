import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

const frontend='https://lanzaihua.github.io',backend='https://candidate.fixture.invalid';
const keyA='a'.repeat(64),keyB='b'.repeat(64);
const obj=k=>'notebooks/'+k+'/00000000-0000-0000-0000-000000000001.json';
test('closed release can finish an already confirmed deletion after an app DB outage', {timeout:45000},async t=>{
 const bundle=await build({stdin:{contents:`
 import app from './recovered-gateway/worker.mjs';
 export default {async fetch(req,env,ctx){
  const path=new URL(req.url).pathname;
  // This trigger exists in the local test wrapper, never in the release.
  if(req.method==='POST'&&path==='/fixture-tick'){
   await app.scheduled({},env,ctx);
   return new Response(null,{status:204});
  }
  return app.fetch(req,env,ctx);
 }};
 `,resolveDir:fileURLToPath(new URL('.',import.meta.url))},write:false,bundle:true,platform:'browser',target:'es2022',format:'esm',external:['node:*']});
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{
  name:'closed-release-rollback',compatibilityDate:'2025-11-01',compatibilityFlags:['nodejs_compat'],
  modules:[{type:'ESModule',path:'fixture.mjs',contents:bundle.outputFiles[0].text}],
  d1Databases:{DB:'rollback-app',NATIVE_AUTH_DB:'rollback-auth'},
  bindings:{NOTEBOOK_FRONTEND:frontend,NOTEBOOK_BACKEND:backend,NOTEBOOK_PASSWORD_ENABLED:'0',
   NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1',NOTEBOOK_RELEASE_SESSION_LINEAGE:'1',
   NOTEBOOK_RELEASE_ACCOUNT_DELETION_ENABLED:'0',NOTEBOOK_RELEASE_DELETION_RECOVERY_ENABLED:'1'}
 }]}));t.after(()=>mf.dispose());
 const app=await mf.getD1Database('DB'),auth=await mf.getD1Database('NATIVE_AUTH_DB');
 async function apply(db,file,line=false){
  const sql=await readFile(new URL(file,import.meta.url),'utf8');
  await db.batch(sql.replace(/^--.*$/gm,'').split(line?'\n':';').map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)));
 }
 for(const f of ['recovered-gateway/schema.sql','recovered-gateway/restore-migration.sql','native-session-lineage.sql','recovered-gateway/d1-release-snapshots.sql'])await apply(app,f);
 for(const f of ['native-credentials.sql','native-registration.sql'])await apply(auth,f);
 // Compare existing rows before/after the additive migration.
 await auth.prepare('INSERT INTO notebook_credentials VALUES (?,?,?,?,?,?,?,?)').bind(keyB,'existing-other','0'.repeat(64),'1'.repeat(64),'source-other','grant-other','fixture',1).run();
 const before=await auth.prepare('SELECT account_key,username,enrolled_at FROM notebook_credentials WHERE account_key=?').bind(keyB).first();
 await apply(auth,'native-registration-used-names.sql',true);
 await apply(auth,'native-account-deletion.sql',true);
 await apply(app,'recovered-gateway/account-deletion.sql',true);
 assert.deepEqual(await auth.prepare('SELECT account_key,username,enrolled_at FROM notebook_credentials WHERE account_key=?').bind(keyB).first(),before);
 await auth.prepare('INSERT INTO notebook_credentials VALUES (?,?,?,?,?,?,?,?)').bind(keyA,'confirmed-release','0'.repeat(64),'1'.repeat(64),'native:'+keyA,'grant-a','fixture',1).run();
 assert.equal(await auth.prepare('SELECT release_owner FROM native_registration_reserved WHERE username=?').bind('confirmed-release').first('release_owner'),keyA);
 for(const id of [keyA,keyB]){
  await app.prepare('INSERT INTO notebook_release_snapshot_objects VALUES(?,?,?,?)').bind(obj(id),3,1,'c'.repeat(64)).run();
  await app.prepare('INSERT INTO notebook_release_snapshot_parts VALUES(?,?,?)').bind(obj(id),0,'YWJj').run();
  await app.prepare('INSERT INTO notebook_accounts VALUES(?,?,?,?,?,?,?)').bind(id,1,'write',obj(id),'fixture',null,null).run();
 }
 await auth.prepare('INSERT INTO native_account_deletion_jobs VALUES(?,?)').bind(keyA,Math.floor(Date.now()/1000)).run();
 const check=async()=>[await auth.prepare('SELECT COUNT(*) AS n FROM native_account_deletion_jobs').first('n'),
  await auth.prepare('SELECT COUNT(*) AS n FROM native_registration_reserved WHERE username=?').bind('confirmed-release').first('n'),
  await app.prepare('SELECT COUNT(*) AS n FROM notebook_accounts WHERE account_key=?').bind(keyA).first('n'),
  await app.prepare('SELECT COUNT(*) AS n FROM notebook_accounts WHERE account_key=?').bind(keyB).first('n')];
 const fetch=path=>mf.dispatchFetch(backend+path,{method:'POST'});
 assert.equal((await fetch('/notebook-account/delete')).status,404);
 await app.prepare(`CREATE TRIGGER fixture_outage BEFORE DELETE ON notebook_accounts WHEN OLD.account_key='${keyA}' BEGIN SELECT RAISE(ABORT,'fixture outage'); END`).run();
 assert.equal((await fetch('/fixture-tick')).status,204);
 assert.deepEqual(await check(),[1,1,1,1],'failure retains the job, name and both D1 workspaces');
 await app.prepare('DROP TRIGGER fixture_outage').run();
 assert.equal((await fetch('/fixture-tick')).status,204);
 assert.deepEqual(await check(),[0,0,0,1]);
 assert.equal((await fetch('/fixture-tick')).status,204);
 assert.deepEqual(await check(),[0,0,0,1],'retry is idempotent and does not touch the other account');
 assert.equal((await fetch('/notebook-account/delete')).status,404);
});

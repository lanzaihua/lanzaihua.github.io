import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes,randomUUID,scryptSync} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

import {ROOT_ACCEPTANCE_BACKEND} from './local-root-acceptance/origins.mjs';
const front='https://lanzaihua.github.io', configuredReleaseOrigin='https://four-subject-notebook-cloud-release.lanzaihua.workers.dev';
const ids=['a'.repeat(64),'b'.repeat(64)],mark=randomBytes(32).toString('hex');
const hash=(value,encoding='hex')=>createHash('sha256').update(value).digest(encoding);
const random=()=>randomBytes(32).toString('base64url');

for(const [label,back] of [['previous local fixture',configuredReleaseOrigin],['separate test Worker',ROOT_ACCEPTANCE_BACKEND]])test('root-origin acceptance: '+label,{timeout:60000},async t=>{
 const entry=fileURLToPath(new URL('recovered-gateway/worker.mjs',import.meta.url));
 const gate=fileURLToPath(new URL('local-root-acceptance/gate.mjs',import.meta.url));
 const workerEntry=fileURLToPath(new URL('local-root-acceptance/worker.mjs',import.meta.url));
 const opts=back===ROOT_ACCEPTANCE_BACKEND?{entryPoints:[workerEntry]}:{stdin:{contents:`import app,{NotebookPasswordCompute} from ${JSON.stringify(entry)};
  import {createRootAcceptance} from ${JSON.stringify(gate)};
  export {NotebookPasswordCompute};
  export default createRootAcceptance(app);`,resolveDir:fileURLToPath(new URL('.',import.meta.url))}};
 const bundle=await build({...opts,write:false,bundle:true,platform:'browser',target:'es2022',format:'esm',external:['node:*']});
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{
  name:'notebook-password-fixture',compatibilityDate:'2026-12-04',compatibilityFlags:['nodejs_compat'],
  modules:[{type:'ESModule',path:'worker.mjs',contents:bundle.outputFiles[0].text}],
  d1Databases:{FIXTURE_DATA:'root-fixture-app',FIXTURE_AUTH:'root-fixture-auth'},
  durableObjects:{NOTEBOOK_PASSWORD_COMPUTE:{className:'NotebookPasswordCompute',useSQLite:true}},
  bindings:{ROOT_ACCEPTANCE_ENABLED:'1',ROOT_ACCEPTANCE_START:String(Math.floor(Date.now()/1000)-1),
   ROOT_ACCEPTANCE_END:String(Math.floor(Date.now()/1000)+600),
   ROOT_FIXTURE_MARKER:mark,ROOT_FIXTURE_KEYS:ids.join(','),NOTEBOOK_RELEASE_RATE_KEY:random()}
 }]}));
 t.after(()=>mf.dispose());
 const app=await mf.getD1Database('FIXTURE_DATA'), auth=await mf.getD1Database('FIXTURE_AUTH');
 for(const [db,files] of [[app,['recovered-gateway/schema.sql','recovered-gateway/restore-migration.sql','recovered-gateway/d1-release-snapshots.sql','native-flows.sql','native-session-lineage.sql']],[auth,['native-credentials.sql','release-rate-limit.sql']]]){
  for(const file of files){
   const sql=await readFile(new URL(file,import.meta.url),'utf8');
   await db.batch(sql.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)));
  }
 }
 for(const [db,role] of [[app,'data'],[auth,'auth']]){
  await db.prepare('CREATE TABLE notebook_fixture_marker (slot INTEGER PRIMARY KEY, role TEXT, marker TEXT)').run();
  await db.prepare('INSERT INTO notebook_fixture_marker VALUES (1,?,?)').bind(role,mark).run();
 }
 async function fixture(account,username,password='Qa9'+random()){
  const salt=randomBytes(32).toString('hex');
  const verifier=scryptSync(password,salt,32,{N:32768,r:8,p:3,maxmem:48*1024*1024}).toString('hex');
  await auth.prepare('INSERT INTO notebook_credentials(account_key,username,password_salt,password_hash,source_subject,consent_jti,credential_version,enrolled_at) VALUES (?,?,?,?,?,?,?,?)')
   .bind(account,username,salt,verifier,random(),random(),'scrypt-v1-32768-8-3',Math.floor(Date.now()/1000)).run();
  await app.prepare('INSERT INTO oidc_admissions VALUES (?,?,?,?)')
   .bind(hash(JSON.stringify(['notebook-password-v1',account]),'base64url'),account,username,'owner').run();
  return password;
 }
 const call=(path,method,headers={},body)=>mf.dispatchFetch(back+path,{method,headers,body});
 const api=(path,method,body,token)=>call(path,method,{
  Origin:front,...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})
 },body===undefined?undefined:JSON.stringify(body));
 const form=(path,fields,cookie)=>call(path,'POST',{Origin:back,'Content-Type':'application/x-www-form-urlencoded',...(cookie?{Cookie:cookie}:{})},new URLSearchParams(fields).toString());
 async function login(username,password,expected=200,notice=false){
  const verifier=random();
  const begin=await api('/v1/auth/start','POST',{challenge:hash(verifier,'base64url')});
  assert.equal(begin.status,200,'start auth');
  const url=new URL((await begin.json()).authorizationUrl);
  assert.equal(url.origin,back);
  const login=await form(url.pathname,{username,password,cloud_flow:url.searchParams.get('cloud_flow')});
  assert.equal(login.status,expected,'password handoff');
  const html=await login.text();
  assert.equal(html.includes('当前密码强度不足'),notice);
  if(expected!==200)return;
  const urlMatch=html.match(/id="notebook-handoff" href="([^"]+)"/);
  assert.ok(urlMatch,'handoff is present');
  const handoff=new URL(urlMatch[1]);assert.equal(handoff.origin,front);assert.equal(handoff.pathname,'/');
  const ticket=new URLSearchParams(handoff.hash.slice(1)).get('cloud_ticket');
  const end=await api('/v1/auth/exchange','POST',{ticket,verifier});
  assert.equal(end.status,200,'exchange after redirect');
  return {token:(await end.json()).token,cookie:login.headers.get('Set-Cookie').split(';')[0]};
 }
 const get=s=>api('/v1/notebook/state','GET',undefined,s.token);
 if(back===ROOT_ACCEPTANCE_BACKEND)assert.equal((await mf.dispatchFetch(configuredReleaseOrigin+'/v1/notebook/meta',{headers:{Origin:front}})).status,404);
 const password=await fixture(ids[0],'synthetic-a');
 const otherPassword=await fixture(ids[1],'synthetic-b');
 const a=await login('synthetic-a',password), b=await login('synthetic-b',otherPassword);
 const state=title=>({entries:{gaodai:[{id:'a-only',title}],shufen:[],jieji:[],xijing:[]}});
 const put=(path,baseRev,value)=>api('/v1/notebook/'+path,'PUT',{baseRev,writeId:randomUUID(),...value},a.token);
 assert.equal((await put('import',0,{state:state('before')})).status,200);
 assert.equal((await (await get(b)).json()).state,null);
 assert.equal((await put('state',1,{state:state('after')})).status,200);
 const restore=await put('restore',2,{restoreRev:1});
 assert.equal(restore.status,200);
 assert.equal((await (await get(a)).json()).state.entries.gaodai[0].title,'before');
 assert.equal((await (await get(b)).json()).rev,0);
 for(const endpoint of ['register','delete','password']){
  assert.equal((await form('/notebook-account/'+endpoint,{},a.cookie)).status,404);
 }
 await fixture('c'.repeat(64),'synthetic-extra');
 assert.equal((await get(a)).status,404);
});

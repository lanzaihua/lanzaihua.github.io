import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes,randomUUID,scryptSync} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

const front='https://notebook-front.test', back='https://notebook-auth.test';
const hash=(value,encoding='hex')=>createHash('sha256').update(value).digest(encoding);
const random=()=>randomBytes(32).toString('base64url');

test('private D1: immediate login after password rotation preserves the notebook', {timeout:60000}, async t=>{
 const entry=fileURLToPath(new URL('recovered-gateway/worker.mjs',import.meta.url));
 const bundle=await build({entryPoints:[entry],write:false,bundle:true,platform:'browser',target:'es2022',format:'esm',external:['node:*']});
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{
  name:'notebook-password-fixture',compatibilityDate:'2026-12-04',compatibilityFlags:['nodejs_compat'],
  modules:[{type:'ESModule',path:'worker.mjs',contents:bundle.outputFiles[0].text}],
  d1Databases:{DB:'private-test-app',NATIVE_AUTH_DB:'private-test-auth'},
  durableObjects:{NOTEBOOK_PASSWORD_COMPUTE:{className:'NotebookPasswordCompute',useSQLite:true}},
  ratelimits:{AUTH_LIMIT:{namespace_id:'112',simple:{limit:100,period:60}}},
  bindings:{NOTEBOOK_FRONTEND:front,NOTEBOOK_BACKEND:back,NOTEBOOK_PILOT_FRONTEND:front,NOTEBOOK_PILOT_MODE:'1',
   NOTEBOOK_PASSWORD_ENABLED:'1',NOTEBOOK_PASSWORD_COMPUTE_REQUIRED:'1',NOTEBOOK_PASSWORD_ROTATION_ENABLED:'1',NOTEBOOK_PILOT_D1_SNAPSHOTS:'1'}
 }]}));
 t.after(()=>mf.dispose());
 const app=await mf.getD1Database('DB'), auth=await mf.getD1Database('NATIVE_AUTH_DB');
 for(const [db,files] of [[app,['recovered-gateway/schema.sql','recovered-gateway/restore-migration.sql','recovered-gateway/pilot-snapshots.sql','native-flows.sql','native-session-lineage.sql']],[auth,['native-credentials.sql']]]){
  for(const file of files){
   const sql=await readFile(new URL(file,import.meta.url),'utf8');
   await db.batch(sql.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)));
  }
 }
 async function fixture(username,password='Qa9'+random()){
  const account=randomBytes(32).toString('hex'),salt=randomBytes(32).toString('hex');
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
  const handoff=new URL(urlMatch[1]);assert.equal(handoff.origin,front);
  const ticket=new URLSearchParams(handoff.hash.slice(1)).get('cloud_ticket');
  const end=await api('/v1/auth/exchange','POST',{ticket,verifier});
  assert.equal(end.status,200,'exchange after redirect');
  return {token:(await end.json()).token,cookie:login.headers.get('Set-Cookie').split(';')[0]};
 }
 const get=s=>api('/v1/notebook/state','GET',undefined,s.token);
 let password=await fixture('synthetic-a','oldweak');
 const otherPassword=await fixture('synthetic-b');
 let session=await login('synthetic-a',password,200,true);
 const other=await login('synthetic-b',otherPassword);
 const title='synthetic note retained across password changes';
 const state={entries:{gaodai:[{id:'synthetic-note',title}],shufen:[],jieji:[],xijing:[]}};
 const saved=await api('/v1/notebook/import','PUT',{baseRev:0,writeId:randomUUID(),state},session.token);
 assert.equal(saved.status,200);
 assert.equal((await saved.json()).rev,1);
 const weakChange=await form('/notebook-account/password',{currentPassword:password,password:'NoDigitHere',confirmPassword:'NoDigitHere'},session.cookie);
 assert.equal(weakChange.status,400);
 assert.match(await weakChange.text(),/密码强度不足/);
 const afterRejected=await get(session);
 assert.equal(afterRejected.status,200);
 assert.equal((await afterRejected.json()).state.entries.gaodai[0].title,title);
 for(let i=0;i<5;i++){
  const parallelSession=await login('synthetic-a',password,200,i===0),next=i===0?'Qa9Long8':'Qa9'+random();
  const changed=await form('/notebook-account/password',{currentPassword:password,password:next,confirmPassword:next},session.cookie);
  assert.equal(changed.status,200);
  assert.match(changed.headers.get('Set-Cookie'),/Max-Age=0/);
  await changed.arrayBuffer();
  // Include the order that previously failed in the private hosted check.
  if(i%2===0)await login('synthetic-a',password,401);
  const nextSession=await login('synthetic-a',next);
  const restored=await get(nextSession);assert.equal(restored.status,200);
  const data=await restored.json();assert.equal(data.rev,1);assert.equal(data.state.entries.gaodai[0].title,title);
  for(const old of [session,parallelSession]){const gone=await get(old);assert.equal(gone.status,401);await gone.arrayBuffer();}
  if(i%2!==0)await login('synthetic-a',password,401);
  session=nextSession;password=next;
 }
 const isolated=await get(other);assert.equal(isolated.status,200);
 assert.equal((await isolated.json()).rev,0);
});


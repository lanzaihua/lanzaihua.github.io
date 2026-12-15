import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createLocalPublicSignupRoute} from './form.mjs';
import {publicRegistrationChallengeBinding as bind} from './challenge.mjs';
import {publicRegistrationLedgerSchema} from './commit.mjs';
const dir=new URL('../../',import.meta.url);
const rootPath=fileURLToPath(dir);
const {destinationRoute,page,passwordInput,browserHandoff,readNativeForm}=await import(pathToFileURL(join(rootPath,'native-hosted.mjs')).href);
const {meetsPasswordPolicy}=await import(pathToFileURL(join(rootPath,'native-credentials.mjs')).href);
const handle=createLocalPublicSignupRoute({incumbent:destinationRoute,page,passwordInput,browserHandoff,readNativeForm,meetsPasswordPolicy});
const origin='https://notebook-fixture.example.invalid', url=origin+'/notebook-account/register';
const goodPass='FixtureA9Strong', flow='2'.repeat(43);
function fixture(t){
 const d=new DatabaseSync(':memory:');t.after(()=>d.close());
 for(const m of ['native-credentials.sql','native-registration.sql','native-registration-used-names.sql'])d.exec(readFileSync(join(rootPath,m),'utf8'));
 d.exec(publicRegistrationLedgerSchema);d.exec('INSERT INTO native_registration_control VALUES(1,1)');
 const view={prepare(q){const s=d.prepare(q);let p=[];return {bind(...b){p=b;return this;},first(){return s.get(...p);},run(){if(q.includes("RETURNING 1 AS inserted"))return {success:true,results:s.all(...p),meta:{changes:2}};return {meta:{changes:Number(s.run(...p).changes)}};}};},batch(a){d.exec('BEGIN');try{const z=a.map(x=>x.run());d.exec('COMMIT');return z;}catch(e){d.exec('ROLLBACK');throw e;}}};
 let currentBinding='',providerHits=0,providerStatus=true,quota=true;
 const cfg={config:{enabled:true,audience:origin,keyId:'fixture',derivePassword:async()=>Buffer.alloc(32,11)},destinationDb:{withSession:()=>view},rateLimit:async()=>quota,
  registrationEnabled:true,publicRegistrationEnabled:true,publicSignup:{siteKey:'0xfixture-only-key123',secret:'fixture-only-test-secret-large',digestKey:'D'.repeat(43),
    ready:async()=>d.prepare('SELECT reservation_inventory_complete AS ready FROM native_registration_control').get()?.ready===1,
    providerFetch:async()=>{providerHits++;return Response.json({success:providerStatus,hostname:new URL(origin).hostname,action:'notebook-public-registration',challenge_ts:new Date().toISOString(),cdata:currentBinding});}}};
 const get=async(s='')=>{
  const r=await handle(new Request(url+s),cfg),html=await r.text();
  const csrf=html.match(/name="csrf" value="([^"]+)"/)?.[1]; if(csrf)currentBinding=bind(csrf);
  return {r,html,csrf,cookie:r.headers.get('Set-Cookie')?.split(';')[0]};
 };
 const post=(f,field={},other={})=>handle(new Request(url,{method:'POST',headers:{Origin:origin,Cookie:f.cookie,'Content-Type':'application/x-www-form-urlencoded',...other},body:new URLSearchParams({csrf:f.csrf,username:'new-account',password:goodPass,confirmPassword:goodPass,consent:'yes','cf-turnstile-response':'isolated-test-token',...field})}),cfg);
 return {d,cfg,get,post,hits:()=>providerHits,deny:()=>{providerStatus=false;},overQuota:()=>{quota=false;},count:()=>d.prepare('SELECT COUNT(*) AS n FROM notebook_credentials').get().n};
}
test('actual local GET exposes a no-invite form with secure scoped challenge',async t=>{
 const f=fixture(t),{r,html,csrf}=await f.get('?cloud_flow='+flow);
 assert.equal(r.status,200);assert.match(html,/class="cf-turnstile"/);assert.doesNotMatch(html,/name="grant"/);
 assert.ok(html.includes(bind(csrf)));assert.ok(html.includes(flow));
 assert.match(r.headers.get('Set-Cookie'),/__Host-notebook-public-signup=.*HttpOnly; Secure; SameSite=Strict/);
 const cp=r.headers.get('Content-Security-Policy');
 assert.match(cp,/form-action 'self'/);assert.match(cp,/frame-src https:\/\/challenges.cloudflare.com/);assert.doesNotMatch(cp,/'unsafe-inline'|https:\/\/\*/);
 assert.equal(r.headers.get('Referrer-Policy'),'same-origin');
});
test('valid isolated POST creates one account and only hands off to login; fresh sign-in is required',async t=>{
 const f=fixture(t),g=await f.get('?cloud_flow='+flow);
 const r=await f.post(g,{cloud_flow:flow});
 assert.equal(r.status,200);const html=await r.text();assert.match(html,/id="notebook-handoff"/);
 assert.ok(html.includes('/notebook-account/login?cloud_flow='+flow));assert.equal(f.count(),1);
 assert.match(r.headers.get('Set-Cookie'),/Max-Age=0/);assert.equal(f.hits(),1);
 const login=await handle(new Request(origin+'/notebook-account/login'),f.cfg);assert.equal(login.status,200);
 const policy=login.headers.get('Content-Security-Policy');assert.doesNotMatch(policy,/challenges.cloudflare.com/);
});
test('default keeps current invitation form; misconfig and incomplete inventory hide public entry',async t=>{
 const f=fixture(t);f.cfg.publicRegistrationEnabled=false;assert.match((await f.get()).html,/name="grant" required/);
 f.cfg.publicRegistrationEnabled=true;f.cfg.publicSignup.secret='';assert.equal((await f.get()).r.status,404);
 f.cfg.publicSignup.secret='test-secret-only-acceptable';f.d.exec('UPDATE native_registration_control SET reservation_inventory_complete=0');
 assert.equal((await f.get()).r.status,404);assert.equal(f.hits(),0);assert.equal(f.count(),0);
});
test('invalid origin, CSRF, flow and weak password do not call verification or write',async t=>{
 const f=fixture(t),g=await f.get();
 assert.equal((await f.post(g,{},{Origin:'https://wrong.example.invalid'})).status,404);
 assert.equal((await f.post(g,{},{Origin:'null'})).status,404);
 assert.equal((await f.post(g,{csrf:'a'.repeat(43)})).status,403);
 assert.equal((await f.post(g,{cloud_flow:'bad'})).status,403);
 assert.equal((await f.post(g,{password:'weak',confirmPassword:'weak'})).status,400);
 assert.equal(f.hits(),0);assert.equal(f.count(),0);
});
test('invalid proof and unavailable capacity never create an account',async t=>{
 const f=fixture(t),g=await f.get();f.deny();
 assert.equal((await f.post(g)).status,409);
 f.overQuota();assert.equal((await f.post(g)).status,429);
 assert.equal(f.hits(),1);assert.equal(f.count(),0);
});
test('public response does not disclose cause of username rejection',async t=>{
 const f=fixture(t);
 f.d.exec("INSERT INTO native_registration_reserved(username) VALUES('used-fixture')");
 const g=await f.get(),r1=await f.post(g,{username:'USED-fixture'});
 const k=await f.get();f.deny();const r2=await f.post(k,{username:'unused-fixture','cf-turnstile-response':'test-token-2'});
 assert.equal(r1.status,409);assert.equal(r2.status,409);
 assert.equal(await r1.text(),await r2.text());
 assert.equal(f.count(),0);
});

test('invalid duplicate form fields are rejected before provider contact',async t=>{
 const f=fixture(t),g=await f.get(),body=new URLSearchParams([['csrf',g.csrf],['csrf',g.csrf]]);
 const r=await handle(new Request(url,{method:'POST',headers:{Origin:origin,Cookie:g.cookie,'Content-Type':'application/x-www-form-urlencoded'},body}),f.cfg);
 assert.equal(r.status,403);assert.equal(f.hits(),0);assert.equal(f.count(),0);
});
test('old challenge cannot validate a newer form; retries omit challenge material',async t=>{
 const f=fixture(t),old=await f.get(),fresh=await f.get();
 assert.notEqual(old.csrf,fresh.csrf);
 const r=await f.post(old);
 const html=await r.text();assert.equal(r.status,409);assert.equal(f.hits(),1);assert.equal(f.count(),0);
 assert.doesNotMatch(html,/isolated-test-token|cf-turnstile-response/);assert.match(r.headers.get('Cache-Control'),/no-store/);
});
test('rolling back public form prevents pending post, while a created user can still log in',async t=>{
 const f=fixture(t),form=await f.get();const created=await f.post(form);
 assert.equal(created.status,200);const pending=await f.get();
 f.cfg.publicRegistrationEnabled=false;
 assert.equal((await f.post(pending,{username:'second-user','cf-turnstile-response':'new-token'})).status,403);
 assert.equal(f.count(),1);
 const accept=await handle(new Request(origin+'/notebook-account/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},
   body:new URLSearchParams({username:'new-account',password:goodPass})}),f.cfg);
 assert.equal(accept.status,200);assert.match(accept.headers.get('Set-Cookie'),/^__Host-notebook-continuity=/);assert.equal(f.count(),1);
});

test('unloaded human verification offers recovery without checking names or writing credentials',async t=>{
 const f=fixture(t);f.d.exec("INSERT INTO native_registration_reserved(username) VALUES('used-fixture')");
 const g=await f.get('?cloud_flow='+flow);assert.match(g.html,/如果人机验证一直未显示/);
 assert.match(g.html,/<noscript>/);
 const r=await f.post(g,{username:'used-fixture',cloud_flow:flow,'cf-turnstile-response':''});
 const h=await r.text();assert.equal(r.status,409);assert.match(h,/人机验证未完成/);
 assert.ok(h.includes('/notebook-account/register?cloud_flow='+flow));
 const fresh=await f.get('?cloud_flow='+flow);
 const r2=await f.post(fresh,{username:'unused-fixture',cloud_flow:flow,'cf-turnstile-response':' '});
 assert.equal(await r2.text(),h);assert.equal(f.hits(),0);assert.equal(f.count(),0);
 assert.match(r.headers.get('Cache-Control'),/no-store/);
});

test('signup has one controlled proof field, CSP nonce, and disabled submit until callback', async t=>{
 const f=fixture(t),{r,html}=await f.get();assert.equal(r.status,200);assert.match(html,/data-response-field="false"/);assert.match(html,/data-callback="signupAcceptProof"/);
 assert.equal((html.match(/name="cf-turnstile-response"/g)||[]).length,1);assert.match(html,/<button id="signup-submit" type="submit" disabled>/);
 const ns=[...html.matchAll(/<script(?: id="[^"]+")? nonce="([^"]+)"/g)].map(m=>m[1]);assert.ok(ns.length>=2);assert.ok(ns.every(n=>n===ns[0]));assert.ok(r.headers.get('Content-Security-Policy').includes("'nonce-"+ns[0]+"'"));
});

test('weak-network signup preserves verification, never duplicates submission, and treats timeout as unknown',async()=>{
 const {runInNewContext}=await import('node:vm');
 const {publicSignupProofClient}=await import('./form.mjs');
 const nodes={'signup-proof':{value:''},'signup-submit':{disabled:true},'signup-verification-status':{textContent:''}};
 const events={}, timers=new Map;let n=0;
 nodes['signup-verified-form']={addEventListener:(key,fn)=>{events[key]=fn;}};
 const win={navigator:{onLine:false},addEventListener:(k,fn)=>{events[k]=fn;}};
 runInNewContext(publicSignupProofClient,{window:win,document:{getElementById:id=>nodes[id]},setTimeout:fn=>{timers.set(++n,fn);return n;},clearTimeout:id=>timers.delete(id)});
 const click=()=>{let blocked=false;events.submit({preventDefault(){blocked=true;}});return !blocked;};
 assert.equal(click(),false);
 win.signupAcceptProof('fixture-proof');
 assert.equal(nodes['signup-verification-status'].textContent,'');
 assert.equal(click(),false);
 assert.match(nodes['signup-verification-status'].textContent,/未联网/);
 win.navigator.onLine=true;assert.equal(click(),true);assert.equal(click(),false);
 for(const fn of timers.values())fn();
 assert.match(nodes['signup-verification-status'].textContent,/暂不能确认是否已注册/);
 events.pageshow({persisted:true});assert.equal(nodes['signup-proof'].value,'');assert.equal(click(),false);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {passwordSettings} from './native-mode.mjs';
import {destinationRoute} from './native-hosted.mjs';

test('independent native login need not trust a legacy origin; enrollment still requires one',async()=>{
 const frontend=new URL('https://main.fixture.invalid'),backend=new URL('https://auth.fixture.invalid');
 const db={};
 const env={NATIVE_AUTH_DB:db,NOTEBOOK_PASSWORD_ENABLED:'1',NOTEBOOK_PILOT_MODE:'1',
   NOTEBOOK_PILOT_FRONTEND:frontend.origin,NOTEBOOK_PASSWORD_REGISTRATION_ENABLED:'1',NOTEBOOK_PASSWORD_ROTATION_ENABLED:'1'};
 const settings=passwordSettings(env,{frontend,backend});
 assert.equal(settings.mode,'password');
 assert.equal(settings.rotation,true);
 assert.equal(settings.loginConfig.issuer,null);
 const conf={config:settings.loginConfig,destinationDb:db,rateLimit:async()=>true,registrationEnabled:settings.registration,enrollmentEnabled:settings.enrollment};
 assert.equal((await destinationRoute(new Request(backend.origin+'/notebook-account/login'),conf)).status,200);
 assert.equal((await destinationRoute(new Request(backend.origin+'/notebook-account/register'),conf)).status,200);
 assert.equal((await destinationRoute(new Request(backend.origin+'/notebook-account/start'),conf)).status,404);
 assert.equal(passwordSettings({...env,NOTEBOOK_PASSWORD_ENROLLMENT_ENABLED:'1'},{frontend,backend}),null);
 assert.equal(passwordSettings({...env,NOTEBOOK_PASSWORD_LEGACY_ORIGIN:'http://not-https.invalid'},{frontend,backend}),null);
 const prod=passwordSettings({...env,NOTEBOOK_PILOT_FRONTEND:'https://lanzaihua.github.io'},{frontend:new URL('https://lanzaihua.github.io'),backend});
 assert.equal(prod.registration,false);
 assert.equal(prod.rotation,false);
});

test('required private password compute fails closed when the binding is missing',()=>{
 const frontend=new URL('https://front.fixture.invalid'),backend=new URL('https://auth.fixture.invalid');
 const env={NATIVE_AUTH_DB:{},NOTEBOOK_PASSWORD_ENABLED:'1',NOTEBOOK_PASSWORD_COMPUTE_REQUIRED:'1'};
 assert.equal(passwordSettings(env,{frontend,backend}),null);
 const namespace={idFromName:()=>({}),get:()=>({fetch:async()=>new Response(null,{status:503})})};
 const configured=passwordSettings({...env,NOTEBOOK_PASSWORD_COMPUTE:namespace},{frontend,backend});
 assert.equal(typeof configured.loginConfig.derivePassword,'function');
 return assert.rejects(configured.loginConfig.derivePassword('not-a-real-password','0'.repeat(64)),/unavailable/);
});

test('legacy admission requires enrollment and stays off for the public frontend',()=>{
 const frontend=new URL('https://front.fixture.invalid'),backend=new URL('https://auth.fixture.invalid');
 const env={NATIVE_AUTH_DB:{},NOTEBOOK_PASSWORD_ENABLED:'1',NOTEBOOK_PILOT_MODE:'1',
  NOTEBOOK_PILOT_FRONTEND:frontend.origin,NOTEBOOK_PASSWORD_LEGACY_ORIGIN:'https://old.fixture.invalid',
  NOTEBOOK_PASSWORD_ENROLLMENT_ENABLED:'1',NOTEBOOK_PASSWORD_LEGACY_ADMISSION_ENABLED:'1',
  NOTEBOOK_PASSWORD_LEGACY_PUBLIC_JWK:JSON.stringify({kty:'EC',crv:'P-256'})};
 assert.equal(passwordSettings(env,{frontend,backend}).legacyAdmission,true);
 assert.equal(passwordSettings({...env,NOTEBOOK_PASSWORD_LEGACY_ADMISSION_ENABLED:'0'},{frontend,backend}).legacyAdmission,false);
 assert.equal(passwordSettings({...env,NOTEBOOK_PASSWORD_ENROLLMENT_ENABLED:'0'},{frontend,backend}).legacyAdmission,false);
 assert.equal(passwordSettings({...env,NOTEBOOK_PILOT_MODE:'0'},{frontend,backend}).legacyAdmission,false);
 const publicFrontend=new URL('https://lanzaihua.github.io');
 assert.equal(passwordSettings({...env,NOTEBOOK_PILOT_FRONTEND:publicFrontend.origin},{frontend:publicFrontend,backend}).legacyAdmission,false);
});

test('release D1 requires bound private password compute; existing pilots remain opt-in',async()=>{
 const frontend=new URL('https://lanzaihua.github.io'),backend=new URL('https://release.fixture.invalid');
 const common={frontend,backend};
 const base={NATIVE_AUTH_DB:{},NOTEBOOK_PASSWORD_ENABLED:'1',NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1'};
 const result=Buffer.alloc(32, 0xaa);
 const namespace={idFromName:()=>({}),get:()=>({fetch:async()=>new Response(result,{headers:{'Content-Type':'application/octet-stream'}})})};
 assert.equal(passwordSettings(base,common),null);
 assert.equal(passwordSettings({...base,NOTEBOOK_PASSWORD_COMPUTE_REQUIRED:'0',NOTEBOOK_PASSWORD_COMPUTE:namespace},common),null);
 assert.equal(passwordSettings({...base,NOTEBOOK_PASSWORD_COMPUTE_REQUIRED:'1'},common),null);
 const configured=passwordSettings({...base,NOTEBOOK_PASSWORD_COMPUTE_REQUIRED:'1',NOTEBOOK_PASSWORD_COMPUTE:namespace},common);
 assert.equal(configured.mode,'password');
 assert.deepEqual(await configured.loginConfig.derivePassword('fixture-password','0'.repeat(64)),result);
 const pilot=passwordSettings({...base,NOTEBOOK_PILOT_MODE:'1'},common);
 assert.equal(pilot.mode,'password');
 assert.equal(pilot.loginConfig.derivePassword,undefined);
});

test('existing-account settings and registration can be turned on separately',async()=>{
 const common={frontend:new URL('https://lanzaihua.github.io'),backend:new URL('https://release.fixture.invalid')};
 const ns={idFromName:()=>({}),get:()=>({})};
 const base={NATIVE_AUTH_DB:{},NOTEBOOK_PASSWORD_ENABLED:'1',NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1',
   NOTEBOOK_PASSWORD_COMPUTE_REQUIRED:'1',NOTEBOOK_PASSWORD_COMPUTE:ns};
 assert.equal(passwordSettings({...base,NOTEBOOK_RELEASE_ACCOUNT_FLOWS_ENABLED:'1'},common),null);
 const active=passwordSettings({...base,NOTEBOOK_RELEASE_ACCOUNT_FLOWS_ENABLED:'1',NOTEBOOK_RELEASE_SESSION_LINEAGE:'1'},common);
 assert.equal(active.registration,false);assert.equal(active.rotation,true);assert.equal(active.lineage,true);
 const conf={config:active.loginConfig,destinationDb:base.NATIVE_AUTH_DB,registrationEnabled:active.registration,
   enrollmentEnabled:active.enrollment,rotationEnabled:active.rotation,rateLimit:async()=>true};
 const url=path=>new URL(path,common.backend).href;
 const login=await destinationRoute(new Request(url('/notebook-account/login')),conf);
 assert.equal(login.status,200);assert.doesNotMatch(await login.text(),/获准新用户注册/);
 assert.equal((await destinationRoute(new Request(url('/notebook-account/register')),conf)).status,404);
 assert.equal((await destinationRoute(new Request(url('/notebook-account/register'),{method:'POST',
   headers:{Origin:common.backend.origin},body:new URLSearchParams({username:'fixture-not-admitted'})}),conf)).status,404);
 assert.equal(passwordSettings({...base,NOTEBOOK_RELEASE_ACCOUNT_FLOWS_ENABLED:'1',NOTEBOOK_RELEASE_SESSION_LINEAGE:'1',
   NOTEBOOK_PASSWORD_REGISTRATION_ENABLED:'1'},common).registration,true);
 const rollback=passwordSettings({...base,NOTEBOOK_RELEASE_SESSION_LINEAGE:'1'},common);
 assert.equal(rollback.registration,false);assert.equal(rollback.rotation,false);assert.equal(rollback.lineage,true);
});

test('main-site acceptance stays scoped to the dedicated test backend, callback path and deadline',()=>{
 const frontend=new URL('https://lanzaihua.github.io');
 const backend=new URL('https://notebook-hosted-check-dec11.lanzaihua.workers.dev');
 const ns={idFromName:()=>({}),get:()=>({})}, now=Math.floor(Date.now()/1000);
 const base={NATIVE_AUTH_DB:{},NOTEBOOK_PASSWORD_ENABLED:'1',NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1',
   NOTEBOOK_PASSWORD_COMPUTE_REQUIRED:'1',NOTEBOOK_PASSWORD_COMPUTE:ns,
   NOTEBOOK_RELEASE_SESSION_LINEAGE:'1',NOTEBOOK_MAIN_ACCEPTANCE:'1',NOTEBOOK_MAIN_ACCEPTANCE_UNTIL:String(now+1800)};
 const smoke=passwordSettings(base,{frontend,backend});
 assert.equal(smoke.returnPath,'/test/');
 assert.equal(smoke.registration,false);assert.equal(smoke.legacyAdmission,false);
 for(const overrides of [{NOTEBOOK_MAIN_ACCEPTANCE_UNTIL:String(now-1)},{NOTEBOOK_MAIN_ACCEPTANCE_UNTIL:String(now+7200)},
   {NOTEBOOK_RELEASE_ACCOUNT_FLOWS_ENABLED:'1'},{NOTEBOOK_RELEASE_SESSION_LINEAGE:'0'}])
  assert.equal(passwordSettings({...base,...overrides},{frontend,backend}),null);
 assert.equal(passwordSettings(base,{frontend,backend:new URL('https://notebook-production.fixture.invalid')}),null);
 assert.equal(passwordSettings({...base,NOTEBOOK_MAIN_ACCEPTANCE:'0'},{frontend,backend}).returnPath,'/');
});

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

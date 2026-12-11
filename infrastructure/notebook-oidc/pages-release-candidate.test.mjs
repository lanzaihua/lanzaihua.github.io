import {test} from 'node:test';
import assert from 'node:assert/strict';
import configTools from '../../tools/notebook-cloud-release-config.js';
import {createPagesCloudAdapter} from './pages-adapter.mjs';
import {createCloudEditSession} from './cloud-edit-session.mjs';

const backend='https://notebook-cloud.sample-account.workers.dev';
const {releaseConfig,RELEASE_FRONTEND,D1_MAX_STATE_BYTES}=configTools;
const config=releaseConfig({NOTEBOOK_RELEASE_BACKEND:backend});
const opaque='x'.repeat(43);
function fixture(origin=RELEASE_FRONTEND,returned=false){
 const calls=[],nav=[],slot=new Map(returned?[
  ['sanke-cloud-pkce-txn',JSON.stringify({verifier:opaque,until:Date.now()+5000,intent:'workspace'})]
 ]:[]);
 const w={crypto,btoa,location:{origin,hash:returned?'#cloud_ticket='+opaque:'',pathname:'/',search:'',assign:u=>nav.push(u)},
  history:{replaceState:(_a,_b,p)=>assert.equal(p,'/')},
  sessionStorage:{getItem:k=>slot.get(k),setItem:(k,v)=>slot.set(k,v),removeItem:k=>slot.delete(k)},
  async fetch(url,init){calls.push({url,init});if(url.pathname.endsWith('/exchange'))return Response.json({token:opaque,expiresIn:60});
   return Response.json({authorizationUrl:backend+'/notebook-account/login?cloud_flow='+opaque});}};
 return {calls,nav,w};
}

test('release entry pins original Pages and accepts only a separate canonical Worker, never preview or short-link services',()=>{
 assert.equal(config.frontendOrigin,RELEASE_FRONTEND);
 for(const bad of ['https://abc.pages.dev','https://test.example.workers.dev','https://notebook-pilot.abc.workers.dev',
  'https://shortlink.abc.workers.dev','https://abc.abc.workers.dev/path','https://abc.abc.workers.dev:3443','https://abc.abc.workers.dev/',
  'http://abc.abc.workers.dev','https://abc.abc.workers.dev.attacker.invalid','https://u@abc.abc.workers.dev'])
  assert.throws(()=>releaseConfig({NOTEBOOK_RELEASE_BACKEND:bad}));
 assert.throws(()=>releaseConfig({NOTEBOOK_RELEASE_BACKEND:backend,NOTEBOOK_PREVIEW_BACKEND:backend}));
 const other=fixture('https://else.example.invalid');
 assert.equal(createPagesCloudAdapter(config,other.w),null);
 assert.equal(other.calls.length,0);
 const main=fixture();
 for(const extra of [{registrationEnabled:true},{autosyncEnabled:true},{attachmentsEnabled:true},{rotationEnabled:true},
  {onboardingEnabled:true},{vaultBrokerOrigin:backend},{backendOrigin:'https://pilot.abc.workers.dev'}]){
  assert.equal(createPagesCloudAdapter({...config,...extra},main.w),null);
 }
});

test('candidate loads silently, explicit login sends only PKCE, flow returns without upload',async()=>{
 const f=fixture(),a=createPagesCloudAdapter(config,f.w);
 assert.equal(a.onboardingEnabled,false);assert.equal(a.registrationEnabled,false);assert.equal(a.autosyncEnabled,false);
 assert.equal(await a.hasSession(),false);assert.equal(f.calls.length,0);
 await a.beginAuth({mode:'login',intent:'cloud-workspace'});
 assert.equal(f.calls[0].url.href,backend+'/v1/auth/start');assert.equal(f.calls[0].init.credentials,'omit');
 assert.deepEqual(Object.keys(JSON.parse(f.calls[0].init.body)),['challenge']);
 assert.match(f.nav[0],/\/notebook-account\/login\?cloud_flow=/);
 const ret=fixture(RELEASE_FRONTEND,true),signed=createPagesCloudAdapter(config,ret.w);
 assert.equal(await signed.hasSession(),true);
 assert.deepEqual(ret.calls.map(x=>x.url.pathname),['/v1/auth/exchange']);
 const state={entries:{shufen:[{title:'字'.repeat(D1_MAX_STATE_BYTES)}]}};
 await assert.rejects(signed.saveState({baseRev:0,writeId:'fixture',state}),{status:413});
 assert.equal(ret.calls.length,1);
});

test('server size rejection keeps draft and original revision, and does not retry automatically',async()=>{
 let writes=0;
 const base={entries:{shufen:[]}},draft={entries:{shufen:[{id:'fixture'}]}};
 const s=createCloudEditSession({getState:async()=>({rev:1,state:base}),saveState:async()=>{writes++;throw Object.assign(Error('too_large'),{status:413});}},
 {normalizeSnapshot:JSON.stringify});
 await s.open();s.stage(draft);
 assert.equal((await s.flush()).status,'too-large');
 assert.equal(s.status().revision,1);assert.deepEqual(s.currentState(),base);assert.deepEqual(s.exportUncommitted(),draft);
 assert.equal(s.close(),false);await assert.rejects(s.flush(),/cannot_save/);assert.equal(writes,1);
});

test('candidate restore transport is disabled unless explicitly selected; still needs login',async()=>{
 const plain=fixture(),off=createPagesCloudAdapter(config,plain.w);
 assert.equal(off.previewRestore,undefined);
 assert.equal(off.restorePrevious,undefined);
 const enabled=releaseConfig({NOTEBOOK_RELEASE_BACKEND:backend,NOTEBOOK_RELEASE_RESTORE:'1'});
 const f=fixture(),a=createPagesCloudAdapter(enabled,f.w);
 assert.equal(typeof a.previewRestore,'function');
 await assert.rejects(a.previewRestore(),{status:401});
 assert.equal(f.calls.length,0);
 assert.equal(createPagesCloudAdapter({...enabled,restoreEnabled:'1'},f.w),null);
});

test('candidate account affordances are explicit and independent of autosync',async()=>{
 const f=fixture(),plain=createPagesCloudAdapter(config,f.w);
 assert.equal(plain.takeBindingReturn,undefined);
 assert.equal(plain.passwordManagementUrl,undefined);
 const enabled=releaseConfig({NOTEBOOK_RELEASE_BACKEND:backend,NOTEBOOK_RELEASE_ACCOUNT_FLOWS:'1',NOTEBOOK_RELEASE_REGISTRATION:'1'});
 const a=createPagesCloudAdapter(enabled,f.w);
 assert.equal(a.onboardingEnabled,true);
 assert.equal(a.registrationEnabled,true);
 assert.equal(a.autosyncEnabled,false);
 assert.equal(a.isAuthenticatedNow(),false);
 assert.equal(a.passwordManagementUrl,backend+'/notebook-account/password');
 assert.equal(typeof a.takeBindingReturn,'function');
 assert.equal(f.calls.length,0);
 assert.equal(createPagesCloudAdapter({...enabled,autosyncEnabled:true},f.w),null);
 assert.equal(createPagesCloudAdapter({...enabled,onboardingEnabled:false},f.w),null);
});

test('release autosync is opt-in at build time and requires isolated account storage',()=>{
 const f=fixture();
 assert.throws(()=>releaseConfig({NOTEBOOK_RELEASE_BACKEND:backend,NOTEBOOK_RELEASE_AUTOSYNC:'1'}));
 const enabled=releaseConfig({NOTEBOOK_RELEASE_BACKEND:backend,NOTEBOOK_RELEASE_ACCOUNT_FLOWS:'1',NOTEBOOK_RELEASE_AUTOSYNC:'1'});
 assert.equal(createPagesCloudAdapter(enabled,f.w).autosyncEnabled,true);
 assert.equal(createPagesCloudAdapter({...enabled,offlineWorkspaces:false},f.w),null);
 assert.equal(f.calls.length,0);
});

test('existing-account UI never offers new registration without its own opt-in',async()=>{
 const flags={NOTEBOOK_RELEASE_BACKEND:backend,NOTEBOOK_RELEASE_ACCOUNT_FLOWS:'1',NOTEBOOK_RELEASE_AUTOSYNC:'1'};
 const closed=fixture(),a=createPagesCloudAdapter(releaseConfig(flags),closed.w);
 assert.equal(a.registrationEnabled,false);
 assert.equal(a.autosyncEnabled,true);
 assert.equal(a.onboardingEnabled,true);
 await assert.rejects(a.beginAuth({mode:'register'}),/native_registration_not_configured/);
 assert.equal(closed.calls.length,0);
 const open=fixture(),b=createPagesCloudAdapter(releaseConfig({...flags,NOTEBOOK_RELEASE_REGISTRATION:'1'}),open.w);
 assert.equal(b.registrationEnabled,true);
});

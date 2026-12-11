import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPagesCloudAdapter as create} from './pages-adapter.mjs';
const origin='https://lanzaihua.github.io',backend='https://sync.test.invalid',
  login=backend+'/notebook-account/login',opaque=()=>Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
const config={enabled:true,backendOrigin:backend,authorizationUrl:login,rollout:'local-recovery'};
function fixture({hash='',pending=null}={}){
  const sent=[],nav=[],slot=new Map(),method={};
  if(pending)slot.set('sanke-cloud-pkce-txn',JSON.stringify(pending));
  const w={crypto,btoa,location:{origin,hash,pathname:'/',search:'',assign:u=>nav.push(u)},
    history:{replaceState(_a,_b,url){assert.equal(url,'/');}},
    sessionStorage:{getItem:k=>slot.get(k),removeItem:k=>slot.delete(k),setItem:(k,v)=>slot.set(k,v)},
    async fetch(url,init){sent.push({url,init});return method.reply?.(url,init)??Response.json({},{status:404});}};
  return {w,sent,nav,slot,method};
}
test('public adapter stays inert until configured, accepts only fixed native login target, and uploads no data to auth',async()=>{
  const f=fixture();
  assert.equal(create({...config,enabled:false},f.w),null);
  assert.equal(create({...config,backendOrigin:'http://none.invalid'},f.w),null);
  assert.equal(f.sent.length,0);
  const a=create(config,f.w);
  assert.equal(a.onboardingEnabled,false);
  f.method.reply=()=>Response.json({authorizationUrl:'https://fake-access.invalid/'});
  await assert.rejects(a.beginAuth(),/unexpected_authorization_destination/);
  assert.equal(f.nav.length,0);
  assert.equal(f.slot.size,0);
  const flow=opaque();
  f.method.reply=()=>Response.json({authorizationUrl:login+'?cloud_flow='+flow});
  await a.beginAuth({mode:'login',intent:'legacy-import-preview'});
  assert.equal(f.nav[0],login+'?cloud_flow='+flow);
  const latest=f.sent.at(-1);
  const body=JSON.parse(latest.init.body);
  assert.deepEqual(Object.keys(body),['challenge']);
  await assert.rejects(a.beginAuth({mode:'register'}),/native_registration_not_configured/);
  assert.equal(create({...config,authorizationUrl:'https://private-access.invalid/notebook-account/login'},f.w),null);
  assert.match(body.challenge,/^[A-Za-z0-9_-]{43}$/);
  assert.equal(latest.init.credentials,'omit');
  assert.equal(latest.init.redirect,'error');
  assert.equal(latest.init.referrerPolicy,'no-referrer');
  assert.equal(latest.init.headers.has('Authorization'),false);
});
test('return ticket requires local pending PKCE; authenticates in-memory, preview only, does not accept conflict as acknowledgement',async()=>{
  const ticket=opaque(),token=opaque();
  const rogue=fixture({hash:'#cloud_ticket='+ticket});
  assert.equal(await create(config,rogue.w).hasSession(),false);
  assert.equal(rogue.sent.length,0);
  const f=fixture({hash:'#cloud_ticket='+ticket,pending:{verifier:opaque(),until:Date.now()+1000,intent:'migration'}});
  f.method.reply=(url,opts)=>{
    if(url.pathname.endsWith('exchange'))return Response.json({token,expiresIn:600});
    assert.equal(opts.headers.get('Authorization'),'Bearer '+token);
    if(url.pathname.endsWith('meta'))return Response.json({rev:0,hasCloudState:false});
    return Response.json({rev:1,writeId:'wrong'}, {status:409});
  };
  const a=create(config,f.w);
  assert.equal(a.takeAuthenticatedReturn(),true);
  assert.equal(a.takeAuthenticatedReturn(),false);
  assert.equal(f.slot.size,0);
  assert.equal(await a.hasSession(),true);
  assert.equal(f.sent.length,1);
  assert.equal((await a.previewTarget()).rev,0);
  assert.equal(f.sent.length,2);
  assert.ok(f.sent.every(({init})=>init.credentials==='omit'&&init.cache==='no-store'&&init.redirect==='error'));
  await assert.rejects(a.commitImport({baseRev:0,writeId:'demo',state:{entries:{}}}),{status:409});
  assert.equal(f.slot.size,0);
});

test('preview mode is pinned to its exact isolated origin and will not use production',()=>{
  const frontendOrigin='https://preview.fixture.invalid';
  const c={...config,mode:'isolated-preview',frontendOrigin};
  const f=fixture();
  assert.equal(create(c,f.w),null);
  assert.equal(create({...c,frontendOrigin:origin},f.w),null);
  f.w.location.origin=frontendOrigin;
  assert.equal(create(c,f.w).frontendOrigin,frontendOrigin);
  assert.equal(create({...c,frontendOrigin:frontendOrigin+'/'},f.w),null);
  assert.equal(create({...c,backendOrigin:origin,authorizationUrl:origin+'/notebook-account/login'},f.w),null);
  assert.equal(create({...c,mode:'unrecognised'},f.w),null);
  assert.equal(f.sent.length,0);
});


test('invited registration starts only in the exact isolated frontend and remains same-tab',async()=>{
  const f=fixture(),frontendOrigin='https://register.fixture.invalid',flow=opaque();
  f.w.location.origin=frontendOrigin;
  const a=create({...config,mode:'isolated-preview',frontendOrigin,registrationEnabled:true},f.w);
  assert.equal(a.registrationEnabled,true);
  f.method.reply=()=>Response.json({authorizationUrl:backend+'/notebook-account/register?cloud_flow='+flow+'&other=unexpected'});
  await assert.rejects(a.beginAuth({mode:'register'}),/unexpected_authorization_destination/);
  assert.equal(f.slot.size,0);
  f.method.reply=()=>Response.json({authorizationUrl:backend+'/notebook-account/register?cloud_flow='+flow});
  await a.beginAuth({mode:'register',intent:'cloud-workspace'});
  assert.equal(f.nav[0],backend+'/notebook-account/register?cloud_flow='+flow);
  assert.deepEqual(Object.keys(JSON.parse(f.sent.at(-1).init.body)),['challenge','mode']);
  f.w.location.origin=origin;
  assert.equal(create({...config,registrationEnabled:true},f.w).registrationEnabled,false);
});

test('saved account selection verifies the resulting session before permitting any notebook read or write',async()=>{
  const frontendOrigin='https://bindings.fixture.invalid',scope=opaque(),other=opaque(),token=opaque(),ticket=opaque(),flow=opaque();
  const cfg={...config,mode:'isolated-preview',frontendOrigin,autosyncEnabled:true};
  const initial=fixture();initial.w.location.origin=frontendOrigin;
  initial.method.reply=()=>Response.json({authorizationUrl:login+'?cloud_flow='+flow});
  const initiate=create(cfg,initial.w);
  await assert.rejects(initiate.beginAuth({expectedScope:'untrusted'}),/notebook_binding_invalid/);
  await initiate.beginAuth({expectedScope:scope,intent:'cloud-workspace'});
  assert.deepEqual(Object.keys(JSON.parse(initial.sent[0].init.body)),['challenge']);
  const pending=JSON.parse(initial.slot.get('sanke-cloud-pkce-txn'));
  assert.equal(pending.expectedScope,scope);
  for(const observed of [other,scope]){
    const f=fixture({hash:'#cloud_ticket='+ticket,pending});f.w.location.origin=frontendOrigin;
    f.method.reply=(url,opts)=>{
      if(url.pathname.endsWith('exchange'))return Response.json({token,expiresIn:600});
      assert.equal(opts.headers.get('Authorization'),'Bearer '+token);
      if(url.pathname.endsWith('meta'))return Response.json({rev:0,syncScope:observed});
      return Response.json({rev:0,state:null});
    };
    const a=create(cfg,f.w);
    assert.equal(await a.hasSession(),observed===scope);
    assert.deepEqual(f.sent.map(x=>x.url.pathname),['/v1/auth/exchange','/v1/notebook/meta']);
    if(observed===scope){assert.equal(a.draftScope(),scope);assert.equal(a.takeWorkspaceReturn(),true);assert.equal((await a.getState()).rev,0);}
    else{
      assert.equal(a.takeAccountReturnError(),'wrong-account');
      assert.equal(a.takeWorkspaceReturn(),false);
      await assert.rejects(a.getState(),{status:401});
      await assert.rejects(a.saveState({}),{status:401});
      assert.equal(f.sent.length,2);
    }
    assert.equal(f.slot.size,0);
  }
});

test('already revoked logout allows a new sign-in and unconfirmed network errors still surface',async()=>{
 for(const status of [401,503]){
  const verifier=opaque(),ticket=opaque();
  const f=fixture({hash:'#cloud_ticket='+ticket,pending:{verifier,until:Date.now()+5000,intent:'workspace'}});
  f.method.reply=u=>u.pathname.endsWith('/exchange')?Response.json({token:opaque(),expiresIn:60}):
   u.pathname.endsWith('/logout')?Response.json({},{status}):
   Response.json({authorizationUrl:login+'?cloud_flow='+opaque()});
  const a=create(config,f.w);
  assert.equal(await a.hasSession(),true);
  if(status===401){await a.logout();await a.beginAuth({mode:'login'});assert.equal(f.nav.length,1);}
  else {await assert.rejects(a.logout(),{status:503});assert.equal(f.nav.length,0);}
  assert.equal(await a.hasSession(),false);
 }
});

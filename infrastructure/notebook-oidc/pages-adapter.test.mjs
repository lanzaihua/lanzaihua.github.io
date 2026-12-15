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

function deferAuthStep(){
  let resolve,reject;
  const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});
  return {promise,resolve,reject};
}
test('latest auth intent wins before digest, even when the first click finishes last',async()=>{
  const f=fixture(), first=deferAuthStep();
  let digests=0;
  f.w.crypto={getRandomValues:bytes=>crypto.getRandomValues(bytes),subtle:{digest:(...args)=>++digests===1?first.promise:crypto.subtle.digest(...args)}};
  const url=login+'?cloud_flow='+opaque();
  f.method.reply=()=>Response.json({authorizationUrl:url});
  const a=create(config,f.w), old=a.beginAuth({intent:'legacy-import-preview'});
  await a.beginAuth({intent:'cloud-workspace'});
  first.resolve(new Uint8Array(32));
  await old;
  assert.deepEqual(f.nav,[url]);
  assert.equal(f.sent.length,1);
  assert.equal(JSON.parse(f.slot.get('sanke-cloud-pkce-txn')).intent,'workspace');
});
test('latest auth response wins when both clicks have sent a start request',async()=>{
  const f=fixture(), first=deferAuthStep(), started=deferAuthStep();
  const oldUrl=login+'?cloud_flow='+opaque(), latestUrl=login+'?cloud_flow='+opaque();
  f.method.reply=()=>{if(f.sent.length===1){started.resolve();return first.promise;}return Response.json({authorizationUrl:latestUrl});};
  const a=create(config,f.w), old=a.beginAuth({intent:'legacy-import-preview'});
  await started.promise;
  await a.beginAuth({intent:'cloud-workspace'});
  first.resolve(Response.json({authorizationUrl:oldUrl}));
  await old;
  assert.deepEqual(f.nav,[latestUrl]);
  assert.equal(JSON.parse(f.slot.get('sanke-cloud-pkce-txn')).intent,'workspace');
});
test('logout cancels a pending auth click and clears its local transaction',async()=>{
  const f=fixture({pending:{verifier:opaque(),until:Date.now()+5000,intent:'migration'}}), digest=deferAuthStep();
  f.w.crypto={getRandomValues:bytes=>crypto.getRandomValues(bytes),subtle:{digest:()=>digest.promise}};
  f.method.reply=()=>Response.json({authorizationUrl:login+'?cloud_flow='+opaque()});
  const a=create(config,f.w), opening=a.beginAuth();
  await a.logout();
  digest.resolve(new Uint8Array(32));
  await opening;
  assert.equal(f.sent.length,0);
  assert.equal(f.nav.length,0);
  assert.equal(f.slot.size,0);
});

test('a stale auth failure does not affect a newer request that is still waiting',async()=>{
  const f=fixture(), first=deferAuthStep(), second=deferAuthStep(), both=deferAuthStep();
  const latestUrl=login+'?cloud_flow='+opaque();
  let digests=0;
  f.w.crypto={getRandomValues:bytes=>crypto.getRandomValues(bytes),subtle:{digest:()=>{
    if(++digests===1)return first.promise;
    both.resolve();
    return second.promise;
  }}};
  f.method.reply=()=>Response.json({authorizationUrl:latestUrl});
  const a=create(config,f.w), old=a.beginAuth(), latest=a.beginAuth({intent:'cloud-workspace'});
  await both.promise;
  first.reject(Error('old synthetic digest failure'));
  await old;
  assert.equal(f.sent.length,0);
  assert.equal(f.slot.size,0);
  second.resolve(new Uint8Array(32));
  await latest;
  assert.deepEqual(f.nav,[latestUrl]);
});

test('unreachable account service is not a credential error and does not retry or move data',async()=>{
  const f=fixture(),a=create(config,f.w);
  f.method.reply=(_url,options)=>{
    assert.equal(typeof options.signal?.addEventListener,'function');
    throw new TypeError('Failed to fetch');
  };
  await assert.rejects(a.beginAuth(),{code:'notebook_account_unreachable'});
  assert.equal(f.sent.length,1);
  assert.equal(f.nav.length,0);
  assert.equal(f.slot.size,0);
});
test('registration keeps exact origin and distinguishes a closed endpoint from network failure',async()=>{
  const f=fixture(), frontendOrigin='https://register.fixture.invalid';
  f.w.location.origin=frontendOrigin;
  const a=create({...config,mode:'isolated-preview',frontendOrigin,registrationEnabled:true},f.w);
  f.method.reply=()=>Response.json({},{status:404});
  await assert.rejects(a.beginAuth({mode:'register'}),{status:404});
  assert.equal(f.sent.length,1);
  assert.equal(f.nav.length,0);
  assert.equal(f.slot.size,0);
});

test('a stalled account start aborts and leaves the browser on the existing page',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  try{
    const f=fixture(),a=create(config,f.w),started=Promise.withResolvers();
    f.method.reply=(_url,options)=>new Promise((_resolve,reject)=>{
      options.signal.addEventListener('abort',()=>reject(options.signal.reason),{once:true});
      started.resolve();
    });
    const seen=assert.rejects(a.beginAuth(),{code:'notebook_account_unreachable'});
    await started.promise;
    t.mock.timers.tick(10000);
    await seen;
    assert.equal(f.sent.length,1);
    assert.equal(f.nav.length,0);
    assert.equal(f.slot.size,0);
  }finally{t.mock.timers.reset();}
});

async function switchFixture(){
  const frontendOrigin='https://switch.fixture.invalid',flow=opaque(),scope=opaque(),token=opaque();
  const f=fixture({hash:'#cloud_ticket='+opaque(),pending:{verifier:opaque(),until:Date.now()+10000,intent:'workspace'}});
  f.w.location.origin=frontendOrigin;
  const events=[];
  const controls={networkStart:true,networkLogout:true,unchanged:true};
  f.method.reply=(url,init)=>{
    const path=url.pathname;events.push(path);
    if(path==='/v1/auth/exchange')return Response.json({token,expiresIn:600});
    if(path==='/v1/notebook/meta')return Response.json({syncScope:scope});
    if(path==='/v1/auth/start'){
      if(!controls.networkStart)throw new TypeError('offline');
      return Response.json({authorizationUrl:login+'?cloud_flow='+flow});
    }
    if(path==='/v1/auth/logout'){
      assert.equal(init.headers.get('Authorization'),'Bearer '+token);
      if(!controls.networkLogout)throw new TypeError('offline');
      return Response.json({ok:true});
    }
    return Response.json({}, {status:404});
  };
  const a=create({...config,mode:'isolated-preview',frontendOrigin,autosyncEnabled:true},f.w);
  assert.equal(await a.hasSession(),true);
  events.length=0;
  const work={unchanged:()=>controls.unchanged,retire:()=>events.push('retire')};
  return {a,f,events,controls,work};
}
test('switch cannot retire the current session or workspace unless the next account endpoint responds',async()=>{
  const {a,f,events,controls,work}=await switchFixture();
  controls.networkStart=false;
  await assert.rejects(a.switchAuth({intent:'cloud-workspace'},work),{code:'notebook_account_unreachable'});
  assert.deepEqual(events,['/v1/auth/start']);
  assert.equal(await a.hasSession(),true);
  assert.deepEqual(f.nav,[]);
  assert.equal(f.slot.size,0);
});
test('unconfirmed retirement on a weak network leaves the workspace intact without a retry',async()=>{
  const {a,f,events,controls,work}=await switchFixture();
  controls.networkLogout=false;
  await assert.rejects(a.switchAuth({intent:'cloud-workspace'},work),{code:'notebook_account_unreachable'});
  assert.deepEqual(events,['/v1/auth/start','/v1/auth/logout']);
  assert.deepEqual(f.nav,[]);
  assert.equal(f.slot.size,0);
});
test('successful network handoff only clears workspace after start and confirmed retirement',async()=>{
  const {a,f,events,work}=await switchFixture();
  await a.switchAuth({intent:'cloud-workspace'},work);
  assert.deepEqual(events,['/v1/auth/start','/v1/auth/logout','retire']);
  assert.equal(await a.hasSession(),false);
  assert.equal(f.nav.length,1);
  assert.equal(f.slot.size,1);
});
test('a workspace that changes while preflighting cannot be retired by the old request',async()=>{
  const {a,f,events,controls,work}=await switchFixture();
  controls.unchanged=false;
  await a.switchAuth({intent:'cloud-workspace'},work);
  assert.deepEqual(events,['/v1/auth/start']);
  assert.equal(await a.hasSession(),true);
  assert.deepEqual(f.nav,[]);
});

test('edits made during network handoff are confirmed before moving the workspace',async()=>{
  const {a,f,events,work}=await switchFixture();
  let checks=0;
  work.flush=async()=>{events.push('flush');if(++checks===2)throw Error('local save blocked');};
  await assert.rejects(a.switchAuth({intent:'cloud-workspace'},work),/local save blocked/);
  assert.deepEqual(events,['/v1/auth/start','flush','/v1/auth/logout','flush']);
  assert.equal(await a.hasSession(),false);
  assert.deepEqual(f.nav,[]);
  assert.equal(f.slot.size,0);
});

// Build-time integration must pass an approved exact backend and authorize URL.
// This module is not linked into the public build and contains no IdP tokens or browser secrets.
function createPagesCloudAdapter(config,w=window) {
  const production='https://lanzaihua.github.io', opaque=/^[A-Za-z0-9_-]{43}$/;
  let frontend=production,server,login,vault;
  const formal=config?.mode==='formal-release';
  if(formal&&(config.backendOrigin!=='https://four-subject-notebook-cloud-release.lanzaihua.workers.dev'||config.registrationEnabled!==false||config.accountDeletionEnabled!==false||w.location.pathname!=='/'))return null;
  const release=config?.mode==='release-candidate'||formal,releaseAccounts=release&&config.accountFlowsEnabled===true;
  const deletion=releaseAccounts&&config.accountDeletionEnabled===true;
  if(release&&(config.accountDeletionEnabled!==undefined&&typeof config.accountDeletionEnabled!=='boolean'||config.accountDeletionEnabled===true&&!deletion))return null;
  const releaseAuto=release&&config.autosyncEnabled===true;
  const acceptance=config?.mode==='main-site-acceptance';
  if(acceptance&&(w.location.pathname!=='/test/'||
     config.backendOrigin!=='https://notebook-hosted-check-dec11.lanzaihua.workers.dev'||
     config.rollout!=='main-site-acceptance'))return null;
  if(release&&(config.frontendOrigin!==production||(typeof config.registrationEnabled!=='boolean'||config.registrationEnabled&&!releaseAccounts)||
      (config.accountFlowsEnabled!==undefined&&typeof config.accountFlowsEnabled!=='boolean')||
      typeof config.autosyncEnabled!=='boolean'||(config.offlineWorkspaces??false)!==releaseAuto||(releaseAuto&&!releaseAccounts)||config.onboardingEnabled!==releaseAccounts||config.rotationEnabled!==releaseAccounts||
      config.attachmentsEnabled!==false||config.vaultBrokerOrigin!==undefined||
      (config.restoreEnabled!==undefined&&typeof config.restoreEnabled!=='boolean')||
      !Number.isSafeInteger(config.maxSnapshotBytes)||config.maxSnapshotBytes!==6*1024*1024-128||
      !/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.workers\.dev$/.test(config.backendOrigin)||
      /(?:^|[.\/-])(?:pilot|preview|test|staging|shortlink)(?:[.-]|$)/.test(config.backendOrigin))) return null;
  const loopbackQa=config?.mode==='isolated-preview'&&config.loopbackQa===true;
  if(loopbackQa&&(config.frontendOrigin!=='https://localhost:31479'||config.backendOrigin!=='https://127.0.0.1:31479'||config.vaultBrokerOrigin!==undefined))return null;
  try{
    if(config?.mode==='isolated-preview'){
      const preview=new URL(config.frontendOrigin);
      if(preview.protocol!=='https:'||preview.origin!==config.frontendOrigin||preview.origin===production||(preview.port&&!loopbackQa)) return null;
      frontend=preview.origin;
    }else if(config?.mode!==undefined&&!release&&!acceptance) return null;
    if(config?.enabled!==true||w.location.origin!==frontend||!/^[a-z0-9-]{1,40}$/.test(config.rollout||'')) return null;
    server=new URL(config.backendOrigin);login=new URL(config.authorizationUrl);
    if(server.protocol!=='https:'||server.href!==server.origin+'/'||server.origin===frontend||(config.mode==='isolated-preview'&&server.origin===production)||server.username||server.password||
       login.protocol!=='https:'||login.origin!==server.origin||login.pathname!=='/notebook-account/login'||login.username||login.password||login.hash||login.search) return null;
    if(config.vaultBrokerOrigin!==undefined){
      if(config.mode!=='isolated-preview')return null;
      vault=new URL(config.vaultBrokerOrigin);
      if(vault.protocol!=='https:'||vault.origin!==config.vaultBrokerOrigin||vault.port||
        [server.origin,frontend,production].includes(vault.origin))return null;
    }
  }catch{return null;}
  const bindingsEnabled=releaseAccounts||config.mode==='isolated-preview'&&config.autosyncEnabled===true;
  const registrationEnabled=(releaseAccounts||config.mode==='isolated-preview')&&config.registrationEnabled===true;
  const slot=acceptance?'notebook-cloud-acceptance-pkce':'sanke-cloud-pkce-txn';
  let token,expires=0,redirectWork,returnIntent,consumed=false,accountDraftScope=null,pendingAuth=false,scopeRead=null,accountReturnError=null,authAttempt=0;
  const enc=x=>w.btoa(String.fromCharCode(...new Uint8Array(x))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
  async function request(path,{method='GET',payload,binary,arrayBuffer=false,withAuth=false,host=server,handoffBearer}={}) {
    if(withAuth){
      await redirectWork;
      if(!token||expires<=Date.now())throw Object.assign(Error('cloud_signin_required'),{status:401});
    }
    const h=new Headers();
    if(binary)h.set('Content-Type','application/octet-stream');
    else if(payload)h.set('Content-Type','application/json');
    if(withAuth||handoffBearer)h.set('Authorization','Bearer '+(handoffBearer||token));
    const r=await w.fetch(new URL(path,host),{method,headers:h,body:binary??(payload?JSON.stringify(payload):undefined),
      credentials:'omit',mode:'cors',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Object.assign(Error('Cloud request unsuccessful'),{status:r.status});
    return arrayBuffer?r.arrayBuffer():r.json();
  }
  const codec=config.mode==='isolated-preview'&&config.attachmentsEnabled===true&&typeof createNotebookAttachmentCodec==='function'?createNotebookAttachmentCodec(request):null;
  async function writeState(path,payload){
    if(release&&new TextEncoder().encode(JSON.stringify(payload.state)).length>config.maxSnapshotBytes)
      throw Object.assign(Error('cloud_snapshot_too_large'),{status:413});
    if(codec)payload={...payload,state:await codec.pack(payload.state)};return request(path,{method:'PUT',withAuth:true,payload});}
  async function readState(){const reply=await request('/v1/notebook/state',{withAuth:true});if(codec&&reply.state)reply.state=await codec.unpack(reply.state);return reply;}
  const fragment=new URLSearchParams(w.location.hash.slice(1));
  if(fragment.has('cloud_ticket')){
    w.history.replaceState(null,'',w.location.pathname+w.location.search);
    let saved;
    try{saved=JSON.parse(w.sessionStorage.getItem(slot));w.sessionStorage.removeItem(slot);}catch{}
    const ticket=fragment.get('cloud_ticket');
    if(fragment.size===1&&opaque.test(ticket||'')&&opaque.test(saved?.verifier||'')&&Number.isSafeInteger(saved.until)&&saved.until>Date.now()){
      pendingAuth=true;
      returnIntent=bindingsEnabled&&saved.intent==='bind'?'bind':saved.intent==='workspace'?'workspace':'migration';
      const expected=bindingsEnabled&&opaque.test(saved.expectedScope||'')?saved.expectedScope:null;
      redirectWork=request('/v1/auth/exchange',{method:'POST',payload:{ticket,verifier:saved.verifier}})
        .then(async reply=>{
          if(!opaque.test(reply.token||'')||!Number.isSafeInteger(reply.expiresIn)||reply.expiresIn<1||reply.expiresIn>600){
            if(expected)accountReturnError='unverified';
            return;
          }
          const deadline=Date.now()+reply.expiresIn*1000;
          if(expected){
            try{
              const meta=await request('/v1/notebook/meta',{handoffBearer:reply.token});
              if(meta?.syncScope!==expected){accountReturnError='wrong-account';return;}
            }catch{accountReturnError='unverified';return;}
            accountDraftScope=expected;
          }
          token=reply.token;expires=deadline;
        }).catch(()=>{if(expected)accountReturnError='unverified';}).finally(()=>{pendingAuth=false;});
    }
  }
  function take(intent){
    if(!redirectWork||consumed||returnIntent!==intent)return false;
    consumed=true;return true;
  }
  async function hasSession(){await redirectWork;return !!token&&expires>Date.now();}
  function draftScope(){
    if(!token||expires<=Date.now())return pendingAuth?null:'device';
    return accountDraftScope;
  }
  async function resolveDraftScope(){
    if(!await hasSession())return draftScope();
    if(accountDraftScope)return accountDraftScope;
    if(!scopeRead){
      const owner=token;
      scopeRead=request('/v1/notebook/meta',{withAuth:true}).then(r=>{
        if(token===owner&&opaque.test(r?.syncScope||''))accountDraftScope=r.syncScope;
        return draftScope();
      }).catch(()=>null).finally(()=>{scopeRead=null;});
    }
    return scopeRead;
  }
  return Object.freeze({
    enabled:true,frontendOrigin:frontend,rollout:config.rollout,onboardingEnabled:releaseAccounts||config.mode==='isolated-preview'&&config.onboardingEnabled===true,registrationEnabled,attachmentsEnabled:!!codec,autosyncEnabled:releaseAuto||config.mode==='isolated-preview'&&config.autosyncEnabled===true,
    hasSession,draftScope,resolveDraftScope,
    ...(releaseAccounts?{isAuthenticatedNow:()=>!!token&&expires>Date.now()}:{}),
    ...(deletion?{accountDeletionUrl:server.origin+'/notebook-account/delete'}:{}),
    ...(release?{maxSnapshotBytes:config.maxSnapshotBytes}:{}),
    ...(bindingsEnabled?{
      takeBindingReturn:()=>take('bind'),
      takeAccountReturnError:()=>{const error=accountReturnError;accountReturnError=null;if(error)consumed=true;return error;}
    }:{}),
    ...(releaseAccounts||config.mode==='isolated-preview'&&config.rotationEnabled===true?{passwordManagementUrl:server.origin+'/notebook-account/password'}:{}),
    async beginAuth(input={}){
      const intent=input.intent;
      const register=input.mode==='register', binding=intent==='bind-account', expected=input.expectedScope;
      if(register&&!registrationEnabled) throw Error('native_registration_not_configured');
      if((binding||expected!==undefined)&&!bindingsEnabled)throw Error('notebook_bindings_unavailable');
      if(expected!==undefined&&(register||binding||typeof expected!=='string'||!opaque.test(expected)))throw Error('notebook_binding_invalid');
      const attempt=++authAttempt;
      const superseded={authenticated:false};
      let verifier,reply;
      try{
        verifier=enc(w.crypto.getRandomValues(new Uint8Array(32)));
        const challenge=enc(await w.crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
        if(attempt!==authAttempt)return superseded;
        reply=await request('/v1/auth/start',{method:'POST',payload:{challenge,...(register?{mode:'register'}:{})}});
      }catch(error){
        if(attempt!==authAttempt)return superseded;
        throw error;
      }
      if(attempt!==authAttempt)return superseded;
      const url=new URL(reply.authorizationUrl);
      if(url.origin+url.pathname!==(register?server.origin+'/notebook-account/register':login.href)||url.hash||url.username||url.password||
         url.searchParams.size!==1||!opaque.test(url.searchParams.get('cloud_flow')||''))throw Error('unexpected_authorization_destination');
      w.sessionStorage.setItem(slot,JSON.stringify({verifier,until:Date.now()+300000,
        intent:binding?'bind':intent==='cloud-workspace'?'workspace':'migration',...(expected?{expectedScope:expected}:{})}));
      w.location.assign(url.href);return {authenticated:false};
    },
    takeAuthenticatedReturn:()=>take('migration'),takeWorkspaceReturn:()=>take('workspace'),
    previewTarget:()=>request('/v1/notebook/meta',{withAuth:true}),
    commitImport:payload=>writeState('/v1/notebook/import',payload),
    getState:readState,
    saveState:payload=>writeState('/v1/notebook/state',payload),
    ...(config.mode==='isolated-preview'||release&&config.restoreEnabled===true?{
      previewRestore:()=>request('/v1/notebook/restore',{withAuth:true}),
      restorePrevious:payload=>request('/v1/notebook/restore',{method:'PUT',withAuth:true,payload})
    }:{}),

    ...(vault?{vault:Object.freeze({
      metadata:()=>request('/v1/vault/meta',{host:vault,withAuth:true}),
      enable:expectedEpoch=>request('/v1/vault/enable',{host:vault,withAuth:true,method:'POST',payload:{expectedEpoch}}),
      disable:expectedEpoch=>request('/v1/vault/disable',{host:vault,withAuth:true,method:'POST',payload:{expectedEpoch}}),
      set:payload=>request('/v1/vault/keys',{host:vault,withAuth:true,method:'PUT',payload}),
      revoke:payload=>request('/v1/vault/revoke',{host:vault,withAuth:true,method:'POST',payload}),
      infer:payload=>request('/v1/vault/inference',{host:vault,withAuth:true,method:'POST',payload})
    })}:{}),
    async logout(){
      ++authAttempt;
      try{w.sessionStorage.removeItem(slot);}catch{}
      try{if(await hasSession())await request('/v1/auth/logout',{method:'POST',withAuth:true});}
      // Permanent deletion or another device can already have revoked this session.
      // An explicit 401 means there is nothing left to revoke, not a failed switch.
      catch(error){if(error?.status!==401)throw error;}
      finally{token=undefined;expires=0;accountDraftScope=null;}
    }
  });
}

const scopeForm=/^[a-zA-Z0-9_-]{43}$/;
const stampForm=/^[a-f0-9]{64}$/;
const version=n=>Number.isSafeInteger(n)&&n>=0;
function createNotebookAutosync({adapter,capture,apply,read,write,erase,hash,id,readOwner=()=>null,retainOwner=()=>true,notify=()=>{},matchesLegacyStamp=null,canApply=()=>true,maxBytes=500*1024}) {
 let checkpoint=null, pending=null, rejectedStamp=null, busy=false, stopped=null, generation=0, plan=null;
 const update=(state)=>{stopped=state;notify(state);return state;};
 const valid=x=>x&&scopeForm.test(x.scope)&&version(x.rev)&&stampForm.test(x.stamp);
 const stamp=async text=>{const n=await hash(text);if(!stampForm.test(n))throw Error('invalid_stamp');return n;};
 const save=(value)=>{if(!write(value))throw Error('checkpoint_storage_failed');checkpoint=value;};
 const current=()=>capture();
 const snap=async()=>{const raw=current();if(typeof raw!=='string')throw Error('invalid_snapshot');return {raw,stamp:await stamp(raw)};};
 const normalize=(v)=>capture(v);
 async function remote(){
  const state=await adapter.getState();
  if(!version(state?.rev)||(state.rev===0?state.state!==null:!state.state))throw Error('invalid_cloud_snapshot');
  return state;
 }
 function requireMetadata(m){if(!m||!scopeForm.test(m.syncScope)||!version(m.rev))throw Error('missing_account_scope');return m;}
 const enabled=()=>Boolean(checkpoint);
 const state=()=>stopped;
 const condition=error=>update([401,403].includes(error?.status)?'login':[409].includes(error?.status)?'conflict':[413].includes(error?.status)?'too-large':'retry');
 const pause=()=>{++generation;checkpoint=null;plan=null;pending=null;rejectedStamp=null;};
 function stillConsented(expected=checkpoint){
  if(!expected)return false;
  const bound=read();if(!valid(bound)||bound.scope!==expected.scope){pause();update('off');return false;}
  if(bound.rev!==expected.rev||bound.stamp!==expected.stamp){update('conflict');return false;}
  return true;
 }
 async function open({confirmed=false,acceptCloud=false,imported=null}={}){
  if(busy)return state();
  busy=true;const g=generation;
  try{
   const stored=read();
   if(!confirmed&&!valid(stored))return update('off');
   const meta=requireMetadata(await adapter.previewTarget());
   if(g!==generation||(!confirmed&&!stillConsented(stored)))return state();
   const owner=readOwner();
   if((owner!==null&&owner!==meta.syncScope)||(valid(stored)&&stored.scope!==meta.syncScope))return update('different-account');
   if(!retainOwner(meta.syncScope))return update('local-error');
   const local=await snap();
   if(g!==generation||(!confirmed&&!stillConsented(stored)))return state();
   const base=await remote();
   if(g!==generation||(!confirmed&&!stillConsented(stored)))return state();
   if(current()!==local.raw)return update('local-changed');
   if(!confirmed){
    checkpoint=stored;
    if(matchesLegacyStamp&&base.rev===stored.rev&&local.stamp!==stored.stamp){
     const equivalent=await matchesLegacyStamp({raw:local.raw,stamp:stored.stamp,rev:base.rev,cloudRaw:base.state?normalize(base.state):null});
     if(g!==generation||!stillConsented(stored))return state();
     if(current()!==local.raw)return update('local-changed');
     if(equivalent){
      save({scope:stored.scope,rev:stored.rev,stamp:local.stamp});
      return update('ready');
     }
    }
    if(base.rev!==stored.rev){
     if(base.state&&await stamp(normalize(base.state))===local.stamp){
      if(g!==generation)return state();
      if(!stillConsented())return state();
      if(current()!==local.raw)return update('local-changed');
      save({scope:stored.scope,rev:base.rev,stamp:local.stamp});
     }else if(local.stamp===stored.stamp&&base.state&&canApply()){
      if(g!==generation||!stillConsented())return state();
      if(current()!==local.raw)return update('local-changed');
      if(!apply(base.state))return update('local-error');
      const applied=await snap();if(g!==generation||!stillConsented())return state();
      save({scope:stored.scope,rev:base.rev,stamp:applied.stamp});
      return update(current()===applied.raw?'ready':'pending');
     }else return update('conflict');
    }
    return update(local.stamp===checkpoint.stamp||current()!==local.raw?'ready':'pending');
   }
   if(imported){
    const importedStamp=await stamp(normalize(JSON.parse(imported.raw)));
    if(base.rev!==imported.rev||!base.state||await stamp(normalize(base.state))!==importedStamp)return update('conflict');
    if(g!==generation)return state();
    save({scope:meta.syncScope,rev:base.rev,stamp:importedStamp});
    return update(local.stamp===importedStamp&&current()===local.raw?'ready':'pending');
   }
   if(base.state&&await stamp(normalize(base.state))!==local.stamp){
    if(!acceptCloud||!canApply())return update('needs-review');
    if(g!==generation||current()!==local.raw)return update('local-changed');
    if(!apply(base.state))return update('local-error');
    const applied=await snap();if(g!==generation)return state();save({scope:meta.syncScope,rev:base.rev,stamp:applied.stamp});
   }else{
    if(g!==generation)return state();
    save({scope:meta.syncScope,rev:base.rev,stamp:local.stamp});
   }
   return update('ready');
  }catch(e){return g===generation?condition(e):state();}
  finally{busy=false;}
 }
 async function flush(){
  if(!stillConsented()||busy||plan||['conflict','different-account','login','local-error'].includes(stopped))return state();
  busy=true;const g=generation;
  try{
   const local=await snap();
   if(g!==generation||!stillConsented())return state();
   if(!pending&&local.stamp===checkpoint.stamp)return update('ready');
   if(!pending&&(local.stamp===rejectedStamp||new TextEncoder().encode(local.raw).byteLength>maxBytes))return update('too-large');
   pending=pending||{stamp:local.stamp,body:{baseRev:checkpoint.rev,writeId:id(),state:JSON.parse(local.raw)}};
   const job=pending;
   update('saving');
   // Another tab can revoke or replace the persisted consent before dispatch.
   if(g!==generation||!stillConsented())return state();
   const ack=await adapter.saveState(job.body);
   if(g!==generation||!stillConsented())return state();
   if(ack?.rev!==job.body.baseRev+1||ack?.writeId!==job.body.writeId)return update('retry');
   save({scope:checkpoint.scope,rev:ack.rev,stamp:job.stamp});pending=null;rejectedStamp=null;
   return update(current()===local.raw&&local.stamp===job.stamp?'ready':'pending');
  }catch(e){
   if(g!==generation)return state();
   // A definitive size rejection cannot commit; never keep resending the
   // rejected snapshot. A smaller subsequent local snapshot gets a new write ID.
   if(e?.status===413&&pending){rejectedStamp=pending.stamp;pending=null;}
   return condition(e);
  }
  finally{busy=false;}
 }
 async function pull(){
  if(!stillConsented()||busy||plan||pending||stopped!=='ready'||!canApply())return state();
  busy=true;const g=generation;
  try{
   const local=await snap();
   if(g!==generation||!stillConsented())return state();
   if(current()!==local.raw||local.stamp!==checkpoint.stamp)return update('pending');
   const base=await remote();
   if(g!==generation||!stillConsented())return state();
   if(base.rev===checkpoint.rev)return state();
   if(!base.state||base.rev<checkpoint.rev)return update('conflict');
   if(current()!==local.raw||!canApply())return state();
   if(!apply(base.state))return update('local-error');
   const applied=await snap();if(g!==generation||!stillConsented())return state();
   save({scope:checkpoint.scope,rev:base.rev,stamp:applied.stamp});
   return update(current()===applied.raw?'ready':'pending');
  }catch(e){return g===generation?condition(e):state();}
  finally{busy=false;}
 }
 async function prepareRestore(){
  if(!stillConsented()||busy||pending||plan||stopped!=='ready'||!canApply())return null;
  busy=true;const g=generation;
  try{
   const local=await snap();
   if(g!==generation||!stillConsented()||current()!==local.raw||!canApply()||local.stamp!==checkpoint.stamp)return null;
   const point=await adapter.previewRestore();
   if(g!==generation||!stillConsented()||!canApply()||current()!==local.raw||point?.rev!==checkpoint.rev||!version(point.previousRev)||point.previousRev<1||point.previousRev>=point.rev)return null;
   plan={local:local.raw,body:{baseRev:point.rev,restoreRev:point.previousRev,writeId:id()},sent:false};
   return {current:point.rev,previous:point.previousRev};
  }catch(e){if(g===generation)condition(e);return null;}
  finally{busy=false;}
 }
 async function restore(){
  if(!stillConsented()||!plan||busy)return state();
  busy=true;const g=generation;const job=plan;
  try{
   if(current()!==job.local||!canApply()){plan=null;return update('conflict');}
   update('restoring');
   if(g!==generation||!stillConsented()||plan!==job)return state();
   if(current()!==job.local||!canApply()){plan=null;return update('conflict');}
   job.sent=true;
   const out=await adapter.restorePrevious(job.body);
   if(g!==generation||!stillConsented())return state();
   if(out?.rev!==job.body.baseRev+1||out?.writeId!==job.body.writeId)return update('retry-restore');
   const base=await remote();
   if(g!==generation||!stillConsented())return state();
   plan=null;
   if(base.rev!==out.rev||!base.state||current()!==job.local||!canApply())return update('conflict');
   if(!apply(base.state))return update('local-error');
   const applied=await snap();if(g!==generation||!stillConsented())return state();
   save({scope:checkpoint.scope,rev:base.rev,stamp:applied.stamp});
   return update(current()===applied.raw?'ready':'pending');
  }catch(e){
   if(g!==generation)return state();
   if(e?.status===409||e?.status===401||e?.status===403){plan=null;return condition(e);}
   return update('retry-restore');
  }finally{busy=false;}
 }
 return Object.freeze({open,flush,pull,enabled,state,prepareRestore,restore,
  cancelRestore(){if(busy||plan?.sent)return false;plan=null;return true;},
  pauseForAccountSwitch(){pause();return update('off');},
  disable(){pause();erase();return update('off');}});
}

// A canary may create exactly its first synthetic record; it must never
// overwrite an existing notebook revision or accept a live notebook payload.
const acceptanceMarker='synthetic-main-site-check';
const markerId=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
function acceptanceStatus(snapshot){
 if(snapshot?.rev===0&&snapshot.state===null)return 'empty';
 if(snapshot?.rev!==1)return 'blocked';
 const entries=snapshot.state?.entries;
 if(!entries||typeof entries!=='object'||Array.isArray(entries))return 'blocked';
 for(const [subject,items] of Object.entries(entries)){
  if(!['gaodai','shufen','jieji','xijing'].includes(subject)||!Array.isArray(items))return 'blocked';
  if(subject!=='gaodai'&&items.length!==0)return 'blocked';
 }
 const only=entries.gaodai?.length===1?entries.gaodai[0]:null;
 if(!only||only.summary!==acceptanceMarker||!markerId.test(only.id))return 'blocked';
 return 'recorded';
}
function canSendAcceptanceWrite(body){
 return body?.baseRev===0&&markerId.test(body.writeId??'')&&acceptanceStatus({rev:1,state:body.state})==='recorded'&&
  Object.keys(body.state).length===1&&Object.keys(body.state.entries).length===1&&
  Object.keys(body.state.entries.gaodai[0]).sort().join(',')==='id,summary';
}


const a=createPagesCloudAdapter({
 enabled:true,mode:'main-site-acceptance',rollout:'main-site-acceptance',
 backendOrigin:'https://notebook-hosted-check-dec11.lanzaihua.workers.dev',
 authorizationUrl:'https://notebook-hosted-check-dec11.lanzaihua.workers.dev/notebook-account/login'
});
const button=id=>document.getElementById(id), result=button('result');
const report=s=>result.textContent=s;
let local={entries:{gaodai:[]}},checkpoint=null,controller;
const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,'0')).join('');
button('login').onclick=async()=>{try{await a?.beginAuth({mode:'login',intent:'cloud-workspace'});}catch{report('无法启动测试登录。');}};
async function init(){
 if(!await a?.hasSession())return;
 button('login').hidden=true;
 button('enable').hidden=button('read').hidden=button('logout').hidden=false;
 report('测试登录通过；尚未开启同步。');
 controller=createNotebookAutosync({
  adapter:Object.freeze({...a,saveState:body=>{
    if(!canSendAcceptanceWrite(body))return Promise.reject(Object.assign(new Error('not a first synthetic write'),{status:409}));
    return a.saveState(body);
  }}),capture:(s=local)=>JSON.stringify(s),apply:s=>(local=s,true),
  read:()=>checkpoint,write:c=>(checkpoint=c,true),erase:()=>{checkpoint=null;},id:()=>crypto.randomUUID(),hash:digest
 });
 button('enable').onclick=async()=>{
   button('save').hidden=true;
   try {
    const current=acceptanceStatus(await a.getState());
    if(current!=='empty'){report(current==='recorded'?'已有一条合成记录，只读核对即可。':'该账号不是空白验收账号，已禁止写入。');return;}
    const s=await controller.open({confirmed:true,acceptCloud:false});
    button('save').hidden=s!=='ready';report(s==='ready'?'测试同步已开启。':'未确认开启：'+s);
   }catch{report('未能核对空白验收账号，未打开写入。');}
 };
 button('save').onclick=async()=>{
   button('save').disabled=true;
   try{
    const current=acceptanceStatus(await a.getState());
    if(current!=='empty'){report(current==='recorded'?'已有一条合成记录，不重复写入。':'验收账号状态已变，未写入。');return;}
    const id=crypto.randomUUID();
    local={entries:{gaodai:[{id,summary:acceptanceMarker}]}};
    const status=await controller.flush();
    const confirmed=status==='ready'&&acceptanceStatus(await a.getState())==='recorded';
    report(confirmed?'合成记录已同步。':'未确认本次同步。');
   }catch{report('未确认本次同步。');}
   finally{button('save').hidden=true;button('save').disabled=false;}
 };
 button('read').onclick=async()=>{try{
   const found=acceptanceStatus(await a.getState());
   report(found==='recorded'?'已验证本测试账号的云端合成记录：1 条。':found==='empty'?'已验证本测试账号的云端合成记录：0 条。':'该账号的状态不属于这次验收，未显示其内容。');
 }catch{report('无法读取测试快照。');}};
 button('logout').onclick=async()=>{controller.pauseForAccountSwitch();try{await a.logout();}finally{location.reload();}};
}
init().catch(()=>report('验收入口未就绪。'));

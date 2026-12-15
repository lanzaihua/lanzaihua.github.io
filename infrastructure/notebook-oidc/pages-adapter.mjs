// Build-time integration must pass an approved exact backend and authorize URL.
// This module is not linked into the public build and contains no IdP tokens or browser secrets.
export function createPagesCloudAdapter(config,w=window) {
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
    const accountRequest=host===server&&/^\/v1\/auth\/(?:start|exchange|logout)$/.test(path);
    const controller=accountRequest?new AbortController():null;
    const timer=controller?setTimeout(()=>controller.abort(),10000):null;
    try{
      const r=await w.fetch(new URL(path,host),{method,headers:h,body:binary??(payload?JSON.stringify(payload):undefined),
        credentials:'omit',mode:'cors',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
        ...(controller?{signal:controller.signal}:{})});
      if(!r.ok)throw Object.assign(Error('Cloud request unsuccessful'),{status:r.status});
      return await (arrayBuffer?r.arrayBuffer():r.json());
    }catch(error){
      // A browser cannot distinguish DNS, TLS and CORS failures here. Do not
      // relabel them as a wrong password, retry a POST, or change origins.
      if(accountRequest&&(controller.signal.aborted||error?.name==='TypeError'))
        throw Object.assign(Error('notebook_account_unreachable'),{code:'notebook_account_unreachable'});
      throw error;
    }finally{if(timer!==null)clearTimeout(timer);}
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
  async function beginAuth(input={},switchWorkspace=null){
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
      if(switchWorkspace){
        // The new host must return a valid start URL before the old session or
        // workspace is retired. Transport errors must not clear local state.
        await redirectWork;
        if(attempt!==authAttempt||!switchWorkspace.unchanged())return superseded;
        await switchWorkspace.flush?.();
        if(attempt!==authAttempt||!switchWorkspace.unchanged())return superseded;
        const owner=token;
        if(owner&&expires>Date.now()){
          try{await request('/v1/auth/logout',{method:'POST',handoffBearer:owner});}
          catch(error){if(error?.status!==401)throw error;}
        }
        if(attempt!==authAttempt||token!==owner||!switchWorkspace.unchanged())return superseded;
        // A confirmed server-side revocation must not leave a stale local token,
        // even if the local workspace cannot finish switching afterwards.
        token=undefined;expires=0;accountDraftScope=null;
        // Edits made during revocation must be durable under the old scope.
        await switchWorkspace.flush?.();
        if(attempt!==authAttempt||!switchWorkspace.unchanged())return superseded;
        switchWorkspace.retire();
      }
      w.sessionStorage.setItem(slot,JSON.stringify({verifier,until:Date.now()+300000,
        intent:binding?'bind':intent==='cloud-workspace'?'workspace':'migration',...(expected?{expectedScope:expected}:{})}));
      w.location.assign(url.href);return {authenticated:false};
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
    beginAuth:(input)=>beginAuth(input),
    ...(bindingsEnabled?{switchAuth:(input,workspace)=>beginAuth(input,workspace)}:{}),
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

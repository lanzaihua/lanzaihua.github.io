const scopeForm=/^[a-zA-Z0-9_-]{43}$/;
const stampForm=/^[a-f0-9]{64}$/;
const version=n=>Number.isSafeInteger(n)&&n>=0;
export function createNotebookAutosync({adapter,capture,apply,read,write,erase,hash,id,readOwner=()=>null,retainOwner=()=>true,notify=()=>{},matchesLegacyStamp=null,canApply=()=>true,maxBytes=500*1024}) {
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

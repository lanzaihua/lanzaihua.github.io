// Mount once per document, before even the first localStorage read for learning data.
export async function selectNotebookLocalWorkspace(w, adapter, {authReturn=false}={}) {
  const valid=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{43}$/.test(x);
  const rollout=adapter.rollout;
  if(!/^[a-z0-9-]{1,40}$/.test(rollout))throw Error('invalid offline rollout');
  const tabKey='notebook-offline-tab-v1:'+rollout;
  const ownerKey='notebook-local-owner-v1:'+rollout;
  const syncKey='sanke-notebook-autosync-v1:'+rollout;
  const read=(storage,key)=>{try{return w[storage].getItem(key);}catch{return null;}};
  function clear(){try{w.sessionStorage.removeItem(tabKey);return w.sessionStorage.getItem(tabKey)===null;}catch{return false;}}
  const owner=read('localStorage',ownerKey);
  let checkpoint=null;
  try{checkpoint=JSON.parse(read('localStorage',syncKey));}catch{}
  const legacyOwner=valid(owner)?owner:valid(checkpoint?.scope)?checkpoint.scope:null;
  // If storage is unreadable or the historical marker is corrupt, never default to its notebook.
  let directoryReadable=true;
  try{w.localStorage.getItem(ownerKey);w.localStorage.getItem(syncKey);}
  catch{directoryReadable=false;}
  let scope=null;
  if(authReturn)clear();
  try{
    if(await adapter.hasSession()){
      const observed=await adapter.resolveDraftScope();
      if(valid(observed)){
        scope=observed;
        if(owner===null&&checkpoint?.scope===scope){
          try{w.localStorage.setItem(ownerKey,scope);}catch{}
        }
        try{w.sessionStorage.setItem(tabKey,scope);}catch{}
      }else clear();
    }else if(!authReturn){
      const local=read('sessionStorage',tabKey);if(valid(local))scope=local;
    }
  }catch{clear();}
  const useLegacy=directoryReadable&&(scope?scope===legacyOwner:!legacyOwner&&owner===null);
  const suffix=useLegacy?'':':offline-v1:'+rollout+':'+(scope||'guest');
  return Object.freeze({scope, mounted:true, legacy:useLegacy, clear,
    name(base){return base+suffix;},
    guestName(base){
      if(!scope||!directoryReadable||(owner!==null&&!valid(owner)))return null;
      const currentOwner=read('localStorage',ownerKey), currentCheckpoint=read('localStorage',syncKey);
      let consent=null;
      try{consent=JSON.parse(currentCheckpoint);}catch{return null;}
      if(currentOwner!==null&&!valid(currentOwner))return null;
      if(consent!==null&&!valid(consent?.scope))return null;
      // Never read a historical workspace that was mapped to an existing account.
      const owned=legacyOwner||currentOwner||consent?.scope;
      const candidate=base+(owned?':offline-v1:'+rollout+':guest':'');
      return candidate===base+suffix?null:candidate;
    }
  });
}

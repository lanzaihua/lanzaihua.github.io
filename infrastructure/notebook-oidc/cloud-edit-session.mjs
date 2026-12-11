import {notebookDataEqual} from './domain-merge.mjs';
export function createCloudEditSession(adapter,{normalizeSnapshot,mergeOnConflict,createId=()=>crypto.randomUUID()}) {
  let base=null,revision=null,closed=false,edit=null,pending=null,inFlight=null,stopped=null,remote=null,outcome=null,attempted=new Set();
  function clean(value) {
    const raw=normalizeSnapshot(value);
    const json=typeof raw==='string'?raw:JSON.stringify(raw);
    if(new TextEncoder().encode(json).length>24*1024*1024-512) throw Error('too_large');
    const state=JSON.parse(json);
    if(!state||!state.entries||typeof state.entries!=='object'||Array.isArray(state.entries)) throw Error('invalid_snapshot');
    return state;
  }
  const status=()=>({revision,outcome,status:closed?'closed':stopped||(inFlight?'saving':edit||pending?'unsaved':base?'clean':'not-loaded')});
  const ackIsValid=(ack,write)=>ack?.rev===write.baseRev+1&&ack?.writeId===write.writeId;
  return Object.freeze({
    status,currentState:()=>structuredClone(base),conflictVersion:()=>structuredClone(remote),
    async open() {
      if(closed||base) throw Error('cannot_open');
      const result=await adapter.getState();
      if(closed||base||!Number.isSafeInteger(result?.rev)||result.rev<0||
          (result.rev===0?result.state!==null:!result.state)) throw Error('invalid_open');
      base=clean(result.state||{entries:{}});
      revision=result.rev;
      return {status:status(),state:structuredClone(base)};
    },
    stage(data) {
      if(!base||closed||stopped) throw Error('cannot_edit');
      edit=clean(data);
      return status();
    },
    async flush() {
      if(!base||closed||stopped) throw Error('cannot_save');
      if(inFlight){ await inFlight;return status(); }
      if(!pending&&!edit) return status();
      if(!pending){ pending={baseRev:revision,writeId:createId(),state:edit};edit=null; }
      outcome=null;
      inFlight=(async()=>{
        async function send(write) {
          const retry=attempted.has(write.writeId);
          attempted.add(write.writeId);
          const ack=await adapter.saveState(write);
          if(closed||!ackIsValid(ack,write)) return;
          revision=ack.rev;
          base=structuredClone(write.state);
          pending=null;
          attempted.delete(write.writeId);
          if(retry&&!edit){
            // Durable receipts can acknowledge an older success. Read the latest workspace,
            // not an obsolete snapshot, before returning a clean view to the editor.
            try{
              const latest=await adapter.getState();
              if(!closed&&!edit&&Number.isSafeInteger(latest?.rev)&&latest.rev>revision&&latest.state){
                base=clean(latest.state);revision=latest.rev;outcome='receipt-refreshed';
              }
            }catch{ if(!closed) outcome='saved-refresh-pending'; }
          }
        }
        try{await send(pending);}
        catch(error){
          if(closed) return;
          if(error?.status===401||error?.status===403){stopped='relogin-required';return;}
          if(error?.status===413){stopped='too-large';return;}
          if(error?.status!==409) return;
          if(!mergeOnConflict||edit){stopped='conflict';return;}
          try{
            const latest=await adapter.getState();
            if(closed) return;
            if(!latest?.state||!Number.isSafeInteger(latest.rev)||latest.rev<=pending.baseRev){stopped='conflict';return;}
            remote=clean(latest.state);
            const rebased=edit?null:mergeOnConflict(base,pending.state,remote);
            if(!rebased){stopped='conflict';return;}
            if(notebookDataEqual(rebased,remote)){
              base=remote;revision=latest.rev;attempted.delete(pending.writeId);pending=null;outcome='verified-existing';return;
            }
            attempted.delete(pending.writeId);
            pending={baseRev:latest.rev,writeId:createId(),state:clean(rebased)};
            base=remote;revision=latest.rev;
            await send(pending);
          }catch(e){
            if(e?.status===401||e?.status===403) stopped='relogin-required';
            else if(e?.status===413) stopped='too-large';
            else if(e?.message==='too_large'||e?.message==='invalid_snapshot') stopped='conflict';
          }
        }
      })();
      try{await inFlight;}finally{inFlight=null;}
      return status();
    },
    exportUncommitted:()=>structuredClone(edit||pending?.state||null),
    close({discard=false}={}) {
      if((edit||pending||inFlight)&&!discard) return false;
      closed=true;edit=null;pending=null;attempted.clear();return true;
    }
  });
}

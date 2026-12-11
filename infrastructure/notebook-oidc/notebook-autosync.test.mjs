import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createNotebookAutosync} from './notebook-autosync.mjs';
const data=x=>({entries:{gaodai:[{id:'example',summary:x}]}});
const conflict=()=>Object.assign(Error('conflict'),{status:409});
function fixture() {
 let local=data('original'), rev=0, cloud=null, previous=null, stored=null, seq=0, lost=false, scope='a'.repeat(43), mutable=true;
 const writes=[], restores=[], receipts=new Map();
 const save=(x,{restoring=false}={})=>{
  const arr=restoring?restores:writes;arr.push(structuredClone(x));
  if(receipts.has(x.writeId))return receipts.get(x.writeId);
  if(x.baseRev!==rev)throw conflict();
  const v=restoring?previous?.state:x.state;if(!v)throw conflict();
  previous={rev,state:cloud};cloud=v;rev++;
  const ack={rev,writeId:x.writeId};receipts.set(x.writeId,ack);
  if(lost){lost=false;throw Error('offline');}
  return ack;
 };
 const adapter={previewTarget:async()=>({rev,syncScope:scope}),getState:async()=>({rev,state:cloud}),
  saveState:async x=>save(x),previewRestore:async()=>({rev,previousRev:previous?.rev||null}),
  restorePrevious:async x=>save(x,{restoring:true})};
 const options={adapter,capture:(v=local)=>JSON.stringify(v),apply:v=>{local=structuredClone(v);return true;},
  read:()=>stored,write:v=>{stored=v;return true;},erase:()=>stored=null,
  id:()=>String(++seq),hash:v=>createHash('sha256').update(v).digest('hex'),canApply:()=>mutable};
 const create=()=>createNotebookAutosync(options);
 return {create,writes,restores,adapter,
  change:v=>local=data(v), local:()=>local, lost:()=>lost=true, other:()=>scope='b'.repeat(43), block:()=>mutable=false,
  remoteChange:v=>save({baseRev:rev,writeId:'remote-'+rev,state:data(v)})};
}
test('nothing uploads without opt in; local edits flush automatically and disabling stops new sends',async()=>{
 const f=fixture(),e=f.create();
 assert.equal(await e.open(),'off');f.change('local beforehand');await e.flush();assert.equal(f.writes.length,0);
 assert.equal(await e.open({confirmed:true}),'ready');await e.flush();assert.equal(f.writes.length,0);
 f.change('normal edit');assert.equal(await e.flush(),'ready');assert.deepEqual((await f.adapter.getState()).state,data('normal edit'));
 e.disable();f.change('after disable');await e.flush();assert.equal(f.writes.length,1);
});
test('temporary network failure retries same operation; competing upload leaves local data untouched',async()=>{
 const f=fixture(),e=f.create();
 await e.open({confirmed:true});f.change('queued');f.lost();
 assert.equal(await e.flush(),'retry');assert.equal(await e.flush(),'ready');
 assert.equal(f.writes[0].writeId,f.writes[1].writeId);assert.equal((await f.adapter.getState()).rev,1);
 f.remoteChange('other device');f.change('local conflict');assert.equal(await e.flush(),'conflict');
 assert.deepEqual(f.local(),data('local conflict'));assert.deepEqual((await f.adapter.getState()).state,data('other device'));
});
test('same account resumes consent and can upload changes saved during disconnection, different account never does',async()=>{
 const f=fixture(),e=f.create();
 await e.open({confirmed:true});f.change('pending after reload');const resumed=f.create();
 assert.equal(await resumed.open(),'pending');await resumed.flush();assert.equal(f.writes.length,1);
 f.other();f.change('bound to previous account');const wrong=f.create();assert.equal(await wrong.open(),'different-account');await wrong.flush();assert.equal(f.writes.length,1);
});
test('cloud pull only with no pending edits and no active editor',async()=>{
 const f=fixture(),e=f.create();
 await e.open({confirmed:true});f.remoteChange('device B update');
 assert.equal(await e.pull(),'ready');assert.deepEqual(f.local(),data('device B update'));
 f.remoteChange('device B again');f.block();await e.pull();assert.deepEqual(f.local(),data('device B update'));
});
test('restore requires confirmed plan and protects unsent local changes; handles duplicate receipt without undoing twice',async()=>{
 const f=fixture(),e=f.create();await e.open({confirmed:true});
 f.change('revision 1');await e.flush();f.change('revision 2');await e.flush();
 assert.deepEqual(await e.prepareRestore(),{current:2,previous:1});assert.equal(f.restores.length,0);
 f.lost();assert.equal(await e.restore(),'retry-restore');assert.equal(await e.restore(),'ready');
 assert.equal(f.restores[0].writeId,f.restores[1].writeId);assert.equal((await f.adapter.getState()).rev,3);
 assert.deepEqual(f.local(),data('revision 1'));
 assert.deepEqual(await e.prepareRestore(),{current:3,previous:2});
 f.change('do not erase');assert.equal(await e.restore(),'conflict');assert.deepEqual(f.local(),data('do not erase'));assert.equal(f.restores.length,2);
});
test('seeding from cloud is never implicit over existing local work',async()=>{
 const f=fixture();f.remoteChange('existing cloud');const e=f.create();
 assert.equal(await e.open({confirmed:true}),'needs-review');assert.equal(e.enabled(),false);assert.deepEqual(f.local(),data('original'));
});
test('in-flight upload can finish, but disabling in another tab never resurrects consent',async()=>{
 const f=fixture(),one=f.create(),two=f.create();
 await one.open({confirmed:true});await two.open();f.change('pending from first tab');
 let release;const save=f.adapter.saveState;f.adapter.saveState=async v=>{await new Promise(r=>release=r);return save(v);};
 const inFlight=one.flush();while(!release)await new Promise(r=>setImmediate(r));
 two.disable();release();assert.equal(await inFlight,'off');
 assert.equal(await f.create().open(),'off');assert.equal(one.enabled(),false);
});

test('turning automatic sync off does not authorize mixing an existing notebook into another account', async()=>{
 const f=fixture();
 const a='a'.repeat(43), b='b'.repeat(43), stamps=v=>createHash('sha256').update(v).digest('hex');
 let owner=null,checkpoint=null,observed=a,remoteReads=0;
 const setup=()=>createNotebookAutosync({adapter:{previewTarget:async()=>({syncScope:observed,rev:0}),getState:async()=>{remoteReads++;return {rev:0,state:null};}},
  capture:()=>JSON.stringify(f.local()),apply:()=>assert.fail('must not replace the local notebook'),
  read:()=>checkpoint,write:value=>(checkpoint=value,true),erase:()=>checkpoint=null,readOwner:()=>owner,
  retainOwner:scope=>owner===scope||(owner===null&&(owner=scope,true)),hash:stamps,id:()=>''});
 const active=setup();
 assert.equal(await active.open({confirmed:true}),'ready');
 assert.equal(owner,a);
 active.disable();
 assert.equal(checkpoint,null);
 observed=b;
 assert.equal(await setup().open({confirmed:true,acceptCloud:true}),'different-account');
 assert.equal(remoteReads,1);
 assert.equal(owner,a);
 assert.deepEqual(f.local(),data('original'));
});

test('switching can pause sync without clearing the original account’s consent',async()=>{
 const f=fixture(),a=f.create();
 assert.equal(await a.open({confirmed:true}),'ready');
 f.change('local during switch');
 assert.equal(a.pauseForAccountSwitch(),'off');
 assert.equal(a.enabled(),false);
 await a.flush();
 assert.equal(f.writes.length,0);
 f.other();
 assert.equal(await f.create().open({confirmed:true,acceptCloud:true}),'different-account');
 assert.equal(f.writes.length,0);
 assert.deepEqual(f.local(),data('local during switch'));
});

test('a delayed receipt from the account being left never updates the new account checkpoint',async()=>{
 const f=fixture(),original=f.create();
 assert.equal(await original.open({confirmed:true}),'ready');
 f.change('outgoing edit');
 let release;const save=f.adapter.saveState;
 f.adapter.saveState=async data=>{await new Promise(r=>release=r);return save(data);};
 const writing=original.flush();
 while(!release)await new Promise(r=>setImmediate(r));
 original.pauseForAccountSwitch();
 f.other();
 const arriving=f.create();
 assert.equal(await arriving.open({confirmed:true,acceptCloud:true}),'different-account');
 release();
 assert.equal(await writing,'off');
 assert.equal(arriving.enabled(),false);
 await arriving.flush();
 assert.equal(f.writes.length,1);
});

test('an account switch during matching-cloud reconciliation retains the old checkpoint without re-enabling it',async()=>{
 const f=fixture(),old=f.create();
 await old.open({confirmed:true});
 f.remoteChange('original');
 let unblock,hashes=0, stored={scope:'a'.repeat(43),rev:0,stamp:createHash('sha256').update(JSON.stringify(f.local())).digest('hex')};
 const engine=createNotebookAutosync({
  adapter:f.adapter,capture:(v=f.local())=>JSON.stringify(v),apply:()=>assert.fail('must not apply a switched account'),
  read:()=>stored,write:v=>(stored=v,true),erase:()=>stored=null,id:()=>'',hash:async v=>{
   if(++hashes===2)await new Promise(r=>unblock=r);
   return createHash('sha256').update(v).digest('hex');
  }
 });
 const inflight=engine.open();
 while(!unblock)await new Promise(r=>setImmediate(r));
 engine.pauseForAccountSwitch();unblock();
 assert.equal(await inflight,'off');assert.equal(engine.enabled(),false);assert.equal(stored.rev,0);
});

test('after 409, reopening keeps both the local unsent draft and the remote revision',async()=>{
 const f=fixture(),device=f.create();await device.open({confirmed:true});
 f.change('last agreed');assert.equal(await device.flush(),'ready');
 f.remoteChange('other device saved');f.change('my unsynced draft');
 assert.equal(await device.flush(),'conflict');
 const writes=f.writes.length, reopened=f.create();
 assert.equal(await reopened.open(),'conflict');
 assert.equal(await reopened.pull(),'conflict');
 assert.deepEqual(f.local(),data('my unsynced draft'));
 assert.deepEqual((await f.adapter.getState()).state,data('other device saved'));
 assert.equal(f.writes.length,writes,'reopening and pulling must not silently upload');
});

test('a definitive size rejection preserves local data, stops duplicate uploads, and accepts a smaller new snapshot', async()=>{
 const f=fixture(),engine=f.create();
 await engine.open({confirmed:true});
 const original=f.adapter.saveState, attempts=[];
 f.adapter.saveState=async body=>{
  attempts.push(body);
  if(attempts.length===1)throw Object.assign(Error('cloud_snapshot_too_large'),{status:413});
  return original(body);
 };
 f.change('large untouched local attachment');
 assert.equal(await engine.flush(),'too-large');
 assert.equal(await engine.flush(),'too-large');
 assert.equal(attempts.length,1);
 assert.deepEqual(f.local(),data('large untouched local attachment'));
 assert.deepEqual(await f.adapter.getState(),{rev:0,state:null});
 f.change('smaller saved copy');
 assert.equal(await engine.flush(),'ready');
 assert.equal(attempts.length,2);
 assert.notEqual(attempts[0].writeId,attempts[1].writeId);
 assert.deepEqual(await f.adapter.getState(),{rev:1,state:data('smaller saved copy')});
});

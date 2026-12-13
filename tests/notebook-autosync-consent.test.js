'use strict';
// Local fake transport: no hosted credentials, traffic or data.
const {test: suite} = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');

suite("Notebook sync authorization: upload", async t => {
  const {createNotebookAutosync: create} = await import('../infrastructure/notebook-oidc/notebook-autosync.mjs');
  const cases = [];
  const test = (name, run) => cases.push([name, run]);
  const scopeA='A'.repeat(43),scopeB='B'.repeat(43), stamp=s=>createHash('sha256').update(s).digest('hex');
  function rig(){
   let local={entries:{gaodai:[{summary:'synthetic A'}]}}, saved=null, block=null;
   let notify=()=>{};const outbound=[];
   const adapter={async previewTarget(){return {syncScope:scopeA,rev:0}},async getState(){return {rev:0,state:null}},
   async saveState(body){outbound.push(body);return {rev:body.baseRev+1,writeId:body.writeId};}};
   const c=create({adapter,capture:(x=local)=>JSON.stringify(x),apply:x=>(local=x,true),read:()=>saved,write:x=>(saved=x,true),erase:()=>{saved=null},
    hash:async s=>{if(block){const b=block;block=null;b.enter();await b.release;}return stamp(s)},id:()=> 'synthetic-write-id',notify:y=>notify(y)});
   const deferHash=()=>{let enter,done;const reached=new Promise(r=>enter=r),release=new Promise(r=>done=r);block={enter,release};return {reached,done};};
   return {c,outbound,deferHash,change:()=>{local={entries:{gaodai:[{summary:'synthetic A changed'}]}}},set:x=>{saved=x},onNotify:f=>{notify=f}};
  }
  test('revoking consent in another tab while hash is pending emits no PUT',async()=>{
   const f=rig();assert.equal(await f.c.open({confirmed:true}),'ready');f.change();
   const h=f.deferHash(),p=f.c.flush();await h.reached;f.set(null);h.done();
   assert.equal(await p,'off');assert.deepEqual(f.outbound,[]);
  });
  test('another account owning this checkpoint during the hash never receives a write',async()=>{
   const f=rig();assert.equal(await f.c.open({confirmed:true}),'ready');f.change();
   const h=f.deferHash(),p=f.c.flush();await h.reached;f.set({scope:scopeB,rev:0,stamp:'1'.repeat(64)});h.done();
   assert.equal(await p,'off');assert.deepEqual(f.outbound,[]);
  });
  test('consent removed just before dispatch emits no PUT; intact consent is unchanged',async()=>{
   const f=rig();assert.equal(await f.c.open({confirmed:false}),'off');f.change();await f.c.flush();assert.equal(f.outbound.length,0);
   assert.equal(await f.c.open({confirmed:true}),'ready');f.change(); // mutate after checkpoint, with explicit consent
   f.onNotify(x=>{if(x==='saving')f.set(null);});
   // Force a different local snapshot from the last checkpoint.
   const h=rig();assert.equal(await h.c.open({confirmed:true}),'ready');h.change();
   h.onNotify(x=>{if(x==='saving')h.set(null);});
   assert.equal(await h.c.flush(),'off');assert.deepEqual(h.outbound,[]);
   const yes=rig();assert.equal(await yes.c.open({confirmed:true}),'ready');yes.change();
   assert.equal(await yes.c.flush(),'ready');assert.equal(yes.outbound.length,1);
  });
  for (const [name, run] of cases) await t.test(name, run);
});

suite("Notebook sync authorization: pull", async t => {
  const {createNotebookAutosync: create} = await import('../infrastructure/notebook-oidc/notebook-autosync.mjs');
  const cases = [];
  const test = (name, run) => cases.push([name, run]);
  const A='a'.repeat(43),B='b'.repeat(43);
  const baseline={entries:{gaodai:[{summary:'synthetic base'}]}},fresh={entries:{gaodai:[{summary:'synthetic cloud'}]}};
  function rig(){
   let local=baseline,state=baseline,rev=2,saved=null,reads=0,applies=0,block=null,onApply=()=>{};
   const c=create({adapter:{async previewTarget(){return {syncScope:A,rev}},async getState(){reads++;return {rev,state}}},
    capture:(x=local)=>JSON.stringify(x),apply:x=>{applies++;local=x;onApply();return true;},read:()=>saved,write:x=>(saved=x,true),erase:()=>{saved=null},
    hash:async x=>{if(block){const b=block;block=null;b.enter();await b.release;}return createHash('sha256').update(x).digest('hex');},id:()=> 'synthetic-id'});
   const delay=()=>{let enter,done;const reached=new Promise(r=>enter=r),release=new Promise(r=>done=r);block={enter,release};return {reached,done};};
   return {c,reads:()=>reads,applies:()=>applies,saved:()=>saved,set:x=>{saved=x;},next:()=>{rev++;state=fresh;},delay,afterApply:f=>{onApply=f;},edit:()=>{local={draft:'synthetic edit'};}};
  }
  test('revocation while hashing prevents a new cloud read',async()=>{
   const x=rig();assert.equal(await x.c.open({confirmed:true}),'ready');x.next();
   const d=x.delay(),p=x.c.pull();await d.reached;x.set(null);d.done();
   assert.equal(await p,'off');assert.equal(x.reads(),1);assert.equal(x.applies(),0);
  });
  test('revocation after an applied pull cannot recreate saved consent',async()=>{
   const x=rig();assert.equal(await x.c.open({confirmed:true}),'ready');x.next();let d;
   x.afterApply(()=>{d=x.delay();});const p=x.c.pull();await new Promise(r=>setImmediate(r));await d.reached;x.set(null);d.done();
   assert.equal(await p,'off');assert.equal(x.saved(),null);assert.equal(x.applies(),1);
  });
  test('account switch after an applied pull preserves the new account checkpoint',async()=>{
   const x=rig();assert.equal(await x.c.open({confirmed:true}),'ready');x.next();let d;
   x.afterApply(()=>{d=x.delay();});const p=x.c.pull();await new Promise(r=>setImmediate(r));await d.reached;const y={scope:B,rev:7,stamp:'1'.repeat(64)};x.set(y);d.done();
   assert.equal(await p,'off');assert.deepEqual(x.saved(),y);
  });
  test('edit during post-apply bookkeeping remains pending',async()=>{
   const x=rig();assert.equal(await x.c.open({confirmed:true}),'ready');x.next();let d;
   x.afterApply(()=>{d=x.delay();});const p=x.c.pull();await new Promise(r=>setImmediate(r));await d.reached;x.edit();d.done();
   assert.equal(await p,'pending');assert.equal(x.saved().rev,3);
  });
  test('intact authorization still performs one ordinary pull',async()=>{
   const x=rig();assert.equal(await x.c.open({confirmed:true}),'ready');x.next();
   assert.equal(await x.c.pull(),'ready');assert.equal(x.saved().rev,3);assert.equal(x.applies(),1);
  });
  for (const [name, run] of cases) await t.test(name, run);
});

suite("Notebook sync authorization: page reopen", async t => {
  const {createNotebookAutosync: create} = await import('../infrastructure/notebook-oidc/notebook-autosync.mjs');
  const cases = [];
  const test = (name, run) => cases.push([name, run]);
  const A='a'.repeat(43),B='b'.repeat(43);
  const base={entries:{gaodai:[{summary:'synthetic previous'}]}},cloud={entries:{gaodai:[{summary:'synthetic cloud'}]}};
  const stamp=x=>createHash('sha256').update(x).digest('hex');
  const old={scope:A,rev:2,stamp:stamp(JSON.stringify(base))};
  function rig(){
   let saved={...old},local=base,reads=0,applies=0,retains=0,gate=null,onApply=()=>{};
   const blockAt=(step)=>{let enter,done;const reached=new Promise(r=>enter=r),wait=new Promise(r=>done=r);gate={step,enter,wait};return {reached,done};};
   const stall=async step=>{if(gate?.step===step){const q=gate;gate=null;q.enter();await q.wait;}};
   const adapter={async previewTarget(){await stall('meta');return {syncScope:A,rev:3};},async getState(){reads++;await stall('cloud');return {state:cloud,rev:3};}};
   const c=create({adapter,read:()=>saved,write:x=>(saved=x,true),erase:()=>{saved=null;},capture:(x=local)=>JSON.stringify(x),apply:x=>{applies++;local=x;onApply();return true;},hash:async x=>{await stall('hash');return stamp(x);},id:()=> 'synthetic',retainOwner:()=>{retains++;return true;}});
   return {c,blockAt,set:y=>{saved=y;},saved:()=>saved,counts:()=>[reads,applies,retains],onApply:f=>{onApply=f;}};
  }
  test('revoke during metadata prevents owner retention and further cloud read',async()=>{
   const x=rig(),d=x.blockAt('meta'),p=x.c.open();await d.reached;x.set(null);d.done();assert.equal(await p,'off');assert.deepEqual(x.counts(),[0,0,0]);assert.equal(x.saved(),null);
  });
  test('revoke while hashing before cloud state',async()=>{
   const x=rig(),d=x.blockAt('hash'),p=x.c.open();await d.reached;x.set(null);d.done();assert.equal(await p,'off');assert.deepEqual(x.counts(),[0,0,1]);
  });
  test('account switch while cloud response pending leaves local untouched',async()=>{
   const x=rig(),d=x.blockAt('cloud'),p=x.c.open();await d.reached;const newAccount={scope:B,rev:8,stamp:'8'.repeat(64)};x.set(newAccount);d.done();
   assert.equal(await p,'off');assert.deepEqual(x.counts(),[1,0,1]);assert.deepEqual(x.saved(),newAccount);
  });
  test('withdrawal during post-apply hash does not recreate consent',async()=>{
   const x=rig();let d;x.onApply(()=>{d=x.blockAt('hash');});const p=x.c.open();await new Promise(r=>setImmediate(r));await d.reached;x.set(null);d.done();assert.equal(await p,'off');assert.equal(x.saved(),null);
  });
  test('a competing same-account checkpoint stops the old reopen',async()=>{
   const x=rig(),d=x.blockAt('cloud'),p=x.c.open();await d.reached;const advanced={...old,rev:9};x.set(advanced);d.done();
   assert.equal(await p,'conflict');assert.deepEqual(x.saved(),advanced);assert.deepEqual(x.counts(),[1,0,1]);
  });
  test('valid consent still reopens and updates to revision 3',async()=>{
   const x=rig();assert.equal(await x.c.open(),'ready');assert.equal(x.saved().rev,3);assert.deepEqual(x.counts(),[1,1,1]);
  });
  for (const [name, run] of cases) await t.test(name, run);
});

suite("Notebook sync authorization: restore dispatch", async t => {
  const {createNotebookAutosync: create} = await import('../infrastructure/notebook-oidc/notebook-autosync.mjs');
  const cases = [];
  const test = (name, run) => cases.push([name, run]);
  const scope='A'.repeat(43), second='B'.repeat(43);
  const baseline={entries:{gaodai:[{summary:'synthetic base'}]}}, restored={entries:{gaodai:[{summary:'synthetic previous'}]}};
  function rig(){
   let local=baseline, state=baseline, rev=2, saved=null, notify=()=>{}, applies=0;
   const outgoing=[];
   const c=create({adapter:{async previewTarget(){return {syncScope:scope,rev}},async getState(){return {rev,state}},async previewRestore(){return {rev,previousRev:1}},
    async restorePrevious(body){outgoing.push(body);rev++;state=restored;return {rev,writeId:body.writeId};}},
    capture:(x=local)=>JSON.stringify(x),apply:x=>(applies++,local=x,true),read:()=>saved,write:x=>(saved=x,true),erase:()=>{saved=null},
    hash:async x=>createHash('sha256').update(x).digest('hex'),id:()=> 'synthetic-restore',notify:x=>notify(x)});
   return {c,outgoing,notify:f=>notify=f,saved:()=>saved,set:y=>{saved=y},draft:()=>{local={entries:{gaodai:[{summary:'synthetic local edit'}]}}},applies:()=>applies};
  }
  async function ready(x){
   assert.equal(await x.c.open({confirmed:true}),'ready');
   assert.deepEqual(await x.c.prepareRestore(),{current:2,previous:1});
  }
  test('revoke between restoring notification and dispatch',async()=>{
   const x=rig();await ready(x);x.notify(s=>{if(s==='restoring')x.set(null);});
   assert.equal(await x.c.restore(),'off');assert.equal(x.outgoing.length,0);assert.equal(x.applies(),0);assert.equal(x.saved(),null);
  });
  test('switch between restoring notification and dispatch',async()=>{
   const x=rig();await ready(x);const y={scope:second,rev:7,stamp:'9'.repeat(64)};x.notify(s=>{if(s==='restoring')x.set(y);});
   assert.equal(await x.c.restore(),'off');assert.equal(x.outgoing.length,0);assert.deepEqual(x.saved(),y);
  });
  test('new local edit during notification is not replaced by older cloud version',async()=>{
   const x=rig();await ready(x);x.notify(s=>{if(s==='restoring')x.draft();});
   assert.equal(await x.c.restore(),'conflict');assert.equal(x.outgoing.length,0);assert.equal(x.applies(),0);
  });
  test('intact explicit restore still completes once',async()=>{
   const x=rig();await ready(x);assert.equal(await x.c.restore(),'ready');assert.equal(x.outgoing.length,1);assert.equal(x.saved().rev,3);assert.equal(x.applies(),1);
  });
  for (const [name, run] of cases) await t.test(name, run);
});

suite("Notebook sync authorization: restore bookkeeping", async t => {
  const {createNotebookAutosync: create} = await import('../infrastructure/notebook-oidc/notebook-autosync.mjs');
  const cases = [];
  const test = (name, run) => cases.push([name, run]);
  const A='a'.repeat(43),B='b'.repeat(43);
  const base={entries:{gaodai:[{summary:'synthetic base'}]}},prior={entries:{gaodai:[{summary:'synthetic previous'}]}};
  function rig(){
   let saved=null,local=base,remote=base,rev=2,previews=0,applied=0,starts=0,gate=null,onApply=()=>{};
   const blockAt=(step)=>{let enter,done;const reached=new Promise(r=>enter=r),wait=new Promise(r=>done=r);gate={step,enter,wait};return {reached,done};};
   const stall=async step=>{if(gate?.step===step){const q=gate;gate=null;q.enter();await q.wait;}};
   const c=create({adapter:{async previewTarget(){return {syncScope:A,rev};},async getState(){return {state:remote,rev};},
   async previewRestore(){previews++;await stall('preview');return {rev,previousRev:1};},async restorePrevious(body){starts++;rev++;remote=prior;return {rev,writeId:body.writeId};}},
   read:()=>saved,write:x=>(saved=x,true),erase:()=>{saved=null;},capture:(x=local)=>JSON.stringify(x),apply:x=>{applied++;local=x;onApply();return true;},hash:async x=>{await stall('hash');return createHash('sha256').update(x).digest('hex');},id:()=> 'synthetic'});
   return {c,blockAt,set:y=>{saved=y;},saved:()=>saved,counts:()=>[previews,starts,applied],onApply:f=>{onApply=f;},edit:()=>{local={pending:'synthetic edit'};}};
  }
  async function ready(x){assert.equal(await x.c.open({confirmed:true}),'ready');}
  async function planned(x){await ready(x);assert.equal(JSON.stringify(await x.c.prepareRestore()),'{"current":2,"previous":1}');}
  test('withdrawal while hashing cannot fetch a restore preview',async()=>{
   const x=rig();await ready(x);const d=x.blockAt('hash'),p=x.c.prepareRestore();await d.reached;x.set(null);d.done();
   assert.equal(await p,null);assert.equal(x.c.state(),'off');assert.deepEqual(x.counts(),[0,0,0]);
  });
  test('withdrawal while preview is in flight cannot build a stale plan',async()=>{
   const x=rig();await ready(x);const d=x.blockAt('preview'),p=x.c.prepareRestore();await d.reached;x.set(null);d.done();
   assert.equal(await p,null);assert.equal(x.c.state(),'off');assert.deepEqual(x.counts(),[1,0,0]);
  });
  test('another account keeps its checkpoint after restore applied and hash is pending',async()=>{
   const x=rig();await planned(x);let d;x.onApply(()=>{d=x.blockAt('hash');});const p=x.c.restore();await new Promise(r=>setImmediate(r));await d.reached;
   const safe={scope:B,rev:9,stamp:'8'.repeat(64)};x.set(safe);d.done();
   assert.equal(await p,'off');assert.deepEqual(x.saved(),safe);assert.deepEqual(x.counts(),[1,1,1]);
  });
  test('a draft edited during bookkeeping remains pending',async()=>{
   const x=rig();await planned(x);let d;x.onApply(()=>{d=x.blockAt('hash');});const p=x.c.restore();await new Promise(r=>setImmediate(r));await d.reached;x.edit();d.done();
   assert.equal(await p,'pending');assert.equal(x.saved().rev,3);assert.deepEqual(x.counts(),[1,1,1]);
  });
  test('genuine restore still advances exactly once with no concurrent changes',async()=>{
   const x=rig();await planned(x);assert.equal(await x.c.restore(),'ready');assert.equal(x.saved().rev,3);assert.deepEqual(x.counts(),[1,1,1]);
  });
  for (const [name, run] of cases) await t.test(name, run);
});


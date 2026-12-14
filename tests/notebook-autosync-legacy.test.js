'use strict';
// Normal CI uses a fake adapter. No account, Cloudflare or network is involved.
const {test:suite}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {createHash}=require('node:crypto');

suite('Notebook legacy sync checkpoint upgrade', async t=>{
const {createNotebookAutosync}=await import('../infrastructure/notebook-oidc/notebook-autosync.mjs');
const SUBJECTS=['gaodai','shufen','jieji','xijing'].map(id=>({id}));
const SUBJ_BY_ID=Object.fromEntries(SUBJECTS.map(s=>[s.id,s]));
const DIFFICULTY_VERSION=2;
const production=readFileSync(join(__dirname,'../src/js/05-notebook-cloud-pilot.js'),'utf8');
const from=production.indexOf('function notebookAutoFingerprint(raw){');
const to=production.indexOf('function notebookAutoCanApply(){',from);
assert.ok(from>=0&&to>from,'read the verified product fingerprint functions');
const {notebookAutoFingerprint,notebookAutoLegacyMatches}=new Function('SUBJECTS','SUBJ_BY_ID','DIFFICULTY_VERSION',production.slice(from,to)+'\nreturn {notebookAutoFingerprint,notebookAutoLegacyMatches};')(SUBJECTS,SUBJ_BY_ID,DIFFICULTY_VERSION);
const empty=Object.fromEntries(SUBJECTS.map(s=>[s.id,[]]));
const plain={entries:empty,notes:{},finalExam:{date:''}};
const full={entries:empty,notes:empty,finalExam:{date:'',mock:null,samePointAttempts:[]},difficultyVersion:2};
const withEntry={...plain,entries:{...empty,gaodai:[{id:'sample',summary:'real fixture edit'}]}};
const hash=x=>createHash('sha256').update(x).digest('hex');
function stable(x){if(Array.isArray(x))return x.map(stable);return x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])):x;}
const raw=x=>JSON.stringify(stable(x));
const A='a'.repeat(43),B='b'.repeat(43);
function fixture({baseline=plain,initial=full,checkpointRev=0,remoteRev=checkpointRev,remote=null,scope=A,oldStamp,match=notebookAutoLegacyMatches,writeOK=true}={}){
 let local=structuredClone(initial), cp={stamp:oldStamp??hash(raw(baseline)),scope:A,rev:checkpointRev},targetRev=remoteRev,n=0;
 let cloud=remote?structuredClone(remote):null,checks=0,validWrites=0;const sends=[];
 const adapter={previewTarget:async()=>({syncScope:scope,rev:targetRev}),getState:async()=>({rev:targetRev,state:cloud}),
 saveState:async x=>{sends.push(x);assert.equal(x.baseRev,targetRev);cloud=x.state;return {rev:++targetRev,writeId:x.writeId};}};
 const make=()=>createNotebookAutosync({adapter,capture:(v=local)=>raw(v),read:()=>cp,readOwner:()=>scope,
 apply:v=>{local=structuredClone(v);return true;},write:v=>{if(!writeOK)return false;cp=v;validWrites++;return true;},
 erase:()=>{cp=null;},hash:v=>hash(notebookAutoFingerprint(v)),id:()=>String(++n),
 matchesLegacyStamp:x=>{checks++;return match(x);}});
 return {make,cp:()=>cp,sends,edit:v=>local=v,local:()=>local,checks:()=>checks,writes:()=>validWrites,revoke:()=>cp=null};
}
await t.test('exact historic empty checkpoint updates fingerprint at same revision with zero PUT',async()=>{
 const calls=[],f=fixture({match:x=>{calls.push(x);return notebookAutoLegacyMatches(x);}}),e=f.make();
 assert.equal(await e.open(),'ready');assert.deepEqual(f.cp(),{scope:A,rev:0,stamp:hash(notebookAutoFingerprint(raw(full)))});
 assert.deepEqual(calls,[{raw:raw(full),stamp:hash(raw(plain)),rev:0,cloudRaw:null}]);
 assert.equal(await e.flush(),'ready');assert.equal(f.sends.length,0);assert.equal(f.writes(),1);
 const again=f.make();assert.equal(await again.open(),'ready');assert.equal(f.checks(),1);
 f.edit(withEntry);await again.flush();await again.flush();assert.equal(f.sends.length,1);assert.equal(calls.length,1);assert.deepEqual(f.sends[0].state,withEntry);
});
await t.test('offline addition and deletion of last saved row still write actual contents',async()=>{
 for(const [baseline,initial,rev,remote] of [[plain,withEntry,0,null],[withEntry,full,1,withEntry]]){
  const f=fixture({baseline,initial,checkpointRev:rev,remote}),e=f.make();assert.equal(await e.open(),'pending');assert.equal(f.writes(),0);
  await e.flush();assert.equal(f.sends[0].baseRev,rev);assert.deepEqual(f.sends[0].state,initial);
 }
});
await t.test('valid legacy raw matching an unmodified synchronized cloud never resends',async()=>{
 const f=fixture({checkpointRev:2,remote:plain}),e=f.make();assert.equal(await e.open(),'ready');await e.flush();
 assert.equal(f.sends.length,0);assert.equal(f.cp().rev,2);assert.equal(f.writes(),1);
});
await t.test('newer cloud revision bypasses legacy migration and preserves true conflict',async()=>{
 const f=fixture({remoteRev:1,remote:withEntry}),e=f.make();assert.equal(await e.open(),'conflict');assert.equal(f.checks(),0);assert.equal(f.writes(),0);assert.deepEqual(f.local(),full);
 await e.flush();assert.equal(f.sends.length,0);
});
await t.test('wrong account and absent consent do not invoke migration',async()=>{
 const f=fixture({scope:B}),e=f.make();assert.equal(await e.open(),'different-account');assert.equal(f.checks(),0);assert.equal(f.sends.length,0);
 f.revoke();assert.equal(await f.make().open(),'off');assert.equal(f.checks(),0);
});
await t.test('matching content alone cannot rewrite an unknown legacy fingerprint',async()=>{
 const f=fixture({checkpointRev:2,remote:plain,oldStamp:'f'.repeat(64)}),e=f.make();
 assert.equal(await e.open(),'pending');assert.equal(f.writes(),0);assert.equal(f.cp().stamp,'f'.repeat(64));
});
await t.test('editing or revoking while legacy validation is in flight prevents updating checkpoint',async()=>{
 for(const change of ['edit','revoke','pause']){
  let release,arrived;const signal=new Promise(r=>arrived=r),wait=new Promise(r=>release=r),f=fixture({match:async()=>{arrived();await wait;return true;}}),e=f.make();
  const pending=e.open();
  assert.equal(await Promise.race([signal.then(()=>true),pending.then(()=>false)]),true,'validation must enter the legacy callback before the simulated race');
  if(change==='edit')f.edit(withEntry);else if(change==='revoke')f.revoke();else e.pauseForAccountSwitch();
  release();await pending;assert.equal(f.writes(),0);assert.equal(f.sends.length,0);
 }
});
await t.test('failure to persist leaves the old checkpoint and does not write remotely',async()=>{
 const f=fixture({writeOK:false}),e=f.make();assert.equal(await e.open(),'retry');assert.equal(f.cp().stamp,hash(raw(plain)));assert.equal(f.sends.length,0);
});
});

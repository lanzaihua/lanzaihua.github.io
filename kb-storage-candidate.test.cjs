'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=__dirname;
const core=fs.readFileSync(path.join(root,'src/js/00-core.js'),'utf8');
const kb=fs.readFileSync(path.join(root,'src/js/51-knowledge.js'),'utf8');
function section(s,a,b){const p=s.indexOf(a),q=s.indexOf(b,p);assert(p>=0&&q>p);return s.slice(p,q);}
function harness({ls=false,idb=true}={}){
 let resolvers=[], timers=new Map(),t=0;
 const status={textContent:''},note={id:'a',updatedAt:''};
 const ctx=vm.createContext({Promise,Date,JSON,Number,Object,String,Math,Error,console,
   state:{rev:0},storageIdb:{supported:idb},storageBackend:'ls',idbWriteChain:Promise.resolve(), LS_MIRROR_LIMIT:100000,STORAGE_KEY:'s',
   localStorage:{removeItem(){}},safeStorage:{get(){return null},set(){return ls},memory:{}},storageMetaWrite(){},storageGuardBanner(){},storageCapacityChars(){return 1000000},
   storageUnsaved:false,storageRecoveryBlocked:false,persistQuotaWarned:false,lsMirrorStale:false,lastWrittenRaw:null,subjectMigrationPending:false,
   nowIso:()=>new Date().toISOString(),schedulePush(){},kbCurrent:()=>note,qs:()=>status,setTimeout(fn){timers.set(++t,fn);return t},clearTimeout(id){timers.delete(id)},
   storageIdbPut(){return new Promise((resolve,reject)=>resolvers.push({resolve,reject}));}});
 vm.runInContext(section(core,'function storageQueueIdbWrite','// 启动时')+section(core,'var lastLocalSaveConfirmed','function touchEntry')+section(kb,'var kbSaveTimer = null;','function kbSidebarHtml()'),ctx);
 return {ctx,resolvers,status,timers};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('IDB pending is never labeled saved; actual success ends pending',async()=>{
 const {ctx,resolvers,status}=harness();
 ctx.kbQueueSave();assert.equal(status.textContent,'正在保存…');const p=ctx.kbFlushPending();await tick();assert.equal(status.textContent,'正在保存…');assert.equal(resolvers.length,1);resolvers[0].resolve();await p;assert.equal(status.textContent,'已保存');
});
test('IDB rejection leaves unfinished note and unload guard',async()=>{
 const {ctx,resolvers,status}=harness();ctx.kbQueueSave();const p=ctx.kbFlushPending();await tick();resolvers[0].reject(new Error('quota'));await p;assert.equal(status.textContent,'尚未保存，请保留页面');assert(ctx.kbHasUnconfirmedSave());
});
test('both storage methods unavailable must not report saved',async()=>{
 const {ctx,status}=harness({idb:false,ls:false});ctx.kbQueueSave();await ctx.kbFlushPending();assert.equal(status.textContent,'尚未保存，请保留页面');
});
test('old write completion cannot overwrite newer pending state',async()=>{
 const {ctx,resolvers,status}=harness();ctx.kbQueueSave();const one=ctx.kbFlushPending();await tick();ctx.kbQueueSave();const two=ctx.kbFlushPending();resolvers[0].resolve();await one;await tick();assert.equal(status.textContent,'正在保存…');resolvers[1].resolve();await two;assert.equal(status.textContent,'已保存');
});
test('local synchronous mirror confirmed while async IDB pending',async()=>{
 const {ctx,status,resolvers}=harness({ls:true});ctx.kbQueueSave();await ctx.kbFlushPending();assert.equal(status.textContent,'已保存');await tick();resolvers[0].resolve();await tick();
});
test('navigation and page hide flush pending notes, unload detects unsaved state',()=>{
 assert.match(kb,/function kbOpen\(id\) \{\s*kbFlushPending\(\)/);
 assert.match(kb,/function kbBack\(\) \{\s*kbFlushPending\(\)/);
 assert.match(core,/typeof kbHasUnconfirmedSave === 'function' && kbHasUnconfirmedSave\(\)/);
 const init=fs.readFileSync(path.join(root,'src/js/90-init.js'),'utf8');
 assert.match(init,/document.hidden && typeof kbFlushPending === 'function'/);
});

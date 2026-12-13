const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const pilotSrc=readFileSync(join(__dirname,'../src/js/05-notebook-cloud-pilot.js'),'utf8');
const src=readFileSync(join(__dirname,'../src/js/41-entry-draft.js'),'utf8');
function fixture(initial){
 const controls=new Map(),data=new Map(),listeners=new Map();
 const field={value:''}, key='sanke-entry-draft-v1:account-a:gaodai:new';
 const form=(text)=>({fields:{'f-summary':text},errors:[],blocks:[],variants:[],figures:[]});
 if(initial)data.set(key,JSON.stringify({v:1,id:'saved-a',base:'new',form:form(initial)}));
 const el={querySelector(){return null},querySelectorAll(){return[]},prepend(){}};
 const node={dataset:{subject:'gaodai',entry:''},querySelector(sel){return sel==='#f-summary'?field:el},querySelectorAll(){return[]},
 addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:(k)=>listeners.delete(k)};
 let confirm,reads=0,authFails=false,logoutFails=false;
 const w={__NOTEBOOK_LOCAL_WORKSPACE__:{scope:'account-a',clear(){return true}},addEventListener(){},removeEventListener(){}};
 const doc={getElementById:id=>id==="editor"?node:null,createElement(){return {...el,querySelector(sel){if(!controls.has(sel))controls.set(sel,{});return controls.get(sel)}}},addEventListener(){},removeEventListener(){}};
 const safeStorage={get:k=>{reads++;return data.get(k)},set:(k,v)=>{data.set(k,v);return true},remove:(k)=>data.delete(k)};
 const box=vm.createContext({window:w,document:doc,safeStorage,MutationObserver:class{observe(){} disconnect(){}},
 confirmDialog:(_a,_b,f)=>{confirm=f},TextEncoder,crypto:globalThis.crypto});
  const core=pilotSrc.slice(pilotSrc.indexOf('function notebookInvalidateDraftForWorkspaceChange(){'),pilotSrc.indexOf('function notebookAutoCopy(value){'));
 assert.ok(core.includes('pauseForAccountSwitch'));
 Object.assign(box,{clearTimeout,clearInterval,notebookAutoEngine:null,notebookAutoTimer:null,notebookAutoPolling:null,notebookAutoSchedule(){},navigator:{onLine:true},notebookCloudPilotAvailable:()=>({async logout(){if(logoutFails)throw Error('logout rejected')},async beginAuth(){if(authFails)throw Error('login not started')}}),notebookFlushForWorkspaceChange:async()=>{},notebookAutoOwner:()=>null,toast(){}});
 vm.runInContext(src+'\n'+core,box); box.entryDraftBind(node);
 return {node,field,data,key,reads:()=>reads,click:k=>controls.get('[data-entry-draft-'+k+']').onclick(),
 transition:async s=>{await box.notebookCloudSwitchAccount(undefined,true);w.__NOTEBOOK_LOCAL_WORKSPACE__.scope=s},failAuth:()=>{authFails=true},failLogout:()=>{logoutFails=true},change:s=>{w.__NOTEBOOK_LOCAL_WORKSPACE__.scope=s}, confirm:()=>confirm?.(),input:()=>listeners.get('input')()};
}
test('same account can restore a draft and save it',async()=>{
 const f=fixture('A draft'); f.click('restore'); assert.equal(f.field.value,'A draft'); assert.equal(f.node._recoveryDraft.mayCommit(),true);
 f.node._recoveryDraft.saved(Promise.resolve(true)); await new Promise(setImmediate); assert.equal(f.data.has(f.key),false);
});
test('stale editor does not load or commit the previous local draft after changing workspace',()=>{
 const f=fixture('A draft'), reads=f.reads(); f.change('account-b');
 f.click('restore'); assert.equal(f.reads(),reads);
 assert.equal(f.field.value,''); assert.equal(f.node._recoveryDraft.mayCommit(),false); assert.equal(f.node._recoveryDraft.scopeChanged(),true); assert.equal(f.data.has(f.key),true);
 f.change('account-a'); f.click('restore'); assert.equal(f.field.value,''); assert.equal(f.node._recoveryDraft.mayCommit(),false);
});
test('changing workspace while discard confirmation is open preserves the draft',()=>{
 const f=fixture('A draft'); f.click('discard'); f.change('account-b'); f.confirm(); assert.equal(f.data.has(f.key),true);
});
test('plain editor state on same workspace can still discard its own local draft',()=>{
 const f=fixture('A draft'); f.click('discard'); f.confirm(); assert.equal(f.data.has(f.key),false);
});
test('settlement from a previous workspace leaves its recovery draft intact',async()=>{
 const f=fixture(); f.field.value='new work'; f.input(); assert.equal(f.data.has(f.key),true);
 let finish; const save=new Promise(r=>finish=r);
 f.node._recoveryDraft.saved(save); f.change('account-b'); finish(true); await new Promise(setImmediate); assert.equal(f.data.has(f.key),true);
});

test('A to B to A invalidates the old editor even if it receives no event between switches',async()=>{
 const f=fixture('A draft'); await f.transition('account-b'); await f.transition('account-a');
 assert.equal(f.node._recoveryDraft.mayCommit(),false); assert.equal(f.node._recoveryDraft.scopeChanged(),true);
 f.click('restore'); assert.equal(f.field.value,''); assert.equal(f.data.has(f.key),true);
});
test('failed logout or failed login initiation does not invalidate the original editor',async()=>{
 for(const fail of ['failLogout','failAuth']){
  const f=fixture('A draft'); f[fail]();
  await assert.rejects(f.transition('account-b'));
  assert.equal(f.node._recoveryDraft.scopeChanged(),false);
  f.click('restore'); assert.equal(f.field.value,'A draft');
 }
});
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import path from 'node:path';
const stage=process.env.FORMAL_PRODUCT_STAGE||'.',src=path.join(stage,'static-stage/formal-review/src/js');
const compiled=process.env.COMPILED==='1',html=compiled?fs.readFileSync(path.join(stage,'formal-output/index.html'),'utf8'):'';
const moduleCode=(name,next)=>compiled?html.slice(html.indexOf('/* ---- '+name+' ---- */'),html.indexOf('/* ---- '+next+' ---- */')):fs.readFileSync(path.join(src,name),'utf8');
const trash=moduleCode('05-notebook-cloud-trash.js','05-share.js'),examCode=moduleCode('59-exam.js','60-paper-edit.js');
const from=examCode.indexOf('function finalExamHistoryDeleteIds('),to=examCode.indexOf('function finalExamHistoryHtml(');
const exam={id:'legacy-row',historyId:'exam-A',title:'A private record',status:'submitted',result:{total:81}};
function fixture(){
 let state={finalExam:{examHistory:[structuredClone(exam),{id:'exam-B',status:'submitted'}],mock:{id:'exam-A',title:exam.title,status:'submitted',result:{total:81}},papers:[{id:'paper'}]},entries:{gaodai:[]},rev:1};
 let calls=[],toasts=[],renders=0,confirm=0,saved=true,owner=true,auto=false,matched,scope='A';
 const c={state,ui:{finalHistoryViewId:'exam-A',finalExamMode:'history',finalExamHistorySelected:{'exam-A':true}},STORAGE_KEY:'A',lastLocalSaveConfirmed:Promise.resolve(true),storageUnsaved:false,storageRecoveryBlocked:false,
 notebookImportWorkspaceEpoch:0,notebookAutoHasWorkspaceConsent:()=>auto,notebookAutoHasPendingEntryEdits:()=>false,notebookAutoHasPendingNoteEdits:()=>false,notebookCloudPilotAvailable:()=>({trash:{},trashReady:()=>true,isAuthenticatedNow:()=>true,draftScope:()=>scope}),
 window:{__NOTEBOOK_LOCAL_WORKSPACE__:{scope:'A'},confirm(){confirm++;return true;}},navigator:{onLine:true},noteMediaScope:()=>({scope}),noteMediaScopeCurrent:()=>owner,
 finalData:()=>state.finalExam,finalExamHistorySelectionMap:()=>c.ui.finalExamHistorySelected,finalExamClearDeadline(){},finalExamCloseTimer(){},render(){renders++},toast:t=>toasts.push(t),
 markDirty(){state.rev++;matched=structuredClone(state);return saved;},safeStorage:{readPersisted:()=>JSON.stringify(matched)},storageIdbGet:async()=>null,confirmDialog(){},crypto};
 vm.createContext(c);vm.runInContext(trash,c);vm.runInContext(examCode.slice(from,to),c);
 return {c,state,calls,toasts,confirm:()=>confirm,renders:()=>renders,setMove(fn){c.notebookTrashMove=fn},setSaved(x){saved=x},setOwner(x){owner=x},setScope(x){scope=x}};
}
const item={kind:'examHistory',id:'exam-A',title:'A private record'};
test('exam history delete uses cloud recycle path, no direct local delete or permanent native confirm',()=>{
 const h=fixture();let after;h.setMove((rows,a)=>{h.calls.push(rows);after=a;return true;});h.c.finalExamHistoryDeleteOne('exam-A');assert.equal(h.confirm(),0);assert.equal(h.state.finalExam.examHistory.length,2);assert.equal(h.calls.length,1);assert.equal(h.calls[0][0].kind,'examHistory');assert.equal(h.calls[0][0].id,'exam-A');
 h.state.finalExam.examHistory.shift();h.state.finalExam.mock=null;after();assert.equal(h.c.ui.finalHistoryViewId,null);assert.equal(h.c.ui.finalExamMode,'');assert.deepEqual(Object.keys(h.c.ui.finalExamHistorySelected),[]);
});
test('bulk uses one recycle entry per explicit history ID',()=>{
 const h=fixture();h.c.ui.finalExamHistorySelected['exam-B']=true;h.setMove(rows=>{h.calls.push(rows);return true;});h.c.finalExamHistoryDeleteSelected();assert.deepEqual(Array.from(h.calls[0],x=>x.id),['exam-A','exam-B']);assert.equal(h.confirm(),0);assert.equal(h.state.finalExam.examHistory.length,2);
});
test('ongoing matching exam is retained, cloud deletion blocked with guidance',()=>{
 const h=fixture();h.state.finalExam.mock.status='active';h.setMove(()=>{throw Error('must not call')});h.c.finalExamHistoryDeleteOne('exam-A');assert.match(h.toasts[0],/尚未完成/);assert.equal(h.state.finalExam.examHistory.length,2);assert.equal(h.state.finalExam.mock.status,'active');
});
test('manual sync off with matching cloud snapshot removes archive and submitted mirror together',async()=>{
 const h=fixture(),reviewed=structuredClone(h.state);
 assert.equal(await h.c.notebookTrashRemoveMatchedCopies([item],reviewed,()=>true),true);
 assert.equal(h.state.finalExam.mock,null);assert.equal(h.state.finalExam.examHistory.length,1);assert.equal(h.state.finalExam.papers.length,1);assert.equal(h.c.notebookTrashAbsentProven(h.state,[item]),true);
});
test('changed mirror or pending current exam prevents local-copy cleanup',async()=>{
 for(const active of [false,true]){const h=fixture(),reviewed=structuredClone(h.state);if(active){h.state.finalExam.mock.status='active';reviewed.finalExam.mock.status='active';}else h.state.finalExam.mock.result.total=99;assert.equal(await h.c.notebookTrashRemoveMatchedCopies([item],reviewed,()=>true),false);assert.equal(h.state.finalExam.examHistory.length,2);assert.ok(h.state.finalExam.mock);}
});
test('a newer submitted mirror is not discarded when the archive is older',async()=>{
 const h=fixture();h.state.finalExam.mock.result.total=100;const reviewed=structuredClone(h.state);assert.equal(await h.c.notebookTrashRemoveMatchedCopies([item],reviewed,()=>true),false);assert.equal(h.state.finalExam.examHistory.length,2);assert.equal(h.state.finalExam.mock.result.total,100);
});
test('mock-only stale duplicate, malformed history and changed account cannot prove absence',async()=>{
 const h=fixture();h.state.finalExam.examHistory.shift();assert.equal(h.c.notebookTrashAbsentProven(h.state,[item]),false);h.state.finalExam.mock=null;assert.equal(h.c.notebookTrashAbsentProven(h.state,[item]),true);h.state.finalExam.examHistory={};assert.equal(h.c.notebookTrashAbsentProven(h.state,[item]),false);
 const x=fixture();assert.equal(await x.c.notebookTrashRemoveMatchedCopies([item],structuredClone(x.state),()=>false),false);assert.equal(x.state.finalExam.examHistory.length,2);
});
test('cloud recycle receipt for exam accepted with seven-day validity, no local time expiry',()=>{
 const h=fixture(),now=Date.UTC(2026,11,23),receipt={rev:2,serverNow:now,items:[{id:'12345678-1234-1234-1234-123456789abc',kind:'examHistory',title:'模拟考记录',deletedAt:now,expiresAt:now+7*86400000}]};assert.equal(h.c.notebookTrashReadItems(receipt).items[0].kind,'examHistory');receipt.items[0].expiresAt++;assert.throws(()=>h.c.notebookTrashReadItems(receipt),/invalid_trash_item/);
});

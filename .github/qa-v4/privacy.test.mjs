import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {createRequire} from 'node:module';const {parseHTML}=createRequire(path.join(process.env.FORMAL_NODE_ROOT,'package.json'))('linkedom');
const read=p=>fs.readFileSync(path.join(process.env.FORMAL_PRODUCT_STAGE,p),'utf8');const compiled=process.env.COMPILED==='1';
const html=compiled?read('formal-output/index.html'):null;
const trash=html?html.slice(html.indexOf('var NOTEBOOK_TRASH_LABEL='),html.indexOf('/* ---- 05-share.js ---- */')):read('static-stage/formal-review/src/js/05-notebook-cloud-trash.js');
const pilot=html||read('static-stage/formal-review/src/js/05-notebook-cloud-pilot.js');
const from=pilot.indexOf('function notebookInvalidateDraftForWorkspaceChange(){'),to=pilot.indexOf('function notebookPauseForWorkspaceChange(){',from);
const tick=()=>new Promise(r=>setImmediate(r));
function deferred(){let resolve,reject;let promise=new Promise((r,j)=>{resolve=r;reject=j;});return {resolve,reject,promise};}
const now=Date.UTC(2026,11,23),uuid='12345678-1234-1234-1234-123456789abc';
function receipt(title){return {rev:3,serverNow:now,items:[{id:uuid,kind:'entry',subject:'gaodai',title,deletedAt:now-1000,expiresAt:now-1000+7*86400000}]};}
function fixture(){
 const {document,window}=parseHTML('<html><body><dialog id="confirm"><div id="confirmBody"></div><button id="confirmOk"></button></dialog></body></html>');
 let pending=[],calls=0,wid=0,scope='A',authed=true,stopped=0;
 function dialog(d){d.open=false;d.showModal=()=>{d.open=true;};d.close=()=>{d.open=false;d.dispatchEvent(new window.Event('close'));};return d;}
 dialog(document.querySelector('#confirm'));
 const a={isAuthenticatedNow:()=>authed,trashReady:()=>true,draftScope:()=>scope,trash:{list:()=>{const d=deferred();pending.push(d);return d.promise;},mutate:async()=>{calls++;return {ok:true,rev:4};}}};
 const q={window,document,navigator:{onLine:true},performance:{now:()=>100},Intl,crypto,STORAGE_KEY:'A',notebookImportWorkspaceEpoch:0,state:{},notebookCloudPilotAvailable:()=>a,notebookAutoHasWorkspaceConsent:()=>false,notebookAutoEngine:null,subjectOf:()=>({name:'高代'}),toast(){},setInterval:()=>++wid,clearInterval:()=>{stopped++;},
 notebookPilotDialog(kind,title,html){const d=dialog(document.createElement('dialog'));d.dataset.notebookPilot=kind;d.innerHTML=html;d.showModal();document.body.append(d);return d;},
 confirmDialog(title,txt,fn){const d=document.querySelector('#confirm'),b=document.querySelector('#confirmOk');document.querySelector('#confirmBody').textContent=txt;d.showModal();b.onclick=fn;}
 };
 vm.createContext(q);vm.runInContext(trash,q);vm.runInContext(pilot.slice(from,to),q);
 q.notebookTrashOpen();const d=document.querySelector('[data-notebook-pilot=trash]');
 return{q,a,d,pending,document,window,calls:()=>calls,stopped:()=>stopped,resolve:async(title='A的隐私题目')=>{pending.at(-1).resolve(receipt(title));await tick();},switchB(){q.notebookInvalidateDraftForWorkspaceChange();scope='B';q.STORAGE_KEY='B';},logout(){authed=false;},offline(){q.navigator.onLine=false;window.dispatchEvent(new window.Event('offline'));},online(){q.navigator.onLine=true;window.dispatchEvent(new window.Event('online'));}};
}
test('account retirement synchronously hides old recycle bin and clears title before remount',async()=>{const h=fixture();await h.resolve();assert.match(h.d.textContent,/A的隐私题目/);h.switchB();assert.equal(h.d.open,false);assert.doesNotMatch(h.d.textContent,/A的隐私题目/);assert.ok(h.stopped()>0);});
test('stale response cannot keep account modal open or introduce late contents',async()=>{const h=fixture();h.switchB();await h.resolve('迟到的隐私题目');assert.equal(h.d.open,false);assert.doesNotMatch(h.d.textContent,/迟到的隐私题目/);});
test('permanent delete confirmation scrubbed at workspace retirement; callback cannot mutate B',async()=>{const h=fixture();await h.resolve();h.d.querySelector('.btn-danger').onclick();const d=h.document.querySelector('#confirm');assert.equal(d.open,true);assert.match(d.textContent,/A的隐私题目/);const click=h.document.querySelector('#confirmOk').onclick;h.switchB();assert.equal(d.open,false);assert.doesNotMatch(d.textContent,/A的隐私题目/);click();await tick();assert.equal(h.calls(),0);});
test('offline disables existing actions immediately, reconnect still requires fresh list',async()=>{const h=fixture();await h.resolve();const button=h.d.querySelector('.btn-danger');assert.equal(button.disabled,false);h.offline();assert.equal(button.disabled,true);h.online();assert.equal(button.disabled,true);h.d.querySelector('[data-trash-refresh]').onclick();await h.resolve();assert.equal(h.d.querySelector('.btn-danger').disabled,false);});

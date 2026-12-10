import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const {parseHTML}=await import(process.env.LINKEDOM_MODULE?pathToFileURL(process.env.LINKEDOM_MODULE):'linkedom');
const script=await readFile(new URL('../../src/js/05-notebook-cloud-pilot.js',import.meta.url),'utf8');
function setup({entries={},authenticated=false,remote=0}={}){
  const {document}=parseHTML('<html><body></body></html>');
  const markers=new Map(),transfers=[],reads=[],intents=[];
  let logged=authenticated;
  const a={
    enabled:true,onboardingEnabled:true,frontendOrigin:'https://fixture.invalid',rollout:'test-release',
    hasSession:async()=>logged,beginAuth:async input=>{intents.push(input);logged=true;return {authenticated:true};},
    previewTarget:async()=>{reads.push('preview');return {rev:remote,hasCloudState:!!remote,accountLabel:'合成账号'};},
    commitImport:async p=>{transfers.push(p);return {rev:1,writeId:p.writeId};},
    getState:async()=>({rev:0,state:null}),saveState:async()=>{throw Error('forbidden')},
  };
  const source={
    window:{__NOTEBOOK_CLOUD_MIGRATION__:a},PAGES:true,location:{origin:a.frontendOrigin},
    document, safeStorage:{get:k=>markers.get(k),set:(k,v)=>markers.set(k,v)},
    state:{entries,prefs:{theme:'light',apiKey:'key-never-save'},ai:{key:'never-submit'}},
    crypto,TextEncoder,toast(){}};
  const create=document.createElement.bind(document);
  document.createElement=function(name){
    const e=create(name);
    if(name==='dialog'){
      e.showModal=function(){e.setAttribute('open','');};
      e.close=function(){e.removeAttribute('open');e.dispatchEvent(new document.defaultView.Event('close'));};
    }
    return e;
  };
  runInNewContext(script,source);
  return {source,document,markers,transfers,reads,intents};
}
test('fresh browser offers choices but guest and repeat never invoke auth or storage writes',async()=>{
  const {source,document,markers,intents,transfers,reads}=setup();
  await source.bootNotebookCloudPilot();
  const popup=document.querySelector('[data-notebook-pilot="onboarding"]');
  assert.ok(popup);
  assert.equal(popup.querySelectorAll('[data-mode]').length,4);
  assert.doesNotMatch(popup.textContent,/不会自动上传旧资料/);
  await popup.querySelector('[data-mode=guest]').onclick();
  await source.bootNotebookCloudPilot();
  assert.equal(document.querySelector('[data-notebook-pilot]'),null);
  assert.equal(markers.size,1);
  assert.equal(intents.length+transfers.length+reads.length,0);
  markers.clear();
  await source.bootNotebookCloudPilot();
  assert.ok(document.querySelector('[data-notebook-pilot=onboarding]'));
});
test('known-authenticated profile skips onboarding and cannot silently upload old data',async()=>{
  const {source,transfers,reads,document}=setup({authenticated:true,entries:{gaodai:[{id:'old-fixture'}]}});
  await source.bootNotebookCloudPilot();
  assert.equal(document.querySelector('[data-notebook-pilot]'),null);
  assert.equal(transfers.length+reads.length,0);
});
test('legacy sign-in only previews; explicit confirmation serializes approved learning fields, not keys',async()=>{
  const old={id:'old-a',summary:'公式 $x^2$',attachments:[{id:'a1',data:'data:image/png;base64,AQID'}],access_token:'nested-never-save'};
  const {source,document,transfers,reads,intents}=setup({entries:{gaodai:[old]}});
  await source.bootNotebookCloudPilot();
  const popup=document.querySelector('[data-notebook-pilot=onboarding]');
  assert.match(popup.textContent,/不会自动上传旧资料/);
  await popup.querySelector('[data-mode=login]').onclick();
  const preview=document.querySelector('[data-notebook-pilot=import]');
  assert.ok(preview);
  assert.equal(document.querySelector('[data-notebook-pilot=onboarding]'),null);
  assert.equal(intents[0].intent,'legacy-import-preview');
  assert.equal(reads.length,1);
  assert.equal(transfers.length,0);
  await preview.querySelector('[data-submit]').onclick();
  assert.equal(transfers.length,1);
  assert.equal(transfers[0].state.entries.gaodai[0].attachments[0].data,old.attachments[0].data);
  assert.equal(JSON.stringify(transfers).includes('never-save'),false);
  assert.equal(old.access_token,'nested-never-save');
});
test('nonempty cloud shows a disabled confirm and keeps original local records',async()=>{
  const {source,document,transfers}=setup({authenticated:true,remote:2,entries:{gaodai:[{id:'old-a'}]}});
  await source.notebookCloudPilotImport();
  const preview=document.querySelector('[data-notebook-pilot=import]');
  assert.equal(preview.querySelector('[data-submit]').disabled,true);
  await preview.querySelector('[data-submit]').onclick();
  assert.equal(transfers.length,0);
});

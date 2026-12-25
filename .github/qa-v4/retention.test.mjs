import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const root=process.env.FORMAL_PRODUCT_STAGE, compiled=process.env.COMPILED==='1';
const ai=fs.readFileSync(compiled?root+'/formal-output/index.html':root+'/static-stage/formal-review/src/js/44-ai-config.js','utf8'),auto=compiled?ai:fs.readFileSync(root+'/static-stage/formal-review/src/js/47-auto-ai.js','utf8');
const cut=(s,a,b)=>s.slice(s.indexOf('function '+a+'('),s.indexOf('function '+b+'('));
function ctx(model, protocol='anthropic'){
 let current={model,protocol,baseUrl:'https://api.anthropic.com/v1',keyRevision:'test-key-revision'},receipt=null,dialog=null;
 const c=vm.createContext({URL,aiConfig:()=>current,aiConfigReady:()=>true,aiNeedsRelay:()=>false,aiKimiReleaseHint:()=>null,aiUsesResponses:()=>false,aiModelPresets:()=>[model],state:{activeSubject:'gaodai',prefs:{autoAi:true}},AUTO_AI_CONSENT_KEY:'test',autoAiConsentRevoked:false,autoAiBusy:false,safeStorage:{readPersisted:()=>receipt},aiProtocolLabel:()=>protocol,findEntry:()=>({}),entryNeedsAutoAi:()=>true,autoAiBackgroundAllowed:()=>true,confirmDialog:(title,text)=>{dialog={title,text}},toast:()=>{},render:()=>{},openSettings:()=>{}});
 const hostedStart=ai.indexOf('var AI_ALI_WORKSPACE_MODELS='),hostedEnd=ai.indexOf('function aiModelCanChat(');assert.ok(hostedStart>=0&&hostedEnd>hostedStart);vm.runInContext(ai.slice(hostedStart,hostedEnd),c);
 vm.runInContext(cut(ai,'aiProviderRetentionNotice','aiModelProtocolHint'),c);
 vm.runInContext(cut(ai,'aiModelProtocolHint','aiUpdateModelHint'),c);
 vm.runInContext(cut(auto,'autoAiConsentIdentity','setAutoAiConsent'),c);
 vm.runInContext(cut(auto,'autoAiRecipientText','entryBlockMd'),c);
 vm.runInContext(cut(auto,'autoAiNow','autoAiRetry'),c);
 return {c,setReceipt:v=>receipt=JSON.stringify(v),getDialog:()=>dialog,setModel:v=>current.model=v };
}
for(const model of ['claude-opus-5-6','claude-fable-5-2'])test(model+' retention notice and mandatory fresh auto-AI receipt',()=>{
 const {c,setReceipt,getDialog}=ctx(model);
 assert.match(c.aiProviderRetentionNotice('anthropic',model),/30天.*零数据保留/);
 assert.equal(c.aiModelProtocolHint('anthropic',model).status,'warn');
 const old=JSON.stringify(['anthropic','https://api.anthropic.com/v1',model,'test-key-revision']);
 setReceipt({approved:true,identity:old});assert.equal(c.autoAiEnabled(),false);
 c.toggleAutoAiConsent();assert.match(getDialog().text,/30天/);
 setReceipt({approved:true,identity:c.autoAiConsentIdentity()});assert.equal(c.autoAiEnabled(),true);
 c.autoAiNow('test');assert.match(getDialog().text,/30天/);
});
test('other models preserve old receipt identity and no erroneous specific warning',()=>{
 for(const model of ['claude-sonnet-5-6','claude-opus-5-5','claude-haiku-5-5']){
  const {c,setReceipt}=ctx(model);
  assert.equal(c.aiProviderRetentionNotice('anthropic',model),'');
  const old=JSON.stringify(['anthropic','https://api.anthropic.com/v1',model,'test-key-revision']);
  setReceipt({approved:true,identity:old});assert.equal(c.autoAiEnabled(),true);
 }
 const {c}=ctx('claude-fable-5-2','deepseek');assert.equal(c.aiProviderRetentionNotice('deepseek','claude-fable-5-2'),'');
});
test('model switch invalidates earlier receipt',()=>{
 const {c,setReceipt,setModel}=ctx('claude-opus-5-6');setReceipt({approved:true,identity:c.autoAiConsentIdentity()});assert.equal(c.autoAiEnabled(),true);setModel('claude-fable-5-2');assert.equal(c.autoAiEnabled(),false);
});

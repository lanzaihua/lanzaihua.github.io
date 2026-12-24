const fs=require('fs'),vm=require('vm'),test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const P=path.join(process.env.FORMAL_PRODUCT_STAGE,'static-stage/formal-review/src/js'),F=(root,name)=>fs.readFileSync(path.join(root,name),'utf8');
const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i);return s.slice(i,j)};
function run(root,{protocol='moonshot',endpoint='https://api.moonshot.ai/v1',model='kimi-k3.1-pro',key='new-local-synthetic-key',save=true}={}){
const calls=[],values={aiProtocol:protocol,aiBaseUrl:endpoint,aiModel:model,aiApiKey:key};
const cfg={protocol:'moonshot',baseUrl:'https://api.moonshot.cn/v1',model:'kimi-k3.1-pro',keyRevision:'local',apiKey:'old-local-synthetic-key'};
const c=vm.createContext({URL,qs:s=>({value:values[s.slice(1)]}),aiConfig:()=>cfg,toast:s=>calls.push(['toast',s]),setAutoAiConsent:v=>calls.push(['auto',v]),setAiRelayConsent:(_,v)=>calls.push(['relay',v]),aiSaveConfig:x=>{calls.push(['save',x]);return save?x:null},openSettings:()=>calls.push(['settings']),autoAiKick:()=>calls.push(['kick'])});
const a=F(root,'44-ai-config.js'),i=F(root,'90-init.js');
vm.runInContext(cut(a,'var AI_PROTOCOL_PRESETS =','// Exact documented shutdowns'),c);
vm.runInContext(cut(a,'var AI_RETIRED_MODELS =','function aiModelPresets('),c);
vm.runInContext(cut(a,'var AI_ADDITIONAL_ENDPOINTS=','var AI_RELAY_CONSENT_KEY='),c);
vm.runInContext("function aiProtocolLabel(p){return AI_PROTOCOL_PRESETS[p].label} ; function action(){switch('save-ai-config'){"+cut(i,"    case 'save-ai-config': {","    case 'save-user-name':")+"}}",c);
c.action();return {calls,c};
}
test('Kimi global exact endpoint only',()=>{

 let x=run(P);assert.equal(x.calls.find(x=>x[0]==='save')[1].baseUrl,'https://api.moonshot.ai/v1');
 assert.ok(x.calls.some(x=>x[0]==='toast'&&x[1].includes('已保存')));
 for(const addr of ['https://api.moonshot.ai/v1/chat/completions','https://api.moonshot.cn/v1']) assert.equal(x.c.aiAdditionalEndpointValid('moonshot',addr),true);
 for(const addr of ['http://api.moonshot.ai/v1','https://api.moonshot.ai.evil.invalid/v1','https://evil.invalid@api.moonshot.ai/v1','https://api.moonshot.ai:444/v1','https://api.moonshot.ai/v1?x=1','https://api.moonshot.ai/v1/%2e%2e','https://api.moonshot.ai/v1/other'])assert.equal(x.c.aiAdditionalEndpointValid('moonshot',addr),false,addr);
});
test('region change never reuses previously saved mainland key',()=>{
 let x=run(P,{key:''});assert.equal(x.calls.some(x=>x[0]==='save'),false);assert.ok(x.calls.some(x=>x[1]==='请填写当前厂商及接口对应的 API Key'));
 x=run(P,{key:'',endpoint:'https://api.moonshot.cn/v1'});assert.equal(x.calls.find(x=>x[0]==='save')[1].apiKey,'old-local-synthetic-key');
});
test('unavailable Kimi 3.2 Flash still blocked, no consent revoked',()=>{
 let x=run(P,{model:'kimi-k3.2-flash'});assert.deepEqual(x.calls,[['toast','此型号尚未开放通用 API，请重新选择']]);assert.equal(x.c.AI_MODEL_PRESETS.moonshot.includes('kimi-k3.2-flash'),false);
});
test('unsupported Hunyuan rejects before mutation',()=>{
 const opts={protocol:'hunyuan',endpoint:'https://tokenhub.tencentmaas.com/v1',model:'hy4-preview',save:false};

 let x=run(P,opts);assert.deepEqual(x.calls,[['toast','此混元型号未开放本站转发，请选择已支持的型号']]);
});
test('save rejection cannot say saved or start automatic AI',()=>{
 const x=run(P,{save:false});assert.ok(x.calls.some(x=>x[0]==='toast'&&x[1].includes('未保存')));assert.equal(x.calls.some(x=>x[0]==='kick'||x[0]==='settings'||(x[0]==='toast'&&x[1].startsWith('AI 服务已保存'))),false);
});
test('UI includes both exact Kimi endpoints and a no-auto-switch warning',()=>{const s=F(P,'40-editor.js');assert.match(s,/Kimi 国内站为 https:\/\/api\.moonshot\.cn\/v1，国际站为 https:\/\/api\.moonshot\.ai\/v1/);assert.match(s,/不自动切换/);});

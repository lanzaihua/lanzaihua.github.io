const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),test=require('node:test');
const s=fs.readFileSync(require('node:path').join(process.env.FORMAL_PRODUCT_STAGE,'static-stage/formal-review/src/js/44-ai-config.js'),'utf8');
const part=(t,a,b)=>t.slice(t.indexOf(a),t.indexOf(b,t.indexOf(a)+1));
function load(t){const ctx=vm.createContext({aiKimiReleaseHint:()=>null});vm.runInContext(part(t,'var AI_PROTOCOL_PRESETS =','// Exact documented shutdowns'),ctx);vm.runInContext(part(t,'var AI_ALI_WORKSPACE_MODELS=','function aiModelCanChat('),ctx);vm.runInContext(part(t,'function aiModelProtocolHint(','function aiModelProtocolHint(') || '',ctx);const a=t.indexOf('function aiModelProtocolHint('),b=t.indexOf('\n}',a)+2;vm.runInContext(t.slice(a,b),ctx);return ctx;}
const m='doubao-seed-2-0-pro-260215';
if(process.argv[2]==='child'){const n=load(s);console.log(JSON.stringify({new:n.aiModelProtocolHint('doubao',m),label:n.AI_MODEL_LABELS[m]}));}
else {
for(const [tz,date] of [['Asia/Shanghai','2027-01-22 14:00'],['America/Los_Angeles','2027-01-21 22:00'],['Asia/Tokyo','2027-01-22 15:00']])test('current Ark provider EOS in '+tz,()=>{let r=JSON.parse(execFileSync(process.execPath,[__filename,'child'],{env:{...process.env,TZ:tz}}).toString());assert.equal(r.new.status,'warn');assert.ok(r.new.text.includes(date));assert.match(r.new.text,/停止新增接入点/);assert.match(r.new.text,/doubao-seed-2-1-lite-260915/);assert.match(r.new.text,/不会自动切换/);assert.match(r.label,/存量服务/);});
}

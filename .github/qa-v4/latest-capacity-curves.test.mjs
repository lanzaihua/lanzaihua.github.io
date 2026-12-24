import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {createHash} from 'node:crypto';import {createRequire} from 'node:module';
const path=(await import('node:path')).default;
const source=fs.readFileSync(path.join(process.env.FORMAL_PRODUCT_STAGE,'static-stage/formal-review/src/js/07-figure.js'),'utf8');
const req=createRequire(path.join(process.env.FORMAL_NODE_ROOT,'package.json'));const {parseHTML}=req('linkedom');
const {window,document}=parseHTML('<html><body></body></html>');
window.confirm=()=>true;
const q=vm.createContext({window,document,console,state:{prefs:{figureTutorialSeen:true}},noteMediaScope:()=> 'local:test',toast:()=>{}});vm.runInContext(source,q);

const p=q.figureCourseExamples('xijing'),t=p.find(x=>x.id==='capacity-total-variable-cost'),m=p.find(x=>x.id==='capacity-marginal-cost');
const f=o=>q.figureCompile(o.expr,'x');const close=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-8);
test('two capacity presets are unique and present',()=>{assert.ok(t&&m);assert.equal(p.filter(x=>x.id.startsWith('capacity-')).length,2);});
test('inverse production and finite total cost exact endpoint',()=>{
 const c=f(t.spec.objects[0]);close(c(0),0);close(c(3),4);close(c(4),8);assert.ok(Number.isNaN(c(4.01)));assert.deepEqual(Array.from(t.spec.objects[0].domain),[0,4]);assert.equal(t.spec.objects[0].endpoints[1],'closed');
});
test('one-sided marginal cost is divergent, never finite at or past capacity',()=>{
 const c=f(m.spec.objects[0]);close(c(0),1);close(c(3),2);close(c(15/4),4);assert.ok(c(3.999)>60);assert.ok(!Number.isFinite(c(4)));assert.ok(Number.isNaN(c(4.01)));assert.equal(m.spec.objects[0].endpoints[1],'open');
 for(const x of [0.01,.5,2,3,3.75]){const l=2-Math.sqrt(4-x);close(c(x),4/(4-2*l));const h=1e-5;close(c(x),(f(t.spec.objects[0])(x+h)-f(t.spec.objects[0])(x-h))/(2*h));}
});
for(const [width,height] of [[390,300],[720,480]])test('finite SVG and no plotted MC points at/beyond capacity '+width,()=>{
 const pr=q.figureProject(m.spec,width,height);const c=f(m.spec.objects[0]);const runs=q.figureSampleRuns(pr,0,4,x=>[x,c(x)],width,height);assert.ok(runs.length>0);assert.ok(runs.flat().every(r=>r[2]<4&&Number.isFinite(r[0])&&Number.isFinite(r[1])));
 const tc=f(t.spec.objects[0]),tr=q.figureSampleRuns(q.figureProject(t.spec,width,height),0,4,x=>[x,tc(x)],width,height);assert.equal(tr.at(-1).at(-1)[2],4);
 for(const x of [t,m]){const svg=q.figureSvg(x.spec,{width,height});assert.match(svg,/<path/);assert.doesNotMatch(svg,/NaN|Infinity|<script|<foreignObject/);assert.match(svg,/Q（件）/);}
});
test('editable examples use the correct separate axis units after load and undo',()=>{
 q.figureOpenEditor(null,{subject:'xijing'});let el=document.getElementById('figurePreset');Object.defineProperty(el,'value',{configurable:true,value:t.id});q.figureLoadPreset();assert.equal(q.figureEditorSpec().yLabel,'总变动成本（元）');el=document.getElementById('figurePreset');Object.defineProperty(el,'value',{configurable:true,value:m.id});q.figureLoadPreset();assert.equal(q.figureEditorSpec().yLabel,'边际成本（元/件）');q.figureUndo();assert.equal(q.figureEditorSpec().yLabel,'总变动成本（元）');
});

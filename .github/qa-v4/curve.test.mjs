import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
const read=p=>fs.readFileSync(path.join(process.env.FORMAL_PRODUCT_STAGE,p),'utf8');
const h=read('formal-output/index.html'),base=read('static-stage/formal-review/src/js/07-figure.js'),x=h.indexOf('/* ---- 07-figure.js ---- */'),y=h.indexOf('/* ---- 10-markdown.js ---- */');assert.ok(x>=0&&y>x);
for(const [name,src] of [['source',base],['compiled',h.slice(x,y)]]){
 const q=vm.createContext({window:{},document:{},console});vm.runInContext(src,q);
 const view={xmin:0,xmax:1,ymin:-1.5,ymax:1.5},width=400,height=300,run=f=>q.figureSampleRuns(q.figureProject({view,scaleMode:'fit'},width,height),0,1,t=>[t,f(t)],width,height);
 test(name+' high frequency curve is not falsely horizontal',()=>{const r=run(t=>Math.sin(400*Math.PI*t)),ys=r.flat().map(p=>p[1]);assert.ok(Math.max(...ys)-Math.min(...ys)>150);assert.equal(r[0][0][2],0);assert.equal(r.at(-1).at(-1)[2],1);assert.equal(r.length,1);});
 test(name+' high frequency insufficient sampling warning and no false bridge over pole',()=>{const r=run(x=>1/(x-.503));assert.ok(r.every(z=>!(z[0][2]<.503&&z.at(-1)[2]>.503)));let s=q.figureSvg({view,scaleMode:'fit',objects:[{kind:'function',expr:'sin(1600*pi*x)',domain:[0,1]}]},{width,height});assert.match(s,/部分曲线采样不足，请放大查看/);});
function close(a,b){assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-9,'expected '+b+' got '+a)}
test(name+' odd-denominator powers have their mathematically real negative branches',()=>{for(const [exp,v] of [['x^(1/3)',-2],['x^(2/3)',4],['x^(-1/3)',-.5],['x^(4/6)',4],['x^(-2/-6)',-2],['x^(1/(2+1))',-2]])close(q.figureEval(exp,-8),v);});
test(name+' even denominator and unknown noninteger remain undefined for negative bases',()=>{for(const exp of ['x^(1/2)','x^(2/4)','x^0.3333333333','x^(pi/3)','x^(1/0)'])assert.ok(Number.isNaN(q.figureEval(exp,-8)),exp);});
test(name+' ordinary implicit multiplication, signs and right associative powers remain correct',()=>{for(const [exp,x,v] of [['-x^2',3,-9],['(-x)^2',3,9],['2x^2',3,18],['2^3^2',0,512],['x^-2',2,.25],['x^(1/(2^2+1))',-32,-2],['x^(-2/3)',-8,.25]])close(q.figureEval(exp,x),v);});
test(name+' cube root graph covers both branches without a fictional discontinuity',()=>{let view={xmin:-8,xmax:8,ymin:-3,ymax:3},pr=q.figureProject({view,scaleMode:'fit'},600,400);let f=q.figureCompile('x^(1/3)','x');let r=q.figureSampleRuns(pr,-8,8,t=>[t,f(t)],600,400);assert.equal(r.length,1);assert.equal(r[0][0][2],-8);assert.equal(r.at(-1).at(-1)[2],8);assert.ok(r[0].some(x=>x[2]<0));assert.ok(r[0].some(x=>x[2]>0));let svg=q.figureSvg({view,objects:[{kind:'function',expr:'x^(1/3)',domain:[-8,8]}]},{width:600,height:400});assert.match(svg,/<path/);assert.doesNotMatch(svg,/NaN|Infinity/);});
test(name+' negative reciprocal root has a pole and is never bridged',()=>{const view={xmin:-8,xmax:8,ymin:-6,ymax:6},pr=q.figureProject({view,scaleMode:'fit'},600,400),f=q.figureCompile('x^(-1/3)','x'),runs=q.figureSampleRuns(pr,-8,8,t=>[t,f(t)],600,400);assert.ok(runs.length>=2);assert.ok(runs.some(z=>z[0][2]<0));assert.ok(runs.some(z=>z.at(-1)[2]>0));assert.ok(runs.every(z=>!(z[0][2]<0&&z.at(-1)[2]>0)));});
test(name+' rational powers in implicit and parametric expressions use the same real arithmetic',()=>{close(q.figureCompileImplicit('x^(2/3)+y^(2/3)=5',{})([-8,-1]),0);close(q.figureCompile('t^(1/3)','t')(-27),-3);});
test(name+' all current course and bank figures remain finite',()=>{let n=0;for(const sub of ['gaodai','shufen','jieji','xijing'])for(const e of q.figureCourseExamples(sub)){assert.doesNotMatch(q.figureSvg(e.spec,{width:720,height:480}),/NaN|Infinity|<script|<foreignObject/);n++;}const bank=JSON.parse(fs.readFileSync(path.join(process.env.FORMAL_PRODUCT_STAGE,'static-stage/formal-review/src/data/bank-figures.json'),'utf8'));for(const [id,e] of Object.entries(bank)){if(id.startsWith('_'))continue;for(const k of ['question','solution'])if(e[k]){assert.doesNotMatch(q.figureSvg(e[k],{width:720,height:480}),/NaN|Infinity|<script|<foreignObject/);n++;}}assert.ok(n>=337);console.log('actual figures',n);});

}


import {createRequire} from 'node:module';
const requireRepo=createRequire(path.join(process.env.FORMAL_NODE_ROOT,'package.json'));
const {parseHTML}=requireRepo('linkedom');
function make(src){
  const {window,document}=parseHTML('<html><body></body></html>');
  window.confirm=()=>true;
  const q=vm.createContext({window,document,console,noteMediaScope:()=> 'local:test',state:{prefs:{figureTutorialSeen:true}},toast:()=>{}});
  vm.runInContext(src,q);
  q.figureOpenEditor(null,{subject:'xijing'});
  const el=id=>document.getElementById(id);
  const labels=()=>Array.from(document.querySelectorAll('#figureObjects .figure-object em')).map(e=>e.textContent);
  const spec=()=>JSON.parse(JSON.stringify(q.figureEditorSpec()));
  function choose(id){assert.ok(Array.from(el('figurePreset').querySelectorAll('option')).some(o=>o.value===id));Object.defineProperty(el('figurePreset'),'value',{configurable:true,value:id});q.figureLoadPreset();}
  return {q,el,labels,spec,choose};
}

for(const [name,src] of [['source',base],['compiled',h.slice(x,y)]]){
test(name+' undo and redo restore exact plotted axes, step, scale and object list',()=>{
 const {q,el,labels,spec,choose}=make(src);
 choose('costs-seven');assert.deepEqual(labels(),['TFC','TVC','STC']);assert.equal(el('figureAxisY').value,'成本（元）');
 choose('costs-seven-unit');assert.deepEqual(labels(),['AFC','AVC','SAC','SMC','M','H','E']);assert.equal(el('figureAxisY').value,'单位成本（元/件）');
 const totalFirst=JSON.stringify(spec());q.figureUndo();
 assert.deepEqual(labels(),['TFC','TVC','STC']);assert.equal(spec().yLabel,'成本（元）');
 assert.equal(el('figureAxisX').value,'Q');assert.equal(el('figureAxisY').value,'成本（元）');assert.equal(String(el('figureStepX').value),'1');
 q.figureRedo();assert.equal(JSON.stringify(spec()),totalFirst);assert.equal(el('figureAxisY').value,'单位成本（元/件）');
 q.figureUndo();q.figureUndo();assert.equal(el('figureAxisY').value,spec().yLabel);assert.equal(String(el('figureStepX').value),String(spec().stepX||''));
});
test(name+' undo cancels an unfinished polygon before changing historical content and redo restores exact controls',()=>{
 const {q,el,spec,choose}=make(src);
 choose('costs-seven');q.figureEditor.tool='polygon';q.figureEditor.pending=[{x:1,y:2},{x:3,y:4}];q.figureEditor.polygonHint='旧的提示';q.figureUndo();
 assert.equal(q.figureEditor.pending.length,0);assert.equal(q.figureEditor.polygonHint,'');
 assert.equal(el('figureAxisY').value,spec().yLabel);q.figureRedo();assert.equal(el('figureAxisY').value,spec().yLabel);
});
test(name+' late pointer cancellation cannot restore the discarded canvas after undo',()=>{
 const {q,el,spec,choose}=make(src);choose('costs-seven');const keep=JSON.stringify(spec());choose('costs-seven-unit');
 q.figureEditor.pointers.set(11,{clientX:100,clientY:100,pointerType:'touch'});
 q.figureEditor.pointerStart={id:11,touch:true,spec:spec(),selected:null};q.figureEditor.drag={id:'stale',dx:0,dy:0};
 q.figureUndo();assert.equal(JSON.stringify(spec()),keep);assert.equal(q.figureEditor.pointers.size,0);assert.equal(q.figureEditor.drag,null);
 q.figurePointerUp({pointerId:11,type:'pointercancel'});assert.equal(JSON.stringify(spec()),keep);
 assert.equal(el('figureAxisY').value,'成本（元）');
});

 test(name+' seven cost curves share Q and exact stationary points without mixed units',()=>{
  const q=vm.createContext({window:{},document:{},console});vm.runInContext(src,q);
  const all=q.figureCourseExamples('xijing'),total=all.find(e=>e.id==='costs-seven').spec,unit=all.find(e=>e.id==='costs-seven-unit').spec;
  assert.equal(total.yLabel,'成本（元）');assert.equal(unit.yLabel,'单位成本（元/件）');assert.deepEqual([total.view.xmin,total.view.xmax],[unit.view.xmin,unit.view.xmax]);
  const curves=Object.fromEntries([...total.objects,...unit.objects].filter(e=>e.kind==='function').map(e=>[e.label,e]));
  assert.equal(Object.keys(curves).length,7);
  const f=(k,x)=>q.figureEval(curves[k].expr,x),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7);
  for(let x=.25;x<=6;x+=.25){near(f('STC',x),f('TFC',x)+f('TVC',x));near(f('SAC',x),f('AVC',x)+f('AFC',x));near(f('AFC',x),f('TFC',x)/x);}
  for(const [k,x,y] of [['SMC',2,3],['AVC',3,6],['SAC',4,15]]){near(f(k,x),y);assert.ok(f(k,x-.1)>y&&f(k,x+.1)>y);}
  for(const k of ['AFC','AVC','SAC'])assert.equal(curves[k].endpoints[0],'open');
  near(f('SMC',3),f('AVC',3));near(f('SMC',4),f('SAC',4));
 });
}

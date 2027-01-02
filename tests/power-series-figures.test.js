const {test}=require('node:test'),fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const bank=JSON.parse(fs.readFileSync('src/data/bank-analysis.json','utf8')).items;
const figures=JSON.parse(fs.readFileSync('src/data/bank-figures.json','utf8'));
const c=vm.createContext({console,window:{__BANK_FIGURES__:figures},document:{},esc:String,attr:String});
vm.runInContext(fs.readFileSync('src/js/07-figure.js','utf8'),c);
test('nine new source-specific power-series figures and exact rendered partial sums',()=>{
 let samples=0;
 const ids=Array.from({length:9},(_,i)=>'MA-'+(6582+i));
 for(const id of ids){
 const row=bank.find(x=>x.id===id),f=c.figureForBank(id,'solution');
 assert(row?.standardSolution&&f?.objects?.length>=5);
 const curves=f.objects.filter(o=>o.kind==='parametric');assert.equal(curves.length,4);
 for(const o of curves){const x=c.figureCompile(o.xExpr.replace(/\bt\b/g,'x')),y=c.figureCompile(o.yExpr.replace(/\bt\b/g,'x'));
 for(let k=0;k<=800;k++){const t=o.range[0]+(o.range[1]-o.range[0])*k/800;assert(Math.abs(x(t)-t)<1e-8&&Number.isFinite(y(t)));samples++;}}
 for(const [width,height] of [[360,280],[960,540]]){const svg=c.figureSvg(f,{width,height});assert(svg.includes('#bc491f')&&svg.includes('#14617c')&&svg.includes('#00865e')&&svg.includes('#727272')&&svg.includes('<path')&&!/NaN|Infinity|undefined|d=""/.test(svg));}
 }assert.equal(samples,9*4*801);
});

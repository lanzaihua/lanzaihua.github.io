'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.resolve(__dirname,'..');const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const {Blob,TextEncoder,Uint8Array,DataView}=globalThis;
const ctx={console,Date,Math,JSON,Blob,TextEncoder,Uint8Array,DataView,Array,Object,String,Number,RegExp,Set,Map,
 window:{innerWidth:1200,print(){}},document:{addEventListener(){},querySelector(){return null},createElement(){return{style:{},setAttribute(){},remove(){},click(){}}},body:{appendChild(){}}},
 state:{activeSubject:'gaodai'},SUBJECTS:[{id:'gaodai',name:'高等代数'}],SUBJ_BY_ID:{gaodai:{id:'gaodai',name:'高等代数'}},
 toast(){},qs(){return null},esc(s){return String(s)},attr(s){return String(s)},renderMarkdown(s){return s},markDirty(){},nowIso(){return''},normalizeStars(x){return x||3},entryTitle(){return''},findEntry(){return null},bankOf(){return[]},aiConfigReady(){return false},setTimeout(){},clearTimeout(){},location:{hash:''},URL:{createObjectURL(){return''},revokeObjectURL(){}}};
vm.createContext(ctx);vm.runInContext(read('src/js/58-final.js'),ctx);
const files=['bank-algebra','bank-analysis','bank-geometry','bank-western'];
const bad=[];let checked=0;
function check(id,field,text){
 if(!text) return;
 const out=ctx.finalDocxLatexToText(String(text));
 checked++;
 const issues=[];
 if(out.indexOf('\\')>=0) issues.push('backslash');
 if(out.indexOf('$')>=0) issues.push('dollar');
 if(/\^\{|_\{/.test(out)) issues.push('scripts');
 if(/\uFFFD/.test(out)) issues.push('replacement');
 if(/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(out)) issues.push('control');
 if(/(?<![A-Za-z])(?:mathscr|mathcal|mathbb|mathbf|mathrm|mathfrak|mathsf|mathtt|mathnormal|Bbb|boldsymbol|overline|underline|widehat|widetilde|overrightarrow|frac|dfrac|tfrac|sqrt|begin|end|quad|qquad|textstyle|displaystyle|limits|tag|pmod|bmod|xrightarrow|Longleftarrow|Longrightarrow|binom|dbinom|vert|frown|underbrace|substack)(?![A-Za-z])/i.test(out)) issues.push('latex-command');
 if(issues.length) bad.push({id,field,issues,out:out.slice(0,160)});
}
for(const f of files){const d=JSON.parse(read('src/data/'+f+'.json')).items;for(const it of d){for(const k of ['question','answer','standardSolution','detailedAnalysis']) check(it.id,k,it[k]);for(const k of ['points','pitfalls']) for(const v of (it[k]||[])) check(it.id,k,v);for(const o of (it.options||[])) check(it.id,'option',typeof o==='string'?o:o.text);}}
const report={checked,failures:bad.length,byField:{},first:bad.slice(0,20)};
for(const x of bad){for(const i of x.issues) report.byField[i]=(report.byField[i]||0)+1;}
console.log(JSON.stringify(report,null,2));
if(bad.length) process.exitCode=1;

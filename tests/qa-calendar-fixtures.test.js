'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const {futureExamDate}=require('../tools/qa-calendar-fixtures');
test('fixture uses relative local calendar dates across New Year and DST',()=>{
 for(const zone of ['Asia/Shanghai','America/Los_Angeles','Pacific/Kiritimati']){
  const script="const {futureExamDate}=require('./tools/qa-calendar-fixtures'); console.log(futureExamDate(new Date(2026,11,31,23,59),21)); console.log(futureExamDate(new Date(2027,2,13,23,59),2));";
  const child=spawnSync(process.execPath,['-e',script],{cwd:path.join(__dirname,'..'),env:{...process.env,TZ:zone},encoding:'utf8'});
  assert.equal(child.status,0,child.stderr);assert.equal(child.stdout.trim(),'2027-01-21\n2027-03-15');
 }
});
test('invalid date or offset rejected',()=>{
 for(const [d,n] of [[new Date(NaN),21],[new Date(),1],[new Date(),91],[new Date(),2.5]])assert.throws(()=>futureExamDate(d,n));
});
test('all nine affected browser fixtures use the shared helper; historical record dates stay untouched',()=>{
 for(const name of ['acceptance-shortlink-online','qa-ai-dedupe','qa-ai-entry','qa-figure','qa-resume','qa-search','qa-share','qa-shortlink','qa-ui-polish']){
  const src=fs.readFileSync(path.join(__dirname,'../tools',name+'.js'),'utf8');
  assert(src.includes("require('./qa-calendar-fixtures')"));assert.match(src,/date:\s*futureExamDate\(\)/);assert(!src.includes("'2026-12-20'"));
 }
});
test('real review planner distinguishes expired exam from future fixture',()=>{
 const vm=require('node:vm');const src=fs.readFileSync(path.join(__dirname,'../src/js/58-final.js'),'utf8');
 const dayFns=src.slice(src.indexOf('function finalStartOfDay'),src.indexOf('function finalBlockMd'));
 const planner=src.slice(src.indexOf('function finalPlanData'),src.indexOf('function finalPlanExampleHtml'));
 const now=new Date(2027,0,1,12),fe={date:'2026-12-20',duration:120,done:{}};
 const c=vm.createContext({Date,pad:(n,w)=>String(n).padStart(w,'0'),finalData:()=>fe,finalSortedMaterials:()=>[],finalPlanModules:()=>[],finalSubject:()=> 'gaodai',finalPlanChapters:()=>[],finalSelectedSections:()=>[],ui:{},finalAiPlanFor:()=>null,finalPlanLabel:()=>''});
 vm.runInContext(dayFns+'\n'+planner,c);
 assert.equal(c.finalPlanData(now).past,true);
 fe.date=futureExamDate(now,21);
 try { const actual=c.finalPlanData(now);assert.equal(actual.past,false);assert.equal(actual.total,21); } catch(e) {throw e;}
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const dir=process.env.SOURCE_ROOT||'.';
const read=f=>fs.readFileSync(process.env.COMPILED_HTML||path.join(dir,'src/js',f+'.js'),'utf8');
function block(s,start,end){let a=s.indexOf('function '+start+'('),b=s.indexOf('function '+end+'(',a+1);assert.ok(a>=0&&b>a);return s.slice(a,b);}
function context(now,entries){
 class Clock extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now}}
 const c=vm.createContext({Date:Clock, SUBJECTS:[{id:'gaodai'}],entriesOf:()=>entries,pad:(v,n)=>String(v).padStart(n,'0'),reviewPlanKeys:()=>[],reviewDayAvailableAt:()=>null});
 const core=read('00-core');
 if(core.includes('function notebookLearningDate('))vm.runInContext(block(core,'notebookLearningDate','formatDate'),c);
 vm.runInContext(block(read('15-shell'),'homeStudyRhythm','notebookAccountModeAvailable'),c);
 vm.runInContext(block(read('16-stats'),'statsAllEntries','statsSubjectRows'),c);
 vm.runInContext(block(read('16-stats'),'reviewQueueStats','reviewForecastStats'),c);
 return c;
}
const d=(m,i)=>new Date(2026,m-1,i,12).getTime();
test('date-only update and review stays on written local calendar date; timestamps remain instants',()=>{
 const c=context(d(3,10),[{date:'2026-03-09',reviewAt:{a:'2026-03-10',b:'2026-03-09T02:00:00Z'}}]);
 const series=c.statsActivitySeries(7),by=Object.fromEntries(series.days.map(x=>[x.key,x]));
 assert.equal(by['2026-03-09'].updates,1);
 assert.equal(by['2026-03-10'].reviews,1);
 const key=c.localDayKey(new Date('2026-03-09T02:00:00Z'));
 assert.equal(by[key].reviews,1);
 assert.equal(c.reviewQueueStats().completedToday,1);
 assert.equal(c.homeStudyRhythm().days.at(-1).count,1);
});
for(const [month,day] of [[3,10],[11,3]])test('calendar walk across DST: '+month+'/'+day,()=>{
 const now=d(month,day);
 const reviewAt={};for(let i=0;i<7;i++){let dayDate=new Date(2026,month-1,day-i,12);reviewAt[i]=dayDate.toISOString();}
 const c=context(now,[{reviewAt}]),streak=c.reviewStreakStats();
 const expect=Array.from({length:7},(_,i)=>{let dt=new Date(2026,month-1,day-6+i);return '2026-'+(dt.getMonth()+1)+'-'+dt.getDate()}).join(',');
 assert.equal(streak.days.map(x=>x.key).join(','),expect);
 assert.equal(streak.weekTotal,7);assert.equal(streak.streak,7);
 assert.equal(c.homeStudyRhythm().weekTotal,7);
});
test('invalid, blank and impossible date-only never create fake activity',()=>{
 const c=context(d(3,10),[{date:'2026-02-30',reviewAt:{a:null,b:'',c:'2026-02-30',d:'invalid'}},{date:'2026-03-09'}]);
 assert.equal(c.statsActivitySeries(14).totalUpdates,1);
 assert.equal(c.statsActivitySeries(14).totalReviews,0);
 assert.equal(c.reviewQueueStats().completedToday,0);
 assert.equal(c.homeStudyRhythm().weekTotal,0);
});

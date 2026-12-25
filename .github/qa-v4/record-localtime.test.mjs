import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {createHash} from 'node:crypto';import path from 'node:path';import {createRequire} from 'node:module';const {parseHTML}=createRequire(path.join(process.env.FORMAL_NODE_ROOT,'package.json'))('linkedom');
const read=p=>fs.readFileSync(path.join(process.env.FORMAL_PRODUCT_STAGE,p),'utf8');
const record=JSON.parse(read('static-stage/formal-review/candidate-update.json')),source=read('static-stage/formal-review/src/js/48-changelog.js'),html=read('formal-output/index.html'),guide=read('formal-output/guide.html'),readme=read('static-stage/formal-review/README.md'),changes=read('static-stage/formal-review/CHANGELOG.md');
const sha=s=>createHash('sha256').update(s).digest('hex'),zone=process.env.TZ;
const pad=v=>String(v).padStart(2,'0');
const local=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes());
const date=new Date(record.recordedAt),beijing=new Date(date.getTime()+8*3600000).toISOString().slice(0,16).replace('T',' '),target=local(date);
function cut(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return s.slice(i,j);}
test('README and changelog use same true Beijing instant and exact candidate text, historic releases unchanged',()=>{
 assert.equal(record.status,'candidate');assert.equal(record.date,beijing.slice(0,10));assert.match(record.recordedAt,/Z$/);
 const header='**'+beijing+'（北京时间） · '+record.title+'**';
 for(const r of [readme,changes]){assert.equal(r.split(header).length,2);assert.ok(r.includes(record.summary));for(const it of record.items)assert.ok(r.includes('- **'+it.group+'**：'+it.text));assert.ok(!r.includes('2026-12-22 22:08（北京时间） · '+record.title));}
 assert.match(readme,/仓库更新时间（北京时间，UTC\+8）2026-12-09/);assert.ok(readme.includes('v2026.12.09 Release'));
 const manifest=JSON.parse(read('static-stage/formal-review/review-files.json'));assert.equal(manifest.expectedOutput['index.html'],sha(html));assert.equal(manifest.expectedOutput['guide.html'],sha(guide));assert.deepEqual(manifest.expectedOutput,JSON.parse(fs.readFileSync(new URL('./formal-template-pins.json',import.meta.url),'utf8')).resources);
});
for(const [name,s] of [['source',source],['compiled',html]])test(name+' site candidate record uses '+zone+' and actual instant; old historical date unchanged',()=>{
 const f=read('static-stage/formal-review/src/js/00-core.js');
 const q=vm.createContext({pad:(x,n)=>String(x).padStart(n,'0'),esc:s=>String(s),historyTitleFor:x=>x.title,changelogInlineHtml:String});
 vm.runInContext(cut(f,'function formatDate(iso)', 'function timeAgo('),q);
 const candidate=s.match(/var NOTEBOOK_CANDIDATE_UPDATE = (\{[^\n]+\});/);assert.ok(candidate);assert.deepEqual(JSON.parse(candidate[1]),record);
 vm.runInContext(candidate[0],q);vm.runInContext('var UPDATE_LOG=[{date:"2026-12-09",title:"old",summary:"historic",items:[{group:"a",text:"b"}]}];',q);
 vm.runInContext(cut(s,'function changelogGroupsHtml(','document.addEventListener(\'click\''),q);
 const output=q.updateLogHtml();assert.ok(output.includes(target+'（本机时间，候选记录）'));assert.ok(output.includes('2026-12-09'));assert.ok(output.includes('候选 · 尚未发布'));assert.ok(!output.includes('北京时间，候选记录'));assert.ok(output.includes(record.summary));for(const it of record.items)assert.ok(output.includes(it.text));
 // Fixed cross-day and daylight-saving cases keep the test meaningful independently of build time.
 for(const [utc,sh,la] of [['2026-12-23T02:00:00Z','2026-12-23 10:00','2026-12-22 18:00'],['2026-06-23T02:00:00Z','2026-06-23 10:00','2026-06-22 19:00']]){
  const expected=zone==='Asia/Shanghai'?sh:la;
  assert.equal(q.notebookCandidateDateText({recordedAt:utc,date:sh.slice(0,10)}),expected+'（本机时间，候选记录）');
 }
 assert.equal(q.notebookCandidateDateText({date:'2026-12-09'}),'2026-12-09（候选记录）');assert.equal(q.notebookReleaseDateText({date:'2026-12-09'}),'2026-12-09');
});
test('actual generated in-site guide has same source digest and localizes only trusted immutable timestamp under exact CSP hash',()=>{
 const {document}=parseHTML(guide);assert.equal(document.querySelector('meta[name=readme-sha256]').getAttribute('content'),sha(readme));const t=document.querySelector('time[data-notebook-local-time]');assert.ok(t);assert.equal(t.getAttribute('datetime'),record.recordedAt);assert.equal(t.textContent,beijing+'（北京时间）');
 const scripts=[...document.querySelectorAll('script')];assert.equal(scripts.length,1);assert.equal(scripts[0].getAttribute('src'),null);
 const script=scripts[0].textContent,csp=document.querySelector('meta[http-equiv=Content-Security-Policy]').getAttribute('content');assert.match(csp,/default-src 'none'/);assert.ok(csp.includes("script-src 'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));assert.ok(!/script-src[^;]*unsafe-inline/.test(csp));
 vm.runInNewContext(script,{document});assert.equal(t.textContent,target+'（本机时间）');
 for(const it of record.items)assert.ok(document.body.textContent.includes(it.text));assert.ok(document.body.textContent.includes(record.summary));let external=0;for(const a of document.querySelectorAll('a[href]')){const u=new URL(a.getAttribute('href'),'https://lanzaihua.github.io');if(u.origin!=='https://lanzaihua.github.io'){assert.equal(u.href,'https://github.com/lanzaihua/lanzaihua.github.io/blob/main/README.md');external++;}}assert.equal(external,1);
});
test('candidate timestamp uses the actual zone; a same-calendar-day instant is not an error',()=>{
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(p=>[p.type,p.value]));
 assert.equal(target,parts.year+'-'+parts.month+'-'+parts.day+' '+parts.hour+':'+parts.minute);
 if(zone==='Asia/Shanghai')assert.equal(target,beijing);
 if(zone==='America/Los_Angeles')assert.notEqual(target,beijing);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const {chromium}=await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE||'node_modules/playwright-core/index.mjs')));
const root=resolve('dist-notebook-release-candidate');
const site='https://lanzaihua.github.io';
const key='sanke-cuotiben-v1';
const contentType={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const make=(subject,code,stars,id='same-id',age=-3600000)=>({
 id,subject,code,stars,date:new Date(Date.now()-age).toISOString(),createdAt:new Date(Date.now()-age).toISOString(),
 summary:'加练样题 '+code,status:'unmastered',review:{},blocks:[{key:'original',title:'题目',md:'题干 '+code},{key:'answer',title:'答案',md:'只有展开才出现的答案 '+code}],variants:[]
});
const seed={version:1,rev:1,updatedAt:new Date().toISOString(),clearEpoch:'2026-10-24-empty-v1',activeSubject:'gaodai',activeView:'final',
 prefs:{reviewScope:'all',lang:'zh-CN',apiNoticeDismissed:true,autoAi:false},
 entries:{gaodai:[make('gaodai','GA-1',5),make('gaodai','GA-2',2,'g2',-3600000)],shufen:[make('shufen','SF-1',4)],jieji:[make('jieji','JJ-2',1,'j2')],xijing:[]}};
test('warmup round separates subjects, only repeats questions needing help, and does not write review records',{timeout:65000},async t=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});t.after(()=>b.close());
 async function view(width,fixture=seed){
  const c=await b.newContext({viewport:{width,height:850},serviceWorkers:'block'});t.after(()=>c.close().catch(()=>{}));
  await c.addInitScript(({fixture,key})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(fixture));},{fixture,key});
  await c.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.origin!==site)return route.abort();
   const f=resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));
   if(!f.startsWith(root+'/'))return route.abort();
   try{return await route.fulfill({status:200,contentType:contentType[extname(f)],body:await readFile(f)});}catch{return route.fulfill({status:404});}
  });
  const p=await c.newPage();p.setDefaultTimeout(9000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(site+'/#/final/plan',{waitUntil:'domcontentloaded'});
  await p.getByRole('heading',{name:'每日安排'}).waitFor();
  return {p,errors};
 }
 for(const width of [390,1440]){
  const {p,errors}=await view(width);
  const snapshot=()=>p.evaluate(key=>{const s=JSON.parse(localStorage.getItem(key)||'{}');return JSON.stringify({entries:s.entries,history:s.reviewHistory});},key);
  const baseline=await snapshot();
  await p.getByRole('button',{name:'后一天'}).click();
  assert.equal(await p.locator('[data-act="review-warmup-start"]').count(),0,'future date');
  await p.getByRole('button',{name:'回到今天'}).click();
  await p.getByRole('button',{name:'加练 3 题'}).click();
  const current=p.locator('#final-review-session');
  assert.match(await current.innerText(),/GA-1/);
  assert.equal(await p.locator('#review-answer-title').count(),0);
  await p.getByRole('button',{name:'看答案与解析'}).click();
  assert.equal(await p.locator('[data-act="review-rate"]').count(),0);
  await p.getByRole('button',{name:'独立做对'}).click();
  assert.match(await current.innerText(),/SF-1/);
  await p.getByRole('button',{name:'看答案与解析'}).click();
  await p.getByRole('button',{name:'看了解析才会'}).click();
  assert.match(await current.innerText(),/GA-2/);
  await p.getByRole('button',{name:'看答案与解析'}).click();
  await p.getByRole('button',{name:'独立做对'}).click();
  await p.getByRole('button',{name:'只重练这 1 道'}).click();
  assert.match(await current.innerText(),/SF-1/);
  assert.equal(await p.locator('#review-answer-title').count(),0,'retry must hide solution again');
  await p.getByRole('button',{name:'看答案与解析'}).click();
  await p.getByRole('button',{name:'独立做对'}).click();
  await p.getByRole('button',{name:'下一组 · 1 道'}).click();
  assert.match(await current.innerText(),/JJ-2/);
  assert.equal(await p.locator('#review-answer-title').count(),0);
  await p.getByRole('button',{name:'看答案与解析'}).click();
  await p.getByRole('button',{name:'独立做对'}).click();
  assert.equal(await p.locator('[data-act="review-warmup-next"]').count(),0,'do not loop to the first batch');
  await p.getByRole('button',{name:'返回每日安排'}).click();
  await p.getByRole('heading',{name:'每日安排'}).waitFor();
  assert.equal(await snapshot(),baseline);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
 }
 const due=structuredClone(seed);
 due.entries.gaodai=[make('gaodai','DUE-1',3,'old',7*86400000)];
 const {p}=await view(390,due);
 assert.equal(await p.locator('[data-act="review-warmup-start"]').count(),0,'prioritize due work');
 assert.equal(await p.getByRole('button',{name:'核心 3 题'}).isEnabled(),true);
});

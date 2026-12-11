import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE||'node_modules/playwright-core/index.mjs')));
const front='https://lanzaihua.github.io', cloud='https://notebook-cloud.sample-account.workers.dev', share='https://share.fixture.invalid';
const root=resolve('dist-notebook-release-candidate');
const mime={'.html':'text/html;charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.css':'text/css','.woff2':'font/woff2'};
const portableTitle='候选版公开分享样题';
const fixture='u.'+Buffer.from(JSON.stringify({v:1,kind:'bank',title:portableTitle,subject:'gaodai',markdown:'设 $f(x)=x^2$，求 $f(2)$。'}),'utf8').toString('base64url');
const active='ShareA123',revoked='ShareB456',unknown='ShareC789',expired='ShareD012';
const shortlinkRoot=resolve('infrastructure/shortlink-worker');
const {Miniflare,convertV4MiniflareOptions}=await import(pathToFileURL(resolve('infrastructure/cloudflare-notebook/node_modules/miniflare/dist/src/index.js')));
async function isolatedShareWorker(t){
 const modules=await Promise.all(['index.js','app.js','store.js'].map(async path=>({type:'ESModule',path,contents:await readFile(resolve(shortlinkRoot,'src',path),'utf8')})));
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{
  name:'release-share-fixture',compatibilityDate:'2025-11-01',modules,bindings:{PUBLIC_ORIGIN:front},
  d1Databases:{DB:'throwaway-release-share'}
 }]}));
 t.after(()=>mf.dispose());
 const db=await mf.getD1Database('DB');
 const sql=await readFile(resolve(shortlinkRoot,'migrations/0001_create_share_links.sql'),'utf8');
 await db.batch(sql.replace(/^--.*$/gm,'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>db.prepare(x)));
 const created=1760000000, ownerHash='f'.repeat(64);
 const insert='INSERT INTO share_links VALUES (?,?,1,?,?,?,?,?,?)';
 await db.batch([
  db.prepare(insert).bind(active,fixture,fixture.length,created,null,null,'active',ownerHash),
  db.prepare(insert).bind(revoked,null,fixture.length,created,null,created+1,'revoked',ownerHash),
  db.prepare(insert).bind(expired,fixture,fixture.length,created,created+1,null,'active',ownerHash)
 ]);
 return {mf,db};
}
test('public share works across fresh browsers with account onboarding enabled, without touching cloud notebooks',{timeout:55000},async t=>{
 const {mf,db}=await isolatedShareWorker(t);
 const before=await db.prepare('SELECT code,status,payload,expires_at,revoked_at FROM share_links ORDER BY code').all();
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});t.after(()=>b.close());
 const seen=[];
 async function open(h,width=390,fault=null){
  let faultUsed=false;
  const c=await b.newContext({viewport:{width,height:850},permissions:['clipboard-read','clipboard-write'],serviceWorkers:'block'});t.after(()=>c.close().catch(()=>{}));
  await c.addInitScript(()=>{localStorage.setItem('sanke-cuotiben-v1',JSON.stringify({prefs:{lang:'zh-CN',apiNoticeDismissed:true}}));});
  await c.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url());
   if(url.origin===share){
    seen.push([url.origin,req.method(),url.pathname]);
    assert.equal(req.method(),'GET');
    if(!faultUsed&&fault){faultUsed=true;
     if(fault==='offline')return route.abort('internetdisconnected');
     return route.fulfill({status:503,json:{ok:false,error:{code:'SERVICE_UNAVAILABLE'}},headers:{'Access-Control-Allow-Origin':front}});
    }
    const res=await mf.dispatchFetch(req.url(),{method:'GET',headers:{Origin:front}});
    return route.fulfill({status:res.status,body:Buffer.from(await res.arrayBuffer()),headers:Object.fromEntries(res.headers)});
   }
   if(url.origin===cloud){seen.push([url.origin,req.method(),url.pathname]);return route.abort();}
   if(url.origin!==front)return route.abort();
   const file=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
   if(!file.startsWith(root+'/'))return route.abort();
   try{return await route.fulfill({status:200,contentType:mime[extname(file)],body:await readFile(file)});}catch{return route.fulfill({status:404});}
  });
  const page=await c.newPage();page.setDefaultTimeout(9000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(front+'/'+h,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__NOTEBOOK_PILOT_PENDING_NOTICE__===false);
  assert.equal(await page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__?.onboardingEnabled),true);
  return {page,errors};
 }
 const noPrompt=async p=>assert.equal(await p.locator('dialog[data-notebook-pilot="onboarding"][open]').count(),0);
 const l=await open('#/share/bank/'+fixture);
 assert.equal(await l.page.locator('.share-title').innerText(),portableTitle);
 await noPrompt(l.page);
 assert.equal(seen.length,0,'long link is self-contained');
 const s=await open('#/s/'+active,1440);
 await s.page.locator('.share-title').waitFor();
 assert.equal(await s.page.locator('.share-title').innerText(),portableTitle);
 await noPrompt(s.page);
 assert.equal(await s.page.locator('.share-shortlink-tag').count(),1);
 await s.page.goto(front+'/#/s/'+revoked,{waitUntil:'domcontentloaded'});
 await s.page.getByText('分享者已经撤销了这条短链接。',{exact:false}).waitFor();
 await noPrompt(s.page);
 await s.page.goto(front+'/#/s/'+unknown,{waitUntil:'domcontentloaded'});
 await s.page.getByText('这条短链接不存在，可能已被删除。',{exact:false}).waitFor();
 await noPrompt(s.page);
 await s.page.goto(front+'/#/s/'+expired,{waitUntil:'domcontentloaded'});
 await s.page.getByText('这条短链接已经过期。',{exact:false}).waitFor();
 await noPrompt(s.page);
 assert.equal(await s.page.getByRole('button',{name:'重试',exact:true}).count(),0);
 assert.deepEqual(seen,[active,revoked,unknown,expired].map(code=>[share,'GET','/v1/shares/'+code]));
 for(const [code,state] of [[active,'active'],[revoked,'revoked'],[unknown,'not_found'],[expired,'expired']]){
  const response=await mf.dispatchFetch(share+'/v1/shares/'+code+'/status',{headers:{Origin:front}});
  assert.equal(response.status,200);
  const result=await response.json();assert.equal(result.data.status,state);
  assert.equal(Object.hasOwn(result.data,'payload'),false);
 }
 assert.deepEqual((await db.prepare('SELECT code,status,payload,expires_at,revoked_at FROM share_links ORDER BY code').all()).results,before.results);
 await l.page.getByRole('button',{name:'打开我的错题本',exact:true}).click();
 await l.page.locator('dialog[data-notebook-pilot="onboarding"][open]').waitFor();
 assert.ok(!seen.some(x=>x[0]===cloud));
 for(const [fault,width,message] of [
  ['offline',390,'网络不可用或短链接服务无法连接。'],
  ['unavailable',1440,'短链接服务暂不可用，请稍后再试。']
 ]){
  const n=await open('#/s/'+active,width,fault);
  await n.page.getByText(message,{exact:true}).waitFor();
  await n.page.getByText('长链接不依赖短链接服务。',{exact:false}).waitFor();
  await noPrompt(n.page);
  await n.page.getByRole('button',{name:'重试',exact:true}).click();
  await n.page.locator('.share-title').waitFor();
  assert.equal(await n.page.locator('.share-title').innerText(),portableTitle);
  assert.deepEqual(n.errors,[]);
 }
 assert.ok(!seen.some(x=>x[0]===cloud));
 assert.deepEqual(l.errors.concat(s.errors),[]);
});

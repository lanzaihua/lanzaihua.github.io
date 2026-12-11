import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes,scryptSync} from 'node:crypto';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {join,resolve,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const frontend='https://lanzaihua.github.io',backend='https://notebook-cloud.sample-account.workers.dev';
const {chromium}=await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE||'node_modules/playwright-core/index.mjs')));
const root=resolve('infrastructure/cloudflare-notebook'),appRoot=resolve('dist-notebook-release-candidate');
const {Miniflare,convertV4MiniflareOptions}=await import(pathToFileURL(join(root,'node_modules/miniflare/dist/src/index.js')));
const opaque=()=>randomBytes(32).toString('hex');
const limiterKey=randomBytes(32).toString('base64url');
const testName='release-fixture-only',password=opaque(),sal=opaque(),account=opaque();
const owner=createHash('sha256').update(JSON.stringify(['notebook-password-v1',account])).digest('base64url');
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};

test('browser at exact logical Pages origin uses separated native Workerd and D1, no real network', {timeout:90000}, async t=>{
 const dir=await mkdtemp(join(tmpdir(),'notebook-release-browser-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const entry=join(dir,'entry.mjs'),bundle=join(dir,'bundle.mjs');
 await writeFile(entry,`import w from ${JSON.stringify(join(root,'recovered-gateway/worker.mjs'))};
 export default {fetch(r,e,c){return w.fetch(r,{...e, NOTEBOOK_FRONTEND:'${frontend}', NOTEBOOK_BACKEND:'${backend}', NOTEBOOK_PASSWORD_ENABLED:'1', NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1', NOTEBOOK_RELEASE_RATE_KEY:'${limiterKey}'},c);}};`);
 const b=spawnSync(join(root,'node_modules/@esbuild/linux-x64/bin/esbuild'),[entry,'--bundle','--platform=neutral','--format=esm','--external:node:*','--outfile='+bundle],{encoding:'utf8'});assert.equal(b.status,0,b.stderr);
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{name:'pages-release-browser',
  compatibilityDate:'2025-11-01',compatibilityFlags:['nodejs_compat'],modules:[{type:'ESModule',path:'worker.mjs',contents:await readFile(bundle,'utf8')}],
  d1Databases:{DB:'isolated-release-app',NATIVE_AUTH_DB:'isolated-release-auth'}}]}));t.after(()=>mf.dispose());
 const db=await mf.getD1Database('DB'),authDb=await mf.getD1Database('NATIVE_AUTH_DB');
 for(const [dbi,names] of [[db,['recovered-gateway/schema.sql','recovered-gateway/restore-migration.sql','native-flows.sql','recovered-gateway/d1-release-snapshots.sql']],[authDb,['native-credentials.sql','release-rate-limit.sql']]])for(const name of names){
  const sql=await readFile(join(root,name),'utf8');await dbi.batch(sql.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean).map(s=>dbi.prepare(s)));
 }
 const hash=scryptSync(password,sal,32,{N:32768,r:8,p:3,maxmem:48*1024*1024}).toString('hex');
 await authDb.prepare('INSERT INTO notebook_credentials VALUES (?,?,?,?,?,?,?,?)').bind(account,testName,sal,hash,opaque(),opaque(),'scrypt-v1-32768-8-3',Math.floor(Date.now()/1000)).run();
 await db.prepare('INSERT INTO oidc_admissions VALUES (?,?,?,?)').bind(owner,account,testName,'owner').run();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const seen=[];
 async function open(){
   const c=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:780}});
   await c.route('**/*',async route=>{
     const req=route.request(),u=new URL(req.url());
     if(u.origin===frontend){
       const path=resolve(appRoot,'.'+(u.pathname==='/'?'/index.html':u.pathname));
       if(!path.startsWith(appRoot+'/'))return route.abort();
       try{return await route.fulfill({status:200,contentType:type[extname(path)]||'application/octet-stream',body:await readFile(path)});}catch{return route.fulfill({status:404});}
     }
     if(u.origin!==backend)return route.abort();
     const method=req.method(),body=req.postDataBuffer(),headers=await req.allHeaders(); delete headers['content-length'];
     const out=await mf.dispatchFetch(u.href,{method,headers,...body?{body}:{},redirect:'manual'});
     seen.push([method,u.pathname,out.status]);return route.fulfill({status:out.status,headers:Object.fromEntries(out.headers),body:Buffer.from(await out.arrayBuffer())});
   });
   const page=await c.newPage();page.setDefaultTimeout(12000);await page.goto(frontend+'/');
   await page.waitForFunction(()=>!!window.__NOTEBOOK_CLOUD_MIGRATION__);
   assert.equal(await page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.onboardingEnabled),false);
   return {c,page};
 }
 async function signIn(page){
   await page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.beginAuth({mode:'login',intent:'cloud-workspace'}));
   await page.waitForURL(backend+'/notebook-account/login?**');
   await page.getByLabel('原用户名').fill(testName);await page.getByLabel('账号密码').fill(password);await page.getByRole('button',{name:'登录',exact:true}).click();
   try{await page.waitForURL(u=>u.origin===frontend&&u.pathname==='/',{waitUntil:'domcontentloaded',timeout:9000});}catch(e){console.log('Fixture phases:',seen, 'Current heading:',await page.locator('h1').first().textContent({timeout:2000}).catch(()=>null));throw e;}
   await page.waitForFunction(async()=>await window.__NOTEBOOK_CLOUD_MIGRATION__?.hasSession());
 }
 const a=await open();assert.equal(seen.length,0);await signIn(a.page);
 assert.deepEqual(seen.filter(x=>x[0]==='PUT'),[]);
 const zero=await a.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState());assert.equal(zero.state,null);
 const sid=crypto.randomUUID();
 const ack=await a.page.evaluate(({sid})=>window.__NOTEBOOK_CLOUD_MIGRATION__.commitImport({baseRev:0,writeId:sid,state:{entries:{shufen:[{id:'local-browser-synthetic'}]}}}),{sid});
 assert.equal(ack.rev,1);assert.equal(ack.writeId,sid);
 const b2=await open();await signIn(b2.page);
 const again=await b2.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState());
 assert.equal(again.state.entries.shufen[0].id,'local-browser-synthetic');
 assert.equal(seen.filter(x=>x[0]==='PUT').length,1);
 await a.c.close();await b2.c.close();
});

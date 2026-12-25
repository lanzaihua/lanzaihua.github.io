'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createRequire}=require('node:module');
const {chromium}=createRequire(path.join(process.env.FORMAL_NODE_ROOT,'package.json'))('playwright-core');
const origin='https://notebook-formal-review.invalid';
const root=path.resolve(process.env.FORMAL_PRODUCT_STAGE,'formal-output');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.gz':'application/gzip'};
const pic={mediaType:'image/png',data:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a7M0AAAAASUVORK5CYII='};
async function scenario(browser,{directory,width,old=false,kind}){
 const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});let blocked=0;let errors=[];
 await ctx.route('**/*',async r=>{const req=r.request(),u=new URL(req.url());let file=path.resolve(directory,decodeURIComponent(u.pathname).replace(/^\/+/, '')||'index.html');if(u.origin===origin&&req.method()==='GET'&&file.startsWith(directory+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()){let bytes=fs.readFileSync(file);if(file.endsWith('/index.html')){const needle='function openAiDialog(subjectId, prefill) {';let html=bytes.toString('utf8');assert.equal(html.split(needle).length,2);bytes=Buffer.from(html.replace(needle,fs.readFileSync(path.join(__dirname,'ai-input-privacy.hook.js'),'utf8')+needle));}return r.fulfill({status:200,body:bytes,contentType:mime[path.extname(file)]||'application/octet-stream'});}blocked++;return r.fulfill({status:503,body:'{}',contentType:'application/json'});});
 try{
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/#/gaodai/entries');await page.locator('#main h1').waitFor({state:'visible'});
  await page.locator('#importFile').waitFor({state:'attached',timeout:30000});
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('is-home')),false);
  await page.locator('#apiWelcomeDialog').waitFor({state:'hidden'});
  await page.evaluate(({pic,kind})=>window.__localAiHarness(pic,kind),{pic,kind});
  const d=page.locator('#aiDialog[open]');await d.waitFor({state:'visible'});
  if(kind==='hidden')await d.locator('#aiWrongToggle').uncheck();
  await d.locator('[data-act="ai-submit"]').click();await d.locator('.ai-error').waitFor({state:'visible'});
  const msg=await d.locator('.ai-error').innerText();const q=await page.evaluate(()=>window.qatest);
  if(kind==='incompatible'){assert.match(msg,/仅支持文本输入/);assert.equal(q.consent,0);assert.equal(q.bundle,0);}
  else if(kind==='hidden'){assert.deepEqual(q.capture,{text:'',images:0});}
  else assert.deepEqual(q.capture,{text:'仅本机错解标记',images:1});
  assert.equal(blocked,0);assert.deepEqual(errors,[]);console.log(JSON.stringify({width,kind,old,blocked,errors:errors.length,pass:true}));
 }finally{await ctx.close();}
}
(async()=>{for(const width of [390,1440])for(const kind of ['hidden','visible','incompatible']){const b=await chromium.launch({headless:true,...(process.env.FORMAL_LOCAL_CHROME?{executablePath:process.env.FORMAL_LOCAL_CHROME,args:["--single-process","--no-zygote"]}:{})});try{await scenario(b,{directory:root,width,kind});}finally{await b.close();}}})().catch(e=>{console.error(e);process.exitCode=1});

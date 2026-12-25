'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {createRequire}=require('node:module');const {chromium}=createRequire(path.join(process.env.FORMAL_NODE_ROOT,'package.json'))('playwright-core');
const origin='https://notebook-formal-review.invalid',root=path.resolve(process.env.FORMAL_PRODUCT_STAGE,'formal-output'),delta=root;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const pins=JSON.parse(fs.readFileSync(path.join(__dirname,'formal-template-pins.json'),'utf8'));
const SHA=pins.formalIndexSha256;assert.match(SHA,/^[a-f0-9]{64}$/);assert.equal(pins.resources['index.html'],SHA);
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(delta,'index.html'))).digest('hex'),SHA);
async function scenario(browser,width){
 const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});let external=[],errors=[];
 await ctx.route('**/*',async route=>{const req=route.request(),u=new URL(req.url());if(u.origin!==origin){external.push(u.origin);return route.abort()}if(req.method()!=='GET')return route.fulfill({status:405,body:''});
 const rel=decodeURIComponent(u.pathname).replace(/^\/+/, '')||'index.html';let p=path.resolve(delta,rel);if(!p.startsWith(delta+path.sep))return route.fulfill({status:404,body:''});if(!fs.existsSync(p)||!fs.statSync(p).isFile())p=path.resolve(root,rel);
 if(!p.startsWith(root+path.sep)&&!p.startsWith(delta+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return route.fulfill({status:404,body:''});
 return route.fulfill({path:p,contentType:mime[path.extname(p)]||'application/octet-stream'});});
 try{
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/#/notes');await page.locator('#main h1').waitFor({state:'visible'});
 // The initial shell renders before the asynchronous bank fetch and bindEvents.
 // The actual import input is appended only after event wiring, so a visible
 // notebook card alone cannot establish that the click handler is ready.
 await page.locator('#importFile').waitFor({state:'attached',timeout:30000});
 assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('is-home')),false);
 await page.locator('#apiWelcomeDialog').waitFor({state:'hidden'});
 await page.locator('[data-act="note-new-page"]:visible').first().click();
 const bookTitle=(await page.locator('.note-title-text').innerText()).trim();
 assert.ok(bookTitle,'new notebook title');

 await page.locator('[data-act="note-insert-figure"]:visible').first().click();
 const d=page.locator('#figureDialog');await d.waitFor({state:'visible'});
 for(let i=0;i<5;i++){const next=d.locator('#figureTutorial:not([hidden]) [data-figure-act="tutorial-next"]');if(!await next.isVisible())break;await next.click();}
 await d.locator('#figureCourse').selectOption('xijing');await d.locator('#figurePreset').selectOption('capacity-marginal-cost');
 await d.locator('[data-figure-act="load-preset"]').click();
 await d.locator('[data-figure-act="save"]').click();
 await d.waitFor({state:'detached',timeout:30000});
 const graph=page.locator('.note-item-image img[alt="数学图象与曲线"]');await graph.waitFor({state:'visible'});
 assert.equal(await graph.count(),1);assert.match(await graph.getAttribute('src'),/^data:image\/svg\+xml/);
 const edit=page.locator('[data-act="note-edit-selected"]:visible').first();assert.equal(await edit.isEnabled(),true);await edit.click();
 const item=page.locator('#noteItemDialog[open]');await item.waitFor({state:'visible'});assert.match(await item.innerText(),/编辑数学图形/);
 await item.locator('#noteItemEditBtn').click();await d.waitFor({state:'visible'});assert.equal(await d.locator('#figureAxisY').inputValue(),'边际成本（元/件）');
 await d.locator('#figureCourse').selectOption('xijing');await d.locator('#figurePreset').selectOption('capacity-total-variable-cost');page.once('dialog',dialog=>dialog.accept());await d.locator('[data-figure-act="load-preset"]').click();
 await d.locator('[data-figure-act="save"]').click();await d.waitFor({state:'detached',timeout:30000});
 assert.equal(await graph.count(),1);
 const s=decodeURIComponent((await graph.getAttribute('src')).split(',')[1]);assert.match(s,/总变动成本/);
 await page.reload();await page.locator('#main').waitFor({state:'visible'});
 await page.locator('#importFile').waitFor({state:'attached',timeout:30000});
 assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('is-home')),false);
 await page.locator('#apiWelcomeDialog').waitFor({state:'hidden'});
 const open=page.getByRole('button',{name:'打开笔记：'+bookTitle,exact:true});
 await open.waitFor({state:'visible',timeout:15000});assert.equal(await open.count(),1);
 await open.click();
 await graph.waitFor({state:'visible',timeout:15000});assert.equal(await graph.count(),1);
 await page.locator('[data-act="note-mode"][data-mode="browse"]:visible').first().click();
 const target=graph.locator('..');assert.equal(await target.getAttribute('tabindex'),'0');await target.focus();await target.press('Enter');await item.waitFor({state:'visible'});await item.locator('#noteItemEditBtn').click();await d.waitFor({state:'visible'});
 assert.equal(await d.locator('#figureAxisY').inputValue(),'总变动成本（元）');
 await d.locator('[data-figure-act="cancel"]').click();await d.waitFor({state:'detached'});
 await page.locator('[data-act="note-mode"][data-mode="draw"]:visible').first().click();assert.equal(await edit.isEnabled(),false);assert.equal(await target.getAttribute('tabindex'),null);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 return {width,noteGraphSaved:true,editableOnReopen:true,changedCurvePersistedAfterReload:true,noDuplicate:true,explicitEdit:true,keyboardEdit:true,drawModeEditDisabled:true,externalRequests:0,pageErrors:0};
 }finally{await ctx.close();}
}
(async()=>{const receipts=[];for(const width of [390,1440]){const b=await chromium.launch({headless:true,...(process.env.FORMAL_LOCAL_CHROME?{executablePath:process.env.FORMAL_LOCAL_CHROME,args:['--single-process','--no-zygote']}:{})});try{receipts.push(await scenario(b,width));}finally{await b.close()}}console.log(JSON.stringify(receipts));})().catch(e=>{console.error(e);process.exitCode=1});

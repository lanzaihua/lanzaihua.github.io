'use strict';
// Concrete closed artifact check in a real isolated browser, no external HTTP.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createRequire}=require('node:module');
const root=path.resolve(process.argv[2]),req=createRequire(path.join(process.env.FORMAL_NODE_ROOT||process.cwd(),'package.json'));
const {chromium}=req('playwright-core');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.css':'text/css','.woff2':'font/woff2','.mjs':'application/javascript'};
// Intercept the exact compiled artifact's synthetic HTTPS origin in memory.
const origin='https://notebook-formal-review.invalid';
async function serve(route){
 const u=new URL(route.request().url());
 if(u.origin!==origin)return false;
 try{
  const rel=decodeURIComponent(u.pathname.replace(/^\//,''))||'index.html';const f=path.resolve(root,rel);
  if(!f.startsWith(root+path.sep)||!fs.statSync(f).isFile())throw Error();
  await route.fulfill({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',path:f,headers:{'Cache-Control':'no-store'}})
 }catch{await route.fulfill({status:404,body:''})}
 return true;
}
(async()=>{let browser;
 try{browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
 for(const [width,height] of [[360,780],[390,844],[768,1024],[1024,768],[1280,800],[1440,900]]){
 const c=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});
 let outbound=0;await c.route('**/*',async route=>{if(await serve(route))return;outbound++;return route.abort();});
 const p=await c.newPage();const errors=[];p.on('pageerror',err=>errors.push(err.message));
 await p.goto(origin+'/',{waitUntil:'domcontentloaded'});await p.locator('#homeSubjects').locator('a,button').first().waitFor({state:'visible',timeout:30000});
 assert(await p.locator('#homeAccountRegister').isVisible());assert(await p.locator('#homeAccountLogin').isVisible());
 assert(await p.locator('#homeAccountRegister').isDisabled());assert(await p.locator('#homeAccountLogin').isDisabled());
 const boxes=await p.evaluate(()=>{const r=x=>document.querySelector(x).getBoundingClientRect().toJSON();return {panel:r('#homeAccountPanel'),reg:r('#homeAccountRegister'),login:r('#homeAccountLogin'),width:document.documentElement.scrollWidth,window:innerWidth};});
 assert(boxes.reg.x>=0&&boxes.login.right<=width+1&&boxes.width<=boxes.window+1,'horizontal overflow');
 assert(boxes.reg.width>=40&&boxes.login.width>=40,'unusable account controls');
 assert.equal(await p.locator('a[href*="github.com"]').count(),0,'unexpected external README link');
 assert.equal(await p.locator('.home-repo-link').count(),1);assert(!((await p.locator('#homeFootNote').innerText()).trim()==='本机保存'));
 const welcome=p.locator('#apiWelcomeDialog[open]');
 await welcome.locator('#apiWelcomeTitle').waitFor({state:'visible'});
 assert(await welcome.locator('[data-act="configure-api-welcome"]').isVisible());
 await welcome.locator('.api-welcome-actions [data-act="dismiss-api-welcome"]').click();
 await welcome.waitFor({state:'detached'});
 assert.equal(await p.locator('#settings[open]').count(),0,'browse should not open settings');
 await p.locator('.home-settings-btn').click();
 await p.locator('#settings[open] #settingsTitle').waitFor({state:'visible'});
 assert.equal(await welcome.count(),0,'welcome reopened over settings');
 assert(!errors.length,errors.join('\n'));assert.equal(outbound,0,'closed page attempts external request');
 await c.close();console.log('actual viewport verified',width,height);
 }
 }finally{await browser?.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// Only the extracted, digest-pinned, closed artifact is served. No live API,
// account, Turnstile token or external provider traffic is permitted.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createRequire}=require('node:module');
const requireRepo=createRequire(path.join(process.env.FORMAL_NODE_ROOT,'package.json'));
const {chromium}=requireRepo('playwright-core');
const root=path.resolve(process.env.FORMAL_PRODUCT_STAGE,'formal-output');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.gz':'application/gzip','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const widths=[360,390,430,768,1112,1440];
// Require the rendered view, not merely location.hash or any nonempty <main>.
const subjects=['gaodai','shufen','jieji','xijing'];
const subjectViews={entries:'错题',overview:null,stats:'学习统计',bank:'题库',templates:'模板库',guide:'规范'};
const routes=[{route:'home',home:true},...subjects.flatMap(subject=>Object.entries(subjectViews).map(([view,title])=>({route:subject+'/'+view,subject,title,overview:view==='overview'}))),
  {route:'notes',title:'笔记库'},{route:'notes/kb',title:'知识笔记'},
  ...['plan','paper','exam'].map(section=>({route:'final/'+section,title:'期末复习',section})),{route:'shares',title:'我的分享'}];
assert.equal(routes.length,31);
assert.equal(new Set(routes.map(x=>x.route)).size,31);
async function waitRendered(page,spec){
  await page.waitForFunction(spec=>{
    if(location.hash!=='#/'+spec.route)return false;
    const isHome=document.documentElement.classList.contains('is-home');
    if(spec.home)return isHome&&!!document.querySelector('#homeMain')?.getClientRects().length;
    if(isHome)return false;
    const main=document.querySelector('#main'),heading=main?.querySelector('h1');
    if(!heading?.getClientRects().length)return false;
    const subject=spec.subject&&document.querySelector('#subjectNav [data-subject="'+spec.subject+'"]');
    if(spec.subject&&subject?.getAttribute('aria-current')!=='page')return false;
    const title=spec.overview?subject?.querySelector('.nm')?.textContent.trim():spec.title;
    if(!title||heading.textContent.trim()!==title)return false;
    return !spec.section||main.querySelector('.final-section-tab[data-section="'+spec.section+'"][aria-selected="true"]')!==null;
  },spec,{timeout:15000});
}
// The compiled artifact has an intentional hard-coded HTTPS origin guard.
// Route all requests in Chromium to exact extracted bytes, no real DNS or
// backend traffic, no HTTP listener and no weakening of the artifact guard.
const origin='https://notebook-formal-review.invalid';
function assetResponse(url,method){
  try{
    const u=new URL(url);
    if(u.origin!==origin||method!=='GET'||u.pathname.startsWith('/api/')||u.pathname.startsWith('/v1/'))return null;
    const rel=decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if(rel.split('/').some(x=>!x||x==='.'||x==='..'))return null;
    const file=path.resolve(root,rel);
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()||fs.lstatSync(file).isSymbolicLink())return null;
    return {status:200,contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'Cache-Control':'no-store'},body:fs.readFileSync(file)};
  }catch{return null;}
}
async function dismissWelcome(page){
  const welcome=page.locator('#apiWelcomeDialog[open] [data-act="dismiss-api-welcome"]').first();
  if(await welcome.isVisible())await welcome.click();
}
async function assertLayout(page,label) {
  const result=await page.evaluate(()=>{
    const el=document.querySelector(document.documentElement.classList.contains('is-home')?'#homeMain':'#main');
    const hints=[...document.querySelectorAll('[data-notebook-storage-hint]')].filter(x=>x.getClientRects().length).map(x=>x.textContent.trim());
    return {width:innerWidth,scroll:document.documentElement.scrollWidth,rendered:!!el&&el.getClientRects().length>0&&el.textContent.trim().length>10,hints};
  });
  assert.ok(result.rendered,label+' missing content');
  assert.ok(result.scroll<=result.width+2,label+' horizontal viewport overflow '+result.scroll+' / '+result.width);
  assert.ok(result.hints.every(t=>t!=='本机保存'&&!t.includes('只保存在本机')),label+' stale storage wording');
}
(async()=>{
  let browser;const evidence=[];
  try {
    browser=await chromium.launch({headless:true});
    for(const w of widths){
      const ctx=await browser.newContext({viewport:{width:w,height:w<760?844:1000},isMobile:w<760,hasTouch:w<760,serviceWorkers:'block'});
      const blocked=[];const errors=[];
      await ctx.route('**/*',async route=>{
        const req=route.request();const u=new URL(req.url());
        const safe=assetResponse(req.url(),req.method());if(safe)return route.fulfill(safe);
        // Closed artifact can display a graceful offline/closed state only.
        blocked.push(u.origin===origin?'same-origin-api':'external');
        return route.fulfill({status:503,contentType:'application/json',body:'{"error":"closed_test_no_network"}'});
      });
      const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
      await page.goto(origin+'/#/home',{waitUntil:'domcontentloaded'});
      await page.locator('#homeSubjects .home-subject').first().waitFor({state:'visible'});
      await dismissWelcome(page);
      await page.locator('#homeAccountPanel').waitFor({state:'visible'});
      for(const id of ['homeAccountRegister','homeAccountLogin']){
        const btn=page.locator('#'+id);assert.ok(await btn.isVisible(),w+' missing '+id);
        assert.ok(await btn.isDisabled(),w+' closed candidate must not accept auth');
        const b=await btn.boundingBox();assert.ok(b&&b.x>=0&&b.x+b.width<=w+2,w+' account button clipped: '+id);
      }
      for(const route of routes){
        await page.evaluate(h=>{location.hash='#/'+h},route.route);
        await waitRendered(page,route);
        await dismissWelcome(page);
        await assertLayout(page,w+' '+route.route);
      }
      await page.evaluate(()=>{location.hash='#/home'});
      await page.locator('#homeScreen').waitFor({state:'visible'});
      await dismissWelcome(page);
      for(const [act,id] of [['open-settings','settings'],['open-changelog','changelogDialog']]){
        await page.locator('#homeScreen [data-act="'+act+'"]').click();
        await page.locator('#'+id+'[open]').waitFor({state:'visible'});
        if(id==='settings'){
          assert.equal(await page.locator('.home-foot-actions .notebook-account-legal-link,.foot .notebook-account-legal-link').count(),0);
          const nav=page.locator('#settings > nav.notebook-legal-settings');assert.equal(await nav.count(),1);
          for(const label of ['服务协议','隐私政策']){
            const link=nav.getByRole('button',{name:label,exact:true});await link.click();
            const legal=page.locator('.notebook-account-legal-dialog[open]');await legal.waitFor({state:'visible'});
            const fit=await legal.evaluate(d=>{const a=d.querySelector('article'),h=d.querySelector('h2'),f=d.querySelector('.dlg-foot'),r=d.getBoundingClientRect();const size=parseFloat(getComputedStyle(a).fontSize);return size>=14&&size<=16&&parseFloat(getComputedStyle(h).fontSize)<=20&&a.scrollHeight>a.clientHeight&&r.width<=innerWidth+2&&f.getBoundingClientRect().bottom<=innerHeight+2;});
            assert.ok(fit,w+' legal modal layout '+label);
            assert.equal(await legal.locator('.notebook-account-legal-meta').innerText(),'尚未正式生效');
            const body=await legal.innerText();assert.ok(!/公开名称|验收草案|-draft\./.test(body));
            await legal.getByRole('button',{name:'返回',exact:true}).click();assert.ok(await link.isVisible());
          }
        }
        await page.locator('#'+id+' [data-act="close-dialog"]').first().click();
      }
      // Exercise the ordinary manual entry and AI form without saving or invoking a model.
      await page.evaluate(()=>{location.hash='#/gaodai/entries'});
      await waitRendered(page,routes.find(x=>x.route==='gaodai/entries'));
      for(const [act,id] of [['add-entry','editor'],['ai-open','aiDialog']]){
        await page.locator('#main [data-act="'+act+'"]').first().click();
        await page.locator('#'+id+'[open]').waitFor({state:'visible'});
        const box=await page.locator('#'+id).boundingBox();
        assert.ok(box&&box.x>=-1&&box.x+box.width<=w+2,w+' dialog overflow '+id);
        assert.ok(await page.locator('#'+id+' textarea, #'+id+' input').count()>0,w+' empty '+id);
        await page.locator('#'+id+' [data-act="close-dialog"]').first().click();
      }
      for(const [doc,title] of [['terms','服务协议'],['privacy','隐私政策']]){
        const resp=await page.goto(origin+'/legal/'+doc+'.html',{waitUntil:'domcontentloaded'});
        assert.equal(resp.status(),200);
        assert.ok((await page.title()).includes(title));
        assert.ok(!/公开名称|验收草案|审阅稿|-draft\./.test(await page.locator('body').innerText()));
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),w+' '+doc+' overflow');
        assert.ok(await page.evaluate(()=>{const p=parseFloat(getComputedStyle(document.body).fontSize);return p>=14&&p<=16&&parseFloat(getComputedStyle(document.querySelector('h1')).fontSize)<=24}),w+' '+doc+' text size');
      }
      await ctx.close();
      assert.deepEqual(errors,[],w+' uncaught page errors');
      evidence.push({width:w,routes:routes.length,dialogs:4,legal:2,blockedRequests:blocked.length});
      console.log(JSON.stringify(evidence.at(-1)));
    }
    console.log(JSON.stringify({closedExactBrowser:true,viewports:widths.length,routeChecks:widths.length*routes.length,authorizesDeployment:false,provesMainlandAcceptance:false}));
  }finally{if(browser)await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

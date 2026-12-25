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
const localeCoverage=require('./locale-coverage.cjs').inspectDirectory(root);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.gz':'application/gzip','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const widths=[360,390,430,768,1112,1440];
// Require the rendered view, not merely location.hash or any nonempty <main>.
const subjects=['gaodai','shufen','jieji','xijing'];
const localeSamples={};
for(const subject of subjects){
 const bank=JSON.parse(fs.readFileSync(path.join(root,'data/bank-'+subject+'.json'),'utf8')),canonical=new Map(bank.items.map(x=>[x.id,x]));
 for(const lang of ['en','zh-TW','ja','ko','de','fr','es','pt','ru']){
  const pack=JSON.parse(fs.readFileSync(path.join(root,'data/bank-locales/'+subject+'-'+lang+'.json'),'utf8'));
  const sample=Object.entries(pack.rows).find(([id,x])=>typeof canonical.get(id)?.question==='string'&&canonical.get(id).question.length>0&&!/[$_^=]|\\[A-Za-z]/.test(x.view.title));
  assert.ok(sample,'verified locale UI sample '+subject+':'+lang);
  localeSamples[subject+':'+lang]={id:sample[0],title:sample[1].view.title,query:canonical.get(sample[0]).question.trim()};
 }
}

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
// The formal app runs inside the verified workspace callback; its state
// is deliberately not a global. Read only the exact mounted guest mirror
// in this fresh synthetic context, not unrelated localStorage namespaces.
function persistedWelcomeDismissed(){
  const workspace=window.__NOTEBOOK_LOCAL_WORKSPACE__;
  if(workspace?.mounted!==true||workspace.scope!==null||typeof workspace.name!=='function')return false;
  try{
    const raw=localStorage.getItem(workspace.name('sanke-cuotiben-v1'));
    return raw!==null&&JSON.parse(raw)?.prefs?.apiNoticeDismissed===true;
  }catch{return false}
}
async function dismissWelcome(page,firstVisit=false){
  const dialog=page.locator('#apiWelcomeDialog');
  const welcome=dialog.locator('.api-welcome-actions [data-act="dismiss-api-welcome"]');
  // Rendered shell is not evidence of event wiring. On a fresh home visit
  // actually require the delayed prompt and dismiss through its real button.
  await page.locator('#importFile').waitFor({state:'attached',timeout:30000});
  if(firstVisit){
    await dialog.waitFor({state:'visible',timeout:30000});
    assert.equal(await welcome.count(),1);
    await welcome.click();
    await dialog.waitFor({state:'hidden'});
    await page.waitForFunction(persistedWelcomeDismissed);
  }else{
    assert.equal(await page.evaluate(persistedWelcomeDismissed),true,'welcome dismissal lost');
    await dialog.waitFor({state:'hidden'});
  }
}
// Exercise the actual insert/reopen flow and the two unit-correct economics presets.
async function checkCostFigureHistory(page,w){
  await page.locator('#editor [data-act="insert-entry-figure"]').click();
  const d=page.locator('#editor #figureDialog');await d.waitFor({state:'visible'});
  for(let i=0;i<5;i++){const next=d.locator('#figureTutorial:not([hidden]) [data-figure-act="tutorial-next"]');if(!await next.isVisible())break;await next.click();}
  assert.equal(await d.locator('#figureTutorial:not([hidden])').count(),0);
  await d.locator('#figureCourse').selectOption('xijing');
  await d.locator('#figurePreset').selectOption('costs-seven');
  const load=d.locator('[data-figure-act="load-preset"]');
  await load.scrollIntoViewIfNeeded();
  if(w<=820){
    const fit=await d.evaluate(root=>{const canvas=root.querySelector('.figure-canvas-wrap'),side=root.querySelector('.figure-side'),button=root.querySelector('[data-figure-act="load-preset"]'),c=canvas.getBoundingClientRect(),s=side.getBoundingClientRect(),b=button.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return c.bottom<=s.top+1&&!!hit?.closest('[data-figure-act="load-preset"]');});
    assert.ok(fit,w+' canvas must not overlap the example controls');
  }
  await load.click();
  const labels=()=>d.locator('#figureObjects .figure-object em').allTextContents();
  assert.deepEqual(await labels(),['TFC','TVC','STC'],w+' total costs');
  assert.equal(await d.locator('#figureAxisY').inputValue(),'成本（元）');
  await d.locator('#figurePreset').selectOption('costs-seven-unit');
  page.once('dialog',dialog=>dialog.accept());await load.click();
  const unit=['AFC','AVC','SAC','SMC','M','H','E'];
  assert.deepEqual(await labels(),unit,w+' unit costs');
  assert.equal(await d.locator('#figureAxisY').inputValue(),'单位成本（元/件）');
  assert.equal(await d.locator('[data-figure-view="xmin"]').inputValue(),'0');
  assert.equal(await d.locator('[data-figure-view="xmax"]').inputValue(),'6');
  await d.locator('[data-figure-act="undo"]').click();
  assert.deepEqual(await labels(),['TFC','TVC','STC'],w+' undo cost curves');
  assert.equal(await d.locator('#figureAxisY').inputValue(),'成本（元）',w+' restored axis input');
  assert.equal(await d.locator('#figureStepX').inputValue(),'1');
  assert.equal(await d.locator('#figureScaleMode').inputValue(),'fit');
  await d.locator('[data-figure-act="redo"]').click();
  assert.deepEqual(await labels(),unit,w+' redo cost curves');
  assert.equal(await d.locator('#figureAxisY').inputValue(),'单位成本（元/件）');
  assert.ok(await d.locator('#figureCanvas').isVisible());
  assert.ok(await d.locator('#figureCanvas').evaluate(s=>!(/NaN|Infinity/.test(s.innerHTML))&&s.querySelectorAll('path').length>=4),w+' finite plotted lines');
  await d.locator('[data-figure-act="save"]').click();await d.waitFor({state:'detached'});
  const reopen=page.locator('#editor [data-act="edit-entry-figure"]').first();await reopen.click();await d.waitFor({state:'visible'});
  assert.deepEqual(await labels(),unit,w+' saved figure reopens');
  assert.equal(await d.locator('#figureAxisY').inputValue(),'单位成本（元/件）');
  await d.locator('[data-figure-act="cancel"]').click();await d.waitFor({state:'detached'});
  // The entry itself remains unsaved, and the network interception remains in place.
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
      await dismissWelcome(page,true);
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
        if(id==='editor'){
          await checkCostFigureHistory(page,w);
          // The real editor owns the generated figure. Inject only the fixture
          // image into its existing attachment field, then save via the real UI.
          const editor=page.locator('#editor');
          await editor.locator('#f-code').fill('QA-ATT-01');
          await editor.locator('#f-summary').fill('附件删除合成校验');
          await editor.locator('#blockEditors [data-key="original"] .b-md').fill('仅用于离线质检的题目');
          await editor.locator('#f-attachments').evaluate(field=>{
            const list=JSON.parse(field.value);list.push({label:'测试原图',block:'original',data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1MkAAAAASUVORK5CYII='});field.value=JSON.stringify(list);
          });
          await editor.locator('[data-act="save-entry"]').click();
          await editor.waitFor({state:'hidden',timeout:30000});
        }else await page.locator('#'+id+' [data-act="close-dialog"]').first().click();
      }
      // Real saved entry: delete only the fixture image, preserve the graph.
      const attachmentCard=page.locator('#entry-gaodai-QA-ATT-01'), attachmentButtons=attachmentCard.locator('[data-act="delete-entry-attachment"]');
      await attachmentButtons.first().waitFor({state:'visible'});assert.equal(await attachmentButtons.count(),2,w+' saved media controls');
      await assertLayout(page,w+' saved media');
      await attachmentCard.locator('.entry-attachment [data-act="delete-entry-attachment"]').click();
      await page.locator('#confirm[open]').waitFor({state:'visible'});
      assert.ok((await page.locator('#confirmBody').innerText()).includes('仅删除当前错题'));
      await page.locator('#confirmOk').click();
      await attachmentCard.locator('.entry-attachment').waitFor({state:'detached'});
      assert.equal(await attachmentButtons.count(),1);
      assert.equal(await attachmentCard.locator('.entry-figure').count(),1,w+' retained other media');
      // All 36 exact same-origin locale packs are independently verified
      // above. Exercise them through the public language selector and bank UI;
      // no references to private IIFE functions or state.
      const localeEvidence=[];
      const langs=['en','zh-TW','ja','ko','de','fr','es','pt','ru'];
      for(const lang of langs){
        await page.evaluate(()=>{location.hash='#/home'});
        await page.locator('#homeScreen').waitFor({state:'visible'});
        await page.locator('#homeScreen [data-act="open-language"]').click();
        const dialog=page.locator('#languageDialog[open]');await dialog.waitFor({state:'visible'});
        await dialog.locator('[data-act="set-language"][data-id="'+lang+'"]').click();
        await page.waitForFunction(l=>document.documentElement.lang===l,lang);
        await dialog.locator('[data-act="close-dialog"]').first().click();
        for(const subject of subjects){
          const sample=localeSamples[subject+':'+lang];
          await page.evaluate(route=>{location.hash='#/'+route},subject+'/bank');
          await page.waitForFunction(subject=>location.hash==='#/'+subject+'/bank'&&document.querySelector('#subjectNav [data-subject="'+subject+'"]')?.getAttribute('aria-current')==='page'&&!!document.querySelector('#main .bank-filters'),subject);
          // Search via the same DOM control and input event as a person.
          await page.locator('#searchInput').evaluate((el,q)=>{el.value=q;el.dispatchEvent(new Event('input',{bubbles:true}));},sample.query);
          const card=page.locator('#bank-'+sample.id);
          await card.waitFor({state:'visible',timeout:30000});
          await page.waitForFunction(({id,title})=>{const el=document.getElementById('bank-'+id);return !!el&&!el.querySelector('.bank-translation-status')&&el.querySelector('.bank-title')?.textContent.trim()===title},sample,{timeout:30000});
          const answerButton=card.locator('[data-act="toggle-bank-answer"]');if(await answerButton.getAttribute('aria-expanded')!=='true')await answerButton.click();
          await card.locator('.bank-answer').waitFor({state:'visible'});
          assert.ok(await card.locator('.bank-answer-text').innerText(),w+' locale answer '+lang);
          await page.locator('#searchInput').evaluate(el=>{el.value='';el.dispatchEvent(new Event('input',{bubbles:true}));});
          localeEvidence.push(subject+':'+lang);
        }
      }
      assert.equal(localeEvidence.length,localeCoverage.shardCount);
      assert.deepEqual(localeEvidence.sort(),Object.keys(localeCoverage.rows).sort());
      for(const lang of ['zh-CN','en','zh-TW','ja','ko','de','fr','es','pt','ru']){
        const guide=lang==='zh-CN'?'guide.html':'guide-'+lang+'.html';
        const resp=await page.goto(origin+'/'+guide,{waitUntil:'domcontentloaded'});
        assert.equal(resp.status(),200);
        const check=await page.evaluate(()=>({lang:document.documentElement.lang,digest:document.querySelector('meta[name="readme-sha256"]')?.content,external:[...document.querySelectorAll('a[href]')].filter(a=>a.hostname==='github.com').length,overflow:document.documentElement.scrollWidth>innerWidth+2,font:parseFloat(getComputedStyle(document.body).fontSize)}));
        assert.ok(check.lang===lang&&/^[a-f0-9]{64}$/.test(check.digest)&&check.external===1&&!check.overflow&&check.font===15,w+' guide '+lang);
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
      evidence.push({width:w,routes:routes.length,dialogs:4,legal:2,figureHistory:true,attachmentDelete:true,staticLocaleRows:localeCoverage.total,localizedGuides:10,blockedRequests:blocked.length});
      console.log(JSON.stringify(evidence.at(-1)));
    }
    console.log(JSON.stringify({closedExactBrowser:true,viewports:widths.length,routeChecks:widths.length*routes.length,authorizesDeployment:false,provesMainlandAcceptance:false}));
  }finally{if(browser)await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

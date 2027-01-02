'use strict';
const assert=require('node:assert/strict'),{start}=require('./serve-pages'),{launchChromium}=require('./browser');
const base='http://127.0.0.1:4296';
(async()=>{const srv=await start(4296);let b;
try{b=await launchChromium();for(const width of [1440,390]){
 const ctx=await b.newContext({viewport:{width,height:900},serviceWorkers:'block'});
 let unblock,hit;const paused=new Promise(r=>unblock=r),seen=new Promise(r=>hit=r);
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base)return r.abort();if(/^\/data\/bank(?:-|\.)/.test(u.pathname)){hit();await paused;}return r.continue()});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{if(location.protocol!=='http:')return;if(!localStorage.getItem('sanke-cuotiben-v1'))localStorage.setItem('sanke-cuotiben-v1',JSON.stringify({entries:{gaodai:[],shufen:[],jieji:[],xijing:[]},noteBooks:[],knowledgeNotes:[{id:"qa",title:"QA",body:"initial",updatedAt:"2027-01-01T00:00:00Z"}],kbSeeded:true,prefs:{lang:'zh-CN',theme:'auto',apiNoticeDismissed:true,figureTutorialSeen:true}}));});
 await p.goto(base+'/#/home',{waitUntil:'domcontentloaded'});await seen;
 const route=async(hash,view,subject)=>{await p.evaluate(h=>location.hash=h,hash);const selector={entries:'#main .page-title',shares:'#main .shortlink-page',overview:'#main .hero',notes:'#main .kb-page-head',final:'#main .final-page',guide:'#guide-details'}[view];await p.locator(selector).waitFor({timeout:8000});assert.equal(new URL(p.url()).hash,hash);};
 // Exact screenshot reproductions: guide must open, shares must render while bank request remains blocked.
 const homeGuide=p.locator('.home-foot .home-repo-link');await homeGuide.click();
 await p.locator('#readmeDialog[open] article').waitFor({timeout:8000});assert.equal(new URL(p.url()).hash,'#/home');
 await p.locator('#readmeDialog [data-act=close-dialog]').click();assert.equal(await p.locator('#readmeDialog[open]').count(),0);
 await route('#/gaodai/entries','entries','gaodai');await p.locator('#main .page-title').waitFor();
 await p.locator('[data-act=open-settings]:visible').first().click();await p.locator('[data-act=shortlink-open-manager]:visible').click();
 await p.locator('#main .shortlink-page').waitFor();
 // Subject jump from a global view is always a valid subject route.
 await p.locator('[data-act=nav-subject][data-subject=shufen]:visible').first().click();await p.locator('#main .hero').waitFor();assert.equal(new URL(p.url()).hash,'#/shufen/overview');
 await route('#/notes/kb','notes');await route('#/final/paper','final');await p.locator('[data-section=paper][aria-selected=true]').waitFor();
 await route('#/shares','shares');await p.locator('#main .shortlink-page').waitFor();
 await p.goBack();await p.locator('[data-section=paper][aria-selected=true]').waitFor();assert.equal(new URL(p.url()).hash,'#/final/paper');
 await p.goForward();await p.locator('#main .shortlink-page').waitFor();assert.equal(new URL(p.url()).hash,'#/shares');
 // Simulate a newer IndexedDB snapshot with obsolete route state, as another tab can write.
 // Real IndexedDB write and real storage event from another tab, never touching user data.
 const p2=await ctx.newPage();await p2.goto(base+'/#/gaodai/overview',{waitUntil:'domcontentloaded'});
 await p2.locator('#main .hero').waitFor();
 await p2.evaluate(async()=>{const remote=JSON.parse(localStorage.getItem('sanke-cuotiben-v1'));remote.activeView='overview';remote.activeSubject='gaodai';remote.rev=(remote.rev||0)+100;const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('sanke-cuotiben-store',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});await new Promise((resolve,reject)=>{const tx=db.transaction('state','readwrite');tx.objectStore('state').put({raw:JSON.stringify(remote),rev:remote.rev},'current');tx.oncomplete=resolve;tx.onerror=reject;});localStorage.setItem('sanke-cuotiben-meta-v2',JSON.stringify({backend:'idb',rev:remote.rev,at:Date.now()}));db.close();});
 await p.waitForTimeout(700);await p.locator('#main .shortlink-page').waitFor();assert.equal(new URL(p.url()).hash,'#/shares');await p2.close();
 // Guide and accessibility links don't mutate the route.
 await route('#/gaodai/guide','guide','gaodai');
 await p.locator('#guide-details [data-act=open-readme-guide]').click();await p.locator('#readmeDialog[open] article').waitFor({timeout:8000});assert.equal(new URL(p.url()).hash,'#/gaodai/guide');await p.locator('#readmeDialog [data-act=close-dialog]').click();
 await p.locator('a.skip').evaluate(x=>x.click());assert.equal(new URL(p.url()).hash,'#/gaodai/guide');
 await route('#/shares','shares');unblock();await p.waitForFunction(()=>window.__BANK_SOURCE__,{},{timeout:90000});await p.locator('#main .shortlink-page').waitFor();assert.equal(new URL(p.url()).hash,'#/shares');
 // Reload the share manager; new data must not redirect.
 await p.reload({waitUntil:'domcontentloaded'});await p.locator('#main .shortlink-page').waitFor({timeout:15000});assert.equal(new URL(p.url()).hash,'#/shares');
 // An obsolete bookmark must restore the current route and show the guide, not navigate away.
 await p.goto('about:blank');await p.goto(base+'/#readme-dialog',{waitUntil:'domcontentloaded'});await p.locator('#readmeDialog[open] article').waitFor({timeout:15000});assert.notEqual(new URL(p.url()).hash,'#readme-dialog');await p.locator('#readmeDialog [data-act=close-dialog]').click();
 assert.deepEqual(errors,[]);
 await ctx.close();console.log('slow bank, navigation, back/forward, IDB, guide, reload OK',width);
 }
}finally{if(b)await b.close();srv.close()}})().catch(e=>{console.error(e);process.exitCode=1});

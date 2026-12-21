'use strict';
const { futureExamDate } = require('./qa-calendar-fixtures');
/* 图形门禁：题库图、错题插图、模拟卷配图、缩放与教程重置。
 * 运行前：PORT=4199 node server.js
 */
const fs=require('fs'),path=require('path');
const {launchChromium}=require('./browser');
const ROOT=path.resolve(__dirname,'..');
const BASE=(process.env.PAGE_URL||'http://127.0.0.1:4199').replace(/\/$/,'')+'/';
const SHOT=path.join(ROOT,'debug');
const failures=[]; const results=[];
function check(ok,msg){if(!ok)failures.push(msg);}
const seed={entries:{gaodai:[],shufen:[],jieji:[],xijing:[]},prefs:{apiNoticeDismissed:true,figureTutorialSeen:true},finalExam:{date:futureExamDate(),duration:120,subject:'gaodai'}};
async function dismiss(page){
  await page.evaluate(()=>{const d=document.querySelector('#apiWelcomeDialog');if(d&&d.open)d.close();document.querySelectorAll('dialog[open]').forEach(x=>{if(x.id!=='editor'&&x.id!=='figureDialog')x.close();});});
}
async function dropTutorial(page){
  for(let i=0;i<5;i++){
    const t=page.locator('#figureTutorial:not([hidden]) [data-figure-act="tutorial-next"]');
    if(await t.count()){await t.first().click();await page.waitForTimeout(120);}else break;
  }
}
(async()=>{
 const browser=await launchChromium();
 for(const width of [390,768,1440]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  await ctx.addInitScript(s=>localStorage.setItem('sanke-cuotiben-v1',JSON.stringify(s)),seed);
  const page=await ctx.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/state',r=>r.abort());
  await page.goto(BASE+'#/gaodai/bank',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(900); await dismiss(page);
  await page.locator('.bank-item').first().waitFor({state:'visible',timeout:30000});
  await page.fill('#searchInput','化简下列二次曲线'); await page.click('button[data-act="nav-view"][data-view="bank"]'); await page.waitForTimeout(600);
  await page.evaluate(()=>document.querySelectorAll('.kb-answer-close').forEach(b=>b.click()));
  const card=page.locator('.bank-item .figure-card').first();
  await card.waitFor({state:'visible',timeout:30000});
  const box=await card.boundingBox(); const cardBox=await page.locator('.bank-item').first().boundingBox();
  check(!!box&&box.height>120,'bank '+width+': 图形高度过小');
  check(!!box&&!!cardBox&&box.width<=cardBox.width+1,'bank '+width+': 图形超出卡片');
  const raw=await page.locator('.bank-item .math-raw,.bank-item .temml-error').count(); check(raw===0,'bank '+width+': 存在未渲染公式');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth); check(overflow<=1,'bank '+width+': 横向溢出 '+overflow);
  results.push({face:'bank',width,box,overflow,raw});
  if(width!==1440){ await page.click('.bank-item [data-act="add-from-bank"]'); await page.waitForTimeout(400); await page.click('[data-act="insert-entry-figure"]'); await page.waitForTimeout(300);
   const inDialog=await page.evaluate(()=>!!document.querySelector('#editor[open] #figureDialog'));
   check(inDialog,'editor '+width+': 图形板没有进入弹窗 top layer');
   await dropTutorial(page);
   await page.click('[data-figure-tool="point"]');
   const canvas=page.locator('#figureCanvas'); const cb=await canvas.boundingBox();
   await page.mouse.click(cb.x+cb.width*0.45,cb.y+cb.height*0.4); await page.waitForTimeout(150); await page.click('[data-figure-act="save"]'); await page.waitForTimeout(350);
   check(await page.locator('.editor-figure').count()===1,'editor '+width+': 图形没有插入编辑器'); await page.click('[data-act="save-entry"]'); await page.waitForTimeout(600);
   check(await page.locator('.entry-figure .figure-card').count()>=1,'entry '+width+': 保存后没有图形');
   results.push({face:'entry',width,figures:await page.locator('.entry-figure .figure-card').count()});
   await page.screenshot({path:path.join(SHOT,'qa-figure-entry-'+width+'.png')});
   // paper figure
   await page.goto(BASE+'#/final',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(700); await dismiss(page); await page.click('[data-act="final-section"][data-section="paper"]'); await page.waitForTimeout(250); await page.click('[data-act="final-generate-paper"]'); await page.waitForTimeout(900); await page.click('.final-paper-item [data-act="final-paper-figure"][data-slot="question"]'); await page.waitForTimeout(300);
   await dropTutorial(page);
   await page.click('[data-figure-tool="point"]'); const cb2=await page.locator('#figureCanvas').boundingBox();
   await page.mouse.click(cb2.x+cb2.width*0.5,cb2.y+cb2.height*0.5); await page.waitForTimeout(150);
   await page.click('[data-figure-act="save"]'); await page.waitForTimeout(500);
   check(await page.locator('.final-paper-item .figure-card').count()>=1,'paper '+width+': 模拟卷没有配图');
   const po=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth); check(po<=1,'paper '+width+': 横向溢出 '+po);
   results.push({face:'paper',width,figures:await page.locator('.final-paper-item .figure-card').count(),overflow:po});
   await page.screenshot({path:path.join(SHOT,'qa-figure-paper-'+width+'.png')});
  }
  check(errors.length===0,'bank '+width+': 页面异常 '+errors.join(' | '));
  await ctx.close();
 }
 // 教程重置：设置按钮后，再打开图形板应重新出现提示
 const ctx=await browser.newContext({viewport:{width:390,height:900}}); await ctx.addInitScript(s=>localStorage.setItem('sanke-cuotiben-v1',JSON.stringify(s)),seed); const page=await ctx.newPage();
 await page.route('**/api/state',r=>r.abort());
 await page.goto(BASE+'#/gaodai/bank',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(700); await dismiss(page);
 await page.locator('[data-act="open-settings"]:visible').first().click(); await page.waitForTimeout(250);
 const reset=page.locator('[data-act="figure-tutorial-reset"]'); check(await reset.count()===1,'settings: 缺少恢复绘图提示按钮');
 if(await reset.count()){await reset.click();await page.waitForTimeout(200);}
 await page.evaluate(()=>{const d=document.querySelector('#settings');if(d&&d.open)d.close();});
 await page.fill('#searchInput','化简下列二次曲线'); await page.click('button[data-act="nav-view"][data-view="bank"]'); await page.waitForTimeout(500);
 await page.evaluate(()=>document.querySelectorAll('.kb-answer-close').forEach(b=>b.click()));
 await page.click('.bank-item [data-act="add-from-bank"]'); await page.waitForTimeout(300);
 await page.click('[data-act="insert-entry-figure"]'); await page.waitForTimeout(300);
 check(await page.locator('#figureTutorial:not([hidden])').count()===1,'tutorial: 重置后没有重新出现');
 await ctx.close();
 await browser.close();
 const report={ok:failures.length===0,failures,results,at:new Date().toISOString()};
 fs.mkdirSync(SHOT,{recursive:true}); fs.writeFileSync(path.join(SHOT,'qa-figure.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
 if(failures.length) process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
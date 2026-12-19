import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtemp, readFile, readdir, rm, stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve, join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright-core';

const origin = 'https://lanzaihua.github.io';
const build = resolve(process.env.NOTEBOOK_BUILD_DIR || 'dist-notebook-formal');
const mime = {html:'text/html; charset=utf-8',json:'application/json',js:'text/javascript',mjs:'text/javascript',woff:'font/woff',woff2:'font/woff2',svg:'image/svg+xml',png:'image/png',webp:'image/webp',jpg:'image/jpeg'};
async function files(dir, prefix=''){
 const out = new Map();
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const url = prefix+'/'+entry.name;
  if(entry.isDirectory()) for(const [k,v] of await files(join(dir,entry.name),url)) out.set(k,v);
  else if(entry.isFile()) out.set(url,join(dir,entry.name));
 }
 return out;
}
test('actual browser downloads PDF and Word from the formal candidate without leaving the site', {timeout:300000}, async t=>{
 const available = await files(build);
 const output = await mkdtemp(join(tmpdir(),'notebook-browser-export-'));
 t.after(()=>rm(output,{recursive:true,force:true}));
 const browser = await chromium.launch({executablePath:process.env.NOTEBOOK_BROWSER_BIN,args:['--disable-dev-shm-usage']});
 t.after(()=>browser.close());
 const failed=[];
 for(const width of [1440,390]){
  const context = await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'});
  await context.route('**/*',async route=>{
   const u = new URL(route.request().url());
   const file = u.origin===origin && available.get(u.pathname==='/'?'/index.html':u.pathname);
   if(!file) return route.abort();
   return route.fulfill({path:file,contentType:mime[file.split('.').at(-1)] || 'application/octet-stream'});
  });
  const p=await context.newPage();
  p.setDefaultTimeout(12000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/');
  await p.locator('[data-mode=guest]').click();
  const welcome=p.locator('#apiWelcomeDialog[open] [data-act=dismiss-api-welcome]');
  if(await welcome.first().waitFor({timeout:1500}).then(()=>true,()=>false)) await welcome.first().click();
  await p.goto(origin+'/#/final/paper');
  const act=name=>p.locator('[data-act="'+name+'"]:visible').first();
  await p.waitForFunction(() => ['gaodai','shufen','jieji','xijing'].every(
    id => Array.isArray(window.__BANKS__?.[id]?.items) && window.__BANKS__[id].items.length
  ), undefined, {timeout:30000});
  await act('final-generate-paper').click();
  await p.locator('.final-paper-item').first().waitFor();

  let mixed=false;
  if (width===1440) try {
   const item=p.locator('.final-paper-item').first();
   await item.locator('[data-paper-image]').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAADAAAAAZCAIAAAD4wzouAAAAmUlEQVR4nM3XQQ6AIAxE0WK4/5VxMUQRJ4jQUv6K5UsmXRBSSrJThzegbhdQCPkRXRkiBQW5gSrHlQPoTSnvaimootD7XgTqoSBbUHsdmhVogIL0Qf3r0DRBkxSkABpehzYF0qWgQZDKOrTfIDsK6gVZrEP7Bi2joBbIeh0aB7lQ0AO0eB1a3IeC6snc/yA3yJ2C8q9jE42InF+FK1mzJ1m9AAAAAElFTkSuQmCC','base64')});
   await item.locator('img[alt="插入图片"][src^="data:image/jpeg"]').waitFor();
   await item.locator('[data-act="final-paper-draw-toggle"]').click();
   const pad=item.locator('canvas[data-paper-canvas]');
   await pad.scrollIntoViewIfNeeded();
   const pos=await pad.boundingBox();
   assert.ok(pos && pos.width>=60 && pos.height>=30);
   await p.mouse.move(pos.x+10,pos.y+10);
   await p.mouse.down();
   await p.mouse.move(pos.x+45,pos.y+20,{steps:5});
   await p.mouse.up();
   await item.locator('[data-paper-draw-preview] img[src^="data:image/png"]').waitFor();
   mixed=true;
   console.log(JSON.stringify({width,phase:'jpg and drawn png preview verified'}));
  } catch(e) {
   console.log(JSON.stringify({width,phase:'mixed-image setup failed',error:String(e).split('\n')[0]}));
   failed.push(width+' mixed-image: '+String(e).split('\n')[0]);
  }

  try {
  await act('final-export-pdf').click();
  const dialog=p.locator('#paperPrintDialog[open]');
  const frame=dialog.frameLocator('iframe');
  await frame.locator('.q').first().waitFor();
  await dialog.locator('[data-paper-download-prepare]').click();
  const link=dialog.locator('[data-paper-download-link]');
  await link.waitFor({timeout:45000});
  const [pdf]=await Promise.all([p.waitForEvent('download'),link.click()]);
  assert.match(pdf.suggestedFilename(),/\.pdf$/i);
  const pdfFile=join(output,width+'.pdf');
  await pdf.saveAs(pdfFile);
  assert.equal((await readFile(pdfFile)).subarray(0,8).toString(),'%PDF-1.4');
  const meta=execFileSync('pdfinfo',[pdfFile],{encoding:'utf8'});
  const pages=Number(meta.match(/^Pages:\s+(\d+)/m)?.[1]);
  assert.ok(pages>=3,'PDF should include separate exam, answer and rubric pages');
  execFileSync('pdftoppm',['-f','1','-l',String(pages),'-r','36','-png',pdfFile,join(output,width+'-render')],{timeout:30000});
  assert.equal((await readdir(output)).filter(x=>x.startsWith(width+'-render-') && x.endsWith('.png')).length,pages);
  console.log(JSON.stringify({width,format:'PDF',bytes:(await stat(pdfFile)).size,pages}));
  } catch(e) {
   const status=await p.locator('[data-paper-print-status]').textContent({timeout:1500}).catch(()=>null);
   console.log(JSON.stringify({width,format:'PDF',stage:'failed',status,error:String(e).split('\n')[0]}));
   failed.push(width+' PDF: '+String(e).split('\n')[0]);
  } finally {
   const close=p.locator('#paperPrintDialog[open] [data-paper-print-close]');
   if(await close.isVisible()) await close.click();
  }
  try {
  const [word]=await Promise.all([p.waitForEvent('download'),act('final-export-docx').click()]);
  assert.match(word.suggestedFilename(),/\.docx$/i);
  const doc=join(output,width+'.docx');
  await word.saveAs(doc);
  execFileSync('unzip',['-tq',doc]);
  const xml=execFileSync('unzip',['-p',doc,'word/document.xml'],{encoding:'utf8',maxBuffer:20*1024*1024});
  assert.match(xml,/参考答案与解析/);
  assert.match(xml,/评分标准/);
  if(mixed){
   const contents=execFileSync('unzip',['-p',doc,'[[]Content_Types].xml'],{encoding:'utf8'});
   const members=execFileSync('unzip',['-Z1',doc],{encoding:'utf8'});
   assert.match(contents,/<Default Extension="jpg" ContentType="image\/jpeg"\/>/);
   assert.match(contents,/<Default Extension="png" ContentType="image\/png"\/>/);
   assert.match(members,/word\/media\/image[0-9]+\.jpg/);
   assert.match(members,/word\/media\/image[0-9]+\.png/);
  }
  assert.equal(context.pages().length,1);
  assert.equal(p.url(),origin+'/#/final/paper');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({width,format:'DOCX',bytes:(await stat(doc)).size,mixedImages:mixed}));
  } catch(e) {
   console.log(JSON.stringify({width,format:'DOCX',stage:'failed',error:String(e).split('\n')[0]}));
   failed.push(width+' DOCX: '+String(e).split('\n')[0]);
  }
  await context.close();
 }
 assert.deepEqual(failed,[]);
});

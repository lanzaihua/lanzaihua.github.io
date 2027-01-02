const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{start}=require('./serve-pages'),{launchChromium}=require('./browser');
const canonical=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/js/48-changelog.js'),'utf8').match(/var UPDATE_LOG = (\[[\s\S]*?\n\]);/)[1])[0];
const localeFiles=Object.keys(require('./guide-locales.json')).filter(l=>l!=='zh-CN');
(async()=>{const base='http://127.0.0.1:4292',srv=await start(4292);let b;try{b=await launchChromium();let count=0;
for(const width of [390,1440])for(const l of localeFiles){
const ctx=await b.newContext({viewport:{width,height:900},serviceWorkers:'block'});await ctx.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(({l,x})=>{if(!localStorage.getItem('sanke-cuotiben-v1'))localStorage.setItem('sanke-cuotiben-v1',JSON.stringify({entries:{gaodai:[],shufen:[],jieji:[],xijing:[]},noteBooks:[],knowledgeNotes:[{id:"qa",title:"QA",body:"initial",updatedAt:"2027-01-01T00:00:00Z"}],kbSeeded:true,prefs:{lang:l,theme:'auto',apiNoticeDismissed:true,figureTutorialSeen:true}}));}, {l,x:canonical});
await p.goto(base+'/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1300);
await p.locator('[data-act=open-notifications]:visible').first().click({timeout:15000});
const expected=JSON.parse(fs.readFileSync(path.join(__dirname,'../changelog/'+l+'.json'),'utf8')).logs[0];
const row=p.locator('.notif-item').filter({has:p.locator('.notif-item-title').filter({hasText:expected.title})});
await row.waitFor({timeout:15000});await row.locator('.notif-item-title').click();
assert.equal(await row.locator('.notif-update-item').count(),canonical.notifyItems.length);
const norm=s=>s.replace(/\s+/g,' ').trim();const groups=await row.locator('.notif-update-group').allTextContents(),texts=await row.locator('.notif-update-text').allTextContents();assert.deepEqual(groups.map(norm),expected.items.map(x=>norm(x.group)),l+' every notification group');assert.deepEqual(texts.map(norm),expected.items.map(x=>norm(x.text)),l+' every notification text');
assert(await row.locator('.notif-item-title').getAttribute('data-no-i18n')!==null);
assert.deepEqual(errors,[]);count++;console.log(width,l,'OK');await ctx.close();
}
console.log(JSON.stringify({realBrowser:true,notificationCases:count,externalRequestsBlocked:true}));}finally{if(b)await b.close();srv.close()}})().catch(e=>{console.error(e);process.exitCode=1});

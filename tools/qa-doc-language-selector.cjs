const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),{start}=require('./serve-pages'),{launchChromium}=require('./browser');
const locales=Object.keys(require('./guide-locales.json'));
const fs=require('node:fs');const source=fs.readFileSync(path.resolve(__dirname,'../src/js/48-changelog.js'),'utf8');const canonical=JSON.parse(source.match(/var UPDATE_LOG = (\[[\s\S]*?\n\]);/)[1]);const expectedCount=canonical.reduce((n,log)=>n+log.items.length,0);
(async()=>{const base='http://127.0.0.1:4291',srv=await start(4291);let b;try{b=await launchChromium();let count=0;
for(const offline of [false,true])for(const width of [390,1440]){
const ctx=await b.newContext({viewport:{width,height:900},serviceWorkers:'block'});let external=0;
await ctx.route('**/*',r=>{const url=new URL(r.request().url());if(url.origin===base||url.protocol==='file:')return r.continue();external++;return r.abort();});
const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{if(!localStorage.getItem('sanke-cuotiben-v1'))localStorage.setItem('sanke-cuotiben-v1',JSON.stringify({entries:{gaodai:[],shufen:[],jieji:[],xijing:[]},noteBooks:[],knowledgeNotes:[{id:"qa",title:"QA",body:"initial",updatedAt:"2027-01-01T00:00:00Z"}],kbSeeded:true,prefs:{lang:'zh-CN',theme:'auto',apiNoticeDismissed:true,figureTutorialSeen:true}}));});
await p.goto(offline?pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href:base+'/',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(1500);
await p.locator('[data-act=open-changelog]:visible').first().click({timeout:15000});
for(const l of locales){await p.locator('#changelogDialog [data-act=close-dialog]').click();await p.locator('[data-act=open-language]:visible').first().click();await p.locator('#languageDialog [data-act=set-language][data-id="'+l+'"]').click();await p.locator('#languageDialog [data-act=close-dialog]').click();await p.locator('[data-act=open-changelog]:visible').first().click();await p.locator('#changelogBody .changelog-recent').waitFor({timeout:15000});assert.equal(await p.locator('#changelogBody .changelog-list li').count(),expectedCount);assert.equal(await p.locator('#changelogLocale').count(),0);assert.equal(await p.locator('html').getAttribute('lang'),l);assert(await p.evaluate(()=>{const x=document.querySelector('#changelogBody');return x.scrollWidth<=x.clientWidth+1}));count++;}
const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('sanke-cuotiben-v1')).prefs.lang);assert.equal(stored,locales.at(-1));assert.deepEqual(errors,[]);await ctx.close();console.log(offline?'offline':'Pages',width,'10 locales OK; global language follows settings; external blocked:',external);
}
console.log(JSON.stringify({realBrowser:true,languageSwitchCases:count,offline:true,globalPreferenceFollowed:true}));}finally{if(b)await b.close();srv.close()}})().catch(e=>{console.error(e);process.exitCode=1});

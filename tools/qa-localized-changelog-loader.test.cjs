const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('src/js/48-changelog.js','utf8');
test('version-pinned localized loader rejects stale data and permits retry',async()=>{
 const l='en',good=JSON.parse(fs.readFileSync('changelog/en.json'));let n=0,refresh=0;
 const body={innerHTML:'',scrollTop:0},dlg={open:true,querySelector:()=>null};let response={...good,pin:'stale'};
 const sandbox={state:{prefs:{lang:l}},PAGES:true,BUILTIN_CHANGELOG_PIN:good.pin,BUILTIN_CHANGELOG:{},qs:id=>id==='#changelogDialog'?dlg:id==='#changelogBody'?body:null,document:{addEventListener(){}},fetch:async(url)=>{assert(url.includes(good.pin));n++;return{ok:true,json:async()=>response}},esc:String,renderInline:String};vm.createContext(sandbox);vm.runInContext(source,sandbox);
 sandbox.changelogRefreshLocale=()=>{refresh++;body.innerHTML=sandbox.updateLogHtml()};
 assert.match(sandbox.updateLogHtml(),/Loading release notes/);
 await new Promise(r=>setImmediate(r));assert.match(body.innerHTML,/Retry/);assert.equal(n,1);assert.equal(sandbox.BUILTIN_CHANGELOG.en,undefined);
 response=structuredClone(good);response.logs[0].items.pop();delete sandbox.changelogWait.en;sandbox.updateLogHtml();await new Promise(r=>setImmediate(r));assert.equal(n,2);assert.match(body.innerHTML,/Retry/);assert.equal(sandbox.BUILTIN_CHANGELOG.en,undefined);response=good;delete sandbox.changelogWait.en;sandbox.updateLogHtml();await new Promise(r=>setImmediate(r));assert.equal(n,3);assert.equal(sandbox.BUILTIN_CHANGELOG.en.length,good.logs.length);assert(body.innerHTML.includes(good.logs[0].title));assert.equal(refresh,3);
});

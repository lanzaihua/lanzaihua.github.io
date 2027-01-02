const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
const canonical=JSON.parse(read('src/js/48-changelog.js').match(/var UPDATE_LOG = (\[[\s\S]*?\n\]);/)[1]);
const localeFiles=Object.keys(require('./guide-locales.json')).filter(l=>l!=='zh-CN');
function sandbox(){
 let pending=[];
 const c={state:{prefs:{lang:'en'}},ui:{notifOpen:{a:true}},UPDATE_LOG:canonical,changelogLocalizedLog:l=>JSON.parse(read('changelog/'+l+'.json')).logs,changelogLoad:l=>pending.push(l),qs:()=>null,qsa:()=>[],esc:String,attr:String,pad:n=>String(n),formatDate:()=>'',renderInline:String,document:{addEventListener(){}},pending};
 vm.createContext(c);vm.runInContext(read('src/js/55-notifications.js'),c);return c;
}
function note(row,summary=canonical[0].summary){
 let x=canonical[0];return{id:'a',title:'网页已更新 · '+x.date+' · '+x.title,body:'版本：'+x.date+' · '+x.title+'\n'+summary+'\n\n本次更新内容：\n1. 【'+row.group+'】'+row.text,kind:'update',read:true,time:'2027-01-02T00:00:00Z',updateItems:x.items,updateSignature:'sent'};
}
test('all nine translations preserve exactly the original one-row receipt, signature and read state',()=>{
 const c=sandbox(),n=note(canonical[0].items[4]),before=JSON.stringify(n);for(const l of localeFiles){c.state.prefs.lang=l;const html=c.notificationItemHtml(n),expected=c.changelogLocalizedLog(l)[0];assert(html.includes(expected.title));assert(html.includes(expected.summary));assert(html.includes(expected.items[4].text));for(let i=0;i<expected.items.length;i++)if(i!==4)assert(!html.includes(expected.items[i].text));assert.equal((html.match(/notif-update-item"/g)||[]).length,1);assert.equal(JSON.stringify(n),before);assert(html.includes('data-no-i18n'));}});
test('unknown title, partial rows and mismatched summary are never substituted or expanded',()=>{
 const c=sandbox(),n=note({group:'笔记保存',text:'历史短文'},'旧摘要');const html=c.notificationItemHtml(n);assert(html.includes('历史短文'));assert(html.includes('旧摘要'));assert(!html.includes(c.changelogLocalizedLog('en')[0].items[4].text));
 n.title='网页已更新 · 2027-01-02 · 自定义标题';assert(c.notificationItemHtml(n).includes(n.title));
});
test('missing localized shard triggers only the existing version-pinned loader, leaves receipt untouched',()=>{const c=sandbox(),n=note(canonical[0].items[0]),before=JSON.stringify(n);c.changelogLocalizedLog=()=>null;assert(c.notificationItemHtml(n).includes(n.title));assert.deepEqual(c.pending,['en']);assert.equal(JSON.stringify(n),before);});

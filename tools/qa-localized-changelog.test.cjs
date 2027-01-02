const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {loadLocalizedChangelog}=require('./build-localized-changelog');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),canonical=read('src/js/48-changelog.js');
test('all localized changelogs are pinned to same 38 dates, 587 items and original group identity',()=>{
 const data=loadLocalizedChangelog(root,canonical),pin=crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
 assert.equal(Object.keys(data).length,9);
 for(const [l,logs] of Object.entries(data)){
  assert.equal(logs.length,38);assert.equal(logs.reduce((n,x)=>n+x.items.length,0),587);
  const file='changelog/'+l+'.json',a=JSON.parse(read(file));assert.equal(a.pin,pin);assert.deepEqual(a.logs,logs);assert.equal(read(file),read('dist-pages/'+file));
  const md=read('README.'+l+'.md');for(const log of logs){assert(md.includes(log.date));for(const row of log.items)assert(md.includes('| **'+row.group+'** | '+row.text+' |'),l+' '+log.date+' '+row.group);}
 }
 assert(read('dist/index.html').includes('BUILTIN_CHANGELOG_PIN='+JSON.stringify(pin)));
 assert(read('dist-pages/index.html').includes('BUILTIN_CHANGELOG={}'));
});
test('reject mismatched historical dates or group inventories',()=>{
 assert.throws(()=>loadLocalizedChangelog(root,canonical.replace('"date": "2027-01-02"','"date": "2027-01-03"')),/date/);
});

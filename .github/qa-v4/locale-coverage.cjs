'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const subjects=['gaodai','shufen','jieji','xijing'],langs=['en','zh-TW','ja','ko','de','fr','es','pt','ru'];
const floors={gaodai:188,shufen:49,jieji:41,xijing:51};
const fields=['id','subject','chapter','type','templateId','pointKeys','title','question','answer','solution','standardSolution','detailedAnalysis','verification','pitfalls','points','tags','source','templateTitle','examOrigin','options','correct','category','difficulty'];
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function inspectCoverage(read){
 const html=read('index.html').toString('utf8'),literal=html.match(/window\.__NOTEBOOK_STATIC_BANK_LOCALES__=(\{[^\n]*?\});/g);assert.equal(literal?.length,1,'exactly one embedded locale manifest');
 const m=JSON.parse(literal[0].slice('window.__NOTEBOOK_STATIC_BANK_LOCALES__='.length,-1));assert.equal(m.version,1);
 assert.deepEqual(Object.keys(m.shards).sort(),subjects.flatMap(s=>langs.map(l=>s+':'+l)).sort(),'complete exact 36 shard keys');
 const counts={},rows={};
 for(const subject of subjects){
  const bank=JSON.parse(read('data/bank-'+subject+'.json'));assert(Array.isArray(bank.items));const canonical=new Map(bank.items.map(x=>[x.id,x]));assert.equal(canonical.size,bank.items.length);
  let cohort;
  for(const lang of langs){
   const key=subject+':'+lang,p=m.shards[key];assert.equal(p.file,subject+'-'+lang+'.json');
   assert(Number.isSafeInteger(p.count)&&p.count>=floors[subject]&&p.count<=canonical.size,'regressed coverage '+key);
   const bytes=read('data/bank-locales/'+p.file);assert.equal(bytes.length,p.bytes,'size '+key);assert.equal(hash(bytes),p.sha256,'digest '+key);
   const pack=JSON.parse(bytes);assert.equal(pack.version,1);assert.equal(pack.subject,subject);assert.equal(pack.lang,lang);assert(pack.rows&&!Array.isArray(pack.rows)&&typeof pack.rows==='object');
   const ids=Object.keys(pack.rows).sort();assert.equal(ids.length,p.count);
   if(cohort)assert.deepEqual(ids,cohort,'different canonical cohorts across languages '+key);else cohort=ids;
   for(const id of ids){const item=canonical.get(id),record=pack.rows[id];assert(item&&item.subject===subject,'unknown canonical '+id);
    const src=JSON.stringify(Object.fromEntries(fields.filter(k=>Object.hasOwn(item,k)).map(k=>[k,item[k]])));
    assert.equal(record.sourceSha256,hash(src),'source drift '+id+' '+key);
    const v=record.view;assert(v&&typeof v==='object'&&!Array.isArray(v),'view missing '+id);
    for(const f of ['title','question','answer','standardSolution','detailedAnalysis'])if(item[f]!==undefined)assert(typeof v[f]==='string'&&v[f].trim(),'missing '+f+' '+id+' '+key);
    if(Array.isArray(item.solution)&&item.solution.length)assert(Array.isArray(v.solution)&&v.solution.length>0,'missing solution '+id+' '+key);
    if(Array.isArray(item.options)&&item.options.length)assert(Array.isArray(v.options)&&v.options.length===item.options.length&&v.options.every((x,i)=>x.key===item.options[i].key),'option drift '+id+' '+key);
   }
   rows[key]=p.count;
  }
  counts[subject]=cohort.length;
 }
 return {counts,rows,shardCount:Object.keys(rows).length,total:Object.values(rows).reduce((a,b)=>a+b,0)};
}
function inspectDirectory(root){return inspectCoverage(rel=>fs.readFileSync(path.join(root,rel)));}
module.exports={inspectCoverage,inspectDirectory,subjects,langs,floors};
if(require.main===module)console.log(JSON.stringify(inspectDirectory(path.resolve(process.argv[2]))));

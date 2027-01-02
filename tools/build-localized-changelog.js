'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const locales=require('./guide-locales.json');
function loadLocalizedChangelog(root,source){
 const raw=source.match(/var UPDATE_LOG = (\[[\s\S]*?\n\]);/);
 assert(raw,'canonical update log not found');
 const original=JSON.parse(raw[1]),result={};
 for(const l of Object.keys(locales)){
  if(l==='zh-CN')continue;
  const text=fs.readFileSync(path.join(root,'CHANGELOG.'+l+'.md'),'utf8');
  const parts=text.split(/^## (.*)$/m),logs=[];
  assert.equal((parts.length-1)/2,original.length,l+' version count');
  for(let i=0;i<original.length;i++){
   const title=parts[2*i+1],body=parts[2*i+2],origin=original[i];
   const date=body.match(/^\d{4}-\d{2}-\d{2}$/m)?.[0];
   assert.equal(date,origin.date,l+' date');
   const rows=Array.from(body.matchAll(/^- \*\*(.*?)\*\*\s*[—。–:：-]\s*(.*?)$/gm),m=>({group:m[1],text:m[2]}));
   assert.equal(rows.length,origin.items.length,l+' '+date+' item count');
   const groupToTranslation=new Map(),translationToGroup=new Map();
   origin.items.forEach((z,j)=>{
    const y=rows[j];assert(y.group&&y.text);
    if(groupToTranslation.has(z.group))assert.equal(groupToTranslation.get(z.group),y.group);
    if(translationToGroup.has(y.group))assert.equal(translationToGroup.get(y.group),z.group);
    groupToTranslation.set(z.group,y.group);translationToGroup.set(y.group,z.group);
   });
   const summary=body.split(/\r?\n/).filter(line=>line.trim()&&!/^(?:\d{4}-\d{2}-\d{2}|\*\*|- |<|<!--)/.test(line)).join(' ').trim();
   assert(summary,l+' '+date+' summary');
   logs.push({date,title,summary,items:rows});
  }
  result[l]=logs;
 }
 return result;
}
module.exports={loadLocalizedChangelog};

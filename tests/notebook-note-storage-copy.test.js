'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const shell=fs.readFileSync('src/js/15-shell.js','utf8'),notes=fs.readFileSync('src/js/49-notes.js','utf8');
const start=shell.indexOf('function notebookStorageHint('),end=shell.indexOf('function setNotebookStorageHint(',start);
function copy({account,consent}){
 const ctx={PAGES:true,notebookAccountModeAvailable:()=>account,hidePagesLocalBanner:()=>consent};
 vm.runInNewContext(shell.slice(start,end),ctx);
 return ctx.notebookStorageHint('notes');
}
test('saved notes show account sync only when the current workspace has consent',()=>{
 assert.match(copy({account:true,consent:true}),/符合大小限制时同步到当前账号/);
 assert.match(copy({account:true,consent:false}),/确认开启云同步后/);
 assert.doesNotMatch(copy({account:false,consent:false}),/同步|账号/);
});
test('the empty/import and notebook editor views use the shared live-refresh storage hint',()=>{
 assert.equal((notes.match(/data-notebook-storage-hint="notes"/g)||[]).length,2);
 assert.doesNotMatch(notes,/导入的页面只保存在本机|笔记只保存在本机/);
 assert.match(shell,/qsa\('\[data-notebook-storage-hint\]'\)\.forEach/);
});

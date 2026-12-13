'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const shell=read('src/js/15-shell.js');
function home(PAGES,adapter){
 const node={textContent:''};
 const scope={PAGES,window:{__NOTEBOOK_CLOUD_MIGRATION__:adapter},qs:id=>id==='#homeFootNote'?node:null,renderHomeClock(){}};
 vm.runInNewContext(shell.slice(shell.indexOf('function notebookAccountModeAvailable()'),shell.indexOf('function renderHome()'))+
  shell.slice(shell.indexOf('function renderHome()'), shell.indexOf('  var inv =',shell.indexOf('function renderHome()')))+'}',scope);
 scope.renderHome();
 return node.textContent;
}
test('homepage describes the actual mode, without promising sync when it is off',()=>{
 assert.match(home(true),/只保存在本机/);
 assert.match(home(true,{onboardingEnabled:false}),/只保存在本机/);
 assert.match(home(true,{onboardingEnabled:true}),/登录并确认后可同步/);
 assert.match(home(false,{onboardingEnabled:true}),/本机浏览器，可在设置里导出或连接同步/);
});
test('repository documentation distinguishes public frontend, candidate backend and isolated pilots',()=>{
 const docs=read('docs/RELEASE.md'),readme=read('README.md'),history=read('docs/dynamic-site-feasibility.md');
 assert.match(docs,/Cloudflare 账号与云同步后端[\s\S]*候选，未在正式站开放/);
 assert.match(docs,/不替换主站域名/);
 assert.match(readme,/独立试点，不默认开放/);
 assert.match(history,/当时记录的前置条件（非当前发布清单）/);
});
test('a newly seeded guide uses local by default, but does not deny opt-in cloud syncing',()=>{
 const s=read('src/js/51-knowledge.js');
 assert.match(s,/内容默认在本机保存[^。]+。如果你所在的版本已开放云同步，需登录并确认开启后才会同步/);
});

test('public signup instructions explain the normal form without pilot wording',()=>{
 const readme=read('README.md');
 const docs=read('docs/cloudflare-notebook-preview.md');
 const ui=read('src/js/05-notebook-cloud-pilot.js');
 const copy=readme.split('## 动态错题本候选：')[1].split('## 快速开始')[0];
 assert.match(copy,/注册开放后[^。]*填写用户名并设置密码/);
 assert.match(docs,/开放后，从主站选择「注册账号」，填写用户名并设置密码/);
 assert.match(ui,/已有账号可登录，也可以继续本机使用。':'新用户可选择「注册账号」，填写用户名并设置密码。/);
 for(const text of [copy,docs,ui])assert.doesNotMatch(text,/邀请码|一次性注册码|邀请注册|真人验证|人机验证/);
});

'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const shell=read('src/js/15-shell.js');
function home(PAGES,adapter,consent=false){
 const node={textContent:'',dataset:{}};
 const scope={PAGES,notebookAutoHasWorkspaceConsent:()=>consent,window:{__NOTEBOOK_CLOUD_MIGRATION__:adapter},qs:id=>id==='#homeFootNote'?node:null,renderHomeClock(){}};
 vm.runInNewContext(shell.slice(shell.indexOf('function notebookAccountModeAvailable()'),shell.indexOf('function renderHome()'))+
  shell.slice(shell.indexOf('function hidePagesLocalBanner()'),shell.indexOf('function refreshNotebookStorageSurface()'))+
  shell.slice(shell.indexOf('function renderHome()'), shell.indexOf('  var inv =',shell.indexOf('function renderHome()')))+'}',scope);
 scope.renderHome();
 return node.textContent;
}
test('homepage describes the actual mode, without promising sync when it is off',()=>{
 assert.match(home(true),/只保存在本机/);
 assert.match(home(true,{onboardingEnabled:false}),/只保存在本机/);
 assert.match(home(true,{onboardingEnabled:true}),/登录并确认后可同步/);
 assert.match(home(false),/本机浏览器，可在设置里导出或连接同步/);
 assert.match(home(false,{onboardingEnabled:true}),/本机浏览器，可在设置里导出或连接同步/);
 assert.match(home(true,{onboardingEnabled:true},true),/已开启云同步/);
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

test('onboarding displays registration only when explicitly enabled by the adapter',async()=>{
 const source=read('src/js/05-notebook-cloud-pilot.js');
 const begin=source.indexOf('async function bootNotebookCloudPilot()');
 const end=source.indexOf('// Read the guest workspace',begin);
 assert.ok(begin>=0 && end>begin);
 for(const [flag,enabled] of [[true,true],[false,false],[undefined,false],['true',false]]){
  let body;
  const a={onboardingEnabled:true,hasSession:async()=>false,rollout:'fixture',...(flag===undefined?{}:{registrationEnabled:flag})};
  const ctx={state:{activeView:'home'},window:{},document:{querySelector:()=>null},safeStorage:{get:()=>null},
   notebookCloudPilotAvailable:()=>a,notebookPilotHasLocal:()=>false,notebookPilotDialog:(_kind,_name,html)=>{body=html;return null;}};
  vm.runInNewContext(source.slice(begin,end),ctx);
  await ctx.bootNotebookCloudPilot();
  assert.equal(body.includes('data-mode="register"'),enabled);
  assert.equal(body.includes('填写用户名并设置密码'),enabled);
  assert.match(body,/data-mode="login"/);
 }
});

test('settings only offers new account binding when registration is explicitly on',async()=>{
 const source=read('src/js/05-notebook-cloud-pilot.js');
 const begin=source.indexOf('async function notebookCloudBindings(notice)'),end=source.indexOf('function notebookOfflineWorkspaceControls()',begin);
 assert.ok(begin>=0&&end>begin);
 for(const [flag,on] of [[true,true],[false,false],[undefined,false],[null,false],[1,false],['true',false],['false',false]]){
  const a={takeBindingReturn(){},...(flag===undefined?{}:{registrationEnabled:flag})};
  let markup;
  const env={notebookCloudPilotAvailable:()=>a,notebookPilotDialog:(_kind,_title,html)=>{markup=html;return null;}};
  vm.runInNewContext(source.slice(begin,end),env);
  await env.notebookCloudBindings();
  assert.equal(markup.includes('data-bind-register'),on);
  assert.match(markup,/data-bind-other/);
 }
});
test('disabled or malformed registration does not flush, pause or log out the current workspace',async()=>{
 const source=read('src/js/05-notebook-cloud-pilot.js');
 const begin=source.indexOf('async function notebookCloudSwitchAccount(input,propagate)'),end=source.indexOf('function notebookAutoCopy(',begin);
 assert.ok(begin>=0&&end>begin);
 for(const flag of [false,undefined,null,1,'true','false',true]){
  const steps=[];
  const a={registrationEnabled:flag,logout:async()=>steps.push('logout'),beginAuth:async x=>steps.push(x.mode)};
  const env={notebookCloudPilotAvailable:()=>a,window:{__NOTEBOOK_LOCAL_WORKSPACE__:{scope:'fake',clear:()=>{steps.push('clear');return true;}}},
   navigator:{onLine:true},notebookFlushForWorkspaceChange:async()=>steps.push('flush'),notebookAutoOwner:()=>null,
   notebookPauseForWorkspaceChange:()=>steps.push('pause'),notebookInvalidateDraftForWorkspaceChange:()=>steps.push('draft-invalidate'),toast:x=>steps.push(x)};
  vm.runInNewContext(source.slice(begin,end),env);
  if(flag===true){
   await env.notebookCloudSwitchAccount({mode:'register',intent:'bind-account'},true);
   assert.deepEqual(steps,['flush','clear','pause','logout','register','draft-invalidate']);
   steps.length=0;
   await env.notebookCloudSwitchAccount({mode:'login',intent:'bind-account'},true);
   assert.deepEqual(steps,['flush','clear','pause','logout','login','draft-invalidate']);
  }else{
   await assert.rejects(env.notebookCloudSwitchAccount({mode:'register',intent:'bind-account'},true),/native_registration_not_configured/);
   assert.deepEqual(steps,[]);
   await env.notebookCloudSwitchAccount({mode:'login',intent:'bind-account'},true);
   assert.deepEqual(steps,['flush','clear','pause','logout','login','draft-invalidate']);
  }
 }
});

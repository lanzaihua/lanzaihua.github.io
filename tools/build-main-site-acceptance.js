'use strict';
// Local only. Produces one supplemental route, never rewrites the Pages artifact.
const fs=require('node:fs');
const path=require('node:path');
const target=process.argv[2];
const legacy=process.argv[3]==='--legacy-test';
if(!target||process.argv.length!==(legacy?4:3))throw Error('provide a new standalone output directory');
const dir=path.resolve(target);
if(path.basename(dir)!=='test'||fs.existsSync(dir))throw Error('new dedicated acceptance directory required');
const root=path.join(__dirname,'..');
const source=f=>fs.readFileSync(path.join(root,'infrastructure/notebook-oidc',f),'utf8').replace(/^export function /gm,'function ');
const js=source('pages-adapter.mjs')+'\n'+source('notebook-autosync.mjs')+'\n'+String.raw`
const a=createPagesCloudAdapter({
 enabled:true,mode:'main-site-acceptance',rollout:'main-site-acceptance',
 backendOrigin:'https://notebook-hosted-check-dec11.lanzaihua.workers.dev',
 authorizationUrl:'https://notebook-hosted-check-dec11.lanzaihua.workers.dev/notebook-account/login'
});
const button=id=>document.getElementById(id), result=button('result');
const report=s=>result.textContent=s;
let local={entries:{gaodai:[]}},checkpoint=null,controller;
const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,'0')).join('');
button('login').onclick=async()=>{try{await a?.beginAuth({mode:'login',intent:'cloud-workspace'});}catch{report('无法启动测试登录。');}};
async function init(){
 if(!await a?.hasSession())return;
 button('login').hidden=true;
 button('enable').hidden=button('read').hidden=button('logout').hidden=false;
 report('测试登录通过；尚未开启同步。');
 controller=createNotebookAutosync({
  adapter:a,capture:(s=local)=>JSON.stringify(s),apply:s=>(local=s,true),
  read:()=>checkpoint,write:c=>(checkpoint=c,true),erase:()=>{checkpoint=null;},id:()=>crypto.randomUUID(),hash:digest
 });
 button('enable').onclick=async()=>{
   const s=await controller.open({confirmed:true,acceptCloud:true});
   button('save').hidden=s!=='ready';report(s==='ready'?'测试同步已开启。':'未确认开启：'+s);
 };
 button('save').onclick=async()=>{
   const id=crypto.randomUUID();
   local={entries:{gaodai:[{id,summary:'synthetic-main-site-check'}]}};
   const s=await controller.flush();report(s==='ready'?'合成记录已同步。':'未同步：'+s);
 };
 button('read').onclick=async()=>{try{
   const s=await a.getState(),count=(s.state?.entries?.gaodai||[]).filter(x=>x.summary==='synthetic-main-site-check').length;
   report('已验证本测试账号的云端合成记录：'+count+' 条。');
 }catch{report('无法读取测试快照。');}};
 button('logout').onclick=async()=>{controller.pauseForAccountSwitch();try{await a.logout();}finally{location.reload();}};
}
init().catch(()=>report('验收入口未就绪。'));
`;
fs.mkdirSync(dir);
fs.writeFileSync(path.join(dir,'acceptance.js'),js);
fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; connect-src https://notebook-hosted-check-dec11.lanzaihua.workers.dev; base-uri 'none'; form-action 'none'">
<title>错题本临时验收</title><main><h1>错题本临时验收</h1><p>只用专门测试账号。此页不访问常用浏览器工作区，不使用真实学习资料。</p>
${legacy?'<a href="https://notebook-hosted-check-dec11.lanzaihua.workers.dev/notebook-account/start">接续旧测试账号</a> ':''}<button id="login">登录测试账号</button><button id="enable" hidden>启用测试同步</button><button id="save" hidden>保存一条合成记录并同步</button>
<button id="read" hidden>读取测试同步结果</button><button id="logout" hidden>退出测试账号</button>
<p id="result" role="status"></p></main><script defer src="./acceptance.js"></script></html>`);

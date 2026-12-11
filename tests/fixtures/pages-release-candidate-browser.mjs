import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes,scryptSync,generateKeyPairSync} from 'node:crypto';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {join,resolve,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const frontend='https://lanzaihua.github.io',canary=process.env.NOTEBOOK_QA_CANARY==='1';
const backend=canary?'https://notebook-hosted-check-dec11.lanzaihua.workers.dev':'https://notebook-cloud.sample-account.workers.dev';
const {chromium}=await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE||'node_modules/playwright-core/index.mjs')));
const root=resolve('infrastructure/cloudflare-notebook'),appRoot=resolve('dist-notebook-release-candidate');
const {Miniflare,convertV4MiniflareOptions}=await import(pathToFileURL(join(root,'node_modules/miniflare/dist/src/index.js')));
const opaque=()=>randomBytes(32).toString('hex');
const limiterKey=randomBytes(32).toString('base64url');
const restoreCase=process.env.NOTEBOOK_QA_RESTORE==='1',accountsCase=process.env.NOTEBOOK_QA_ACCOUNTS==='1';
const reuseCase=process.env.NOTEBOOK_QA_REUSE_NAME==='1';
const deletionCase=process.env.NOTEBOOK_QA_DELETE_ACCOUNT==='1';
const legacyCanary=canary&&process.env.NOTEBOOK_QA_LEGACY_CANARY==='1';
const legacyConflict=legacyCanary&&process.env.NOTEBOOK_QA_LEGACY_CONFLICT==='1';
const oldOrigin='https://legacy-v10-acceptance-pilot.electeft65.chatgpt.site';
const oldPlatform='synthetic-main-route-old-owner';
const oldName='legacy-main-route-owner',oldPassword=opaque(),newPassword=opaque();
const oldSession=randomBytes(32).toString('base64url');
const oldHash=value=>createHash('sha256').update(value).digest('hex');
const autosyncCase=process.env.NOTEBOOK_QA_AUTOSYNC==='1';
const conflictBackupCase=process.env.NOTEBOOK_QA_CONFLICT_BACKUP==='1';
if(conflictBackupCase && (!autosyncCase || !accountsCase || canary))throw Error('conflict backup requires isolated account autosync');
const testName=legacyConflict?oldName:'release-fixture-only',password=opaque(),sal=opaque(),account=opaque();
const owner=createHash('sha256').update(JSON.stringify(['notebook-password-v1',account])).digest('base64url');
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};

test('browser at exact logical Pages origin uses separated native Workerd and D1, no real network', {timeout:90000}, async t=>{
 const dir=await mkdtemp(join(tmpdir(),'notebook-release-browser-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const entry=join(dir,'entry.mjs'),bundle=join(dir,'bundle.mjs');
 const acceptPath='/test/';
 const k=legacyCanary?generateKeyPairSync('ec',{namedCurve:'P-256'}):null;
 const publicKey=k?.publicKey.export({format:'jwk'}), privateKey=k?.privateKey.export({format:'jwk'});
 const legacyVars=legacyCanary?{NOTEBOOK_PASSWORD_LEGACY_ORIGIN:oldOrigin,NOTEBOOK_PASSWORD_LEGACY_PUBLIC_JWK:JSON.stringify(publicKey),
  NOTEBOOK_PASSWORD_ENROLLMENT_ENABLED:'1',NOTEBOOK_PASSWORD_LEGACY_ADMISSION_ENABLED:'1'}:{};

 let canaryDir;
 if(canary){
  canaryDir=join(dir,'test');
  const out=spawnSync(process.execPath,['tools/build-main-site-acceptance.js',canaryDir,...legacyCanary?['--legacy-test']:[]],{encoding:'utf8'});assert.equal(out.status,0,out.stderr);
 }
 await writeFile(entry,`import w,{NotebookPasswordCompute} from ${JSON.stringify(join(root,'recovered-gateway/worker.mjs'))};
 import {legacyProofSource} from ${JSON.stringify(join(root,'legacy-proof-source.mjs'))};
 export {NotebookPasswordCompute};
 export default {async fetch(r,e,c){
  if(${legacyCanary}&&new URL(r.url).origin===${JSON.stringify(oldOrigin)}){
   const key=await crypto.subtle.importKey('jwk',${JSON.stringify(privateKey??null)},{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
   return legacyProofSource(r,{oldDb:e.LEGACY_DB,signingKey:key,subjectKey:new Uint8Array(32).fill(19),rateLimit:async()=>true,
    resolveVerifiedIdentity:async()=>${JSON.stringify(oldPlatform)},
    config:{enabled:true,issuer:${JSON.stringify(oldOrigin)},audience:${JSON.stringify(backend)},keyId:'native-password'}});
  }
  return w.fetch(r,{...e,...${JSON.stringify(legacyVars)}, NOTEBOOK_FRONTEND:'${frontend}', NOTEBOOK_BACKEND:'${backend}', NOTEBOOK_PASSWORD_ENABLED:'1', NOTEBOOK_PASSWORD_COMPUTE_REQUIRED:'1', NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1', NOTEBOOK_RELEASE_RESTORE_ENABLED:'${restoreCase?'1':'0'}', NOTEBOOK_RELEASE_ACCOUNT_FLOWS_ENABLED:'${accountsCase&&!canary?'1':'0'}', NOTEBOOK_RELEASE_SESSION_LINEAGE:'${accountsCase||canary?'1':'0'}', NOTEBOOK_MAIN_ACCEPTANCE:'${canary?'1':'0'}', NOTEBOOK_RELEASE_ACCOUNT_DELETION_ENABLED:'${deletionCase?'1':'0'}', NOTEBOOK_RELEASE_DELETION_RECOVERY_ENABLED:'${deletionCase?'1':'0'}', NOTEBOOK_MAIN_ACCEPTANCE_UNTIL:'${Math.floor(Date.now()/1000)+900}', NOTEBOOK_RELEASE_RATE_KEY:'${limiterKey}'},c);}};`);
 const b=spawnSync(join(root,'node_modules/@esbuild/linux-x64/bin/esbuild'),[entry,'--bundle','--platform=neutral','--format=esm','--external:node:*','--outfile='+bundle],{encoding:'utf8'});assert.equal(b.status,0,b.stderr);
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{name:'pages-release-browser',
  compatibilityDate:'2025-11-01',compatibilityFlags:['nodejs_compat'],modules:[{type:'ESModule',path:'worker.mjs',contents:await readFile(bundle,'utf8')}],
  durableObjects:{NOTEBOOK_PASSWORD_COMPUTE:{className:'NotebookPasswordCompute',useSQLite:true}},
  d1Databases:{DB:'isolated-release-app',NATIVE_AUTH_DB:'isolated-release-auth',...(legacyCanary?{LEGACY_DB:'isolated-legacy-v10'}:{})}}]}));t.after(()=>mf.dispose());
 const db=await mf.getD1Database('DB'),authDb=await mf.getD1Database('NATIVE_AUTH_DB');
 for(const [dbi,names] of [[db,['recovered-gateway/schema.sql','recovered-gateway/restore-migration.sql','native-flows.sql','recovered-gateway/d1-release-snapshots.sql',...(accountsCase||canary?['native-session-lineage.sql']:[])]],[authDb,['native-credentials.sql','release-rate-limit.sql',...(accountsCase?['native-registration.sql']:[])]]])for(const name of names){
  const sql=await readFile(join(root,name),'utf8');await dbi.batch(sql.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean).map(s=>dbi.prepare(s)));
 }
 let old,oldAccount;
 if(legacyCanary){
  old=await mf.getD1Database('LEGACY_DB');oldAccount=oldHash(oldPlatform);
  for(const file of ['0001_notebook_accounts.sql','0002_notebook_login.sql','0003_notebook_account_members.sql']){
   const sql=await readFile(join(root,'fixtures/legacy-schema',file),'utf8');
   await old.batch(sql.replace(/^--.*$/gm,'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>old.prepare(x)));
  }
  const salt=randomBytes(16).toString('hex');
  const digest=scryptSync(oldPassword,salt,32,{N:16384,r:8,p:5,maxmem:24*1024*1024}).toString('hex');
  await old.prepare('INSERT INTO notebook_credentials VALUES (?,?,?,?)').bind(oldAccount,oldName,salt,digest).run();
  await old.prepare('INSERT INTO notebook_account_sessions VALUES (?,?,?,?)').bind(oldHash(oldSession),oldAccount,oldAccount,Date.now()+300000).run();
  await old.prepare('INSERT INTO notebook_accounts VALUES (?,?,?,?,?,?)').bind(oldAccount,1,opaque(),'synthetic-old-only-data','2026-12-11T00:00:00Z','{}').run();
 }
 if(accountsCase){
  const migration=await readFile(join(root,'native-registration-used-names.sql'),'utf8');
  await authDb.batch(migration.split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('--')).map(s=>authDb.prepare(s)));
 }
 if(deletionCase){
  for(const [binding,file] of [[db,'recovered-gateway/account-deletion.sql'],[authDb,'native-account-deletion.sql']]){
   const sql=await readFile(join(root,file),'utf8');
   await binding.batch(sql.split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('--')).map(s=>binding.prepare(s)));
  }
 }
 const hash=scryptSync(password,sal,32,{N:32768,r:8,p:3,maxmem:48*1024*1024}).toString('hex');
 await authDb.prepare('INSERT INTO notebook_credentials VALUES (?,?,?,?,?,?,?,?)').bind(account,testName,sal,hash,deletionCase?'native:'+opaque():opaque(),opaque(),'scrypt-v1-32768-8-3',Math.floor(Date.now()/1000)).run();
 await db.prepare('INSERT INTO oidc_admissions VALUES (?,?,?,?)').bind(owner,account,testName,'owner').run();
 if(autosyncCase){
  const other=opaque(), salt=opaque(), pwHash=scryptSync(password,salt,32,{N:32768,r:8,p:3,maxmem:48*1024*1024}).toString('hex');
  await authDb.prepare('INSERT INTO notebook_credentials VALUES (?,?,?,?,?,?,?,?)').bind(other,'release-fixture-second',salt,pwHash,opaque(),opaque(),'scrypt-v1-32768-8-3',Math.floor(Date.now()/1000)).run();
  const secondOwner=createHash('sha256').update(JSON.stringify(['notebook-password-v1',other])).digest('base64url');
  await db.prepare('INSERT INTO oidc_admissions VALUES (?,?,?,?)').bind(secondOwner,other,'release-fixture-second','owner').run();
 }
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const seen=[];
 async function open(){
   const c=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:780}});
   if(legacyCanary)await c.addCookies([{name:'__Host-notebook-session',value:oldSession,url:oldOrigin+'/',secure:true,httpOnly:true,sameSite:'Lax'}]);
   await c.route('**/*',async route=>{
     const req=route.request(),u=new URL(req.url());
     if(u.origin===frontend){
       if(canary&&u.pathname.startsWith(acceptPath)){
         const child=u.pathname.slice(acceptPath.length)||'index.html';
         if(!['index.html','acceptance.js'].includes(child))return route.fulfill({status:404});
         return route.fulfill({status:200,contentType:type[extname(child)],body:await readFile(join(canaryDir,child))});
       }
       const path=resolve(appRoot,'.'+(u.pathname==='/'?'/index.html':u.pathname));
       if(!path.startsWith(appRoot+'/'))return route.abort();
       try{return await route.fulfill({status:200,contentType:type[extname(path)]||'application/octet-stream',body:await readFile(path)});}catch{return route.fulfill({status:404});}
     }
     if(u.origin!==backend&&!(legacyCanary&&u.origin===oldOrigin))return route.abort();
     const method=req.method(),body=req.postDataBuffer(),headers=await req.allHeaders(); delete headers['content-length'];
     const out=await mf.dispatchFetch(u.href,{method,headers,...body?{body}:{},redirect:'manual'});
     seen.push([method,u.pathname,out.status]);return route.fulfill({status:out.status,headers:Object.fromEntries(out.headers),body:Buffer.from(await out.arrayBuffer())});
   });
   const page=await c.newPage();page.setDefaultTimeout(12000);
   await page.goto(frontend+(canary?acceptPath:'/'));
   if(canary)return {c,page};
   await page.waitForFunction(()=>!!window.__NOTEBOOK_CLOUD_MIGRATION__);
   assert.equal(await page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.onboardingEnabled),accountsCase);
   assert.equal(await page.evaluate(()=>typeof window.__NOTEBOOK_CLOUD_MIGRATION__.previewRestore==='function'),restoreCase);
   return {c,page};
 }
 const modal=(p,mode)=>p.locator('dialog[data-notebook-pilot="'+mode+'"][open]');
 async function enter(p,name,pass){
   await p.waitForURL(backend+'/notebook-account/login?**');
   await p.getByLabel('原用户名').fill(name);await p.getByLabel('账号密码').fill(pass);
   await p.getByRole('button',{name:'登录',exact:true}).click();
 }
 async function signIn(page,name=testName,pass=password){
   await page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.beginAuth({mode:'login',intent:'cloud-workspace'}));
   await enter(page,name,pass);
   try{await page.waitForURL(u=>u.origin===frontend&&u.pathname==='/',{waitUntil:'domcontentloaded',timeout:9000});}catch(e){console.log('Fixture phases:',seen, 'Current heading:',await page.locator('h1').first().textContent({timeout:2000}).catch(()=>null));throw e;}
   await page.waitForFunction(async()=>await window.__NOTEBOOK_CLOUD_MIGRATION__?.hasSession());
 }
 if(canary){
  async function canaryLogin(page){
   await page.getByRole('button',{name:'登录测试账号'}).click();await enter(page,legacyCanary?oldName:testName,legacyCanary&&!legacyConflict?newPassword:password);
   await page.waitForURL(u=>u.origin===frontend&&u.pathname===acceptPath);
   await page.getByText('测试登录通过；尚未开启同步。').waitFor();
  }
  const one=await open();assert.deepEqual(seen,[]);
  if(legacyCanary){
   const page=one.page;
   const existingCred=legacyConflict?await authDb.prepare('SELECT * FROM notebook_credentials WHERE username=?').bind(oldName).first():null;
   let targetBefore=null,writesBefore=0;
   if(legacyConflict){
    await canaryLogin(page);
    await page.getByRole('button',{name:'启用测试同步'}).click();
    await page.getByText('测试同步已开启。').waitFor();
    await page.getByRole('button',{name:'保存一条合成记录并同步'}).click();
    await page.getByText('合成记录已同步。').waitFor();
    await page.getByRole('button',{name:'退出测试账号'}).click();
    await page.waitForURL(frontend+acceptPath);
    targetBefore=await db.prepare('SELECT * FROM notebook_accounts WHERE account_key=?').bind(account).first();
    assert.equal(targetBefore.revision,1);
    writesBefore=seen.filter(x=>x[0]==='PUT').length;
   }
   const oldRows=await old.prepare('SELECT * FROM notebook_accounts WHERE account_key=?').bind(oldAccount).first();
   await page.getByRole('link',{name:'接续旧测试账号',exact:true}).click();
   await page.getByRole('button',{name:'前往原站验证',exact:true}).click();
   await page.getByLabel('原账号密码').waitFor();assert.equal(new URL(page.url()).origin,oldOrigin);
   await page.getByLabel('原账号密码').fill(oldPassword);
   await page.getByRole('checkbox').check();
   await page.getByRole('button',{name:'验证并继续',exact:true}).click();
   await page.getByLabel('新站密码',{exact:true}).waitFor();assert.equal(new URL(page.url()).origin,backend);
   assert.equal(new URL(page.url()).hash,'');
   await page.getByLabel('新站密码',{exact:true}).fill(newPassword);
   await page.getByLabel('确认新密码',{exact:true}).fill(newPassword);
   await page.getByRole('checkbox').check();
   await page.getByRole('button',{name:'接续账号',exact:true}).click();
   if(legacyConflict){
    await page.getByRole('heading',{name:'暂未接续账号',exact:true}).waitFor();
    await page.getByText(/没有覆盖任何账号或资料/).waitFor();
    assert.ok(await page.getByRole('link',{name:'重新开始验证'}).isVisible());
    assert.deepEqual(await authDb.prepare('SELECT * FROM notebook_credentials WHERE username=?').bind(oldName).first(),existingCred);
    assert.equal(await authDb.prepare('SELECT COUNT(*) AS n FROM notebook_credentials').first('n'),1);
    assert.equal(seen.filter(x=>x[0]==='PUT').length,writesBefore);
    assert.deepEqual(await db.prepare('SELECT * FROM notebook_accounts WHERE account_key=?').bind(account).first(),targetBefore);
    await page.getByRole('link',{name:'返回登录',exact:true}).click();
    await page.waitForURL(frontend+acceptPath);
    await canaryLogin(page);
    await page.getByRole('button',{name:'读取测试同步结果'}).click();
    await page.getByText('已验证本测试账号的云端合成记录：1 条。').waitFor();
    assert.deepEqual(await old.prepare('SELECT * FROM notebook_accounts WHERE account_key=?').bind(oldAccount).first(),oldRows);
    assert.equal(seen.filter(x=>x[0]==='PUT').length,writesBefore);
    return;
   }else await page.waitForURL(frontend+acceptPath);
   assert.deepEqual(await old.prepare('SELECT * FROM notebook_accounts WHERE account_key=?').bind(oldAccount).first(),oldRows);
   assert.equal(await authDb.prepare('SELECT COUNT(*) AS n FROM notebook_credentials WHERE username=?').bind(oldName).first('n'),1);
  }
  await canaryLogin(one.page);
  assert.equal(seen.filter(x=>x[0]==='PUT').length,0);
  await one.page.getByRole('button',{name:'读取测试同步结果'}).click();
  await one.page.getByText('已验证本测试账号的云端合成记录：0 条。').waitFor();
  if(legacyCanary)assert.equal(await db.prepare('SELECT COUNT(*) AS n FROM notebook_accounts').first('n'),0);
  await one.page.getByRole('button',{name:'启用测试同步'}).click();
  await one.page.getByText('测试同步已开启。').waitFor();
  await one.page.getByRole('button',{name:'保存一条合成记录并同步'}).click();
  await one.page.getByText('合成记录已同步。').waitFor();
  assert.equal(await one.page.evaluate(()=>localStorage.length),0);
  await one.page.getByRole('button',{name:'退出测试账号'}).click();
  await one.page.getByRole('button',{name:'登录测试账号'}).waitFor();
  const two=await open();await canaryLogin(two.page);
  await two.page.getByRole('button',{name:'读取测试同步结果'}).click();
  await two.page.getByText('已验证本测试账号的云端合成记录：1 条。').waitFor();
  return;
 }
 const a=await open();assert.equal(seen.length,0);
 if(accountsCase){
  if(conflictBackupCase)assert.equal(await modal(a.page,'onboarding').getByRole('button',{name:'注册账号',exact:true}).count(),0);
  await modal(a.page,'onboarding').getByRole('button',{name:'继续本机'}).click();
  assert.equal(seen.length,0,'continuing locally does not call the cloud');
 }
 if(autosyncCase){
  const page=a.page;
  const enable=async()=>{const d=modal(page,'autosync');await d.getByRole('button',{name:'确认开启自动同步'}).click();await d.getByText('自动云同步已开启。',{exact:true}).waitFor();await d.getByRole('button',{name:'关闭',exact:true}).click();};
  const record=async(text,save=true)=>{
   await page.evaluate(()=>location.hash='#/gaodai/entries');
   await page.locator('[data-act=add-entry]:visible').first().click();
   assert.doesNotMatch(await page.locator('#f-summary').inputValue(),/A private unsaved draft/);
   await page.locator('#f-summary').fill(text);
   if(save)await page.locator('#editor [data-act=save-entry]').click();
   else {
    await page.waitForFunction(()=>document.querySelector('#editor [data-entry-draft-status]')?.textContent.includes('草稿已存本机'));
    await page.locator('#editor [data-act=close-dialog]').last().click();
   }
  };
  const state=p=>p.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState());
  async function synced(text){
   for(let i=0;i<20;i++){
    const snapshot=await state(page);
    if(snapshot.rev===1&&JSON.stringify(snapshot.state).includes(text))return snapshot.state;
    await new Promise(r=>setTimeout(r,250));
   }
   assert.fail('saved entry did not reach its own D1 workspace: '+text+'; '+JSON.stringify(seen.slice(-12)));
  }
  const info=p=>p.evaluate(()=>{const space=window.__NOTEBOOK_LOCAL_WORKSPACE__;return {scope:space.scope,key:space.name('sanke-notebook-autosync-v1:release-candidate-v1'),entries:localStorage.getItem(space.name('sanke-cuotiben-v1'))||''};});
  const switchTo=async(name)=>{
   await page.locator('[data-act=open-settings]:visible').first().click();
   await page.locator('#settings').getByRole('button',{name:'切换云端账号',exact:true}).click();
   await enter(page,name,password);
   await page.waitForURL(u=>u.origin===frontend&&u.pathname==='/');
   await page.waitForFunction(()=>!!window.__NOTEBOOK_LOCAL_WORKSPACE__?.scope);
  };
  await signIn(page);await enable();
  const original=await info(page);
  assert.equal(seen.filter(x=>x[0]==='PUT').length,0);
  await record('A only saved note');
  await synced('A only saved note');
  if(conflictBackupCase){
   const device2=await open();
   await modal(device2.page,'onboarding').getByRole('button',{name:'继续本机'}).click();
   await signIn(device2.page);
   const saved=await device2.page.evaluate(async()=>{
    const a=window.__NOTEBOOK_CLOUD_MIGRATION__,snap=await a.getState();
    const state={entries:{gaodai:[{id:'fixture-second-device',summary:'Device two saved to the cloud'}]}};
    return a.saveState({baseRev:snap.rev,writeId:crypto.randomUUID(),state}).catch(e=>{throw Error('second-device HTTP '+e.status)});
   });
   assert.equal(saved.rev,2);
   await record('Device one locally saved, pending upload');
   await page.waitForFunction(()=>[...document.querySelectorAll('[data-cloud-autosync-status], .toast')].some(e=>e.textContent.includes('不会自动覆盖')),{},{timeout:12000});
   assert.match((await info(page)).entries,/Device one locally saved, pending upload/);
   await page.locator('[data-act=open-settings]:visible').first().click();
   await page.locator('#settings [data-act=open-cloud-autosync]').click();
   const dlButton=modal(page,'autosync').getByRole('button',{name:'下载本机改动备份',exact:true});
   const beforeDownload=seen.filter(x=>x[0]==='PUT').length;
   const [download]=await Promise.all([page.waitForEvent('download'),dlButton.click()]);
   const bytes=await readFile(await download.path());
   const backup=JSON.parse(bytes.toString('utf8'));
   assert.match(download.suggestedFilename(),/^错题本本机改动-.*\.json$/);
   assert.match(JSON.stringify(backup.entries),/Device one locally saved, pending upload/);
   assert.doesNotMatch(JSON.stringify(backup.entries),/Device two saved to the cloud/);
   assert.equal(Object.hasOwn(backup,'syncToken'),false);
   assert.equal(seen.filter(x=>x[0]==='PUT').length,beforeDownload);
   await modal(page,'autosync').getByRole('button',{name:'关闭',exact:true}).click();
   await page.locator('#settings[open]').getByRole('button',{name:'关闭',exact:true}).click();

   const clean=await open();
   await modal(clean.page,'onboarding').getByRole('button',{name:'继续本机'}).click();
   const recover='Device one locally saved, pending upload';
   await clean.page.evaluate(()=>location.hash='#/gaodai/entries');
   assert.equal(await clean.page.getByText(recover,{exact:true}).count(),0);
   const beforeImport=seen.filter(x=>x[0]==='PUT').length;
   for(let i=0;i<2;i++){
    await clean.page.locator('#importFile').setInputFiles({name:download.suggestedFilename(),mimeType:'application/json',buffer:bytes});
    const dialog=clean.page.locator('#importDialog[open]');
    await dialog.waitFor();
    assert.equal(await dialog.locator('input[name=importMode][value=merge]').isChecked(),true);
    await dialog.getByRole('button',{name:'确认导入',exact:true}).click();
    await dialog.waitFor({state:'hidden'});
    await clean.page.getByText(recover,{exact:true}).first().waitFor();
    assert.equal(await clean.page.getByText(recover,{exact:true}).count(),1);
   }
   assert.equal(await clean.page.getByText('Device two saved to the cloud',{exact:true}).count(),0);
   assert.equal(seen.filter(x=>x[0]==='PUT').length,beforeImport);
   const cloud=await state(device2.page);
   assert.match(JSON.stringify(cloud.state),/Device two saved to the cloud/);
   assert.doesNotMatch(JSON.stringify(cloud.state),/Device one locally saved/);
   await page.reload();
   await page.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('sanke-cuotiben-v1')).some(k=>(localStorage.getItem(k)||'').includes('Device one locally saved, pending upload')));
   await page.evaluate(()=>location.hash='#/gaodai/entries');
   await page.getByText('Device one locally saved, pending upload',{exact:true}).first().waitFor();
   return;
  }
  await record('A private unsaved draft',false);
  const writes=seen.filter(x=>x[0]==='PUT').length;
  await switchTo('release-fixture-second');
  const second=await info(page);
  assert.notEqual(original.scope,second.scope);assert.notEqual(original.key,second.key);
  assert.doesNotMatch(second.entries,/A only saved note|A private unsaved draft/);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),second.key),null);
  assert.equal((await state(page)).state,null);
  assert.equal(seen.filter(x=>x[0]==='PUT').length,writes);
  await enable();await record('B only saved note');
  const bCloud=await synced('B only saved note');
  assert.doesNotMatch(JSON.stringify(bCloud),/A only saved note|A private unsaved draft/);
  await switchTo(testName);
  assert.equal((await info(page)).key,original.key);
  assert.match((await info(page)).entries,/A only saved note/);
  assert.doesNotMatch((await info(page)).entries,/B only saved note/);
  assert.ok(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('sanke-entry-draft-v1:')&&localStorage.getItem(k).includes('A private unsaved draft'))));
  assert.doesNotMatch(JSON.stringify((await state(page)).state),/B only saved note|A private unsaved draft/);
  return;
 }
 await a.page.getByRole('button',{name:'设置与同步',exact:true}).filter({visible:true}).first().click();
 const settings=a.page.locator('#settings[open]');
 assert.equal(await settings.locator('#syncToken').count(),0);
 assert.equal(await settings.getByRole('button',{name:'打开云端工作区'}).count(),1);
 assert.match(await settings.innerText(),reuseCase?/只有确认开启自动云同步/:/本机资料与云端工作区分开/);
 await settings.getByRole('button',{name:'关闭',exact:true}).click();
 await signIn(a.page);
 assert.deepEqual(seen.filter(x=>x[0]==='PUT'),[]);
 const zero=await a.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState());assert.equal(zero.state,null);
 const sid=crypto.randomUUID();
 const ack=await a.page.evaluate(({sid})=>window.__NOTEBOOK_CLOUD_MIGRATION__.commitImport({baseRev:0,writeId:sid,state:{entries:{shufen:[{id:'local-browser-synthetic'}]}}}),{sid});
 assert.equal(ack.rev,1);assert.equal(ack.writeId,sid);
 const b2=await open();await signIn(b2.page);
 const again=await b2.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState());
 assert.equal(again.state.entries.shufen[0].id,'local-browser-synthetic');
 assert.equal(seen.filter(x=>x[0]==='PUT').length,1);
 if(deletionCase){
  const oldDraft='旧账号专属的未提交草稿';
  let oldScope=null;
  if(reuseCase){
   await a.page.keyboard.press('Escape');
   oldScope=await a.page.evaluate(()=>window.__NOTEBOOK_LOCAL_WORKSPACE__?.scope);
   assert.equal(typeof oldScope,'string');
   await a.page.getByRole('button',{name:'设置与同步',exact:true}).filter({visible:true}).first().click();
   await a.page.getByRole('button',{name:'管理云端账号',exact:true}).click();
   const accounts=modal(a.page,'accounts');
   await accounts.getByLabel('当前账号的本机昵称').fill('旧的专属入口');
   await accounts.getByRole('button',{name:'保存昵称'}).click();
   await accounts.getByText('旧的专属入口（当前）').waitFor();
   await accounts.getByRole('button',{name:'关闭',exact:true}).click();
   await a.page.keyboard.press('Escape');
   await a.page.evaluate(()=>location.hash='#/gaodai/entries');
   await a.page.locator('[data-act=add-entry]:visible').first().click();
   await a.page.locator('#f-summary').fill(oldDraft);
   await a.page.waitForFunction(()=>document.querySelector('#editor [data-entry-draft-status]')?.textContent.includes('草稿已存本机'));
   await a.page.locator('#editor [data-act=close-dialog]').last().click();
  }
  await a.page.keyboard.press('Escape');
  await a.page.getByRole('button',{name:'设置与同步',exact:true}).filter({visible:true}).first().click();
  const opening=a.c.waitForEvent('page');
  await a.page.getByRole('link',{name:'删除账号…',exact:true}).click();
  const del=await opening;
  await del.waitForURL(backend+'/notebook-account/delete');
  if(await del.getByRole('link',{name:'继续验证'}).count())await del.getByRole('link',{name:'继续验证'}).click();
  const dialog=del.getByRole('dialog');
  await dialog.getByText(/所有共用此账号的人/).waitFor();
  assert.equal(seen.filter(x=>x[0]==='POST'&&x[1]==='/notebook-account/delete').length,0);
  await dialog.getByLabel('当前密码').fill('synthetic-wrong-password');
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button',{name:'确认永久删除'}).click();
  await del.getByRole('heading',{name:'未删除账号'}).waitFor();
  assert.equal((await b2.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState())).rev,1);
  await del.getByRole('link',{name:'返回确认'}).click();
  await dialog.getByLabel('当前密码').fill(password);
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button',{name:'确认永久删除'}).click();
  await del.getByRole('heading',{name:'账号及云端资料已删除'}).waitFor();
  assert.equal(await b2.page.evaluate(async()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState().then(()=>200,e=>e.status)),401);
  assert.equal(await db.prepare('SELECT COUNT(*) AS n FROM notebook_accounts WHERE account_key=?').bind(account).first('n'),0);
  await del.getByText(/用户名已释放/).waitFor();
  assert.equal(await authDb.prepare('SELECT COUNT(*) AS n FROM native_registration_reserved WHERE username=?').bind(testName).first('n'),0);
  if(reuseCase){
   const grant=randomBytes(32).toString('base64url'),newSecret=opaque(),hx=x=>createHash('sha256').update(x).digest('hex');
   await authDb.prepare('INSERT INTO native_registration_control VALUES(1,1)').run();
   await authDb.prepare('INSERT INTO native_registration_grants VALUES(?,?,?,?)').bind(hx(grant),testName,hx(opaque()),Math.floor(Date.now()/1000)+180).run();
   await del.close();
   await a.page.getByRole('button',{name:'管理云端账号',exact:true}).click();
   const panel=modal(a.page,'accounts'),writesBefore=seen.filter(x=>x[0]==='PUT').length;
   await panel.getByRole('button',{name:'注册并绑定新账号'}).click();
   await a.page.waitForURL(backend+'/notebook-account/register?**');
   await a.page.locator('input[name=username]').fill(testName);
   await a.page.locator('input[name=grant]').fill(grant);
   await a.page.getByLabel('设置密码').fill(newSecret);
   await a.page.getByLabel('确认密码').fill(newSecret);
   await a.page.getByLabel('我同意创建新账号').check();
   await a.page.getByRole('button',{name:'注册',exact:true}).click();
   await enter(a.page,testName,newSecret);
   await a.page.waitForURL(frontend+'/');
   await modal(a.page,'accounts').getByRole('button',{name:'登录 旧的专属入口',exact:true}).waitFor();
   const newScope=await a.page.evaluate(()=>window.__NOTEBOOK_LOCAL_WORKSPACE__?.scope);
   assert.equal(typeof newScope,'string');assert.notEqual(newScope,oldScope);
   assert.equal((await a.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState())).state,null);
   assert.equal(seen.filter(x=>x[0]==='PUT').length,writesBefore);
   assert.ok(await a.page.evaluate(s=>Object.keys(localStorage).some(k=>k.startsWith('sanke-entry-draft-v1:')&&localStorage.getItem(k).includes(s)),oldDraft));
   await modal(a.page,'accounts').getByRole('button',{name:'关闭',exact:true}).click();
   if(await a.page.locator('#apiWelcomeDialog[open]').count())await a.page.keyboard.press('Escape');
   await a.page.evaluate(()=>location.hash='#/gaodai/entries');
   await a.page.locator('[data-act=add-entry]:visible').first().click();
   assert.equal(await a.page.locator('#f-summary').inputValue(),'');
   assert.equal(await b2.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState().then(()=>200,e=>e.status)),401);
  }
  return;
 }
 if(restoreCase){
  const save=({page},baseRev,id)=>page.evaluate(({baseRev,id,writeId})=>window.__NOTEBOOK_CLOUD_MIGRATION__.saveState({
   baseRev,writeId,state:{entries:{shufen:[{id}]}}
  }),{baseRev,id,writeId:crypto.randomUUID()});
  assert.equal((await save(a,1,'version-two')).rev,2);
  // Open a fresh workspace at revision two to exercise real controls.
  const c3=await open();await signIn(c3.page);
  const p=c3.page;
  const view=p.locator('[data-ws-restore]');
  await view.click();
  await p.getByText(/将版本 1 恢复为最新版本/).waitFor();
  await p.locator('[data-ws-restore-cancel]').click();
  assert.equal(seen.filter(x=>x[0]==='PUT'&&x[1]==='/v1/notebook/restore').length,0);
  await view.click();
  await p.getByText(/将版本 1 恢复为最新版本/).waitFor();
  assert.equal((await save(a,2,'version-three')).rev,3);
  await p.locator('[data-ws-restore-confirm]').click();
  await p.getByText(/云端版本已变化，本次恢复没有执行/).waitFor();
  assert.equal((await p.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState())).rev,3);
  await view.click();
  await p.getByText(/将版本 2 恢复为最新版本/).waitFor();
  await p.locator('[data-ws-restore-confirm]').click();
  await p.getByText(/云端已确认恢复为版本 4/).waitFor();
  const restored=await b2.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState());
  assert.equal(restored.rev,4);
  assert.equal(restored.state.entries.shufen[0].id,'version-two');
  assert.deepEqual(seen.filter(x=>x[0]==='PUT'&&x[1]==='/v1/notebook/restore').map(x=>x[2]),[409,200]);
  await c3.c.close();
 }else{
  assert.equal(seen.filter(x=>x[1]==='/v1/notebook/restore').length,0);
 }
 if(accountsCase){
  const applicant=await open(),p=applicant.page;
  const newUser='fixture-second-account',newPassword=opaque(),grant=randomBytes(32).toString('base64url');
  const hx=x=>createHash('sha256').update(x).digest('hex');
  await authDb.prepare('INSERT INTO native_registration_control VALUES(1,1)').run();
  await authDb.prepare('INSERT INTO native_registration_grants VALUES(?,?,?,?)').bind(hx(grant),newUser,hx(opaque()),Math.floor(Date.now()/1000)+180).run();
  const putCount=()=>seen.filter(x=>x[0]==='PUT').length;
  const prior=putCount();
  await modal(p,'onboarding').getByRole('button',{name:'注册账号'}).click();
  await p.waitForURL(backend+'/notebook-account/register?**');
  await p.locator('input[name=username]').fill(newUser);
  await p.locator('input[name=grant]').fill(grant);
  await p.getByLabel('设置密码').fill(newPassword);
  await p.getByLabel('确认密码').fill(newPassword);
  await p.getByLabel('我同意创建新账号').check();
  await p.getByRole('button',{name:'注册',exact:true}).click();
  try{await enter(p,newUser,newPassword);}catch(e){console.log('registration response',seen.slice(-6),await p.locator('body').innerText().catch(()=>''));throw e;}
  await p.waitForURL(frontend+'/');
  await p.waitForFunction(()=>window.__NOTEBOOK_CLOUD_MIGRATION__?.hasSession());
  await modal(p,'workspace').waitFor();
  assert.equal((await p.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState())).state,null);
  assert.equal(putCount(),prior,'register and first login never upload local content');
  async function manage(page){
   if(await modal(page,'workspace').isVisible())await modal(page,'workspace').getByRole('button',{name:'关闭',exact:true}).click();
   await page.getByRole('button',{name:'设置与同步',exact:true}).filter({visible:true}).first().click();
   await page.locator('#settings[open]').getByRole('button',{name:'管理云端账号'}).click();
   return modal(page,'accounts');
  }
  async function remember(panel,label){
   await panel.getByLabel('当前账号的本机昵称').fill(label);
   await panel.getByRole('button',{name:'保存昵称'}).click();
   await panel.getByText('已记住此账号。只保存在本机浏览器。').waitFor();
  }
  let panel=await manage(p);
  await remember(panel,'模拟账号乙');
  await panel.getByRole('button',{name:'登录并绑定其他账号'}).click();
  await enter(p,testName,password);
  await p.waitForURL(frontend+'/');
  panel=modal(p,'accounts');
  await remember(panel,'模拟账号甲');
  const local=await p.evaluate(()=>JSON.parse(localStorage.getItem('sanke-notebook-account-bindings-v1:release-candidate-v1')));
  assert.deepEqual(local.map(x=>x.label),['模拟账号乙','模拟账号甲']);
  assert.notEqual(local[0].scope,local[1].scope);
  assert.ok(local.every(x=>Object.keys(x).sort().join(',')==='label,scope'));
  const switched=seen.length;
  await panel.getByRole('button',{name:'登录 模拟账号乙'}).click();
  await enter(p,testName,password);
  await p.waitForURL(frontend+'/');
  await modal(p,'accounts').getByText('登录的不是所选账号，未打开任何云端资料。').waitFor();
  assert.equal(await p.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.hasSession()),false);
  assert.ok(!seen.slice(switched).some(x=>['/v1/notebook/state','/v1/notebook/import'].includes(x[1])));
  assert.equal(putCount(),prior);
  const m=a.page;
  if(await modal(m,'workspace').isVisible())await modal(m,'workspace').getByRole('button',{name:'关闭',exact:true}).click();
  await m.getByRole('button',{name:'设置与同步',exact:true}).filter({visible:true}).first().click();
  const url=await m.locator('#settings[open]').getByRole('link',{name:'修改账号密码'}).getAttribute('href');
  assert.equal(url,backend+'/notebook-account/password');
  await m.goto(url);
  await m.getByText('正在修改账号：',{exact:false}).waitFor();
  assert.equal(await m.locator('input[name=expectedUsername]').inputValue(),testName);
  const rotated=opaque();
  await m.getByLabel('当前密码').fill(opaque());
  await m.getByLabel('新密码',{exact:true}).fill(rotated);
  await m.getByLabel('确认新密码').fill(rotated);
  await m.getByRole('button',{name:'保存新密码'}).click();
  await m.getByText(/未修改密码/).waitFor();
  assert.equal(await b2.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState().then(()=>200,e=>e.status)),200);
  await m.getByLabel('当前密码').fill(password);
  await m.getByLabel('新密码',{exact:true}).fill(rotated);
  await m.getByLabel('确认新密码').fill(rotated);
  await m.getByRole('button',{name:'保存新密码'}).click();
  await m.getByRole('heading',{name:'密码已修改'}).waitFor();
  assert.equal(await b2.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState().then(()=>200,e=>e.status)),401);
  const verify=await open();
  await verify.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.beginAuth({mode:'login',intent:'cloud-workspace'}));
  const refused=verify.page.waitForResponse(r=>r.url()===backend+'/notebook-account/login'&&r.request().method()==='POST');
  await enter(verify.page,testName,password);
  assert.equal((await refused).status(),401);
  await verify.page.goto(frontend+'/');
  await signIn(verify.page,testName,rotated);
  const after=await verify.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState());
  assert.equal(after.state.entries.shufen[0].id,restoreCase?'version-two':'local-browser-synthetic');
  assert.equal(putCount(),prior);
  await verify.c.close();await applicant.c.close();
 }
 await a.c.close();await b2.c.close();
});

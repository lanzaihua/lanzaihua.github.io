// Real bundled Workerd native source+destination. Synthetic legacy platform identity
// is provided by a private fixture closure, never by public request headers.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes,scryptSync} from 'node:crypto';
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {resolve,join,extname} from 'node:path';
import {createServer,request as httpsRequest} from 'node:https';
import {createServer as httpServer} from 'node:http';
import {connect as localConnect} from 'node:net';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
const pw=resolve(process.env.PLAYWRIGHT_MODULE||'node_modules/playwright-core/index.mjs');
const {chromium}=await import(pathToFileURL(pw));
const nativeRoot=resolve(process.env.NOTEBOOK_NATIVE_FIXTURE_DIR||'infrastructure/cloudflare-notebook');
const esbuild=process.env.NOTEBOOK_ESBUILD_BIN||join(nativeRoot,'node_modules/@esbuild/linux-x64/bin/esbuild');
const miniflare=process.env.NOTEBOOK_MINIFLARE_MODULE||join(nativeRoot,'node_modules/miniflare/dist/src/index.js');
const AUTO=process.env.NOTEBOOK_TEST_AUTOSYNC==='1',DRAFTS=process.env.NOTEBOOK_TEST_DRAFTS==='1',ATTACH=process.env.NOTEBOOK_TEST_ATTACHMENTS==='1';
const OFFLINE=process.env.NOTEBOOK_TEST_OFFLINE_WORKSPACES==='1';
const BIND=process.env.NOTEBOOK_TEST_BINDINGS==='1';
const legacyV10=process.env.NOTEBOOK_LEGACY_V10_SOURCE?resolve(process.env.NOTEBOOK_LEGACY_V10_SOURCE):null;
const REG=process.env.NOTEBOOK_TEST_REGISTRATION==='1',ROTATE=process.env.NOTEBOOK_TEST_ROTATION==='1',SWITCH=process.env.NOTEBOOK_TEST_ACCOUNT_SWITCH==='1';
if(SWITCH&&(!REG||!AUTO))throw Error('account switch requires registration and autosync fixtures');
const VAULT=process.env.NOTEBOOK_TEST_VAULT_BROWSER==='1', BROKER='https://notebook-broker.test';
if(VAULT&&(AUTO||DRAFTS||ATTACH||REG||ROTATE))throw Error('Vault browser acceptance runs separately from autosync, drafts and attachment fixtures.');
const FRONT='https://notebook-front.test',BACK='https://notebook-auth.test',OLD='https://notebook-old.test';
const h=(v,encoding='hex')=>createHash('sha256').update(v).digest(encoding);
const random=()=>randomBytes(32).toString('base64url');
const platform='synthetic-private-ingress-owner';
const legacyUser='legacy-username-preserved';
const oldPassword=random(),newPassword=random();
test('real Chromium with full Pages build and D1-only app verifies local choice, old-account linking, and explicit import', {timeout:BIND||OFFLINE?160000:65000},async t=>{
  const tmp=await mkdtemp(join(resolve('.'),'full-browser-native-'));
  let mf,server,browser;
  t.after(async()=>{await browser?.close();if(server)await new Promise(r=>server.close(r));await mf?.dispose();await rm(tmp,{recursive:true,force:true});});
  const entry=join(tmp,'entry.mjs'),bundle=join(tmp,'bundle.mjs');
  await writeFile(entry,`import worker from ${JSON.stringify(join(nativeRoot,'recovered-gateway/worker.mjs'))};
  import {legacyProofSource} from ${JSON.stringify(join(nativeRoot,'legacy-proof-source.mjs'))};
  ${legacyV10?`import {notebookLogin} from ${JSON.stringify(join(legacyV10,'infrastructure/sites/login.mjs'))};`:''}
  export default {async fetch(request,env,ctx){
    const {origin}=new URL(request.url);const rateLimit=async()=>true;
    if(origin===env.NOTEBOOK_PASSWORD_LEGACY_ORIGIN){
      ${legacyV10?`const path=new URL(request.url).pathname;
      if(path==='/')return new Response('Fixture old notebook');
      if(path==='/notebook/login'){
        const headers=new Headers(request.headers);headers.set('oai-authenticated-user-id',${JSON.stringify(platform)});
        return notebookLogin(new Request(request,{headers}),env.LEGACY_DB);
      }`:''}
      const signingKey=await crypto.subtle.importKey('jwk',JSON.parse(env.TEST_PRIVATE_JWK),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
      return legacyProofSource(request,{oldDb:env.LEGACY_DB,signingKey,subjectKey:new Uint8Array(32).fill(41),rateLimit,
        resolveVerifiedIdentity:async()=>${JSON.stringify(platform)},
        config:{enabled:true,issuer:env.NOTEBOOK_PASSWORD_LEGACY_ORIGIN,audience:env.NOTEBOOK_BACKEND,keyId:env.NOTEBOOK_PASSWORD_LEGACY_KEY_ID}});
    }
    return worker.fetch(request,{...env,NATIVE_REGISTRATION_GLOBAL_LIMIT:{limit:async()=>({success:true})},AUTH_LIMIT:{limit:async()=>({success:true})},ATTACHMENT_LIMIT:{limit:async()=>({success:true})}},ctx);
  }};`);
  assert.equal(spawnSync(esbuild,[entry,'--bundle','--platform=browser','--target=es2022','--format=esm','--external:node:*','--outfile='+bundle],{encoding:'utf8'}).status,0);
  const syntheticKey='synthetic-browser-key-'+random(), serviceToken=random();
  const vaultRoot=process.env.NOTEBOOK_VAULT_FIXTURE_DIR?resolve(process.env.NOTEBOOK_VAULT_FIXTURE_DIR):null;
  if(VAULT&&!vaultRoot)throw Error('Separate vault source must be specified for its optional test.');
  async function extraBundle(name,source){
    const input=join(tmp,name+'.mjs'),out=join(tmp,name+'.out.mjs');
    await writeFile(input,source);
    const b=spawnSync(esbuild,[input,'--bundle','--platform=browser','--target=es2022','--format=esm','--external:node:*','--outfile='+out],{encoding:'utf8'});
    assert.equal(b.status,0,b.stderr);
    return [{type:'ESModule',path:'entry.mjs',contents:await readFile(out,'utf8')}];
  }
  const extra=VAULT?[{
    name:'browser-broker',compatibilityDate:'2025-11-01',compatibilityFlags:['nodejs_compat'],
    routes:['notebook-broker.test/*'],
    modules:await extraBundle('broker',`import w from ${JSON.stringify(join(vaultRoot,'src/vault-broker.mjs'))};
      export default {fetch(r,e){return w.fetch(r,{...e,VAULT_RATE_LIMIT:{limit:async()=>({success:true})}})}};`),
    d1Databases:{DB:'legacy-app-fixture'},serviceBindings:{VAULT_SERVICE:'browser-vault'},
    bindings:{NOTEBOOK_VAULT_SERVICE_TOKEN:serviceToken,NOTEBOOK_PILOT_MODE:'1',NOTEBOOK_PILOT_FRONTEND:FRONT,NOTEBOOK_VAULT_BROKER_ORIGIN:BROKER}
  },{
    name:'browser-vault',compatibilityDate:'2025-11-01',compatibilityFlags:['nodejs_compat'],
    modules:await extraBundle('vault',`import {createVaultWorker} from ${JSON.stringify(join(vaultRoot,'src/private-worker.mjs'))};
      export default createVaultWorker(async (url,init)=>{
        if(url!=='https://api.deepseek.com/chat/completions'||init.redirect!=='error'||
          init.headers.Authorization!==${JSON.stringify('Bearer '+syntheticKey)}||
          !JSON.parse(init.body).messages.some(m=>m.content.includes('第二台设备测试题'))||
          init.body.includes(${JSON.stringify(syntheticKey)}))return new Response(null,{status:500});
        return Response.json({choices:[{message:{role:'assistant',content:'合成浏览器验收回复'}}]});
      });`),
    d1Databases:{API_VAULT_DB:'browser-vault-db'},
    bindings:{API_VAULT_ENABLED:'1',API_VAULT_KEYRING:JSON.stringify({active:'fixture',keys:{fixture:random()}}),
      NOTEBOOK_VAULT_SERVICE_TOKEN:serviceToken,API_VAULT_DEEPSEEK_MODEL:'deepseek-flash'}
  }]:[];
  const origins=[FRONT,BACK,OLD,...(VAULT?[BROKER]:[])];
  const key=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const privateJwk=await crypto.subtle.exportKey('jwk',key.privateKey),publicJwk=await crypto.subtle.exportKey('jwk',key.publicKey);
  const {Miniflare,convertV4MiniflareOptions}=await import(pathToFileURL(miniflare));
  mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{
    name:'recovered-legacy-proof-e2e',compatibilityDate:'2025-11-01',compatibilityFlags:['nodejs_compat'],
    modules:[{type:'ESModule',path:'entry.mjs',contents:await readFile(bundle,'utf8')}],
    d1Databases:{DB:'legacy-app-fixture',NATIVE_AUTH_DB:'legacy-auth-fixture',LEGACY_DB:'source-legacy-fixture'},

    bindings:{NOTEBOOK_PASSWORD_ROTATION_ENABLED:ROTATE?'1':'0',NOTEBOOK_PASSWORD_REGISTRATION_ENABLED:REG?'1':'0',NOTEBOOK_ATTACHMENT_GC_ENABLED:ATTACH?'1':'0',NOTEBOOK_ATTACHMENTS_ENABLED:ATTACH?'1':'0',NOTEBOOK_AUTOSYNC_ENABLED:AUTO?'1':'0',NOTEBOOK_PILOT_MODE:'1',NOTEBOOK_PILOT_FRONTEND:FRONT,NOTEBOOK_RESTORE_ENABLED:'1',NOTEBOOK_PILOT_D1_SNAPSHOTS:'1',NOTEBOOK_PASSWORD_ENABLED:'1',NOTEBOOK_FRONTEND:FRONT,NOTEBOOK_BACKEND:BACK,NOTEBOOK_PASSWORD_LEGACY_ORIGIN:OLD,
      NOTEBOOK_PASSWORD_ENROLLMENT_ENABLED:'1',NOTEBOOK_PASSWORD_LEGACY_ADMISSION_ENABLED:'1',NOTEBOOK_PASSWORD_LEGACY_KEY_ID:'synthetic-legacy-key',
      NOTEBOOK_PASSWORD_LEGACY_PUBLIC_JWK:JSON.stringify(publicJwk),TEST_PRIVATE_JWK:JSON.stringify(privateJwk)}
  },...extra]}));
  const db=await mf.getD1Database('DB'),auth=await mf.getD1Database('NATIVE_AUTH_DB'),old=await mf.getD1Database('LEGACY_DB');
  const schema=async(binding,path,{oneStatementPerLine=false}={})=>{
    const sql=await readFile(path,'utf8');
    const statements=sql.replace(/^--.*$/gm,'').split(oneStatementPerLine?'\n':';').map(s=>s.trim()).filter(Boolean);
    await binding.batch(statements.map(s=>binding.prepare(s)));
  };
  for(const name of ['recovered-gateway/schema.sql','native-flows.sql','recovered-gateway/restore-migration.sql','recovered-gateway/pilot-snapshots.sql'])await schema(db,join(nativeRoot,name));
  if(ROTATE)await schema(db,join(nativeRoot,'native-session-lineage.sql'));
  if(ATTACH)await schema(db,join(nativeRoot,'recovered-gateway/attachment-chunks.sql'));
  await schema(auth,join(nativeRoot,'native-credentials.sql'));
  if(REG){
    await schema(auth,join(nativeRoot,'native-registration.sql'));
    // Each trigger in this migration is one line, with statement separators inside its body.
    await schema(auth,join(nativeRoot,'native-registration-used-names.sql'),{oneStatementPerLine:true});
    const reservedNameGuards=await auth.prepare("SELECT count(*) AS n FROM sqlite_schema WHERE type='trigger' AND name IN ('native_reserve_used_username_insert','native_reserve_used_username_update','native_hold_legacy_username_delete','native_hold_legacy_username_update')").first('n');
    assert.equal(reservedNameGuards,4,'isolated registration must install the same username reservation guards');
  }
  for(const file of ['0001_notebook_accounts.sql','0002_notebook_login.sql','0003_notebook_account_members.sql'])
    await schema(old,join(legacyV10?join(legacyV10,'drizzle'):join(nativeRoot,'fixtures/legacy-schema'),file));
  const keyDb=VAULT?await mf.getD1Database('API_VAULT_DB','browser-vault'):null;
  if(VAULT)await schema(keyDb,join(vaultRoot,'migrations/0001_disabled_vault.sql'));
  const oldIdentity=h(platform),salt=randomBytes(16).toString('hex'),oldSession=random();
  if(!legacyV10){
  await old.prepare('INSERT INTO notebook_credentials VALUES (?,?,?,?)').bind(oldIdentity,legacyUser,salt,
    scryptSync(oldPassword,salt,32,{N:16384,r:8,p:5,maxmem:24*1024*1024}).toString('hex')).run();
  await old.prepare('INSERT INTO notebook_account_sessions VALUES (?,?,?,?)').bind(h(oldSession),oldIdentity,oldIdentity,Date.now()+300000).run();
  }
  await old.prepare('INSERT INTO notebook_accounts VALUES (?,?,?,?,?,?)').bind(oldIdentity,1,random(),'private-old-fixture','2026-12-10T00:00:00Z','{}').run();
  const oldRow=await old.prepare('SELECT * FROM notebook_accounts WHERE account_key=?').bind(oldIdentity).first();
  const buildDir=resolve('dist-notebook-private-preview');
  const secure=spawnSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=notebook-front.test',
    '-addext','subjectAltName=DNS:notebook-front.test,DNS:notebook-auth.test,DNS:notebook-old.test','-keyout',join(tmp,'qa.key'),'-out',join(tmp,'qa.crt')]);
  assert.equal(secure.status,0);
  const requests=[],credentialBoundary={oldPost:false,newPost:false,violations:[]};
  const csp=VAULT?(await readFile(join(buildDir,'_headers'),'utf8')).match(/Content-Security-Policy: ([^\r\n]+)/)?.[1]:null;
  if(VAULT)assert.ok(csp?.includes(BROKER));
  let leaked=false;
  server=createServer({key:await readFile(join(tmp,'qa.key')),cert:await readFile(join(tmp,'qa.crt'))},async(req,res)=>{
    try{
      const host=req.headers.host, origin='https://'+host;
      if(process.env.QA_TRACE==='1')console.log('HTTPS',host,new URL(req.url,origin).pathname,req.method);
      if(!origins.includes(origin))return res.writeHead(404).end();
      const u=new URL(req.url,origin);
      if(origin===FRONT){
        if(u.pathname.includes('..')||!/^\/[A-Za-z0-9_./-]*$/.test(u.pathname))return res.writeHead(404).end();
        const file=u.pathname==='/'?'index.html':u.pathname.slice(1);
        const bytes=await readFile(join(buildDir,file));
        const type={'.html':'text/html; charset=utf-8','.json':'application/json','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json'}[extname(file)]||'application/octet-stream';
        return res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store',...(csp?{'Content-Security-Policy':csp}:{})}).end(bytes);
      }
      const data=[];
      for await(const chunk of req)data.push(chunk);
      const headers=new Headers();
      for(const name of ['origin','cookie','content-type','access-control-request-method','access-control-request-headers','authorization']){
        if(req.headers[name])headers.set(name,req.headers[name]);
      }
      const body=data.length?Buffer.concat(data):undefined;
      const oldSeen=!!body?.includes(oldPassword),newSeen=!!body?.includes(newPassword);
      const oldPost=origin===OLD&&u.pathname==='/notebook-account/connect'&&req.method==='POST';
      const newPost=origin===BACK&&req.method==='POST'&&u.pathname.startsWith('/notebook-account/');
      if(oldSeen&&oldPost)credentialBoundary.oldPost=true;
      if(newSeen&&newPost)credentialBoundary.newPost=true;
      if((oldSeen&&!oldPost)||(newSeen&&!newPost)||
         [req.url,req.headers.referer||'',req.headers.cookie||''].some(v=>v.includes(oldPassword)||v.includes(newPassword))){
        credentialBoundary.violations.push('request crosses credential boundary');
      }
      const out=await mf.dispatchFetch(u.href,{method:req.method,headers,body,redirect:'manual'});
      requests.push({path:u.pathname,method:req.method,status:out.status});
      if(process.env.QA_TRACE==='1')console.log('RESPONSE',u.pathname,out.status,'origin',req.headers.origin||'-','cookie',Boolean(req.headers.cookie));
      const reply={};
      out.headers.forEach((v,k)=>{if(!['content-length','content-encoding','connection'].includes(k))reply[k]=v;});
      reply['Set-Cookie']=out.headers.getSetCookie();
      const bytes=Buffer.from(await out.arrayBuffer());
      if([oldPassword,newPassword].some(x=>bytes.includes(x)||[...out.headers.values()].some(v=>v.includes(x)))){
        credentialBoundary.violations.push('response returns plaintext credential');
      }
      if(VAULT&&(bytes.includes(syntheticKey)||bytes.includes(serviceToken)))leaked=true;
      res.writeHead(out.status,reply).end(bytes);
    }catch(e){if(process.env.QA_TRACE==='1')console.log('TRANSPORT',e.code||e.name);res.writeHead(404).end();}
  });
  if(process.env.QA_TRACE==='1')server.on('tlsClientError',err=>console.log('TLS',err.code));
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const port=server.address().port;
  let proxy;
  if(OFFLINE){
    // A local-only TLS transport for Chromium and its service worker. It cannot
    // connect to arbitrary hosts: every allowed destination is the same fixture.
    const tunnel=httpServer((req,res)=>res.writeHead(404).end());
    const clients=new Set();
    t.after(()=>{for(const socket of clients)socket.destroy();return new Promise(resolve=>tunnel.close(resolve));});
    tunnel.on('connect',(req,client,head)=>{
      if(!origins.some(o=>new URL(o).hostname+':443'===req.url)){client.destroy();return;}
      clients.add(client);client.on('close',()=>clients.delete(client));
      const upstream=localConnect(port,'127.0.0.1',()=>{
        client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
        if(head.length)upstream.write(head);
        upstream.pipe(client);client.pipe(upstream);
      });
      upstream.on('error',()=>client.destroy());client.on('error',()=>upstream.destroy());client.on('close',()=>upstream.destroy());
    });
    tunnel.listen(0,'127.0.0.1');await once(tunnel,'listening');
    proxy={server:'http://127.0.0.1:'+tunnel.address().port};
  }
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',...(proxy?{proxy}:{}),
    args:['--no-sandbox','--disable-http2',...(OFFLINE?['--ignore-certificate-errors']:['--no-proxy-server',
      '--host-resolver-rules='+origins.map(x=>'MAP '+new URL(x).hostname+' 127.0.0.1:'+port).join(',')])]});
  const oldNotebook={entries:{gaodai:[{id:'synthetic-local-entry',title:'本机合成旧错题',summary:'完整浏览器验收专用'}],shufen:[],jieji:[],xijing:[]},prefs:{}};
  async function make(seed=true){
    const context=await browser.newContext({ignoreHTTPSErrors:true,serviceWorkers:OFFLINE?'allow':'block',viewport:{width:390,height:780}});
    if(!OFFLINE)await context.route('**/*',async route=>{
      const request=route.request(),url=new URL(request.url());
      if(!origins.includes(url.origin))return route.abort();
      // Browser evaluates cookies, navigation, CSP and cross-origin behavior
      // on the logical HTTPS origins; only transport is looped back here.
      const headers={...await request.allHeaders(),host:url.host};
      const body=request.postDataBuffer();
      delete headers['content-length'];if(body)headers['content-length']=body.length;
      const out=await new Promise((resolve,reject)=>{
        const req=httpsRequest({hostname:'127.0.0.1',port,path:url.pathname+url.search,method:request.method(),
          servername:url.hostname,headers,rejectUnauthorized:false},res=>{
          const chunks=[];res.on('data',x=>chunks.push(x));res.on('error',reject);res.on('end',()=>resolve({
            status:res.statusCode,headers:Object.fromEntries(Object.entries(res.headers).filter(([k])=>!['connection','transfer-encoding','content-length'].includes(k))
             .map(([k,v])=>[k,Array.isArray(v)?v.join('\n'):v])),body:Buffer.concat(chunks)
          }));
        });
        req.on('error',reject);req.end(body);
      });
      return route.fulfill(out);
    });
    await context.addInitScript(({front,seed,oldNotebook,withAttachment})=>{
      if(seed&&location.origin===front&&!localStorage.getItem('synthetic-fixture-seeded')){
        if(withAttachment){
          const c=document.createElement('canvas');c.width=450;c.height=440;
          const cx=c.getContext('2d'),img=cx.createImageData(c.width,c.height);
          let x=731;
          for(let i=0;i<img.data.length;i+=4){
            x^=x<<13;x^=x>>>17;x^=x<<5;img.data[i]=x&255;img.data[i+1]=(x>>>8)&255;img.data[i+2]=(x>>>16)&255;img.data[i+3]=255;
          }
          cx.putImageData(img,0,0);
          const data=c.toDataURL('image/png');
          oldNotebook.entries.gaodai[0].attachments=[{id:'attachment-fixture',label:'仅供测试',data}];
          localStorage.setItem('synthetic-expected-image',data);
        }
        localStorage.setItem('sanke-cuotiben-v1',JSON.stringify(oldNotebook));
        localStorage.setItem('synthetic-fixture-seeded','yes');
      }
    },{front:FRONT,seed,oldNotebook,withAttachment:ATTACH});
    const page=await context.newPage();page.setDefaultTimeout(10000);if(process.env.QA_TRACE==='1')page.on('pageerror',e=>console.log('PAGE ERROR',e.message));return {context,page};
  }
  const app=async x=>x.page.goto(FRONT+'/',{waitUntil:'domcontentloaded'});
  const modal=(x,kind)=>x.page.locator('dialog[open][data-notebook-pilot="'+kind+'"]');
  const countWrites=()=>requests.filter(r=>r.method==='PUT'&&['/v1/notebook/import','/v1/notebook/state','/v1/notebook/restore'].includes(r.path)).length;
  const count=async()=>db.prepare('SELECT count(*) AS n FROM notebook_accounts').first('n');
  const guest=await make();
  await app(guest);
  try{await modal(guest,'onboarding').getByText('不会自动上传旧资料。', {exact:false}).waitFor();}
  catch(e){if(process.env.QA_TRACE==='1')console.log('FRONT FLAGS',await guest.page.evaluate(()=>({
    origin:location.origin,pages:typeof PAGES==='undefined'?null:PAGES,preview:window.__NOTEBOOK_CLOUD_MIGRATION__?.onboardingEnabled,
    dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>[d.id,d.dataset.notebookPilot,d.querySelector('h2')?.innerText]),
    count:typeof state==='undefined'?null:state.entries.gaodai.length,
    marker:localStorage.getItem('sanke-notebook-onboarding:isolated-preview')
  })));throw e;}
  await modal(guest,'onboarding').getByRole('button',{name:'继续本机'}).click();
  await app(guest);
  await guest.page.locator('#importFile').waitFor({state:'attached'});
  assert.equal(await modal(guest,'onboarding').count(),0);
  assert.ok(await guest.page.evaluate(()=>localStorage.getItem('sanke-cuotiben-v1').includes('synthetic-local-entry')));
  assert.equal(requests.length,0);assert.equal(await count(),0);
  console.log('BROWSER guest choice: no backend calls, local record retained, onboarding not repeated');
  if(DRAFTS&&!OFFLINE){
    await guest.page.evaluate(()=>location.hash='#/gaodai/entries');
    const popup=guest.page.locator('#apiWelcomeDialog[open]');
    if(await popup.count())await guest.page.keyboard.press('Escape');
    const add=()=>guest.page.locator('[data-act=add-entry]:visible').first().click();
    await add();await guest.context.setOffline(true);
    const offline=route=>route.abort('internetdisconnected');
    await guest.context.route('**/*',offline);
    assert.ok(await guest.page.evaluate(async()=>{try{await fetch('/__qa_offline_probe',{cache:'no-store'});return false;}catch{return true;}}));
    const line='断网草稿：x² + y²', raw='  markdown fixture\n$$a^2$$\n';
    const draftBlocks=guest.page.locator('#blockEditors .b-md');
    const priorBlocks=await draftBlocks.count();
    await guest.page.locator('#editor [data-act=add-block]').click();
    await guest.page.waitForFunction(n=>document.querySelectorAll('#blockEditors .b-md').length===n+1,priorBlocks);
    await guest.page.locator('#f-summary').fill(line);
    await draftBlocks.first().fill(raw);
    await draftBlocks.last().fill('unused extra block');
    assert.equal(await draftBlocks.first().inputValue(),raw);
    assert.equal(await draftBlocks.last().inputValue(),'unused extra block');
    await guest.page.waitForFunction(({line,raw})=>Object.keys(localStorage).filter(k=>k.startsWith('sanke-entry-draft-v1:')).some(k=>{
      try{const form=JSON.parse(localStorage.getItem(k))?.form;return form?.fields?.['f-summary']===line&&form.blocks?.[0]?.md===raw&&form.blocks?.at(-1)?.md==='unused extra block';}catch{return false;}
    }),{line,raw});
    assert.equal(requests.length,0);
    assert.ok(!await guest.page.evaluate(s=>String(localStorage.getItem('sanke-cuotiben-v1')).includes(s),line));
    await guest.page.close();await guest.context.unroute('**/*',offline);await guest.context.setOffline(false);
    guest.page=await guest.context.newPage();guest.page.setDefaultTimeout(10000);
    await guest.page.goto(FRONT+'/#/gaodai/entries',{waitUntil:'domcontentloaded'});
    await guest.page.locator('#importFile').waitFor({state:'attached'});
    await add();assert.notEqual(await guest.page.locator('#f-summary').inputValue(),line);
    await guest.page.locator('#editor [data-entry-draft-restore]').click();
    assert.equal(await guest.page.locator('#f-summary').inputValue(),line);
    assert.equal(await guest.page.locator('#blockEditors .b-md').first().inputValue(),raw);
    assert.equal(await guest.page.locator('#blockEditors .b-md').last().inputValue(),'unused extra block');
    await guest.page.locator('#editor [data-act=close-dialog]').last().click();
    await add();
    await guest.page.locator('#editor [data-entry-draft-discard]').click();
    await guest.page.locator('#confirm[open] #confirmOk').click();
    await guest.page.locator('#editor [data-entry-draft-restore]').waitFor({state:'hidden'});
    assert.equal(requests.length,0);assert.equal(await count(),0);
    console.log('BROWSER genuinely offline draft survives a closed tab; recovery preserves exact raw formula and extra block; discard grants no cloud write');
  }


  let registered;
  if(REG){
    const fresh=await make(false),grant=random(),username='browser-registered-user',password=random();
    await auth.prepare('INSERT INTO native_registration_control VALUES(1,1)').run();
    await auth.prepare('INSERT INTO native_registration_grants VALUES(?,?,?,?)').bind(h(grant),username,h(random()),Math.floor(Date.now()/1000)+120).run();
    await app(fresh);
    await modal(fresh,'onboarding').getByRole('button',{name:'注册账号',exact:true}).click();
    await fresh.page.waitForURL(BACK+'/notebook-account/register?*');
    const preRegisterFlow=new URL(fresh.page.url()).searchParams.get('cloud_flow');
    assert.match(preRegisterFlow,/^[A-Za-z0-9_-]{43}$/);
    await fresh.page.locator('input[name=username]').fill(username);
    await fresh.page.locator('input[name=grant]').fill(grant);
    await fresh.page.locator('input[name=password]').fill(password);
    await fresh.page.locator('input[name=confirmPassword]').fill(password);
    await fresh.page.locator('input[name=consent]').check();
    await fresh.page.getByRole('button',{name:'注册',exact:true}).click();
    await fresh.page.waitForURL(BACK+'/notebook-account/login?*');
    assert.equal(new URL(fresh.page.url()).searchParams.get('cloud_flow'),preRegisterFlow);
    const newAccount=await auth.prepare('SELECT account_key,credential_version FROM notebook_credentials WHERE username=?').bind(username).first();
    assert.ok(newAccount?.account_key&&newAccount.credential_version.startsWith('scrypt-'));
    registered={username,password,id:newAccount.account_key};
    assert.equal(await count(),0);assert.equal(countWrites(),0);
    await fresh.page.locator('input[name=username]').fill(username);
    await fresh.page.locator('input[name=password]').fill(password);
    await fresh.page.getByRole('button',{name:'登录',exact:true}).click();
    await fresh.page.waitForURL(FRONT+'/');
    await fresh.page.waitForFunction(()=>window.__NOTEBOOK_CLOUD_MIGRATION__?.hasSession(),null,{timeout:10000});
    assert.equal(await db.prepare('SELECT role FROM oidc_admissions WHERE account=?').bind(newAccount.account_key).first('role'),'owner');
    assert.equal(await count(),0);assert.equal(countWrites(),0);
    await fresh.context.close();
    console.log('BROWSER invited new user registers from the Pages prompt, preserves its handoff, and obtains access without manual admission and returns with zero notebook writes');
  }

  const owner=await make();
  if(legacyV10){
    async function registerV10(who,username,password){
      // The fixture registers through the exact v10 HTTP handler and installs its
      // normal session cookie; the cross-site handoff itself runs in Chromium.
      const reply=await mf.dispatchFetch(OLD+'/notebook/login',{method:'POST',redirect:'manual',
        headers:{Origin:OLD},body:new URLSearchParams({intent:'register',username,password,confirm:password,next:'/'})});
      assert.equal(reply.status,303);
      const cookie=reply.headers.get('set-cookie')?.match(/^__Host-notebook-session=([A-Za-z0-9_-]{43});/);
      assert.ok(cookie);
      await who.context.addCookies([{name:'__Host-notebook-session',value:cookie[1],url:OLD,secure:true,httpOnly:true,sameSite:'Lax'}]);
    }
    await registerV10(owner,legacyUser,oldPassword);
    assert.equal(await old.prepare('SELECT account_key FROM notebook_credentials WHERE username=?').bind(legacyUser).first('account_key'),oldIdentity);
    const second=await make(false),secondPassword=random();
    await registerV10(second,'second-synthetic-notebook',secondPassword);
    assert.notEqual(await old.prepare('SELECT account_key FROM notebook_credentials WHERE username=?').bind('second-synthetic-notebook').first('account_key'),oldIdentity);
    await second.page.goto(BACK+'/notebook-account/start');
    await second.page.getByRole('button',{name:'前往原站验证'}).click();
    await second.page.waitForURL(OLD+'/notebook-account/connect?*');
    await second.page.locator('input[name=password]').fill(secondPassword);
    await second.page.locator('input[name=consent]').check();
    const rejected=second.page.waitForResponse(r=>r.request().method()==='POST'&&r.url()===OLD+'/notebook-account/connect');
    await second.page.getByRole('button',{name:'验证并继续'}).click();
    assert.equal((await rejected).status(),403);
    await second.page.getByText('无法继续接续').first().waitFor();
    assert.equal(await auth.prepare('SELECT count(*) AS n FROM notebook_credentials').first('n'),REG?1:0);
    await second.context.close();
    console.log('BROWSER actual v10 registration: second account cannot be enrolled using ordinary membership');
  }else{
    await owner.context.addCookies([{name:'__Host-notebook-session',value:oldSession,url:OLD,secure:true,httpOnly:true,sameSite:'Lax'}]);
  }
  const readOriginalCredential=()=>old.prepare('SELECT password_salt,password_hash FROM notebook_credentials WHERE account_key=?').bind(oldIdentity).first();
  const originalCredential=await readOriginalCredential();
  assert.ok(originalCredential?.password_hash);
  await owner.page.goto(BACK+'/notebook-account/start');
  await owner.page.getByRole('button',{name:'前往原站验证'}).click();
  await owner.page.waitForURL(OLD+'/notebook-account/connect?*');
  await owner.page.locator('input[name=password]').fill(oldPassword);
  await owner.page.locator('input[name=consent]').check();
  await owner.page.getByRole('button',{name:'验证并继续'}).click();
  await owner.page.waitForURL(BACK+'/notebook-account/callback');
  await owner.page.locator('input[name=password]').fill(newPassword);
  await owner.page.locator('input[name=confirmPassword]').fill(newPassword);
  await owner.page.locator('input[name=consent]').check();
  await owner.page.getByRole('button',{name:'接续账号'}).click();
  await owner.page.waitForURL(BACK+'/notebook-account/login');
  const c=await auth.prepare('SELECT account_key,username,password_hash FROM notebook_credentials WHERE username=?').bind(legacyUser).first();
  assert.equal(c?.username,legacyUser);assert.notEqual(c.account_key,oldIdentity);
  assert.ok(c.password_hash!==newPassword&&c.password_hash!==originalCredential.password_hash,'new credential must not copy old hash or store plaintext');
  const retained=await readOriginalCredential();
  assert.ok(retained?.password_salt===originalCredential.password_salt&&retained?.password_hash===originalCredential.password_hash,'old credential must stay unchanged');
  assert.deepEqual(credentialBoundary,{oldPost:true,newPost:true,violations:[]});
  console.log('BROWSER old and new passwords stayed on their own origins; no plaintext in headers or response bodies; old hash unchanged');
  assert.deepEqual(await old.prepare('SELECT * FROM notebook_accounts WHERE account_key=?').bind(oldIdentity).first(),oldRow);
  assert.equal(await count(),0);
  assert.equal(await db.prepare('SELECT role FROM oidc_admissions WHERE account=?').bind(c.account_key).first('role'),null,'claim alone cannot grant app admission');
  console.log('BROWSER old account linked: original username kept, old data unchanged, no new notebook yet');

  async function login(x,password=newPassword){
    await app(x);
    await modal(x,'onboarding').getByRole('button',{name:'登录已有账号'}).click();
    await x.page.waitForURL(BACK+'/notebook-account/login?*');
    await x.page.locator('input[name=username]').fill(legacyUser);
    await x.page.locator('input[name=password]').fill(password);
    await x.page.getByRole('button',{name:'登录',exact:true}).click();
    await x.page.waitForURL(FRONT+'/');
  }
  if(OFFLINE){
    assert.ok(registered);
    const x=await make();
    async function booted(){await x.page.waitForFunction(()=>window.__NOTEBOOK_PILOT_PENDING_NOTICE__===false);}
    async function submit(username,password){
      await x.page.waitForURL(BACK+'/notebook-account/login?*');
      await x.page.locator('input[name=username]').fill(username);
      await x.page.locator('input[name=password]').fill(password);
      await x.page.getByRole('button',{name:'登录',exact:true}).click();
      await x.page.waitForURL(FRONT+'/');
      await booted();
      assert.equal(await x.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.hasSession()),true);
    }
    async function dismiss(){
      const auto=modal(x,'autosync');
      if(await auto.isVisible())await auto.getByRole('button',{name:'关闭',exact:true}).click();
      if(await x.page.locator('#apiWelcomeDialog[open]').isVisible())await x.page.keyboard.press('Escape');
    }
    async function switchTo(username,password){
      await dismiss();
      await x.page.locator('[data-act=open-settings]:visible').first().click();
      await x.page.getByRole('button',{name:'切换云端账号',exact:true}).click();
      await submit(username,password);
    }
    async function writeEntry(text){
      await x.page.evaluate(()=>location.hash='#/gaodai/entries');
      await dismiss();
      await x.page.locator('[data-act=add-entry]:visible').first().click();
      await x.page.locator('#f-summary').fill(text);
      await x.page.locator('#editor [data-act=save-entry]').click();
      await x.page.waitForFunction(t=>{
        const k=window.__NOTEBOOK_LOCAL_WORKSPACE__.name('sanke-cuotiben-v1');
        return String(localStorage.getItem(k)).includes(t);
      },text);
    }
    async function keys(){
      return x.page.evaluate(()=>({key:window.__NOTEBOOK_LOCAL_WORKSPACE__.name('sanke-cuotiben-v1'),scope:window.__NOTEBOOK_LOCAL_WORKSPACE__.scope}));
    }
    async function local(){
      const {key}=await keys();
      return x.page.evaluate(k=>localStorage.getItem(k)||'',key);
    }
    await app(x);
    await modal(x,'onboarding').getByRole('button',{name:'登录已有账号'}).click();
    await submit(legacyUser,newPassword);
    const a=await keys();
    assert.ok(!(await local()).includes('synthetic-local-entry'));
    const firstMigration=modal(x,'guest-copy');
    await firstMigration.getByText('错题 1 条',{exact:false}).waitFor();
    assert.equal(countWrites(),0);
    await firstMigration.getByRole('button',{name:'暂不复制'}).click();
    assert.ok(!(await local()).includes('synthetic-local-entry'));
    await dismiss();
    // Allow the shell to cache public app assets, then take the network away.
    await x.page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:30000});
    await x.context.setOffline(true);
    await writeEntry('甲账号真实断网错题');
    await x.page.evaluate(()=>location.hash='#/notes/kb');
    await x.page.locator('[data-act=kb-new]:visible').first().click();
    await x.page.locator('#kbTitle').fill('甲账号独立笔记');
    await x.page.locator('#kbBody').fill('断网公式 $$x^2+y^2$$');
    await x.page.waitForFunction(()=>document.querySelector('#kbSaved')?.textContent==='已保存');
    assert.equal(countWrites(),0);
    await x.page.reload({waitUntil:'domcontentloaded'});
    await booted();
    assert.deepEqual(await keys(),a);
    assert.ok((await local()).includes('甲账号真实断网错题')&&(await local()).includes('断网公式 $$x^2+y^2$$'));
    assert.equal(await x.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.hasSession()),false);
    // A brand-new tab cannot reuse the verified tab's offline scope.
    const separate=await x.context.newPage();
    await separate.goto(FRONT+'/',{waitUntil:'domcontentloaded'});
    await separate.waitForFunction(()=>window.__NOTEBOOK_PILOT_PENDING_NOTICE__===false);
    assert.equal(await separate.evaluate(()=>window.__NOTEBOOK_LOCAL_WORKSPACE__.scope),null);
    assert.ok(await separate.evaluate(()=>localStorage.getItem('sanke-cuotiben-v1').includes('synthetic-local-entry')));
    await separate.close();
    await x.context.setOffline(false);
    await switchTo(registered.username,registered.password);
    const b=await keys();
    assert.notEqual(b.scope,a.scope);assert.notEqual(b.key,a.key);
    assert.ok(!(await local()).includes('甲账号真实断网错题'));
    await dismiss();
    await x.page.locator('[data-act=open-settings]:visible').first().click();
    await x.page.getByRole('button',{name:'复制访客旧资料'}).click();
    const secondMigration=modal(x,'guest-copy');
    await secondMigration.getByText('错题 1 条',{exact:false}).waitFor();
    const guestBefore=await x.page.evaluate(()=>localStorage.getItem('sanke-cuotiben-v1'));
    assert.ok(guestBefore.includes('synthetic-local-entry'));
    assert.ok(!(await local()).includes('synthetic-local-entry'));
    await secondMigration.getByRole('button',{name:'确认复制到本机'}).click();
    await secondMigration.getByText('已复制到此账号的本机工作区，未上传云端。').waitFor();
    assert.ok((await local()).includes('synthetic-local-entry'));
    assert.equal(await x.page.evaluate(()=>localStorage.getItem('sanke-cuotiben-v1')),guestBefore);
    if(ATTACH)assert.equal(await x.page.evaluate(k=>{
      const copied=JSON.parse(localStorage.getItem(k)).entries.gaodai.find(e=>e.id==='synthetic-local-entry');
      return copied.attachments[0].data===localStorage.getItem('synthetic-expected-image');
    },b.key),true);
    assert.equal(countWrites(),0);
    await secondMigration.getByRole('button',{name:'关闭',exact:true}).click();
    await x.page.getByRole('button',{name:'复制访客旧资料'}).click();
    await x.page.getByText('目标工作区已有资料或已开启同步，没有覆盖。',{exact:true}).last().waitFor();
    assert.equal(await secondMigration.isVisible(),false);
    await x.page.keyboard.press('Escape');
    await x.context.setOffline(true);
    await writeEntry('乙账号独立错题');
    await x.page.reload({waitUntil:'domcontentloaded'});await booted();
    assert.deepEqual(await keys(),b);
    assert.ok((await local()).includes('乙账号独立错题')&&!(await local()).includes('甲账号真实断网错题'));
    await x.context.setOffline(false);
    await switchTo(legacyUser,newPassword);
    assert.deepEqual(await keys(),a);
    assert.ok((await local()).includes('甲账号真实断网错题')&&!(await local()).includes('乙账号独立错题'));
    assert.equal(countWrites(),0);
    assert.equal(await count(),0);
    await dismiss();
    await x.page.locator('[data-act=open-settings]:visible').first().click();
    await x.page.getByRole('button',{name:'选择是否导入旧资料',exact:true}).click();
    const importDialog=modal(x,'import');
    await importDialog.getByText('目标：'+legacyUser).waitFor();
    assert.equal(countWrites(),0);
    await importDialog.getByRole('button',{name:'确认导入并开启自动同步'}).click();
    await importDialog.getByText('云端已确认导入', {exact:false}).waitFor();
    assert.equal(countWrites(),1);
    assert.equal(await count(),1);
    const cloud=await x.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState());
    assert.ok(JSON.stringify(cloud.state).includes('断网公式 $$x^2+y^2$$'));
    assert.ok(!JSON.stringify(cloud.state).includes('乙账号独立错题'));
    await importDialog.getByRole('button',{name:'保留本机并关闭'}).click();
    if(!await x.page.locator('#settings[open]').isVisible())await x.page.locator('[data-act=open-settings]:visible').first().click();
    await x.context.setOffline(true);
    const lockNavigation=x.page.waitForNavigation({waitUntil:'domcontentloaded'});
    await x.page.getByRole('button',{name:'退出本机工作区'}).click();
    await lockNavigation;await booted();
    assert.equal((await keys()).scope,null);
    assert.ok((await local()).includes('synthetic-local-entry'));
    assert.ok(!(await local()).includes('甲账号真实断网错题'));
    assert.equal(countWrites(),1);
    console.log('BROWSER complete scoped shell: two accounts edit and reload genuinely offline, a new tab cannot open the prior account, switching back preserves originals, guest copy stays local and preserves the source, explicit import contains only A, locking drops back to the unchanged guest workspace');
    return;
  }
  await login(owner);
  assert.equal(await db.prepare('SELECT role FROM oidc_admissions WHERE account=?').bind(c.account_key).first('role'),'owner','re-authenticated legacy owner enters the workspace');
  assert.equal(await db.prepare('SELECT revision FROM notebook_accounts WHERE account_key=?').bind(c.account_key).first('revision'),null,'entering workspace does not upload local data');
  await modal(owner,'import').getByText('目标：'+legacyUser).waitFor();
  assert.equal(await count(),0);assert.equal(countWrites(),0);
  await modal(owner,'import').getByRole('button',{name:'保留本机并关闭'}).click();
  assert.equal(await count(),0);assert.equal(countWrites(),0);
  assert.ok(await owner.page.evaluate(()=>localStorage.getItem('sanke-cuotiben-v1').includes('synthetic-local-entry')));
  console.log('BROWSER authenticated preview then decline: no writes, local original retained');
  const upload=await make();await login(upload);
  await modal(upload,'import').getByRole('button',{name:AUTO?'确认导入并开启自动同步':'确认导入云端'}).click();
  await modal(upload,'import').getByText('云端已确认导入，本机原件仍保留。').waitFor();
  assert.equal(await count(),1);assert.equal(countWrites(),1);
  assert.ok(await upload.page.evaluate(()=>localStorage.getItem('sanke-cuotiben-v1').includes('synthetic-local-entry')));
  let expectedAttachment;
  if(ATTACH){
    const ref=await db.prepare('SELECT size,part_count,completed FROM notebook_attachment_files').first();
    assert.ok(ref.size>524288);assert.ok(ref.part_count>1);assert.equal(ref.completed,1);
    const existing=await db.prepare('SELECT content FROM notebook_pilot_snapshots').first('content');
    assert.ok(existing.includes('notebook-d1-attachment-v1'));assert.ok(!existing.includes('data:image/png;base64,'));
    expectedAttachment=await upload.page.evaluate(()=>localStorage.getItem('synthetic-expected-image'));
    const actual=await upload.page.evaluate(async()=>{const value=await window.__NOTEBOOK_CLOUD_MIGRATION__.getState();return value.state.entries.gaodai[0].attachments[0].data;});
    assert.equal(actual,expectedAttachment);
    assert.equal((await upload.page.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth;},actual)),450);
    console.log('BROWSER valid large image is chunked in D1, snapshot holds only a private reference, hydrated bytes match and decode');
  }
  if(AUTO){
    await modal(upload,'import').getByText('自动同步已开启。',{exact:false}).waitFor();
    await modal(upload,'import').getByRole('button',{name:'保留本机并关闭'}).click();
    const summary='普通编辑器自动同步验收';
    await upload.page.evaluate(()=>location.hash='#/gaodai/entries');
    const buttons=upload.page.locator('[data-act=add-entry]:visible');await buttons.first().click();
    await upload.page.locator('#f-summary').fill(summary);
    if(DRAFTS){
      await upload.page.waitForFunction(()=>document.querySelector('#editor [data-entry-draft-status]')?.textContent.includes('草稿已存本机'));
      const pending=await upload.page.evaluate(()=>Object.keys(localStorage).find(k=>k.startsWith('sanke-entry-draft-v1:')));
      assert.ok(pending);assert.equal(countWrites(),1);
      await upload.page.locator('#editor [data-act=save-entry]').click();
      await upload.page.waitForFunction(k=>localStorage.getItem(k)===null,pending);
    }else await upload.page.locator('#editor [data-act=save-entry]').click();
    await upload.page.waitForFunction(s=>String(localStorage.getItem('sanke-cuotiben-v1')).includes(s),summary);
    const detector=async(expected)=>db.prepare('SELECT revision FROM notebook_accounts WHERE account_key=?').bind(c.account_key).first('revision').then(n=>n===expected);
    for(let i=0;i<100&&!await detector(2);i++)await new Promise(r=>setTimeout(r,80));
    assert.ok(await detector(2));assert.equal(countWrites(),2);
    const reader=await make(false);await login(reader);
    await modal(reader,'autosync').getByRole('button',{name:'确认开启自动同步'}).click();
    await modal(reader,'autosync').getByText('自动云同步已开启。').waitFor();
    await reader.page.waitForFunction(s=>String(localStorage.getItem('sanke-cuotiben-v1')).includes(s),summary);
    if(ATTACH){
      const image=await reader.page.evaluate(()=>JSON.parse(localStorage.getItem('sanke-cuotiben-v1')).entries.gaodai.find(e=>e.id==='synthetic-local-entry').attachments[0].data);
      assert.equal(image,expectedAttachment);
      console.log('BROWSER separate authenticated device restores the same D1 image');
    }
    if(SWITCH){
      const localBefore=await reader.page.evaluate(()=>localStorage.getItem('sanke-cuotiben-v1'));
      const ownerBefore=await reader.page.evaluate(()=>localStorage.getItem('notebook-local-owner-v1:isolated-preview'));
      assert.ok(localBefore.includes('synthetic-local-entry'));assert.match(ownerBefore,/^[a-zA-Z0-9_-]{43}$/);
      await modal(reader,'autosync').getByRole('button',{name:'关闭自动同步',exact:true}).click();
      assert.equal(await reader.page.evaluate(()=>localStorage.getItem('sanke-notebook-autosync-v1:isolated-preview')),null);
      assert.equal(await reader.page.evaluate(()=>localStorage.getItem('notebook-local-owner-v1:isolated-preview')),ownerBefore);
      await modal(reader,'autosync').getByRole('button',{name:'关闭',exact:true}).click();
      const unsent='账号 A 未同步的本机编辑';
      await reader.page.evaluate(()=>location.hash='#/gaodai/entries');
      await reader.page.locator('[data-act=add-entry]:visible').first().click();
      await reader.page.locator('#f-summary').fill(unsent);
      await reader.page.locator('#editor [data-act=save-entry]').click();
      await reader.page.waitForFunction(mark=>String(localStorage.getItem('sanke-cuotiben-v1')).includes(mark),unsent);
      assert.equal(countWrites(),2);
      await reader.page.locator('[data-act=open-settings]:visible').first().click();
      await reader.page.locator('#settings').getByRole('button',{name:'切换云端账号',exact:true}).click();
      await reader.page.waitForURL(BACK+'/notebook-account/login?*');
      await reader.page.locator('input[name=username]').fill(registered.username);
      await reader.page.locator('input[name=password]').fill(registered.password);
      await reader.page.getByRole('button',{name:'登录',exact:true}).click();
      await reader.page.waitForURL(FRONT+'/');
      await modal(reader,'autosync').getByRole('button',{name:'关闭',exact:true}).click();
      assert.deepEqual(await reader.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState().then(r=>({rev:r.rev,record:r.state}))),{rev:0,record:null});
      await reader.page.locator('[data-act=open-settings]:visible').first().click();
      await reader.page.locator('#settings [data-act=open-cloud-import]').click();
      await modal(reader,'import').getByText('本机已绑定其他账号，未上传任何资料。').waitFor();
      assert.equal(await modal(reader,'import').locator('[data-submit]').isEnabled(),false);
      assert.ok(await reader.page.evaluate(mark=>{const raw=localStorage.getItem('sanke-cuotiben-v1');return raw.includes('synthetic-local-entry')&&raw.includes(mark);},unsent));
      assert.equal(await db.prepare('SELECT count(*) AS n FROM notebook_accounts WHERE account_key=?').bind(registered.id).first('n'),0);
      assert.equal(countWrites(),2);assert.ok(await detector(2));
      console.log('BROWSER same-browser account change after disabling sync: old notebook preserved locally, other account remains empty, cross-account import blocked');
      const active=await make(false);await login(active);
      await modal(active,'autosync').getByRole('button',{name:'确认开启自动同步'}).click();
      await modal(active,'autosync').getByText('自动云同步已开启。').waitFor();
      const activeConsent=await active.page.evaluate(()=>localStorage.getItem('sanke-notebook-autosync-v1:isolated-preview'));
      assert.ok(activeConsent);
      await modal(active,'autosync').getByRole('button',{name:'关闭',exact:true}).click();
      const privateDraft='草稿 A：未提交的原始公式';
      const draftBody='$$\\frac{x}{2}$$';
      async function openNew(who){
        await who.page.evaluate(()=>location.hash='#/gaodai/entries');
        const welcome=who.page.locator('#apiWelcomeDialog[open]');
        if(await welcome.count())await who.page.keyboard.press('Escape');
        await who.page.locator('[data-act=add-entry]:visible').first().click();
      }
      await openNew(active);
      await active.page.locator('#f-summary').fill(privateDraft);
      await active.page.locator('#blockEditors .b-md').first().fill(draftBody);
      await active.page.waitForFunction(()=>document.querySelector('#editor [data-entry-draft-status]')?.textContent.includes('草稿已存本机'));
      await active.page.locator('#editor [data-act=close-dialog]').last().click();
      assert.ok(await active.page.evaluate(needle=>Object.keys(localStorage).some(k=>k.startsWith('sanke-entry-draft-v1:')&&localStorage.getItem(k).includes(needle)),privateDraft));
      async function switchTo(username,password,beforeSubmit){
        await active.page.locator('[data-act=open-settings]:visible').first().click();
        await active.page.locator('#settings').getByRole('button',{name:'切换云端账号',exact:true}).click();
        await active.page.waitForURL(BACK+'/notebook-account/login?*');
        await active.page.locator('input[name=username]').fill(username);
        await active.page.locator('input[name=password]').fill(password);
        beforeSubmit?.();
        await active.page.getByRole('button',{name:'登录',exact:true}).click();
        await active.page.waitForURL(FRONT+'/');
      }

      // Count outgoing notebook mutations in this browser, even if blocked by the backend.
      const otherAccountMutationAttempts=[];
      const trackOtherAccountMutation=request=>{
        const url=new URL(request.url());
        if(url.origin===BACK&&url.pathname.startsWith('/v1/notebook/')&&['POST','PUT','PATCH','DELETE'].includes(request.method())){
          otherAccountMutationAttempts.push([request.method(),url.pathname]);
        }
      };

      try{
        await switchTo(registered.username,registered.password,()=>active.page.on('request',trackOtherAccountMutation));
        await active.page.waitForFunction(()=>window.__NOTEBOOK_CLOUD_MIGRATION__?.hasSession());
        await modal(active,'autosync').getByText('本机已绑定其他账号，没有上传。').waitFor();
        // Exceed both the initial auto-scan and sync debounce while B is still active.
        await new Promise(resolve=>setTimeout(resolve,3500));
        assert.deepEqual(otherAccountMutationAttempts,[],'A draft must not cause any outgoing mutation under B');
        assert.equal(await db.prepare('SELECT count(*) AS n FROM notebook_accounts WHERE account_key=?').bind(registered.id).first('n'),0);
        assert.ok(await detector(2),'A cloud revision unchanged while B is active');
        console.log('BROWSER retained consent with B active: no outgoing notebook mutation; A cloud revision unchanged');
      }finally{active.page.off('request',trackOtherAccountMutation);}
      assert.equal(await active.page.evaluate(()=>localStorage.getItem('sanke-notebook-autosync-v1:isolated-preview')),activeConsent);
      assert.equal(await active.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState().then(r=>r.rev)),0);
      assert.equal(await db.prepare('SELECT count(*) AS n FROM notebook_accounts WHERE account_key=?').bind(registered.id).first('n'),0);
      assert.equal(countWrites(),2);
      await modal(active,'autosync').getByRole('button',{name:'关闭',exact:true}).click();
      await openNew(active);
      assert.equal(await active.page.locator('#editor [data-entry-draft-restore]').isVisible(),false);
      assert.notEqual(await active.page.locator('#f-summary').inputValue(),privateDraft);
      assert.notEqual(await active.page.locator('#blockEditors .b-md').first().inputValue(),draftBody);
      await active.page.locator('#editor [data-act=close-dialog]').last().click();
      await switchTo(legacyUser,newPassword);
      // The ticket can exchange before the initial shell has bound its click handlers.
      await active.page.waitForFunction(()=>window.__NOTEBOOK_PILOT_PENDING_NOTICE__===false);
      await active.page.waitForFunction(()=>window.__NOTEBOOK_CLOUD_MIGRATION__?.hasSession());
      if(await active.page.locator('#apiWelcomeDialog[open]').isVisible())await active.page.keyboard.press('Escape');
      await active.page.locator('[data-act=open-settings]:visible').first().click();
      await active.page.locator('#settings [data-cloud-autosync-status]').getByText('自动云同步已开启。',{exact:true}).waitFor();
      // Let the initial auto-AI scan (2500 ms) and a sync debounce (750 ms) pass.
      // A device with no AI configuration must not rewrite the queued entry.
      await new Promise(resolve=>setTimeout(resolve,3500));
      assert.equal(countWrites(),2);
      assert.equal(await active.page.evaluate(()=>localStorage.getItem('sanke-notebook-autosync-v1:isolated-preview')),activeConsent);
      await active.page.keyboard.press('Escape');
      await openNew(active);
      await active.page.locator('#editor [data-entry-draft-restore]').click();
      assert.equal(await active.page.locator('#f-summary').inputValue(),privateDraft);
      assert.equal(await active.page.locator('#blockEditors .b-md').first().inputValue(),draftBody);
      assert.ok(await detector(2));assert.equal(countWrites(),2);
      if(BIND){
        const key='sanke-notebook-account-bindings-v1:isolated-preview';
        async function manage(){
          await active.page.locator('[data-act=open-settings]:visible').first().click();
          await active.page.locator('#settings [data-act=manage-cloud-accounts]').click();
          return modal(active,'accounts');
        }
        async function enter(username,password){
          await active.page.waitForURL(BACK+'/notebook-account/login?*');
          await active.page.locator('input[name=username]').fill(username);
          await active.page.locator('input[name=password]').fill(password);
          await active.page.getByRole('button',{name:'登录',exact:true}).click();
          await active.page.waitForURL(FRONT+'/');
          await active.page.waitForFunction(()=>window.__NOTEBOOK_PILOT_PENDING_NOTICE__===false);
        }
        async function remember(dialog,label){
          await dialog.getByLabel('当前账号的本机昵称').fill(label);
          await dialog.getByRole('button',{name:'保存昵称'}).click();
          await dialog.getByText('已记住此账号。只保存在本机浏览器。').waitFor();
        }
        await active.page.keyboard.press('Escape');
        let panel=await manage();
        await remember(panel,'练习本甲');
        await panel.getByText('登录其他账号前会先退出当前账号。',{exact:false}).waitFor();
        const beforeFailedBind=(await active.context.storageState()).origins.find(x=>x.origin===FRONT)?.localStorage.find(x=>x.name===key)?.value;
        assert.deepEqual(JSON.parse(beforeFailedBind).map(row=>row.label),['练习本甲']);
        const beforeWrongWrites=countWrites(), wrongBindingCalls=[];
        const watchWrongBinding=req=>{
          const url=new URL(req.url());
          if(url.origin===BACK)wrongBindingCalls.push(url.pathname);
        };
        active.page.on('request',watchWrongBinding);
        await panel.getByRole('button',{name:'登录并绑定其他账号'}).click();
        await active.page.waitForURL(BACK+'/notebook-account/login?*');
        const localRetryUrl=active.page.url();
        await active.page.locator('input[name=username]').fill(registered.username);
        await active.page.locator('input[name=password]').fill('IncorrectSyntheticPassword012aA');
        const badBind=active.page.waitForResponse(r=>r.request().method()==='POST'&&r.url()===BACK+'/notebook-account/login');
        await active.page.getByRole('button',{name:'登录',exact:true}).click();
        assert.equal((await badBind).status(),401);
        assert.equal(new URL(active.page.url()).origin,BACK);
        active.page.off('request',watchWrongBinding);
        assert.equal(wrongBindingCalls.some(path=>path.startsWith('/v1/notebook/')),false);
        assert.equal(countWrites(),beforeWrongWrites);
        const afterFailedBind=(await active.context.storageState()).origins.find(x=>x.origin===FRONT)?.localStorage.find(x=>x.name===key)?.value;
        assert.equal(afterFailedBind,beforeFailedBind);
        console.log('BROWSER wrong password during binding does not add an alias or access any notebook endpoint');
        await active.page.goto(localRetryUrl);
        await enter(registered.username,registered.password);
        panel=modal(active,'accounts');
        await remember(panel,'练习本乙');
        const saved=await active.page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
        assert.deepEqual(saved.map(r=>r.label),['练习本甲','练习本乙']);
        assert.ok(saved.every(r=>Object.keys(r).sort().join(',')==='label,scope'));
        assert.notEqual(saved[0].scope,saved[1].scope);
        // Deliberately signing into the other *synthetic* account does not open its notebook.
        const selectedRequests=[];
        const recordSelected=req=>{const url=new URL(req.url());if(url.origin===BACK)selectedRequests.push(url.pathname);};
        active.page.on('request',recordSelected);
        await panel.getByRole('button',{name:'登录 练习本甲'}).click();
        await enter(registered.username,registered.password);
        panel=modal(active,'accounts');
        await panel.getByText('登录的不是所选账号，未打开任何云端资料。').waitFor();
        assert.equal(await active.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.hasSession()),false);
        active.page.off('request',recordSelected);
        assert.equal(selectedRequests.includes('/v1/notebook/state'),false,selectedRequests.join(' '));
        await panel.getByRole('button',{name:'登录 练习本甲'}).click();
        await enter(legacyUser,newPassword);
        assert.equal(await active.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.hasSession()),true);
        if(await active.page.locator('#apiWelcomeDialog[open]').isVisible())await active.page.keyboard.press('Escape');
        panel=await manage();
        await panel.getByText('练习本甲（当前）',{exact:true}).waitFor();
        await panel.getByRole('button',{name:'移除 练习本乙'}).click();
        await panel.getByText('已移除此浏览器的快捷入口；账号和资料未删除。').waitFor();
        assert.deepEqual((await active.page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).map(r=>r.label),['练习本甲']);
        assert.ok(await detector(2));assert.equal(countWrites(),2);
        console.log('BROWSER remembers two verified aliases only, rejects wrong selected account without notebook reads, removes shortcut without cloud writes');
      }
      await active.context.close();
      console.log('BROWSER draft scoped to the signed-in account; no draft restore on B; returning to A recovers the exact unsent formula, and A sync resumes');
    }
    await reader.context.close();
    await upload.page.locator('[data-act=open-settings]:visible').first().click();
    await upload.page.locator('#settings [data-act=open-cloud-autosync]').click();
    await modal(upload,'autosync').getByRole('button',{name:'查看可恢复版本'}).click();
    await modal(upload,'autosync').getByText('将恢复到第 1 版',{exact:false}).waitFor();
    assert.ok(await detector(2));assert.equal(countWrites(),2);
    await modal(upload,'autosync').getByRole('button',{name:'确认恢复'}).click();
    await modal(upload,'autosync').getByText('已恢复，本机已更新。').waitFor();
    assert.ok(await detector(3));assert.equal(countWrites(),3);
    const localAfter=await upload.page.evaluate(()=>localStorage.getItem('sanke-cuotiben-v1'));
    assert.ok(localAfter.includes('synthetic-local-entry'));assert.ok(!localAfter.includes(summary));
    if(ATTACH)assert.equal(JSON.parse(localAfter).entries.gaodai.find(e=>e.id==='synthetic-local-entry').attachments[0].data,expectedAttachment);
    console.log('BROWSER automatic sync from an ordinary editor, second device reads changed data, and local/cloud rollback concur');
    await modal(upload,'autosync').getByRole('button',{name:'关闭',exact:true}).click();
    await upload.page.locator('#settings [data-act=reset-state]').click();
    await upload.page.locator('#confirm[open] #confirmOk').click();
    await upload.page.waitForFunction(()=>!String(localStorage.getItem('sanke-cuotiben-v1')).includes('synthetic-local-entry'));
    assert.equal(await upload.page.evaluate(()=>localStorage.getItem('sanke-notebook-autosync-v1:isolated-preview')),null);
    await new Promise(r=>setTimeout(r,1100));assert.equal(countWrites(),3);assert.ok(await detector(3));
    console.log('BROWSER explicitly local reset disconnects sync and leaves the cloud revision intact');
    if(ROTATE){
      const second=await make(false);await login(second);
      const metaStatus=async who=>who.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__?.previewTarget().then(()=>200,e=>e.status));
      assert.equal(await metaStatus(second),200);
      const change=await make(false);await login(change);
      await modal(change,'autosync').getByRole('button',{name:'关闭',exact:true}).click();
      await change.page.locator('[data-act=open-settings]:visible').first().click();
      const link=change.page.locator('#settings').getByRole('link',{name:'修改账号密码'});
      assert.equal(await link.getAttribute('href'),BACK+'/notebook-account/password');
      // Follow the real settings URL in the same authenticated browser context.
      await change.page.goto(await link.getAttribute('href'));
      const replacement=random();
      async function attempt(current){
        await change.page.locator('input[name=currentPassword]').fill(current);
        await change.page.locator('input[name=password]').fill(replacement);
        await change.page.locator('input[name=confirmPassword]').fill(replacement);
        await change.page.getByRole('button',{name:'保存新密码'}).click();
      }
      await attempt(random());
      await change.page.getByText('未修改密码。',{exact:false}).waitFor();
      assert.equal(await metaStatus(second),200);
      await attempt(newPassword);
      await change.page.getByRole('heading',{name:'密码已修改'}).waitFor();
      assert.equal(await metaStatus(second),401);
      assert.equal(await auth.prepare('SELECT count(*) AS n FROM notebook_sessions WHERE account_key=?').bind(c.account_key).first('n'),0);
      assert.ok(await detector(3));assert.equal(countWrites(),3);
      const next=await make(false);await login(next,replacement);
      assert.equal(await metaStatus(next),200);
      const found=await next.page.evaluate(()=>window.__NOTEBOOK_CLOUD_MIGRATION__.getState().then(r=>r.state.entries.gaodai.some(x=>x.id==='synthetic-local-entry')));
      assert.equal(found,true);
      const rejected=await make(false);await app(rejected);
      await modal(rejected,'onboarding').getByRole('button',{name:'登录已有账号'}).click();
      await rejected.page.waitForURL(BACK+'/notebook-account/login?*');
      await rejected.page.locator('input[name=username]').fill(legacyUser);
      await rejected.page.locator('input[name=password]').fill(newPassword);
      const result=rejected.page.waitForResponse(r=>r.request().method()==='POST'&&r.url()===BACK+'/notebook-account/login');
      await rejected.page.getByRole('button',{name:'登录',exact:true}).click();
      assert.equal((await result).status(),401);
      console.log('BROWSER settings password rotation, wrong-current preserves access, correct rotation invalidates other browser immediately, old password rejected, new password reads same untouched D1 notebook');
    }
    return;
  }
  const reader=await make(false);await login(reader);
  await modal(reader,'workspace').getByRole('button',{name:'读取云端并启用编辑'}).click();
  await modal(reader,'workspace').getByRole('option',{name:'本机合成旧错题'}).waitFor({state:'attached'});
  assert.equal(await modal(reader,'workspace').locator('[data-ws-text]').inputValue(),'完整浏览器验收专用');
  assert.equal(countWrites(),1);
  console.log('BROWSER explicit import: one D1 write, other browser reads same record, local original intact');
  if(VAULT){
    assert.equal(await keyDb.prepare('SELECT count(*) n FROM api_vault_records').first('n'),0);
    assert.ok(!requests.some(r=>r.path.startsWith('/v1/vault/')));
    const dlg=x=>modal(x,'vault'), q=(x,k)=>dlg(x).locator('[data-vault-'+k+']');
    // Reader has an authenticated workspace; save only through separate consent.
    await modal(reader,'workspace').locator('[data-ws-vault]').click();
    await q(reader,'enable').waitFor();
    assert.equal(await q(reader,'controls').isVisible(),false);
    assert.equal(await keyDb.prepare('SELECT count(*) n FROM api_vault_consent').first('n'),0);
    await q(reader,'enable').click();
    await q(reader,'controls').waitFor();
    await q(reader,'secret').fill(syntheticKey);
    await q(reader,'save').click();
    await dlg(reader).getByText('已加密保存。密钥不会保留在页面上。').waitFor();
    assert.equal(await q(reader,'secret').inputValue(),'');
    const record=await keyDb.prepare('SELECT ciphertext,wrapped_dek,kek_id FROM api_vault_records').first();
    assert.ok(record?.ciphertext&&record.wrapped_dek&&record.kek_id==='fixture');
    assert.ok(!JSON.stringify(record).includes(syntheticKey));
    assert.ok(!JSON.stringify(await db.prepare('SELECT * FROM notebook_accounts').all()).includes(syntheticKey));
    assert.ok(!await reader.page.evaluate(k=>JSON.stringify(localStorage).includes(k)||JSON.stringify(sessionStorage).includes(k),syntheticKey));
    console.log('BROWSER API key separate opt-in: D1 ciphertext, no plaintext in browser storage, notebook snapshot or HTTP responses');
    await modal(upload,'import').locator('[data-close]').click();
    await upload.page.goto(FRONT+'/#/gaodai/entries');
    await upload.page.locator('[data-act=ai-open]:visible').first().click();
    await upload.page.locator('#aiText').fill('第二台设备测试题');
    await upload.page.locator('[data-act=ai-cloud-vault]').click();
    await q(upload,'infer').waitFor();
    assert.equal(await q(upload,'secret').inputValue(),'');
    assert.equal(await q(upload,'prompt').inputValue(),'第二台设备测试题');
    assert.ok(!requests.some(r=>r.path==='/v1/vault/inference'));
    await q(upload,'infer').click();
    await q(upload,'answer').getByText('合成浏览器验收回复').waitFor();
    reader.page.once('dialog',d=>d.accept());
    await q(reader,'disable').click();
    await dlg(reader).getByText('已关闭密钥同步，云端密钥已移除。').waitFor();
    await q(upload,'infer').click();
    await q(upload,'status').getByText('未确认执行',{exact:false}).waitFor();
    assert.equal(await q(upload,'answer').textContent(),'');
    assert.equal(await keyDb.prepare('SELECT count(*) n FROM api_vault_records').first('n'),0);
    assert.equal(leaked,false);
    console.log('BROWSER second signed-in device can invoke mock provider; disabling on first rejects stale device and removes ciphertext');
  }
});

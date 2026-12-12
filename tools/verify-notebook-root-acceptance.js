
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict'), path=require('node:path'), vm=require('node:vm'),{createHash}=require('node:crypto');
const {verifyPublicArtifact}=require('./verify-pages-public-artifact');
const {spawnSync}=require('node:child_process');
const repo=path.resolve(__dirname,'..');
const base=path.join(repo,'dist-notebook-formal'), test=path.join(repo,'dist-notebook-root-acceptance'),short='https://four-subject-notebook.pages.dev/api';
const walk=(root,dir='')=>fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(root,path.join(dir,e.name)):[path.join(dir,e.name)]).sort();
assert.deepEqual(walk(base),walk(test));
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
assert.deepEqual(walk(base).filter(f=>sha(path.join(base,f))!==sha(path.join(test,f))),['index.html']);
assert.deepEqual(verifyPublicArtifact(base,short,{formalCloud:true}),[]);
assert.ok(verifyPublicArtifact(test,short).some(x=>x.includes('cannot use the default Pages workflow')));
assert.ok(verifyPublicArtifact(test,short,{formalCloud:true}).some(x=>x.includes('Isolated notebook bootstrap')));
const html=fs.readFileSync(path.join(test,'index.html'),'utf8');
const body=html.split('/* NOTEBOOK_FORMAL_BOOT_BEGIN */')[1].split('/* NOTEBOOK_FORMAL_BOOT_END */')[0];
const root='https://lanzaihua.github.io', testOrigin='https://four-subject-notebook-cloud-root-test.lanzaihua.workers.dev';
function storage(initial={}){const m=new Map(Object.entries(initial));return {getItem:(k)=>m.get(k)??null,removeItem:k=>m.delete(k),setItem:(k,v)=>m.set(k,v)};}
function boot(opted, pathname='/', origin=root){
 const window={location:{origin,pathname,hash:'',search:''},localStorage:storage({'sanke-notebook-autosync-v1:release-candidate-v1':'legacy-checkpoint'}),sessionStorage:storage(opted?{'notebook-root-acceptance':'1'}:{}),fetch:()=>{throw Error('Network forbidden in artifact test');}};
 vm.runInNewContext(body,{window,sessionStorage:window.sessionStorage,location:window.location,URL,URLSearchParams});
 return window;
}
(async()=>{
 for(const off of [boot(false),boot(true,'/elsewhere'),boot(true,'/','https://example.invalid')]){
  assert.equal(off.__NOTEBOOK_CLOUD_MIGRATION__,undefined);assert.equal(off.__NOTEBOOK_CLOUD_RELEASE__,undefined);
 }
 const on=boot(true),adapter=on.__NOTEBOOK_CLOUD_MIGRATION__;
 assert.ok(adapter);assert.equal(adapter.registrationEnabled,false);assert.equal(adapter.autosyncEnabled,true);assert.equal(adapter.passwordManagementUrl,undefined);
 assert.equal((await on.__NOTEBOOK_WORKSPACE_READY__).name('sanke'), 'sanke:offline-v1:root-acceptance-v1:guest');
 const match=html.match(/window\.__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter\((\{[^\n]+\})\);/);
 const cfg=JSON.parse(match[1]);assert.equal(cfg.backendOrigin,testOrigin);assert.equal(cfg.authorizationUrl,testOrigin+'/notebook-account/login');
 assert.equal(cfg.frontendOrigin,root);assert.equal(cfg.rotationEnabled,false);assert.equal(cfg.accountDeletionEnabled,false);
 const args=['tools/build-notebook-root-acceptance.js','dist-notebook-formal','dist-notebook-root-acceptance'];
 const repeat=spawnSync(process.execPath,args,{cwd:repo,encoding:'utf8'});assert.equal(repeat.status,1);assert.match(repeat.stderr,/already exists/);
 const ci=spawnSync(process.execPath,args,{cwd:repo,encoding:'utf8',env:{...process.env,CI:'1'}});assert.equal(ci.status,1);assert.match(ci.stderr,/refuses CI/);
 console.log('PASS: byte parity outside index, publish guards, opt-in and exact origin, isolated guest workspace, no mutation routes, no overwrite, CI refusal');
})().catch(e=>{console.error(e);process.exitCode=1});

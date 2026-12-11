import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createPagesCloudAdapter} from './pages-adapter.mjs';
import release from '../../tools/notebook-cloud-release-config.js';
const front='https://lanzaihua.github.io',backend='https://four-subject-notebook-cloud-release.lanzaihua.workers.dev';
const options={NOTEBOOK_RELEASE_BACKEND:backend};
const conf=()=>release.formalReleaseConfig(options);
const windowAt=(path,origin=front)=>({location:{origin,pathname:path,hash:''},sessionStorage:{getItem:()=>null},addEventListener(){}});
test('formal config preserves sync, restore and password changes but cannot open registration or deletion',()=>{
 const c=conf();
 assert.equal(c.autosyncEnabled,true);
 assert.equal(c.offlineWorkspaces,true);
 assert.equal(c.restoreEnabled,true);
 assert.equal(c.rotationEnabled,true);
 assert.equal(c.registrationEnabled,false);
 assert.equal(c.accountDeletionEnabled,false);
 for(const key of ['NOTEBOOK_RELEASE_REGISTRATION','NOTEBOOK_RELEASE_ACCOUNT_DELETION']){
  assert.throws(()=>release.formalReleaseConfig({...options,[key]:'1'}),/stay closed/);
 }
 assert.throws(()=>release.formalReleaseConfig({NOTEBOOK_RELEASE_BACKEND:'https://unrelated.example'}),/exact Cloudflare/);
});
test('formal adapter rejects other origins, test paths, and unsafe flags before any remote request',()=>{
 const c=conf();
 assert.ok(createPagesCloudAdapter(c,windowAt('/')));
 assert.equal(createPagesCloudAdapter(c,windowAt('/test/')),null);
 assert.equal(createPagesCloudAdapter(c,windowAt('/','https://other.example')),null);
 assert.equal(createPagesCloudAdapter({...c,registrationEnabled:true},windowAt('/')),null);
 assert.equal(createPagesCloudAdapter({...c,accountDeletionEnabled:true},windowAt('/')),null);
 assert.equal(createPagesCloudAdapter({...c,backendOrigin:'https://other-worker.other-account.workers.dev'},windowAt('/')),null);
});
test('formal package cannot enter CI or be combined with candidate flags',()=>{
 const root=fileURLToPath(new URL('../../',import.meta.url));
 for(const [flags,ci] of [[[],true],[['--notebook-cloud-release-candidate'],false]]){
  const r=spawnSync(process.execPath,['build.js','--pages','--notebook-cloud-formal-package',...flags],{cwd:root,env:{...process.env,CI:ci?'true':'false'},encoding:'utf8'});
  assert.notEqual(r.status,0);
  assert.match(r.stderr,/formal cloud package must be assembled separately/);
 }
});

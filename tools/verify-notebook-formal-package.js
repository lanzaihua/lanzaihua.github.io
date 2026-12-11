'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {verifyPublicArtifact}=require('./verify-pages-public-artifact');
const {formalReleaseConfig}=require('./notebook-cloud-release-config');
const shortBase='https://four-subject-notebook.pages.dev/api';
const backend='https://four-subject-notebook-cloud-release.lanzaihua.workers.dev';
const root=path.resolve(process.argv[2]||'dist-notebook-formal');
const issues=verifyPublicArtifact(root,shortBase,{formalCloud:true});
assert.deepEqual(issues,[],'formal package must obey existing public file and share rules');
const h=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.equal((h.match(/\/\* NOTEBOOK_FORMAL_BOOT_BEGIN \*\//g)||[]).length,1);
assert.match(h,/window\.__NOTEBOOK_CLOUD_RELEASE__\s*=\s*true;/);
const flags=h.match(/window\.__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter\((\{[^\n]+\})\);/);
assert.ok(flags,'missing formal cloud config');
assert.deepEqual(JSON.parse(flags[1]),formalReleaseConfig({NOTEBOOK_RELEASE_BACKEND:backend}));
assert.match(h,/window\.__SHORTLINK_TURNSTILE_SITE_KEY__ = window\.__SHORTLINK_TURNSTILE_SITE_KEY__ \|\| "0x4AAAAAAGXCoHTpX5KkMS_z"/);
for(const file of ['sw.js','sitemap.xml','robots.txt','_headers','404.html','manifest.webmanifest','favicon.svg']){
 assert.deepEqual(fs.readFileSync(path.join(root,file)),fs.readFileSync(path.join(__dirname,'../src/static',file)),file+' changed');
}
console.log('OK: formal package pinned to production Cloudflare and short links; registration and deletion off; public and rollback files verified.');

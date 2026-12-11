'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {verifyPublicArtifact}=require('../tools/verify-pages-public-artifact');
const pinned='https://public-share.example/api';
function fixture(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'public-pages-guard-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const html=base=>'<script>window.__SHORTLINK_API_BASE__ = window.__SHORTLINK_API_BASE__ || '+JSON.stringify(base)+';</script>';
 const put=(f,v)=>fs.writeFileSync(path.join(dir,f),v);
 put('index.html',html(pinned));put('robots.txt','User-agent: *\nAllow: /\n');
 put('sw.js','// public cache');put('sitemap.xml','<urlset/>');
 return {dir,put,html};
}
test('accepts current public Pages output with its pinned public share base',t=>{
 const {dir}=fixture(t);assert.deepEqual(verifyPublicArtifact(dir,pinned),[]);
});
test('rejects a different share endpoint and absent expected configuration',t=>{
 const {dir,put,html}=fixture(t);put('index.html',html('https://fixture.invalid'));
 assert.match(verifyPublicArtifact(dir,pinned).join(),/Unexpected shortlink destination/);
 assert.match(verifyPublicArtifact(dir,'').join(),/Expected public shortlink base unavailable/);
});
test('rejects preview bootstraps in subsidiary pages, preview robots and private headers',t=>{
 const {dir,put}=fixture(t);
 put('preview.html','<script>/* NOTEBOOK_PREVIEW_BOOT_BEGIN */</script>');
 put('robots.txt','User-agent: *\nDisallow: /\n');
 put('_headers','/*\n  X-Robots-Tag: noindex, nofollow\n');
 fs.rmSync(path.join(dir,'sitemap.xml'));
 const report=verifyPublicArtifact(dir,pinned).join();
 for(const rule of [/Isolated notebook bootstrap/,/Preview robots/,/Private preview headers/,/Missing public entry: sitemap/])assert.match(report,rule);
});
test('refuses test subpaths, generated offline shells, fixture files and symlinks',t=>{
 const {dir,put}=fixture(t);
 fs.mkdirSync(path.join(dir,'test'));
 put('test/index.html','test only');put('fixture-private.json','{}');
 put('notebook-offline-shell.js','// preview');
 fs.symlinkSync('index.html',path.join(dir,'copy.html'));
 const report=verifyPublicArtifact(dir,pinned).join();
 for(const rule of [/test\/index.html/,/fixture-private/,/notebook-offline-shell/,/symbolic link/])assert.match(report,rule);
});

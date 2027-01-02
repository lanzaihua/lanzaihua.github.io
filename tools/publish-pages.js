'use strict';
const fs=require('node:fs');const path=require('node:path');const {spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..');const check=process.argv.includes('--check');
if(!check){const result=spawnSync(process.execPath,['build.js','--pages'],{cwd:root,stdio:'inherit'});if(result.status!==0) process.exit(result.status||1);}
const built=fs.readFileSync(path.join(root,'dist-pages','index.html'));const target=path.join(root,'index.html');
const oldGuides=Object.keys(require('./guide-locales.json')).map(l=>l==='zh-CN'?'guide.html':'guide-'+l+'.html');
const guideFiles=Object.keys(require('./guide-locales.json')).map(l=>'readme/'+l+'.json');
if(!check)fs.mkdirSync(path.join(root,'readme'),{recursive:true});
for(const f of oldGuides){const p=path.join(root,f);if(fs.existsSync(p)){if(check)throw Error('Obsolete standalone guide: '+f);fs.rmSync(p,{force:true});}}
const changelogFiles=Object.keys(require('./guide-locales.json')).filter(l=>l!=='zh-CN').map(l=>'changelog/'+l+'.json');
if(!check)fs.mkdirSync(path.join(root,'changelog'),{recursive:true});
const staticDir=path.join(root,'src','static');
const staticFiles=fs.existsSync(staticDir)?fs.readdirSync(staticDir):[];
const bankSrc=path.join(root,'dist-pages','data','bank.json');const bankDest=path.join(root,'data','bank.json');
const splitDir=path.join(root,'dist-pages','data');const splitFiles=fs.existsSync(splitDir)?fs.readdirSync(splitDir).filter(f=>/^bank-(index|[a-z]+)\.json$/.test(f)):[];
const dataFiles=[...splitFiles,'skills-pack.json.gz'];
const localeManifest=JSON.parse(fs.readFileSync(path.join(root,'src/data/bank-locales/manifest.json'),'utf8'));const localeFiles=Object.values(localeManifest.shards).map(m=>'bank-locales/'+m.file);
for(const f of localeFiles){const a=path.join(splitDir,f),b=path.join(root,'data',f);if(check){if(!fs.existsSync(b)||!fs.readFileSync(a).equals(fs.readFileSync(b)))throw Error('Bank locale publication mismatch: '+f);}else{fs.mkdirSync(path.dirname(b),{recursive:true});fs.copyFileSync(a,b);}}
const adminFiles=['index.html','admin.css','admin.js'];const adminRoot=path.join(root,'admin','announcements');const adminDist=path.join(root,'dist-pages','admin','announcements');const adminSource=path.join(root,'src','admin','announcements');if(!check)fs.mkdirSync(adminRoot,{recursive:true});for(const f of adminFiles){const src=path.join(adminSource,f),dist=path.join(adminDist,f),dest=path.join(adminRoot,f);if(!fs.existsSync(src)||!fs.existsSync(dist)||!fs.readFileSync(src).equals(fs.readFileSync(dist)))throw Error('Admin build mismatch: '+f);if(check){if(!fs.existsSync(dest)||!fs.readFileSync(src).equals(fs.readFileSync(dest)))throw Error('Admin root mismatch: '+f);}else fs.copyFileSync(dist,dest);}
const extraAdminAssets=[['src/styles.css','admin/announcements/main-site.css'],['src/admin/index.html','admin/index.html']];
for(const [srcRel,dstRel] of extraAdminAssets){const src=path.join(root,srcRel),dist=path.join(root,'dist-pages',dstRel),dest=path.join(root,dstRel);if(!fs.existsSync(dist)||!fs.readFileSync(src).equals(fs.readFileSync(dist)))throw Error('Shared admin asset mismatch: '+dstRel);if(check){if(!fs.existsSync(dest)||!fs.readFileSync(src).equals(fs.readFileSync(dest)))throw Error('Shared admin root mismatch: '+dstRel);}else fs.copyFileSync(dist,dest);}

if(check) {
  for(const f of [...guideFiles,...changelogFiles]){const src=path.join(root,'dist-pages',f),dest=path.join(root,f);if(!fs.existsSync(dest)||!fs.readFileSync(src).equals(fs.readFileSync(dest))){console.error(f+' differs from source');process.exit(1);}}
  if(!fs.existsSync(target)||!built.equals(fs.readFileSync(target))) {console.error('index.html differs from source; run npm run prepare:pages');process.exit(1);}
  for(const f of staticFiles) {const src=fs.readFileSync(path.join(staticDir,f));const dest=path.join(root,f);if(!fs.existsSync(dest)||!src.equals(fs.readFileSync(dest))) {console.error(f+' differs from source; run npm run prepare:pages');process.exit(1);}}
  if(!fs.existsSync(bankSrc)||!fs.existsSync(bankDest)||!fs.readFileSync(bankSrc).equals(fs.readFileSync(bankDest))) {console.error('data/bank.json differs from source; run npm run prepare:pages');process.exit(1);}
  for(const f of dataFiles){const src=path.join(splitDir,f),dest=path.join(root,'data',f);if(!fs.existsSync(src)||!fs.existsSync(dest)||!fs.readFileSync(src).equals(fs.readFileSync(dest))){console.error('data/'+f+' differs from source; run npm run prepare:pages');process.exit(1);}}
  const extras=fs.existsSync(path.join(root,'data'))?fs.readdirSync(path.join(root,'data')).filter(f=>/^bank-.*\.json$/.test(f)&&splitFiles.indexOf(f)<0):[];
  if(extras.length){console.error('stale bank shards: '+extras.join(', ')+'; run npm run prepare:pages');process.exit(1);}
} else {
  fs.writeFileSync(target,built);
  for(const f of [...guideFiles,...changelogFiles])fs.copyFileSync(path.join(root,'dist-pages',f),path.join(root,f));
  for(const f of staticFiles) fs.copyFileSync(path.join(staticDir,f),path.join(root,f));
  fs.mkdirSync(path.dirname(bankDest),{recursive:true});
  if(fs.existsSync(bankSrc)) fs.copyFileSync(bankSrc,bankDest);
  if(fs.existsSync(path.join(root,'data'))){for(const f of fs.readdirSync(path.join(root,'data'))){if(/^bank-.*\.json$/.test(f)&&splitFiles.indexOf(f)<0) fs.rmSync(path.join(root,'data',f),{force:true});}}
  for(const f of dataFiles) fs.copyFileSync(path.join(splitDir,f),path.join(root,'data',f));
}

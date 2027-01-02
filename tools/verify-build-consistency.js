'use strict';
/*
 * 发布一致性门禁：根 index.html、dist、dist-pages、静态资源必须来自同一次构建。
 * 用法：node tools/verify-build-consistency.js
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const problems = [];
function read(file) { try { return fs.readFileSync(path.join(ROOT, file)); } catch (e) { problems.push('缺少文件: ' + file); return null; } }
function text(file) { const b = read(file); return b ? b.toString('utf8') : ''; }
function buildId(html, file) {
  const m = html.match(/window\.__BUILD_ID__="([^"]+)"/);
  if (!m) problems.push(file + ' 缺少 window.__BUILD_ID__');
  return m ? m[1] : '';
}
const rootHtml = text('index.html');
const distHtml = text('dist/index.html');
const pagesHtml = text('dist-pages/index.html');
const ids = { root: buildId(rootHtml, 'index.html'), dist: buildId(distHtml, 'dist/index.html'), pages: buildId(pagesHtml, 'dist-pages/index.html') };
if (!ids.root || ids.root !== ids.dist || ids.root !== ids.pages) problems.push('构建号不一致: ' + JSON.stringify(ids));
for(const l of Object.keys(require('./guide-locales.json'))){
 const f='readme/'+l+'.json';
 const a=read(f),b=read('dist-pages/'+f);
 if(a&&b&&!a.equals(b))problems.push('README data artifacts differ: '+f);
 const old=l==='zh-CN'?'guide.html':'guide-'+l+'.html';
 for(const d of ['','dist/','dist-pages/'])if(fs.existsSync(path.join(ROOT,d+old)))problems.push('Obsolete standalone guide: '+d+old);
}
for(const l of Object.keys(require('./guide-locales.json')).filter(x=>x!=='zh-CN')){const f='changelog/'+l+'.json';const a=read(f),b=read('dist-pages/'+f);if(a&&b&&!a.equals(b))problems.push('Localized changelog mismatch '+l);}
const rootBuf = read('index.html');
const pagesBuf = read('dist-pages/index.html');
if (rootBuf && pagesBuf && !rootBuf.equals(pagesBuf)) problems.push('根 index.html 与 dist-pages/index.html 字节不一致');
const distBuf = read('dist/index.html');
if (distBuf && rootBuf && distBuf.length > 8 * 1024 * 1024) {
  // dist 保留单文件离线版；Pages 版必须拆分，且 HTML 体积要比单文件版少 75% 以上。
  const rootSize = rootBuf.length;
  if (rootSize > 4 * 1024 * 1024) problems.push('Pages 版 index.html 仍然过大: ' + rootSize + ' bytes');
  if (rootSize > distBuf.length * 0.25) problems.push('Pages 版拆分不足，只降到单文件版的 ' + Math.round(rootSize / distBuf.length * 100) + '%');
}
for (const f of ['data/bank.json', 'dist-pages/data/bank.json']) if (!fs.existsSync(path.join(ROOT, f))) problems.push('缺少拆分题库: ' + f);
if (fs.existsSync(path.join(ROOT, 'data/bank.json')) && fs.existsSync(path.join(ROOT, 'dist-pages/data/bank.json'))) {
  if (!fs.readFileSync(path.join(ROOT, 'data/bank.json')).equals(fs.readFileSync(path.join(ROOT, 'dist-pages/data/bank.json')))) problems.push('根 data/bank.json 与 dist-pages 不一致');
}
const skillPack = read('data/skills-pack.json.gz');
const pagesSkillPack = read('dist-pages/data/skills-pack.json.gz');
const sourceSkillPack = read('src/data/skills-pack.json.gz');
if (skillPack && pagesSkillPack && sourceSkillPack && (!skillPack.equals(pagesSkillPack) || !skillPack.equals(sourceSkillPack))) {
  problems.push('根目录、Pages 与源码的技能包不一致');
}
const inlineSkillPack = /window\.__SKILLS_GZ__\s*=\s*"([A-Za-z0-9+/=]*)"/;
if (pagesHtml.match(inlineSkillPack)?.[1] !== '') problems.push('Pages 应按需加载技能包');
if (sourceSkillPack && distHtml.match(inlineSkillPack)?.[1] !== sourceSkillPack.toString('base64')) problems.push('单文件版内联技能包与源码不一致');
const exportHtml = path.join(ROOT, '导出', '四科错题本.html');
if (fs.existsSync(exportHtml)) {
  const exportId = buildId(fs.readFileSync(exportHtml, 'utf8'), '导出/四科错题本.html');
  if (exportId !== ids.root) problems.push('导出静态页构建号落后: ' + exportId + ' != ' + ids.root);
}
for (const name of ['404.html', 'favicon.svg', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml', 'sw.js']) {
  const src = path.join(ROOT, 'src', 'static', name);
  const dst = path.join(ROOT, name);
  if (!fs.existsSync(src)) { problems.push('缺少静态源文件: src/static/' + name); continue; }
  if (!fs.existsSync(dst)) { problems.push('根目录缺少静态文件: ' + name); continue; }
  if (!fs.readFileSync(src).equals(fs.readFileSync(dst))) problems.push('静态文件与源不一致: ' + name);
}
for (const page of ['index.html', 'dist/index.html', 'dist-pages/index.html']) {
  const html = text(page);
  if (!/href="#\/home"/.test(html) && !/id="app"/.test(html)) problems.push(page + ' 缺少应用挂载点');
  if (/src="\/src\/js\//.test(html)) problems.push(page + ' 仍引用未打包源码');
}
for(const f of ['index.html','admin.css','admin.js']) {const copies=['src/admin/announcements/','admin/announcements/','dist/admin/announcements/','dist-pages/admin/announcements/'].map(dir=>read(dir+f));if(copies.every(Boolean)&&copies.some(x=>!x.equals(copies[0])))problems.push('Admin artifact mismatch '+f);}
for(const [source,dest] of [['src/styles.css','admin/announcements/main-site.css'],['src/admin/index.html','admin/index.html']]) {const copies=[source,dest,'dist/'+dest,'dist-pages/'+dest].map(read);if(copies.every(Boolean)&&copies.some(x=>!x.equals(copies[0])))problems.push('Shared admin asset mismatch '+dest);}
const report = { ok: problems.length === 0, buildId: ids.root, ids: ids, problems: problems };
console.log(JSON.stringify(report, null, 2));
if (problems.length) process.exit(1);

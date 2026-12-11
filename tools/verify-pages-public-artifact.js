'use strict';
const fs = require('node:fs');
const path = require('node:path');

// This guard is for the current public Pages mode. A future approved account
// rollout needs its own explicitly pinned configuration and acceptance gate.
function verifyPublicArtifact(root, expectedShortlinkBase, {formalCloud=false}={}) {
  const issues = [];
  const files = new Map();
  function walk(dir) {
    for (const entry of fs.readdirSync(path.join(root, dir), {withFileTypes:true})) {
      const rel = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) { issues.push('Public artifact includes a symbolic link: '+rel); continue; }
      if (entry.isDirectory()) walk(rel);
      else if (entry.isFile()) files.set(rel, path.join(root, rel));
      else issues.push('Unexpected artifact type: '+rel);
    }
  }
  try { walk(''); } catch { return ['Cannot read public artifact directory']; }
  const read = f => files.has(f) ? fs.readFileSync(files.get(f),'utf8') : '';
  const html = read('index.html');
  for (const filename of ['index.html','robots.txt','sitemap.xml','sw.js']) if (!files.has(filename)) issues.push('Missing public entry: '+filename);
  if (!/^https:\/\/[^\s?#]+$/.test(expectedShortlinkBase)) issues.push('Expected public shortlink base unavailable');
  const m = html.match(/window\.__SHORTLINK_API_BASE__\s*=\s*window\.__SHORTLINK_API_BASE__\s*\|\|\s*("(?:[^"\\]|\\.)*")/);
  let base;
  try { base = m ? JSON.parse(m[1]) : null; } catch { base = null; }
  if (base !== expectedShortlinkBase) issues.push('Unexpected shortlink destination in public Pages artifact');
  if (/^\s*Disallow\s*:\s*\/\s*$/im.test(read('robots.txt'))) issues.push('Preview robots file in public Pages artifact');
  if (/X-Robots-Tag:\s*noindex|Cache-Control:\s*private,\s*no-store/i.test(read('_headers'))) issues.push('Private preview headers in public Pages artifact');
  for (const [rel,full] of files) {
    const name = rel.replaceAll(path.sep,'/');
    if (/(^|\/)(?:\.env(?:\.|$)|fixture-private\.json$|notebook-offline-shell\.js$)/i.test(name) || /^test\//.test(name)) {
      issues.push('Private or test artifact present: '+name);
      continue;
    }
    if (!/\.(?:html?|m?js)$/i.test(name)) continue;
    const source = name==='index.html' ? html : fs.readFileSync(full,'utf8');
    if (!formalCloud && /NOTEBOOK_FORMAL_BOOT_BEGIN|window\.__NOTEBOOK_CLOUD_RELEASE__\s*=\s*true/.test(source)) {
      issues.push('Formal cloud package cannot use the default Pages workflow: '+name);
    }
    if (/NOTEBOOK_PREVIEW_BOOT_BEGIN|window\.__NOTEBOOK_ISOLATED_PREVIEW__\s*=\s*true/.test(source)) {
      issues.push('Isolated notebook bootstrap found: '+name);
    }
  }
  return issues;
}
module.exports = {verifyPublicArtifact};
if (require.main === module) {
  const root = path.resolve(process.argv[2]||'dist-pages');
  const issues = verifyPublicArtifact(root,process.env.EXPECTED_PAGES_SHORTLINK_BASE||'');
  if (issues.length) {
    for (const issue of issues) console.error('FAIL: '+issue);
    process.exitCode = 1;
  } else console.log('OK: public Pages artifact excludes preview configuration and uses the pinned share backend.');
}

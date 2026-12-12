'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { formalReleaseConfig } = require('./notebook-cloud-release-config');
const { verifyPublicArtifact } = require('./verify-pages-public-artifact');

const ROOT = path.resolve(__dirname, '..');
const SOURCE_NAME = 'dist-notebook-formal';
const TARGET_NAME = 'dist-notebook-root-acceptance';
const RELEASE_BACKEND = 'https://four-subject-notebook-cloud-release.lanzaihua.workers.dev';
const TEST_BACKEND = 'https://four-subject-notebook-cloud-root-test.lanzaihua.workers.dev';
const SHORTLINK_BASE = 'https://four-subject-notebook.pages.dev/api';
const BOOT_PREFIX = 'window.__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter(';
const LOCAL_MARKER = '/* NOTEBOOK_PREVIEW_BOOT_BEGIN */';

function inspectArtifactPath(filename) {
  const stats = fs.lstatSync(filename);
  assert.ok(
    stats.isDirectory() || (stats.isFile() && stats.nlink === 1),
    `Expected a plain directory or regular file: ${filename}`
  );
  assert.equal(fs.realpathSync.native(filename), filename, `Unexpected path alias: ${filename}`);
  return stats;
}

function collectEntries(source, relative = '', entries = []) {
  for (const name of fs.readdirSync(path.join(source, relative)).sort()) {
    const reservedName = /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i;
    assert.ok(
      !/[<>:"/\\|?*\x00-\x1f]|[ .]$/.test(name) && !reservedName.test(name),
      `Unsupported artifact entry name: ${name}`
    );

    const entry = path.join(relative, name);
    const directory = inspectArtifactPath(path.join(source, entry)).isDirectory();
    entries.push({ entry, directory });
    if (directory) collectEntries(source, entry, entries);
  }
  return entries;
}

function rewriteIndex(source) {
  const original = fs.readFileSync(path.join(source, 'index.html'));
  let html = original.toString('utf8');
  assert.ok(Buffer.from(html, 'utf8').equals(original), 'Expected a UTF-8 index.html');

  function replaceOnce(old, replacement) {
    assert.equal(html.split(old).length, 2, 'Expected one adapter integration point: '+old);
    html = html.replace(old, () => replacement);
  }
  // Rewrite only the embedded adapter of this locally built acceptance artifact.
  replaceOnce("if(formal&&(config.backendOrigin!=="+JSON.stringify(RELEASE_BACKEND).replace(/"/g,"'"),
    "if(formal&&(config.backendOrigin!=="+JSON.stringify(TEST_BACKEND).replace(/"/g,"'"));
  replaceOnce("config.rotationEnabled!==releaseAccounts", "config.rotationEnabled!==(formal?false:releaseAccounts)");
  replaceOnce("/(?:^|[.\\/-])(?:pilot|preview|test|staging|shortlink)(?:[.-]|$)/.test(config.backendOrigin)",
    "(!formal&&/(?:^|[.\\/-])(?:pilot|preview|test|staging|shortlink)(?:[.-]|$)/.test(config.backendOrigin))");
  replaceOnce("...(releaseAccounts||config.mode==='isolated-preview'&&config.rotationEnabled===true?{passwordManagementUrl:",
    "...(!formal&&(releaseAccounts||config.mode==='isolated-preview'&&config.rotationEnabled===true)?{passwordManagementUrl:");
  // Only designated acceptance browsers opt in via sessionStorage. For every
  // ordinary visitor the bootstrap is inert (no cloud connection at all).
  const start = "/* NOTEBOOK_FORMAL_BOOT_BEGIN */\n(function(){";
  replaceOnce(start, start+"\ntry{if(location.origin!=='https://lanzaihua.github.io'||location.pathname!=='/'||sessionStorage.getItem('notebook-root-acceptance')!=='1')return;}catch{return;}\n");
  // Never treat a live browser's legacy owner or legacy guest data as the
  // integration-test workspace, even if a reviewer is not in a fresh profile.
  replaceOnce("const useLegacy=directoryReadable&&(scope?scope===legacyOwner:!legacyOwner&&owner===null);", "const useLegacy=false;");
  replaceOnce("const candidate=base+(owned?':offline-v1:'+rollout+':guest':'');", "const candidate=base+':offline-v1:'+rollout+':guest';");
  const formal = formalReleaseConfig({ NOTEBOOK_RELEASE_BACKEND: RELEASE_BACKEND });
  const expected = `${BOOT_PREFIX}${JSON.stringify(formal)});`;
  const offset = html.indexOf(expected);
  assert.ok(offset >= 0, 'Expected the exact serialized formal bootstrap');
  assert.equal(html.indexOf(BOOT_PREFIX), offset, 'Unexpected bootstrap assignment');
  assert.equal(html.lastIndexOf(BOOT_PREFIX), offset, 'Duplicate bootstrap assignment');

  const acceptance = {
    ...formal,
    backendOrigin: TEST_BACKEND,
    authorizationUrl: `${TEST_BACKEND}/notebook-account/login`,
    rotationEnabled: false,
    rollout: 'root-acceptance-v1'
  };
  const replacement = `${LOCAL_MARKER}${BOOT_PREFIX}${JSON.stringify(acceptance)});`;
  return Buffer.from(
    html.slice(0, offset) + replacement + html.slice(offset + expected.length),
    'utf8'
  );
}

function main() {
  const ciMarkers = ['CI', 'CONTINUOUS_INTEGRATION', 'GITHUB_ACTIONS', 'CF_PAGES'];
  assert.ok(
    ciMarkers.every(name => process.env[name] === undefined),
    'Root acceptance packaging is local only and refuses CI'
  );
  assert.deepEqual(
    process.argv.slice(2),
    [SOURCE_NAME, TARGET_NAME],
    `Usage: node tools/build-notebook-root-acceptance.js ${SOURCE_NAME} ${TARGET_NAME}`
  );
  assert.equal(fs.realpathSync.native(ROOT), ROOT, 'Expected a canonical repository path');

  const source = path.join(ROOT, SOURCE_NAME);
  const target = path.join(ROOT, TARGET_NAME);
  assert.equal(
    fs.lstatSync(target, { throwIfNoEntry: false }),
    undefined,
    `Output path already exists: ${target}`
  );
  assert.ok(inspectArtifactPath(source).isDirectory(), `Expected the formal directory: ${source}`);
  const entries = collectEntries(source);

  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'verify-notebook-formal-package.js'), source], {
    cwd: ROOT,
    stdio: 'inherit'
  });
  const index = rewriteIndex(source);

  fs.mkdirSync(target);
  for (const { entry, directory } of entries) {
    if (entry === 'index.html') continue;
    const destination = path.join(target, entry);
    if (directory) {
      fs.mkdirSync(destination);
    } else {
      fs.copyFileSync(path.join(source, entry), destination, fs.constants.COPYFILE_EXCL);
    }
  }
  fs.writeFileSync(path.join(target, 'index.html'), index, { flag: 'wx' });

  assert.deepEqual(
    verifyPublicArtifact(target, SHORTLINK_BASE, { formalCloud: true }),
    ['Isolated notebook bootstrap found: index.html'],
    'Expected the local bootstrap marker to be the only public artifact rejection'
  );
  console.log(`OK: created local root acceptance package at ${target}`);
}

try {
  main();
} catch (error) {
  console.error(`Root acceptance build failed: ${error.message}`);
  process.exitCode = 1;
}
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { accountPage } from '../infrastructure/sites/account-page.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
execFileSync(process.execPath, ['build.js', '--pages'], {
  env: { ...process.env, NOTEBOOK_SITES_BUILD: '1', SHORTLINK_API_BASE: '/api', SHORTLINK_TURNSTILE_SITE_KEY: '' },
  stdio: 'inherit'
});

mkdirSync('dist', { recursive: true });
for (const directory of ['client', 'server', '.openai']) {
  rmSync(`dist/${directory}`, { force: true, recursive: true });
}
cpSync('dist-pages', 'dist/client', { recursive: true });
const siteDescription = '四科错题、题库、笔记与期末复习。登录错题本账号，可同步学习记录并跨设备继续。';
const html = readFileSync('dist-pages/index.html', 'utf8')
  .replace(/^<link rel="canonical"[^>]*>\r?\n/m, '<meta name="robots" content="noindex, nofollow">\n')
  .replace(/^<meta property="og:url"[^>]*>\r?\n/m, '')
  .replace(/(<meta (?:name="(?:description|twitter:description)"|property="og:description") content=")[^"]*(">)/g, '$1' + siteDescription + '$2')
  .replace(/(<span id="homeFootNote">)[^<]*/, '$1登录同一账号可跨设备同步 · 在设置查看')
  .replace(/<a class="home-repo-link"[^>]*>.*?<\/a>/, '<a class="home-repo-link" href="/notebook/help">使用说明</a>')
  .replace(/(<span id="footLeft">)[^<]*/, '$1正在检查云同步');
const sharedStyles = readFileSync('src/styles.css', 'utf8');
const accountLayout = readFileSync('infrastructure/sites/account-layout.css', 'utf8');
writeFileSync('dist/client/notebook-account.css', sharedStyles + '\n' + accountLayout);
const bankManifest = JSON.parse(readFileSync('dist-pages/data/bank-index.json', 'utf8'));
const bankCounts = Object.fromEntries(Object.entries(bankManifest.subjects).map(([id, row]) => [id, row.count]));
writeFileSync('dist/client/notebook-shell.html', html
  .replace('</head>', '<script>window.__NOTEBOOK_SITE__={offline:true};</script>\n' +
    '<script>window.__NOTEBOOK_BANK_COUNTS__=' + JSON.stringify(bankCounts) + ';</script>\n</head>')
  .replace('href="favicon.svg"', 'href="/favicon.svg"')
  .replace('href="manifest.webmanifest"', 'href="/manifest.webmanifest"'));
writeFileSync('dist/client/notebook-offline.html', await accountPage({ mode: 'offline' }).text());
writeFileSync('dist/client/404.html', await accountPage({ mode: 'notFound' }, 404).text());
const manifest = JSON.parse(readFileSync('dist/client/manifest.webmanifest', 'utf8'));
manifest.description = siteDescription;
writeFileSync('dist/client/manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
writeFileSync('dist/client/robots.txt', 'User-agent: *\nDisallow: /\n');
rmSync('dist/client/sitemap.xml');
rmSync('dist/client/index.html');
rmSync('dist/client/notebook-renderer.js');
const serviceWorker = readFileSync('dist/client/sw.js', 'utf8');
writeFileSync('dist/client/sw.js', serviceWorker.replace("'use strict';", "'use strict';\nself.__NOTEBOOK_SITE__ = true;"));
await pipeline(
  createReadStream('dist/client/data/bank.json'),
  createGzip(),
  createWriteStream('dist/client/data/bank-fallback.json.gz')
);
rmSync('dist/client/data/bank.json');
cpSync('infrastructure/shortlink-worker/src', 'dist/server', { recursive: true });
for (const asset of ['account.mjs', 'account-page.mjs', 'login.mjs', 'projection.mjs', 'render-page.mjs']) {
  cpSync(`infrastructure/sites/${asset}`, `dist/server/${asset}`);
}
cpSync('node_modules/linkedom/worker.js', 'dist/server/linkedom.js');
cpSync('dist-pages/notebook-renderer.js', 'dist/server/notebook-renderer.js');
cpSync('infrastructure/sites/worker.mjs', 'dist/server/index.js');
cpSync('infrastructure/sites/wrangler.json', 'dist/server/wrangler.json');
mkdirSync('dist/.openai', { recursive: true });
cpSync('.openai/hosting.json', 'dist/.openai/hosting.json');
writeFileSync('dist/server/package.json', '{"type":"module"}\n');

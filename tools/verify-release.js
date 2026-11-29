#!/usr/bin/env node
'use strict';
/*
 * 发布一致性检查：本地 HEAD、origin/main、tag、GitHub Release、Pages 构建与线上构建号必须一致。
 * 用法：node tools/verify-release.js [--online] [--allow-dirty]
 * 离线只查本地 HEAD/origin/main/tag；--online 额外查 Release 资产、Pages 构建提交与线上 BUILD_ID。
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const online = args.includes('--online');
const allowDirty = args.includes('--allow-dirty');
const problems = [];
const notes = [];

function git(argv) {
  return execFileSync('git', argv, { cwd: ROOT, encoding: 'utf8' }).trim();
}
function localDate() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
}
function parseRemoteUrl(url, env) {
  // 兼容两种 checkout：origin 内嵌 token（本地），或纯 https URL + GITHUB_TOKEN（Actions）。
  const m = url.match(/^https:\/\/(?:([^@/]+)@)?github\.com\/([^/]+)\/(.+?)(?:\.git)?$/);
  if (!m) return null;
  let token = m[1] || '';
  if (token.startsWith('x-access-token:')) token = token.split(':', 2)[1];
  if (!token || token === 'x-access-token') token = (env && (env.GITHUB_TOKEN || env.DSH_ACCOUNT_TOKEN)) || '';
  return { token, owner: m[2], repo: m[3] };
}
function parseRemote() {
  return parseRemoteUrl(git(['remote', 'get-url', 'origin']), process.env);
}
function selfTest() {
  const assert = require('assert');
  assert.deepStrictEqual(parseRemoteUrl('https://github.com/o/r.git', { GITHUB_TOKEN: 'env-token' }), { token: 'env-token', owner: 'o', repo: 'r' });
  assert.deepStrictEqual(parseRemoteUrl('https://x-access-token:pat@github.com/o/r.git', {}), { token: 'pat', owner: 'o', repo: 'r' });
  assert.deepStrictEqual(parseRemoteUrl('https://github.com/o/r', {}), { token: '', owner: 'o', repo: 'r' });
  assert.strictEqual(parseRemoteUrl('https://gitlab.com/o/r.git', { GITHUB_TOKEN: 'x' }), null);
  console.log('verify-release self-test PASS');
}

function updateLogs() {
  const vm = require('vm');
  const source = fs.readFileSync(path.join(ROOT, 'src', 'js', '48-changelog.js'), 'utf8');
  const sandbox = { window: {}, document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return null; } }, console };
  vm.runInNewContext(source + '\n;globalThis.__UPDATE_LOG__ = UPDATE_LOG;', sandbox, { filename: '48-changelog.js' });
  return Array.isArray(sandbox.__UPDATE_LOG__) ? sandbox.__UPDATE_LOG__ : [];
}

async function api(token, p) {
  const res = await fetch('https://api.github.com/repos/' + parseRemote().owner + '/' + parseRemote().repo + p, {
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'User-Agent': 'dsh-release-check' }
  });
  if (!res.ok) throw new Error('GitHub API ' + p + ' -> ' + res.status);
  return res.json();
}

(async () => {
  if (args.includes('--self-test')) { selfTest(); return; }
  const status = git(['status', '--porcelain']);
  if (status && !allowDirty) problems.push('工作区不干净：先提交或 stash，再发布');
  try { git(['fetch', '--quiet', 'origin', 'main']); } catch (e) { notes.push('无法 fetch origin/main：' + e.message); }
  let head = '', remote = '';
  try { head = git(['rev-parse', 'HEAD']); remote = git(['rev-parse', 'origin/main']); } catch (e) { problems.push('读取 HEAD/origin/main 失败：' + e.message); }
  if (online && head && remote && head !== remote) {
    // 本机直连 github.com 常被重置，本地 origin/main 可能落后；用 API 读远端 main 再判断。
    try {
      const cfg = parseRemote();
      if (cfg && cfg.token) {
        const ref = await api(cfg.token, '/git/ref/heads/main');
        if (ref && ref.object && ref.object.sha) {
          notes.push('本地 origin/main 过期，已用 GitHub API 校验远端 ' + ref.object.sha.slice(0, 10));
          remote = ref.object.sha;
        }
      }
    } catch (e) { notes.push('无法用 API 读取远端 main：' + e.message); }
  }
  if (head && remote && head !== remote) problems.push('HEAD 与 origin/main 不一致：' + head.slice(0, 10) + ' vs ' + remote.slice(0, 10) + '（发布必须推送到 main）');
  let tagsAtHead = [];
  try { tagsAtHead = git(['tag', '--points-at', 'HEAD']).split('\n').filter(Boolean); } catch (e) { /* ignore */ }
  // 补发旧版本或隔日 dispatch 时优先使用 HEAD 上已有的版本 tag；没有时才要求当天 tag。
  const tag = tagsAtHead.filter(function (t) { return /^v\d{4}\.\d{2}\.\d{2}$/.test(t); })[0] || ('v' + localDate().replace(/-/g, '.'));
  if (tagsAtHead.indexOf(tag) < 0) problems.push('HEAD 缺少当天 tag ' + tag + '（现有：' + (tagsAtHead.join(', ') || '无') + '）');

  if (online) {
    const cfg = parseRemote();
    if (!cfg || !cfg.token) {
      problems.push('无法从 origin 解析 GitHub token，不能做在线检查');
    } else {
      try {
        const rel = await api(cfg.token, '/releases/tags/' + tag);
        const relDate = tag.slice(1).replace(/\./g, '-');
        const log = updateLogs().filter(function (b) { return b && b.date === relDate; })[0];
        if (!log) problems.push('Release ' + tag + ' 找不到同一天的更新记录');
        else {
          const body = String(rel.body || '');
          const count = Array.isArray(log.items) ? log.items.length : 0;
          if (body.indexOf('## 四科错题本 ' + tag) !== 0) problems.push('Release ' + tag + ' 正文标题不是同一天记录');
          if (body.indexOf(String(log.title || '')) < 0) problems.push('Release ' + tag + ' 正文缺少当天标题');
          if (body.indexOf('**' + count + ' 项 · ' + count + ' 组**') < 0) problems.push('Release ' + tag + ' 正文项数与当天记录不一致');
          if (/\.3\.2/.test(body)) problems.push('Release ' + tag + ' 正文仍含小版本后缀 .3.2');
        }
        const assets = new Map((rel.assets || []).map(function (a) { return [a.name, a]; }));
        ['source.zip', 'SHA256SUMS'].forEach(function (n) { if (!assets.has(n)) problems.push('Release ' + tag + ' 缺少资产 ' + n); });
        if (!Array.from(assets.keys()).some(function (n) { return /static.*\.zip$/.test(n); })) problems.push('Release ' + tag + ' 缺少静态站 zip');
        const sumsAsset = assets.get('SHA256SUMS');
        if (sumsAsset) {
          // 发布资产在 release-assets.githubusercontent.com；部分网络访问不了这个域名。
          // 本地发布目录已有同一份 SHA256SUMS 时，用 API digest 对齐远端后直接读本地内容。
          const localSums = path.join(process.env.RELEASE_ASSETS_DIR || path.join('D:', 'dsh-tmp', 'release'), 'SHA256SUMS');
          let sumsText = '';
          if (fs.existsSync(localSums)) {
            sumsText = fs.readFileSync(localSums, 'utf8');
            const localDigest = 'sha256:' + require('crypto').createHash('sha256').update(fs.readFileSync(localSums)).digest('hex');
            if (sumsAsset.digest && String(sumsAsset.digest).toLowerCase() !== localDigest) {
              problems.push('SHA256SUMS 远端摘要与本地发布目录不一致');
            } else {
              notes.push('SHA256SUMS local digest OK');
            }
          } else {
            const sumsRes = await fetch(sumsAsset.browser_download_url, { headers: { 'User-Agent': 'dsh-release-check' } });
            if (!sumsRes.ok) problems.push('SHA256SUMS 下载失败 ' + sumsRes.status);
            else sumsText = await sumsRes.text();
          }
          if (sumsText) {
            const sums = new Map(sumsText.split(/\r?\n/).filter(Boolean).map(function (line) {
              const m = line.trim().match(/^([0-9a-f]{64})\s+\*?(.+)$/i);
              return m ? [m[2], m[1].toLowerCase()] : null;
            }).filter(Boolean));
            for (const [name, expected] of sums) {
              const asset = assets.get(name);
              if (!asset) { problems.push('SHA256SUMS 列出的资产不存在：' + name); continue; }
              // GitHub API 已返回资产 sha256；优先用它，避免为了一个摘要再下载几十 MB，
              // 也能绕开 release-assets.githubusercontent.com 在部分网络下不可达的问题。
              if (asset.digest && /^sha256:[0-9a-f]{64}$/i.test(asset.digest)) {
                const actual = asset.digest.slice(7).toLowerCase();
                if (actual !== expected) problems.push('资产摘要不一致：' + name + ' 期望 ' + expected.slice(0, 12) + ' 实际 ' + actual.slice(0, 12));
                else notes.push('asset sha256 OK ' + name + ' (api digest)');
                continue;
              }
              const got = await fetch(asset.browser_download_url, { headers: { 'User-Agent': 'dsh-release-check' } });
              if (!got.ok) { problems.push('资产下载失败 ' + name + ' ' + got.status); continue; }
              const actual = require('crypto').createHash('sha256').update(Buffer.from(await got.arrayBuffer())).digest('hex');
              if (actual !== expected) problems.push('资产摘要不一致：' + name + ' 期望 ' + expected.slice(0, 12) + ' 实际 ' + actual.slice(0, 12));
              else notes.push('asset sha256 OK ' + name);
            }
          }
        }
      } catch (e) { problems.push('Release ' + tag + ' 不存在或不可读：' + e.message); }
      try {
        // 仓库使用 Actions artifact 部署（build_type=workflow）。Pages 旧 /pages/builds 列表不记录
        // artifact 部署，仍会停在很久以前的 legacy 构建上；判断部署是否对应 HEAD 必须看部署工作流。
        const runs = await api(cfg.token, '/actions/workflows/pages.yml/runs?branch=main&per_page=1');
        const run = runs && runs.workflow_runs && runs.workflow_runs[0];
        if (!run) problems.push('Deploy Pages 工作流没有运行记录');
        else if (run.head_sha !== head) problems.push('Deploy Pages 最近运行提交 ' + String(run.head_sha).slice(0, 10) + ' 与 HEAD ' + head.slice(0, 10) + ' 不一致');
        else if (run.status !== 'completed' || run.conclusion !== 'success') problems.push('Deploy Pages 最近运行未成功：' + run.status + '/' + run.conclusion);
        else notes.push('Deploy Pages run ' + run.id + ' success (' + String(run.head_sha).slice(0, 7) + ')');
      } catch (e) { problems.push('Deploy Pages 工作流 API 不可用：' + e.message); }
      try {
        const res = await fetch('https://' + cfg.owner + '.github.io/', { headers: { 'User-Agent': 'dsh-release-check' } });
        const html = await res.text();
        const m = html.match(/window\.__BUILD_ID__="([^"]+)"/);
        if (!m) problems.push('线上首页没有 BUILD_ID');
        else {
          notes.push('线上 BUILD_ID=' + m[1]);
          const localIndex = path.join(ROOT, 'dist-pages', 'index.html');
          if (fs.existsSync(localIndex)) {
            const lm = fs.readFileSync(localIndex, 'utf8').match(/window\.__BUILD_ID__="([^"]+)"/);
            if (lm && lm[1] !== m[1]) problems.push('线上 BUILD_ID ' + m[1] + ' 与本地 dist-pages ' + lm[1] + ' 不一致');
          }
        }
      } catch (e) { problems.push('线上站点不可访问：' + e.message); }
    }
  }

  notes.forEach(function (n) { console.log('note: ' + n); });
  if (problems.length) {
    problems.forEach(function (p) { console.error('FAIL: ' + p); });
    process.exit(1);
  }
  console.log('release check PASS ' + (head ? head.slice(0, 10) : '') + ' ' + tag);
})().catch(function (e) { console.error('release check crashed: ' + e.message); process.exit(1); });

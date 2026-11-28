#!/usr/bin/env node
'use strict';
/*
 * 线上短链接验收：真实 GitHub Pages + 真实 Cloudflare Worker + 真实 Turnstile + 真实 D1。
 * 覆盖 P0 四条链路：创建、跨设备读取、撤销、过期。
 * 本脚本不打印、不落盘 ownerToken 或 Turnstile token；只输出短码、状态与检查项。
 */
const fs = require('fs');
const path = require('path');
const { launchChromium } = require('./browser');

const PAGE = (process.env.PAGE_URL || 'https://lanzaihua.github.io').replace(/\/+$/, '');
const API = (process.env.SHORTLINK_API_BASE || 'https://four-subject-shortlink.lanzaihua.workers.dev').replace(/\/+$/, '');
const OUT = process.env.ACCEPTANCE_OUT || 'debug/shortlink-online';
const TURNSTILE_TIMEOUT = Number(process.env.TURNSTILE_TIMEOUT_MS || 90000);
const ALLOW_TEST_TURNSTILE = process.env.ALLOW_TEST_TURNSTILE === '1';
const MANUAL_TURNSTILE = process.env.MANUAL_TURNSTILE === '1';
const LOCAL = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(PAGE);

const seed = { version: 1, rev: 1, updatedAt: '2026-11-28T01:00:00.000Z', activeSubject: 'gaodai', activeView: 'bank', entries: { gaodai: [], shufen: [], jieji: [], xijing: [] }, notes: { gaodai: [], shufen: [], jieji: [], xijing: [] }, noteBooks: [], knowledgeNotes: [], prefs: { theme: 'auto', autoAi: false, userName: '', lang: 'zh-CN', apiNoticeDismissed: true, lastRoute: '#/gaodai/bank', figureTutorialSeen: true }, notifications: [], finalExam: { date: '2026-12-20', duration: 120, subject: 'gaodai', papers: [], examHistory: [] } };

fs.mkdirSync(OUT, { recursive: true });
const checks = [];
const failures = [];
function check(name, ok, detail) {
  checks.push({ name, ok: !!ok, detail: detail || '' });
  if (!ok) failures.push(name + (detail ? ': ' + detail : ''));
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function apiHealth() {
  const res = await fetch(API + '/v1/health', { headers: { Origin: PAGE } });
  const body = await res.json().catch(() => null);
  return { status: res.status, body, acao: res.headers.get('access-control-allow-origin') };
}

async function openBank(page) {
  await page.goto(PAGE + '/#/gaodai/bank', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.bank-item', { timeout: 30000 });
  await page.waitForTimeout(600);
}

async function openShareDialog(page) {
  await page.locator('.bank-item [data-act="share"]:visible').first().click();
  await page.waitForSelector('#shortlinkDialog[open] .shortlink-option', { timeout: 15000 });
}

async function turnstileToken(page) {
  return page.evaluate(() => {
    try {
      const fromApi = (window.turnstile && typeof window.turnstile.getResponse === 'function') ? (window.turnstile.getResponse() || '') : '';
      if (fromApi) return fromApi;
      const input = document.querySelector('[name="cf-turnstile-response"]');
      return input && input.value ? input.value : '';
    } catch (e) { return ''; }
  });
}

async function pokeTurnstile(page) {
  try { await page.locator('#shortlinkTurnstile').click({ position: { x: 18, y: 18 }, timeout: 1200 }); } catch (e) {}
  for (const frame of page.frames()) {
    if (!frame.url().includes('challenges.cloudflare.com')) continue;
    for (const selector of ['input[type="checkbox"]', '[role="checkbox"]', 'label', 'body']) {
      try {
        const loc = frame.locator(selector).first();
        if (await loc.count()) { await loc.click({ timeout: 1000, force: true }); break; }
      } catch (e) {}
    }
  }
}

async function waitTurnstile(page) {
  if (MANUAL_TURNSTILE) console.log('MANUAL: 请在浏览器窗口完成 Turnstile 验证，脚本会等待 ' + Math.round(TURNSTILE_TIMEOUT / 1000) + ' 秒。');
  const deadline = Date.now() + TURNSTILE_TIMEOUT;
  let lastPoke = 0;
  while (Date.now() < deadline) {
    const token = await turnstileToken(page);
    if (token) return token;
    if (!MANUAL_TURNSTILE && Date.now() - lastPoke > 2500) { lastPoke = Date.now(); await pokeTurnstile(page); }
    await page.waitForTimeout(800);
  }
  throw new Error('Turnstile 未在 ' + TURNSTILE_TIMEOUT + 'ms 内返回 token');
}

async function readError(page) {
  try { return (await page.locator('.shortlink-error').innerText()).trim(); }
  catch (e) {
    try { return (await page.locator('.toast').innerText()).trim(); } catch (e2) { return ''; }
  }
}

(async () => {
  const started = new Date().toISOString();
  const codes = {};
  let browser;
  try {
    const health = await apiHealth();
    check('worker health 200', health.status === 200 && health.body && health.body.ok === true, 'status=' + health.status);
    check('worker CORS allows Pages origin', health.acao === PAGE, String(health.acao || ''));

    const evil = await fetch(API + '/v1/health', { headers: { Origin: 'https://evil.example' } });
    check('worker CORS rejects unknown origin', evil.status === 403, 'status=' + evil.status);

    browser = await launchChromium();
    const context = await browser.newContext({ viewport: { width: 390, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'], extraHTTPHeaders: LOCAL ? { 'X-Forwarded-For': '203.0.113.77' } : {} });
    const page = await context.newPage();
    await page.route('**/api/state', route => route.abort());
    if (LOCAL) await page.addInitScript(base => { window.__SHORTLINK_API_BASE__ = base; }, API);
    await page.addInitScript(s => { try { localStorage.setItem('sanke-cuotiben-v1', JSON.stringify(s)); } catch (e) {} }, seed);

    await openBank(page);
    check('online Pages loads bank data', await page.locator('.bank-item').count() > 0);
    const injectedBase = await page.evaluate(() => window.__SHORTLINK_API_BASE__ || '');
    if (!LOCAL) check('Pages build has production API base', injectedBase === API, injectedBase);
    const injectedSitekey = await page.evaluate(() => window.__SHORTLINK_TURNSTILE_SITE_KEY__ || '');
    const productionSitekey = /^0x[0-9A-Za-z_-]{10,}$/.test(injectedSitekey);
    const testSitekey = ALLOW_TEST_TURNSTILE && /^1x[0-9A-Za-z_-]{10,}$/.test(injectedSitekey);
    const turnstileEnabled = productionSitekey || testSitekey;
    if (!LOCAL) check('Pages build has Turnstile sitekey', turnstileEnabled, testSitekey ? 'official test sitekey' : injectedSitekey);

    await openShareDialog(page);
    check('share dialog offers long and short options', await page.locator('.shortlink-option').count() === 2);

    // 本地长链必须继续可用（不依赖云端）。
    await page.locator('[data-act="shortlink-copy-long"]:visible').click();
    await page.waitForTimeout(300);
    const longUrl = await page.evaluate(() => navigator.clipboard.readText());
    check('legacy long link still generated locally', /#\/share\/bank\//.test(longUrl) && longUrl.length > 200, 'length=' + longUrl.length);

    if (process.env.PRODUCTION_READONLY === '1') {
      // 生产只读验收：不创建、不撤销、不等待过期，只证明线上域名、代理、CORS、配置与安全拒绝。
      const opt = await fetch(API + '/v1/shares', { method: 'OPTIONS', headers: { Origin: PAGE, 'Access-Control-Request-Method': 'POST' } });
      check('production proxy answers CORS preflight', opt.status === 204 && opt.headers.get('access-control-allow-origin') === PAGE, 'status=' + opt.status);
      const noToken = await fetch(API + '/v1/shares', { method: 'POST', headers: { Origin: PAGE, 'Content-Type': 'application/json' }, body: JSON.stringify({ payload: 'probe', payloadVersion: 1 }) });
      const noTokenBody = await noToken.json().catch(() => null);
      check('production create requires Turnstile', noToken.status === 403 && !!noTokenBody && noTokenBody.ok === false, 'status=' + noToken.status + ' code=' + (noTokenBody && noTokenBody.code));
      const badToken = await fetch(API + '/v1/shares', { method: 'POST', headers: { Origin: PAGE, 'Content-Type': 'application/json' }, body: JSON.stringify({ payload: 'probe', payloadVersion: 1, turnstileToken: 'invalid-token' }) });
      const badTokenBody = await badToken.json().catch(() => null);
      check('production create rejects invalid Turnstile', badToken.status === 403 && !!badTokenBody && badTokenBody.ok === false, 'status=' + badToken.status + ' code=' + (badTokenBody && badTokenBody.code));
      const unknown = await fetch(API + '/v1/shares/zzzzzzzzz', { headers: { Origin: PAGE } });
      check('unknown short code is 404', unknown.status === 404, 'status=' + unknown.status);
      const unknownStatus = await fetch(API + '/v1/shares/zzzzzzzzz/status', { headers: { Origin: PAGE } });
      const unknownStatusBody = await unknownStatus.json().catch(() => null);
      check('unknown short code status is explicit', unknownStatus.status === 200 && !!unknownStatusBody && unknownStatusBody.data && unknownStatusBody.data.status === 'not_found', 'status=' + unknownStatus.status + ' value=' + (unknownStatusBody && unknownStatusBody.data && unknownStatusBody.data.status));
      const summary = { ok: failures.length === 0, mode: 'production-readonly', started, finished: new Date().toISOString(), page: PAGE, api: API, checks, failures };
      fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
      console.log('\n' + (summary.ok ? 'PRODUCTION READONLY PASS' : 'PRODUCTION READONLY FAIL') + ' — ' + checks.filter(c => c.ok).length + '/' + checks.length + ' checks');
      if (!summary.ok) throw new Error('production readonly failed: ' + failures.join(' | '));
      return;
    }


    await page.locator('[data-act="shortlink-consent"]:visible').click();
    await page.locator('#shortlinkCloudConsent').check();
    const firstToken = turnstileEnabled ? await waitTurnstile(page) : '';
    if (turnstileEnabled) check('Turnstile token issued (create)', firstToken.length > 20);

    let firstBody = null;
    page.on('request', req => {
      if (req.method() !== 'POST' || !req.url().includes('/v1/shares')) return;
      try { const parsed = JSON.parse(req.postData()); if (parsed && typeof parsed.payload === 'string') firstBody = parsed; } catch (e) {}
    });

    await page.locator('[data-act="shortlink-create"]:visible').click();
    try {
      await page.waitForSelector('#shortlinkResultUrl', { timeout: 45000 });
    } catch (e) {
      throw new Error('创建短链接失败：' + (await readError(page) || '未出现结果'));
    }
    const shortUrl = await page.locator('#shortlinkResultUrl').inputValue();
    const ownerToken = await page.locator('#shortlinkOwnerToken').innerText();
    const code = (shortUrl.match(/#\/s\/([0-9A-Za-z]{9})$/) || [])[1];
    codes.created = code || '';
    check('P0 create returns 9-char link', !!code, shortUrl);
    check('short link uses Pages origin', new URL(shortUrl).origin === PAGE, new URL(shortUrl).origin);
    check('owner token returned once', ownerToken.length >= 40, 'length=' + ownerToken.length);
    const local = await page.evaluate(() => { try { return Object.keys(localStorage).map(k => localStorage.getItem(k)).join('\n'); } catch (e) { return ''; } });
    check('owner token not in localStorage', local.indexOf(ownerToken) < 0);
    check('create request payload captured', !!firstBody && typeof firstBody.payload === 'string');
    await page.screenshot({ path: path.join(OUT, 'created.png'), fullPage: false });

    // P0 跨设备读取：新 context，无 IndexedDB、无本地状态。
    const other = await browser.newContext({ viewport: { width: 390, height: 1000 }, extraHTTPHeaders: LOCAL ? { 'X-Forwarded-For': '203.0.113.77' } : {} });
    const op = await other.newPage();
    await op.route('**/api/state', route => route.abort());
    if (LOCAL) await op.addInitScript(base => { window.__SHORTLINK_API_BASE__ = base; }, API);
    await op.goto(shortUrl, { waitUntil: 'domcontentloaded' });
    await op.waitForSelector('.share-title', { timeout: 30000 });
    check('P0 cross-device read succeeds', (await op.locator('.share-title').innerText()).length > 0);
    check('shared view renders formulas', await op.locator('.math-raw').count() === 0 && await op.locator('.share-md math').count() > 0);
    check('shared view marks short link', await op.locator('.share-shortlink-tag').count() === 1);
    await op.screenshot({ path: path.join(OUT, 'cross-device.png'), fullPage: false });

    // 本地长链也必须能打开同一份内容。
    await op.goto(longUrl, { waitUntil: 'domcontentloaded' });
    await op.waitForSelector('.share-title', { timeout: 30000 });
    check('legacy long link still opens', (await op.locator('.share-title').innerText()).length > 0);

    // P0 撤销：只走页面 UI，使用 IndexedDB 内的撤销密钥。
    await page.evaluate(() => { const d = document.querySelector('#shortlinkDialog'); if (d && d.open) d.close(); location.hash = '#/shares'; });
    await page.waitForSelector('.shortlink-record', { timeout: 15000 });
    check('manager lists the created share', await page.locator('.shortlink-record').count() >= 1);
    await page.locator('[data-act="shortlink-revoke-record"]:visible').first().click();
    await page.waitForSelector('#confirm[open]', { timeout: 5000 });
    await page.locator('#confirmOk').click();
    await page.waitForTimeout(1200);
    check('manager shows revoked status', (await page.locator('.shortlink-status').innerText()).indexOf('已撤销') >= 0);
    await page.screenshot({ path: path.join(OUT, 'revoked.png'), fullPage: false });

    await op.goto('about:blank');
    await op.goto(shortUrl, { waitUntil: 'domcontentloaded' });
    await op.waitForSelector('.share-error', { timeout: 30000 });
    const revokedText = await op.locator('.share-error-text').innerText();
    check('P0 revoked link is blocked', revokedText.indexOf('撤销') >= 0, revokedText.trim());
    const revokedStatus = await fetch(API + '/v1/shares/' + code + '/status').then(r => r.json()).catch(() => null);
    check('status endpoint reports revoked', !!revokedStatus && revokedStatus.ok && revokedStatus.data.status === 'revoked', JSON.stringify(revokedStatus && revokedStatus.data));

    // P0 过期：UI 没有 60 秒选项；用同一份 payload 与新的 Turnstile token 直接走生产 API。
    await page.evaluate(() => { location.hash = '#/gaodai/bank'; });
    await page.waitForSelector('.bank-item', { timeout: 30000 });
    await openShareDialog(page);
    await page.locator('[data-act="shortlink-consent"]:visible').click();
    const expiryToken = turnstileEnabled ? await waitTurnstile(page) : '';
    if (turnstileEnabled) check('Turnstile token issued (expiry)', expiryToken.length > 20);
    const exp = await page.evaluate(async ({ api, payload, token }) => {
      const res = await fetch(api + '/v1/shares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload, payloadVersion: 1, expiresInSeconds: 60, turnstileToken: token })
      });
      let body = null;
      try { body = await res.json(); } catch (e) {}
      return { status: res.status, body };
    }, { api: API, payload: firstBody.payload, token: expiryToken });
    check('expiry fixture created (60s)', exp.status === 201 && exp.body && exp.body.ok === true, 'status=' + exp.status);
    const expCode = exp.body && exp.body.data && exp.body.data.code;
    const expUrl = exp.body && exp.body.data && exp.body.data.shortUrl;
    codes.expiring = expCode || '';
    check('expiry fixture has 9-char code', /^[0-9A-Za-z]{9}$/.test(expCode || ''), String(expCode || ''));
    check('expiry fixture has expiresAt', !!(exp.body && exp.body.data && exp.body.data.expiresAt));
    await page.evaluate(() => { const d = document.querySelector('#shortlinkDialog'); if (d && d.open) d.close(); });

    await op.goto(expUrl, { waitUntil: 'domcontentloaded' });
    await op.waitForSelector('.share-title', { timeout: 30000 });
    check('expiring link readable before expiry', (await op.locator('.share-title').innerText()).length > 0);
    const before = await fetch(API + '/v1/shares/' + expCode + '/status').then(r => r.json()).catch(() => null);
    check('status endpoint reports active before expiry', !!before && before.ok && before.data.status === 'active', JSON.stringify(before && before.data));

    console.log('Waiting 65s for the 60s share to expire...');
    await sleep(65000);
    const after = await fetch(API + '/v1/shares/' + expCode + '/status').then(r => r.json()).catch(() => null);
    check('status endpoint reports expired after 60s', !!after && after.ok && after.data.status === 'expired', JSON.stringify(after && after.data));
    await op.goto('about:blank');
    await op.goto(expUrl, { waitUntil: 'domcontentloaded' });
    await op.waitForSelector('.share-error', { timeout: 30000 });
    const expiredText = await op.locator('.share-error-text').innerText();
    check('P0 expired link is blocked', expiredText.indexOf('过期') >= 0, expiredText.trim());
    const expiredRead = await fetch(API + '/v1/shares/' + expCode);
    check('expired payload no longer served', expiredRead.status === 410, 'status=' + expiredRead.status);
    await op.screenshot({ path: path.join(OUT, 'expired.png'), fullPage: false });

    const summary = {
      ok: failures.length === 0,
      started,
      finished: new Date().toISOString(),
      page: PAGE,
      api: API,
      codes,
      checks,
      failures
    };
    fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
    console.log('\n' + (summary.ok ? 'ONLINE ACCEPTANCE PASS' : 'ONLINE ACCEPTANCE FAIL') + ' — ' + checks.filter(c => c.ok).length + '/' + checks.length + ' checks');
    if (!summary.ok) throw new Error('online acceptance failed: ' + failures.join(' | '));
  } catch (error) {
    const summary = { ok: false, started, finished: new Date().toISOString(), page: PAGE, api: API, codes, checks, failures: failures.concat([String(error && error.message || error)]) };
    try { fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2)); } catch (e) {}
    console.error('ONLINE ACCEPTANCE ERROR: ' + (error && error.message || error));
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
})();

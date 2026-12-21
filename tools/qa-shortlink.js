#!/usr/bin/env node
'use strict';
const { futureExamDate } = require('./qa-calendar-fixtures');
/* 短链接 v1.0 浏览器门禁：本地 mock API + 真实 Chromium/Edge。 */
const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const { launchChromium } = require('./browser');

const PAGE = (process.env.PAGE_URL || 'http://127.0.0.1:4199').replace(/\/$/, '');
const MOCK = process.env.SHORTLINK_MOCK_URL || 'http://127.0.0.1:8787';
const WIDTHS = (process.env.SHORTLINK_WIDTHS || '390,768,1440').split(',').map(Number);
const seed = { version: 1, rev: 1, updatedAt: '2026-11-28T01:00:00.000Z', activeSubject: 'gaodai', activeView: 'bank', entries: { gaodai: [], shufen: [], jieji: [], xijing: [] }, notes: { gaodai: [], shufen: [], jieji: [], xijing: [] }, noteBooks: [], knowledgeNotes: [], prefs: { theme: 'auto', autoAi: false, userName: '', lang: 'zh-CN', apiNoticeDismissed: true, lastRoute: '#/gaodai/bank', figureTutorialSeen: true }, notifications: [], finalExam: { date: futureExamDate(), duration: 120, subject: 'gaodai', papers: [], examHistory: [] } };

fs.mkdirSync('debug', { recursive: true });
const checks = [];
const failures = [];
function check(name, ok, detail) { checks.push({ name, ok: !!ok, detail: detail || '' }); if (!ok) failures.push(name + (detail ? ': ' + detail : '')); }
function health() {
  return new Promise(resolve => {
    const req = http.get(MOCK + '/v1/health', res => { res.resume(); resolve(res.statusCode === 200); });
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => { req.destroy(); resolve(false); });
  });
}
async function waitHealth() {
  for (let i = 0; i < 50; i++) { if (await health()) return true; await new Promise(r => setTimeout(r, 200)); }
  return false;
}
async function makePage(browser, width, mode) {
  const context = await browser.newContext({ viewport: { width, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  await page.route('**/api/state', route => route.abort());
  if (mode === 'offline-api') await page.route('**/v1/**', route => route.abort());
  // 本门禁只验证本地 mock 的创建/读取/撤销链路，不消耗 Turnstile；
  // 生产构建自带真实 sitekey 时，清空它以免把 mock 验收卡在真人挑战上。
  // 生产构建会在页面脚本里再写一次这两个全局；initScript 用只读访问器固定住，
  // 避免 mock 验收被改回生产 API / 真实 Turnstile。
  await page.addInitScript(base => {
    Object.defineProperty(window, '__SHORTLINK_API_BASE__', { configurable: true, get: () => base, set: () => {} });
    Object.defineProperty(window, '__SHORTLINK_TURNSTILE_SITE_KEY__', { configurable: true, get: () => '', set: () => {} });
  }, MOCK);
  await page.addInitScript(s => { try { localStorage.setItem('sanke-cuotiben-v1', JSON.stringify(s)); } catch (e) {} }, seed);
  return { context, page };
}
async function openBank(page) {
  await page.goto(PAGE + '/#/gaodai/bank', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.bank-item', { timeout: 12000 });
  await page.waitForTimeout(500);
}
async function openShareDialog(page) {
  await page.locator('.bank-item [data-act="share"]:visible').first().click();
  await page.waitForSelector('#shortlinkDialog[open] .shortlink-option', { timeout: 8000 });
}

(async () => {
  const mockSpawned = !(await health());
  let mockProc = null;
  if (mockSpawned) {
    mockProc = spawn(process.execPath, ['tools/shortlink-mock-server.js'], { env: Object.assign({}, process.env, { PORT: new URL(MOCK).port || '8787' }), stdio: 'ignore' });
    if (!await waitHealth()) throw new Error('短链接 mock API 启动失败');
  }
  const browser = await launchChromium();
  let main;
  try {
    // 1) 390：选择方式、未授权不创建、授权后创建、跨设备读取
    main = await makePage(browser, 390);
    const p = main.page;
    await openBank(p);
    check('bank cards render', await p.locator('.bank-item').count() > 0);
    await openShareDialog(p);
    check('dialog has two share options', await p.locator('.shortlink-option').count() === 2);
    const opts = await p.locator('.shortlink-option').evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
    check('390 options stack vertically', opts.length === 2 && opts[1].top >= opts[0].bottom - 2, JSON.stringify(opts));
    const dialogBox = await p.locator('#shortlinkDialog').boundingBox();
    check('390 dialog stays inside viewport', !!dialogBox && dialogBox.x >= 0 && dialogBox.x + dialogBox.width <= 390 + 1, JSON.stringify(dialogBox));
    await p.screenshot({ path: 'debug/qa-shortlink-choose-390.png' });

    await p.locator('[data-act="shortlink-copy-long"]:visible').click();
    await p.waitForTimeout(250);
    const longUrl = await p.evaluate(() => navigator.clipboard.readText());
    check('long link copied without upload', /#\/share\/bank\//.test(longUrl) && longUrl.length > 200, String(longUrl.length));
    await p.locator('[data-act="shortlink-consent"]:visible').click();
    await p.waitForSelector('#shortlinkPow', { timeout: 8000 });
    const expiryOptions = await p.locator('#shortlinkExpiry option').allInnerTexts();
    check('expiry presets cover ten seconds through three years', ['10 秒', '30 秒', '1 分钟', '5 分钟', '10 分钟', '30 分钟', '1 小时', '6 小时', '12 小时', '1 天', '3 天', '5 天', '7 天', '14 天', '1 个月', '3 个月', '半年', '1 年', '3 年', '永久', '自定义'].every(x => expiryOptions.includes(x)) && expiryOptions.length === 21, JSON.stringify(expiryOptions));
    check('no third-party human widget blocks creation', await p.locator('iframe[src*="challenges.cloudflare.com"]').count() === 0 && !(await p.locator('#shortlinkPow').innerText()).includes('Verify you are human'));
    await p.waitForFunction(() => /本地校验完成|可以生成/.test((document.querySelector('#shortlinkPow') || {}).textContent || ''), { timeout: 15000 });
    check('same-origin proof of work becomes ready', /本地校验完成|可以生成/.test(await p.locator('#shortlinkPow').innerText()));
    const verifyText = await p.locator('#shortlinkPow').innerText();
    check('upload checks name the challenge, signature, rate limit, revoke and build', /上传前校验已完成/.test(verifyText) && /构建/.test(verifyText) && /5 分钟内有效/.test(verifyText) && /每 10 分钟最多 10 条/.test(verifyText) && /撤销即清空/.test(verifyText), verifyText);
    const verifyBox = await p.locator('#shortlinkPow .shortlink-verify').boundingBox();
    const consentBox = await p.locator('.shortlink-consent-box').boundingBox();
    check('verify card stays inside the consent box', !!verifyBox && !!consentBox && verifyBox.x >= consentBox.x - 1 && verifyBox.x + verifyBox.width <= consentBox.x + consentBox.width + 1, JSON.stringify({ verifyBox, consentBox }));
    check('share dialog never claims the long link is fully offline', !verifyText.includes('完全离线') && !(await p.locator('#shortlinkDialog').innerText()).includes('完全离线'));
    await p.selectOption('#shortlinkExpiry', 'custom');
    await p.fill('#shortlinkExpiryAmount', '10');
    await p.selectOption('#shortlinkExpiryUnit', 'minutes');
    const expiryHint = await p.locator('#shortlinkExpiryHint').innerText();
    check('custom expiry explains the deadline', /到期/.test(expiryHint), expiryHint);
    await p.screenshot({ path: 'debug/qa-shortlink-expiry-custom-390.png' });
    await p.locator('[data-act="shortlink-create"]:visible').click();
    await p.waitForTimeout(400);
    check('consent required before create', await p.locator('.shortlink-error').count() === 1 && await p.locator('#shortlinkResultUrl').count() === 0);
    await p.locator('#shortlinkCloudConsent').check();
    await p.locator('[data-act="shortlink-create"]:visible').click();
    try {
      await p.waitForSelector('#shortlinkResultUrl', { timeout: 12000 });
    } catch (e) {
      const errs = await p.locator('.shortlink-error').allInnerTexts().catch(() => []);
      console.error('create did not finish; visible errors=' + JSON.stringify(errs));
      await p.screenshot({ path: 'debug/qa-shortlink-create-fail-390.png' });
      throw e;
    }
    const shortUrl = await p.locator('#shortlinkResultUrl').inputValue();
    const ownerToken = await p.locator('#shortlinkOwnerToken').innerText();
    check('short url created', /#\/s\/[0-9A-Za-z]{9}$/.test(shortUrl), shortUrl);
    check('done page states the chosen expiry', /有效期至/.test(await p.locator('.shortlink-expiry-hint').innerText()));
    check('owner token returned once', ownerToken.length >= 40);
    const localStorageText = await p.evaluate(() => { try { return Object.keys(localStorage).map(k => localStorage.getItem(k)).join('\n'); } catch (e) { return ''; } });
    check('owner token not in localStorage', localStorageText.indexOf(ownerToken) < 0);
    await p.screenshot({ path: 'debug/qa-shortlink-done-390.png' });

    // 2) 另一台设备：不依赖分享者 IndexedDB
    const other = await browser.newContext({ viewport: { width: 390, height: 1000 } });
    const op = await other.newPage();
    await op.route('**/api/state', route => route.abort());
    await op.addInitScript(base => {
      Object.defineProperty(window, '__SHORTLINK_API_BASE__', { configurable: true, get: () => base, set: () => {} });
      Object.defineProperty(window, '__SHORTLINK_TURNSTILE_SITE_KEY__', { configurable: true, get: () => '', set: () => {} });
    }, MOCK);
    await op.goto(shortUrl, { waitUntil: 'domcontentloaded' });
    await op.waitForSelector('.share-title', { timeout: 12000 });
    check('cross-device short link opens', (await op.locator('.share-title').innerText()).length > 0);
    check('cross-device formulas render', await op.locator('.math-raw').count() === 0 && await op.locator('.share-md math').count() > 0);
    check('short link badge visible', await op.locator('.share-shortlink-tag').count() === 1);
    await op.screenshot({ path: 'debug/qa-shortlink-shared-390.png' });
    await op.goto(longUrl, { waitUntil: 'domcontentloaded' });
    await op.waitForSelector('.share-title', { timeout: 12000 });
    check('legacy long link still opens', (await op.locator('.share-title').innerText()).length > 0);
    await op.goto(PAGE + '/#/s/AAAAAAAAA', { waitUntil: 'domcontentloaded' });
    await op.waitForSelector('.share-error', { timeout: 12000 });
    check('unknown code shows friendly error', (await op.locator('.share-error-text').innerText()).length > 0);

    // 3) 管理、撤销、撤销后读取
    await p.evaluate(() => { const d = document.querySelector('#shortlinkDialog'); if (d && d.open) d.close(); location.hash = '#/shares'; });
    await p.waitForFunction(() => document.querySelectorAll('.shortlink-record:not(.shortlink-record-is-long)').length === 1 && document.querySelectorAll('.shortlink-record-is-long').length >= 1, { timeout: 8000 });
    check('manager lists created short link and copied long link', await p.locator('.shortlink-record:not(.shortlink-record-is-long)').count() === 1 && await p.locator('.shortlink-record-is-long').count() >= 1);
    await p.screenshot({ path: 'debug/qa-shortlink-manager-390.png' });
    await p.locator('[data-act="shortlink-revoke-record"]:visible').click();
    await p.waitForSelector('#confirm[open]', { timeout: 3000 });
    await p.locator('#confirmOk').click();
    await p.waitForTimeout(1000);
    check('manager shows revoked state', (await p.locator('.shortlink-record:not(.shortlink-record-is-long) .shortlink-status').innerText()).indexOf('已撤销') >= 0);
    await op.goto(shortUrl, { waitUntil: 'domcontentloaded' });
    await op.waitForSelector('.share-error', { timeout: 12000 });
    check('revoked link is blocked', (await op.locator('.share-error-text').innerText()).indexOf('撤销') >= 0);
    await op.screenshot({ path: 'debug/qa-shortlink-revoked-390.png' });
    await other.close();

    // 4) 服务不可用：短链接失败，长链接仍可用
    const down = await makePage(browser, 390, 'offline-api');
    await openBank(down.page);
    await openShareDialog(down.page);
    await down.page.locator('[data-act="shortlink-consent"]:visible').click();
    await down.page.locator('#shortlinkCloudConsent').check();
    await down.page.locator('[data-act="shortlink-create"]:visible').click();
    await down.page.waitForSelector('.shortlink-error', { timeout: 8000 });
    check('API outage shows retryable error', (await down.page.locator('.shortlink-error').last().innerText()).length > 0);
    await down.page.locator('[data-act="shortlink-back"]:visible').click();
    await down.page.locator('[data-act="shortlink-copy-long"]:visible').click();
    await down.page.waitForTimeout(250);
    const downLong = await down.page.evaluate(() => navigator.clipboard.readText());
    check('local long link unaffected by API outage', /#\/share\/bank\//.test(downLong));
    await down.page.screenshot({ path: 'debug/qa-shortlink-offline-390.png' });
    await down.context.close();

    // 4b) 十秒过期：过期后不显示加入按钮，返回首页能真正离开分享页
    const exp = await makePage(browser, 390);
    await openBank(exp.page);
    await openShareDialog(exp.page);
    await exp.page.locator('[data-act="shortlink-consent"]:visible').click();
    await exp.page.waitForSelector('#shortlinkPow', { timeout: 8000 });
    await exp.page.selectOption('#shortlinkExpiry', 'custom');
    await exp.page.fill('#shortlinkExpiryAmount', '10');
    await exp.page.selectOption('#shortlinkExpiryUnit', 'seconds');
    await exp.page.locator('#shortlinkCloudConsent').check();
    await exp.page.locator('[data-act="shortlink-create"]:visible').click();
    await exp.page.waitForSelector('#shortlinkResultUrl', { timeout: 15000 });
    const tenSecondUrl = await exp.page.locator('#shortlinkResultUrl').inputValue();
    const tenSecondHint = await exp.page.locator('.shortlink-expiry-hint').innerText();
    check('custom ten-second expiry is accepted', /有效期至/.test(tenSecondHint), tenSecondHint);
    await new Promise(r => setTimeout(r, 11500));
    const expired = await browser.newContext({ viewport: { width: 390, height: 1000 } });
    const ep = await expired.newPage();
    await ep.route('**/api/state', route => route.abort());
    await ep.addInitScript(base => {
      Object.defineProperty(window, '__SHORTLINK_API_BASE__', { configurable: true, get: () => base, set: () => {} });
      Object.defineProperty(window, '__SHORTLINK_TURNSTILE_SITE_KEY__', { configurable: true, get: () => '', set: () => {} });
    }, MOCK);
    await ep.goto(tenSecondUrl, { waitUntil: 'domcontentloaded' });
    await ep.waitForSelector('.share-error', { timeout: 12000 });
    check('expired share explains expiry', /过期/.test(await ep.locator('.share-error-text').innerText()));
    check('expired share hides import buttons', await ep.locator('.share-actions [data-act="share-import"]').count() === 0);
    await ep.locator('[data-act="share-go-home"]:visible').click();
    await ep.waitForFunction(() => location.hash === '#/' || /^#\/(gaodai|shufen|jieji|xijing)\/overview$/.test(location.hash), { timeout: 8000 });
    await ep.waitForTimeout(300);
    check('share-home leaves the share view', await ep.locator('.share-page').count() === 0 && await ep.locator('#homeGreeting').count() === 1, await ep.evaluate(() => location.hash));
    await ep.screenshot({ path: 'debug/qa-shortlink-expired-home-390.png' });
    await expired.close();
    await exp.context.close();
    await main.context.close();

    // 5) 平板/桌面布局
    for (const width of WIDTHS) {
      if (width === 390) continue;
      const v = await makePage(browser, width);
      await openBank(v.page);
      await openShareDialog(v.page);
      const boxes = await v.page.locator('.shortlink-option').evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
      check(width + ' options side by side', boxes.length === 2 && Math.abs(boxes[0].top - boxes[1].top) < 2, JSON.stringify(boxes));
      const overflow = await v.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check(width + ' no page horizontal overflow', overflow <= 1, String(overflow));
      await v.page.locator('[data-act="shortlink-consent"]:visible').click();
      await v.page.waitForFunction(() => /可以生成/.test((document.querySelector('#shortlinkPow') || {}).textContent || ''), { timeout: 15000 });
      const dbox = await v.page.locator('#shortlinkDialog').boundingBox();
      const vh = await v.page.evaluate(() => innerHeight);
      check(width + ' dialog uses content height instead of a full-screen blank', !!dbox && dbox.height < vh - 80, JSON.stringify({ dialog: dbox, vh }));
      await v.page.screenshot({ path: 'debug/qa-shortlink-choose-' + width + '.png' });
      await v.context.close();
    }
  } finally {
    if (main) { try { await main.context.close(); } catch (e) {} }
    await browser.close().catch(() => {});
    if (mockProc) mockProc.kill();
  }
  const report = { ok: failures.length === 0, page: PAGE, mock: MOCK, checks, failures, at: new Date().toISOString() };
  fs.mkdirSync('debug', { recursive: true });
  fs.writeFileSync('debug/qa-shortlink.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ok: report.ok, checks: checks.length, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });

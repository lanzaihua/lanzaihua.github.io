'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { launchChromium } = require('./browser');
const WIDTHS = [390, 1440];

// 更新通知的正文必须跟当前更新块一致；从源文件读取，避免每次发版手改测试。
function latestUpdate() {
  const box = { console, document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return null; } }, window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'js', '48-changelog.js'), 'utf8') + ';globalThis.L=UPDATE_LOG;', box);
  const latest = (box.L && box.L[0]) || {};
  return latest;
}
const latest = latestUpdate();
const LATEST_SUMMARY = String(latest.notifySummary || latest.summary || '').replace(/\s+/g, '');
const failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }

async function openNotifications(page) {
  const panel = page.locator('.notif-filter[data-filter="learning"]').first();
  const button = page.locator('[data-act="open-notifications"]').first();
  await button.waitFor({ state: 'visible', timeout: 30000 });
  for (let i = 0; i < 6; i++) {
    await button.click();
    await page.waitForTimeout(350);
    if (await panel.isVisible().catch(() => false)) return;
  }
  throw new Error('通知面板没有打开');
}

async function run(width) {
  const browser = await launchChromium();
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 900 : 900 } });
  const now = Date.now();
  const mk = (i, kind, title, body) => ({ id: 'n' + i, title, body, kind, read: false, time: new Date(now - i * 60000).toISOString() });
  const seed = { version: 1, rev: 1, updatedAt: new Date().toISOString(), activeSubject: 'gaodai', activeView: 'overview',
    entries: { gaodai: [], shufen: [], jieji: [], xijing: [] }, notes: { gaodai: [], shufen: [], jieji: [], xijing: [] },
    notifications: [
      mk(1, 'review', '复习提醒 · D1', '高等代数有 2 道题到期，注意 $\\frac{x_n-x_1}{n}<\\varepsilon$。'),
      mk(2, 'tip', '已保存', '已保存 1 条错题'),
      mk(3, 'warn', '操作未完成', '存储空间不足，请先导出备份'),
      mk(4, 'review', '复习提醒 · D3', '数学分析有 1 道题到期'),
      Object.assign(mk(5, 'update', '网页已更新 · ' + latest.date + ' · 旧标题', '版本：' + latest.date + ' · 旧标题\n旧摘要与数字 13423 题。'), { read: true })
    ],
    userTemplates: { gaodai: [], shufen: [], jieji: [], xijing: [] }, userBank: { gaodai: [], shufen: [], jieji: [], xijing: [] },
    prefs: { theme: 'auto', autoAi: false, userName: '', lang: 'zh-CN', apiNoticeDismissed: true, finalSection: 'plan', lastRoute: '' } };
  await ctx.addInitScript((s) => { if (!localStorage.getItem('sanke-cuotiben-v1')) localStorage.setItem('sanke-cuotiben-v1', JSON.stringify(s)); }, seed);
  await ctx.route('**/api/state', r => r.abort());
  await ctx.route('**/api/announcements', r => r.fulfill({status:200,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/json'},body:JSON.stringify({version:1,serverTime:Math.floor(Date.now()/1000),notices:[{id:'ann-qa',startsAt:Math.floor(Date.now()/1000)-60,endsAt:Math.floor(Date.now()/1000)+600,copy:Object.fromEntries(['zh-CN','zh-TW','en','de','fr','ja','ko','es','ru','pt'].map(l=>[l,{title:'Synthetic announcement '+l,body:'Synthetic body'}]))}]})}));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto((process.env.PAGE_URL||'http://127.0.0.1:4173')+'/#/', { waitUntil: 'domcontentloaded' });
  await openNotifications(page);
  await page.locator('.notif-filter[data-filter=announcement] span').filter({hasText:'1'}).waitFor({timeout:10000});

  const initial = await page.evaluate(() => {
    const f = document.querySelector('#notifFilters');
    const fr = f.getBoundingClientRect(); const tb = document.querySelector('.notif-toolbar').getBoundingClientRect(); const chips = [...document.querySelectorAll('.notif-filter')].map(b => { const r = b.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height }; }); return { y: fr.y, h: fr.height, bottom: fr.bottom, toolbarBottom: tb.bottom, chips, buttons: chips.length, panel: document.querySelector('#notifPanel').getBoundingClientRect().height };
  });
  check(initial.buttons === 5, width + ' 五类筛选没有全部显示');
  check(initial.h >= 40, width + ' 筛选栏高度不足 ' + initial.h.toFixed(1) + 'px');
  check(initial.y >= initial.toolbarBottom - 1, width + ' 筛选栏被工具栏遮住');
  check(initial.chips.every(c => c.top >= initial.y - 1 && c.bottom <= initial.bottom + 1), width + ' 分类按钮被筛选栏裁切');
  check(initial.chips.every(c => c.h >= 30), width + ' 分类按钮高度不足');
  if (width <= 430) {
    const rows = [...new Set(initial.chips.map(c => Math.round(c.top)))];
    const rowCounts = rows.map(top => initial.chips.filter(c => Math.round(c.top) === top).length);
    check(rows.length === 3 && rowCounts.join(',') === '2,2,1', width + ' 五类筛选没有排成 2+2+1（' + rowCounts.join('+') + '）');
  }
  check(initial.panel >= 300, width + ' 通知面板高度不稳定');

  const refreshed = await page.evaluate(() => {
    const item = [...document.querySelectorAll('.notif-item')].find(n => n.textContent.includes('网页已更新'));
    return { unread: !!item && item.classList.contains('is-unread'), text: item ? item.innerText : '', count: document.querySelectorAll('.notif-item').length };
  });
  check(refreshed.unread, width + ' 同日更新没有重新标为未读');
  check(!!LATEST_SUMMARY && refreshed.text.replace(/\s+/g, '').includes(LATEST_SUMMARY), width + ' 同日更新正文没有刷新到当前摘要');

  for (const key of ['learning', 'operation', 'system', 'announcement', 'all']) {
    await page.locator('.notif-filter[data-filter="' + key + '"]').click();
    await page.waitForTimeout(180);
    const state = await page.evaluate((filterKey) => {
      const f = document.querySelector('#notifFilters').getBoundingClientRect();
      const chip = document.querySelector('.notif-filter[data-filter="' + filterKey + '"]');
      return { y: f.y, active: document.querySelector('.notif-filter.is-on')?.getAttribute('data-filter'), count: document.querySelectorAll('.notif-item').length, expected: Number((chip && chip.querySelector('span') || {}).textContent || 0), panel: document.querySelector('#notifPanel').getBoundingClientRect().height };
    }, key);
    check(state.active === key, width + ' 筛选 ' + key + ' 未激活');
    check(state.count === state.expected, width + ' 筛选 ' + key + ' 实际 ' + state.count + ' 条与计数 ' + state.expected + ' 不一致');
    check(Math.abs(state.y - initial.y) <= 1, width + ' 筛选 ' + key + ' 后筛选栏位置跳动 ' + (state.y - initial.y).toFixed(1) + 'px');
    check(Math.abs(state.panel - initial.panel) <= 1, width + ' 筛选 ' + key + ' 后面板高度跳动');
  }

  await page.locator('.notif-item').filter({ hasText: '网页已更新' }).locator('.notif-item-title').first().click();
  await page.waitForTimeout(250);
  const expanded = await page.evaluate(() => {
    const f = document.querySelector('#notifFilters').getBoundingClientRect();
    const full = document.querySelector('.notif-full');
    const list = document.querySelector('#notifList').getBoundingClientRect();
    return { y: f.y, fullW: full ? full.getBoundingClientRect().width : 0, listW: list.width, hasMath: !!document.querySelector('.notif-full math'), panel: document.querySelector('#notifPanel').getBoundingClientRect().height, scroll: document.querySelector('#notifList').scrollHeight, client: document.querySelector('#notifList').clientHeight, raw: document.querySelectorAll('.notif-full .math-raw,.notif-full .temml-error,.notif-full merror').length, dollars: ((document.querySelector('.notif-full').innerText.match(/\$/g)||[]).length) };
  });
  check(Math.abs(expanded.y - initial.y) <= 1, width + ' 展开详细通知后筛选栏跳动');
  check(Math.abs(expanded.panel - initial.panel) <= 1, width + ' 展开详细通知后面板高度跳动');
  check(expanded.fullW <= expanded.listW + 1, width + ' 展开内容超出列表宽度');
  check(expanded.raw === 0, width + ' 更新通知出现未渲染公式');
  check(expanded.dollars === 0, width + ' 更新通知残留美元定界符');
  check(expanded.scroll > expanded.client, width + ' 展开后列表没有独立滚动');

  await page.locator('.notif-item').filter({ hasText: '复习提醒 · D1' }).locator('.notif-item-title').first().click();
  await page.waitForTimeout(220);
  const reviewMath = await page.evaluate(() => {
    const item = [...document.querySelectorAll('.notif-item')].find(n => n.textContent.includes('复习提醒 · D1'));
    return { math: !!item.querySelector('.notif-full math'), raw: item.querySelectorAll('.notif-full .math-raw,.notif-full .temml-error,.notif-full merror').length, dollars: ((item.querySelector('.notif-full').innerText.match(/\$/g) || []).length) };
  });
  check(reviewMath.math, width + ' 通知正文中的公式没有渲染');
  check(reviewMath.raw === 0 && reviewMath.dollars === 0, width + ' 通知正文残留未渲染公式');

  await page.locator('.notif-item').filter({ hasText: '网页已更新' }).locator('.notif-delete').first().click();
  await page.waitForTimeout(300);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  await openNotifications(page);
  const restored = await page.evaluate(() => [...document.querySelectorAll('.notif-item-title')].some(n => n.textContent.includes('网页已更新')));
  check(!restored, width + ' 删除后刷新不应重发同一条更新');
  check(errors.length === 0, width + ' 页面错误：' + errors.join('; '));
  await page.screenshot({ path: 'debug/audit-notif-' + width + '.png' });
  await ctx.close(); await browser.close();
}

(async () => {
  for (const w of WIDTHS) await run(w);
  require('fs').writeFileSync('debug/qa-notifications.json', JSON.stringify({ widths: WIDTHS, failures }, null, 2));
  if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
  console.log('notification QA passed: filters, expansion and update reminders are stable on ' + WIDTHS.join('/') + '.');
})().catch(e => { console.error(e); process.exit(1); });
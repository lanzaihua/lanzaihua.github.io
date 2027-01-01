'use strict';
const { futureExamDate } = require('./qa-calendar-fixtures');
/*
 * 分享链接门禁：七类内容都能生成链接，换一个全新浏览器上下文仍能只读打开。
 * 运行前先启动站点：PORT=4199 node server.js
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { launchChromium } = require('./browser');

const ROOT = path.resolve(__dirname, '..');
const BASE = (process.env.PAGE_URL || 'http://127.0.0.1:4199').replace(/\/$/, '') + '/';
const OUT = path.join(ROOT, 'debug', 'qa-share.json');
const SHOT = path.join(ROOT, 'debug');

function decodeToken(link) {
  const token = String(link || '').split('/').pop() || '';
  const dot = token.indexOf('.');
  const mode = token.slice(0, dot);
  const body = token.slice(dot + 1).replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Buffer.from(body + '='.repeat((4 - body.length % 4) % 4), 'base64');
  const text = mode === 'g' ? zlib.gunzipSync(bytes).toString('utf8') : bytes.toString('utf8');
  return JSON.parse(text);
}

(async () => {
  const browser = await launchChromium();
  const results = [];
  const failures = [];

  async function newPage(seed) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] });
    if (seed) await ctx.addInitScript((st) => localStorage.setItem('sanke-cuotiben-v1', JSON.stringify(st)), seed);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/api/state', (r) => r.abort());
    return { ctx, page, errors };
  }

  async function open(seed, hash) {
    const o = await newPage(seed);
    await o.page.goto(BASE + hash, { waitUntil: 'domcontentloaded' });
    await o.page.waitForTimeout(1300);
    await o.page.evaluate(() => { const d = document.querySelector('#apiWelcomeDialog'); if (d && d.open) d.close(); });
    return o;
  }

  async function capture(page, selector, label) {
    const btn = page.locator(selector).first();
    // 线上题库分片有几 MB，首屏卡片可能晚于固定等待时间出现。
    try {
      await btn.waitFor({ state: 'visible', timeout: 20000 });
    } catch (e) {
      throw new Error(label + ': 找不到分享按钮 ' + selector);
    }
    await btn.scrollIntoViewIfNeeded();
    await page.evaluate(() => navigator.clipboard.writeText('').catch(() => {}));
    await btn.click();
    // 复制入口现在先让用户选择长链接或短链接；长链接仍是默认的安全路径。
    const longChoice = page.locator('#shortlinkDialog [data-act="shortlink-copy-long"]');
    try {
      await longChoice.waitFor({ state: 'visible', timeout: 2500 });
      await longChoice.click();
    } catch (e) {
      // 兼容仍直接复制的旧入口。
    }
    let url = '';
    for (let i = 0; i < 30; i++) {
      await page.waitForTimeout(300);
      url = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
      if (/^https?:\/\/.+#\/share\//.test(url)) break;
    }
    if (!url) throw new Error(label + ': 点击后剪贴板没有分享链接');
    return url;
  }

  async function verify(link, label, kind, width) {
    const ctx = await browser.newContext({ viewport: { width: width || 390, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/api/state', (r) => r.abort());
    await page.goto(link, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1900);
    const title = await page.locator('.share-title').innerText().catch(() => '');
    const text = await page.locator('.share-page').innerText().catch(() => '');
    const raw = await page.locator('.share-card .math-raw, .share-card .temml-error').count();
    const math = await page.locator('.share-card .math-inline-scroll').count();
    const imgs = await page.locator('.share-note-page img').count();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const dollars = (text.match(/\$/g) || []).length;
    const ok = !!title && text.length > 20 && raw === 0 && dollars === 0 && overflow <= 1 && errors.length === 0 && title === (results.find((r) => r.label === label) || {}).title;
    return { ok, title, textLen: text.length, math, raw, imgs, overflow, dollars, errors };
  }

  async function record(label, kind, setup, selector) {
    const o = await setup();
    let link;
    try { link = await capture(o.page, selector, label); }
    catch (e) { failures.push(label + ': ' + e.message); await o.ctx.close(); return; }
    let payload;
    try { payload = decodeToken(link); }
    catch (e) { failures.push(label + ': 链接无法解压 ' + e.message); await o.ctx.close(); return; }
    const secretHit = /apiKey|dshToken|sanke-ai-config/i.test(JSON.stringify(payload));
    const base = { label, kind, title: payload.title || '', linkLen: link.length, markdownLen: (payload.markdown || '').length, secretHit };
    results.push(base);
    const verify390 = await verify(link, label, kind, 390);
    const v = { ...base, ...verify390, secretHit };
    if (!verify390.ok) failures.push(label + ': 390 只读打开失败 ' + JSON.stringify(verify390));
    if (secretHit) failures.push(label + ': 链接包含密钥字段');
    if (label === 'paper') {
      for (const w of [768, 1440]) {
        const vw = await verify(link, label, kind, w);
        if (!vw.ok) failures.push(label + ': ' + w + ' 只读打开失败 ' + JSON.stringify(vw));
      }
      await o.page.setViewportSize({ width: 390, height: 900 });
    }
    results[results.length - 1] = v;
    console.log(label + ' ' + (v.ok && !secretHit ? 'ok' : 'FAIL') + ' title=' + v.title + ' len=' + link.length);
    await o.ctx.close();
  }

  await record('bank', 'bank', () => open(null, '#/gaodai/bank'), '[data-act="share"][data-share-kind="bank"]');

  await record('template', 'template', async () => {
    const o = await open(null, '#/gaodai/templates');
    await o.page.locator('.tpl-card summary').first().click();
    await o.page.waitForTimeout(250);
    return o;
  }, '[data-act="share"][data-share-kind="template"]');

  await record('entry', 'entry', async () => {
    const o = await open(null, '#/gaodai/bank');
    await o.page.locator('[data-act="add-from-bank"]').first().click();
    await o.page.waitForTimeout(600);
    await o.page.locator('[data-act="save-entry"]').first().click();
    await o.page.waitForTimeout(900);
    await o.page.goto(BASE + '#/gaodai/entries', { waitUntil: 'domcontentloaded' });
    await o.page.waitForTimeout(1200);
    return o;
  }, '[data-act="copy-link"]');

  await record('paper', 'paper', async () => {
    const o = await open(null, '#/final');
    await o.page.locator('[data-act="final-section"][data-section="paper"]').first().click();
    await o.page.waitForTimeout(400);
    if (await o.page.locator('[data-act="final-generate-paper"]').count()) {
      await o.page.locator('[data-act="final-generate-paper"]').first().click();
      await o.page.waitForTimeout(1500);
    }
    return o;
  }, '[data-act="share"][data-share-kind="paper"]');

  await record('kb', 'kb', async () => {
    const o = await open(null, '#/notes/kb');
    await o.page.locator('[data-act="kb-new"]').first().click();
    await o.page.waitForTimeout(600);
    if (await o.page.locator('#kbBody').count()) {
      await o.page.locator('#kbBody').fill('分享测试：设 $f(x)=x^2$，求 $f\'(2)$。\n\n解：$f\'(x)=2x$，故 $f\'(2)=4$。');
      await o.page.waitForTimeout(600);
    }
    return o;
  }, '[data-act="share"][data-share-kind="kb"]');

  await record('notebook', 'notebook', async () => {
    const o = await open(null, '#/notes');
    await o.page.locator('[data-act="note-new-page"]').first().click();
    await o.page.waitForTimeout(1400);
    return o;
  }, '[data-act="share"][data-share-kind="notebook"]');

  const now = new Date().toISOString();
  const q = { id: 'q1', type: 'choice', title: '测试选择题', question: "设 $f(x)=x^2$，则 $f'(2)=$（ ）。", options: [{ key: 'A', text: '2' }, { key: 'B', text: '4' }, { key: 'C', text: '8' }, { key: 'D', text: '16' }], correct: 'B', answer: 'B．$4$', standardSolution: "解：$f'(x)=2x$，故 $f'(2)=4$。", detailedAnalysis: '求导后代入。', points: ['先求导'], pitfalls: ['忘记乘 2'], score: 10, difficulty: 2, chapter: '第一章' };
  const rec = { historyId: 'mock-test-1', id: 'mock-test-1', title: '分享测试模拟考', status: 'submitted', createdAt: now, startedAt: now, duration: 120, subject: 'gaodai', questions: [q], answers: { q1: { choice: 'B', text: '', draw: '', mode: 'text' } }, result: { total: 10, questions: [{ id: 'q1', type: 'choice', title: q.title, question: q.question, options: q.options, correct: true, score: 10, max: 10, userChoice: 'B', standardSolution: q.standardSolution, detailedAnalysis: q.detailedAnalysis, answer: q.answer, points: q.points, pitfalls: q.pitfalls, difficulty: 2 }] } };
  const seed = { version: 3, rev: 9100, updatedAt: now, activeSubject: 'gaodai', activeView: 'overview', entries: { gaodai: [], shufen: [], jieji: [], xijing: [] }, notes: [], prefs: { theme: 'auto' }, clearEpoch: 0, userTemplates: [], userBank: [], notifications: [], knowledgeNotes: [], noteBooks: [], notifVersion: 0, kbSeeded: false, finalExam: { items: [], papers: [], examHistory: [rec], done: {}, date: futureExamDate(), duration: 120, subject: 'gaodai', mock: null, chapterSel: {}, sectionSel: {} } };
  await record('exam', 'exam', () => open(seed, '#/final/exam'), '[data-act="share"][data-share-kind="exam"]');

  await browser.close();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ ok: failures.length === 0, results, failures }, null, 2), 'utf8');
  if (failures.length) {
    console.error('SHARE QA FAILED');
    failures.forEach((f) => console.error(' - ' + f));
    process.exit(1);
  }
  console.log('SHARE QA PASS ' + results.length + ' kinds');
})().catch((e) => { console.error(e); process.exit(1); });

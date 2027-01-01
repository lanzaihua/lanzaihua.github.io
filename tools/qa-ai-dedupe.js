'use strict';
const { futureExamDate } = require('./qa-calendar-fixtures');
const { launchChromium } = require('./browser');
const BASE = process.env.PAGE_URL || 'http://127.0.0.1:4202';
const width = Number(process.env.WIDTH || 390);
const QUESTION = '设 y=x^2e^x，求 y 的 n 阶导数 y^(n)，并说明 1/[x(1-x)] 的 n 阶导数。';
const seed = {
  version: 1, rev: 1, updatedAt: new Date().toISOString(), activeSubject: 'shufen', activeView: 'overview',
  entries: { gaodai: [], shufen: [{
    id: 'shufen-S-999', code: 'S-999', subject: 'shufen', date: '2026-11-20T10:00:00.000Z',
    summary: '高阶导数与莱布尼茨公式', points: ['莱布尼茨公式'], chapter: '第五章 导数和微分',
    templateId: '', stars: 2, status: 'unmastered', variants: [],
    blocks: [{ key: 'original', title: '题目', md: QUESTION }],
    review: { d1: false, d3: false, d7: false, d15: false, d30: false },
    source: '智能录入 · /mathematical-analysis', updatedAt: '2026-11-20T10:00:00.000Z'
  }], jieji: [], xijing: [] },
  notes: { gaodai: [], shufen: [], jieji: [], xijing: [] },
  notifications: [], userTemplates: { gaodai: [], shufen: [], jieji: [], xijing: [] }, userBank: { gaodai: [], shufen: [], jieji: [], xijing: [] },
  finalExam: { date: futureExamDate(), duration: 120, subject: 'shufen', chapterSel: { shufen: [] }, sectionSel: {}, items: [], papers: [], done: {} },
  prefs: { theme: 'auto', autoAi: false, userName: '', lang: 'zh-CN', apiNoticeDismissed: true, finalSection: 'plan', lastRoute: '' },
  clearEpoch: '2026-10-24-empty-v1'
};
const result = {
  question: QUESTION,
  standardSolution: '由莱布尼茨公式：取 u=e^x，v=x^2，只有 k=0,1,2 非零，得 y^(n)=e^x[x^2+2nx+n(n-1)]。又 1/[x(1-x)]=1/x+1/(1-x)，故 n 阶导数为 (-1)^n n!/x^(n+1)+n!/(1-x)^(n+1)。',
  detailedAnalysis: '关键是识别乘积的高阶导数，并用 v^(k)=0 (k>=3) 截断求和；分式先拆项，再逐项求导。',
  answer: 'y^(n)=e^x[x^2+2nx+n(n-1)]；分式的 n 阶导数为 (-1)^n n!/x^(n+1)+n!/(1-x)^(n+1)。',
  variants: [{ q: '求 y=xe^x 的 n 阶导数。', a: 'y^(n)=e^x(x+n)。' }],
  templateTitle: '乘积的高阶导数：莱布尼茨截断',
  templateNotes: { features: '一个因子是低次多项式', method: '莱布尼茨公式加截断', skeleton: '选 u=e^x，v 为多项式；算 v^(k)；只留非零项', pitfalls: '不要漏掉 k=0 项；分式先拆项' },
  points: ['莱布尼茨公式', '有理分式拆项'], pitfalls: ['把 f^(n) 写成 f^n', '分式未先拆项'],
  verification: '取 n=2 时 y^(2)=e^x(x^2+4x+2)，与直接求导一致。', summary: '高阶导数与莱布尼茨公式',
  chapter: '第五章 导数和微分', confidence: 0.95
};
(async () => {
  const browser = await launchChromium();
  const context = await browser.newContext({ viewport: { width, height: 1000 } });
  await context.route('**/api/state', r => r.abort());
  await context.addInitScript(({ s, a }) => {
    localStorage.setItem('sanke-cuotiben-v1', JSON.stringify(s));
    localStorage.setItem('sanke-ai-config-v1', JSON.stringify(a));
  }, { s: seed, a: { protocol: 'deepseek', baseUrl: BASE + '/v1', model: 'deepseek-flash', apiKey: 'test-key', savedAt: new Date().toISOString() } });
  await context.route('**/api/solve', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ result, skill: { id: 'mathematical-analysis', name: '数学分析' }, model: 'mock' })
  }));
  await context.route('**/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(result) }, finish_reason: 'stop' }], usage: { prompt_tokens: 20, completion_tokens: 40 } })
  }));
  const page = await context.newPage();
  const failures = [];
  page.on('pageerror', e => failures.push('pageerror: ' + e.message));
  await page.goto(BASE + '/#/shufen/overview', { waitUntil: 'domcontentloaded' });
  const dlg = page.locator('#apiWelcomeDialog [data-act="dismiss-api-welcome"]');
  if (await dlg.count()) await dlg.first().click().catch(() => {});
  await page.waitForTimeout(500);
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('sanke-cuotiben-v1')).entries.shufen.length);
  const open = page.locator('[data-act="ai-open"]:visible').first();
  if (!(await open.count())) { console.log(JSON.stringify({ ok: false, failures: ['ai-open missing'] })); await browser.close(); process.exit(1); }
  await open.click();
  await page.waitForSelector('#aiText', { timeout: 10000 });
  await page.fill('#aiText', QUESTION);
  await page.click('[data-act="ai-submit"]');
  await page.waitForFunction(() => {
    const t = document.querySelector('.toast-wrap, .toast');
    return document.querySelector('.toast') && /错题本|重复/.test(document.querySelector('.toast').innerText || '');
  }, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
  const out = await page.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('sanke-cuotiben-v1'));
    return {
      count: st.entries.shufen.length,
      toasts: [...document.querySelectorAll('.toast')].map(x => x.innerText),
      body: (document.querySelector('#aiBody') || {}).innerText || ''
    };
  });
  if (out.count !== before) failures.push('entry count changed ' + before + ' -> ' + out.count);
  if (!out.toasts.some(t => t.includes('错题本') && t.includes('没有重复添加'))) failures.push('missing entry dedupe toast: ' + JSON.stringify(out.toasts));
  if (!out.body.includes('错题本已有') && !out.body.includes('已跳过重复')) failures.push('result panel does not say duplicate skipped');
  await page.screenshot({ path: 'debug/qa-ai-dedupe-' + width + '.png', fullPage: false });
  console.log(JSON.stringify({ ok: failures.length === 0, width, before, out, failures }, null, 2));
  await context.close();
  await browser.close();
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

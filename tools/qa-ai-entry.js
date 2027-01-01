'use strict';
const { futureExamDate } = require('./qa-calendar-fixtures');
const { launchChromium } = require('./browser');
const BASE = process.env.PAGE_URL || 'http://127.0.0.1:4173';
const WIDTHS = [390, 768, 1440];
const ACTIVE_WIDTHS = process.env.ONLY_WIDTH ? WIDTHS.filter(w => String(w) === String(process.env.ONLY_WIDTH)) : WIDTHS;
if (!process.env.ONLY_WIDTH) {
  const { spawnSync } = require('child_process');
  const results = [];
  for (const w of WIDTHS) {
    const r = spawnSync(process.execPath, [__filename], { env: Object.assign({}, process.env, { ONLY_WIDTH: String(w), PAGE_URL: BASE }), encoding: 'utf8', timeout: 150000, maxBuffer: 1048576 });
    if (r.stdout) process.stdout.write(r.stdout);
    if (r.stderr) process.stderr.write(r.stderr);
    if (r.status !== 0) process.exit(r.status || 1);
    try { results.push(JSON.parse(String(r.stdout || '').trim())); } catch (e) { console.error('qa-ai-entry child output is not JSON'); process.exit(1); }
  }
  const failures = results.flatMap(r => r.failures || []);
  console.log(JSON.stringify({ ok: failures.length === 0, widths: WIDTHS, failures }, null, 2));
  process.exit(failures.length ? 1 : 0);
}
const seed = {
  version: 1, rev: 1, updatedAt: new Date().toISOString(), activeSubject: 'shufen', activeView: 'overview',
  entries: { gaodai: [], shufen: [], jieji: [], xijing: [] },
  notes: { gaodai: [], shufen: [], jieji: [], xijing: [] },
  notifications: [], userTemplates: { gaodai: [], shufen: [], jieji: [], xijing: [] }, userBank: { gaodai: [], shufen: [], jieji: [], xijing: [] },
  finalExam: { date: futureExamDate(), duration: 120, subject: 'shufen', chapterSel: { shufen: [] }, sectionSel: {}, items: [], papers: [], done: {} },
  prefs: { theme: 'auto', autoAi: false, userName: '', lang: 'zh-CN', apiNoticeDismissed: true, finalSection: 'plan', lastRoute: '' },
  clearEpoch: '2026-10-24-empty-v1'
};
const result = {
  question: '设 $y=x^2e^x$，求 $y^{(n)}$；并说明 $1/[x(1-x)]$ 的 $n$ 阶导数。',
  standardSolution: '由莱布尼茨公式 $(uv)^{(n)}=\\sum_{k=0}^{n}C(n,k)u^{(n-k)}v^{(k)}$。取 $u=e^x$，$v=x^2$，只有 $k=0,1,2$ 非零，故 $y^{(n)}=e^x[x^2+2nx+n(n-1)]$。又 $1/[x(1-x)]=1/x+1/(1-x)$，故其 $n$ 阶导数为 $(-1)^n n!/x^{n+1}+n!/(1-x)^{n+1}$。',
  detailedAnalysis: '关键是识别乘积的高阶导数，并用 $v^{(k)}=0(k\\ge3)$ 截断求和；分式先拆项，再逐项用 $(1/x)^{(n)}=(-1)^n n!/x^{n+1}$。',
  answer: '$y^{(n)}=e^x[x^2+2nx+n(n-1)]$；分式的 $n$ 阶导数为 $(-1)^n n!/x^{n+1}+n!/(1-x)^{n+1}$。',
  variants: [{ q: '求 $y=xe^x$ 的 $n$ 阶导数。', a: '$y^{(n)}=e^x(x+n)$。' }],
  templateTitle: '乘积的高阶导数：莱布尼茨截断',
  templateNotes: { features: '一个因子是低次多项式', method: '莱布尼茨公式 + 截断', skeleton: '选 $u=e^x$，$v$ 为多项式；算 $v^{(k)}$；只留非零项', pitfalls: '不要漏掉 $k=0$ 项；分式先拆项' },
  points: ['$f^{(n)}$ 记号', '莱布尼茨公式', '有理分式拆项'],
  pitfalls: ['把 $f^{(n)}$ 写成 $f^n$', '分式未先拆项'],
  verification: '取 $n=2$ 时 $y^{(2)}=e^x(x^2+4x+2)$，与直接求导一致。',
  summary: '高阶导数与莱布尼茨公式',
  chapter: '第五章 导数和微分',
  confidence: 0.95
};
function aiBody() {
  if (process.env.DUMP_MOCK) console.error('MOCK', result.standardSolution);
  return JSON.stringify({ choices: [{ message: { content: JSON.stringify(result) }, finish_reason: 'stop' }], usage: { prompt_tokens: 20, completion_tokens: 40 } });
}
async function settle(page) {
  await page.waitForTimeout(900);
  const dlg = page.locator('#apiWelcomeDialog [data-act="dismiss-api-welcome"]');
  if (await dlg.count()) await dlg.first().click().catch(() => {});
  await page.waitForTimeout(150);
}
async function metrics(page) {
  return page.evaluate(() => {
    const main = document.querySelector('.main') || document.body;
    const text = main.innerText || '';
    const bad = main.querySelectorAll('.math-raw,.temml-error,merror').length;
    const dollars = (text.match(/\$/g) || []).length;
    const spans = /<\s*span|&lt;span/.test(text);
    const math = main.querySelectorAll('math').length;
    return { text, bad, dollars, spans, math, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      bodyOverflow: main.scrollWidth - main.clientWidth, saved: /已自动入库|错题/.test(text) };
  });
}
(async () => {
  const failures = [];
  for (const width of ACTIVE_WIDTHS) {
    const browser = await launchChromium();
    const context = await browser.newContext({ viewport: { width, height: 1000 } });
    await context.route('**/api/state', r => r.abort());
    await context.addInitScript(({ s, a }) => {
      localStorage.setItem('sanke-cuotiben-v1', JSON.stringify(s));
      localStorage.setItem('sanke-ai-config-v1', JSON.stringify(a));
    }, { s: seed, a: { protocol: 'deepseek', baseUrl: BASE + '/v1', model: 'deepseek-flash', apiKey: 'test-key', savedAt: new Date().toISOString() } });
    await context.route('**/v1/chat/completions', r => r.fulfill({ status: 200, contentType: 'application/json', body: aiBody() }));
    const page = await context.newPage();
    try {
      await page.goto(BASE + '/#/shufen/overview', { waitUntil: 'domcontentloaded' });
      await settle(page);
      const open = page.locator('[data-act="ai-open"]:visible').first();
      if (!(await open.count())) { failures.push(width + ' ai-open missing'); continue; }
      await open.click();
      await page.waitForSelector('#aiText', { timeout: 10000 });
      await page.fill('#aiText', '设 y=x^2e^x，求 y^(n)');
      await page.click('[data-act="ai-submit"]');
      await page.waitForTimeout(2600);
      const m = await metrics(page);
      if (m.bad || m.dollars || m.spans) failures.push(width + ' ai entry raw=' + m.bad + ' dollar=' + m.dollars + ' span=' + m.spans);
      if (m.text.includes('(^') || m.text.includes('C(n,k)')) failures.push(width + ' ai entry pseudo notation remains');
      if (m.math < 5) failures.push(width + ' ai entry math=' + m.math);
      if (m.overflow > 1 || m.bodyOverflow > 1) failures.push(width + ' ai entry overflow=' + m.overflow + '/' + m.bodyOverflow);
      if (!m.saved) failures.push(width + ' ai entry not saved');
      await page.screenshot({ path: 'debug/qa-ai-entry-' + width + '.png', fullPage: false });
    } finally { await context.close(); await browser.close(); }
  }
  const out = { ok: failures.length === 0, widths: ACTIVE_WIDTHS, failures };
  console.log(JSON.stringify(out, null, 2));
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

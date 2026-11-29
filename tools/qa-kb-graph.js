const fs = require('fs');
const { launchChromium } = require('./browser');

const BASE = process.env.PAGE_URL || 'http://127.0.0.1:4199/';
const NOTES = [
  { id:'n1', title:'特征值与特征向量', body:'高等代数 第七章 线性变换。特征值与特征向量的定义；相似矩阵有相同的特征多项式。 #高等代数 #复习', updatedAt:'2026-11-28T05:00:00.000Z' },
  { id:'n2', title:'相似矩阵', body:'高等代数 第七章 线性变换。相似 B=X^{-1}AX；特征值与特征向量相同，特征多项式相同。 #高等代数', updatedAt:'2026-11-28T05:01:00.000Z' },
  { id:'n3', title:'矩阵的秩', body:'高等代数 第三章 线性方程组。秩是最高阶非零子式的阶数；行秩等于列秩。 #高等代数', updatedAt:'2026-11-28T05:02:00.000Z' },
  { id:'n4', title:'行列式', body:'高等代数 第二章 行列式。n 级行列式与代数余子式；按行列展开。 #高等代数', updatedAt:'2026-11-28T05:03:00.000Z' },
  { id:'n5', title:'行列式的性质', body:'高等代数 第二章 行列式。交换两行变号，倍加不变；上三角行列式等于对角元之积。 #高等代数', updatedAt:'2026-11-28T05:04:00.000Z' },
  { id:'n6', title:'数列极限', body:'数学分析 第二章 数列极限。ε-N 定义；单调有界定理与柯西收敛准则。 #数学分析 #复习', updatedAt:'2026-11-28T05:05:00.000Z' },
  { id:'n7', title:'函数极限', body:'数学分析 第三章 函数极限。ε-δ 定义；归结原则把函数极限化到数列极限。 #数学分析', updatedAt:'2026-11-28T05:06:00.000Z' },
  { id:'n8', title:'连续与一致连续', body:'数学分析 第四章 函数的连续性。闭区间上连续函数有最值、介值与一致连续。 #数学分析', updatedAt:'2026-11-28T05:07:00.000Z' },
  { id:'n9', title:'需求价格弹性', body:'西方经济学 第一章 需求、供给和均衡价格。需求价格弹性与总收益；弹性小的一方承担更多税负。 #西方经济学 #复习', updatedAt:'2026-11-28T05:08:00.000Z' },
  { id:'n10', title:'消费者均衡', body:'西方经济学 第二章 消费者选择。无差异曲线与预算线相切，MRS 等于价格比。 #西方经济学', updatedAt:'2026-11-28T05:09:00.000Z' },
  { id:'n11', title:'IS-LM 模型', body:'西方经济学 第十一章 国民收入的决定：IS-LM 模型。IS 向右下，LM 向右上；交点决定利率与收入。 #西方经济学', updatedAt:'2026-11-28T05:10:00.000Z' },
  { id:'n12', title:'索洛模型', body:'西方经济学 第十六章 经济增长。稳态 sf(k)=(n+δ)k；储蓄率只有水平效应。 #西方经济学', updatedAt:'2026-11-28T05:11:00.000Z' },
  { id:'n13', title:'今天的晚饭', body:'番茄炒蛋，先热锅再放油。和课程无关。', updatedAt:'2026-11-28T05:12:00.000Z' }
];
function seed(list) {
  localStorage.setItem('sanke-cuotiben-v1', JSON.stringify({
    entries: { gaodai: [], shufen: [], jieji: [], xijing: [] },
    noteBooks: [], knowledgeNotes: list, kbSeeded: true,
    prefs: { theme:'auto', apiNoticeDismissed:true, figureTutorialSeen:true }
  }));
}
function text(el) { return (el && el.innerText || '').replace(/\s+/g, ' ').trim(); }

(async () => {
  const browser = await launchChromium();
  const report = { url: BASE, widths: {}, failures: [] };
  for (const w of [390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 1000 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.route('**/api/state', r => r.abort());
    await page.addInitScript(seed, NOTES);
    const fail = msg => report.failures.push(w + ': ' + msg);
    try {
      await page.goto(BASE + '#/notes/kb', { waitUntil: 'domcontentloaded' });
      const graphBtn = page.locator('[data-act="kb-graph"]:visible').first();
      await graphBtn.waitFor({ state: 'visible', timeout: 15000 });
      await graphBtn.click();
      await page.waitForSelector('#kbGraphCanvas', { state: 'visible', timeout: 10000 });
      await page.waitForTimeout(900);

      const data = await page.evaluate(() => {
        const main = document.querySelector('.kb-graph-main');
        const canvas = document.querySelector('#kbGraphCanvas');
        const detail = document.querySelector('#kbGraphDetail');
        return {
          stats: (document.querySelector('.kb-graph-stats') || {}).innerText || '',
          detail: (detail || {}).innerText || '',
          canvasW: canvas ? canvas.getBoundingClientRect().width : 0,
          canvasH: canvas ? canvas.getBoundingClientRect().height : 0,
          mainW: main ? main.getBoundingClientRect().width : 0,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          buttons: Array.from(document.querySelectorAll('.kb-graph-main button[data-act]')).map(b => b.getAttribute('data-act')),
          legend: Array.from(document.querySelectorAll('.kb-graph-legend-item')).length,
          rels: document.querySelectorAll('.kb-graph-rel-list li').length
        };
      });
      if (!data.stats.includes('13 条笔记')) fail('stats missing 13 notes: ' + data.stats);
      if (!data.stats.match(/\d+ 条关系/)) fail('stats missing relations');
      if (!data.stats.includes('知识点命中')) fail('stats missing point hits');
      if (data.legend !== 5) fail('legend items ' + data.legend);
      if (data.rels < 1) fail('no relation rows');
      if (data.overflow > 1) fail('horizontal overflow ' + data.overflow);
      if (data.canvasW < 260 || data.canvasW > data.mainW + 1) fail('canvas width ' + data.canvasW + '/' + data.mainW);
      if (data.canvasH < 360) fail('canvas height ' + data.canvasH);
      if (!data.buttons.includes('kb-mode')) fail('missing back button');
      if (data.detail.includes('\\det') || data.detail.includes('\\mathscr')) fail('raw LaTeX in detail');
      if (!data.detail.includes('关系依据')) fail('detail has no evidence heading');

      const subjectLegend = await page.evaluate(() => {
        const box = document.querySelector('.kb-graph-subjects');
        const items = Array.from(document.querySelectorAll('.kb-graph-subject'));
        const style = box ? getComputedStyle(box) : null;
        return {
          count: items.length,
          display: style ? style.display : '',
          gap: style ? style.columnGap : '',
          widths: items.map(x => Math.round(x.getBoundingClientRect().width))
        };
      });
      if (subjectLegend.count < 2) fail('subject legend missing');
      if (subjectLegend.display !== 'flex') fail('subject legend is not a flex row');
      if (subjectLegend.gap === '0px' || subjectLegend.gap === 'normal') fail('subject legend has no gap');
      if (subjectLegend.widths.some(w => w < 20)) fail('subject legend item squeezed: ' + subjectLegend.widths.join(','));

      const longSummary = await page.evaluate(() => {
        const host = document.querySelector('#kbGraphDetail') || document.querySelector('.kb-graph-main');
        const list = document.createElement('ul');
        list.className = 'kb-graph-rel-list';
        const item = document.createElement('li');
        item.className = 'kb-graph-more';
        item.textContent = '另有 12 条关系，图中按权重显示。';
        list.appendChild(item);
        host.appendChild(list);
        const rect = item.getBoundingClientRect();
        const out = { width: rect.width, height: rect.height };
        list.remove();
        return out;
      });
      if (longSummary.width < 160) fail('long relation summary squeezed to ' + longSummary.width + 'px');
      if (longSummary.height > 80) fail('long relation summary stacked to ' + longSummary.height + 'px');


      await page.locator('.kb-graph-main').screenshot({ path: 'debug/qa-kb-graph-' + w + '.png' }).catch(async () => {
        await page.screenshot({ path: 'debug/qa-kb-graph-' + w + '.png', fullPage: true });
      });

      const firstRel = page.locator('.kb-rel-title').first();
      await firstRel.waitFor({ state: 'visible', timeout: 5000 });
      const targetTitle = (await firstRel.innerText()).replace(/\s+/g, ' ').trim();
      await firstRel.click();
      await page.waitForTimeout(400);
      const titleVal = await page.locator('#kbTitle:visible').inputValue().catch(() => '');
      if (!titleVal || titleVal.replace(/\s+/g, '') !== targetTitle.replace(/\s+/g, '')) fail('relation click opened "' + titleVal + '" expected "' + targetTitle + '"');
      const graphAgain = page.locator('[data-act="kb-graph"]:visible').first();
      await graphAgain.waitFor({ state: 'visible', timeout: 5000 });
      await graphAgain.click();
      await page.waitForSelector('#kbGraphCanvas', { timeout: 8000 });
      await page.waitForTimeout(300);

      await page.locator('#kbGraphCanvas').hover({ position: { x: 40, y: 40 } });
      await page.mouse.wheel(0, -120);
      await page.waitForTimeout(150);
      await page.locator('#kbGraphReset').click();
      await page.waitForTimeout(250);

      await page.locator('#kbGraphCanvas').focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400);
      if (!(await page.locator('#kbTitle:visible').count())) fail('Enter did not open selected note');
      if (errors.length) fail('page errors: ' + errors.join(' | '));
      report.widths[w] = data;
    } catch (e) {
      fail(String(e && e.stack || e));
    }
    await context.close();
  }
  fs.writeFileSync('debug/qa-kb-graph.json', JSON.stringify(report, null, 2));
  console.log('qa-kb-graph ' + (report.failures.length ? 'FAIL' : 'PASS') + ' ' + Object.keys(report.widths).join('/'));
  if (report.failures.length) console.log(report.failures.join('\n'));
  await browser.close();
  process.exit(report.failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

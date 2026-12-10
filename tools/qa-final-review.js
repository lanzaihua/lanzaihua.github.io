#!/usr/bin/env node
'use strict';

/**
 * 期末复习门禁：计划 / 出卷 / 模拟考三入口分离、逐日知识点出处、例题解析、三端无溢出。
 * 用法：node tools/qa-final-review.js [baseUrl]
 */

const fs = require('fs');
const path = require('path');
const { launchChromium } = require('./browser');

const BASE = process.argv[2] || process.env.PAGE_URL || process.env.BASE_URL || 'http://127.0.0.1:4173';
const WIDTHS = [390, 768, 1440];
const SUBJECTS = [['gaodai', 10], ['shufen', 23], ['jieji', 6], ['xijing', 16]];
function dateKey(d) {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
const today = new Date();
const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 12);
const examDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 21);
const seed = {
  version: 1,
  rev: 1,
  updatedAt: new Date().toISOString(),
  activeSubject: 'gaodai',
  activeView: 'overview',
  entries: { gaodai: [{
    id: 'gaodai-r1', code: 'R-001', subject: 'gaodai', date: '2026-11-01 09:00 星期日', weekday: '',
    stars: 3, chapter: '第一章 多项式', chapterCode: '', section: '§1.1', points: [], templateId: 'T-01',
    templateTitle: '多项式带余除法', source: '', errorTypes: [], errorNote: '', summary: '复习队列验收题',
    status: 'unmastered', aiStatus: 'none', aiAttempts: 0, aiDueAt: 0, aiDeadline: 0, aiError: '', aiSkill: '',
    aiGeneratedAt: '', aiModel: '', review: {}, blocks: [
      { key: 'original', title: '题目', md: '设 $f(x)=x^3-1$，用带余除法求 $f(x)$ 除以 $x-2$ 的余式。' },
      { key: 'standard', title: '考试标准解答', md: '由余数定理，余式为 $f(2)=2^3-1=7$。' },
      { key: 'analysis', title: '详细解析', md: '把 $x=2$ 代入即可，不需要真的做长除法。' }
    ], variants: [], createdAt: '2026-11-01T09:00:00+08:00', updatedAt: '2026-11-01T09:00:00+08:00'
  }], shufen: [], jieji: [], xijing: [] },
  notes: { gaodai: [], shufen: [], jieji: [], xijing: [] },
  notifications: [],
  userTemplates: { gaodai: [], shufen: [], jieji: [], xijing: [] },
  userBank: { gaodai: [], shufen: [], jieji: [], xijing: [] },
  finalExam: {
    date: dateKey(examDate),
    duration: 120,
    subject: 'gaodai',
    chapterSel: { gaodai: [] },
    sectionSel: {},
    items: [],
    papers: [],
    done: {}
  },
  prefs: { theme: 'auto', autoAi: false, userName: '', lang: 'zh-CN', apiNoticeDismissed: true },
  clearEpoch: '2026-10-24-empty-v1'
};

seed.entries.gaodai.push({
  ...seed.entries.gaodai[0], id: 'gaodai-preview', code: 'R-FUTURE',
  date: dateKey(tomorrow) + ' 12:00', createdAt: tomorrow.toISOString()
});

async function openPlanReference(page) {
  const settings = page.locator('#final-plan-block');
  if (!(await settings.evaluate(d => d.open))) await settings.locator('> summary').click();
  const modules = settings.locator('.final-plan-modules');
  if (!(await modules.evaluate(d => d.open))) await modules.locator('> summary').click();
  const chapter = modules.locator('.final-plan-module').first();
  if (!(await chapter.evaluate(d => d.open))) await chapter.locator('> summary').click();
  await chapter.locator('.fpm-point').first().waitFor();
}

function push(failures, width, message) { failures.push(width + 'px / ' + message); }

async function planSnapshot(page) {
  return page.evaluate(() => {
    const visible = (sel) => [...document.querySelectorAll(sel)].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const app = document.querySelector('.app') || document.body;
    const root = document.querySelector('.final-plan-modules');
    const points = visible('.fpm-point');
    const aiBtn = document.querySelector('.final-plan-intro [data-act="final-ai-plan"]');
    const aiRect = aiBtn ? aiBtn.getBoundingClientRect() : null;
    const aiRange = aiBtn ? document.createRange() : null;
    if (aiRange) aiRange.selectNodeContents(aiBtn);
    const aiTextRect = aiRange ? aiRange.getBoundingClientRect() : null;
    return {
      tabs: visible('.final-section-tab').length,
      aiButton: !!aiBtn,
      aiText: aiBtn ? aiBtn.textContent.trim() : '',
      aiDisabled: aiBtn ? aiBtn.disabled : null,
      aiHeight: aiRect ? Math.round(aiRect.height) : 0,
      aiTextClipped: !!(aiRect && aiTextRect && (aiTextRect.right > aiRect.right + 1 || aiTextRect.left < aiRect.left - 1)),
      aiInsideIntro: !!(aiBtn && aiBtn.closest('.final-plan-intro')),
      planPanel: !!document.querySelector('.final-plan-panel'),
      picker: visible('.final-picker').length,
      modules: visible('.final-plan-module').length,
      points: points.length,
      pointTotal: (() => { const h = document.querySelector('.final-plan-modules-head span'); const m = h ? String(h.textContent).match(/(\d+) 个知识点/) : null; return m ? Number(m[1]) : points.length; })(),
      memory: visible('.fpm-memory li').length,
      memoryRows: points.map((p) => p.querySelectorAll('.fpm-memory-tip .fpm-memory-row').length),
      examTexts: points.map((p) => { const rows = p.querySelectorAll('.fpm-memory-tip .fpm-memory-row'); return rows.length ? rows[rows.length - 1].textContent.trim() : ''; }),
      templates: visible('.fpm-tpl').length,
      days: visible('.final-day').length,
      dayDetails: visible('.fd-more').length,
      sources: points.map((p) => (p.querySelector('.fpm-source') || {}).textContent || ''),
      text: root ? root.textContent : '',
      rawDollar: /\$/.test(root ? root.textContent : ''),
      rawMath: document.querySelectorAll('.math-raw,.temml-error,.merror').length,
      overflow: app.scrollWidth - app.clientWidth
    };
  });
}

async function dailySnapshot(page) {
  return page.evaluate(() => {
    const body = document.querySelector('.fd-more-body');
    if (!body) return null;
    const card = body.querySelector('.fd-point-card');
    const app = document.querySelector('.app') || document.body;
    return {
      text: body.innerText,
      pointCards: body.querySelectorAll('.fd-point-card').length,
      memory: body.querySelectorAll('.fd-memory').length,
      memoryRows: body.querySelectorAll('.fd-memory-tip .fpm-memory-row').length,
      examples: body.querySelectorAll('.fpe-item').length,
      source: card ? (card.querySelector('small') || {}).textContent || '' : '',
      raw: body.querySelectorAll('.math-raw,.temml-error,.merror').length,
      dollars: (body.innerText.match(/\$/g) || []).length,
      scrollW: body.scrollWidth,
      clientW: body.clientWidth,
      pageOverflow: app.scrollWidth - app.clientWidth
    };
  });
}

(async () => {
  const browser = await launchChromium();
  const failures = [];
  const details = [];
  try {
    for (const width of WIDTHS) {
      const page = await browser.newPage({
        viewport: { width, height: 1000 },
        deviceScaleFactor: 1,
        isMobile: width < 700,
        hasTouch: width < 700
      });
      await page.route('**/api/state', (route) => route.abort());
      await page.addInitScript((state) => {
        try { localStorage.setItem('sanke-cuotiben-v1', JSON.stringify(state)); } catch (e) { /* ignore */ }
      }, seed);
      await page.goto(BASE + '/#/final', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForSelector('.final-section-tab', { timeout: 20000 });
      await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); window.scrollTo(0, 0); });
      await page.waitForTimeout(600);

      if (await page.locator('.final-day').count() !== 1) push(failures, width, 'initial calendar renders multiple days');
      if (await page.locator('.final-review-card').count()) push(failures, width, 'queue is not lazy');
      if (await page.locator('#final-plan-block').evaluate(d => d.open)) push(failures, width, 'plan settings open by default');
      await page.getByRole('button', { name: '后一天' }).click();
      if (await page.locator('.final-calendar-day').getAttribute('data-review-date') !== dateKey(tomorrow)) push(failures, width, 'wrong tomorrow date');
      if (await page.locator('.final-day').count() !== 1) push(failures, width, 'tomorrow has extra days');
      await page.locator('.final-queue-list > summary').click();
      await page.locator('.final-review-card').waitFor();
      if (await page.locator('.final-review-card').count() !== 1 || await page.locator('.final-review-card').getAttribute('id') !== 'final-review-gaodai-preview') push(failures, width, 'tomorrow includes unrelated questions');
      if (await page.locator('[data-act="final-review-check"]').count()) push(failures, width, 'future check-in exposed');
      await page.getByRole('button', { name: '回到今天' }).click();
      await openPlanReference(page);

      const initial = await planSnapshot(page);
      if (initial.tabs !== 3) push(failures, width, 'expected 3 section tabs, got ' + initial.tabs);
      if (!initial.aiButton) push(failures, width, 'AI plan button missing');
      if (initial.aiButton && !initial.aiInsideIntro) push(failures, width, 'AI plan button outside plan intro');
      if (initial.aiButton && initial.aiHeight < 30) push(failures, width, 'AI plan button too short ' + initial.aiHeight);
      if (initial.aiTextClipped) push(failures, width, 'AI plan button text clipped');
      if (!initial.planPanel) push(failures, width, 'plan panel missing');
      if (initial.picker) push(failures, width, 'paper picker should not be mixed into plan tab');
      if (initial.modules < 1) push(failures, width, 'no plan modules');
      if (initial.points < 1) push(failures, width, 'plan points missing');
      if (initial.days < 1) push(failures, width, 'no daily plan rows');
      if (initial.dayDetails < 1) push(failures, width, 'no expandable daily details');
      if (initial.sources.length !== initial.points) push(failures, width, 'points without source');
      if (initial.sources.some((s) => s.indexOf('§') < 0)) push(failures, width, 'knowledge source missing section mark');
      if (initial.rawDollar) push(failures, width, 'raw $ in plan');
      if (initial.rawMath) push(failures, width, 'unrendered math in plan');
      if (initial.overflow > 1) push(failures, width, 'page overflow ' + initial.overflow);
      details.push({ width, stage: 'initial', ...initial, sources: initial.sources.slice(0, 3) });

      await page.locator('.final-queue-list > summary').click();
      await page.locator('.final-review-card').waitFor();
      const reviewBefore = await page.evaluate(() => {
        const panel = document.querySelector('.final-review-panel');
        const app = document.querySelector('.app') || document.body;
        return {
          cards: document.querySelectorAll('.final-review-card').length,
          text: panel ? panel.innerText : '',
          tabOn: !!document.querySelector('.final-section-tab[data-section="plan"].is-on'),
          panelCount: document.querySelectorAll('.final-review-panel').length,
          overflow: app.scrollWidth - app.clientWidth,
          setup: document.querySelectorAll('.final-setup').length
        };
      });
      if (!reviewBefore.tabOn) push(failures, width, 'merged review tab not active');
      if (reviewBefore.panelCount !== 1) push(failures, width, 'review panel count ' + reviewBefore.panelCount);
      if (reviewBefore.setup !== 1) push(failures, width, 'merged review page should show one exam setup, got ' + reviewBefore.setup);
      if (reviewBefore.cards !== 1) push(failures, width, 'review cards ' + reviewBefore.cards + ' != 1');
      if (reviewBefore.text.indexOf('逾期') < 0) push(failures, width, 'review card missing overdue label');
      if (reviewBefore.text.indexOf('道可复习') < 0) push(failures, width, 'review summary missing due count');
      if (reviewBefore.overflow > 1) push(failures, width, 'review page overflow ' + reviewBefore.overflow);
      await page.locator('.fr-more summary').first().click();
      await page.waitForTimeout(200);
      const reviewDetail = await page.evaluate(() => ({
        blocks: document.querySelectorAll('.fr-more-body .fr-detail-block').length,
        text: (document.querySelector('.fr-more-body') || {}).innerText || ''
      }));
      if (reviewDetail.blocks < 2) push(failures, width, 'review details missing answer/solution');
      if (reviewDetail.text.indexOf('7') < 0) push(failures, width, 'review details missing answer value');
      await page.locator('[data-act="review-session-start"]').click();
      const session = page.locator('#final-review-session');
      const attempt = session.locator('[data-review-attempt]');
      await attempt.fill('我的计算 $2^3-1$');
      if (await session.locator('.rs-answer').count()) push(failures, width, 'answer revealed while writing a draft');
      await session.locator('[data-act="review-reveal"]').click();
      if (!(await session.locator('.rs-comparison').textContent()).includes('我的计算')) push(failures, width, 'review draft missing from comparison');
      const dates = await session.locator('[data-act="review-rate"] small').allTextContents();
      if (dates.length !== 4 || dates.some(date => !/\d+月\d+日/.test(date))) push(failures, width, 'rating dates missing: ' + dates.join(' / '));
      await session.locator('[data-act="review-session-exit"]').click();
      await page.locator('[data-act="final-review-check"]').first().click();
      await page.waitForTimeout(900);
      const reviewAfter = await page.evaluate(() => ({
        text: (document.querySelector('.final-calendar-day') || {}).innerText || '',
        cards: document.querySelectorAll('.final-review-card').length,
        toast: (document.querySelector('.toast, .toast-stack') || {}).innerText || ''
      }));
      if (reviewAfter.cards !== 0) push(failures, width, 'review card remained after check-in');
      if (reviewAfter.text.indexOf('今天没有到期错题') < 0) push(failures, width, 'review empty state missing after check-in');
      details.push({ width, stage: 'review', before: reviewBefore, detail: reviewDetail, after: reviewAfter });
      await page.waitForTimeout(600);

      // 四科：章节数、知识点、出处、模板、记忆法、横向溢出
      for (const [subjectId, expectedModules] of SUBJECTS) {
        if (subjectId !== 'gaodai') {
          const tab = page.locator('.final-subject-tab[data-subject="' + subjectId + '"]').first();
          if (!(await tab.count())) { push(failures, width, 'subject tab missing: ' + subjectId); continue; }
          await tab.click({ timeout: 10000 });
          await page.waitForTimeout(700);
        }
        await openPlanReference(page);
        const snapshot = await planSnapshot(page);
        if (snapshot.modules !== expectedModules) push(failures, width, subjectId + ' plan modules ' + snapshot.modules + ' != ' + expectedModules);
        if ((snapshot.pointTotal || snapshot.points) < expectedModules * 2) push(failures, width, subjectId + ' too few knowledge points ' + (snapshot.pointTotal || snapshot.points));
        if (snapshot.templates < 1) push(failures, width, subjectId + ' plan has no template');
        if (snapshot.memory < 1) push(failures, width, subjectId + ' plan has no memory tips');
        if (snapshot.memoryRows && snapshot.memoryRows.some((n) => n < 2)) push(failures, width, subjectId + ' memory/exam rows missing');
        if (snapshot.examTexts && new Set(snapshot.examTexts).size < snapshot.examTexts.length) push(failures, width, subjectId + ' duplicate exam methods in first module');
        if (snapshot.sources.some((s) => s.indexOf('§') < 0)) push(failures, width, subjectId + ' knowledge source missing section');
        if (snapshot.rawDollar) push(failures, width, subjectId + ' plan has raw $');
        if (snapshot.rawMath) push(failures, width, subjectId + ' plan has unrendered math');
        if (snapshot.overflow > 1) push(failures, width, subjectId + ' page overflow ' + snapshot.overflow);
        details.push({ width, stage: subjectId, ...snapshot, sources: snapshot.sources.slice(0, 2) });
      }
      await page.locator('.final-subject-tab[data-subject="gaodai"]').first().click({ timeout: 10000 });
      await page.waitForTimeout(600);

      // 多章 + 多小节：每个已选大章都能单独选小节，计划只排所选章节与小节
      const firstChapter = page.locator('.final-chapter-filter [data-act="final-chapter"][data-chapter="第一章 多项式"]').first();
      const secondChapter = page.locator('.final-chapter-filter [data-act="final-chapter"][data-chapter="第二章 行列式"]').first();
      if (!(await firstChapter.count()) || !(await secondChapter.count())) push(failures, width, 'chapter chips for 第一章/第二章 missing');
      else {
        await secondChapter.click({ timeout: 10000 });
        await firstChapter.click({ timeout: 10000 });
        await page.waitForTimeout(800);
        const multi = await page.evaluate(() => ({
          modules: [...document.querySelectorAll('.final-plan-module')].map((x) => x.getAttribute('data-final-module')),
          groups: [...document.querySelectorAll('.final-section-filter')].map((x) => x.getAttribute('data-section-chapter')),
          meta: (document.querySelector('.final-plan-meta') || {}).textContent || '',
          overflow: (document.querySelector('.app') || document.body).scrollWidth - (document.querySelector('.app') || document.body).clientWidth
        }));
        if (multi.modules.length !== 2) push(failures, width, 'two selected chapters should keep 2 modules, got ' + multi.modules.length);
        if (multi.groups.length !== 2) push(failures, width, 'each selected chapter needs its own section group, got ' + multi.groups.length);
        if (multi.groups.indexOf('第一章 多项式') < 0 || multi.groups.indexOf('第二章 行列式') < 0) push(failures, width, 'section groups missing a selected chapter');
        if (multi.groups.indexOf('第一章 多项式') > multi.groups.indexOf('第二章 行列式')) push(failures, width, 'section groups follow click order instead of chapter order: ' + multi.groups.join(' > '));
        if (width <= 560) {
          const header = await page.evaluate(() => {
            const f = document.querySelector('.final-chapter-filter:not(.final-section-filter)');
            const label = f.querySelector('.fcf-label').getBoundingClientRect();
            const count = f.querySelector('.fcf-count').getBoundingClientRect();
            const chip = f.querySelector('[data-act="final-chapter"]').getBoundingClientRect();
            return { labelY: label.y, countY: count.y, labelBottom: label.bottom, chipTop: chip.top };
          });
          if (Math.abs(header.labelY - header.countY) > 4) push(failures, width, 'chapter label and count split on narrow screens');
          if (header.chipTop <= header.labelBottom + 2) push(failures, width, 'chapter chips should start on a new row on narrow screens');
          details.push({ width, stage: 'chapter-header', ...header });
        }
        if (!/2 章/.test(multi.meta)) push(failures, width, 'plan meta missing chapter count: ' + multi.meta);
        if (multi.overflow > 1) push(failures, width, 'page overflow with section groups ' + multi.overflow);
        details.push({ width, stage: 'multi-chapter', ...multi });

        const secButton = page.locator('.final-section-filter[data-section-chapter="第一章 多项式"] [data-act="final-section"][data-section="数域"]').first();
        if (!(await secButton.count())) push(failures, width, 'section chip 数域 missing under 第一章');
        else {
          await secButton.click({ timeout: 10000 });
          await page.waitForTimeout(700);
          await page.evaluate(() => {
            document.querySelectorAll('.final-plan-module').forEach((d) => { if (!d.open) { const sm = d.querySelector('summary'); if (sm) sm.click(); } });
          });
          await page.waitForTimeout(400);
          const filtered = await page.evaluate(() => ({
            modules: [...document.querySelectorAll('.final-plan-module')].map((m) => ({
              chapter: m.getAttribute('data-final-module'),
              sources: [...m.querySelectorAll('.fpm-point .fpm-source')].map((x) => x.textContent)
            })),
            meta: (document.querySelector('.final-plan-meta') || {}).textContent || '',
            groups: [...document.querySelectorAll('.final-section-filter')].map((x) => x.getAttribute('data-section-chapter')),
            focus: [...document.querySelectorAll('.fd-focus')].slice(0, 8).map((x) => x.textContent).join(' ')
          }));
          if (filtered.modules.length !== 2) push(failures, width, 'section filter kept ' + filtered.modules.length + ' modules');
          if (filtered.groups.length !== 2) push(failures, width, 'section groups collapsed after selecting one');
          if (!/2 章 · 1 节/.test(filtered.meta)) push(failures, width, 'plan meta missing selected section count: ' + filtered.meta);
          const first = filtered.modules.filter((m) => m.chapter === '第一章 多项式')[0];
          const second = filtered.modules.filter((m) => m.chapter === '第二章 行列式')[0];
          if (!first || !first.sources.length || first.sources.some((x) => x.indexOf('§1.1') < 0)) push(failures, width, 'selected section did not restrict 第一章 points');
          if (!second || !second.sources.length || second.sources.some((x) => x.indexOf('第二章') < 0)) push(failures, width, 'unrestricted chapter lost its points');
          if (!filtered.focus.includes('第一章')) push(failures, width, 'today misses first chapter');
          await page.getByRole('button', { name: '后一天' }).click();
          if (!(await page.locator('.fd-chapter').innerText()).includes('第二章')) push(failures, width, 'tomorrow misses second chapter');
          await page.getByRole('button', { name: '回到今天' }).click();
          details.push({ width, stage: 'multi-section', ...filtered, modules: filtered.modules.map((m) => ({ chapter: m.chapter, n: m.sources.length })) });
        }
      }

      // 当天知识点 + 当天例题：展开后必须有出处、记忆法、标准解答、模板、解析、易错点
      const day = page.locator('.fd-more').first();
      if (!(await day.count())) push(failures, width, 'no daily detail');
      else {
        await day.locator('> summary').click();
        await page.waitForTimeout(300);
        const nested = day.locator('.fpe-detail').first();
        if (await nested.count()) {
          await nested.locator('summary').click();
          await page.waitForTimeout(300);
        }
        const daily = await dailySnapshot(page);
        if (!daily) push(failures, width, 'daily detail body missing');
        else {
          if (!daily.source.includes('§')) push(failures, width, 'daily point source missing section');
          if (daily.memory < 1) push(failures, width, 'daily memory tip missing');
          if (daily.memoryRows < 2) push(failures, width, 'daily memory/exam rows missing');
          if (daily.examples < 1) push(failures, width, 'daily example missing');
          if (!/考试标准解答/.test(daily.text)) push(failures, width, 'daily detail missing standard solution');
          if (!/答题模板/.test(daily.text)) push(failures, width, 'daily detail missing answer template');
          if (!/详细解析/.test(daily.text)) push(failures, width, 'daily detail missing analysis');
          if (!/易错点/.test(daily.text)) push(failures, width, 'daily detail missing pitfalls');
          if (daily.raw) push(failures, width, 'unrendered math in daily detail');
          if (daily.dollars) push(failures, width, 'raw $ in daily detail');
          if (daily.scrollW > daily.clientW + 1) push(failures, width, 'daily detail clipped ' + daily.scrollW + '>' + daily.clientW);
          if (daily.pageOverflow > 1) push(failures, width, 'page overflow after open daily detail');
          details.push({ width, stage: 'daily', ...daily, text: daily.text.slice(0, 160) });
        }
      }

      // 出模拟卷：与计划分开，选题器只在出卷页
      await page.locator('.final-section-tab[data-section="paper"]').click();
      await page.waitForTimeout(500);
      const paperTab = await page.evaluate(() => ({
        plan: !!document.querySelector('.final-plan-panel'),
        picker: !!document.querySelector('.final-picker'),
        rows: document.querySelectorAll('.final-picker .fp-row').length,
        overflow: (document.querySelector('.app') || document.body).scrollWidth - (document.querySelector('.app') || document.body).clientWidth
      }));
      if (paperTab.plan) push(failures, width, 'plan panel still visible on paper tab');
      if (!paperTab.picker) push(failures, width, 'picker missing on paper tab');
      if (paperTab.rows < 1) push(failures, width, 'picker has no rows');
      if (paperTab.overflow > 1) push(failures, width, 'paper tab overflow ' + paperTab.overflow);

      const picker = page.locator('.final-picker');
      if (await picker.count()) {
        const select = picker.locator('[data-paper-picker-chapter]');
        await select.selectOption('第三章 线性方程组');
        await page.waitForTimeout(350);
        const firstSub = await picker.locator('.fp-row .fpr-main small').first().innerText();
        if (!firstSub.includes('第三章')) push(failures, width, 'picker chapter filter did not apply');
        const firstCheck = picker.locator('.fp-row input:not([disabled])').first();
        if (!(await firstCheck.count())) push(failures, width, 'picker has no selectable row');
        else {
          await firstCheck.check();
          await page.waitForTimeout(250);
          const newBtn = picker.locator('[data-act="final-picker-new"]');
          if (await newBtn.isDisabled()) push(failures, width, 'new paper disabled after selecting');
          else {
            await newBtn.click();
            await page.waitForTimeout(700);
            const made = await page.evaluate(() => ({
              items: document.querySelectorAll('.final-paper-item').length,
              chips: document.querySelectorAll('.final-paper-chip').length
            }));
            if (made.items !== 1) push(failures, width, 'new paper expected 1 item, got ' + made.items);
            if (made.chips < 1) push(failures, width, 'new paper chip missing');
          }
        }
      }

      // 模拟考：与计划、出卷分开
      await page.locator('.final-section-tab[data-section="exam"]').click();
      await page.waitForTimeout(400);
      const examTab = await page.evaluate(() => ({
        plan: !!document.querySelector('.final-plan-panel'),
        picker: !!document.querySelector('.final-picker'),
        setup: !!document.querySelector('.final-exam-entry, .exam-rules, .exam-lock, .final-section-tab[data-section="exam"].is-on')
      }));
      if (examTab.plan) push(failures, width, 'plan panel still visible on exam tab');
      if (examTab.picker) push(failures, width, 'picker still visible on exam tab');
      if (!examTab.setup) push(failures, width, 'exam entry not visible');

      const finalOverflow = await page.evaluate(() => {
        const app = document.querySelector('.app') || document.body;
        return app.scrollWidth - app.clientWidth;
      });
      if (finalOverflow > 1) push(failures, width, 'page overflow after interactions ' + finalOverflow);

      await page.screenshot({ path: path.join('debug', 'qa-final-review-' + width + '.png') });
      await page.close();
    }
  } finally {
    await browser.close();
  }

  const report = { base: BASE, widths: WIDTHS, failures, details };
  fs.mkdirSync('debug', { recursive: true });
  fs.writeFileSync(path.join('debug', 'qa-final-review.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch((err) => {
  console.error(err && err.stack || err);
  process.exit(1);
});

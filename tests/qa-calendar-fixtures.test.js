'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { futureExamDate } = require('../tools/qa-calendar-fixtures');

test('未来复习计划测试日期跨年而不会过期（北京时间及美国时区）', () => {
  const helper = require.resolve('../tools/qa-calendar-fixtures');
  for (const [tz, expected] of [['Asia/Shanghai','2027-01-11'], ['UTC','2027-01-11'], ['America/Los_Angeles','2027-01-10']]) {
    const cmd = `const {futureExamDate}=require(${JSON.stringify(helper)}); process.stdout.write(futureExamDate(new Date('2026-12-21T00:01:00Z')))`;
    const r = spawnSync(process.execPath, ['-e', cmd], { env: { ...process.env, TZ: tz }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, expected, tz);
  }
});

test('测试日期采用本机日历加法，而非UTC截断或固定时间差', () => {
  const helper = require.resolve('../tools/qa-calendar-fixtures');
  const r = spawnSync(process.execPath, ['-e', `const {futureExamDate}=require(${JSON.stringify(helper)}); process.stdout.write(futureExamDate(new Date('2027-03-13T23:30:00-08:00'), 2))`], { env: { ...process.env, TZ: 'America/Los_Angeles' }, encoding:'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout,'2027-03-15');
  assert.throws(() => futureExamDate(new Date('invalid')), TypeError);
  assert.throws(() => futureExamDate(new Date(), 0), TypeError);
});

test('复现质检失败：旧固定日期无章节展开控件，新日期保留真实排程与控件', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const vm = require('node:vm');
  const now = new Date(2026, 11, 21, 12);
  const context = {
    Date, console,
    state: { activeSubject: 'gaodai', finalExam: { date: '2026-12-20', duration: 120, subject: 'gaodai', items: [], papers: [], done: {} } },
    SUBJ_BY_ID: { gaodai: {} }, ui: {}, pad: (x, n) => String(x).padStart(n, '0'),
    esc: String, attr: String, document: { addEventListener(){} }, window: { addEventListener(){} }
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/js/58-final.js'), 'utf8'), context);
  context.finalSortedMaterials = () => [];
  context.finalPlanModules = () => [{ chapter: '第一章', points: [{name:'数域'}], examples: [], templates: [], template: null }];
  context.finalPlanChapters = () => ['第一章'];
  context.finalSelectedSections = () => [];
  context.finalSectionsForChapter = () => [];
  context.finalAiPlanFor = () => null;
  const expired = context.finalPlanData(now);
  assert.equal(expired.past, true);
  assert.equal(context.finalPlanHtml(expired), '');
  context.state.finalExam.date = futureExamDate(now);
  const fixed = context.finalPlanData(now);
  assert.equal(fixed.past, false);
  assert.equal(fixed.days.length, 21);
  assert.match(context.finalPlanHtml(fixed), /<details class="final-plan-modules[^"]*"[^>]*><summary class="final-plan-modules-head">/);
});

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const read = (name) => fs.readFileSync(path.join(__dirname, '../src/js', name), 'utf8');
const NOW = new Date(2026, 11, 10, 12).getTime();
const past = (days) => NOW - days * 86400000;
const subjects = [{ id: 'gaodai', name: '高等代数' }, { id: 'shufen', name: '数学分析' }];
const question = (id, at) => ({ id, code: id, at, review: {} });

function setup(scope) {
  const bank = {
    gaodai: [question('g4', past(1)), question('same-id', past(5)), question('g2', past(3)), question('later', NOW + 1000)],
    shufen: [question('same-id', past(4)), question('s5', past(0.5))],
  };
  let rendered;
  const ctx = vm.createContext({
    SUBJECTS: subjects, SUBJ_BY_ID: Object.fromEntries(subjects.map(s => [s.id, s])),
    entriesOf: (sid) => bank[sid], state: { activeSubject: 'gaodai', prefs: { reviewScope: scope } },
    ui: { reviewSessionDone: 0, reviewSkipIds: {} },
    reviewPlanKeys: () => ['d1', 'd2'],
    reviewDayAvailableAt: (e, day) => day === 'd2' ? NOW + 2 * 86400000 : e.at,
    finalReviewSessionCardHtml: null,
    document: { addEventListener() {} }, window: { addEventListener() {} },
  });
  vm.runInContext(read('58-final.js'), ctx, { filename: '58-final.js' });
  ctx.finalReviewSessionCardHtml = (row, total, done, skipped) => {
    rendered = { subject: row.subject, id: row.e.id, total, done, skipped };
    return '<article>题目</article>';
  };
  return {
    ctx, bank,
    render() { rendered = null; const html = ctx.finalReviewTodayHtml(NOW); return { rendered, html }; },
  };
}

test('核心三题仅取已到期的最早三节点，并在四科队列区分同 id', () => {
  const { ctx } = setup('all');
  assert.deepEqual([...ctx.finalReviewCoreKeys(NOW)].map(JSON.parse), [
    ['gaodai', 'same-id', 'd1'], ['shufen', 'same-id', 'd1'], ['gaodai', 'g2', 'd1'],
  ]);
  ctx.state.prefs.reviewScope = 'subject';
  assert.deepEqual([...ctx.finalReviewCoreKeys(NOW)].map(JSON.parse), [
    ['gaodai', 'same-id', 'd1'], ['gaodai', 'g2', 'd1'], ['gaodai', 'g4', 'd1'],
  ]);
});

test('核心三题结束不补位、不丢跳过项或剩余队列，也不改打卡数据', () => {
  const { ctx, bank, render } = setup('all');
  ctx.ui.reviewCoreKeys = ctx.finalReviewCoreKeys(NOW);
  assert.deepEqual(render().rendered, { subject: 'gaodai', id: 'same-id', total: 3, done: 0, skipped: 0 });
  const skipped = ctx.finalReviewRowKey('shufen', 'same-id', 'd1');
  ctx.ui.reviewSkipIds[skipped] = true;
  bank.gaodai.find(e => e.id === 'same-id').review.d1 = true;
  ctx.ui.reviewSessionDone++;
  assert.deepEqual(render().rendered, { subject: 'gaodai', id: 'g2', total: 3, done: 1, skipped: 1 });
  bank.gaodai.find(e => e.id === 'g2').review.d1 = true;
  ctx.ui.reviewSessionDone++;
  const done = render();
  assert.equal(done.rendered, null);
  assert.match(done.html, /核心复习结束/);
  assert.match(done.html, /完成 2 道，跳过 1 道。 另有 2 道仍在今日队列。/);
  assert.match(done.html, /重看跳过的 1 道/);
  assert.deepEqual(bank.gaodai.find(e => e.id === 'g4').review, {});
  ctx.ui.reviewSkipIds = {};
  assert.deepEqual(render().rendered, { subject: 'shufen', id: 'same-id', total: 3, done: 2, skipped: 0 });
  ctx.ui.reviewCoreKeys = null;
  ctx.ui.reviewSessionDone = 0;
  assert.deepEqual(render().rendered, { subject: 'shufen', id: 'same-id', total: 3, done: 0, skipped: 0 });
});

test('核心三题支持不足三题且不纳入稍后到期的节点', () => {
  const { ctx, bank, render } = setup('subject');
  bank.gaodai.splice(0, 2);
  ctx.ui.reviewCoreKeys = ctx.finalReviewCoreKeys(NOW);
  assert.equal(ctx.ui.reviewCoreKeys.size, 1);
  assert.equal(render().rendered.total, 1);
  assert.equal(render().rendered.id, 'g2');
});

test('专题重练不受核心三题的会话筛选影响', () => {
  const { ctx, render } = setup('all');
  ctx.ui.reviewCoreKeys = new Set();
  ctx.ui.reviewPractice = { subject: 'gaodai', ids: ['g2', 'g4'], completed: new Set() };
  assert.deepEqual(render().rendered, { subject: 'gaodai', id: 'g2', total: 2, done: 0, skipped: 0 });
});

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

const original = { id: 'shufen-oa', code: 'M-001', subject: 'shufen', stars: 3,
  points: ['泰勒公式', '公式推导'], chapter: '第六章 中值定理', review: { 1: true }, status: 'unmastered',
  blocks: [{ key: 'original', title: '题目', md: '原题' }] };
const q = (id, points, difficulty, more) => Object.assign({
  id, pointKeys: points, difficulty, question: '题干 ' + id, answer: '答案 ' + id, chapter: original.chapter,
}, more);
const now = '2026-12-10T03:05:00.000Z';

function ctx(bank = [], custom = {}) {
  const state = { activeSubject: 'shufen', finalExam: {} };
  const scope = { state, ui: { open: { [original.id]: true } }, console, BANKS: { shufen: { items: bank } },
    bankOf: () => bank, entriesOf: () => [original], findEntry: () => original,
    normalizeStars: Number, stripTypePrefix: String, entryBlock: e => e.blocks?.[0]?.md || '',
    bankQuestionMarkdown: it => it.question + (it.options ? ' ' + it.options[0] : ''),
    renderMarkdown: s => '<p>' + s + '</p>', esc: String, attr: String, renderInline: String,
    markDirty() {}, nowIso: () => now, render() {},
    document: { getElementById: () => ({ focus() {} }) }, ...custom };
  vm.createContext(scope);
  const core = read('src/js/00-core.js');
  vm.runInContext(core.slice(core.indexOf('function mergeSamePointAttempts('), core.indexOf('function seedState()')), scope);
  vm.runInContext(read('src/js/20-entries.js'), scope);
  return scope;
}

test('only a normalized exact same knowledge point can count, with nearest difficulty', () => {
  const c = ctx();
  const list = [
    q('MA-1', ['泰勒'], 3), q('MA-2', ['分部积分'], 3), q('MA-3', ['公式推导'], 3),
    q('MA-4', ['泰勒公式'], 1), q('MA-5', [' 泰勒公式 '], 3), q('MA-6', ['第六章 中值定理'], 3),
  ];
  const seen = { ids: new Set(), stems: new Set() };
  assert.equal(c.entrySamePointCandidate(original, list, seen).item.id, 'MA-5');
  assert.equal(c.entrySamePointCandidate(original, list.filter(i => !i.pointKeys.some(pt => pt.trim() === '泰勒公式')), seen).reason, 'no-match');
  assert.equal(c.entrySamePointCandidate({ ...original, points: ['公式推导'] }, list, seen).reason, 'no-points');
});

test('exclude the source, its stored copies/variants, and previously answered questions', () => {
  const c = ctx();
  c.state.finalExam.examHistory = [{ subject: 'shufen', questions: [{ id: 'bank-MA-2', question: '历史题' }],
    answers: { 'bank-MA-2': { choice: 'A' } } }];
  c.state.finalExam.samePointAttempts = [{ bankId: 'MA-3', result: 'seen' }];
  const seen = c.entrySamePointSeen();
  const list = [
    q('MA-1', ['泰勒公式'], 3, { question: '原题' }), q('MA-2', ['泰勒公式'], 3),
    q('MA-3', ['泰勒公式'], 3), q('MA-4', ['泰勒公式'], 3, { userEntryId: original.id }),
    q('MA-5', ['泰勒公式'], 3, { question: '历史题' }),
  ];
  assert.equal(c.entrySamePointCandidate(original, list, seen).reason, 'no-match');
  assert.equal(c.entrySamePointCandidate(original, list.concat(q('MA-6', ['泰勒公式'], 4)), seen).item.id, 'MA-6');
});

test('a real self-rating requires reveal and never updates original mastery or due work', () => {
  const c = ctx([q('MA-7', ['泰勒公式'], 3), q('MA-8', ['泰勒公式'], 4)]);
  const unchanged = JSON.stringify(original);
  c.entrySamePointStart(original.id);
  assert.match(c.entrySamePointHtml(original), /<details><summary>独立完成后看解答/);
  assert.equal(c.state.finalExam.samePointAttempts[0].result, 'seen');
  c.entrySamePointRate(original.id, 'MA-7', 'correct', { closest: () => ({ open: false }) });
  assert.equal(c.state.finalExam.samePointAttempts[0].result, 'seen');
  c.entrySamePointRate(original.id, 'MA-7', 'correct', { closest: () => ({ open: true }) });
  assert.equal(c.state.finalExam.samePointAttempts[0].result, 'correct');
  assert.match(c.entrySamePointHtml(original), /最近一次自测：独立做对/);
  c.entrySamePointStart(original.id);
  assert.equal(c.ui.samePointPanel.item.id, 'MA-8');
  assert.equal(JSON.stringify(original), unchanged);
  assert.equal(c.entrySamePointHtml({ ...original, subject: 'gaodai' }), '');
});

test('merge preserves the rating over a newer exposure while sanitizing malformed imports', () => {
  const c = ctx();
  const scored = { bankId: 'MA-1', entryId: original.id, result: 'retry', at: now };
  const newer = { ...scored, result: 'seen', at: '2026-12-10T04:05:00.000Z' };
  const records = c.mergeSamePointAttempts([scored, { ...scored, bankId: 'x', at: 'bad' }], [newer]);
  assert.equal(records.length, 1);
  assert.equal(records[0].result, 'retry');
});

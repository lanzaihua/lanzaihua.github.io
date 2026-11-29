'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

function extractFunction(source, name) {
  const start = source.indexOf('function ' + name + '(');
  assert.ok(start >= 0, 'missing function ' + name);
  let depth = 0;
  for (let i = source.indexOf('{', start); i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error('unterminated function ' + name);
}

function loadExamFns() {
  const src = fs.readFileSync(path.join(ROOT, 'src/js/59-exam.js'), 'utf8');
  const code = ['finalExamBigrams', 'finalExamQuestionSimilarity', 'finalExamObjectiveLike', 'finalExamQuestionsSimilar']
    .map((n) => extractFunction(src, n)).join('\n');
  const ctx = {};
  vm.runInNewContext(code, ctx);
  return ctx;
}

function loadExamDiversityFns() {
  const src = fs.readFileSync(path.join(ROOT, 'src/js/59-exam.js'), 'utf8');
  const code = ['finalExamBigrams', 'finalExamQuestionSimilarity', 'finalExamObjectiveLike', 'finalExamQuestionsSimilar', 'finalExamQuestionFingerprint', 'finalExamEnsureCategoryDiversity', 'finalExamUniqueQuestions']
    .map((n) => extractFunction(src, n)).join('\n');
  const ctx = {};
  vm.runInNewContext(code, ctx);
  return ctx;
}

function loadAiFns() {
  const src = fs.readFileSync(path.join(ROOT, 'src/js/45-ai.js'), 'utf8');
  const code = ['aiQuestionKey', 'aiQuestionBigrams', 'aiQuestionSimilarity', 'aiEntryQuestionKey', 'aiFindDuplicateEntry', 'aiFindDuplicateInBank']
    .map((n) => extractFunction(src, n)).join('\n');
  const ctx = { entriesOf: () => [], BANKS: {} };
  vm.runInNewContext(code, ctx);
  return ctx;
}

test('exam similarity drops identical and >75% similar stems across formats', () => {
  const f = loadExamFns();
  const a = '设A为三阶实对称矩阵，证明A的特征值都是实数。';
  const b = '设A为三阶实对称矩阵，证明A的特征值均为实数。';
  const c = '求极限lim(x→0)sinx/x。';
  assert.equal(f.finalExamQuestionsSimilar(a, a), true);
  assert.equal(f.finalExamQuestionsSimilar(a, b), true);
  assert.equal(f.finalExamQuestionsSimilar(a, c), false);
  assert.ok(f.finalExamQuestionSimilarity(a, b) > 0.75);
  assert.ok(f.finalExamQuestionSimilarity(a, c) <= 0.75);
});

test('exam similarity is applied to fill and subjective stems too', () => {
  const f = loadExamFns();
  const objective = '关于零多项式，下列说法正确的是。零多项式的次数规定为0零多项式是唯一没有次数的多项式。';
  const fill = '零多项式是唯一没有次数的多项式，零多项式的次数规定为0。';
  assert.equal(f.finalExamQuestionsSimilar(objective, fill), true);
});

test('category diversity replacement never duplicates a question already in the paper', () => {
  const f = loadExamDiversityFns();
  const list = [
    { id: 'a', type: 'choice', category: '概念辨析题', question: '关于零多项式，下列说法正确的是（ ）。' },
    { id: 'b', type: 'choice', category: '概念辨析题', question: '求三阶矩阵 A 的特征值与特征向量。' }
  ];
  const pool = [
    { id: 'a', type: 'choice', category: '计算题', question: '关于零多项式，下列说法正确的是（ ）。' },
    { id: 'dup', type: 'choice', category: '计算题', question: '关于零多项式，下列说法正确的是。' },
    { id: 'good', type: 'choice', category: '计算题', question: '计算四阶范德蒙德行列式的值。' }
  ];
  f.finalExamEnsureCategoryDiversity(list, pool);
  assert.equal(list.some((q) => q.id === 'good'), true);
  const fps = list.map((q) => f.finalExamQuestionFingerprint(q));
  assert.equal(new Set(fps).size, fps.length);
  for (let i = 0; i < fps.length; i++) {
    for (let j = i + 1; j < fps.length; j++) {
      assert.equal(f.finalExamQuestionsSimilar(fps[i], fps[j]), false);
    }
  }
});

test('final exam safety net removes near-duplicate stems and refills from the pool', () => {
  const f = loadExamDiversityFns();
  const list = [
    { id: 'p1', type: 'choice', question: '求多项式 f(x)=x^3−3x−2 的重根。重根及其重数的结果是（ ）。' },
    { id: 'p2', type: 'choice', question: '求多项式 f(x)=x^3−8x^2+21x−18 的重根。重根及其重数的结果是（ ）。' }
  ];
  const pool = list.concat([
    { id: 'good', type: 'choice', question: '求四阶范德蒙德行列式的值。' }
  ]);
  const out = f.finalExamUniqueQuestions(list, pool, 2);
  assert.equal(out.length, 2);
  assert.equal(out.some((q) => q.id === 'good'), true);
  const fps = out.map((q) => f.finalExamQuestionFingerprint(q));
  assert.equal(new Set(fps).size, 2);
  assert.equal(f.finalExamQuestionsSimilar(fps[0], fps[1]), false);
});

test('final exam safety net allows only one question per template', () => {
  const f = loadExamDiversityFns();
  const list = [
    { id: 't1', type: 'choice', templateId: 'T-01-04', question: '求矩阵 A 的特征值。' },
    { id: 't2', type: 'choice', templateId: 'T-01-04', question: '计算四阶范德蒙德行列式的值。' }
  ];
  const pool = list.concat([
    { id: 'other', type: 'choice', templateId: 'T-02-01', question: '写出二次型对应的对称矩阵。' }
  ]);
  const out = f.finalExamUniqueQuestions(list, pool, 2);
  assert.equal(out.length, 2);
  assert.equal(out.some((q) => q.id === 'other'), true);
  const templates = out.map((q) => q.templateId);
  assert.equal(new Set(templates).size, templates.length);
});

test('AI entry dedupe checks the question bank before adding', () => {
  const f = loadAiFns();
  const item = { id: 'GA-B0001', question: '关于零多项式，下列说法正确的是（　）。' };
  f.BANKS.gaodai = { items: [item] };
  f.entriesOf = () => [];
  assert.equal(f.aiFindDuplicateInBank('gaodai', '关于零多项式，下列说法正确的是（）'), item);
  assert.equal(f.aiFindDuplicateInBank('gaodai', '求矩阵的特征值。'), null);
});

test('AI entry dedupe catches entries with >50% similar stems', () => {
  const f = loadAiFns();
  const entry = { code: 'GA-001', question: '设A为三阶实对称矩阵，证明A的特征值都是实数。' };
  f.BANKS.gaodai = { items: [] };
  f.entriesOf = () => [entry];
  assert.equal(f.aiFindDuplicateEntry('gaodai', '设A为三阶实对称矩阵，证明A的特征值均为实数。'), entry);
  assert.equal(f.aiFindDuplicateEntry('gaodai', '求极限lim(x→0)sinx/x。'), null);
});

test('AI entry dedupe reads manual entries stored as blocks', () => {
  const f = loadAiFns();
  const entry = {
    code: 'GA-002',
    blocks: [{ key: 'original', title: '题目', md: '设 A 为三阶实对称矩阵，证明 A 的特征值都是实数。' }]
  };
  f.BANKS.gaodai = { items: [] };
  f.entriesOf = () => [entry];
  assert.equal(f.aiFindDuplicateEntry('gaodai', '设A为三阶实对称矩阵，证明A的特征值均为实数。'), entry);
  assert.equal(f.aiFindDuplicateEntry('gaodai', '求极限lim(x→0)sinx/x。'), null);
});

test('AI draft stores the question so both dedupe passes receive it', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/js/45-ai.js'), 'utf8');
  assert.match(src, /var original = r\.question \|\| aiState\.text;\s*e\.question = original;/);
  assert.match(src, /aiState\.duplicateKind = 'entry'/);
  assert.match(src, /aiState\.duplicateKind === 'entry'/);
});

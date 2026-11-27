const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const bank = JSON.parse(fs.readFileSync(path.join(root, 'src/data/bank-analysis.json'), 'utf8')).items;
const added = bank.filter(q => /^MA-(8[12]\d\d|82[0-8]\d)$/.test(q.id) && /第1卷/.test(String(q.source)));

test('Jimi volume 1 supplement is complete and structurally valid', () => {
  assert.equal(bank.length, 8352);
  assert.equal(added.length, 102);
  assert.equal(new Set(added.map(q => q.id)).size, 102);
  for (const q of added) {
    assert.match(String(q.source), /^习题集（吉米多维奇数学分析习题集题解 第1卷 · 第\d+题）$/);
    assert.equal(q.examOrigin, '习题集');
    assert.equal(q.type, 'subjective');
    assert.ok(String(q.question).trim().length > 5);
    assert.match(String(q.standardSolution), /^(解|证明)：/);
    assert.ok(Array.isArray(q.solution) && q.solution.length > 0);
    assert.equal(q.options.length, 0);
    assert.equal(q.correct, '');
    assert.ok(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffd]/.test(JSON.stringify(q)));
    assert.equal((String(q.question) + String(q.answer) + String(q.standardSolution)).split('$').length % 2, 1);
  }
  const ids = new Set(added.map(q => Number(q.id.slice(3))));
  assert.ok(ids.has(8179) && ids.has(8280));
  assert.ok(!bank.some(q => q.id === 'MA-8251' && !/第1卷/.test(String(q.source))));
});

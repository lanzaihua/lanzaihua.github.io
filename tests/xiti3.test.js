'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/bank-algebra.json'), 'utf8')).items;

test('the third xiti batch stays complete and deduplicated', function () {
  assert.equal(bank.length, 2429);
  const added = bank.filter(function (q) {
    const m = /^GA-B(\d+)$/.exec(q.id);
    return m && Number(m[1]) >= 9036 && Number(m[1]) <= 9203;
  });
  assert.equal(added.length, 168);
  assert.equal(new Set(added.map(function (q) { return q.id; })).size, 168);
  assert.equal(new Set(added.map(function (q) { return q.question; })).size, 168);
  const ctrl = /[\x00-\x08\x0b\x0c\x0e-\x1f]/;
  for (const q of added) {
    assert.equal(q.subject, 'gaodai');
    assert.equal(q.examOrigin, '习题集');
    assert.ok(String(q.source).indexOf('高等代数习题精选精解') >= 0, q.id);
    assert.ok(/^(解|证明|答)：/.test(String(q.standardSolution)), q.id);
    assert.ok(Array.isArray(q.solution) && q.solution.length >= 1, q.id);
    assert.ok(q.points.length >= 1 && q.pitfalls.length >= 1, q.id);
    if (q.type === 'choice') {
      assert.equal(q.options.length, 4, q.id);
      assert.ok('ABCD'.indexOf(q.correct) >= 0, q.id);
    } else {
      assert.equal(q.options.length, 0, q.id);
      assert.equal(q.correct, '', q.id);
    }
    for (const field of [q.question, q.answer, q.standardSolution, q.detailedAnalysis]) {
      const s = String(field || '');
      assert.ok(!ctrl.test(s), q.id + ' control character');
      assert.equal((s.replace(/\$\$[\s\S]*?\$\$/g, '').match(/\$/g) || []).length % 2, 0, q.id + ' inline math');
    }
  }
});

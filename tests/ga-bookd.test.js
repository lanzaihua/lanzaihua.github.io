'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const bank = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src/data/bank-algebra.json'), 'utf8'));
const byId = new Map(bank.items.map((it) => [it.id, it]));

test('book D supplements fill the remaining algebra gaps', () => {
  assert.equal(bank.items.length, 2429);
  const ids = ['GA-B9204', 'GA-B9205', 'GA-B9206'];
  for (const id of ids) {
    const item = byId.get(id);
    assert.ok(item, id + ' should exist');
    assert.equal(item.examOrigin, '教材课后习题');
    assert.match(item.source, /高等代数辅导与习题解答/);
    assert.match(item.standardSolution, /^(解|证明)：/);
    assert.ok(Array.isArray(item.solution) && item.solution.length >= 2);
  }
  assert.match(byId.get('GA-B9204').answer, /\(n\+1\)!/);
  assert.match(byId.get('GA-B9205').question, /\\operatorname\{rank\}/);
  assert.match(byId.get('GA-B9206').question, /E_\{12\}\(x\)/);
  assert.match(byId.get('GA-B9206').standardSolution, /\\frac\{ad-1\}\{c\}/);
});

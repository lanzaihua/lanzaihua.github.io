'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const geometry = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/bank-geometry.json'), 'utf8')).items;
const byId = new Map(geometry.map(item => [item.id, item]));

test('rotation surface option contains the correct ellipsoid', () => {
  const item = byId.get('GE-B583');
  assert.ok(item);
  assert.strictEqual(item.type, 'choice');
  assert.strictEqual(item.correct, 'A');
  const option = item.options.find(o => o.key === 'A');
  assert.match(option.text, /\\dfrac\{x\^2\}\{9\}.*\\dfrac\{y\^2\}\{9\}.*\\dfrac\{z\^2\}\{4\}/);
  assert.match(item.answer, /^A．/);
  assert.match(item.standardSolution, /答案：A．/);
});

test('symmetry and cylinder answers use the corrected coordinates', () => {
  const symmetry = byId.get('GE-TX031');
  assert.match(symmetry.answer, /原点 \$\(-2,3,1\)\$/);
  assert.doesNotMatch(symmetry.answer, /原点 \$\(-2,3,-1\)\$/);
  const cylinder = byId.get('GE-TX091');
  assert.match(cylinder.answer, /x\^2\+\(y-2\)\^2=4/);
  assert.doesNotMatch(cylinder.answer, /\(x-2\)\^2\+y\^2=4/);
});

test('choice answers carry the option text, not only a letter', () => {
  for (const id of ['GE-B1226', 'GE-B1227', 'GE-B1228', 'GE-B1229', 'GE-B1230', 'GE-B1231', 'GE-B1232', 'GE-B1233']) {
    const item = byId.get(id);
    assert.ok(item, id);
    assert.match(item.answer, /^[A-D]．\S/, id);
    assert.match(item.standardSolution, /^解：/, id);
    assert.match(item.standardSolution, /答案：[A-D]．/, id);
    const option = item.options.find(o => o.key === item.correct);
    assert.ok(option && option.text, id);
  }
});

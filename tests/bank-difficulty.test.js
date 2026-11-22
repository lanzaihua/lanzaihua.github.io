'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('fs');
const path = require('path');

test('every bank item has a calibrated 1-5 star that matches content complexity', () => {
  const root = path.join(__dirname, '..');
  const out = execFileSync(process.execPath, [path.join(root, 'tools', 'audit-bank-difficulty.js')], { cwd: root, encoding: 'utf8' });
  assert.match(out, /BANK DIFFICULTY PASS/);
  const files = ['bank-algebra.json', 'bank-analysis.json', 'bank-geometry.json', 'bank-western.json'];
  let total = 0;
  for (const file of files) {
    const items = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', file), 'utf8')).items;
    for (const q of items) {
      total++;
      assert.ok(Number.isInteger(q.difficulty) && q.difficulty >= 1 && q.difficulty <= 5, q.id + ' difficulty=' + q.difficulty);
    }
  }
  assert.equal(total, 14908);
  const core = fs.readFileSync(path.join(root, 'src', 'js', '00-core.js'), 'utf8');
  assert.match(core, /function assessBankDifficulty\(item\)[\s\S]*?return normalizeStars\(item && item\.difficulty \|\| 2\);/);
  const library = fs.readFileSync(path.join(root, 'src', 'js', '30-library.js'), 'utf8');
  assert.match(library, /stars\(it\.difficulty\)/);
});

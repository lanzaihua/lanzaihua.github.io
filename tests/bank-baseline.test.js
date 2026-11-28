'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
test('bank identity baseline catches missing or rewritten questions', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/check-bank-baseline.js')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /bank baseline OK: \d+ questions/);
  const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/bank-baseline.json'), 'utf8'));
  assert.equal(baseline.version, 2);
  assert.equal(baseline.total, 15010);
  assert.deepEqual(baseline.origins, { '考研原创同型题': 8350, '教材课后习题': 1876, '习题集': 4784 });
  assert.deepEqual(Object.keys(baseline.subjects).sort(), ['gaodai', 'jieji', 'shufen', 'xijing']);
  assert.equal(baseline.subjects.gaodai.count, 2429);
  assert.equal(baseline.subjects.shufen.count, 8352);
  assert.equal(baseline.subjects.jieji.count, 1241);
  assert.equal(baseline.subjects.xijing.count, 2988);
  const audit = fs.readFileSync(path.join(ROOT, 'tools/audit_bank.py'), 'utf8');
  assert.ok(audit.includes('bank-baseline.json'));
  assert.ok(audit.includes('!= 基线'));
});
test('bank LaTeX lint rejects double escapes, set-brace loss and duplicate options', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/qa-bank-latex.js')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /BANK LATEX PASS/);
});

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../src/js/47-auto-ai.js'), 'utf8');

function load({configured, owner, active}) {
  const notebook = { autosyncEnabled: true, draftScope: () => active };
  const entry = { id: 'note', aiStatus: 'queued', aiDueAt: 1 };
  const oldTask = { id: 'old-job', aiStatus: 'generating', aiStartedAt: 1 };
  let saved = 0, processed = 0;
  const ctx = vm.createContext({
    PAGES: true, location: { protocol: 'https:' }, state: { prefs: {} },
    aiConfigReady: () => configured, notebookCloudPilotAvailable: () => notebook,
    notebookAutoOwner: () => owner, SUBJECTS: [{ id: 'math' }], entriesOf: () => [entry, oldTask],
    qs: () => null, markDirty: () => { saved++; }, touchEntry: () => {}, render: () => {},
    setTimeout: () => 1, setInterval: () => 1, document: { addEventListener: () => {} }
  });
  vm.runInContext(source, ctx);
  ctx.runAutoAi = () => { processed++; };
  return { ctx, entry, oldTask, counts: () => [saved, processed] };
}

test('missing AI settings on this device show a hint but never change the shared queue', () => {
  const f = load({ configured: false, owner: 'A', active: 'A' });
  f.ctx.startAutoAi();
  f.ctx.scanAutoAi();
  assert.equal(f.ctx.autoAiLabel(f.entry), '待配置 AI');
  assert.equal(f.entry.aiStatus, 'queued');
  assert.equal(f.oldTask.aiStatus, 'generating');
  assert.deepEqual(f.counts(), [0, 0]);
});

test('a different account cannot process an existing local queue, but the matching account can', () => {
  const wrong = load({ configured: true, owner: 'A', active: 'B' });
  wrong.ctx.startAutoAi();
  wrong.ctx.scanAutoAi();
  assert.equal(wrong.oldTask.aiStatus, 'generating');
  assert.deepEqual(wrong.counts(), [0, 0]);
  const owner = load({ configured: true, owner: 'A', active: 'A' });
  owner.ctx.scanAutoAi();
  assert.deepEqual(owner.counts(), [1, 1]);
});

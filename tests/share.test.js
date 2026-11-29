'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function shareRuntime() {
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    btoa,
    atob,
    TextEncoder,
    TextDecoder,
    CompressionStream,
    DecompressionStream,
    Response,
    Uint8Array,
    SUBJ_BY_ID: { gaodai: { name: '高等代数' }, shufen: { name: '数学分析' }, jieji: { name: '解析几何' }, xijing: { name: '西方经济学' } }
  };
  vm.createContext(sandbox);
  vm.runInContext(read('src/js/05-share.js'), sandbox);
  return sandbox;
}

test('share token round-trips large Chinese math text through gzip', async () => {
  const rt = shareRuntime();
  const text = '行列式 $D_{n}=|i-j|$。\n'.repeat(3000);
  const token = await rt.sharePackText(text);
  assert.match(token, /^g\./);
  assert.equal(await rt.shareUnpackText(token), text);
});

test('share payload keeps only display fields and rejects wrong kind', async () => {
  const rt = shareRuntime();
  const payload = {
    v: 1, kind: 'paper', createdAt: '2026-11-28T00:00:00.000Z', subject: 'gaodai',
    title: '高等代数 · 期末模拟卷', markdown: '# 标题\n\n正文 $x^2$。',
    apiKey: 'sk-secret', token: 'dsh-secret', entries: [{ secret: 1 }]
  };
  const token = await rt.shareEncodePayload(payload);
  const out = await rt.shareDecodePayload('paper', token);
  assert.equal(out.kind, 'paper');
  assert.equal(out.subject, 'gaodai');
  assert.ok(out.markdown.includes('$x^2$'));
  assert.equal('apiKey' in out, false);
  assert.equal('token' in out, false);
  assert.equal('entries' in out, false);
  await assert.rejects(() => rt.shareDecodePayload('bank', token), /类型不一致/);
});

test('share validation rejects bad versions and empty notebook payloads', async () => {
  const rt = shareRuntime();
  assert.throws(() => rt.shareValidatePayload({ v: 2, kind: 'bank', markdown: 'x' }, 'bank'), /版本不兼容/);
  assert.throws(() => rt.shareValidatePayload({ v: 1, kind: 'notebook', pages: [] }, 'notebook'), /没有可显示/);
  assert.throws(() => rt.shareValidatePayload({ v: 1, kind: 'bank', markdown: '   ' }, 'bank'), /没有内容/);
});

test('share toolbar offers both bank and entry destinations for a question', () => {
  const rt = shareRuntime();
  rt.attr = (v) => String(v == null ? '' : v);
  const bank = rt.shareToolbarHtml({ kind: 'bank', data: { id: 'GE-B1' } });
  assert.match(bank, /data-share-target="bank"/);
  assert.match(bank, /data-share-target="entry"/);
  assert.match(bank, /加入我的错题本/);
  const entry = rt.shareToolbarHtml({ kind: 'entry', data: { id: 'e1' } });
  assert.match(entry, /data-share-target="entry"/);
  assert.match(entry, /data-share-target="bank"/);
  assert.match(entry, /加入我的题库/);
  const empty = rt.shareToolbarHtml({ kind: 'entry' });
  assert.equal(empty.includes('data-act="share-import"'), false, 'missing payload must not offer import actions');
  assert.match(empty, /data-act="share-go-home"/);
});

test('share links are self-contained and wired into every requested surface', () => {
  const share = read('src/js/05-share.js');
  for (const token of ['#/share/', 'sharePackText', 'shareUnpackText', 'shareDisplayMarkdown', 'sharePaperMarkdown', 'shareExamMarkdown', 'shareBuildNotebook']) {
    assert.ok(share.includes(token), 'share module missing ' + token);
  }
  assert.equal(share.includes('payload.apiKey'), false, 'share payload must never carry API keys');
  const rt = shareRuntime();
  assert.deepEqual(JSON.parse(JSON.stringify(rt.shareSafeData({ apiKey: 'sk-secret', token: 'dsh-secret', question: '题干', nested: { secret: 'x', answer: 'y' } }))), { question: '题干', nested: { answer: 'y' } });
  assert.ok(share.includes("location.protocol || '') === 'file:'"), 'file:// pages must refuse to mint a fake cross-device link');
  assert.ok(share.includes('pages.slice(0, 40)'), 'notebook links must cap pages');
  const init = read('src/js/90-init.js');
  assert.ok(init.includes("parts[0] === 'share'") && init.includes('shareLoad(parts[1]'), 'share route must load from hash');
  assert.ok(init.includes('shareEntryLink'), 'legacy entry copy-link must create a real share link');
  assert.ok(read('src/js/30-library.js').includes('data-share-kind="bank"'), 'bank entries need share buttons');
  assert.ok(read('src/js/30-library.js').includes('data-share-kind="template"'), 'templates need share buttons');
  assert.ok(read('src/js/49-notes.js').includes('data-share-kind="notebook"'), 'notebooks need share buttons');
  assert.ok(read('src/js/51-knowledge.js').includes('data-share-kind="kb"'), 'knowledge notes need share buttons');
  assert.ok(read('src/js/59-exam.js').includes('data-share-kind="exam"'), 'exam history needs share buttons');
  assert.ok(read('src/js/60-paper-edit.js').includes('data-share-kind="paper"'), 'papers need share buttons');
  const shell = read('src/js/15-shell.js');
  assert.ok(shell.includes("state.activeView !== 'share' && typeof examAccessLocked === 'function'"), 'share route must bypass the exam lock');
});

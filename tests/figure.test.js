'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const box = { window: {}, document: {}, console };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/js/07-figure.js'), 'utf8') + ';globalThis.F={figureCompile,figureSvg,figureNormalize,figureHtml};', box);
const F = box.F;

test('figure expression parser supports implicit products and rejects names', () => {
  assert.strictEqual(F.figureCompile('2x+1')(3), 7);
  assert.strictEqual(F.figureCompile('(x+1)(x-1)')(2), 3);
  assert.ok(Math.abs(F.figureCompile('sin(x)')(Math.PI / 2) - 1) < 1e-9);
  assert.ok(Math.abs(F.figureCompile('-x^2')(2) + 4) < 1e-9);
  assert.throws(() => F.figureCompile('alert(1)'));
  assert.throws(() => F.figureCompile('x sin(x)'));
});

test('figure renderer escapes labels and never emits script tags', () => {
  const spec = F.figureNormalize({ view: { xmin: -2, xmax: 2, ymin: -2, ymax: 2 }, objects: [
    { kind: 'point', x: 0, y: 0, label: '<img src=x onerror=alert(1)>' },
    { kind: 'function', expr: 'x^2', domain: [-1, 1] }
  ] });
  const svg = F.figureSvg(spec, { width: 400, height: 300 });
  assert.ok(svg.includes('&lt;img'));
  assert.ok(!svg.includes('<script'));
  assert.ok(!svg.includes('<img'));
  assert.ok(!svg.includes('<foreignObject'));
  assert.ok(svg.includes('&lt;img'));
  assert.ok(svg.includes('<path'));
});

test('figure fill values are whitelisted and cannot break out of the attribute', () => {
  const bad = F.figureNormalize({ view: { xmin: -2, xmax: 2, ymin: -2, ymax: 2 }, objects: [
    { kind: 'polygon', points: [[0, 0], [1, 0], [0, 1]], fill: '"/><img src=x onerror="window.__pwned=1"><polygon fill="' }
  ] });
  assert.equal(bad.objects[0].fill, undefined, '非法 fill 应被删除');
  const svg = F.figureSvg(bad, { width: 400, height: 300 });
  assert.equal(svg.includes('<img'), false, 'fill 不得注入 img 标签');
  assert.equal(svg.includes('__pwned'), false, 'fill 不得注入事件属性');
  assert.ok(svg.includes('fill="rgba(161,75,46,0.10)"'), '非法 fill 应回退到安全默认色');
  const ok = F.figureNormalize({ objects: [{ kind: 'polygon', points: [[0, 0], [1, 1]], fill: 'rgba(20,30,40,0.5)' }] });
  assert.equal(ok.objects[0].fill, 'rgba(20,30,40,0.5)', '合法 rgba 应保留');
  const badRgba = F.figureNormalize({ objects: [{ kind: 'area', top: 'x', fill: 'rgba(1,2,3,0.5);background:url(x)' }] });
  assert.equal(badRgba.objects[0].fill, undefined, '带分号的伪 rgba 应被删除');
});

test('bank figures exist, carry captions and match the cited equations', () => {
  const figs = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/bank-figures.json'), 'utf8'));
  const ids = {};
  for (const f of ['bank-algebra.json', 'bank-analysis.json', 'bank-geometry.json', 'bank-western.json']) {
    const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data', f), 'utf8'));
    (bank.items || []).forEach((it) => { ids[it.id] = true; });
  }
  for (const id of Object.keys(figs)) {
    if (id.startsWith('_')) continue;
    assert.ok(ids[id], id + ' 不在题库');
    for (const slot of ['question', 'solution']) {
      if (!figs[id][slot]) continue;
      assert.ok(figs[id][slot].caption, id + '.' + slot + ' 缺图注');
      assert.ok(figs[id][slot].objects.length > 0, id + '.' + slot + ' 空图');
      const svg = F.figureSvg(F.figureNormalize(figs[id][slot]), { width: 720, height: 480 });
      assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'), id + '.' + slot + ' 渲染失败');
      assert.ok(!/NaN|undefined/.test(svg), id + '.' + slot + ' 含 NaN/undefined');
      assert.ok(!svg.includes('<script') && !svg.includes('<foreignObject'), id + '.' + slot + ' 含不安全节点');
    }
  }
  const rot = (c, x, y) => {
    const co = Math.cos(c.rot || 0), si = Math.sin(c.rot || 0);
    return [c.cx + (x - c.cx) * co - (y - c.cy) * si, c.cy + (x - c.cx) * si + (y - c.cy) * co];
  };
  const residual = (id, objIndex, fn) => {
    const c = figs[id].question.objects[objIndex];
    let max = 0;
    for (const t of [-1.5, -1, 0, 1, 1.5]) {
      for (const s of [1, -1]) {
        const p = rot(c, c.cx + s * c.rx * Math.cosh(t), c.cy + c.ry * Math.sinh(t));
        max = Math.max(max, Math.abs(fn(p[0], p[1])));
      }
    }
    return max;
  };
  assert.ok(residual('GE-TX250', 0, (x, y) => 6 * x * y + 8 * y * y - 12 * x - 26 * y + 11) < 0.01);
  const e = figs['GE-TX232'].question.objects[0];
  let max = 0;
  for (let a = 0; a < 6.28; a += 0.2) {
    const p = rot(e, e.cx + e.rx * Math.cos(a), e.cy + e.ry * Math.sin(a));
    max = Math.max(max, Math.abs(5 * p[0] * p[0] + 4 * p[0] * p[1] + 2 * p[1] * p[1] - 24 * p[0] - 12 * p[1] + 18));
  }
  assert.ok(max < 0.01);
  assert.strictEqual(F.figureCompile('x^3/(2*(1+x)^2)')(-3), -3.375);
  assert.strictEqual(F.figureCompile('x*(1-x)')(0.5), 0.25);
});

test('figure entry points are wired into bank, entry, paper, exam, share and settings', () => {
  const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  assert.ok(read('src/js/30-library.js').includes("figureBankHtml(it.id, 'question')"));
  assert.ok(read('src/js/30-library.js').includes("figureBankHtml(it.id, 'solution')"));
  assert.ok(read('src/js/40-editor.js').includes('insert-entry-figure'));
  assert.ok(read('src/js/40-editor.js').includes('figure-tutorial-reset'));
  assert.ok(read('src/js/60-paper-edit.js').includes('finalPaperPrepareFigureImages'));
  assert.ok(read('src/js/59-exam.js').includes('q.questionFigure'));
  assert.ok(read('src/js/05-share.js').includes('payload.questionFigure'));
  assert.ok(read('src/js/90-init.js').includes('figureInsertEntry'));
});

test('3D surface renderer projects a real mesh without NaN or scripts', () => {
  const spec = F.figureNormalize({ view: { xmin: -3, xmax: 3, ymin: -3, ymax: 3 }, grid: false, axes: false, caption: '抛物面', objects: [
    { kind: 'surface3d', expr: 'x^2+y^2', urange: [-2, 2], vrange: [-2, 2], mesh: 16, label: 'z = x^2 + y^2' }
  ] });
  const svg = F.figureSvg(spec, { width: 640, height: 480 });
  assert.ok((svg.match(/<path/g) || []).length >= 2);
  assert.ok(svg.includes('z = x^2 + y^2'));
  assert.ok(!/NaN|undefined/.test(svg));
  assert.ok(!svg.includes('<script') && !svg.includes('<foreignObject'));
});

test('notes and knowledge notes expose figure editors and keep figures on save', () => {
  const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const notes = read('src/js/49-notes.js');
  assert.ok(notes.includes('note-insert-figure'));
  assert.ok(notes.includes('function noteInsertFigure'));
  assert.ok(notes.includes('figureToPngDataUrl(spec, 1200, 800)'));
  const kb = read('src/js/51-knowledge.js');
  assert.ok(kb.includes('kbInsertFigure'));
  assert.ok(kb.includes('kbRemoveFigure'));
  assert.ok(kb.includes('note.figures'));
  assert.ok(read('src/js/90-init.js').includes("case 'note-insert-figure'"));
  assert.ok(read('src/js/90-init.js').includes("case 'kb-insert-figure'"));
});

test('AI entry and exam generation deduplicate normalised questions', () => {
  const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const ai = read('src/js/45-ai.js');
  assert.ok(ai.includes('function aiQuestionKey'));
  assert.ok(ai.includes('function aiFindDuplicateEntry'));
  assert.ok(ai.includes('aiFindDuplicateEntry(e.subject, e.question)'));
  const exam = read('src/js/59-exam.js');
  assert.ok(exam.includes('function finalExamQuestionsSimilar'));
  assert.ok(exam.includes('seen.some(function (k) { return finalExamQuestionsSimilar(k, fp); })'));
  assert.ok(exam.includes('var collected = [], seen = [], attempts = 0;'));
});

test('share payloads carry importable data and import into the matching library', () => {
  const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const share = read('src/js/05-share.js');
  assert.ok(share.includes('payload.data = it'));
  assert.ok(share.includes('payload.data = t'));
  assert.ok(share.includes('payload.data = p'));
  assert.ok(share.includes('function shareSafeData'));
  assert.ok(share.includes('p.data = shareSafeData(payload.data)'));
  assert.ok(share.includes('function shareImportCurrent'));
  assert.ok(share.includes("state.userTemplates[subject]"));
  assert.ok(share.includes("state.finalExam.papers.unshift(data)"));
  assert.ok(share.includes("state.knowledgeNotes.push(data)"));
  assert.ok(read('src/js/90-init.js').includes("case 'share-import'"));
});

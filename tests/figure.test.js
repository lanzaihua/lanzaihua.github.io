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

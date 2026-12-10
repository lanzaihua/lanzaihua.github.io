'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const KEY = 'sanke-cuotiben-v1';
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

function runtime(raw) {
  const values = new Map(raw === undefined ? [] : [[KEY, raw]]);
  const subjects = JSON.parse(read('src/data/seed.json')).subjects;
  const ctx = { console, Date, Set, Map, Intl, URL, Blob, setTimeout: () => 0, clearTimeout() {},
    location: { hostname: 'localhost', protocol: 'https:', hash: '', pathname: '/', search: '' },
    localStorage: { getItem(k) { return values.get(k) ?? null; }, setItem(k, v) { values.set(k, v); } },
    window: { addEventListener() {}, __SEED__: { subjects }, __BANKS__: {}, __PAGES__: true },
    document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return null; }, body: { appendChild() {} } } };
  vm.createContext(ctx);
  vm.runInContext(read('src/js/00-chapters.js') + '\n' + read('src/js/00-core.js'), ctx);
  ctx.toast = () => {};
  return { ctx, values, run(file) { vm.runInContext(read('src/js/' + file), ctx); } };
}

test('backup keeps content block keys while stripping only known credentials', () => {
  const r = runtime(JSON.stringify({ entries: { gaodai: [{ id: 'keep', blocks: [] }], shufen: [], jieji: [], xijing: [] }, prefs: { theme: 'auto' } }));
  r.run('40-editor.js');
  r.ctx.state.entries.gaodai[0].blocks = [{ key: 'original', title: '原题', md: '题干' }, { key: 'standard', title: '标准解答', md: '解：' }];
  r.ctx.state.prefs.apiNoticeDismissed = true;
  r.ctx.state.ai = { apiKey: 'sk-secret', model: 'x' };
  r.ctx.state.sync = { token: 'sync-secret' };
  const safe = r.ctx.backupSafeState();
  assert.equal(safe.entries.gaodai[0].blocks[0].key, 'original');
  assert.equal(safe.entries.gaodai[0].blocks[1].key, 'standard');
  assert.equal(safe.prefs.apiNoticeDismissed, true);
  assert.equal(safe.ai.apiKey, undefined);
  assert.equal(safe.sync.token, undefined);
  const libs = r.ctx.backupSafeLibraries({ templates: [{ key: 'T-01-01', title: '模板' }], apiKey: 'x' });
  assert.equal(libs.templates[0].key, 'T-01-01');
  assert.equal(libs.apiKey, undefined);
});

test('entry and bank lookup by id uses getElementById instead of unsafe selectors', () => {
  const files = ['src/js/20-entries.js', 'src/js/30-library.js', 'src/js/40-editor.js', 'src/js/45-ai.js', 'src/js/50-entry-notes.js', 'src/js/90-init.js'];
  for (const file of files) {
    const src = read(file);
    assert.equal(/qs\('#(?:entry|bank|tpl)-'\s*\+/.test(src), false, file + ' 仍有未转义的 id 选择器');
  }
  assert.match(read('src/js/20-entries.js'), /getElementById\('entry-' \+ entryId\)/);
});

test('cancelling a review checkpoint asks before deleting later checkpoints', () => {
  const src = read('src/js/20-entries.js');
  assert.match(src, /取消打卡会清除后续记录/);
  assert.match(src, /后面已完成的[\s\S]{0,40}个复习节点/);
  assert.match(src, /toggleReview\(entryId, day, true, rating, subject\)/);
});

test('the review date preview follows the real schedule without recording a check-in', () => {
  const { ctx } = runtime();
  const entry = {
    id: 'review-preview',
    date: '2026-10-01T09:00:00+08:00',
    stars: 3,
    review: {},
    blocks: []
  };
  const [first, next] = ctx.reviewPlanKeys(entry);
  const checkedAt = Date.parse('2026-12-08T09:00:00+08:00');
  const before = JSON.stringify(entry);
  const shown = ['again', 'hard', 'good', 'easy'].map(rating => {
    const predicted = ctx.reviewNextAtAfterRating(entry, first, rating, checkedAt);
    const rated = {
      ...entry,
      review: { [first]: true },
      reviewAt: { [first]: new Date(checkedAt).toISOString() },
      reviewRating: { [first]: rating }
    };
    assert.equal(predicted, ctx.reviewDayAvailableAt(rated, next));
    return predicted;
  });
  assert.equal(shown[0], checkedAt + 86400000);
  assert.ok(shown[2] < shown[3]);
  assert.equal(ctx.reviewNextAtAfterRating(entry, ctx.reviewPlanKeys(entry).at(-1), 'good', checkedAt), null);
  assert.equal(JSON.stringify(entry), before);
});

test('error labels retain subject-specific and imported tags without duplicate or blank values', () => {
  const { ctx } = runtime();
  assert.ok(ctx.errorTypesFor('jieji').includes('公式'));
  assert.ok(ctx.errorTypesFor('shufen').includes('条件'));
  const entry = { errorTypes: [' 公式 ', '公式', '历史自定义', ' ', null, ctx.ENTRY_ERRORS_UNLABELED] };
  assert.deepEqual(Array.from(ctx.entryErrorTypes(entry)), ['公式', '历史自定义', ctx.ENTRY_ERRORS_UNLABELED]);
  assert.notEqual(ctx.entryErrorFilterKey('all'), 'all');
  assert.notEqual(ctx.entryErrorFilterKey(ctx.ENTRY_ERRORS_UNLABELED), ctx.ENTRY_ERRORS_UNLABELED);
  assert.equal(entry.errorTypes.length, 6);
});
test('storage overflow shows a persistent banner and blocks silent writes', () => {
  const core = read('src/js/00-core.js');
  assert.match(core, /storageGuardBanner/);
  assert.match(core, /STORAGE_GUARD_CHARS/);
  assert.match(core, /beforeunload/);
  const notes = read('src/js/49-notes.js');
  assert.match(notes, /function noteImageFits/);
  assert.match(notes, /if \(!noteImageFits\(/);
  const css = read('src/styles.css');
  assert.match(css, /\.storage-guard-banner\s*\{/);
});

test('paper DOCX includes options and full solutions, not only the answer', () => {
  const { Blob, TextEncoder, Uint8Array, DataView } = globalThis;
  const ctx = { console, Date, Math, JSON, Blob, TextEncoder, Uint8Array, DataView, Array, Object, String, Number, RegExp, Set, Map,
    window: { innerWidth: 1200, print() {} },
    document: { addEventListener() {}, querySelector() { return null; }, createElement() { return { style: {}, setAttribute() {}, remove() {}, click() {} }; }, body: { appendChild() {} } },
    state: { activeSubject: 'gaodai' }, SUBJECTS: [{ id: 'gaodai', name: '高等代数' }], SUBJ_BY_ID: { gaodai: { id: 'gaodai', name: '高等代数' } },
    toast() {}, qs() { return null; }, esc(s) { return String(s); }, attr(s) { return String(s); }, renderMarkdown(s) { return s; }, markDirty() {}, nowIso() { return '2026-11-15T00:00:00+08:00'; }, normalizeStars(x) { return x || 3; }, entryTitle() { return ''; }, findEntry() { return null; }, bankOf() { return []; }, aiConfigReady() { return false; }, setTimeout() {}, clearTimeout() {}, location: { hash: '' }, URL: { createObjectURL() { return ''; }, revokeObjectURL() {} } };
  vm.createContext(ctx);
  vm.runInContext(read('src/js/58-final.js'), ctx);
  const xml = ctx.finalPaperDocxDocumentXml({ title: '测试卷', duration: 120, items: [
    { score: 3, title: '选择题', question: '若 x^2=1，则 x=（ ）', answer: '±1', correct: 'B', options: [{ key: 'A', text: '1' }, { key: 'B', text: '±1' }, { key: 'C', text: '0' }, { key: 'D', text: '-1' }], standardSolution: '解：由 x^2=1 得 x=±1。', detailedAnalysis: '直接开平方。', points: ['开平方'], pitfalls: ['漏负根'] },
    { score: 7, title: '证明题', question: '证明 1+1=2。', answer: '证明成立', options: [], standardSolution: '证明：由自然数定义可得。', detailedAnalysis: '按定义展开。', points: ['自然数定义'], pitfalls: ['循环论证'] }
  ] });
  for (const t of ['A．', 'B．', 'C．', 'D．', '参考答案与解析', '标准解答：', '详细解析：', '解题要点：', '易错点：']) assert.equal(xml.includes(t), true, 'DOCX 缺少 ' + t);
  assert.equal(/&(?!(amp|lt|gt|quot|apos);)/.test(xml), false, 'DOCX XML 存在非法裸 &');
});

test('paper DOCX renders relation symbols and does not duplicate answer letters', () => {
  const { Blob, TextEncoder, Uint8Array, DataView } = globalThis;
  const ctx = { console, Date, Math, JSON, Blob, TextEncoder, Uint8Array, DataView, Array, Object, String, Number, RegExp, Set, Map,
    window: { innerWidth: 1200, print() {} },
    document: { addEventListener() {}, querySelector() { return null; }, createElement() { return { style: {}, setAttribute() {}, remove() {}, click() {} }; }, body: { appendChild() {} } },
    state: { activeSubject: 'gaodai' }, SUBJECTS: [{ id: 'gaodai', name: '高等代数' }], SUBJ_BY_ID: { gaodai: { id: 'gaodai', name: '高等代数' } },
    toast() {}, qs() { return null; }, esc(s) { return String(s); }, attr(s) { return String(s); }, renderMarkdown(s) { return s; }, markDirty() {}, nowIso() { return '2026-11-15T00:00:00+08:00'; }, normalizeStars(x) { return x || 3; }, entryTitle() { return ''; }, findEntry() { return null; }, bankOf() { return []; }, aiConfigReady() { return false; }, setTimeout() {}, clearTimeout() {}, location: { hash: '' }, URL: { createObjectURL() { return ''; }, revokeObjectURL() {} } };
  vm.createContext(ctx);
  vm.runInContext(read('src/js/58-final.js'), ctx);
  assert.equal(ctx.finalDocxLatexToText('f\\mid g 且 g\\mid f'), 'f∣ g 且 g∣ f');
  assert.equal(ctx.finalDocxLatexToText('f\\mid g').includes('mid'), false, '\\mid 不应残留为文本 mid');
  assert.equal(ctx.finalDocxLatexToText('A\\subseteq B'), 'A⊆ B');
  assert.equal(ctx.finalDocxLatexToText('\\deg r<\\deg g'), 'deg r<deg g', '\\deg 不应渲染成 ° 前缀');
  var nested = ctx.finalDocxLatexToText('\\frac{x-\\sqrt{x^2-a^2}}{x}');
  assert.equal(/\\frac|\\sqrt/.test(nested), false, '嵌套分式与根式不能残留 LaTeX 命令');
  assert.equal(nested.includes('√'), true, '嵌套根式应转成 √');
  assert.equal(ctx.finalDocxLatexToText('\\frac\\pi4'), 'π/4', '\\frac\\pi4 应转成 π/4');
  assert.equal(ctx.finalDocxLatexToText('\\sqrt[3]{1+x}').includes('∛'), true, '立方根应转成 ∛');
  assert.equal(ctx.finalDocxLatexToText('a\\ne 0'), 'a≠ 0', '\\ne 应转成 ≠');
  assert.equal(ctx.finalDocxLatexToText('\\mathscr{A}\\alpha=0').includes('mathscr'), false, '\\mathscr 不应残留');
  assert.equal(ctx.finalDocxLatexToText('\\sqrt\\pi').includes('sqrt'), false, '\\sqrt\\pi 应转成根式');
  assert.equal(ctx.finalDocxLatexToText('\\sqrt3x').includes('sqrt'), false, '\\sqrt3x 应转成根式');
  assert.equal(ctx.finalDocxLatexToText('\\dfrac{(-1)^{n-1}}{n}').includes('dfrac'), false, '嵌套分式不应残留');
  assert.equal(ctx.finalDocxLatexToText('x\\leftrightarrow y').includes('rightarrow'), false, '\\leftrightarrow 不应被拆成 rightarrow');
  assert.equal(ctx.finalDocxLatexToText('x\\leftrightarrow y'), 'x↔ y');
  assert.equal(ctx.finalDocxLatexToText('\\varphi').includes('varphi'), false, '\\varphi 应转成 φ');
  assert.equal(ctx.finalDocxLatexToText('\\binom n{n-1}').includes('binom'), false, '组合数不应残留');
  assert.equal(ctx.finalDocxLatexToText('P^{s+t}').includes('s+t'), true, '多字符上标不能只保留加号');
  assert.equal(ctx.finalDocxLatexToText('a\\dots b').includes('\u0307'), false, '\\dots 不应被误读成 \\dot');
  assert.equal(ctx.finalDocxLatexToText('\\Big(x\\Big)').includes('Big'), false, '\\Big 应清除');
  assert.equal(ctx.finalDocxLatexToText('\\overline{\\lambda}').includes('overline'), false, '\\overline 不应残留');
  assert.equal(ctx.finalDocxLatexToText('D_k=2D_{k-1}'), 'Dₖ=2Dₖ₋₁', '三对角行列式的 k 下标应转成 Unicode 下标');
  assert.equal(ctx.finalDocxLatexToText('D_k').includes('_'), false, '单字母 k 下标不应残留下划线');
  const xml = ctx.finalPaperDocxDocumentXml({ title: '测试卷', duration: 120, items: [
    { score: 3, title: '选择题', question: '下列说法正确的是（ ）', answer: 'B．正确项', correct: 'B', options: [{ key: 'A', text: '错项一' }, { key: 'B', text: '正确项' }, { key: 'C', text: '错项二' }, { key: 'D', text: '错项三' }], standardSolution: '解：\n\n因为定义如此。', detailedAnalysis: '按定义判断。' }
  ] });
  assert.equal(xml.includes('答案：B．正确项'), true, '答案字母应只出现一次');
  assert.equal(xml.includes('B．B．'), false, '答案字母重复');
  assert.equal(/解：<w:br\/><w:br\/>/.test(xml), false, '“解：”后不应有空行');
});


test('build removes stale debug pages and service worker avoids unbounded query caches', () => {
  const build = read('build.js');
  assert.ok(build.includes("['matrix-test.html', 'matrix-test-2.html']"));
  assert.ok(build.includes("if (!splitBanks)"));
  const sw = read('src/static/sw.js');
  assert.ok(sw.includes('const cacheable'));
  assert.ok(sw.includes('url.origin + url.pathname'));
  assert.ok(!sw.includes("cache.put(req, copy)"));
  assert.ok(sw.includes("event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.put(key, copy); })"), 'cache.put 必须绑定 waitUntil');
  assert.ok(sw.includes("cache.add('./index.html')"), 'install 失败时必须至少缓存首页');
  assert.ok(build.includes('/<\\!--/g'), 'build 必须转义 HTML 注释开头');
  assert.ok(build.includes('/\\u2028/g') && build.includes('/\\u2029/g'), 'build 必须转义行分隔符');
  const notes = read('src/js/49-notes.js');
  assert.ok(notes.includes('NOTE_COLORS.some(function (c) { return c.color === it.color; })'), '笔记颜色必须走白名单');
  const paper = read('src/js/60-paper-edit.js');
  assert.ok(paper.includes('^data:(image\\/(?:png|jpeg|jpg|webp|gif));base64$'), 'DOCX 图片 data URL 必须限制 MIME');
  assert.ok(paper.includes('try { bin = atob(parts[1]); } catch (e) { return null; }'), '损坏 base64 必须安全返回');
});

test('long titles, notes editor and wide formulas stay inside phone and tablet viewports', () => {
  const css = read('src/styles.css');
  assert.ok(css.includes('.entry-title, .entry-titlewrap, .entry-title * { overflow-wrap: anywhere !important'), 'entry titles must wrap anywhere');
  assert.ok(css.includes('.main { width: 100% !important; max-width: 100% !important; margin-left: 0 !important'), 'mobile main must stretch, not shrink-to-fit');
  assert.ok(css.includes('.math-tail:has(.is-wide)'), 'wide formula tails must be allowed to wrap');
});

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const ROOT = path.resolve(__dirname, '..');
const CODE = fs.readFileSync(path.join(ROOT, 'src/js/51-knowledge.js'), 'utf8');
const TAX = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/final-plan-knowledge.json'), 'utf8'));
const SEED = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/seed.json'), 'utf8'));

function load(notes, extra) {
  extra = extra || {};
  const ui = { kbGraphSel: 'n1' };
  const box = {
    console: console,
    window: { __FINAL_PLAN_KNOWLEDGE__: TAX },
    state: { knowledgeNotes: notes },
    ui: ui,
    SUBJECTS: SEED.subjects,
    SUBJ_BY_ID: Object.fromEntries(SEED.subjects.map(s => [s.id, s])),
    esc: s => String(s == null ? '' : s),
    attr: s => String(s == null ? '' : s)
  };
  Object.assign(box, extra);
  vm.createContext(box);
  vm.runInContext(CODE, box);
  return box;
}

const base = [
  { id: 'n1', title: '特征值与特征向量', body: '高等代数 第七章 线性变换。特征值与特征向量的定义；相似矩阵有相同特征多项式。 #高等代数', updatedAt: '1' },
  { id: 'n2', title: '相似矩阵', body: '高等代数 第七章 线性变换。相似 B=X^{-1}AX，特征值与特征向量相同。 #高等代数', updatedAt: '2' },
  { id: 'n3', title: '行列式', body: '高等代数 第二章 行列式。n 级行列式与代数余子式。', updatedAt: '3' },
  { id: 'n4', title: '需求价格弹性', body: '西方经济学 第一章 需求、供给和均衡价格。需求价格弹性与总收益。', updatedAt: '4' },
  { id: 'n5', title: '今天的晚饭', body: '番茄炒蛋，先热锅再放油。和课程无关。', updatedAt: '5' }
];

test('knowledge graph keeps only verifiable relations and one subject per note', () => {
  const box = load(base);
  const model = box.kbGraphModel();
  const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
  assert.equal(model.edges.length, 1);
  const e = model.edges[0];
  assert.deepEqual([e.a.note.id, e.b.note.id].sort(), ['n1', 'n2']);
  assert.equal(e.kind, 'point');
  assert.ok(e.reasons.some(r => r.label.includes('特征值与特征向量')));
  assert.ok(e.reasons.some(r => r.label.includes('第七章 线性变换')));
  assert.equal(byId.n1.a.chapters.length, 1);
  assert.equal(byId.n1.a.chapters[0].chapter, '第七章 线性变换');
  assert.equal(byId.n3.a.chapters[0].chapter, '第二章 行列式');
  assert.equal(byId.n4.a.subject, 'xijing');
  assert.equal(byId.n5.a.points.length, 0);
  assert.equal(byId.n5.a.tags.length, 0);
  assert.equal(byId.n5.degree, 0);
});

test('explicit links are directed and common tags create evidence', () => {
  const notes = [
    { id: 'a', title: 'A', body: '见 [[B]]。 #共同', updatedAt: '1' },
    { id: 'b', title: 'B', body: '正文。 #共同', updatedAt: '2' },
    { id: 'c', title: 'C', body: '另一条正文。 #共同', updatedAt: '3' }
  ];
  const box = load(notes);
  const model = box.kbGraphModel();
  const link = model.edges.find(e => e.kinds.link);
  assert.ok(link);
  assert.equal(link.directed, 1);
  assert.ok(link.reasons.some(r => r.label.includes('A → B')));
  const tags = model.edges.filter(e => e.kinds.tag && e !== link);
  assert.equal(tags.length, 2);
  assert.ok(tags.every(e => e.reasons.some(r => r.label.includes('同标签 #共同'))));
});

test('detail renders readable formulas and lists evidence', () => {
  const box = load(base);
  const model = box.kbGraphModel();
  const html = box.kbGraphDetailHtml(model);
  assert.ok(html.includes('特征值与特征向量'));
  assert.ok(html.includes('det'));
  assert.ok(!html.includes('\\det'));
  assert.ok(!html.includes('\\mathscr'));
  assert.ok(html.includes('kb-graph-rel-list'));
  assert.ok(html.includes('关系依据'));
});

test('knowledge view exposes graph mode and gateable structure', () => {
  assert.ok(CODE.includes('function viewKnowledge()'));
  assert.ok(CODE.includes('data-act="kb-graph"'));
  assert.ok(CODE.includes('kbGraphHtml()'));
  const css = fs.readFileSync(path.join(ROOT, 'src/styles.css'), 'utf8');
  for (const token of ['.kb-graph-toolbar', '.kb-graph-canvas-wrap', '.kb-graph-rel-list', '.kb-graph-facts', '@media (max-width: 760px)']) {
    assert.ok(css.includes(token), token);
  }
});

test('long relation summaries stay horizontal instead of one character per line', () => {
  const css = fs.readFileSync(path.join(ROOT, 'src/styles.css'), 'utf8');
  const rule = css.match(/\.kb-graph-rel-list li\.kb-graph-more[^{]*\{[^}]*\}/);
  assert.ok(rule, 'long relation summary rule');
  assert.ok(rule[0].includes('display: block'));
  assert.ok(rule[0].includes('width: 100%'));
  assert.ok(rule[0].includes('grid-column: 1 / -1'));
  assert.ok(rule[0].includes('white-space: normal'));
  assert.ok(CODE.includes("class=\"kb-graph-more\""));
});

test('dense graphs keep a readable number of edges per note', () => {
  const notes = [];
  for (let i = 0; i < 15; i++) {
    notes.push({ id: 'd' + i, title: '同章笔记 ' + i, body: '高等代数 第七章 线性变换。特征值与特征向量。 #共同', updatedAt: String(i) });
  }
  const box = load(notes);
  const model = box.kbGraphModel();
  assert.ok(model.edges.length <= 45, 'too many edges: ' + model.edges.length);
  const degree = {};
  model.edges.forEach(e => {
    assert.ok(!e.kinds.link);
    degree[e.a.note.id] = (degree[e.a.note.id] || 0) + 1;
    degree[e.b.note.id] = (degree[e.b.note.id] || 0) + 1;
  });
  Object.keys(degree).forEach(id => assert.ok(degree[id] <= 3, id + ' degree ' + degree[id]));
});

test('subject-wide tags alone do not create relations', () => {
  const box = load([
    { id: 'a', title: 'A', body: '高等代数内容。 #高等代数', updatedAt: '1' },
    { id: 'b', title: 'B', body: '另一段高等代数内容。 #高等代数', updatedAt: '2' }
  ]);
  const model = box.kbGraphModel();
  assert.equal(model.edges.length, 0);
  assert.equal(model.nodes[0].a.tags.length, 1);
});

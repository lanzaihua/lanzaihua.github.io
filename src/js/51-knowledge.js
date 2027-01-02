/* =========================================================
   51-knowledge — Obsidian-style Markdown knowledge base
   ========================================================= */
function kbNotes() {
  if (!Array.isArray(state.knowledgeNotes)) state.knowledgeNotes = [];
  return state.knowledgeNotes;
}

function kbEnsure() {
  var list = kbNotes();
  if (!state.kbSeeded) {
    if (!list.length) {
      var now = nowIso();
      list.push({ id: 'kb-welcome', title: '欢迎使用笔记库', createdAt: now, updatedAt: now,
        body: '# 欢迎使用笔记库\n\n这是你的本地 Markdown 知识笔记。内容只保存在本机浏览器，并随 JSON 备份一起导出。\n\n- 双链：[[错题复习法]]\n- 标签：#笔记库 #开始\n\n点右上角「新建知识笔记」开始；输入 &#91;&#91;标题&#93;&#93; 可以连接到另一条笔记。' });
      list.push({ id: 'kb-review', title: '错题复习法', createdAt: now, updatedAt: now,
        body: '## 一条错题怎么复习\n\n1. 当天只看标准解答与模板。\n2. 按 1–5 星难度生成 20–32 个复习节点，按录入和上一节点时间解锁，遮住答案重做。\n3. 做对同模板变式，再标「已掌握」。\n\n相关：[[欢迎使用笔记库]]、[[公式与推导]]\n\n#复习 #方法' });
      list.push({ id: 'kb-formula', title: '公式与推导', createdAt: now, updatedAt: now,
        body: '## 公式卡片\n\n公式不是用来背的，而是用来判断下一步往哪走。\n\n把容易忘的公式、适用条件和一条反例放在一起。\n\n相关：[[错题复习法]]\n\n#公式 #推导' });
    }
    state.kbSeeded = true;
    markDirty();
  }
  if (!ui.kbId || !kbNotes().some(function (n) { return n.id === ui.kbId; })) ui.kbId = kbNotes()[0] ? kbNotes()[0].id : '';
}

function kbCurrent() {
  var hit = kbNotes().filter(function (n) { return n.id === ui.kbId; })[0];
  return hit || kbNotes()[0] || null;
}

function kbFindTitle(title) {
  var key = String(title || '').trim().toLowerCase();
  if (!key) return null;
  return kbNotes().filter(function (n) { return String(n.title || '').trim().toLowerCase() === key; })[0] || null;
}

function kbLinksOf(body) {
  var out = [], re = /\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, m;
  while ((m = re.exec(String(body || '')))) {
    var title = String(m[1] || '').trim();
    if (title && out.indexOf(title) < 0) out.push(title);
  }
  return out;
}

function kbTagsOf(body) {
  var out = [], re = /(^|[\s(（])#([^\s#，。；;:：!?！？、()（）\[\]【】]+)/g, m;
  while ((m = re.exec(String(body || '')))) {
    var tag = String(m[2] || '').trim();
    if (tag && out.indexOf(tag) < 0) out.push(tag);
  }
  return out;
}

function kbAllTags() {
  var counts = {};
  kbNotes().forEach(function (n) { kbTagsOf(n.body).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
  return Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); }).map(function (t) { return { tag: t, count: counts[t] }; });
}

function kbBacklinks(note) {
  if (!note) return [];
  var key = String(note.title || '').trim().toLowerCase();
  return kbNotes().filter(function (n) {
    return n.id !== note.id && kbLinksOf(n.body).some(function (t) { return String(t).trim().toLowerCase() === key; });
  });
}

function kbFiguresHtml(note, editable) {
  var figs = note && Array.isArray(note.figures) ? note.figures : [];
  if (!figs.length) return editable ? '<div class="kb-figures-empty">还没有配图。可以插入函数图像、几何图形或示意图。</div>' : '';
  return '<div class="kb-figures' + (editable ? ' is-editable' : '') + '">' + figs.map(function (f) {
    var fig = f && (f.spec || f);
    if (!fig || typeof figureHtml !== 'function') return '';
    return '<figure class="kb-figure">' + figureHtml(fig, { caption: '' }) +
      (editable ? '<button class="btn btn-xs btn-danger kb-figure-del" data-act="kb-remove-figure" data-id="' + attr(f.id || '') + '" type="button">删除配图</button>' : '') + '</figure>';
  }).join('') + '</div>';
}

function kbPreviewHtml(note) {
  var html = renderMarkdown(note && note.body || '');
  html = html.replace(/\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, function (m, title, label) {
    var hit = kbFindTitle(title);
    return '<button type="button" class="kb-wikilink' + (hit ? '' : ' is-missing') + '" data-act="kb-link" data-title="' + attr(String(title || '').trim()) + '">' + esc(String(label || title || '').trim()) + '</button>';
  });
  return html + kbFiguresHtml(note, false);
}

function kbInsertFigure() {
  var n = kbCurrent();
  if (!n) return;
  if (typeof figureOpenEditor !== 'function') { toast('图形板尚未加载，请刷新页面后再试'); return; }
  figureOpenEditor(null, {
    onSave: function (spec) {
      if (!n.figures) n.figures = [];
      n.figures.push({ id: 'fig-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6), spec: spec });
      n.updatedAt = nowIso();
      markDirty();
      render();
      toast('图形已加入知识笔记');
    }
  });
}

function kbRemoveFigure(id) {
  var n = kbCurrent();
  if (!n || !Array.isArray(n.figures)) return;
  n.figures = n.figures.filter(function (f) { return String(f.id || '') !== String(id || ''); });
  n.updatedAt = nowIso();
  markDirty();
  render();
  toast('已删除配图');
}

function kbFiltered() {
  var q = String(ui.kbQuery || '').trim().toLowerCase(), tag = String(ui.kbTag || '').trim();
  return kbNotes().filter(function (n) {
    var hay = (n.title + '\n' + n.body).toLowerCase();
    if (q && hay.indexOf(q) < 0) return false;
    if (tag && kbTagsOf(n.body).indexOf(tag) < 0) return false;
    return true;
  });
}

function kbOpen(id) {
  kbFlushPending();
  ui.noteKb = true; ui.noteLibrary = false; ui.kbGraph = false; ui.kbId = id;
  if (typeof setHash === 'function') setHash('#/notes/kb');
  render();
}

function kbNew() {
  var n = { id: 'kb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6), title: '未命名笔记 ' + (kbNotes().length + 1), body: '', createdAt: nowIso(), updatedAt: nowIso() };
  kbNotes().push(n); state.kbSeeded = true; ui.noteKb = true; ui.noteLibrary = false; ui.kbId = n.id; ui.kbPreview = false; ui.kbGraph = false;
  markDirty();
  if (typeof setHash === 'function') setHash('#/notes/kb');
  render();
  setTimeout(function () { var el = qs('#kbTitle'); if (el) { el.focus(); el.select(); } }, 60);
}

function kbBack() {
  kbFlushPending();
  ui.noteKb = false; ui.noteLibrary = true;
  if (typeof setHash === 'function') setHash('#/notes');
  render();
}

function kbDelete(id) {
  var n = kbNotes().filter(function (x) { return x.id === id; })[0];
  if (!n) return;
  confirmDialog('要删除这条知识笔记吗？', '「' + (n.title || '未命名笔记') + '」会从笔记库中移除，且无法恢复。', function () {
    state.knowledgeNotes = kbNotes().filter(function (x) { return x.id !== id; });
    if (ui.kbId === id) ui.kbId = kbNotes()[0] ? kbNotes()[0].id : '';
    markDirty(); render(); toast('已删除知识笔记');
  }, true);
}

function kbOpenLink(title) {
  var hit = kbFindTitle(title);
  if (hit) { kbOpen(hit.id); return; }
  var n = { id: 'kb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6), title: String(title || '未命名笔记').trim(), body: '', createdAt: nowIso(), updatedAt: nowIso() };
  kbNotes().push(n); state.kbSeeded = true; markDirty(); kbOpen(n.id); toast('已创建「' + n.title + '」');
}

var kbSaveTimer = null;
var kbSaveGeneration = 0, kbWritePending = false, kbWriteUnconfirmed = false;
function kbHasUnconfirmedSave() { return kbSaveTimer !== null || kbWritePending || kbWriteUnconfirmed; }
function kbSavedText() {
  if (kbSaveTimer !== null || kbWritePending) return '正在保存…';
  if (kbWriteUnconfirmed || storageUnsaved || storageRecoveryBlocked) return '尚未保存，请保留页面';
  return '已保存';
}
function kbRefreshSavedText() {
  var status = qs('#kbSaved'); if (status) status.textContent = kbSavedText();
}
function kbQueueSave() {
  var n = kbCurrent(); if (!n) return;
  n.updatedAt = nowIso();
  kbSaveGeneration++;
  if (kbSaveTimer !== null) clearTimeout(kbSaveTimer);
  kbSaveTimer = setTimeout(kbFlushPending, 500);
  kbRefreshSavedText();
}
function kbFlushPending() {
  if (kbSaveTimer === null) return;
  clearTimeout(kbSaveTimer); kbSaveTimer = null;
  var generation = ++kbSaveGeneration;
  kbWritePending = true;
  var ok = markDirty();
  var confirmation = lastLocalSaveConfirmed;
  kbRefreshSavedText();
  return Promise.resolve(ok && confirmation).catch(function(){return false;}).then(function(saved){
    if (generation !== kbSaveGeneration) return;
    kbWritePending = false;
    kbWriteUnconfirmed = saved !== true || storageUnsaved || storageRecoveryBlocked;
    kbRefreshSavedText();
  });
}

function kbSidebarHtml() {
  var list = kbFiltered();
  var all = kbNotes();
  var tags = kbAllTags().slice(0, 14);
  var items = list.map(function (n) {
    return '<button class="kb-list-item' + (n.id === ui.kbId ? ' is-on' : '') + '" data-act="kb-note" data-id="' + attr(n.id) + '" data-search="' + attr((n.title + ' ' + n.body + ' ' + kbTagsOf(n.body).join(' ')).toLowerCase()) + '" type="button">' +
      '<span class="kb-list-title">' + esc(n.title || '未命名笔记') + '</span>' +
      '<span class="kb-list-meta">' + kbLinksOf(n.body).length + ' 链接 · ' + kbTagsOf(n.body).length + ' 标签</span></button>';
  }).join('');
  return '<aside class="kb-sidebar">' +
    '<label class="kb-search"><span class="sr-only">搜索知识笔记</span><input id="kbSearch" type="search" value="' + attr(ui.kbQuery) + '" placeholder="搜索标题 / 正文 / 标签"></label>' +
    '<div class="kb-side-head"><span>笔记</span><span>' + list.length + ' / ' + all.length + '</span></div>' +
    '<div class="kb-list" id="kbList">' + (items || '<p class="kb-empty-line">没有匹配的笔记</p>') + '</div>' +
    '<div class="kb-tags"><div class="kb-side-head"><span>标签</span><span>' + tags.length + '</span></div>' +
      (tags.length ? tags.map(function (t) { return '<button class="kb-tag' + (ui.kbTag === t.tag ? ' is-on' : '') + '" data-act="kb-tag" data-tag="' + attr(t.tag) + '" type="button">#' + esc(t.tag) + ' <b>' + t.count + '</b></button>'; }).join('') : '<p class="kb-empty-line">正文里输入 #标签</p>') +
    '</div></aside>';
}

function kbEditorHtml(note) {
  if (!note) return '<section class="kb-main kb-empty"><h2>还没有知识笔记</h2><p>新建一条 Markdown 知识笔记，开始用 [[双链]] 组织复习。</p><button class="btn btn-primary" data-act="kb-new" type="button">新建知识笔记</button></section>';
  var preview = ui.kbPreview;
  var backs = kbBacklinks(note);
  var tags = kbTagsOf(note.body);
  var body = preview
    ? '<article class="kb-preview md">' + kbPreviewHtml(note) + '</article>'
    : '<textarea id="kbBody" class="kb-editor" spellcheck="false" placeholder="Markdown；用 [[标题]] 创建双链，#标签 归类。">' + esc(note.body || '') + '</textarea>';
  var linkChips = kbLinksOf(note.body).map(function (t) {
    var hit = kbFindTitle(t);
    return '<button class="kb-chip kb-link-chip' + (hit ? '' : ' is-missing') + '" data-act="kb-link" data-title="' + attr(t) + '" type="button">[[' + esc(t) + ']]</button>';
  }).join('');
  var backHtml = backs.length ? backs.map(function (n) { return '<button class="kb-backlink" data-act="kb-note" data-id="' + attr(n.id) + '" type="button">' + esc(n.title) + '</button>'; }).join('') : '<span class="kb-empty-line">还没有反向链接</span>';
  var tagHtml = tags.map(function (t) { return '<button class="kb-chip" data-act="kb-tag" data-tag="' + attr(t) + '" type="button">#' + esc(t) + '</button>'; }).join('');
  return '<section class="kb-main">' +
    '<div class="kb-editor-head"><input id="kbTitle" class="kb-title-input" value="' + attr(note.title || '未命名笔记') + '" aria-label="笔记标题" placeholder="笔记标题">' +
      '<div class="kb-head-actions"><button class="btn btn-xs" data-act="share" data-share-kind="kb" data-share-id="' + attr(note.id) + '" type="button">复制链接</button><button class="btn btn-xs" data-act="kb-insert-figure" type="button">插入图形</button><button class="btn btn-xs" data-act="kb-mode" type="button">' + (preview ? '编辑' : '预览') + '</button><button class="btn btn-xs btn-danger" data-act="kb-delete" data-id="' + attr(note.id) + '" type="button">删除</button></div></div>' +
    '<div class="kb-editor-meta"><span id="kbSaved" role="status">' + esc(kbSavedText()) + '</span><span>' + String(note.body || '').length + ' 字符</span><span>' + esc(timeAgo(note.updatedAt)) + '</span></div>' +
    '<div class="kb-editor-body">' + body + '</div>' +
    (preview ? '' : '<div class="kb-figures-wrap"><div class="kb-detail-label">配图</div>' + kbFiguresHtml(note, true) + '</div>') +
    '<div class="kb-detail-row"><div><span class="kb-detail-label">双链</span><div class="kb-chips">' + (linkChips || '<span class="kb-empty-line">输入 [[标题]] 连接另一条笔记</span>') + '</div></div>' +
      '<div><span class="kb-detail-label">标签</span><div class="kb-chips">' + (tagHtml || '<span class="kb-empty-line">输入 #标签 归类</span>') + '</div></div></div>' +
    '<div class="kb-backlinks"><span class="kb-detail-label">反向链接</span><div class="kb-chips">' + (backHtml || '<span class="kb-empty-line">还没有反向链接</span>') + '</div></div>' +
  '</section>';
}

var KB_GRAPH = { tax: null, cache: null, layout: null, view: { k: 1, x: 0, y: 0 }, hover: '', resizeBound: false };
var KB_GRAPH_STOP = {
  '我们': 1, '你们': 1, '他们': 1, '可以': 1, '这个': 1, '那个': 1, '就是': 1, '不是': 1, '没有': 1, '一个': 1,
  '以及': 1, '如果': 1, '因为': 1, '所以': 1, '但是': 1, '然后': 1, '进行': 1, '通过': 1, '需要': 1, '注意': 1,
  '方法': 1, '问题': 1, '公式': 1, '结论': 1, '定理': 1, '定义': 1, '性质': 1, '计算': 1, '证明': 1, '例题': 1,
  '题目': 1, '笔记': 1, '内容': 1, '相关': 1, '使用': 1, '时候': 1, '这些': 1, '那些': 1, '什么': 1, '怎么': 1,
  '如何': 1, '比较': 1, '其中': 1, '对于': 1, '关于': 1, '根据': 1, '得到': 1, '一定': 1, '所有': 1, '每个': 1,
  '还有': 1, '并且': 1, '或者': 1, '而是': 1, '不会': 1, '可能': 1, '应该': 1, '必须': 1, '看作': 1, '称为': 1
};
var KB_GRAPH_GENERIC_TAGS = { '笔记': 1, '开始': 1, '复习': 1, '方法': 1, '公式': 1, '推导': 1 };
var KB_GRAPH_GENERIC_POINTS = { '矩阵': 1, '向量': 1, '函数': 1, '极限': 1, '方程': 1, '曲线': 1, '曲面': 1, '平面': 1, '直线': 1, '空间': 1, '变换': 1, '线性': 1, '等价': 1, '相似': 1, '特征': 1, '需求': 1, '供给': 1, '弹性': 1, '成本': 1, '市场': 1, '价格': 1, '效用': 1, '积分': 1, '导数': 1, '级数': 1, '排列': 1, '坐标': 1, '基': 1 };

function kbGraphNorm(s) {
  return String(s == null ? '' : s).toLowerCase()
    .replace(/[\s\u3000，。；：、！？（）()《》“”‘’"'·,.;:!?<>\[\]{}]/g, '');
}

function kbGraphReadable(text) {
  var greek = { lambda:'λ', alpha:'α', beta:'β', gamma:'γ', delta:'δ', epsilon:'ε', varepsilon:'ε', theta:'θ', mu:'μ', pi:'π', sigma:'σ', phi:'φ', omega:'ω', Delta:'Δ', Omega:'Ω', infty:'∞', cdot:'·', times:'×', pm:'±', le:'≤', ge:'≥', ne:'≠', approx:'≈', to:'→', rightarrow:'→', Rightarrow:'⇒', sum:'Σ', prod:'Π', int:'∫', sqrt:'√', det:'det', dim:'dim', ker:'ker' };
  return String(text == null ? '' : text)
    .replace(/\\([a-zA-Z]+)/g, function (m, name) { return greek[name] != null ? greek[name] : ''; })
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function kbGraphPointAliases(name) {
  var raw = String(name == null ? '' : name).trim();
  var noParen = raw.replace(/（[^）]*）|\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  var out = [], seen = {};
  function add(v) {
    v = String(v == null ? '' : v).trim();
    var k = kbGraphNorm(v);
    if (!k || k.length < 2 || seen[k]) return;
    if (/^[a-z]{1,3}$/.test(k)) return;
    if (k.length === 2 && KB_GRAPH_GENERIC_POINTS[k]) return;
    seen[k] = 1; out.push(k);
  }
  add(raw);
  add(noParen);
  (noParen.match(/[\u4e00-\u9fa5]{3,}/g) || []).forEach(add);
  var only = noParen.match(/^[\u4e00-\u9fa5]{2}$/);
  if (only && !KB_GRAPH_GENERIC_POINTS[only[0]]) add(only[0]);
  return out;
}

function kbGraphTaxonomy() {
  if (KB_GRAPH.tax) return KB_GRAPH.tax;
  var pack = (typeof window !== 'undefined' && window.__FINAL_PLAN_KNOWLEDGE__) || {};
  var subs = (pack && pack.subjects) || {};
  var points = [], chapters = [], bySubject = {};
  Object.keys(subs).forEach(function (sid) {
    var sub = subs[sid] || {};
    var info = { id: sid, name: (typeof SUBJ_BY_ID !== 'undefined' && SUBJ_BY_ID[sid] && SUBJ_BY_ID[sid].name) || sid, book: sub.book || '', chapters: [] };
    bySubject[sid] = info;
    (sub.chapters || []).forEach(function (ch) {
      var c = { subject: sid, chapter: String(ch.chapter || ''), no: Number(ch.chapterNo) || 0, points: [] };
      chapters.push(c); info.chapters.push(c);
      (ch.points || []).forEach(function (p) {
        var pt = { subject: sid, chapter: c.chapter, name: String(p.name || ''), section: String(p.section || ''), source: String(p.source || ''), aliases: kbGraphPointAliases(p.name) };
        points.push(pt); c.points.push(pt);
      });
    });
  });
  KB_GRAPH.tax = { points: points, chapters: chapters, bySubject: bySubject, subjects: Object.keys(subs) };
  return KB_GRAPH.tax;
}

function kbGraphPlain(note) {
  return String((note && note.title) || '') + '\n' + String((note && note.body) || '')
    .replace(/!\[[^\]]*\](\([^)]*\))/g, ' ')
    .replace(/\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, ' $1 $2 ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_~]+/g, ' ');
}

function kbGraphTerms(text, title) {
  var clean = String(text || '').toLowerCase().replace(/[^\u4e00-\u9fa5a-z0-9]+/g, ' ');
  var counts = {};
  function add(term, weight) {
    if (!term || term.length < 2 || KB_GRAPH_STOP[term]) return;
    counts[term] = (counts[term] || 0) + (weight || 1);
  }
  clean.split(/\s+/).forEach(function (run) {
    (run.match(/[\u4e00-\u9fa5]+/g) || []).forEach(function (s) {
      for (var n = 2; n <= 3; n++) for (var i = 0; i + n <= s.length; i++) add(s.slice(i, i + n), 1);
    });
    (run.match(/[a-z][a-z0-9]{2,}/g) || []).forEach(function (w) { add(w, 1); });
  });
  var titleText = String(title || '').toLowerCase().replace(/[^\u4e00-\u9fa5a-z0-9]+/g, ' ');
  (titleText.match(/[\u4e00-\u9fa5]+/g) || []).forEach(function (s) {
    for (var n = 2; n <= 3; n++) for (var i = 0; i + n <= s.length; i++) add(s.slice(i, i + n), 2);
  });
  var out = {};
  Object.keys(counts).forEach(function (k) { out[k] = 1 + Math.log(counts[k]); });
  return out;
}

function kbGraphCosine(a, b) {
  var dot = 0, na = 0, nb = 0;
  Object.keys(a).forEach(function (k) { na += a[k] * a[k]; if (b[k]) dot += a[k] * b[k]; });
  Object.keys(b).forEach(function (k) { nb += b[k] * b[k]; });
  if (!na || !nb) return 0;
  return dot / Math.sqrt(na * nb);
}

function kbGraphAnalyzeNote(note, tax) {
  var plain = kbGraphPlain(note);
  var key = kbGraphNorm(plain);
  var tags = kbTagsOf(note.body || '');
  var pointHits = [], subjScore = {};
  function bump(sid, n) { subjScore[sid] = (subjScore[sid] || 0) + n; }
  (tax.points || []).forEach(function (p) {
    var best = 0;
    p.aliases.forEach(function (a) {
      if (a.length >= 2 && key.indexOf(a) >= 0 && a.length > best) best = a.length;
    });
    if (best) { pointHits.push({ point: p, score: best }); bump(p.subject, 1 + Math.min(2, best / 5)); }
  });
  var chapters = [];
  (tax.chapters || []).forEach(function (c) {
    var ck = kbGraphNorm(c.chapter);
    if (ck && key.indexOf(ck) >= 0) { chapters.push(c); bump(c.subject, 3); }
  });
  if (typeof SUBJECTS !== 'undefined') {
    SUBJECTS.forEach(function (s) {
      var nm = kbGraphNorm(s.name), sh = kbGraphNorm(s.short);
      if (nm && key.indexOf(nm) >= 0) bump(s.id, 4);
      if (sh && sh.length >= 2 && key.indexOf(sh) >= 0) bump(s.id, 1.5);
    });
  }
  var subject = '', subjectScore = 0;
  Object.keys(subjScore).forEach(function (sid) {
    if (subjScore[sid] > subjectScore) { subjectScore = subjScore[sid]; subject = sid; }
  });
  if (subject) {
    pointHits = pointHits.filter(function (h) { return h.point.subject === subject; });
    chapters = chapters.filter(function (c) { return c.subject === subject; });
  }
  var seenPoint = {};
  var points = pointHits.filter(function (h) {
    var k = h.point.subject + '|' + h.point.name;
    if (seenPoint[k]) return false;
    seenPoint[k] = 1; return true;
  }).sort(function (a, b) { return b.score - a.score || b.point.name.length - a.point.name.length; }).slice(0, 12);
  if (subject) {
    points.forEach(function (h) {
      if (h.point.subject !== subject) return;
      var exists = chapters.some(function (c) { return c.subject === subject && c.chapter === h.point.chapter; });
      if (!exists) {
        var found = (tax.chapters || []).filter(function (c) { return c.subject === subject && c.chapter === h.point.chapter; })[0];
        if (found) chapters.push(found);
      }
    });
  }
  var seenChapter = {};
  chapters = chapters.filter(function (c) {
    var k = c.subject + '|' + c.chapter;
    if (seenChapter[k]) return false;
    seenChapter[k] = 1; return true;
  }).sort(function (a, b) { return a.no - b.no; });
  return {
    note: note, plain: plain, key: key, tags: tags, points: points, chapters: chapters,
    subject: subject, subjectScore: (subject ? (subjScore[subject] || 0) : 0), terms: kbGraphTerms(plain, note.title)
  };
}

function kbGraphPrimaryKind(e) {
  if (e.kinds.link) return 'link';
  if (e.kinds.point) return 'point';
  if (e.kinds.tag) return 'tag';
  if (e.kinds.chapter) return 'chapter';
  return 'text';
}

function kbGraphModel(force) {
  var notes = kbNotes();
  var sig = notes.map(function (n) {
    return [n.id, n.updatedAt || '', String(n.title || '').length, String(n.body || '').length].join(':');
  }).join('|');
  if (!force && KB_GRAPH.cache && KB_GRAPH.cache.sig === sig) return KB_GRAPH.cache.model;
  var tax = kbGraphTaxonomy();
  var analyses = notes.map(function (n) { return kbGraphAnalyzeNote(n, tax); });
  var model = { nodes: [], edges: [], analyses: analyses, counts: { link: 0, tag: 0, point: 0, chapter: 0, text: 0 }, sig: sig, pointHits: 0 };
  if (!analyses.length) { KB_GRAPH.cache = { sig: sig, model: model }; return model; }
  var edgeMap = {}, byTitle = {};
  analyses.forEach(function (a) { if (a.note.title) byTitle[kbGraphNorm(a.note.title)] = a; });
  function addEdge(a, b, kind, label, weight) {
    if (!a || !b || a === b) return null;
    var key = [a.note.id, b.note.id].sort().join('|');
    var e = edgeMap[key];
    if (!e) {
      e = { a: a, b: b, weight: 0, reasons: [], kinds: {}, links: [] };
      edgeMap[key] = e; model.edges.push(e);
    }
    var rk = kind + '|' + label;
    if (!e.reasons.some(function (r) { return r.kind + '|' + r.label === rk; })) {
      e.reasons.push({ kind: kind, label: label });
    }
    e.kinds[kind] = 1;
    e.weight += weight;
    return e;
  }
  analyses.forEach(function (a) {
    kbLinksOf(a.note.body || '').forEach(function (title) {
      var b = byTitle[kbGraphNorm(title)];
      if (b && b !== a) {
        var e = addEdge(a, b, 'link', '双链：' + (a.note.title || '未命名') + ' → ' + (b.note.title || '未命名'), 3);
        if (e) e.links.push({ from: a.note.id, to: b.note.id });
      }
    });
  });
  function buckets(items, keyFn, kind, labelFn, weightFn) {
    var map = {};
    items.forEach(function (a) {
      (a._bucket || []).forEach(function (v) {
        var k = keyFn(v);
        if (!k) return;
        (map[k] = map[k] || []).push({ a: a, v: v });
      });
    });
    Object.keys(map).forEach(function (k) {
      var list = map[k];
      for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
        if (list[i].a === list[j].a) continue;
        addEdge(list[i].a, list[j].a, kind, labelFn(list[i].v, list[j].v), weightFn(list[i].v, list[j].v));
      }
    });
  }
  function usefulTag(tag) {
    var k = kbGraphNorm(tag);
    if (!k || k.length < 2 || KB_GRAPH_GENERIC_TAGS[tag]) return false;
    if (typeof SUBJECTS !== 'undefined' && SUBJECTS.some(function (s) {
      return kbGraphNorm(s.name) === k || kbGraphNorm(s.short) === k;
    })) return false;
    return true;
  }
  analyses.forEach(function (a) { a._bucket = a.tags.filter(usefulTag).slice(0, 4); });
  buckets(analyses, function (t) { return t; }, 'tag', function (t) { return '同标签 #' + t; }, function (t) { return KB_GRAPH_GENERIC_TAGS[t] ? 0.9 : 1.3; });
  analyses.forEach(function (a) { a._bucket = a.points.slice(0, 3); });
  buckets(analyses, function (h) { return h.point.subject + '|' + h.point.name; }, 'point', function (h) { return '同知识点「' + kbGraphReadable(h.point.name) + '」'; }, function (h) { return 1.4 + Math.min(1.4, h.score / 5); });
  analyses.forEach(function (a) { a._bucket = a.chapters.slice(0, 2); });
  buckets(analyses, function (c) { return c.subject + '|' + c.chapter; }, 'chapter', function (c) { return '同章「' + c.chapter + '」'; }, function () { return 1.2; });
  if (analyses.length <= 160) {
    for (var i = 0; i < analyses.length; i++) for (var j = i + 1; j < analyses.length; j++) {
      var a = analyses[i], b = analyses[j];
      if (!a.subject || a.subject !== b.subject) continue;
      if (a.key.length < 60 || b.key.length < 60) continue;
      var shared = 0;
      Object.keys(a.terms).forEach(function (k) { if (b.terms[k]) shared++; });
      if (shared < 5) continue;
      var sim = kbGraphCosine(a.terms, b.terms);
      if (sim >= 0.42) addEdge(a, b, 'text', '正文相近 ' + Math.round(sim * 100) + '%', 0.8 + sim);
    }
  }
  var graphNodeCount = analyses.length;
  if (graphNodeCount > 6) {
    var graphDegree = {}, graphKeep = [];
    var graphCap = graphNodeCount > 12 ? 3 : 4;
    var graphScore = function (e) { return (e.kinds.link ? 1000 : 0) + (e.kinds.point ? 100 : 0) + (e.kinds.text ? 50 : 0) + (e.kinds.tag ? 20 : 0) + (e.kinds.chapter ? 10 : 0) + e.weight; };
    model.edges.slice().sort(function (x, y) { return graphScore(y) - graphScore(x); }).forEach(function (e) {
      var da = graphDegree[e.a.note.id] || 0, db = graphDegree[e.b.note.id] || 0;
      if (!e.kinds.link && (da >= graphCap || db >= graphCap)) return;
      graphKeep.push(e); graphDegree[e.a.note.id] = da + 1; graphDegree[e.b.note.id] = db + 1;
    });
    model.edges = graphKeep;
  }
  model.edges.forEach(function (e) {
    e.kind = kbGraphPrimaryKind(e);
    var dirs = e.links.map(function (l) { return l.from === e.a.note.id ? 1 : -1; });
    e.directed = dirs.length && dirs.every(function (d) { return d === dirs[0]; }) ? dirs[0] : 0;
    Object.keys(e.kinds).forEach(function (k) { model.counts[k]++; });
    e.weight = Math.round(e.weight * 10) / 10;
  });
  model.pointHits = analyses.reduce(function (n, a) { return n + a.points.length; }, 0);
  var degree = {};
  model.edges.forEach(function (e) { degree[e.a.note.id] = (degree[e.a.note.id] || 0) + 1; degree[e.b.note.id] = (degree[e.b.note.id] || 0) + 1; });
  model.nodes = analyses.map(function (a) {
    var d = degree[a.note.id] || 0;
    return { id: a.note.id, a: a, title: a.note.title || '未命名笔记', degree: d, r: 7 + Math.min(7, Math.sqrt(d) * 2.2) };
  });
  model.nodes.forEach(function (n) { delete n.a._bucket; });
  KB_GRAPH.cache = { sig: sig, model: model };
  return model;
}

function kbGraphFact(label, value) {
  return '<span class="kb-graph-fact"><b>' + esc(label) + '</b>' + (value ? value : '<i>未识别</i>') + '</span>';
}

function kbGraphDetailHtml(model) {
  var node = model.nodes.filter(function (n) { return n.id === ui.kbGraphSel; })[0] || model.nodes[0];
  if (!node) return '<div class="kb-graph-detail-empty">还没有知识笔记。</div>';
  ui.kbGraphSel = node.id;
  var a = node.a;
  var subject = a.subject ? ((typeof SUBJ_BY_ID !== 'undefined' && SUBJ_BY_ID[a.subject] && SUBJ_BY_ID[a.subject].name) || a.subject) : '';
  var chapterText = a.chapters.filter(function (c) { return c.subject === a.subject; }).map(function (c) { return c.chapter; }).join('、');
  var pointText = a.points.slice(0, 4).map(function (h) { return esc(kbGraphReadable(h.point.name)); }).join('、');
  var tagText = a.tags.map(function (t) { return '#' + t; }).join(' ');
  var rels = model.edges.filter(function (e) { return e.a === a || e.b === a; }).sort(function (x, y) { return y.weight - x.weight; });
  var relHtml = rels.slice(0, 10).map(function (e) {
    var other = e.a === a ? e.b : e.a;
    var why = e.reasons.map(function (r) { return r.label; }).join('；');
    return '<li><span class="kb-rel-node is-' + e.kind + '"></span><button class="kb-rel-title" data-act="kb-note" data-id="' + attr(other.note.id) + '" type="button">' + esc(other.note.title || '未命名笔记') + '</button><span class="kb-rel-why">' + esc(why) + '</span></li>';
  }).join('');
  if (!relHtml) relHtml = '<li class="kb-graph-no-rel">暂未发现可复核的关系。补上章节名、知识点或 <b>#标签</b> 后会出现在这里。</li>';
  else if (rels.length > 10) relHtml += '<li class="kb-graph-more">另有 ' + (rels.length - 10) + ' 条关系，图中按权重显示。</li>';
  return '<div class="kb-graph-detail-head"><div><span class="kb-graph-detail-kicker">当前节点</span><h3>' + esc(node.title) + '</h3></div><button class="btn btn-xs btn-primary" data-act="kb-note" data-id="' + attr(node.id) + '" type="button">打开笔记</button></div>' +
    '<div class="kb-graph-facts">' +
      kbGraphFact('科目', subject ? esc(subject) : '') +
      kbGraphFact('章节', chapterText ? esc(chapterText) : '') +
      kbGraphFact('知识点', pointText ? esc(pointText) : '') +
      kbGraphFact('标签', tagText ? esc(tagText) : '') +
    '</div>' +
    '<div class="kb-graph-rel-head"><span>关系依据</span><span>' + rels.length + ' 条</span></div>' +
    '<ul class="kb-graph-rel-list">' + relHtml + '</ul>';
}

function kbGraphHtml() {
  var model = kbGraphModel();
  if (!ui.kbGraphSel || !model.nodes.some(function (n) { return n.id === ui.kbGraphSel; })) ui.kbGraphSel = ui.kbId || (model.nodes[0] && model.nodes[0].id) || '';
  var c = model.counts;
  var legend = [
    ['link', '双链', c.link], ['point', '共同知识点', c.point], ['tag', '共同标签', c.tag],
    ['chapter', '同章', c.chapter], ['text', '正文相近', c.text]
  ].map(function (x) {
    return '<span class="kb-graph-legend-item is-' + x[0] + '"><i></i>' + x[1] + ' <b>' + x[2] + '</b></span>';
  }).join('');
  var subjDefs = [['gaodai', '高等代数'], ['shufen', '数学分析'], ['jieji', '解析几何'], ['xijing', '西方经济学']];
  var subjSeen = {}; model.nodes.forEach(function (n) { if (n.a.subject) subjSeen[n.a.subject] = 1; });
  var subjLegend = subjDefs.filter(function (x) { return subjSeen[x[0]]; }).map(function (x) {
    return '<span class="kb-graph-subject is-' + x[0] + '"><i></i>' + x[1] + '</span>';
  }).join('');
  return '<section class="kb-main kb-graph-main"><div class="kb-graph-head"><div><h2>关系图谱</h2>' +
    '<p>自动识别正文里的科目、章节、知识点、标签与正文要点；只有明确双链、共同知识点/标签/章节或高度相近的正文才连线，不做猜测。点节点看依据，双击打开笔记。</p></div>' +
    '<button class="btn btn-xs" data-act="kb-mode" type="button">返回编辑</button></div>' +
    '<div class="kb-graph-toolbar"><div class="kb-graph-stats"><b>' + model.nodes.length + '</b> 条笔记 · <b>' + model.edges.length + '</b> 条关系 · <b>' + model.pointHits + '</b> 个知识点命中</div>' +
      '<button class="btn btn-xs" id="kbGraphReset" type="button">重新排布</button></div>' +
    (subjLegend ? '<div class="kb-graph-subjects">' + subjLegend + '</div>' : '') +
    '<div class="kb-graph-legend">' + legend + '</div>' +
    '<div class="kb-graph-canvas-wrap"><canvas id="kbGraphCanvas" tabindex="0" aria-label="知识笔记关系图谱；点节点查看关系，双击打开笔记"></canvas></div>' +
    '<div class="kb-graph-detail" id="kbGraphDetail">' + kbGraphDetailHtml(model) + '</div></section>';
}

function viewKnowledge() {
  kbEnsure();
  var note = kbCurrent();
  return '<section class="page-head kb-page-head' + (ui.kbGraph ? ' kb-page-head-graph' : '') + '"><div><div class="page-kicker">笔记库 / KNOWLEDGE NOTE</div><h1 class="page-title">知识笔记</h1>' +
      '<p class="page-sub">Markdown · 双向链接 · 反向链接 · 标签 · 关系图谱；和手写笔记本放在同一个笔记库里。</p></div>' +
      '<div class="page-actions"><button class="btn" data-act="kb-back" type="button">返回笔记库</button>' +
      (ui.kbGraph ? '' : '<button class="btn" data-act="kb-graph" type="button">关系图谱</button>') +
      '<button class="btn btn-primary" data-act="kb-new" type="button">新建知识笔记</button></div></section>' +
    '<div class="kb-layout' + (ui.kbGraph ? ' kb-graph-mode' : '') + '">' + kbSidebarHtml() + (ui.kbGraph ? kbGraphHtml() : kbEditorHtml(note)) + '</div>';
}

function kbGraphSelect(id) {
  ui.kbGraphSel = id;
  var model = kbGraphModel();
  var detail = qs('#kbGraphDetail');
  if (detail) detail.innerHTML = kbGraphDetailHtml(model);
  kbDrawGraph();
}

function kbGraphEdgeColor(kind, vars) {
  if (kind === 'link') return vars.accent;
  if (kind === 'point') return vars.ok;
  if (kind === 'tag') return vars.warn;
  if (kind === 'chapter') return vars.line;
  return vars.muted;
}

function kbGraphLayout(model, W, H) {
  var nodes = model.nodes.map(function (n) { return { id: n.id, r: n.r, a: n.a, degree: n.degree, x: 0, y: 0 }; });
  if (!nodes.length) return { nodes: nodes, W: W, H: H, sig: model.sig };
  var seed = 2166136261;
  model.nodes.forEach(function (n) { for (var i = 0; i < n.id.length; i++) { seed ^= n.id.charCodeAt(i); seed = Math.imul(seed, 16777619) >>> 0; } });
  function rnd() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  var cx = W / 2, cy = H / 2, radius = Math.min(W, H) * 0.33;
  nodes.forEach(function (n, i) {
    var a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2 + (rnd() - 0.5) * 0.4;
    n.x = cx + Math.cos(a) * radius * (0.7 + rnd() * 0.5);
    n.y = cy + Math.sin(a) * radius * (0.7 + rnd() * 0.5);
  });
  var byId = {}; nodes.forEach(function (n) { byId[n.id] = n; });
  var pairs = model.edges.map(function (e) { return { a: byId[e.a.note.id], b: byId[e.b.note.id], w: e.weight }; }).filter(function (e) { return e.a && e.b; });
  var k = Math.sqrt((W * H) / Math.max(1, nodes.length)) * 0.52;
  for (var iter = 0; iter < 340; iter++) {
    var disp = {}; nodes.forEach(function (n) { disp[n.id] = { x: 0, y: 0 }; });
    for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
      var a = nodes[i], b = nodes[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.max(1, Math.hypot(dx, dy));
      var rep = (k * k) / d;
      var min = a.r + b.r + 24;
      if (d < min) rep += (min - d) * 0.9;
      var fx = (dx / d) * rep, fy = (dy / d) * rep;
      disp[a.id].x -= fx; disp[a.id].y -= fy; disp[b.id].x += fx; disp[b.id].y += fy;
    }
    pairs.forEach(function (e) {
      var dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.max(1, Math.hypot(dx, dy));
      var rest = Math.max(76, Math.min(170, 152 - e.w * 7));
      var f = (d - rest) * 0.018 * Math.min(2.2, e.w);
      var fx = (dx / d) * f, fy = (dy / d) * f;
      disp[e.a.id].x += fx; disp[e.a.id].y += fy; disp[e.b.id].x -= fx; disp[e.b.id].y -= fy;
    });
    nodes.forEach(function (n) {
      disp[n.id].x += (cx - n.x) * 0.008;
      disp[n.id].y += (cy - n.y) * 0.008;
      var len = Math.hypot(disp[n.id].x, disp[n.id].y), cap = 9;
      if (len > cap) { disp[n.id].x *= cap / len; disp[n.id].y *= cap / len; }
      n.x += disp[n.id].x; n.y += disp[n.id].y;
      n.x = Math.max(24, Math.min(W - 24, n.x));
      n.y = Math.max(24, Math.min(H - 24, n.y));
    });
  }
  var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  nodes.forEach(function (n) { minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x); minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y); });
  var pad = 66, bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY);
  var fit = Math.min(1, (W - pad * 2) / bw, (H - pad * 2) / bh);
  var ox = (W - bw * fit) / 2 - minX * fit, oy = (H - bh * fit) / 2 - minY * fit;
  nodes.forEach(function (n) { n.x = n.x * fit + ox; n.y = n.y * fit + oy; });
  return { nodes: nodes, W: W, H: H, sig: model.sig };
}

function kbGraphLabelLayout(ctx, nodes, W, H) {
  var placed = [], denseLabels = nodes.length > 60;
  var order = nodes.slice().sort(function (a, b) { return b.degree - a.degree || String(a.a.note.id).localeCompare(String(b.a.note.id)); });
  ctx.font = '11px system-ui, -apple-system, "Segoe UI", "Noto Sans SC", sans-serif';
  order.forEach(function (n) {
    if (denseLabels && n.id !== ui.kbGraphSel && n.degree < 5) return;
    var text = String(n.a.note.title || '未命名笔记').trim() || '未命名笔记';
    if (text.length > 14) text = text.slice(0, 13) + '…';
    var tw = ctx.measureText(text).width, bw = tw + 12, bh = 19;
    var cands = [
      [n.x - bw / 2, n.y + n.r + 7],
      [n.x - bw / 2, n.y - n.r - 7 - bh],
      [n.x + n.r + 7, n.y - bh / 2],
      [n.x - n.r - 7 - bw, n.y - bh / 2],
      [n.x - bw / 2, n.y + n.r + 24],
      [n.x - bw / 2, n.y - n.r - 24 - bh]
    ];
    for (var i = 0; i < cands.length; i++) {
      var box = { x: cands[i][0], y: cands[i][1], w: bw, h: bh };
      if (box.x < 8 || box.y < 8 || box.x + box.w > W - 8 || box.y + box.h > H - 8) continue;
      var hit = false;
      for (var j = 0; j < placed.length; j++) {
        var p = placed[j];
        if (box.x < p.x + p.w + 3 && box.x + box.w + 3 > p.x && box.y < p.y + p.h + 3 && box.y + box.h + 3 > p.y) { hit = true; break; }
      }
      if (hit) continue;
      for (var k = 0; k < nodes.length; k++) {
        var o = nodes[k];
        if (o === n) continue;
        var nx = Math.max(box.x, Math.min(o.x, box.x + box.w)), ny = Math.max(box.y, Math.min(o.y, box.y + box.h));
        if (Math.hypot(o.x - nx, o.y - ny) < o.r + 4) { hit = true; break; }
      }
      if (hit) continue;
      n.label = { text: text, box: box };
      placed.push(box);
      return;
    }
    if (n.id === ui.kbGraphSel || n.degree >= 4) {
      var fallback = { x: Math.max(8, Math.min(W - bw - 8, n.x - bw / 2)), y: Math.max(8, Math.min(H - bh - 8, n.y + n.r + 7)), w: bw, h: bh };
      n.label = { text: text, box: fallback };
      placed.push(fallback);
    }
  });
}

function kbDrawGraph(reset) {
  var canvas = qs('#kbGraphCanvas');
  if (!canvas) return;
  var host = canvas.parentNode;
  var W = Math.max(300, host.clientWidth - 2);
  var H = Math.max(360, Math.min(680, window.innerHeight * 0.62));
  var dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  var ctx = canvas.getContext('2d');
  var model = kbGraphModel();
  if (!KB_GRAPH.layout || KB_GRAPH.layout.sig !== model.sig || KB_GRAPH.layout.W !== W || KB_GRAPH.layout.H !== H || reset) {
    KB_GRAPH.layout = kbGraphLayout(model, W, H);
    if (reset) KB_GRAPH.view = { k: 1, x: 0, y: 0 };
  }
  var nodes = KB_GRAPH.layout.nodes;
  if (!nodes.length) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
  var byId = {}; nodes.forEach(function (n) { byId[n.id] = n; });
  var css = getComputedStyle(document.documentElement);
  var vars = {
    accent: (css.getPropertyValue('--accent') || '#b23a26').trim(),
    ok: (css.getPropertyValue('--ok') || '#2f6b4f').trim(),
    warn: (css.getPropertyValue('--warn') || '#9a5b2d').trim(),
    muted: (css.getPropertyValue('--muted') || '#6b7167').trim(),
    line: (css.getPropertyValue('--line-strong') || '#c7c0ae').trim(),
    ink: (css.getPropertyValue('--ink') || '#1d211c').trim(),
    surface: (css.getPropertyValue('--surface') || '#fffdf8').trim(),
    gaodai: (css.getPropertyValue('--gaodai') || '#2f6b4f').trim(),
    shufen: (css.getPropertyValue('--shufen') || '#33557f').trim(),
    jieji: (css.getPropertyValue('--jieji') || '#9a5b2d').trim(),
    xijing: (css.getPropertyValue('--xijing') || '#5c4b6b').trim()
  };
  var dense = nodes.length > 40;
  var v = KB_GRAPH.view;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(v.x, v.y); ctx.scale(v.k, v.k);
  var activeId = ui.kbGraphSel || ui.kbId;
  model.edges.forEach(function (e) {
    var a = byId[e.a.note.id], b = byId[e.b.note.id];
    if (!a || !b) return;
    var dx = b.x - a.x, dy = b.y - a.y, d = Math.max(1, Math.hypot(dx, dy));
    var ux = dx / d, uy = dy / d;
    var x1 = a.x + ux * (a.r + 2), y1 = a.y + uy * (a.r + 2);
    var x2 = b.x - ux * (b.r + 4), y2 = b.y - uy * (b.r + 4);
    var on = e.a.note.id === activeId || e.b.note.id === activeId || e.a.note.id === KB_GRAPH.hover || e.b.note.id === KB_GRAPH.hover;
    ctx.globalAlpha = on ? 0.95 : (dense ? (e.kind === 'text' ? 0.14 : 0.3) : (e.kind === 'text' ? 0.34 : 0.5));
    ctx.strokeStyle = kbGraphEdgeColor(e.kind, vars);
    ctx.lineWidth = on ? 2 : Math.max(1, Math.min(2.2, 0.9 + e.weight * 0.18));
    if (e.kind === 'text') ctx.setLineDash([4, 4]); else ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    if (e.directed) {
      var ax = e.directed > 0 ? x2 : x1, ay = e.directed > 0 ? y2 : y1;
      var bx = e.directed > 0 ? x1 : x2, by = e.directed > 0 ? y1 : y2;
      var ang = Math.atan2(ay - by, ax - bx), size = 6;
      ctx.setLineDash([]); ctx.fillStyle = kbGraphEdgeColor(e.kind, vars);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - Math.cos(ang - 0.5) * size, ay - Math.sin(ang - 0.5) * size); ctx.lineTo(ax - Math.cos(ang + 0.5) * size, ay - Math.sin(ang + 0.5) * size); ctx.closePath(); ctx.fill();
    }
  });
  ctx.globalAlpha = 1; ctx.setLineDash([]);
  nodes.forEach(function (n) {
    var active = n.id === activeId, hover = n.id === KB_GRAPH.hover;
    var r = n.r + (active ? 2.5 : 0) + (hover ? 1.5 : 0);
    if (active || hover) {
      ctx.beginPath(); ctx.arc(n.x, n.y, r + 6, 0, Math.PI * 2);
      ctx.globalAlpha = 0.18; ctx.fillStyle = vars.accent; ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
    ctx.fillStyle = active ? vars.accent : ((n.a.subject && vars[n.a.subject]) || vars.ink); ctx.fill();
    ctx.strokeStyle = vars.surface; ctx.lineWidth = 2; ctx.stroke();
  });
  nodes.forEach(function (n) { n.label = null; });
  kbGraphLabelLayout(ctx, nodes, W, H);
  nodes.forEach(function (n) {
    if (!n.label) return;
    var b = n.label.box;
    ctx.fillStyle = vars.surface; ctx.globalAlpha = 0.94;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(b.x, b.y, b.w, b.h, 4); else ctx.rect(b.x, b.y, b.w, b.h);
    ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = n.id === activeId ? vars.accent : vars.line; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = n.id === activeId ? vars.accent : vars.ink;
    ctx.font = '11px system-ui, -apple-system, "Segoe UI", "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(n.label.text, b.x + b.w / 2, b.y + b.h / 2 + 0.5);
  });
  ctx.restore();
  canvas.onpointerdown = function (ev) {
    var rect = canvas.getBoundingClientRect();
    KB_GRAPH.drag = { x: ev.clientX, y: ev.clientY, vx: v.x, vy: v.y, moved: false, id: null };
    var hit = kbGraphHit(canvas, nodes, ev.clientX - rect.left, ev.clientY - rect.top, v);
    if (hit) KB_GRAPH.drag.id = hit.id;
    canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId);
  };
  canvas.onpointermove = function (ev) {
    var rect = canvas.getBoundingClientRect();
    if (KB_GRAPH.drag) {
      var dx = ev.clientX - KB_GRAPH.drag.x, dy = ev.clientY - KB_GRAPH.drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) KB_GRAPH.drag.moved = true;
      if (KB_GRAPH.drag.moved) { v.x = KB_GRAPH.drag.vx + dx; v.y = KB_GRAPH.drag.vy + dy; kbDrawGraph(); }
      return;
    }
    var hit = kbGraphHit(canvas, nodes, ev.clientX - rect.left, ev.clientY - rect.top, v);
    var id = hit ? hit.id : '';
    if (id !== KB_GRAPH.hover) { KB_GRAPH.hover = id; canvas.style.cursor = id ? 'pointer' : 'grab'; kbDrawGraph(); }
  };
  canvas.onpointerup = function () {
    var drag = KB_GRAPH.drag; KB_GRAPH.drag = null;
    if (!drag || drag.moved) return;
    if (drag.id) kbGraphSelect(drag.id);
  };
  canvas.onpointercancel = function () { KB_GRAPH.drag = null; };
  canvas.onwheel = function (ev) {
    ev.preventDefault();
    var rect = canvas.getBoundingClientRect(), px = ev.clientX - rect.left, py = ev.clientY - rect.top;
    var old = v.k, next = Math.max(0.55, Math.min(2.4, old * (ev.deltaY < 0 ? 1.12 : 0.89)));
    v.x = px - (px - v.x) * (next / old);
    v.y = py - (py - v.y) * (next / old);
    v.k = next; kbDrawGraph();
  };
  canvas.ondblclick = function (ev) {
    var rect = canvas.getBoundingClientRect();
    var hit = kbGraphHit(canvas, nodes, ev.clientX - rect.left, ev.clientY - rect.top, v);
    if (hit) kbOpen(hit.a.note.id);
  };
  canvas.onkeydown = function (ev) { if (ev.key === 'Enter' && ui.kbGraphSel) kbOpen(ui.kbGraphSel); };
  var resetBtn = qs('#kbGraphReset');
  if (resetBtn) resetBtn.onclick = function () { KB_GRAPH.view = { k: 1, x: 0, y: 0 }; kbDrawGraph(true); };
  canvas.style.cursor = KB_GRAPH.hover ? 'pointer' : 'grab';
  if (!KB_GRAPH.resizeBound) {
    KB_GRAPH.resizeBound = true;
    window.addEventListener('resize', function () { if (qs('#kbGraphCanvas') && ui.kbGraph) kbDrawGraph(true); });
  }
}

function kbGraphHit(canvas, nodes, x, y, view) {
  var wx = (x - view.x) / view.k, wy = (y - view.y) / view.k;
  var best = null, bd = 22;
  nodes.forEach(function (n) {
    var d = Math.hypot(n.x - wx, n.y - wy);
    if (d < n.r + 10 && d < bd) { bd = d; best = n; }
  });
  return best;
}

function initKnowledgeView() {
  if (ui.kbGraph) { kbDrawGraph(); return; }
  var title = qs('#kbTitle');
  var body = qs('#kbBody');
  var search = qs('#kbSearch');
  if (title) title.oninput = function () {
    var n = kbCurrent(); if (!n) return;
    n.title = title.value; kbQueueSave();
    var item = qs('.kb-list-item[data-id="' + n.id + '"] .kb-list-title');
    if (item) item.textContent = n.title || '未命名笔记';
  };
  if (body) body.oninput = function () {
    var n = kbCurrent(); if (!n) return;
    n.body = body.value; kbQueueSave();
  };
  if (search) search.oninput = function () {
    ui.kbQuery = search.value;
    var q = search.value.trim().toLowerCase(), items = qsa('.kb-list-item'), shown = 0;
    items.forEach(function (el) {
      var hay = (el.getAttribute('data-search') || '').toLowerCase();
      var hit = !q || hay.indexOf(q) >= 0;
      el.hidden = !hit; if (hit) shown++;
    });
    var count = qs('.kb-side-head span:last-child');
    if (count) count.textContent = shown + ' / ' + kbNotes().length;
  };
}


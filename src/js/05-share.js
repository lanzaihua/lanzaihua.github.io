/* =========================================================
   05-share — 自包含只读分享链接
   链接内容压缩后放在 #/share/<kind>/<token>，不依赖服务器或本机数据。
   ========================================================= */
var SHARE_VERSION = 1;
var SHARE_MAX_TOKEN = 1500000;
var SHARE_MAX_PAYLOAD = 2000000;
var shareView = { status: 'idle', kind: '', payload: null, error: '', seq: 0 };

var SHARE_KIND_LABEL = {
  bank: '题库题目', entry: '错题', template: '题型模板', paper: '模拟卷',
  exam: '模拟考记录', notebook: '手写笔记', kb: '知识笔记'
};

function shareKindLabel(kind) { return SHARE_KIND_LABEL[kind] || '分享内容'; }

function shareBytesToB64url(bytes) {
  var bin = '';
  var chunk = 0x8000;
  for (var i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function shareB64urlToBytes(text) {
  var s = String(text || '').replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  var bin = atob(s);
  var out = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function sharePackText(text) {
  var bytes = new TextEncoder().encode(String(text || ''));
  if (typeof CompressionStream === 'function') {
    var cs = new CompressionStream('gzip');
    var bufPromise = new Response(cs.readable).arrayBuffer();
    var writer = cs.writable.getWriter();
    await writer.write(bytes);
    await writer.close();
    var buf = await bufPromise;
    return 'g.' + shareBytesToB64url(new Uint8Array(buf));
  }
  return 'u.' + shareBytesToB64url(bytes);
}

async function shareUnpackText(token) {
  var s = String(token || '');
  if (s.length > SHARE_MAX_TOKEN) throw new Error('分享链接过长');
  var dot = s.indexOf('.');
  if (dot < 1) throw new Error('分享链接格式不正确');
  var mode = s.slice(0, dot);
  var body = s.slice(dot + 1);
  if (!body) throw new Error('分享链接内容为空');
  var bytes = shareB64urlToBytes(body);
  if (mode === 'u') return new TextDecoder().decode(bytes);
  if (mode !== 'g') throw new Error('分享链接格式不正确');
  if (typeof DecompressionStream !== 'function') throw new Error('当前浏览器不支持解压分享链接');
  var ds = new DecompressionStream('gzip');
  var textPromise = new Response(ds.readable).text();
  var w = ds.writable.getWriter();
  await w.write(bytes);
  await w.close();
  return await textPromise;
}

function shareSafeData(value, depth) {
  depth = depth || 0;
  if (depth > 6) return null;
  if (value == null) return null;
  if (typeof value === 'number') return isFinite(value) ? value : null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.slice(0, 30000);
  if (Array.isArray(value)) return value.slice(0, 300).map(function (x) { return shareSafeData(x, depth + 1); });
  if (typeof value === 'object') {
    var out = {};
    Object.keys(value).forEach(function (k) {
      if (/^(?:apiKey|token|secret|password|attachments|draw|strokes|image|src|dataUrl)$/i.test(k)) return;
      var v = shareSafeData(value[k], depth + 1);
      if (v !== null && v !== undefined) out[k] = v;
    });
    return out;
  }
  return null;
}

function shareBaseUrl() {
  // file:// 页面复制出的链接只能在当前这台机器打开，不能冒充跨设备分享。
  if (String(location.protocol || '') === 'file:') return '';
  var base = (location.origin && location.origin !== 'null')
    ? location.origin + location.pathname
    : String(location.href || '').split('#')[0];
  return base.replace(/#.*$/, '');
}

function shareUrl(kind, token) {
  return shareBaseUrl() + '#/share/' + encodeURIComponent(kind) + '/' + token;
}

function shareNowText() {
  try { return formatDate(nowIso()); } catch (e) { return new Date().toLocaleString(); }
}

function shareCleanText(value, max) {
  return String(value == null ? '' : value).slice(0, max || 400000);
}

function sharePaperMarkdown(p) {
  var out = ['# ' + shareCleanText(p.title || '模拟卷', 200), ''];
  var meta = [];
  if (p.subject && typeof subjectOf === 'function') meta.push(subjectOf(p.subject).name);
  if (p.duration) meta.push(Number(p.duration) + ' 分钟');
  meta.push((p.items || []).length + ' 题');
  out.push('> ' + meta.join(' · '), '');
  (p.items || []).forEach(function (it, i) {
    out.push('## ' + pad(i + 1, 2) + ' · ' + shareCleanText(it.title || '第 ' + (i + 1) + ' 题', 200) + '（' + (Number(it.score) || 0) + ' 分）', '');
    if (it.chapter) out.push('> ' + shareCleanText(it.chapter, 120), '');
    out.push(shareCleanText(it.question || '', 20000), '');
    (it.options || []).forEach(function (o) {
      out.push('- ' + shareCleanText(o.key || '', 4) + '． ' + shareCleanText(o.text || '', 4000));
    });
    if ((it.options || []).length) out.push('');
    if (it.answer) out.push('**答案**：' + shareCleanText(it.answer, 4000), '');
    if (it.standardSolution) out.push('### 考试标准解答过程', '', shareCleanText(it.standardSolution, 20000), '');
    if (it.detailedAnalysis) out.push('### 详细解析', '', shareCleanText(it.detailedAnalysis, 20000), '');
    if (it.points && it.points.length) out.push('### 解题要点', '', it.points.map(function (x) { return '- ' + shareCleanText(x, 2000); }).join('\n'), '');
    if (it.pitfalls && it.pitfalls.length) out.push('### 易错点', '', it.pitfalls.map(function (x) { return '- ' + shareCleanText(x, 2000); }).join('\n'), '');
  });
  return out.join('\n').trim() + '\n';
}

function shareExamMarkdown(mock) {
  var out = ['# ' + shareCleanText(mock.title || '模拟考记录', 200), ''];
  var meta = [];
  if (mock.result) meta.push('得分 ' + (Math.round((Number(mock.result.total) || 0) * 10) / 10) + ' / 100');
  if (mock.status === 'active') meta.push('进行中');
  if (mock.createdAt || mock.startedAt) meta.push(shareCleanText(formatDate(mock.createdAt || mock.startedAt || ''), 40));
  if (mock.duration) meta.push(Number(mock.duration) + ' 分钟');
  meta.push((mock.questions || []).length + ' 题');
  out.push('> ' + meta.join(' · '), '');
  out.push('这份记录来自分享者的模拟考；下面的标准解答和解析随试卷一起提供。', '');
  var resultMap = {};
  ((mock.result && mock.result.questions) || []).forEach(function (q) { if (q && q.id) resultMap[q.id] = q; });
  (mock.questions || []).forEach(function (q, i) {
    var r = resultMap[q.id] || {};
    out.push('## ' + pad(i + 1, 2) + ' · ' + shareCleanText(q.title || ('第 ' + (i + 1) + ' 题'), 200), '');
    if (q.chapter) out.push('> ' + shareCleanText(q.chapter, 120), '');
    out.push(shareCleanText(q.question || '', 20000), '');
    (q.options || []).forEach(function (o) {
      out.push('- ' + shareCleanText(o.key || '', 4) + '． ' + shareCleanText(o.text || '', 4000));
    });
    if ((q.options || []).length) out.push('');
    if (r.score != null || r.max != null) out.push('**本题得分**：' + (r.score == null ? '—' : r.score) + ' / ' + (r.max == null ? (q.score || '—') : r.max), '');
    if (r.userChoice) out.push('**分享者作答**：选项 ' + shareCleanText(r.userChoice, 10), '');
    else if (r.userText) out.push('**分享者作答**：', '', shareCleanText(r.userText, 8000), '');
    if (q.correct || q.answer) out.push('**正确答案**：' + shareCleanText(q.answer || q.correct, 4000), '');
    if (q.standardSolution) out.push('### 考试标准解答过程', '', shareCleanText(q.standardSolution, 20000), '');
    if (q.detailedAnalysis) out.push('### 详细解析', '', shareCleanText(q.detailedAnalysis, 20000), '');
    if (q.points && q.points.length) out.push('### 解题要点', '', q.points.map(function (x) { return '- ' + shareCleanText(x, 2000); }).join('\n'), '');
    if (q.pitfalls && q.pitfalls.length) out.push('### 易错点', '', q.pitfalls.map(function (x) { return '- ' + shareCleanText(x, 2000); }).join('\n'), '');
    if (r.errorPoints && r.errorPoints.length) out.push('### 错误点', '', r.errorPoints.map(function (x) { return '- ' + shareCleanText(x, 2000); }).join('\n'), '');
  });
  return out.join('\n').trim() + '\n';
}

async function shareBuildNotebook(index) {
  var books = (typeof noteNotebooks === 'function') ? noteNotebooks() : [];
  var book = books[index];
  if (!book) throw new Error('这本笔记不存在');
  if (typeof noteBuildExportCanvas !== 'function') throw new Error('笔记画布还没有准备好');
  var pages = (book.pages || []).slice(0, 40);
  if (!pages.length) throw new Error('这本笔记还没有页面');
  var images = [];
  for (var i = 0; i < pages.length; i++) {
    var page = pages[i];
    var data = '';
    try {
      var canvas = await noteBuildExportCanvas(page);
      if (canvas && canvas.width && canvas.height) {
        var maxW = 760;
        var scale = Math.min(1, maxW / canvas.width);
        var small = document.createElement('canvas');
        small.width = Math.max(1, Math.round(canvas.width * scale));
        small.height = Math.max(1, Math.round(canvas.height * scale));
        small.getContext('2d').drawImage(canvas, 0, 0, small.width, small.height);
        data = small.toDataURL('image/jpeg', 0.62);
      }
    } catch (e) { data = ''; }
    if (!data) data = page.thumb || page.background || '';
    if (data && /^data:image\//i.test(data)) images.push({ title: shareCleanText(page.title || ('第 ' + (i + 1) + ' 页'), 120), image: data });
  }
  if (!images.length) throw new Error('笔记页面无法导出为图片');
  return {
    kind: 'notebook',
    title: shareCleanText(book.title || '手写笔记', 200),
    subject: '',
    pageCount: (book.pages || []).length,
    sharedPages: images.length,
    pages: images
  };
}

async function shareBuildPayload(kind, id, index) {
  var subject = state.activeSubject;
  var payload = { v: SHARE_VERSION, kind: kind, createdAt: nowIso(), subject: subject };
  if (kind === 'bank') {
    var it = (typeof bankOf === 'function' ? bankOf(subject) : []).filter(function (x) { return x.id === id; })[0];
    if (!it) throw new Error('这道题库题不存在');
    var localizedBank=staticBankDisplay(it,state.prefs?.lang||'zh-CN');
    payload.title = shareCleanText(localizedBank.row.title || ('题库 ' + it.id), 200);
    payload.subject = it.subject || subject;
    payload.markdown = String(bankMarkdown(it) || '');
    if (typeof figureForBank === 'function') {
      var fbq = figureForBank(it.id, 'question'), fbs = figureForBank(it.id, 'solution');
      if (fbq) payload.questionFigure = fbq;
      if (fbs) payload.solutionFigure = fbs;
    }
    payload.data = it;
  } else if (kind === 'template') {
    var t = (typeof templatesOf === 'function' ? templatesOf(subject) : []).filter(function (x) { return x.id === id; })[0];
    if (!t) throw new Error('这张模板不存在');
    payload.title = shareCleanText(t.title || ('模板 ' + t.id), 200);
    payload.subject = t.subject || subject;
    payload.markdown = String(templateMarkdown(t) || '');
    payload.data = t;
  } else if (kind === 'entry') {
    var e = (typeof findEntry === 'function') ? findEntry(subject, id) : null;
    if (!e) throw new Error('这道错题不存在');
    payload.title = shareCleanText((e.code ? e.code + ' · ' : '') + entryTitle(e), 200);
    payload.subject = e.subject || subject;
    payload.markdown = String(entryMarkdown(e) || '');
    payload.data = e;
    var efigs = Array.isArray(e.attachments) ? e.attachments.filter(function (a) { return a && a.figure; }) : [];
    efigs.forEach(function (a) {
      if (/^(original|question|stem)$/.test(a.block || '') && !payload.questionFigure) payload.questionFigure = a.figure;
      else if (/^(standard|analysis)$/.test(a.block || '') && !payload.solutionFigure) payload.solutionFigure = a.figure;
    });
  } else if (kind === 'paper') {
    var p = ((typeof finalData === 'function' ? finalData().papers : []) || []).filter(function (x) { return x.id === id; })[0];
    if (!p) throw new Error('这份模拟卷不存在');
    payload.title = shareCleanText(p.title || '模拟卷', 200);
    payload.subject = p.subject || subject;
    payload.markdown = sharePaperMarkdown(p);
    payload.data = p;
    payload.figures = [];
    (p.items || []).forEach(function (item, i) {
      if (item.questionFigure) payload.figures.push({ label: '第 ' + (i + 1) + ' 题 · 题目配图', spec: item.questionFigure });
      if (item.solutionFigure) payload.figures.push({ label: '第 ' + (i + 1) + ' 题 · 解答配图', spec: item.solutionFigure });
    });
  } else if (kind === 'exam') {
    var m = (typeof finalExamHistoryFind === 'function') ? finalExamHistoryFind(id) : null;
    if (!m) throw new Error('这份模拟考记录不存在');
    payload.title = shareCleanText(m.title || '模拟考记录', 200);
    payload.subject = m.subject || subject;
    payload.markdown = shareExamMarkdown(m);
    payload.data = m;
    payload.figures = [];
    (m.questions || []).forEach(function (q, i) {
      if (q.questionFigure) payload.figures.push({ label: '第 ' + (i + 1) + ' 题 · 题目配图', spec: q.questionFigure });
      if (q.solutionFigure) payload.figures.push({ label: '第 ' + (i + 1) + ' 题 · 解答配图', spec: q.solutionFigure });
    });
  } else if (kind === 'kb') {
    var n = (typeof kbNotes === 'function' ? kbNotes() : []).filter(function (x) { return x.id === id; })[0];
    if (!n) throw new Error('这条知识笔记不存在');
    payload.title = shareCleanText(n.title || '知识笔记', 200);
    payload.subject = '';
    payload.markdown = '# ' + payload.title + '\n\n' + String(n.body || '');
    payload.data = n;
    payload.figures = (n.figures || []).map(function (f, i) { return { label: '配图 ' + (i + 1), spec: f.spec || f }; });
  } else if (kind === 'notebook') {
    payload = Object.assign(payload, await shareBuildNotebook(Number(index)));
  } else {
    throw new Error('不支持的分享类型');
  }
  payload.title = payload.title || shareKindLabel(kind);
  if (payload.markdown && payload.markdown.length > SHARE_MAX_PAYLOAD) throw new Error('内容太长，无法放进链接');
  return payload;
}

function shareValidatePayload(payload, kind) {
  if (!payload || typeof payload !== 'object') throw new Error('分享内容为空');
  if (Number(payload.v) !== SHARE_VERSION) throw new Error('分享链接版本不兼容，请让分享者重新复制');
  if (payload.kind !== kind) throw new Error('分享链接类型不一致');
  var p = {
    v: SHARE_VERSION,
    kind: kind,
    createdAt: shareCleanText(payload.createdAt || '', 60),
    subject: Object.prototype.hasOwnProperty.call(SUBJ_BY_ID, payload.subject) ? payload.subject : '',
    title: shareCleanText(payload.title || shareKindLabel(kind), 200)
  };
  if (kind === 'notebook') {
    var pages = Array.isArray(payload.pages) ? payload.pages.slice(0, 40) : [];
    p.pages = pages.map(function (x) {
      if (!x || !/^data:image\/(?:png|jpe?g|webp);base64,/i.test(String(x.image || ''))) return null;
      return { title: shareCleanText(x.title || '笔记页', 120), image: String(x.image) };
    }).filter(Boolean);
    if (!p.pages.length) throw new Error('分享链接里没有可显示的笔记页面');
    p.pageCount = Number(payload.pageCount) || p.pages.length;
    p.sharedPages = p.pages.length;
  } else {
    p.markdown = shareCleanText(payload.markdown || '', SHARE_MAX_PAYLOAD);
    if (!p.markdown.trim()) throw new Error('分享链接里没有内容');
    var safeFigure = function (spec) {
      if (!spec || typeof spec !== 'object' || typeof figureNormalize !== 'function') return null;
      try {
        var f = figureNormalize(spec);
        return f && Array.isArray(f.objects) && f.objects.length ? f : null;
      } catch (e) { return null; }
    };
    p.questionFigure = safeFigure(payload.questionFigure);
    p.solutionFigure = safeFigure(payload.solutionFigure);
    p.data = shareSafeData(payload.data);
    p.figures = (Array.isArray(payload.figures) ? payload.figures.slice(0, 60) : []).map(function (x) {
      var fig = safeFigure(x && x.spec);
      return fig ? { label: shareCleanText(x.label || '配图', 80), spec: fig } : null;
    }).filter(Boolean);
  }
  return p;
}

async function shareEncodePayload(payload) {
  var text = JSON.stringify(payload);
  if (text.length > SHARE_MAX_PAYLOAD) throw new Error('内容太长，无法放进链接');
  var token = await sharePackText(text);
  if (token.length > SHARE_MAX_TOKEN) throw new Error('链接超过浏览器可处理长度，请减少笔记页数或题目附件');
  return token;
}

async function shareDecodePayload(kind, token) {
  var text = await shareUnpackText(token);
  if (text.length > SHARE_MAX_PAYLOAD) throw new Error('分享内容过大');
  var raw;
  try { raw = JSON.parse(text); } catch (e) { throw new Error('分享内容已损坏'); }
  return shareValidatePayload(raw, kind);
}

function shareSubjectName(payload) {
  if (payload.subject && typeof subjectOf === 'function') return subjectOf(payload.subject).name;
  return '';
}

function shareMetaLine(payload) {
  var bits = [];
  var subj = shareSubjectName(payload);
  if (subj) bits.push(subj);
  bits.push(shareKindLabel(payload.kind));
  if (payload.kind === 'notebook') bits.push(payload.sharedPages + ' / ' + payload.pageCount + ' 页');
  if (payload.createdAt) bits.push(formatDate(payload.createdAt).slice(0, 16));
  return bits.join(' · ');
}

function shareDisplayMarkdown(md) {
  return String(md || '').replace(/^\s*#\s+[^\n]*\n+/, '').trim();
}

function shareImportLabel(kind, target) {
  var labels = {
    bank: '加入我的题库', template: '加入我的模板库', entry: '加入我的错题本',
    paper: '加入我的模拟卷', exam: '加入我的模拟考记录', kb: '加入我的知识笔记', notebook: '加入我的笔记库'
  };
  if (!target || target === kind) return labels[kind] || '';
  if (kind === 'bank' && target === 'entry') return '加入我的错题本';
  if (kind === 'entry' && target === 'bank') return '加入我的题库';
  return '';
}

function shareAltImportTarget(kind) {
  if (kind === 'bank') return 'entry';
  if (kind === 'entry') return 'bank';
  return '';
}

function shareHomeLabel() {
  return (typeof shareReturnTarget === 'function' && shareReturnTarget()) ? '返回我的分享' : '打开我的错题本';
}
function shareToolbarHtml(payload) {
  var canImport = !!(payload && payload.data);
  var imp = canImport ? shareImportLabel(payload.kind, payload.kind) : '';
  var altTarget = shareAltImportTarget(payload.kind);
  var alt = canImport && altTarget ? shareImportLabel(payload.kind, altTarget) : '';
  return '<div class="share-toolbar">' +
    '<span class="share-readonly"><span class="share-lock" aria-hidden="true">只读</span>预览为只读。选择加入后，才会将内容保存到相应的库。</span>' +
    '<span class="share-actions"><button class="btn btn-xs" data-act="share-copy-current" type="button">复制本页链接</button>' +
    (imp ? '<button class="btn btn-xs btn-primary" data-act="share-import" data-share-target="' + attr(payload.kind) + '" type="button">' + imp + '</button>' : '') +
    (alt ? '<button class="btn btn-xs" data-act="share-import" data-share-target="' + attr(altTarget) + '" type="button">' + alt + '</button>' : '') +
    '<button class="btn btn-xs" data-act="share-go-home" type="button">' + shareHomeLabel() + '</button></span>' +
  '</div>';
}

function shareUniqueId(id, exists) {
  var base = String(id || ('share-' + Date.now().toString(36)));
  if (!exists(base)) return base;
  var i = 2;
  while (exists(base + '-' + i)) i++;
  return base + '-' + i;
}

function shareImportBankAsEntry(p, subject, data) {
  var lists = state.entries = state.entries || {};
  var list = lists[subject] = lists[subject] || [];
  var title = String(data.title || p.title || '').trim();
  if (title && list.some(function (x) { return String(x.summary || '').trim() === title; })) {
    toast('错题本里已经有这道题');
    return;
  }
  var e = blankEntry(subject);
  e.summary = title;
  e.chapter = data.chapter || e.chapter;
  e.chapterCode = data.chapterCode || '';
  e.points = (data.pointKeys || data.points || []).slice();
  e.templateId = data.templateId || '';
  var tpl = e.templateId ? templateById(subject, e.templateId) : null;
  e.templateTitle = tpl ? tpl.title : '';
  e.source = '分享题库 ' + (data.id || '');
  e.stars = normalizeStars(data.difficulty || 2);
  e.blocks = [
    { key: 'original', title: subject === 'gaodai' ? '原题' : '题目', md: bankQuestionMarkdown(data) },
    { key: 'attempt', title: '我的错解 / 卡点', md: '' },
    { key: 'standard', title: '考试标准解答过程', md: data.standardSolution || data.answer || '' },
    { key: 'analysis', title: '详细解析', md: data.detailedAnalysis || (data.solution || []).map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') },
    { key: 'answer', title: '答案', md: data.answer || '' }
  ];
  list.unshift(e);
  markDirty();
  render();
  toast('已加入「错题本」');
}

function shareImportEntryAsBank(p, subject, data) {
  var lists = state.userBank = state.userBank || {};
  var list = lists[subject] = lists[subject] || [];
  var blocks = Array.isArray(data.blocks) ? data.blocks : [];
  var blockMd = function (key) {
    var hit = blocks.filter(function (b) { return b && b.key === key; })[0];
    return hit ? String(hit.md || '') : '';
  };
  var question = blockMd('original').trim();
  var standard = blockMd('standard').trim();
  var analysis = blockMd('analysis').trim();
  var answer = blockMd('answer').trim();
  if (!question) question = String(data.summary || p.title || '').trim();
  if (!question) {
    toast('这道题没有题干，无法加入题库');
    return;
  }
  if (list.concat(bankOf(subject)).some(function (x) { return String(x.question || '').trim() === question; })) {
    toast('题库里已经有这道题');
    return;
  }
  var id = shareUniqueId(data.id || ('share-' + Date.now().toString(36)), function (x) {
    return list.concat(bankOf(subject)).some(function (b) { return b.id === x; });
  });
  list.push({
    id: id,
    title: String(data.summary || p.title || '分享题目').trim(),
    subject: subject,
    chapter: data.chapter || '',
    chapterCode: data.chapterCode || '',
    pointKeys: (data.points || []).slice(),
    templateId: data.templateId || '',
    source: '分享错题 ' + (data.code || ''),
    difficulty: data.stars || 2,
    type: 'proof',
    question: question,
    standardSolution: standard,
    detailedAnalysis: analysis,
    answer: answer,
    solution: [],
    options: []
  });
  markDirty();
  render();
  toast('已加入「题库」');
}

function shareImportCurrent(target) {
  var p = shareView.payload;
  if (!p || !p.data) { toast(shareView.status === 'error' ? '这条分享已过期或已撤销，内容不能加入。' : '这条分享没有可加入的结构化内容，只能阅读'); return; }
  var subject = (p.subject && SUBJ_BY_ID[p.subject]) ? p.subject : state.activeSubject;
  var data = JSON.parse(JSON.stringify(p.data));
  target = target || p.kind;
  if (target !== p.kind) {
    if (p.kind === 'bank' && target === 'entry') { shareImportBankAsEntry(p, subject, data); return; }
    if (p.kind === 'entry' && target === 'bank') { shareImportEntryAsBank(p, subject, data); return; }
    toast('这条分享不支持加入该位置');
    return;
  }
  try {
    if (p.kind === 'bank') {
      state.userBank = state.userBank || {};
      var bList = state.userBank[subject] = state.userBank[subject] || [];
      if (bList.some(function (x) { return x.id === data.id; }) || bankOf(subject).some(function (x) { return x.id === data.id; })) { toast('题库里已经有这道题'); return; }
      data.id = shareUniqueId(data.id, function (id) { return bankOf(subject).some(function (x) { return x.id === id; }); });
      data.subject = subject;
      bList.push(data);
    } else if (p.kind === 'template') {
      state.userTemplates = state.userTemplates || {};
      var tList = state.userTemplates[subject] = state.userTemplates[subject] || [];
      data.id = shareUniqueId(data.id, function (id) { return templatesOf(subject).some(function (x) { return x.id === id; }); });
      data.subject = subject;
      tList.push(data);
    } else if (p.kind === 'entry') {
      state.entries = state.entries || {};
      var eList = state.entries[subject] = state.entries[subject] || [];
      data.id = shareUniqueId(data.id, function (id) { return eList.some(function (x) { return x.id === id; }); });
      data.subject = subject;
      data.createdAt = data.createdAt || nowIso();
      data.updatedAt = nowIso();
      eList.unshift(data);
    } else if (p.kind === 'paper') {
      state.finalExam = state.finalExam || {};
      state.finalExam.papers = state.finalExam.papers || [];
      data.id = shareUniqueId(data.id, function (id) { return state.finalExam.papers.some(function (x) { return x.id === id; }); });
      data.subject = subject;
      data.createdAt = data.createdAt || nowIso();
      state.finalExam.papers.unshift(data);
    } else if (p.kind === 'exam') {
      state.finalExam = state.finalExam || {};
      state.finalExam.examHistory = state.finalExam.examHistory || [];
      data.id = shareUniqueId(data.id, function (id) { return state.finalExam.examHistory.some(function (x) { return x.id === id; }); });
      data.subject = subject;
      state.finalExam.examHistory.unshift(data);
    } else if (p.kind === 'kb') {
      state.knowledgeNotes = kbNotes();
      data.id = shareUniqueId(data.id, function (id) { return kbNotes().some(function (x) { return x.id === id; }); });
      data.title = data.title || p.title || '分享的知识笔记';
      data.body = data.body || p.markdown.replace(/^#\s+[^\n]*\n+/, '');
      data.createdAt = data.createdAt || nowIso();
      data.updatedAt = nowIso();
      state.knowledgeNotes.push(data);
    } else if (p.kind === 'notebook') {
      var books = noteNotebooks();
      var pages = (p.pages || []).map(function (pg, i) {
        return { id: 'np-' + Date.now().toString(36) + '-' + i + '-' + Math.random().toString(36).slice(2, 6), title: pg.title || ('第 ' + (i + 1) + ' 页'), background: pg.image, width: 1240, height: 1754, strokes: [], items: [], createdAt: nowIso(), updatedAt: nowIso() };
      });
      if (!pages.length) throw new Error('分享里没有笔记页');
      books.push({ id: noteNotebookId(), title: p.title || '分享的笔记', createdAt: nowIso(), updatedAt: nowIso(), pages: pages });
      ui.noteBookIndex = books.length - 1;
      ui.notePageIndex = 0;
    } else {
      throw new Error('不支持的分享类型');
    }
    markDirty();
    render();
    toast('已加入「' + shareImportLabel(p.kind).replace('加入我的', '') + '」');
  } catch (e) {
    toast('加入失败：' + (e && e.message ? e.message : '未知错误'));
  }
}

function shareNotebookHtml(payload) {
  return '<div class="share-note-grid">' + payload.pages.map(function (pg, i) {
    return '<figure class="share-note-page"><figcaption><span>' + esc(pg.title || ('第 ' + (i + 1) + ' 页')) + '</span><span>' + (i + 1) + ' / ' + payload.pages.length + '</span></figcaption>' +
      '<img src="' + attr(pg.image) + '" alt="' + attr((payload.title || '笔记') + ' 第 ' + (i + 1) + ' 页') + '" loading="lazy"></figure>';
  }).join('') + '</div>';
}

/* 标题只渲染显式 $...$ 公式：整行交给 renderInline 会把编号里的连字符和“·”误判成公式。 */
function shareTitleHtml(title) {
  var text = String(title || '');
  if (typeof renderMath !== 'function') return esc(text);
  var out = '';
  var last = 0;
  text.replace(/\$([^$\n]+)\$/g, function (match, tex, offset) {
    out += esc(text.slice(last, offset));
    out += '<span class="math-inline-scroll">' + renderMath(tex, false) + '</span>';
    last = offset + match.length;
    return match;
  });
  out += esc(text.slice(last));
  return out;
}

function viewShare() {
  if (shareView.status === 'loading' || shareView.status === 'idle') {
    return '<section class="share-page share-loading" aria-live="polite"><p class="share-kicker">READ ONLY SHARE</p><h1>正在打开分享内容…</h1><p>链接里的内容在本机解压，不会上传到服务器。</p><div class="share-skeleton"></div></section>';
  }
  if (shareView.status === 'error') {
    return '<section class="share-page share-error"><p class="share-kicker">READ ONLY SHARE</p><h1>这条链接打不开</h1><p class="share-error-text">' + esc(shareView.error || '分享链接不完整') + '</p>' +
      '<p class="share-hint">请让分享者重新点一次「复制链接」；如果链接被聊天软件截断，请改用文件或邮件发送完整链接。</p>' +
      '<div class="share-actions">' + (shareView.retryCode ? '<button class="btn btn-primary" data-act="shortlink-retry" type="button">重试</button>' : '') +
      '<button class="btn' + (shareView.retryCode ? '' : ' btn-primary') + '" data-act="share-go-home" type="button">' + shareHomeLabel() + '</button></div></section>';
  }
  var p = shareView.payload;
  if (!p) return '';
  document.body.classList.add('share-mode');
  document.title = (typeof plainText === 'function' ? plainText(p.title) : p.title) + ' · 四科错题本';
  var shareFig = function (spec, label) {
    return spec && typeof figureHtml === 'function' ? '<div class="share-figure">' + figureHtml(spec, { caption: label || '' }) + '</div>' : '';
  };
  var gallery = (p.figures || []).map(function (f) { return shareFig(f.spec, f.label); }).join('');
  var body = p.kind === 'notebook' ? shareNotebookHtml(p) :
    shareFig(p.questionFigure, '题目配图') +
    '<article class="md share-md">' + renderMarkdown(shareDisplayMarkdown(p.markdown)) + '</article>' +
    shareFig(p.solutionFigure, '解答配图') +
    (gallery ? '<div class="share-figure-gallery">' + gallery + '</div>' : '');
  return '<section class="share-page" data-share-kind="' + attr(p.kind) + '">' +
    '<header class="share-head">' +
      '<p class="share-kicker">READ ONLY SHARE · ' + esc(shareKindLabel(p.kind)) + '</p>' +
      '<h1 class="share-title">' + shareTitleHtml(p.title) + '</h1>' +
      '<p class="share-meta">' + esc(shareMetaLine(p)) + '</p>' +
      (p.shortCode ? '<p class="share-shortlink-tag">SHORT LINK · ' + esc(p.shortCode) + '</p>' : '') +
    '</header>' +
    shareToolbarHtml(p) +
    '<div class="share-card">' + body + '</div>' +
    '<footer class="share-foot"><span>来自四科错题本</span><span>只读链接 · 内容随链接保存，不依赖分享者在线</span></footer>' +
  '</section>';
}

async function shareLoad(kind, token) {
  document.body.classList.add('share-mode');
  document.title = '正在打开分享内容 · 四科错题本';
  var seq = ++shareView.seq;
  var requestedHash = location.hash;
  shareView = { status: 'loading', kind: kind || '', payload: null, error: '', seq: seq };
  if (typeof render === 'function') render();
  try {
    if (!kind || !SHARE_KIND_LABEL[kind]) throw new Error('分享链接类型未知');
    var payload = await shareDecodePayload(kind, token);
    if (seq !== shareView.seq || location.hash !== requestedHash) return;
    shareView = { status: 'ready', kind: kind, payload: payload, error: '', seq: seq };
    if (typeof render === 'function') render();
  } catch (e) {
    if (seq !== shareView.seq || location.hash !== requestedHash) return;
    shareView = { status: 'error', kind: kind || '', payload: null, error: e && e.message ? e.message : '分享链接无法解析', seq: seq };
    if (typeof render === 'function') render();
  }
}

async function shareCopyKind(kind, id, index, el) {
  var old = el ? el.textContent : '';
  if (el) { el.disabled = true; el.textContent = '生成链接…'; }
  try {
    var payload = await shareBuildPayload(kind, id, index);
    var token = await shareEncodePayload(payload);
    var url = shareUrl(kind, token);
    if (!url) throw new Error('当前是本机文件，链接只能在当前电脑打开；请从线上站点复制');
    if (url.length > SHARE_MAX_TOKEN + 200) throw new Error('链接过长');
    copyPlain(url, function () {
      var size = Math.round(url.length / 1024);
      toast(size > 120
        ? '分享链接已复制（约 ' + size + ' KB）。链接较长，请用邮件或文件完整发送'
        : '分享链接已复制，换设备或换浏览器都能打开这页只读内容');
    });
  } catch (e) {
    toast('无法生成分享链接：' + (e && e.message ? e.message : '未知错误'));
  } finally {
    if (el) { el.disabled = false; el.textContent = old; }
  }
}

function shareCopyCurrent() {
  var p = shareView.payload;
  if (!p) return;
  var token = '';
  shareEncodePayload(p).then(function (t) {
    token = t;
    var url = shareUrl(p.kind, token);
    if (!url) throw new Error('当前是本机文件，链接只能在当前电脑打开；请从线上站点复制');
    copyPlain(url, function () { toast('本页分享链接已复制'); });
  }).catch(function (e) { toast('复制失败：' + (e && e.message ? e.message : '未知错误')); });
}

function shareEntryLink(entryId) {
  shareCopyKind('entry', entryId, null, null);
}

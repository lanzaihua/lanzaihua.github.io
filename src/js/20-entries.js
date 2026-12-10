/* =========================================================
   20-entries — 错题列表与单条渲染
   ========================================================= */
function entryCreateButtons(subjectId) {
  return '<button class="btn" data-act="add-entry" type="button">手动新增</button>' +
    '<button class="btn btn-primary" data-act="ai-open" data-subject="' + attr(subjectId) + '" type="button">智能录入</button>';
}

function entryEmptyGuide(subjectId) {
  var bankHref = '#/' + attr(subjectRouteId(subjectId)) + '/bank';
  return '<div class="entry-empty-guide" aria-label="开始记录错题的三种方式">' +
    '<a class="entry-empty-step" href="' + bankHref + '">' +
      '<span class="ees-index">01</span>' +
      '<b>从题库挑一道</b>' +
      '<p>按章节、题型和难度筛选，先做一道标准题。</p>' +
      '<em>去题库 <span aria-hidden="true">→</span></em>' +
    '</a>' +
    '<button class="entry-empty-step" data-act="add-entry" type="button">' +
      '<span class="ees-index">02</span>' +
      '<b>手动新增</b>' +
      '<p>把原题、错因和自己的解法完整记下来。</p>' +
      '<em>开始记录 <span aria-hidden="true">→</span></em>' +
    '</button>' +
    '<button class="entry-empty-step" data-act="ai-open" data-subject="' + attr(subjectId) + '" type="button">' +
      '<span class="ees-index">03</span>' +
      '<b>智能录入</b>' +
      '<p>贴题干或图片，交给 AI 整理成条目。</p>' +
      '<em>交给 AI <span aria-hidden="true">→</span></em>' +
    '</button>' +
  '</div>';
}

function viewEntries(subjectId) {
  var f = filterFor(subjectId);
  var list = filteredEntries(subjectId);
  var all = entriesOf(subjectId);
  var counts = {
    all: all.length,
    unmastered: all.filter(function (e) { return e.status === 'unmastered'; }).length,
    mastered: all.filter(function (e) { return e.status === 'mastered'; }).length
  };
  var chapters = sortChapters(subjectId, uniq(all.map(function (e) { return e.chapter || '未分章'; }).concat(templatesOf(subjectId).map(function (t) { return t.chapter || '未分章'; }))));
  var tpls = templatesOf(subjectId);

  var indexBase = baseFilteredEntries(subjectId);
  var datePool = indexBase.filter(function (e) { return entryMatchesStarIndex(e, f); });
  var starPool = indexBase.filter(function (e) { return entryMatchesDateIndex(e, f); });
  var dates = uniq(all.map(entryDateKey).filter(Boolean)).sort().reverse();
  var dateOptions = '<option value="all">全部日期</option>' + dates.map(function (d) {
    var n = datePool.filter(function (e) { return entryDateKey(e) === d; }).length;
    return '<option value="' + attr(d) + '"' + (f.date === d ? ' selected' : '') + '>' + esc(d) + ' · ' + n + ' 题</option>';
  }).join('');
  var starOptions = '<option value="all">全部星级</option>' + [5, 4, 3, 2, 1].map(function (n) {
    var count = starPool.filter(function (e) { return normalizeStars(e.stars) === n; }).length;
    return '<option value="' + n + '"' + (String(f.stars) === String(n) ? ' selected' : '') + '>' + stars(n) + ' · ' + count + ' 题</option>';
  }).join('');
  var chapterSecs = f.chapter !== 'all' ? chapterSectionsFor(subjectId, f.chapter) : [];
  var sectionOptions = chapterSecs.length ? optionList(['all'].concat(chapterSecs), f.section, '全部小节') : '';
  var errorLabels = uniq(errorTypesFor(subjectId).concat(all.flatMap(entryErrorTypes)));
  if (f.error.indexOf('tag:') === 0 && errorLabels.indexOf(f.error.slice(4)) < 0) errorLabels.push(f.error.slice(4));
  var errorOptions = optionList(['all'], f.error, '全部错因') +
    '<option value="' + ENTRY_ERRORS_UNLABELED + '"' + (f.error === ENTRY_ERRORS_UNLABELED ? ' selected' : '') + '>未标错因</option>' +
    errorLabels.map(function (label) {
      var key = entryErrorFilterKey(label);
      return '<option value="' + attr(key) + '"' + (f.error === key ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
  var filtersActive = f.status !== 'all' || f.chapter !== 'all' || f.section !== 'all' || f.template !== 'all' || f.date !== 'all' || f.stars !== 'all' || f.error !== 'all' || f.sort !== 'date-desc';

  var toolbar = '<div class="toolbar entry-filters">' +
    '<div class="seg" role="group" aria-label="按掌握状态筛选">' +
      segButton('all', '全部', f.status === 'all') +
      segButton('unmastered', '未掌握', f.status === 'unmastered') +
      segButton('mastered', '已掌握', f.status === 'mastered') +
    '</div>' +
    '<select class="select" data-filter="chapter" aria-label="按章节筛选">' + optionList(['all'].concat(chapters), f.chapter, '全部章节') + '</select>' +
    (sectionOptions ? '<select class="select" data-filter="section" aria-label="按小节筛选">' + sectionOptions + '</select>' : '') +
    '<select class="select" data-filter="template" aria-label="按模板筛选">' + optionList2(tpls, f.template) + '</select>' +
    '<select class="select" data-filter="error" aria-label="按错因筛选">' + errorOptions + '</select>' +
    '<select class="select" data-filter="date" aria-label="按日期索引题目">' + dateOptions + '</select>' +
    '<select class="select" data-filter="stars" aria-label="按星级索引题目">' + starOptions + '</select>' +
    '<select class="select" data-filter="sort" aria-label="排序">' +
      '<option value="date-desc"' + (f.sort === 'date-desc' ? ' selected' : '') + '>日期 · 新到旧</option>' +
      '<option value="date-asc"' + (f.sort === 'date-asc' ? ' selected' : '') + '>日期 · 旧到新</option>' +
      '<option value="code-asc"' + (f.sort === 'code-asc' ? ' selected' : '') + '>编号升序</option>' +
      '<option value="code-desc"' + (f.sort === 'code-desc' ? ' selected' : '') + '>编号降序</option>' +
      '<option value="stars-desc"' + (f.sort === 'stars-desc' ? ' selected' : '') + '>难度 · 高到低</option>' +
      '<option value="stars-asc"' + (f.sort === 'stars-asc' ? ' selected' : '') + '>难度 · 低到高</option>' +
      '<option value="chapter-asc"' + (f.sort === 'chapter-asc' ? ' selected' : '') + '>章节 · 正序</option>' +
      '<option value="chapter-desc"' + (f.sort === 'chapter-desc' ? ' selected' : '') + '>章节 · 倒序</option>' +
    '</select>' +
    '<button class="btn btn-xs filter-clear" data-act="clear-entry-filters" type="button" title="' + (filtersActive ? '清空错题筛选' : '当前没有可清空的筛选') + '"' + (filtersActive ? '' : ' disabled') + '>清空筛选</button>' +
  '</div>';
  var filterMeta = '<div class="filter-meta">' +
    '<span class="filter-count" role="status" aria-live="polite">显示 ' + list.length + ' / ' + all.length + ' 条</span>' +
    (list.length ? '<button class="btn btn-sm" data-act="review-practice-start" type="button">重练这 ' + list.length + ' 道</button>' : '') +
  '</div>';

  var entryBook = bookLabelFor(subjectId);
  var head = '<div class="page-head"><div><p class="eyebrow">' + esc(currentSubject().name) + (entryBook ? ' · ' + esc(entryBook) : '') + ' / ENTRIES</p>' +
    '<h1 class="page-title">错题</h1>' +
    '<p class="page-sub">每道题上方都能直接标「已掌握 / 未掌握」；展开后可看<span class="page-nb">标准解答</span>、详细解析、模板和同类题，正文与公式按 Markdown 渲染，可复制 Markdown 文本。' + (entryBook ? '章节顺序以' + esc(entryBook) + '为准。' : '') + '</p></div>' +
    (all.length ? '<div class="page-actions">' + entryCreateButtons(subjectId) + '</div>' : '') +
  '</div>';

  var listHtml;
  if (!list.length) {
    listHtml = all.length
      ? emptyState(
          '没有符合筛选的题',
          '换个章节、错因或状态看看，或清空筛选。',
          '<div class="multi-actions">' + entryCreateButtons(subjectId) + '</div>'
        )
      : emptyState(
          '还没有错题',
          '先记下第一道错题，或从题库挑一道开始。',
          entryEmptyGuide(subjectId)
        );
  } else {
    listHtml = '<div class="entry-list">' + list.map(renderEntryCard).join('') + '</div>';
  }
  return head + (all.length ? toolbar + filterMeta : '') + '<h2 class="sr-only">错题列表</h2>' + listHtml;
}

function segButton(value, label, active) {
  return '<button data-act="filter-status" data-value="' + value + '" aria-pressed="' + active + '" type="button">' + esc(label) + '</button>';
}
function optionList(values, current, allLabel) {
  return values.map(function (v) {
    var label = v === 'all' ? allLabel : v;
    return '<option value="' + attr(v) + '"' + (v === current ? ' selected' : '') + '>' + esc(label) + '</option>';
  }).join('');
}
function optionList2(tpls, current) {
  return '<option value="all"' + (current === 'all' ? ' selected' : '') + '>全部模板</option>' +
    tpls.map(function (t) {
      return '<option value="' + attr(t.id) + '"' + (t.id === current ? ' selected' : '') + '>' + esc(t.id + ' · ' + t.title) + '</option>';
    }).join('');
}

function entrySourceText(e) {
  return String((e && e.source) || '').replace(/\s*·\s*\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2})?\s*$/, '').trim();
}

function renderEntryCard(e) {
  var open = !!ui.open[e.id];
  var pts = (e.points || []);
  var tagHtml = pts.slice(0, 2).map(function (p) { return '<span class="chip">' + renderInline(p) + '</span>'; }).join('') +
    entryErrorTypes(e).slice(0, 2).map(function (t) { return '<span class="chip chip-warn">' + esc(t) + '</span>'; }).join('') +
    (typeof autoAiBadge === 'function' ? autoAiBadge(e) : '');
  var tpl = e.templateId ? ('<button class="chip" data-act="goto-template" data-template="' + attr(e.templateId) + '" type="button">' + esc(e.templateId) + ' ' + renderInline(e.templateTitle || '') + '</button>') : '';

  var card =
    '<article class="entry' + (open ? ' is-open' : '') + '" id="entry-' + attr(e.id) + '">' +
      '<button class="entry-head" data-act="toggle-entry" data-id="' + attr(e.id) + '" aria-expanded="' + open + '" type="button">' +
        '<span class="entry-code">' + esc(e.code) + '<small>' + esc(currentSubject().short) + '</small></span>' +
        '<span class="entry-titlewrap">' +
          '<span class="entry-title">' + renderInline(entryTitle(e)) + '</span>' +
          '<span class="entry-meta">' +
            '<span>' + esc(entryDateText(e)) + '</span>' +
            (e.chapter ? '<span class="sep">·</span><span>' + esc(e.chapter) + (e.section ? ' · ' + esc(e.section) : '') + '</span>' : '') +
            (e.stars ? '<span class="sep">·</span><span class="stars">' + stars(e.stars) + '</span>' : '') +
            ((function (src) { return src ? '<span class="entry-source">' + esc(src) + '</span>' : ''; })(entrySourceText(e))) +
          '</span>' +
          '<span class="entry-tags">' + tagHtml + '</span>' +
        '</span>' +
        '<span class="entry-side">' + statusPill(e) + '</span>' +
        '<span class="caret" aria-hidden="true"></span>' +
      '</button>' +
      (open ? '<div class="entry-body">' + renderEntryBody(e) + '</div>' : '') +
    '</article>';
  return card;
}

function entryMarkdown(e) {
  var out = ['# ' + (e.code ? e.code + ' · ' : '') + entryTitle(e), ''];
  var meta = [];
  if (e.date) meta.push(e.date);
  if (e.chapter) meta.push(e.chapter);
  if (e.templateId) meta.push('模板 ' + e.templateId + (e.templateTitle ? ' · ' + e.templateTitle : ''));
  if (meta.length) out.push('> ' + meta.join(' · '), '');
  (e.blocks || []).forEach(function (b) {
    if (!b || !String(b.md || '').trim()) return;
    out.push('## ' + (b.title || '内容'), '', stripTypePrefix(String(b.md).trim()), '');
  });
  if (e.templateNotes) {
    var n = e.templateNotes;
    if (n.features || n.method || n.skeleton || n.pitfalls) {
      out.push('## 同类型题模板', '');
      if (n.features) out.push('### 识别特征', '', String(n.features).trim(), '');
      if (n.method) out.push('### 首选方法', '', String(n.method).trim(), '');
      if (n.skeleton) out.push('### 步骤骨架', '', String(n.skeleton).trim(), '');
      if (n.pitfalls) out.push('### 易错点', '', String(n.pitfalls).trim(), '');
    }
  }
  (e.variants || []).forEach(function (v, i) {
    if (!v || !String(v.q || '').trim()) return;
    out.push('## 变式 ' + (i + 1), '', String(v.q).trim(), '');
    if (v.a) out.push('### 答案', '', String(v.a).trim(), '');
  });
  (e.attachments || []).forEach(function (a, i) {
    if (!a || !a.data) return;
    out.push('## ' + (a.label || ('附件 ' + (i + 1))), '', '![' + (a.label || '附件') + '](' + a.data + ')', '');
  });
  return out.join('\n').trim() + '\n';
}

function openAttachmentLightbox(src, label) {
  if (!src) return;
  var dlg = qs('#entryImageLightbox');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'entryImageLightbox';
    dlg.className = 'image-lightbox';
    dlg.setAttribute('aria-label', '查看手写作答大图');
    dlg.innerHTML = '<div class="image-lightbox-frame">' +
      '<div class="image-lightbox-head"><span class="image-lightbox-title" id="entryImageLightboxTitle">手写作答</span>' +
      '<button class="image-lightbox-close" data-act="close-attachment" type="button" aria-label="关闭大图">×</button></div>' +
      '<div class="image-lightbox-stage"><img id="entryImageLightboxImg" alt="手写作答"></div></div>';
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || (e.target.closest && e.target.closest('[data-act="close-attachment"]'))) dlg.close();
    });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') dlg.close(); });
    document.body.appendChild(dlg);
  }
  var image = qs('#entryImageLightboxImg');
  if (image) image.src = src;
  var title = qs('#entryImageLightboxTitle');
  if (title) title.textContent = label || '手写作答';
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
}

function entryAttachmentBlock(e, a) {
  if (a && a.block) return a.block;
  var key = 'user';
  (e.blocks || []).forEach(function (b) {
    if (!b) return;
    if (b.key === 'user' || b.key === 'attempt') key = b.key;
    else if (/我的.*(错解|作答|卡点)/.test(String(b.title || ''))) key = b.key;
  });
  return key;
}

function entryAttachmentsHtml(e, blockKey) {
  var list = e && Array.isArray(e.attachments) ? e.attachments : [];
  list = list.filter(function (a) { return entryAttachmentBlock(e, a) === blockKey; });
  if (!list.length) return '';
  return '<div class="entry-attachments">' + list.map(function (a, i) {
    var label = a && (a.label || ('附件 ' + (i + 1))) || ('附件 ' + (i + 1));
    if (a && a.figure && typeof figureHtml === 'function') {
      return '<div class="entry-figure">' + figureHtml(a.figure, { className: 'figure-entry' }) + '</div>';
    }
    return '<figure class="entry-attachment">' +
      '<button class="entry-attachment-thumb" data-act="open-attachment" type="button" aria-label="放大查看' + attr(label) + '">' +
      '<img src="' + attr(a && a.data) + '" alt="' + attr(label) + '" loading="lazy">' +
      '</button><figcaption>' + esc(label) + '</figcaption></figure>';
  }).join('') + '</div>';
}

function entryErrorTagHtml(entry) {
  var active = entryErrorTypes(entry);
  return '<div class="entry-error-tags" role="group" aria-label="错因标记"><strong>错因</strong>' +
    uniq(errorTypesFor(entry.subject).concat(active)).map(function (label) {
      var on = active.indexOf(label) >= 0;
      return '<button class="btn btn-sm' + (on ? ' is-on' : '') + '" data-act="entry-error-tag" data-id="' + attr(entry.id) +
        '" data-error-type="' + attr(label) + '" aria-pressed="' + on + '" type="button">' + esc(label) + '</button>';
    }).join('') + '</div>';
}

function toggleEntryErrorType(id, label) {
  var entry = findEntry(state.activeSubject, id);
  if (!entry) return;
  var labels = entryErrorTypes(entry);
  var index = labels.indexOf(label);
  if (index >= 0) labels.splice(index, 1);
  else if (errorTypesFor(state.activeSubject).indexOf(label) >= 0) labels.push(label);
  else return;
  entry.errorTypes = labels;
  touchEntry(entry);
  markDirty();
  render();
  var card = document.getElementById('entry-' + id);
  var target = card && Array.from(card.querySelectorAll('[data-error-type]')).find(function (button) {
    return button.getAttribute('data-error-type') === label;
  });
  if (!target) target = qs('[data-filter="error"]');
  if (target) target.focus({ preventScroll: true });
}

/* ---------- 数学分析：解析后的同考点自测 ---------- */
function entrySamePointKey(value) {
  return typeof value === 'string' ? value.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase() : '';
}

function entrySamePointKeys(points) {
  return (Array.isArray(points) ? points : []).map(function (label) {
    return { key: entrySamePointKey(label), label: label };
  }).filter(function (p) {
    // These labels describe exercise style, not a mathematical knowledge point.
    return p.key && !/^(题型|基本方法|基础|提高|综合|计算|计算题|证明|证明题|概念辨析|概念辨析题|公式记忆|公式推导|举反例|反例|通法|变式|未分类|一般方法|第[一二三四五六七八九十百\d]+章[^\n]*)$/.test(p.key);
  });
}

function entrySamePointStem(question) {
  return entrySamePointKey(stripTypePrefix(String(question || '')).replace(/^【[^】]{1,20}】\s*/, '')).replace(/\s+/g, '');
}

function entrySamePointAttemptRows() {
  return state.finalExam && Array.isArray(state.finalExam.samePointAttempts) ? state.finalExam.samePointAttempts : [];
}

function entrySamePointSeen() {
  var ids = new Set(), stems = new Set(), fe = state.finalExam || {};
  function addStem(md) { var key = entrySamePointStem(md); if (key) stems.add(key); }
  function addId(id) { if (id) ids.add(String(id).replace(/^bank-/, '')); }
  entrySamePointAttemptRows().forEach(function (row) { if (row) addId(row.bankId); });
  entriesOf('shufen').forEach(function (entry) {
    addStem(entryBlock(entry, ['original', 'question', 'stem'], /^(题目|原题)$/));
    (entry.variants || []).forEach(function (v) { if (v) addStem(v.q); });
    var sourceId = String(entry.source || '').match(/^题库\s+([a-z][a-z0-9_-]+)$/i);
    if (sourceId) addId(sourceId[1]);
  });
  (Array.isArray(fe.examHistory) ? fe.examHistory : []).concat(fe.mock || []).forEach(function (exam) {
    if (!exam || exam.subject !== 'shufen') return;
    var answers = exam.answers || {};
    (Array.isArray(exam.questions) ? exam.questions : []).forEach(function (q) {
      var a = q && answers[q.id];
      if (a && (a.text || a.choice || a.option || a.image || a.draw || a.drawData || a.mode === 'draw' && a.strokeCount)) {
        addId(q.id);
        addStem(q.question);
      }
    });
  });
  return { ids: ids, stems: stems };
}

function entrySamePointCandidate(entry, bank, seen) {
  var entryKeys = entrySamePointKeys(entry.points);
  if (!entryKeys.length) return { reason: 'no-points' };
  var keys = new Set(entryKeys.map(function (p) { return p.key; }));
  var baseStem = entrySamePointStem(entryBlock(entry, ['original', 'question', 'stem'], /^(题目|原题)$/));
  var best = null;
  (bank || []).forEach(function (it) {
    if (!it || !it.id || !it.question || !(it.answer || it.standardSolution || it.detailedAnalysis)) return;
    if (it.subject && it.subject !== 'shufen') return;
    if (seen.ids.has(it.id) || (it.userEntryId && it.userEntryId === entry.id) ||
        (entry.code && Array.isArray(it.relatedEntries) && it.relatedEntries.indexOf(entry.code) >= 0)) return;
    var stem = entrySamePointStem(it.question), full = entrySamePointStem(bankQuestionMarkdown(it));
    if (!stem || stem === baseStem || full === baseStem || seen.stems.has(stem) || seen.stems.has(full)) return;
    var matching = entrySamePointKeys(it.pointKeys).filter(function (p) { return keys.has(p.key); });
    if (!matching.length) return; // Never fall back to a chapter, template, or a substring.
    var matchCount = new Set(matching.map(function (p) { return p.key; })).size;
    var difficultyGap = Math.abs(normalizeStars(it.difficulty || 3) - normalizeStars(entry.stars || 3));
    if (!best || matchCount > best.matchCount ||
        (matchCount === best.matchCount && difficultyGap < best.difficultyGap)) {
      best = { item: it, point: matching[0].label, matchCount: matchCount, difficultyGap: difficultyGap };
    }
  });
  return best || { reason: 'no-match' };
}

function entrySamePointHtml(entry) {
  if (entry.subject !== 'shufen') return '';
  var resultId = 'same-point-result-' + entry.id;
  var panel = ui.samePointPanel && ui.samePointPanel.entryId === entry.id ? ui.samePointPanel : null;
  var lastResult = entrySamePointAttemptRows().find(function (row) { return row && row.entryId === entry.id && row.result !== 'seen'; });
  var html = '<section class="variant" aria-label="同考点自测"><div class="variant-label">同考点自测</div>' +
    '<p class="faint">从数分题库找一道本站未记录作答的同考点题，不改变原错题的掌握或复习状态。</p>' +
    '<button class="btn btn-xs" data-act="entry-same-point-start" data-id="' + attr(entry.id) + '" aria-controls="' +
    attr(resultId) + '" type="button">' + (lastResult ? '再做一道同考点题' : '做一道同考点题') + '</button>';
  html += '<div id="' + attr(resultId) + '" tabindex="-1">';
  if (panel && panel.item) {
    var it = panel.item;
    var figures = typeof figureBankHtml === 'function' ? figureBankHtml(it.id, 'question') : '';
    var solutionFigure = typeof figureBankHtml === 'function' ? figureBankHtml(it.id, 'solution') : '';
    var answer = it.answer || '';
    var solution = it.standardSolution || it.detailedAnalysis || '';
    html += '<div class="multi-actions"><span class="chip">匹配考点：' + renderInline(panel.point) +
      '</span><span class="chip">' + esc(it.id) + '</span></div>' +
      '<div class="md">' + renderMarkdown(stripTypePrefix(bankQuestionMarkdown(it))) + '</div>' + figures +
      '<details' + (panel.result ? ' open' : '') + '><summary>独立完成后看解答</summary>' + solutionFigure +
      (answer ? '<div class="md">' + renderMarkdown(answer) + '</div>' : '') +
      (solution && solution !== answer ? '<div class="md">' + renderMarkdown(solution) + '</div>' : '') +
      (panel.result ? '' : '<div class="multi-actions">' + ['correct', 'retry'].map(function (result) {
        return '<button class="btn btn-xs" data-act="entry-same-point-rate" data-id="' + attr(entry.id) + '" data-bank-id="' +
          attr(it.id) + '" data-value="' + result + '" type="button">' + (result === 'correct' ? '独立做对' : '仍需巩固') + '</button>';
      }).join('') + '</div>') + '</details>';
  } else if (panel) {
    html += '<p role="status">' + (panel.reason === 'no-points' ? '这道错题还没有可匹配的知识要点，请先在编辑中补充。'
      : panel.reason === 'no-bank' ? '数分题库尚未加载。联网加载后，或已有离线题库时，可重新尝试。'
      : '暂无未记录作答的同考点新题；不会用同章其他考点代替。') + '</p>';
  }
  if (lastResult) html += '<p class="faint" role="status">最近一次自测：' +
    (lastResult.result === 'correct' ? '独立做对' : '仍需巩固') + '。原复习安排未改变。</p>';
  return html + '</div></section>';
}

function entrySamePointPut(row) {
  state.finalExam = state.finalExam || {};
  state.finalExam.samePointAttempts = mergeSamePointAttempts([row], entrySamePointAttemptRows());
  markDirty();
}

function entrySamePointShow(entryId) {
  render();
  var target = document.getElementById('same-point-result-' + entryId);
  if (target) target.focus();
}

function entrySamePointStart(entryId) {
  if (state.activeSubject !== 'shufen' || !ui.open[entryId]) return;
  var entry = findEntry('shufen', entryId);
  if (!entry) return;
  var data = BANKS.shufen && BANKS.shufen.items;
  // Reuse the already loaded / locally cached bank. Do not start another request.
  var bank = Array.isArray(data) ? data.concat((state.userBank && state.userBank.shufen) || []) : [];
  var panel = bank.length ? entrySamePointCandidate(entry, bankOf('shufen'), entrySamePointSeen()) : { reason: 'no-bank' };
  ui.samePointPanel = Object.assign(panel, { entryId: entryId });
  if (panel.item) entrySamePointPut({ bankId: panel.item.id, entryId: entryId, result: 'seen', at: nowIso() });
  entrySamePointShow(entryId);
}

function entrySamePointRate(entryId, bankId, rating, button) {
  var panel = ui.samePointPanel, details = button && button.closest('details');
  if (!details || !details.open || state.activeSubject !== 'shufen' || !ui.open[entryId] ||
      !panel || panel.entryId !== entryId || !panel.item || panel.item.id !== bankId || panel.result ||
      (rating !== 'correct' && rating !== 'retry')) return;
  panel.result = rating;
  entrySamePointPut({ bankId: bankId, entryId: entryId, result: rating, at: nowIso() });
  entrySamePointShow(entryId);
}

function renderEntryBody(e) {
  var tpl = e.templateId ? ('<button class="chip" data-act="goto-template" data-template="' + attr(e.templateId) + '" type="button">' + esc(e.templateId) + ' ' + renderInline(e.templateTitle || '') + '</button>') : '';
  var blocks = (e.blocks || []).filter(function (b) {
    return b && b.md && String(b.md).trim();
  }).map(function (b, i) {
    return renderBlock(b, i, e);
  }).join('');

  var tplNotes = '';
  if (e.templateNotes && (e.templateNotes.features || e.templateNotes.method || e.templateNotes.skeleton || e.templateNotes.pitfalls)) {
    tplNotes = '<div class="tpl-notes"><h4>同类型题模板' + (e.templateTitle ? ' <span class="tpl-title">' + renderInline(e.templateTitle) + '</span>' : '') + '</h4><dl class="tpl-grid">' +
      (e.templateNotes.features ? '<div><dt>识别特征</dt><dd>' + renderMarkdown(e.templateNotes.features) + '</dd></div>' : '') +
      (e.templateNotes.method ? '<div><dt>首选方法</dt><dd>' + renderMarkdown(e.templateNotes.method) + '</dd></div>' : '') +
      (e.templateNotes.skeleton ? '<div><dt>步骤骨架</dt><dd>' + renderMarkdown(e.templateNotes.skeleton) + '</dd></div>' : '') +
      (e.templateNotes.pitfalls ? '<div><dt>易错点</dt><dd>' + renderMarkdown(e.templateNotes.pitfalls) + '</dd></div>' : '') +
      '</dl></div>';
  }

  var variants = (e.variants || []).map(function (v) {
    return '<div class="variant"><div class="variant-label">变式（自测）</div>' +
      '<div class="md">' + renderMarkdown(stripTypePrefix(v.q)) + '</div>' +
      (v.a ? '<details><summary>看答案</summary><div class="md" style="margin-top:8px">' + renderMarkdown(v.a) + '</div></details>' : '') +
      '</div>';
  }).join('');

  var related = relatedBank(e, 3);
  var relatedHtml = '';
  if (related.length) {
    relatedHtml = '<div class="related"><div class="related-head"><h4>考研同型 · 同类题</h4>' +
      '<button class="linkish" style="font-size:11px" data-act="goto-bank" data-template="' + attr(e.templateId || '') + '">到题库看全部</button></div>' +
      '<div class="related-list">' + related.map(function (it) {
        return '<div class="related-item"><span class="rid">' + esc(it.id) + '</span>' +
          '<span class="rtitle">' + renderInline(it.title) + '</span>' +
          '<button data-act="open-bank-item" data-bank-id="' + attr(it.id) + '" type="button">看题</button></div>';
      }).join('') + '</div></div>';
  }

  var planDays = reviewPlanKeys(e);
  var nextDay = planDays.filter(function (d) { return !e.review[d]; })[0] || null;
  var nextAt = nextDay ? reviewDayAvailableAt(e, nextDay) : null;
  var nextLocked = nextDay && nextAt != null && Date.now() < nextAt;
  var lockNote = nextLocked
    ? '<span class="review-lock-note">下次解锁 ' + reviewDayLabel(nextDay) + ' · ' + esc(formatDate(new Date(nextAt).toISOString()).slice(5, 16)) + '</span>'
    : nextDay
      ? '<span class="review-lock-note">下一步 ' + reviewDayLabel(nextDay) + '</span>'
      : '';
  var review = '<div class="review-row">' +
    '<span class="lbl">复习打卡</span>' +
    '<span class="review-plan-tag" title="按五级难度与艾宾浩斯遗忘曲线生成">' + stars(e.stars) + ' · ' + planDays.length + ' 次</span>' +
    planDays.map(function (d) {
      var absolute = reviewAbsoluteUnlocked(e, d);
      var isOn = !!e.review[d];
      var open = !isOn && reviewCanOpenDay(e, d);
      var title = isOn || open ? '' : (!absolute
        ? '将于 ' + formatDate(new Date(reviewUnlockTimestamp(e, d)).toISOString()).slice(0, 16) + ' 解锁'
        : d === nextDay && nextAt != null
          ? '下次解锁 ' + formatDate(new Date(nextAt).toISOString()).slice(0, 16)
          : '按顺序，先完成 ' + reviewDayLabel(nextDay));
      return '<button class="rev-chip' + (isOn ? ' is-on' : '') + (open || isOn ? '' : ' is-locked') + '" data-act="toggle-review" data-id="' + attr(e.id) + '" data-day="' + d + '" type="button" aria-pressed="' + isOn + '"' + (open || isOn ? '' : ' disabled') + (title ? ' title="' + attr(title) + '" aria-label="' + attr(reviewDayLabel(d) + '，' + title) + '"' : '') + '>' + reviewDayLabel(d) + ' ' + (isOn ? '✓' : '□') + '</button>';
    }).join('') +
    lockNote +
    '<span class="faint" style="font-size:10.5px;margin-left:auto">更新于 ' + esc(timeAgo(e.updatedAt || e.date)) + '</span>' +
  '</div>';

  var foot = '<div class="entry-foot">' +
    '<button class="btn btn-xs" data-act="edit-entry" data-id="' + attr(e.id) + '" type="button">编辑</button>' +
    '<button class="btn btn-xs" data-act="copy-link" data-id="' + attr(e.id) + '" type="button">复制链接</button>' +
    '<button class="btn btn-xs" data-act="copy-entry-md" data-id="' + attr(e.id) + '" type="button">复制 Markdown</button>' +
    '<button class="btn btn-xs" data-act="add-from-entry" data-id="' + attr(e.id) + '" type="button">记一条同类题</button>' +
    '<button class="btn btn-xs' + (typeof finalHasItem === 'function' && finalHasItem(state.activeSubject, 'entry', e.id) ? ' is-added' : '') + '" data-act="final-add-entry" data-id="' + attr(e.id) + '" type="button">' + (typeof finalHasItem === 'function' && finalHasItem(state.activeSubject, 'entry', e.id) ? '已在期末' : '加入期末') + '</button>' +
    (tpl ? '<span class="spacer"></span>' + tpl : '') +
    '<button class="btn btn-xs btn-danger" data-act="delete-entry" data-id="' + attr(e.id) + '" type="button">删除</button>' +
  '</div>';

  return '<div class="mastery-bar">' +
      '<span class="mastery-copy"><span class="mastery-q">这道题现在会了吗？</span> <span class="mastery-hint"><b>已掌握</b>：少复习一次；<b>未掌握</b>：继续排进复习。</span></span>' +
      '<span class="mastery-btns">' +
        '<button class="m-btn' + (e.status === 'mastered' ? ' is-on' : '') + '" data-act="set-mastery" data-id="' + attr(e.id) + '" data-value="mastered" data-mastery="mastered" aria-pressed="' + (e.status === 'mastered') + '" type="button"><span class="tick">✓</span>已掌握</button>' +
        '<button class="m-btn' + (e.status === 'unmastered' ? ' is-on' : '') + '" data-act="set-mastery" data-id="' + attr(e.id) + '" data-value="unmastered" data-mastery="unmastered" aria-pressed="' + (e.status === 'unmastered') + '" type="button"><span class="tick">✕</span>未掌握</button>' +
      '</span>' +
    '</div>' +
    entryErrorTagHtml(e) +
    (typeof autoAiPanel === 'function' ? autoAiPanel(e) : '') +
    '<div class="entry-blocks">' + blocks + '</div>' +
    ((e.blocks || []).some(function (b) { return b && (b.key === 'analysis' || b.key === 'explanation') && String(b.md || '').trim(); }) ? entrySamePointHtml(e) : '') +
    tplNotes + variants + relatedHtml + review + (typeof entryNoteHtml === 'function' ? entryNoteHtml(e) : '') + foot;
}

function renderBlock(b, i, e) {
  var cls = 'block block-' + (b.key || 'extra');
  var num = pad(i + 1, 2);
  return '<section class="' + cls + '">' +
    '<div class="block-head"><span class="block-num">' + num + '</span><h3 class="block-title">' + renderInline(b.title || '内容') + '</h3></div>' +
    '<div class="md">' + (function () {
      var body = renderMarkdown(stripTypePrefix(b.md));
      return /^(?:question|original|stem)$/.test(b.key || '') && typeof formatOptionParagraphs === 'function'
        ? formatOptionParagraphs(body)
        : body;
    })() + '</div>' + entryAttachmentsHtml(e, b.key) +
  '</section>';
}

/* ---------- mastery / review handlers ---------- */
function setMastery(entryId, value) {
  var e = findEntry(state.activeSubject, entryId);
  if (!e) return;
  e.status = value === 'mastered' ? 'mastered' : 'unmastered';
  e.review.mastered = e.status === 'mastered';
  var block = reviewLogBlockFor(e);
  block.md = removeMasteryLogLine(stripPendingReviewLabel(block.md));
  if (e.status === 'mastered') {
    var line = '- ' + formatDate(nowIso()) + ' · 已掌握';
    block.md = String(block.md || '').trim();
    block.md = block.md ? block.md + '\n' + line : line;
  }
  if (!String(block.md || '').trim()) {
    e.blocks = e.blocks.filter(function (b) { return b !== block; });
  }
  touchEntry(e);
  markDirty();
  if (state.activeView === 'entries') {
    var open = ui.open[e.id];
    ui.open[e.id] = open;
    render();
    var card = document.getElementById('entry-' + e.id);
    if (card) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  } else {
    render();
  }
  toast(e.status === 'mastered' ? '已掌握，复习记录已更新' : '未掌握，复习记录已删除', { title: e.status === 'mastered' ? '已标记掌握' : '已取消掌握', detail: '题目：' + e.code + ' · ' + (e.summary || '') });
}

function reviewLogBlockFor(e) {
  e.blocks = e.blocks || [];
  var block = e.blocks.filter(function (b) {
    return b && (b.key === 'reviewlog' || /复习记录/.test(String(b.title || '')));
  })[0];
  if (!block) {
    block = { key: 'reviewlog', title: '复习记录', md: '' };
    e.blocks.push(block);
  }
  return block;
}

function removeReviewLogDay(block, day) {
  var label = reviewDayLabel(day);
  var re = new RegExp('(?:^|\\n)-[^\\n]*\\b' + label + '\\b[^\\n]*复习打卡[^\\n]*', 'g');
  block.md = String(block.md || '').replace(re, '').replace(/\n{3,}/g, '\n\n').trim();
}

function reviewRatingLabel(rating) {
  return rating === 'again' ? '不熟' : rating === 'hard' ? '模糊' : rating === 'good' ? '掌握' : rating === 'easy' ? '熟练' : '';
}

function toggleReview(entryId, day, force, rating, subject) {
  subject = subject || state.activeSubject;
  var e = findEntry(subject, entryId);
  if (!e) return;
  var wasOn = !!e.review[day];
  if (!wasOn && !reviewAbsoluteUnlocked(e, day)) {
    var at = reviewUnlockTimestamp(e, day);
    toast(reviewDayLabel(day) + ' 将在 ' + formatDate(new Date(at).toISOString()).slice(0, 16) + ' 解锁', { title: '复习未到时间', detail: '题目：' + e.code + ' · ' + (e.summary || ''), kind: 'review' });
    return;
  }
  if (!wasOn) {
    var nextDay = reviewPlanKeys(e).filter(function (d) { return !e.review[d]; })[0];
    if (nextDay && day !== nextDay) {
      toast('请先完成 ' + reviewDayLabel(nextDay), { title: '复习顺序提示', detail: '题目：' + e.code + ' · ' + (e.summary || ''), kind: 'review' });
      return;
    }
    if (!reviewDayUnlocked(e, day)) {
      var available = reviewDayAvailableAt(e, day);
      toast(reviewDayLabel(day) + ' 还需等到 ' + formatDate(new Date(available).toISOString()).slice(0, 16), { title: '复习未到时间', detail: '题目：' + e.code + ' · ' + (e.summary || ''), kind: 'review' });
      return;
    }
    if (!reviewCanOpenDay(e, day)) {
      toast('请按顺序完成前面的复习节点', { title: '复习顺序提示', detail: '题目：' + e.code + ' · ' + (e.summary || ''), kind: 'review' });
      return;
    }
  }
  if (wasOn && !force) {
    var planForConfirm = reviewPlanKeys(e);
    var confirmedLater = planForConfirm.slice(planForConfirm.indexOf(day) + 1).filter(function (d) { return e.review[d]; });
    if (confirmedLater.length) {
      confirmDialog(
        '取消打卡会清除后续记录',
        '取消「' + reviewDayLabel(day) + '」后，后面已完成的 ' + confirmedLater.length + ' 个复习节点（' +
          confirmedLater.map(reviewDayLabel).join('、') + '）也会一起清除，无法撤销。是否继续？',
        function () { toggleReview(entryId, day, true, rating, subject); },
        true,
        '确认取消打卡'
      );
      return;
    }
  }
  e.review[day] = !wasOn;
  e.reviewAt = e.reviewAt || {};
  e.reviewRating = e.reviewRating || {};
  if (!wasOn) {
    e.reviewAt[day] = nowIso();
    if (rating === 'again' || rating === 'hard' || rating === 'good' || rating === 'easy') e.reviewRating[day] = rating;
    else delete e.reviewRating[day];
  } else {
    delete e.reviewAt[day];
    delete e.reviewRating[day];
  }
  var block = reviewLogBlockFor(e);
  var label = reviewDayLabel(day);
  removeReviewLogDay(block, day);
  if (wasOn) {
    var planKeys = reviewPlanKeys(e);
    var dayIndex = planKeys.indexOf(day);
    planKeys.slice(dayIndex + 1).forEach(function (later) {
      if (!e.review[later]) return;
      e.review[later] = false;
      if (e.reviewAt) delete e.reviewAt[later];
      if (e.reviewRating) delete e.reviewRating[later];
      removeReviewLogDay(block, later);
    });
  }
  if (!wasOn) {
    block.md = stripPendingReviewLabel(block.md);
    var ratingLabel = reviewRatingLabel(rating);
    var line = '- ' + formatDate(nowIso()) + ' · ' + label + ' 复习打卡' + (ratingLabel ? ' · ' + ratingLabel : '');
    block.md = String(block.md || '').trim();
    block.md = block.md ? block.md + '\n' + line : line;
    toast('已记录 ' + label + ' 复习' + (ratingLabel ? ' · ' + ratingLabel : ''), { title: '复习打卡 · ' + label + (ratingLabel ? ' · ' + ratingLabel : ''), detail: '题目：' + e.code + ' · ' + (e.summary || ''), kind: 'review' });
  } else {
    toast('已取消 ' + label + ' 打卡，复习记录已同步删除', { title: '已取消复习 · ' + label, detail: '题目：' + e.code + ' · ' + (e.summary || ''), kind: 'review' });
  }
  if (!String(block.md || '').trim()) {
    e.blocks = e.blocks.filter(function (b) { return b !== block; });
  }
  touchEntry(e);
  markDirty();
  render();
  var card = document.getElementById('entry-' + e.id);
  if (card) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function toggleEntry(entryId) {
  ui.open[entryId] = !ui.open[entryId];
  render();
  var card = document.getElementById('entry-' + entryId);
  if (card && ui.open[entryId]) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

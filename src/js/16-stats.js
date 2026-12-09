/* =========================================================
   16-stats — 统计中心（真实数据，不编造）
   ========================================================= */
function statsAllEntries() {
  var rows = [];
  SUBJECTS.forEach(function (s) {
    entriesOf(s.id).forEach(function (e) { rows.push({ subject: s, entry: e }); });
  });
  return rows;
}

function statsActivitySeries(days) {
  days = Math.max(7, Number(days) || 14);
  var buckets = {};
  var now = new Date();
  var start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  for (var i = 0; i < days; i++) {
    var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    var key = localDayKey(d);
    buckets[key] = { key: key, date: d, reviews: 0, updates: 0 };
  }
  statsAllEntries().forEach(function (row) {
    var e = row.entry || {};
    var at = e.reviewAt && typeof e.reviewAt === 'object' ? e.reviewAt : null;
    if (at) {
      Object.keys(at).forEach(function (k) {
        var d = new Date(at[k]);
        if (isNaN(d.getTime())) return;
        var key = localDayKey(d);
        if (buckets[key]) buckets[key].reviews++;
      });
    }
    var u = new Date(e.updatedAt || e.date || '');
    if (!isNaN(u.getTime())) {
      var uk = localDayKey(u);
      if (buckets[uk]) buckets[uk].updates++;
    }
  });
  var list = Object.keys(buckets).map(function (k) { return buckets[k]; }).sort(function (a, b) { return a.key.localeCompare(b.key); });
  var peak = 0;
  var totalReviews = 0;
  var totalUpdates = 0;
  list.forEach(function (x) {
    x.total = x.reviews + x.updates;
    x.label = (x.date.getMonth() + 1) + ' 月 ' + x.date.getDate() + ' 日';
    x.short = (x.date.getMonth() + 1) + '/' + x.date.getDate();
    x.weekday = ['日', '一', '二', '三', '四', '五', '六'][x.date.getDay()];
    peak = Math.max(peak, x.total);
    totalReviews += x.reviews;
    totalUpdates += x.updates;
  });
  return { days: list, peak: Math.max(1, peak), totalReviews: totalReviews, totalUpdates: totalUpdates };
}

function statsSubjectRows() {
  return SUBJECTS.map(function (s) {
    var st = statsFor(s.id);
    return { subject: s, st: st };
  });
}

function statsTotals(rows) {
  var out = { total: 0, mastered: 0, unmastered: 0, bank: 0, templates: 0, notes: 0, reviews30: 0 };
  rows.forEach(function (r) {
    out.total += r.st.total;
    out.mastered += r.st.mastered;
    out.unmastered += r.st.unmastered;
    out.bank += r.st.bank;
    out.templates += r.st.templates;
    out.notes += r.st.notes || 0;
  });
  var inv = typeof libraryInventory === 'function' ? libraryInventory() : null;
  if (inv) {
    out.bank = inv.totalBank;
    out.templates = inv.totalTemplates;
    out.bankBuiltIn = inv.builtInBank;
    out.bankUser = inv.userBank;
    out.templatesBuiltIn = inv.builtInTemplates;
    out.templatesUser = inv.userTemplates;
    out.duplicateBank = inv.duplicateBank;
    out.duplicateTemplates = inv.duplicateTemplates;
  }
  out.queue = typeof reviewQueueStats === 'function' ? reviewQueueStats() : { dueToday: 0, overdue: 0, completedToday: 0, remaining: 0, progress: 0, bySubject: {} };
  out.pct = out.total ? Math.round((out.mastered / out.total) * 100) : 0;
  var since = Date.now() - 30 * 86400000;
  statsAllEntries().forEach(function (row) {
    var at = row.entry && row.entry.reviewAt;
    if (!at || typeof at !== 'object') return;
    Object.keys(at).forEach(function (k) {
      var d = new Date(at[k]);
      if (!isNaN(d.getTime()) && d.getTime() >= since) out.reviews30++;
    });
  });
  return out;
}

function statsErrorRows(rows) {
  var groups = new Map();
  rows.forEach(function (row) {
    var labels = entryErrorTypes(row.entry);
    (labels.length ? labels : [null]).forEach(function (label) {
      var value = label == null ? ENTRY_ERRORS_UNLABELED : entryErrorFilterKey(label);
      if (!groups.has(value)) groups.set(value, { label: label == null ? '未标错因' : label, counts: new Map() });
      var counts = groups.get(value).counts;
      counts.set(row.subject.id, (counts.get(row.subject.id) || 0) + 1);
    });
  });
  return Array.from(groups, function (pair) {
    var value = pair[0];
    var group = pair[1];
    var counts = group.counts;
    var subjects = SUBJECTS.filter(function (s) { return counts.has(s.id); }).map(function (s) {
      return { subject: s, count: counts.get(s.id) };
    });
    return {
      value: value, label: group.label, subjects: subjects,
      total: subjects.reduce(function (sum, row) { return sum + row.count; }, 0)
    };
  }).sort(function (a, b) { return b.total - a.total || a.label.localeCompare(b.label); });
}

function statsChapterRows(rows) {
  var map = new Map();
  rows.forEach(function (row) {
    var e = row.entry || {};
    var chapter = e.chapter || '未分章';
    var key = JSON.stringify([row.subject.id, chapter]);
    if (!map.has(key)) map.set(key, { chapter: chapter, subject: row.subject, total: 0, mastered: 0 });
    var group = map.get(key);
    group.total++;
    if (e.status === 'mastered') group.mastered++;
  });
  return Array.from(map.values()).sort(function (a, b) {
    return b.total - a.total || a.chapter.localeCompare(b.chapter);
  }).slice(0, 8);
}

function statsExamRows() {
  var list = (typeof finalData === 'function' ? (finalData().examHistory || []) : []).filter(function (m) {
    return m && m.status === 'submitted' && m.result;
  });
  return list.slice().sort(function (a, b) {
    return String(b.archivedAt || b.createdAt || b.startedAt || '').localeCompare(String(a.archivedAt || a.createdAt || a.startedAt || ''));
  }).slice(0, 6).map(function (m) {
    var sid = m.subject || (m.questions && m.questions[0] ? m.questions[0].subject : '');
    var subj = SUBJ_BY_ID[sid] || null;
    return {
      title: m.title || '标准题库模拟考',
      subject: subj ? subj.name : '四科',
      date: m.createdAt || m.startedAt || m.archivedAt || '',
      score: Math.round((Number(m.result && m.result.total) || 0) * 10) / 10,
      count: (m.questions || []).length
    };
  });
}

function statsTrendHtml(series) {
  var max = series.peak;
  var bars = series.days.map(function (d) {
    var h = d.total ? Math.max(6, Math.round((d.total / max) * 100)) : 2;
    var reviewH = d.total ? Math.round((d.reviews / d.total) * h) : 0;
    var updateH = Math.max(0, h - reviewH);
    var title = d.label + '：复习 ' + d.reviews + ' 次，更新 ' + d.updates + ' 条';
    return '<div class="stats-chart-col" title="' + attr(title) + '">' +
      '<div class="stats-chart-bar" style="height:' + h + '%">' +
        (reviewH ? '<i class="is-review" style="height:' + Math.round((reviewH / h) * 100) + '%"></i>' : '') +
        (updateH ? '<i class="is-update" style="height:' + Math.round((updateH / h) * 100) + '%"></i>' : '') +
      '</div>' +
      '<span class="stats-chart-label">' + esc(d.short) + '</span>' +
    '</div>';
  }).join('');
  var empty = series.totalReviews === 0 && series.totalUpdates === 0;
  if (empty) {
    return '<div class="stats-chart-empty"><div class="stats-chart-empty-line" aria-hidden="true"></div>' +
      '<div><b>近 14 天还没有学习记录</b><span>复习打卡或更新错题后，这里会显示每天的变化；先从题库挑一道，或打开一条错题复习。</span></div>' +
      '<div class="stats-chart-empty-actions"><button class="btn btn-xs" data-act="nav-view" data-view="bank" type="button">去题库</button><button class="btn btn-xs" data-act="nav-view" data-view="entries" type="button">看错题</button></div>' +
    '</div>';
  }
  var peakDay = series.days.reduce(function (best, d) { return !best || d.total > best.total ? d : best; }, null);
  var readout = '<p class="stats-insight">14 天共复习 ' + series.totalReviews + ' 次、更新 ' + series.totalUpdates + ' 条' +
    (peakDay && peakDay.total ? '；最忙的一天是 ' + esc(peakDay.label) + '（' + peakDay.total + ' 条记录）。' : '。') + '</p>';
  return '<div class="stats-chart" role="img" aria-label="近 14 天学习记录，复习 ' + series.totalReviews + ' 次，条目更新 ' + series.totalUpdates + ' 条">' + bars + '</div>' +
    '<div class="stats-chart-foot"><span><i class="legend-dot is-review"></i>复习打卡 ' + series.totalReviews + ' 次</span><span><i class="legend-dot is-update"></i>条目更新 ' + series.totalUpdates + ' 条</span></div>' +
    readout;
}

function statsSubjectHtml(rows) {
  var max = 1;
  rows.forEach(function (r) { max = Math.max(max, r.st.total); });
  var total = rows.reduce(function (n, r) { return n + r.st.total; }, 0);
  var mastered = rows.reduce(function (n, r) { return n + r.st.mastered; }, 0);
  var top = rows.slice().sort(function (a, b) { return b.st.total - a.st.total; })[0];
  return '<div class="stats-subject-list">' + rows.map(function (r) {
    var st = r.st;
    var w = st.total ? Math.max(4, Math.round((st.total / max) * 100)) : 0;
    return '<a class="stats-subject-row" href="#/' + attr(subjectRouteId(r.subject.id)) + '/overview" style="--subj:var(--' + attr(r.subject.id) + ')">' +
      '<span class="stats-subject-name"><i class="subject-dot" aria-hidden="true"></i>' + esc(r.subject.name) + '</span>' +
      '<span class="stats-subject-track"><i style="width:' + w + '%"></i></span>' +
      '<span class="stats-subject-num">' + st.total + ' <small>错题</small></span>' +
      '<span class="stats-subject-meta">' + st.pct + '% 掌握 · ' + st.bank + ' 题库</span>' +
    '</a>';
  }).join('') + '</div>' +
    '<p class="stats-insight">累计 ' + total + ' 条错题，整体掌握 ' + (total ? Math.round((mastered / total) * 100) : 0) + '%' +
    (top && top.st.total ? '；错题最多的是' + esc(top.subject.name) + '（' + top.st.total + ' 条）。' : '。') + '</p>';
}

function statsFilterButton(subject, facet, value, label) {
  return '<button class="btn btn-sm" data-act="stats-entry-filter" data-subject="' + attr(subject.id) + '" data-facet="' +
    attr(facet) + '" data-value="' + attr(value) + '" type="button">' + esc(label) + '</button>';
}

function statsErrorHtml(rows) {
  if (!rows.length) return emptyState('还没有错因记录', '给错题标记错因后，可以从这里查看各科对应的题目。');
  return '<div class="stats-error-list">' + rows.map(function (row) {
    var width = Math.round(row.total / rows[0].total * 100);
    return '<details class="stats-error-group"><summary><b>' + esc(row.label) + '</b><span class="stats-error-count">' + row.total + ' 道</span>' +
      '<i class="stats-error-meter" aria-hidden="true"><i style="width:' + width + '%"></i></i></summary>' +
      '<div class="stats-error-actions">' + row.subjects.map(function (group) {
        return statsFilterButton(group.subject, 'error', row.value, group.subject.name + ' · ' + group.count + ' 道');
      }).join('') + '</div></details>';
  }).join('') + '</div>';
}

function statsChapterHtml(rows) {
  if (!rows.length) return emptyState('还没有章节数据', '录入第一道错题后，这里会按章节显示分布与掌握情况。', '<button class="btn" data-act="nav-view" data-view="bank" type="button">去题库挑一道</button>');
  var max = 1;
  rows.forEach(function (r) { max = Math.max(max, r.total); });
  return '<div class="stats-chapter-list">' + rows.map(function (r) {
    var pct = Math.round((r.mastered / r.total) * 100);
    return '<div class="stats-chapter-row">' +
      '<div class="stats-chapter-head"><div><b>' + esc(r.chapter) + '</b><small>' + esc(r.subject.name) + ' · 已掌握 ' + pct + '%</small></div>' +
      statsFilterButton(r.subject, 'chapter', r.chapter, '看 ' + r.total + ' 道错题') + '</div>' +
      '<div class="stats-chapter-track"><i style="width:' + Math.max(4, Math.round((r.total / max) * 100)) + '%"></i><em style="width:' + pct + '%"></em></div>' +
    '</div>';
  }).join('') + '</div>';
}

function statsExamHtml(rows) {
  if (!rows.length) return emptyState('还没有交卷记录', '完成一次标准题库模拟考后，成绩会出现在这里；草稿和进行中的考试不计数。', '<button class="btn" data-act="nav-final" type="button">去期末复习</button>');
  var best = rows.slice().sort(function (a, b) { return b.score - a.score; })[0];
  var avg = Math.round(rows.reduce(function (n, r) { return n + r.score; }, 0) / rows.length);
  return '<div class="stats-exam-list">' + rows.map(function (r) {
    return '<div class="stats-exam-row">' +
      '<div><b>' + esc(r.title) + '</b><span>' + esc(r.subject) + ' · ' + esc(formatDate(r.date)) + ' · ' + r.count + ' 题</span></div>' +
      '<em>' + r.score + '<small> / 100</small></em>' +
    '</div>';
  }).join('') + '</div>' +
    '<p class="stats-insight">最近 ' + rows.length + ' 次平均 ' + avg + ' 分' + (best ? '，最高 ' + best.score + ' 分（' + esc(best.title) + '）。' : '。') + '</p>';
}

function viewStats() {
  var rows = statsSubjectRows();
  var totals = statsTotals(rows);
  var series = statsActivitySeries(14);
  var entries = statsAllEntries();
  var errors = statsErrorRows(entries);
  var chapters = statsChapterRows(entries);
  var exams = statsExamRows();
  var examCount = (typeof finalData === 'function' ? (finalData().examHistory || []).filter(function (m) { return m && m.status === 'submitted'; }).length : 0);

  var hero = '<section class="folio-hero stats-hero">' +
    '<div class="folio-kicker"><span class="folio-rule" aria-hidden="true"></span>STUDY FOLIO · 统计中心</div>' +
    '<div class="stats-hero-grid">' +
      '<div class="stats-hero-copy">' +
        '<h1 class="folio-title">学习统计</h1>' +
        '<p class="folio-lede">把错题、复习、模拟考摊开看：哪些章节反复出错，哪一科在变稳，最近 30 天学了多少。<span class="page-nb">数字只来自本机记录，不做估算。</span></p>' +
      '</div>' +
      '<div class="stats-hero-figure"><span class="stats-figure-num">' + totals.total + '</span><span class="stats-figure-label">累计错题</span><span class="stats-figure-sub">' + totals.mastered + ' 已掌握 · ' + totals.unmastered + ' 待复习</span></div>' +
    '</div>' +
  '</section>';

  var queue = totals.queue || { dueToday: 0, overdue: 0, completedToday: 0, remaining: 0, progress: 0 };
  var metrics = '<section class="stats-metrics" aria-label="学习总量">' +
    statCard(totals.bank, '可用题库', '', '内置 ' + (totals.bankBuiltIn || 0) + ' · 自建/导入 ' + (totals.bankUser || 0)) +
    statCard(totals.templates, '可用模板', '', '内置 ' + (totals.templatesBuiltIn || 0) + ' · 自建/导入 ' + (totals.templatesUser || 0)) +
    statCard(queue.remaining, '今日待复习', 'mastered', queue.overdue ? '逾期 ' + queue.overdue + ' 道' : '今日到期 ' + queue.dueToday + ' 道') +
    statCard(examCount, '已交模拟考', '', '近 30 天复习 ' + totals.reviews30 + ' 次') +
  '</section>';

  return hero + metrics +
    '<div class="stats-layout">' +
      '<section class="panel stats-panel stats-panel-wide"><div class="panel-head"><h2 class="panel-title">近 14 天学习记录</h2><span class="panel-sub">复习打卡 + 条目更新</span></div><div class="panel-body">' + statsTrendHtml(series) + '</div></section>' +
      '<section class="panel stats-panel"><div class="panel-head"><h2 class="panel-title">四科对比</h2><span class="panel-sub">错题量 / 掌握率</span></div><div class="panel-body">' + statsSubjectHtml(rows) + '</div></section>' +
      '<section class="panel stats-panel"><div class="panel-head"><h2 class="panel-title">错因分布</h2><span class="panel-sub">按条目标记统计</span></div><div class="panel-body">' + statsErrorHtml(errors) + '</div></section>' +
      '<section class="panel stats-panel"><div class="panel-head"><h2 class="panel-title">章节分布</h2><span class="panel-sub">错题最多的 8 章</span></div><div class="panel-body">' + statsChapterHtml(chapters) + '</div></section>' +
      '<section class="panel stats-panel stats-panel-wide"><div class="panel-head"><h2 class="panel-title">模拟考成绩</h2><span class="panel-sub">最近 6 次已交卷</span></div><div class="panel-body">' + statsExamHtml(exams) + '</div></section>' +
    '</div>' +
    '<p class="stats-footnote">统计范围：本机浏览器（IndexedDB）中的错题、复习打卡、题库与模拟考记录。导出备份再导入不会重复计数。</p>';
}

// 真实复习队列：按“第一未打卡节点”判断到期与逾期。
function reviewQueueStats(nowMs) {
  var now = nowMs == null ? Date.now() : Number(nowMs);
  var today = new Date(now);
  today.setHours(0, 0, 0, 0);
  var start = today.getTime();
  var end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).getTime();
  var out = {
    dueToday: 0, overdue: 0, completedToday: 0, remaining: 0, progress: 0,
    bySubject: {}, firstDue: null
  };
  SUBJECTS.forEach(function (s) {
    out.bySubject[s.id] = { dueToday: 0, overdue: 0, completedToday: 0, remaining: 0 };
  });
  SUBJECTS.forEach(function (s) {
    var bucket = out.bySubject[s.id];
    entriesOf(s.id).forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      var keys = reviewPlanKeys(e);
      var next = '';
      for (var i = 0; i < keys.length; i++) {
        if (!(e.review && e.review[keys[i]])) { next = keys[i]; break; }
      }
      if (next) {
        var at = reviewDayAvailableAt(e, next);
        if (at != null && at < end) {
          if (at < start) { out.overdue++; bucket.overdue++; }
          else { out.dueToday++; bucket.dueToday++; }
          if (!out.firstDue || at < out.firstDue.at) {
            out.firstDue = { subjectId: s.id, entryId: e.id, day: next, at: at };
          }
        }
      }
      var done = e.reviewAt && typeof e.reviewAt === 'object' ? e.reviewAt : null;
      if (done) {
        Object.keys(done).forEach(function (k) {
          var d = new Date(done[k]);
          if (!isNaN(d.getTime()) && d.getTime() >= start && d.getTime() < end) {
            out.completedToday++;
            bucket.completedToday++;
          }
        });
      }
    });
    bucket.remaining = bucket.dueToday + bucket.overdue;
  });
  out.remaining = out.dueToday + out.overdue;
  var base = out.completedToday + out.remaining;
  out.progress = base ? Math.round((out.completedToday / base) * 100) : 0;
  return out;
}

// 复习连续天数与近 7 天实际打卡。只读 reviewAt，不修改条目。
function reviewStreakStats(nowMs) {
  var now = nowMs == null ? Date.now() : Number(nowMs);
  var counts = {};
  SUBJECTS.forEach(function (s) {
    entriesOf(s.id).forEach(function (e) {
      var done = e && e.reviewAt;
      if (!done || typeof done !== 'object') return;
      Object.keys(done).forEach(function (k) {
        var d = new Date(done[k]);
        if (isNaN(d.getTime())) return;
        var key = reviewLocalDateKey(d.getTime());
        counts[key] = (counts[key] || 0) + 1;
      });
    });
  });
  var today = new Date(now);
  today.setHours(0, 0, 0, 0);
  var days = [];
  var weekTotal = 0;
  for (var i = 6; i >= 0; i--) {
    var d = new Date(today.getTime() - i * 86400000);
    var key = reviewLocalDateKey(d.getTime());
    var count = counts[key] || 0;
    weekTotal += count;
    days.push({ key: key, date: (d.getMonth() + 1) + '-' + d.getDate(), label: '日一二三四五六'.charAt(d.getDay()), count: count, isToday: i === 0 });
  }
  var cursor = new Date(today.getTime());
  if (!counts[reviewLocalDateKey(cursor.getTime())]) cursor = new Date(today.getTime() - 86400000);
  var streak = 0;
  while (counts[reviewLocalDateKey(cursor.getTime())]) {
    streak++;
    cursor = new Date(cursor.getTime() - 86400000);
  }
  return { streak: streak, weekTotal: weekTotal, days: days };
}

function reviewLocalDateKey(ts) {
  var d = new Date(ts);
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

// 未来 7 天（不含逾期）第一未打卡节点的到期数量，用于安排节奏。
function reviewForecastStats(nowMs, daysCount) {
  var now = nowMs == null ? Date.now() : Number(nowMs);
  var count = Math.max(1, Math.min(14, Number(daysCount) || 7));
  var today = new Date(now);
  today.setHours(0, 0, 0, 0);
  var end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + count + 1).getTime();
  var bucketIndexes = {};
  var buckets = [];
  var total = 0;
  for (var i = 0; i < count; i++) {
    var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1);
    bucketIndexes[d.getTime()] = i;
    buckets.push({ date: (d.getMonth() + 1) + '-' + d.getDate(), label: '日一二三四五六'.charAt(d.getDay()), count: 0 });
  }
  SUBJECTS.forEach(function (s) {
    entriesOf(s.id).forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      var keys = reviewPlanKeys(e);
      var next = '';
      for (var i = 0; i < keys.length; i++) if (!(e.review && e.review[keys[i]])) { next = keys[i]; break; }
      if (!next) return;
      var at = reviewDayAvailableAt(e, next);
      if (at == null || at >= end) return;
      var local = new Date(at);
      local.setHours(0, 0, 0, 0);
      var idx = bucketIndexes[local.getTime()];
      if (idx == null) return;
      buckets[idx].count++;
      total++;
    });
  });
  return { total: total, days: buckets };
}

// 只报告、不修改数据；设置页与导入前用来判断结构是否完整。
function dataIntegrityReport() {
  var issues = [];
  var ids = {};
  var total = 0;
  SUBJECTS.forEach(function (s) {
    entriesOf(s.id).forEach(function (e) {
      if (!e || typeof e !== 'object') { issues.push(s.name + '：存在空条目'); return; }
      total++;
      if (!e.id) issues.push(s.name + '：条目缺少编号');
      else {
        var key = s.id + '|' + e.id;
        if (ids[key]) issues.push(s.name + '：编号重复 ' + e.id);
        ids[key] = true;
      }
      if (!e.summary && !(e.points && e.points.length)) issues.push((e.id || s.name) + '：缺少标题');
      if (e.reviewAt && typeof e.reviewAt === 'object') {
        Object.keys(e.reviewAt).forEach(function (k) {
          if (isNaN(new Date(e.reviewAt[k]).getTime())) issues.push((e.id || s.name) + '：复习时间无效 ' + k);
        });
      }
    });
  });
  if (typeof libraryInventory === 'function') {
    var inv = libraryInventory();
    if (inv.duplicateBank) issues.push('题库有 ' + inv.duplicateBank + ' 个重复 ID');
    if (inv.duplicateTemplates) issues.push('模板有 ' + inv.duplicateTemplates + ' 个重复 ID');
  }
  return { ok: issues.length === 0, count: issues.length, issues: issues.slice(0, 20), entries: total };
}

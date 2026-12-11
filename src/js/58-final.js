/* =========================================================
   58-final — 期末复习：计划、选题组卷、编辑、DOCX / PDF
   ========================================================= */
var FINAL_PHASES = [
  { key: 'base', label: '基础回顾', hint: '公式、模板与错因' },
  { key: 'train', label: '强化训练', hint: '高频题型与变式' },
  { key: 'sprint', label: '冲刺模拟', hint: '限时整套卷' }
];

function finalData() {
  if (!state.finalExam || typeof state.finalExam !== 'object') {
    state.finalExam = { date: '', duration: 120, items: [], papers: [], done: {} };
  }
  var fe = state.finalExam;
  if (!Array.isArray(fe.items)) fe.items = [];
  if (!Array.isArray(fe.papers)) fe.papers = [];
  if (!Array.isArray(fe.examHistory)) fe.examHistory = [];
  if (!fe.done || typeof fe.done !== 'object') fe.done = {};
  if (!fe.sectionSel || typeof fe.sectionSel !== 'object') fe.sectionSel = {};
  if (!(Number(fe.duration) > 0)) fe.duration = 120;
  if (!SUBJ_BY_ID[fe.subject]) fe.subject = SUBJ_BY_ID[state.activeSubject] ? state.activeSubject : 'gaodai';
  return fe;
}

function finalStartOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function finalParseDay(s) {
  var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  var d = new Date(+m[1], +m[2] - 1, +m[3]);
  return finalDateKey(d) === s ? d : null;
}
function finalDateKey(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2);
}
function finalAddDays(d, n) {
  var x = new Date(d.getTime());
  x.setDate(x.getDate() + n);
  return x;
}
function finalDaysBetween(a, b) {
  return Math.round((finalStartOfDay(b).getTime() - finalStartOfDay(a).getTime()) / 86400000);
}

function finalBlockMd(e, keys) {
  if (!e || !Array.isArray(e.blocks)) return '';
  for (var i = 0; i < keys.length; i++) {
    var b = e.blocks.filter(function (x) { return x && x.key === keys[i] && String(x.md || '').trim(); })[0];
    if (b) return String(b.md).trim();
  }
  return '';
}

function finalResolveItem(it) {
  if (!it || !it.subject) return null;
  var s = SUBJ_BY_ID[it.subject];
  if (!s) return null;
  if (it.type === 'entry') {
    var e = findEntry(it.subject, it.id);
    if (!e) return null;
    var q = finalBlockMd(e, ['original', 'question']) || String(e.summary || '');
    var a = finalBlockMd(e, ['answer', 'standard']) || finalBlockMd(e, ['analysis']) || '';
    return {
      key: it.key, subject: it.subject, type: 'entry', id: e.id,
      code: e.code, title: entryTitle(e), chapter: e.chapter || '未分章',
      status: e.status || 'unmastered', stars: normalizeStars(e.stars),
      question: q.trim(), answer: a.trim(), subjectName: s.name,
      standardSolution: (finalBlockMd(e, ['standard']) || '').trim(),
      detailedAnalysis: (finalBlockMd(e, ['analysis']) || '').trim(),
      points: Array.isArray(e.points) ? e.points.slice() : [],
      pitfalls: Array.isArray(e.pitfalls) ? e.pitfalls.slice() : (e.errorNote ? [String(e.errorNote)] : []),
      questionFigure: (e.attachments || []).filter(function (a) { return a && a.figure && /^(original|question|stem)$/.test(a.block || ''); })[0] || null,
      solutionFigure: (e.attachments || []).filter(function (a) { return a && a.figure && /^(standard|analysis)$/.test(a.block || ''); })[0] || null,
      questionType: 'subjective'
    };
  }
  if (it.type === 'bank') {
    var list = bankOf(it.subject);
    var b = list.filter(function (x) { return x.id === it.id; })[0];
    if (!b) return null;
    var ans = String(b.answer || b.standardSolution || (b.solution || []).join('\n') || '').trim();
    return {
      key: it.key, subject: it.subject, type: 'bank', id: b.id,
      code: b.id, title: b.title || '题库题', chapter: b.chapter || '未分章',
      status: 'unmastered', stars: normalizeStars(b.difficulty),
      question: String(b.question || b.title || '').trim(), answer: ans, subjectName: s.name,
      standardSolution: String(b.standardSolution || '').trim(),
      detailedAnalysis: String(b.detailedAnalysis || '').trim(),
      points: Array.isArray(b.points) ? b.points.slice() : (Array.isArray(b.pointKeys) ? b.pointKeys.slice() : []),
      pitfalls: Array.isArray(b.pitfalls) ? b.pitfalls.slice() : [],
      options: Array.isArray(b.options) ? b.options.slice() : [],
      correct: String(b.correct || ''),
      templateId: String(b.templateId || ''),
      pointKeys: Array.isArray(b.pointKeys) ? b.pointKeys.slice() : [],
      questionFigure: (typeof figureForBank === 'function' ? figureForBank(b.id, 'question') : null),
      solutionFigure: (typeof figureForBank === 'function' ? figureForBank(b.id, 'solution') : null),
      questionType: b.type === 'choice' ? 'choice' : b.type === 'fill' ? 'fill' : 'subjective'
    };
  }
  return null;
}

function finalMaterials() {
  return finalData().items.map(finalResolveItem).filter(Boolean);
}
function finalMaterialsForSubject(subject) {
  return finalMaterials().filter(function (m) { return m.subject === subject; });
}
function finalSelectedChapters(subject) {
  var fe = finalData();
  var arr = fe.chapterSel && fe.chapterSel[subject];
  return Array.isArray(arr) ? arr.filter(Boolean) : [];
}
function finalSelectedSections(subject) {
  var fe = finalData();
  var arr = fe.sectionSel && fe.sectionSel[subject];
  arr = Array.isArray(arr) ? arr.filter(Boolean) : [];
  var chs = finalSelectedChapters(subject);
  if (!chs.length) return [];
  var valid = [];
  chs.forEach(function (ch) { valid = valid.concat(chapterSectionsFor(subject, ch)); });
  return arr.filter(function (x) { return valid.indexOf(x) >= 0; });
}
function finalSectionsForChapter(subject, chapter) {
  var all = chapterSectionsFor(subject, chapter);
  return finalSelectedSections(subject).filter(function (x) { return all.indexOf(x) >= 0; });
}
var FINAL_PLAN_KNOWLEDGE = (typeof window !== 'undefined' && window.__FINAL_PLAN_KNOWLEDGE__) || { subjects: {} };
function finalKnowledgeFor(subject, chapter) {
  var pack = FINAL_PLAN_KNOWLEDGE && FINAL_PLAN_KNOWLEDGE.subjects ? FINAL_PLAN_KNOWLEDGE.subjects[subject] : null;
  if (!pack || !Array.isArray(pack.chapters)) return { book: '', skill: '', points: [] };
  var hit = pack.chapters.filter(function (c) { return c && c.chapter === chapter; })[0];
  if (!hit || !Array.isArray(hit.points)) return { book: pack.book || '', skill: pack.skill || '', points: [] };
  return { book: pack.book || '', skill: pack.skill || '', points: hit.points.slice() };
}
function finalPlanPointMatch(point, sections) {
  if (!sections || !sections.length) return true;
  var text = String((point && point.section) || '') + ' ' + String((point && point.source) || '');
  return sections.some(function (s) { return s && text.indexOf(s) >= 0; });
}

function finalAllChapters(subject) {
  var out = [], seen = {};
  function add(ch) {
    ch = String(ch || '').trim();
    if (!ch || seen[ch]) return;
    seen[ch] = true;
    out.push(ch);
  }
  bankOf(subject).forEach(function (b) { add(b && b.chapter); });
  templatesOf(subject).forEach(function (t) { add(t && t.chapter); });
  return out;
}
function finalOrderedSelectedChapters(subject) {
  var all = finalAllChapters(subject);
  var sel = finalSelectedChapters(subject);
  return all.filter(function (ch) { return sel.indexOf(ch) >= 0; });
}
function finalPlanChapters(subject) {
  var all = finalAllChapters(subject);
  var sel = finalSelectedChapters(subject);
  if (!sel.length) return all;
  var picked = all.filter(function (ch) { return sel.indexOf(ch) >= 0; });
  return picked.length ? picked : all;
}
function finalPlanTemplateSection(t, labels) {
  if (!t || !Array.isArray(t.sections)) return '';
  var keys = Array.isArray(labels) ? labels : [];
  for (var i = 0; i < keys.length; i++) {
    for (var j = 0; j < t.sections.length; j++) {
      var sec = t.sections[j];
      if (sec && String(sec.label || '').indexOf(keys[i]) >= 0 && String(sec.md || '').trim()) {
        return String(sec.md).trim();
      }
    }
  }
  return '';
}
function finalPlanTemplateFor(subject, chapter, example) {
  var list = templatesOf(subject).filter(function (t) { return t && t.chapter === chapter; });
  if (!list.length) return null;
  if (example && example.templateId) {
    var hit = list.filter(function (t) { return t.id === example.templateId; })[0];
    if (hit) return hit;
  }
  return list.slice().sort(function (a, b) {
    var sa = (finalPlanTemplateSection(a, ['标准步骤', '步骤骨架', '解题步骤', '步骤']) ? 5 : 0) + (finalPlanTemplateSection(a, ['易错点', '易错']) ? 3 : 0);
    var sb = (finalPlanTemplateSection(b, ['标准步骤', '步骤骨架', '解题步骤', '步骤']) ? 5 : 0) + (finalPlanTemplateSection(b, ['易错点', '易错']) ? 3 : 0);
    return sb - sa;
  })[0];
}
function finalPlanExampleScore(m) {
  var score = 0;
  if (m.questionType === 'subjective') score += 30;
  if (m.standardSolution) score += 20;
  if (m.detailedAnalysis) score += 20;
  if (m.templateId) score += 10;
  score += (Number(m.stars) || 2) * 2;
  var qLen = String(m.question || '').length;
  if (qLen >= 40 && qLen <= 260) score += 5;
  return score;
}
function finalPlanExamplesFor(subject, chapter) {
  var all = bankOf(subject).filter(function (b) { return b && b.chapter === chapter; });
  var sectionScope = finalSectionsForChapter(subject, chapter);
  if (sectionScope.length) {
    var scoped = all.filter(function (b) { return sectionScope.indexOf(finalAiSectionOf(subject, b)) >= 0; });
    if (scoped.length) all = scoped;
  }
  function rank(list) {
    return list.slice().sort(function (a, b) {
      return (finalPlanExampleScore(b) - finalPlanExampleScore(a)) || String(a.id).localeCompare(String(b.id));
    });
  }
  var picked = [], used = {};
  function take(list, limit) {
    var ranked = rank(list);
    for (var i = 0; i < ranked.length && i < limit; i++) {
      var b = ranked[i];
      if (!b || used[b.id]) continue;
      used[b.id] = true;
      picked.push(b);
    }
  }
  // 只排序原始题库条目，最后才解析少量候选，避免每次重排把整章题目都克隆一遍。
  take(all.filter(function (m) { return m.standardSolution && m.detailedAnalysis; }), 3);
  take(all.filter(function (m) { return m.standardSolution; }), 3);
  take(all, 4);
  return picked.slice(0, 2).map(function (b) {
    return finalResolveItem({ type: 'bank', subject: subject, id: b.id, key: finalItemKey(subject, 'bank', b.id) });
  }).filter(Boolean);
}
function finalPlanPlain(md, max) {
  var s = typeof plainText === 'function' ? plainText(md) : String(md || '').replace(/\$[^$]*\$/g, ' ');
  s = String(s || '').replace(/\s+/g, ' ').trim();
  max = Number(max) || 140;
  if (s.length > max) s = s.slice(0, max - 1) + '…';
  return s;
}
function finalPlanMemoryList(template, example) {
  var list = [];
  var identify = finalPlanTemplateSection(template, ['识别特征', '适用条件', '识别', '题型']);
  var method = finalPlanTemplateSection(template, ['首选方法', '标准步骤', '步骤骨架', '解题步骤', '步骤', '方法']);
  var pitfalls = finalPlanTemplateSection(template, ['易错点', '易错', '陷阱', '注意']);
  if (identify) list.push('先认题型：' + finalPlanPlain(identify, 110));
  if (method) list.push('考场起手：' + finalPlanPlain(method, 150));
  if (pitfalls) list.push('交卷前查：' + finalPlanPlain(pitfalls, 120));
  if (example && Array.isArray(example.points) && example.points.length) {
    list.push('本题要点：' + example.points.map(function (x) { return finalPlanPlain(x, 42); }).filter(Boolean).slice(0, 3).join(' / '));
  }
  if (!list.length) list.push('先口述模板的识别特征与第一步，再独立重做例题，最后对照标准解答补步骤。');
  return list.slice(0, 4);
}
function finalPlanModule(subject, chapter) {
  var tpls = templatesOf(subject).filter(function (t) { return t && t.chapter === chapter; });
  var examples = finalPlanExamplesFor(subject, chapter);
  var template = finalPlanTemplateFor(subject, chapter, examples[0]);
  var knowledge = finalKnowledgeFor(subject, chapter);
  var sections = finalSectionsForChapter(subject, chapter);
  var points = knowledge.points.filter(function (p) { return finalPlanPointMatch(p, sections); });
  if (!points.length && !sections.length) points = knowledge.points.slice();
  if (!points.length) {
    points = tpls.map(function (t) {
      return { name: String(t.title || '').trim(), detail: '本章模板：' + String(t.title || ''), section: '', source: chapter + ' · 模板库', memory: '' };
    }).filter(function (p) { return p.name; }).slice(0, 4);
  }
  if (!points.length) points = [{ name: chapter, detail: '本章重点见题库与模板库。', section: '', source: chapter, memory: '' }];
  return {
    chapter: chapter,
    templates: tpls,
    template: template,
    examples: examples,
    points: points,
    pointKeys: points.map(function (p) { return p.name; }).slice(0, 6),
    knowledge: knowledge,
    memory: finalPlanMemoryList(template, examples[0])
  };
}
function finalPlanModules(subject) {
  return finalPlanChapters(subject).map(function (chapter) { return finalPlanModule(subject, chapter); });
}

function finalAiCleanText(value, max) {
  var s = String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (/<\/?[A-Za-z][^>]*>/.test(s)) return '';
  if (s.indexOf('\uFFFD') >= 0) return '';
  if ((s.match(/\$/g) || []).length % 2) return '';
  max = Number(max) || 260;
  if (s.length > max) s = s.slice(0, max - 1) + '…';
  return s;
}
function finalAiPlanSignature(subject, chapters, sections) {
  var fe = finalData();
  return [subject, String(fe.date || ''), String(Number(fe.duration) || 120), (chapters || []).slice().sort().join('|'), (sections || []).slice().sort().join('|')].join('||');
}
function finalAiPlanFor(subject, chapters, sections) {
  var fe = finalData();
  var plan = fe && fe.aiPlan;
  if (!plan || !Array.isArray(plan.units) || !plan.units.length) return null;
  if (plan.sig !== finalAiPlanSignature(subject, chapters, sections)) return null;
  return plan;
}
function finalAiSnippet(value, max) {
  var s = String(value == null ? '' : value).replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (s.indexOf('\uFFFD') >= 0) return '';
  max = Number(max) || 120;
  if (s.length > max) s = s.slice(0, max - 1) + '…';
  return s;
}
function finalAiSectionOf(subject, item) {
  if (typeof sectionForItem === 'function') {
    try { return sectionForItem(subject, item); } catch (e) {}
  }
  return String((item && item.section) || '');
}
function finalAiScopeMatch(subject, chapter, item, chapters, sections) {
  if (chapters && chapters.length && chapters.indexOf(chapter) < 0) return false;
  if (!sections || !sections.length) return true;
  return sections.indexOf(finalAiSectionOf(subject, item)) >= 0;
}
function finalAiPersonalContext(subject, chapters, sections) {
  chapters = Array.isArray(chapters) ? chapters : [];
  sections = Array.isArray(sections) ? sections : [];
  var fe = finalData();
  var allEntries = (typeof entriesOf === 'function' ? entriesOf(subject) : []).filter(function (e) {
    return e && finalAiScopeMatch(subject, e.chapter || '', e, chapters, sections);
  });
  var unmastered = allEntries.filter(function (e) { return e.status !== 'mastered'; }).length;
  var entries = allEntries.slice().sort(function (a, b) {
    var am = a.status === 'mastered' ? 1 : 0, bm = b.status === 'mastered' ? 1 : 0;
    return (am - bm) || String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''));
  }).slice(0, 18).map(function (e) {
    return {
      id: String(e.id || ''),
      code: String(e.code || ''),
      chapter: String(e.chapter || ''),
      section: finalAiSectionOf(subject, e),
      title: finalAiSnippet(typeof entryTitle === 'function' ? entryTitle(e) : (e.summary || ''), 80),
      question: finalAiSnippet(finalBlockMd(e, ['original', 'question']) || e.summary || '', 150),
      errorTypes: (Array.isArray(e.errorTypes) ? e.errorTypes : []).slice(0, 4).map(function (x) { return finalAiSnippet(x, 20); }).filter(Boolean),
      errorNote: finalAiSnippet(e.errorNote || '', 110),
      status: e.status === 'mastered' ? 'mastered' : 'unmastered',
      hasSolution: !!finalBlockMd(e, ['standard'])
    };
  });
  var allPapers = (fe.papers || []).filter(function (p) {
    return p && (p.subject || (p.items && p.items[0] && p.items[0].subject)) === subject;
  });
  var papers = allPapers.slice().sort(function (a, b) {
    return String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''));
  }).slice(0, 4).map(function (p) {
    var rows = (p.items || []).filter(function (it) { return it && finalAiScopeMatch(subject, it.chapter || '', it, chapters, sections); });
    var chaptersUsed = [];
    rows.forEach(function (it) { if (it.chapter && chaptersUsed.indexOf(it.chapter) < 0) chaptersUsed.push(it.chapter); });
    return {
      title: finalAiSnippet(p.title || '模拟卷', 90),
      duration: Number(p.duration) || 0,
      createdAt: String(p.createdAt || ''),
      itemCount: rows.length,
      chapters: chaptersUsed,
      items: rows.slice(0, 8).map(function (it) {
        return { code: String(it.code || ''), chapter: String(it.chapter || ''), section: finalAiSectionOf(subject, it), score: Number(it.score) || 0 };
      })
    };
  }).filter(function (p) { return p.itemCount > 0; });
  var allExams = (fe.examHistory || []).filter(function (m) {
    var sid = m && (m.subject || (m.questions && m.questions[0] && m.questions[0].subject));
    return m && sid === subject && (m.status === 'submitted' || m.result);
  });
  var exams = allExams.slice().sort(function (a, b) {
    return String(b.createdAt || b.startedAt || '').localeCompare(String(a.createdAt || a.startedAt || ''));
  }).slice(0, 4).map(function (m) {
    var qs = (m.result && Array.isArray(m.result.questions) ? m.result.questions : []);
    var wrong = qs.filter(function (q) {
      if (!q) return false;
      if (!finalAiScopeMatch(subject, q.chapter || '', q, chapters, sections)) return false;
      return !q.correct || Number(q.score) < Number(q.max) * 0.6;
    });
    return {
      title: finalAiSnippet(m.title || '模拟考', 90),
      date: String(m.createdAt || m.startedAt || ''),
      score: Number(m.result && m.result.total) || 0,
      total: Number(m.result && Array.isArray(m.result.questions) ? m.result.questions.reduce(function (s, q) { return s + (Number(q.max) || 0); }, 0) : 0),
      questionCount: qs.length,
      wrong: wrong.slice(0, 6).map(function (q) {
        return {
          code: String(q.id || ''),
          chapter: String(q.chapter || ''),
          section: finalAiSectionOf(subject, q),
          title: finalAiSnippet(q.title || '', 70),
          question: finalAiSnippet(q.question || '', 130),
          userAnswer: finalAiSnippet(q.userChoice || q.userText || '', 100),
          errorPoints: (Array.isArray(q.errorPoints) ? q.errorPoints : []).slice(0, 3).map(function (x) { return finalAiSnippet(x, 80); })
        };
      })
    };
  }).filter(function (m) { return m.wrong.length > 0; });
  var wrongCount = 0;
  exams.forEach(function (m) { wrongCount += m.wrong.length; });
  return {
    entries: entries,
    papers: papers,
    exams: exams,
    stats: {
      entries: allEntries.length,
      unmastered: unmastered,
      papers: allPapers.length,
      exams: allExams.length,
      wrongQuestions: wrongCount
    }
  };
}
function finalAiPersonalSummary(plan) {
  var p = plan && plan.personal;
  if (!p) return '';
  var parts = [];
  if (p.entries) parts.push(p.entries + ' 道错题');
  if (p.papers) parts.push(p.papers + ' 张模拟卷');
  if (p.exams) parts.push(p.exams + ' 次模拟考');
  return parts.join(' · ');
}
function finalPlanFindPoint(module, name) {
  var points = module && Array.isArray(module.points) ? module.points : [];
  if (!points.length) return null;
  var want = String(name || '').replace(/\s+/g, '');
  if (want) {
    for (var i = 0; i < points.length; i++) {
      var key = String(points[i].name || '').replace(/\s+/g, '');
      if (key && (key === want || key.indexOf(want) >= 0 || want.indexOf(key) >= 0)) return points[i];
    }
  }
  return points[0];
}
function finalPlanFindExample(subject, chapter, id, kind, sections) {
  id = String(id || '').trim();
  if (!id) return null;
  if (kind === 'entry') {
    var entry = (typeof findEntry === 'function') ? findEntry(subject, id) : null;
    if (!entry || String(entry.chapter || '') !== chapter) return null;
    if (sections && sections.length && sections.indexOf(finalAiSectionOf(subject, entry)) < 0) return null;
    if (!finalBlockMd(entry, ['standard']) || !finalBlockMd(entry, ['original', 'question'])) return null;
    return finalResolveItem({ type: 'entry', subject: subject, id: entry.id, key: finalItemKey(subject, 'entry', entry.id) });
  }
  var hit = bankOf(subject).filter(function (b) {
    return b && b.id === id && b.chapter === chapter && (!sections || !sections.length || sections.indexOf(finalAiSectionOf(subject, b)) >= 0);
  })[0];
  if (!hit) return null;
  return finalResolveItem({ type: 'bank', subject: subject, id: hit.id, key: finalItemKey(subject, 'bank', hit.id) });
}
function finalAiUnitResolve(subject, chapters, modules, raw, sections) {
  if (!raw || typeof raw !== 'object') return null;
  var chapter = String(raw.chapter || '').trim();
  if ((chapters || []).indexOf(chapter) < 0) return null;
  var module = modules[chapter];
  if (!module) return null;
  var point = finalPlanFindPoint(module, raw.point || raw.pointName);
  var template = null;
  var templateId = String(raw.templateId || '').trim();
  if (templateId) template = module.templates.filter(function (t) { return t && t.id === templateId; })[0] || null;
  var exampleKind = raw.exampleKind === 'entry' ? 'entry' : 'bank';
  var example = finalPlanFindExample(subject, chapter, raw.exampleId, exampleKind, sections);
  if (!example) {
    example = module.examples[0] || null;
    exampleKind = 'bank';
  }
  if (!template) template = (example && finalPlanTemplateFor(subject, chapter, example)) || module.template;
  var memory = finalAiCleanText(raw.memory, 220);
  if (point && memory) point = Object.assign({}, point, { memory: memory, memoryHook: '', exam: '' });
  return {
    chapter: chapter,
    pointName: point ? String(point.name || '').trim() : '',
    pointSection: point ? String(point.section || '').trim() : '',
    pointSource: point ? String(point.source || '').trim() : '',
    point: point,
    templateId: template ? String(template.id || '').trim() : '',
    template: template,
    exampleId: example ? String(example.id || '').trim() : '',
    exampleKind: exampleKind,
    example: example,
    task: finalAiCleanText(raw.task || raw.focus, 240),
    reason: finalAiCleanText(raw.reason || raw.why || '', 150),
    memory: memory
  };
}
function finalAiNormalizePlan(subject, chapters, sections, raw, model, personal) {
  var list = raw && (Array.isArray(raw.units) ? raw.units : (Array.isArray(raw.days) ? raw.days : null));
  if (!list || !list.length) throw new Error('AI 没有返回可用的复习单元');
  var modules = {};
  chapters.forEach(function (chapter) { modules[chapter] = finalPlanModule(subject, chapter); });
  var units = [];
  list.slice(0, 120).forEach(function (item) {
    var unit = finalAiUnitResolve(subject, chapters, modules, item, sections);
    if (!unit) return;
    units.push({
      chapter: unit.chapter, pointName: unit.pointName, templateId: unit.templateId,
      exampleId: unit.exampleId, exampleKind: unit.exampleKind, task: unit.task, reason: unit.reason, memory: unit.memory
    });
  });
  if (!units.length) throw new Error('AI 返回的章节或题号与本地题库不一致');
  var filled = 0;
  chapters.forEach(function (chapter) {
    if (units.some(function (u) { return u.chapter === chapter; })) return;
    var module = modules[chapter];
    if (!module) return;
    var point = module.points[0] || null;
    var template = module.template || null;
    var example = module.examples[0] || null;
    units.push({
      chapter: chapter,
      pointName: point ? String(point.name || '').trim() : '',
      templateId: template ? String(template.id || '').trim() : '',
      exampleId: example ? String(example.id || '').trim() : '',
      exampleKind: 'bank', task: '', reason: '', memory: ''
    });
    filled += 1;
  });
  var tips = (Array.isArray(raw.tips) ? raw.tips : []).map(function (x) { return finalAiCleanText(x, 160); }).filter(Boolean).slice(0, 6);
  var fe = finalData();
  var ctx = personal || finalAiPersonalContext(subject, chapters, sections);
  return {
    v: 1, subject: subject, sig: finalAiPlanSignature(subject, chapters, sections),
    date: String(fe.date || ''), duration: Number(fe.duration) || 120,
    chapters: chapters.slice(), sections: sections.slice(), model: String(model || '').trim(), filled: filled,
    personal: ctx.stats, units: units, tips: tips, createdAt: nowIso()
  };
}
function finalAiPlanPrompt(data) {
  var subjectId = finalSubject();
  var sections = data.sections || [];
  var modules = (data.modules || []).map(function (m) {
    return {
      chapter: m.chapter,
      points: m.points.map(function (p) { return { name: p.name, section: p.section || '', source: p.source || '' }; }),
      templates: m.templates.map(function (t) { return { id: t.id, title: t.title || '' }; }),
      examples: m.examples.map(function (e) { return { id: e.id, code: e.code || '', title: e.title || '' }; })
    };
  });
  var bankIndex = {};
  (data.chapters || []).forEach(function (chapter) {
    var list = bankOf(subjectId).filter(function (b) {
      return b && b.chapter === chapter && (!sections.length || sections.indexOf(finalAiSectionOf(subjectId, b)) >= 0);
    }).slice().sort(function (a, b) {
      return (finalPlanExampleScore(b) - finalPlanExampleScore(a)) || String(a.id).localeCompare(String(b.id));
    });
    bankIndex[chapter] = list.slice(0, 8).map(function (b) {
      return {
        id: String(b.id || ''), code: String(b.id || ''), title: finalAiSnippet(b.title || '', 80),
        section: finalAiSectionOf(subjectId, b), type: String(b.type || ''),
        hasSolution: !!String(b.standardSolution || '').trim()
      };
    });
  });
  return {
    subject: subjectOf(subjectId).name,
    examDate: finalDateKey(data.exam),
    today: finalDateKey(data.today),
    totalDays: data.total,
    duration: data.duration,
    dailyMinutes: data.dailyMinutes,
    chapters: data.chapters,
    sections: sections,
    sectionsByChapter: data.sectionMap || {},
    modules: modules,
    bankIndex: bankIndex,
    personal: finalAiPersonalContext(subjectId, data.chapters, sections),
    unitCount: Math.min(data.total, 60)
  };
}
async function finalAiGeneratePlan() {
  if (ui.finalAiPlanBusy) return;
  if (typeof aiConfigReady !== 'function' || !aiConfigReady()) { toast('先在「设置与同步 → 在线 AI 服务」配置模型，再让 AI 个性化排程'); return; }
  if (typeof finalAiJsonCall !== 'function') { toast('当前构建没有加载 AI 模块'); return; }
  var data = finalPlanData();
  if (data.empty) { toast('先设定期末考试日期'); return; }
  if (data.past) { toast('考试日期已经过去，请先改成今天或之后'); return; }
  var subject = finalSubject();
  var chapters = data.chapters.slice();
  var sections = (data.sections || []).slice();
  var cfg = aiConfig();
  ui.finalAiPlanBusy = true;
  ui.finalAiPlanError = '';
  render();
  try {
    var systemPrompt = '你是大学数学与西方经济学教授，负责把期末复习排成逐日计划。只输出一个 JSON 对象，不要代码围栏、Markdown 标题或解释。' +
      '你只能使用输入 chapters 中已有的章节、points 中已有的知识点名称、templates 中已有的模板 id、examples/bankIndex 中已有的题目 id；禁止编造新章节、新知识点、新题号或不存在的模板。' +
      'sections 是用户选中的小节，sectionsByChapter 给出每章选中的小节；points 已按小节筛选，禁止把未选小节的知识点排进计划。' +
      'personal 是用户本机的真实记录：wrongEntries 是错题库（status=unmastered、errorTypes、errorNote 是错因），papers 是保存过的模拟卷，exams 是已交卷模拟考（wrong[].userAnswer 是当时的错答，errorPoints 是判分指出的缺口）。' +
      '请优先把 personal 暴露的薄弱章节/知识点排进计划，并在 reason 里用一句中文说明依据（例如「你在第一章错题里两次漏掉数域前提」）；没有 personal 记录时按章节基础顺序排。' +
      'exampleKind 可为 bank 或 entry：bank 时 exampleId 必须来自 examples 或 bankIndex；entry 时 exampleId 必须来自 personal.wrongEntries 且 hasSolution=true，表示直接用用户自己的错题当例题。找不到合适个人错题就用 bank。' +
      'units 是按天依次执行的学习单元，按从基础到冲刺排序，必须覆盖每个章节至少一次；unitCount 是希望返回的单元数。' +
      '每项 task 用一句可执行的考场化任务（例如「先口述……再独立做例题，最后对照标准解答补步骤」），每项 memory 用一句便于记忆、考场可直接调用的方法。' +
      '所有数学公式必须用 $...$ 包裹，禁止裸写 x^2、x_1、sqrt(x)、<=、>=、->；禁止在 task/reason/memory 中写 HTML 标签；不要输出答案或新题目。' +
      '输出格式：{"units":[{"chapter":"原样章节名","point":"points 中的知识点名称","templateId":"templates 中的 id 或空串","exampleKind":"bank 或 entry","exampleId":"对应来源的 id 或空串","task":"当天任务","reason":"个性化依据","memory":"记忆与考场用法"}],"tips":["最多 6 条通用提醒"]}';
    var prompt = finalAiPlanPrompt(data);
    var userText = JSON.stringify(prompt);
    var out = await finalAiJsonCall(systemPrompt, userText, [], 120000);
    var raw = out && out.parsed;
    if (!raw && out && Array.isArray(out.objects)) {
      raw = out.objects.filter(function (x) { return x && (Array.isArray(x.units) || Array.isArray(x.days)); })[0] || null;
    }
    if (!raw) throw new Error('AI 返回的格式不是可解析的 JSON');
    var plan = finalAiNormalizePlan(subject, chapters, sections, raw, cfg.model, prompt.personal);
    finalData().aiPlan = plan;
    markDirty();
    ui.finalAiPlanBusy = false;
    render();
    toast('AI 已按 ' + plan.units.length + ' 个学习单元排入 ' + data.total + ' 天；题号与出处已校验');
  } catch (e) {
    ui.finalAiPlanBusy = false;
    ui.finalAiPlanError = (e && e.message) ? e.message : 'AI 排程失败';
    render();
    toast('AI 排程未完成，已保留本地计划：' + ui.finalAiPlanError);
  } finally {
    ui.finalAiPlanBusy = false;
  }
}
function finalAiResetPlan() {
  var fe = finalData();
  if (!fe.aiPlan) { toast('当前没有 AI 计划'); return; }
  delete fe.aiPlan;
  ui.finalAiPlanError = '';
  markDirty();
  render();
  toast('已恢复本地智能排程');
}
function finalMaterialsForChapters(subject) {
  var all = finalMaterialsForSubject(subject);
  var sel = finalSelectedChapters(subject);
  if (!sel.length) return all;
  var out = all.filter(function (m) { return sel.indexOf(m.chapter) >= 0; });
  var secs = finalSelectedSections(subject);
  if (secs.length) out = out.filter(function (m) { return secs.indexOf(sectionForItem(subject, m)) >= 0; });
  return out;
}
function finalChapterFilterHtml(subject) {
  var chapters = finalAllChapters(subject);
  if (!chapters.length) return '';
  var sel = finalSelectedChapters(subject);
  var chosen = finalSelectedSections(subject);
  var countText = sel.length ? ('已选 ' + sel.length + ' 章' + (chosen.length ? ' · ' + chosen.length + ' 节' : '')) : '全部章节';
  var main = '<div class="final-chapter-filter"><span class="fcf-label">章节</span><span class="fcf-count">' + countText + '</span><span class="fcf-break" aria-hidden="true"></span><button class="fcf-chip' + (!sel.length ? ' is-on' : '') + '" data-act="final-chapter" data-chapter="" type="button">全部</button>' +
    chapters.map(function (c) { return '<button class="fcf-chip' + (sel.indexOf(c) >= 0 ? ' is-on' : '') + '" data-act="final-chapter" data-chapter="' + attr(c) + '" type="button">' + esc(c) + '</button>'; }).join('') + '</div>';
  if (!sel.length) return main;
  var sectionGroups = finalOrderedSelectedChapters(subject).map(function (chapter) {
    var secs = chapterSectionsFor(subject, chapter);
    if (!secs.length) return '';
    var picked = finalSectionsForChapter(subject, chapter);
    return '<div class="final-chapter-filter final-section-filter" data-section-chapter="' + attr(chapter) + '"><span class="fcf-label">小节 · ' + esc(chapter) + '</span>' +
      '<button class="fcf-chip' + (!picked.length ? ' is-on' : '') + '" data-act="final-section" data-chapter="' + attr(chapter) + '" data-section="" type="button">全部小节</button>' +
      secs.map(function (sec) { return '<button class="fcf-chip' + (picked.indexOf(sec) >= 0 ? ' is-on' : '') + '" data-act="final-section" data-chapter="' + attr(chapter) + '" data-section="' + attr(sec) + '" type="button">' + esc(sec) + '</button>'; }).join('') + '</div>';
  }).join('');
  return main + sectionGroups;
}
function finalItemKey(subject, type, id) {
  return subject + ':' + type + ':' + id;
}
function finalHasItem(subject, type, id) {
  return finalData().items.some(function (x) { return x.key === finalItemKey(subject, type, id); });
}
function finalAddItem(subject, type, id) {
  var fe = finalData();
  if (finalHasItem(subject, type, id)) { toast('这道题已经在期末复习里'); return; }
  fe.items.push({ key: finalItemKey(subject, type, id), subject: subject, type: type, id: id, addedAt: nowIso() });
  markDirty();
  toast('已加入期末复习 · ' + (type === 'entry' ? '错题' : '题库'));
}
function finalAddEntry(id) { finalAddItem(state.activeSubject, 'entry', id); }
function finalAddBank(id) { finalAddItem(state.activeSubject, 'bank', id); }
function finalRemoveItem(key) {
  var fe = finalData();
  fe.items = fe.items.filter(function (x) { return x.key !== key; });
  markDirty();
  render();
  toast('已从期末复习移除');
}

function finalPriority(a) {
  return (a.status === 'unmastered' ? 100 : 0) + a.stars * 10 + (a.type === 'entry' ? 3 : 0);
}
function finalSortedMaterials() {
  return finalMaterials().slice().sort(function (a, b) { return finalPriority(b) - finalPriority(a); });
}

function finalPlanLabel(m, max) {
  var t = String((m && m.title) || '').replace(/\s+/g, ' ').trim();
  if (!t) t = m && m.type === 'bank' ? '题库题' : '错题';
  if (t.length > max) t = t.slice(0, max - 1) + '…';
  return t;
}

function finalPlanData(now) {
  var fe = finalData();
  if (!fe.date) return { empty: true, duration: fe.duration };
  var today = finalStartOfDay(now || new Date());
  var exam = finalParseDay(fe.date);
  if (!exam) return { empty: true, duration: fe.duration };
  if (exam.getTime() < today.getTime()) return { past: true, exam: exam, duration: fe.duration, today: today };
  var total = Math.max(0, finalDaysBetween(today, exam));
  var planStart = finalParseDay(fe.planStart);
  var elapsed = planStart && planStart < today ? finalDaysBetween(planStart, today) : 0;
  var scheduleLength = total + elapsed;
  var materials = finalSortedMaterials();
  var labels = materials.map(function (m) { return finalPlanLabel(m, 14); });
  var modules = finalPlanModules(finalSubject());
  var moduleCount = modules.length;
  var p1 = Math.ceil(scheduleLength * 0.45);
  var p2 = Math.min(scheduleLength - p1, Math.ceil(scheduleLength * 0.35));
  var days = [];
  var phases = [0, 0, 0];
  for (var i = elapsed; i < scheduleLength; i++) {
    var d = finalAddDays(today, i - elapsed);
    var phase = i < p1 ? 0 : (i < p1 + p2 ? 1 : 2);
    phases[phase]++;
    var focus = '';
    var module = moduleCount ? modules[i % moduleCount] : null;
    var round = Math.floor(i / Math.max(1, moduleCount));
    var example = module && module.examples.length ? module.examples[i % module.examples.length] : null;
    var chapter = module ? module.chapter : '';
    var dayTemplate = module && module.templates.length ? module.templates[(i + phase) % module.templates.length] : (module ? module.template : null);
    var templateName = dayTemplate ? String(dayTemplate.title || '').trim() : '';
    var point = module && module.points.length ? module.points[round % module.points.length] : null;
    var pointName = point ? String(point.name || '').trim() : '';
    var pointSection = point ? String(point.section || '').trim() : '';
    var code = example ? example.code : '';
    if (phase === 0) {
      focus = chapter
        ? (templateName ? '先口述「' + templateName + '」的识别特征与第一步' : '先口述本章模板的识别特征') + (code ? '，再做例题 ' + code : '')
        : (labels.length ? '回看 ' + labels[i % labels.length] + '，整理公式与错因' : '整理错题本，补全公式与模板');
    }
    if (phase === 1) {
      focus = chapter
        ? '限时重做' + (code ? '例题 ' + code : '本章变式') + '；按模板起手，做完对照标准解答'
        : (labels.length ? '限时重做 ' + labels[i % labels.length] + '，再做变式' : '按章节做变式题，记录卡点');
    }
    if (phase === 2) {
      focus = (i === scheduleLength - 1)
        ? '考前最后一轮：只看模板、公式与易错点'
        : (chapter ? '冲刺回看' + (code ? '例题 ' + code : '本章例题') + '；只看卡点与易错点' : '回看错题清单与模板');
    }
    days.push({
      date: d, key: finalDateKey(d), phase: phase, focus: focus,
      chapter: chapter, moduleIndex: module ? i % moduleCount : -1,
      point: point, pointIndex: point ? round % module.points.length : -1,
      pointName: pointName, pointSection: pointSection, pointSource: point ? point.source : '',
      template: dayTemplate, templateName: templateName,
      example: example, exampleCode: code, done: !!fe.done[finalDateKey(d)]
    });
  }
  var planChapters = finalPlanChapters(finalSubject());
  var planSections = finalSelectedSections(finalSubject());
  var sectionMap = {};
  planChapters.forEach(function (ch) { sectionMap[ch] = finalSectionsForChapter(finalSubject(), ch); });
  var aiPlan = finalAiPlanFor(finalSubject(), planChapters, planSections);
  if (aiPlan) {
    var aiModules = {};
    modules.forEach(function (m) { aiModules[m.chapter] = m; });
    days.forEach(function (d, i) {
      var rawUnit = aiPlan.units[(i + elapsed) % aiPlan.units.length];
      var unit = finalAiUnitResolve(finalSubject(), planChapters, aiModules, rawUnit, planSections);
      if (!unit || !unit.point) return;
      d.chapter = unit.chapter;
      d.point = unit.point;
      d.pointName = unit.pointName;
      d.pointSection = unit.pointSection;
      d.pointSource = unit.pointSource;
      d.template = unit.template;
      d.templateName = unit.template ? String(unit.template.title || '').trim() : '';
      d.example = unit.example;
      d.exampleKind = unit.exampleKind || 'bank';
      d.exampleCode = unit.example ? unit.example.code : '';
      d.reason = unit.reason || '';
      if (unit.task) d.focus = unit.task;
      d.ai = true;
    });
  }
  var dailyMinutes = Math.max(45, Math.min(120, Math.round((Number(fe.duration) || 120) * 0.5 / 5) * 5));
  return { empty: false, past: false, today: today, exam: exam, total: total, days: days, phases: phases, materials: materials, modules: modules, chapters: planChapters, sections: planSections, sectionMap: sectionMap, dailyMinutes: dailyMinutes, duration: fe.duration, ai: aiPlan || null };
}

function finalPlanExampleHtml(example, template) {
  if (!example) return '<div class="final-plan-note">本章题库暂无完整例题；先按上面的模板口述步骤，再回题库做一道同类题。</div>';
  var options = '';
  if (example.questionType === 'choice' && example.options.length) {
    options = '<div class="fpe-options">' + example.options.map(function (o, i) {
      var key = typeof o === 'object' && o ? String(o.key || 'ABCD'.charAt(i)) : 'ABCD'.charAt(i);
      var text = typeof o === 'object' && o ? String(o.text || o.label || '') : String(o || '');
      return '<div class="fpe-opt' + (String(example.correct || '').toUpperCase() === key.toUpperCase() ? ' is-correct' : '') + '"><b>' + esc(key) + '．</b><span class="md">' + renderMarkdown(text) + '</span></div>';
    }).join('') + '</div>';
  }
  var detail = '';
  if (example.standardSolution) detail += '<section><h5>考试标准解答</h5><div class="md">' + renderMarkdown(example.standardSolution) + '</div></section>';
  var steps = finalPlanTemplateSection(template, ['标准步骤', '步骤骨架', '解题步骤', '步骤', '首选方法', '方法']);
  if (steps) detail += '<section><h5>答题模板' + (template && template.title ? ' · ' + esc(template.title) : '') + '</h5><div class="md">' + renderMarkdown(steps) + '</div></section>';
  if (example.detailedAnalysis) detail += '<section><h5>详细解析</h5><div class="md">' + renderMarkdown(example.detailedAnalysis) + '</div></section>';
  if (example.pitfalls.length) detail += '<section><h5>易错点</h5><ul class="fpe-pitfalls">' + example.pitfalls.map(function (x) { return '<li>' + renderInline(x) + '</li>'; }).join('') + '</ul></section>';
  var source = example.type === 'entry' ? '<span class="fpe-source">来自你的错题库</span>' : '';
  return '<article class="fpe-item' + (example.type === 'entry' ? ' is-entry' : '') + '">' +
    '<div class="fpe-head"><span class="fpe-code">' + esc(example.code || '') + '</span><b>' + renderInline(example.title || '例题') + '</b>' + source + '</div>' +
    '<div class="md fpe-question">' + renderMarkdown(stripTypePrefix(example.question || '')) + '</div>' + options +
    '<div class="fpe-answer"><b>答案 / 结论</b><div class="md">' + renderMarkdown(example.answer || '见标准解答') + '</div></div>' +
    (detail ? '<details class="fpe-detail"><summary>展开考试标准解答、答题模板、详细解析与易错点</summary><div class="fpe-detail-body">' + detail + '</div></details>' : '') +
  '</article>';
}
var FINAL_PLAN_LAZY = {};
function finalPlanTemplateListHtml(m) {
  if (!m || !m.templates.length) return '<div class="final-plan-note">模板库暂无本章模板；先按标准解答的步骤顺序口述一遍。</div>';
  var items = m.templates.map(function (t, i) {
    var steps = finalPlanTemplateSection(t, ['标准步骤', '步骤骨架', '解题步骤', '步骤', '首选方法', '方法']);
    var pitfalls = finalPlanTemplateSection(t, ['易错点', '易错', '陷阱']);
    return '<details class="fpm-tpl"' + (i === 0 ? ' open' : '') + '>' +
      '<summary><span class="fpm-tpl-id">' + esc(t.id || '') + '</span><b>' + renderInline(t.title || '答题模板') + '</b></summary>' +
      '<div class="fpm-tpl-body"><div class="md">' + renderMarkdown(steps || '模板暂无步骤说明；按标准解答的顺序口述一遍。') + '</div>' +
        (pitfalls ? '<div class="fpm-tpl-pitfall"><b>易错点</b><div class="md">' + renderMarkdown(pitfalls) + '</div></div>' : '') +
      '</div></details>';
  }).join('');
  return '<div class="fpm-templates"><h4>答题模板（' + m.templates.length + ' 个，展开看步骤）</h4>' + items + '</div>';
}
function finalPlanMemoryHtml(memory, hook, exam, cls) {
  var h = String(hook || '').trim();
  var x = String(exam || '').trim();
  if (!h && !x) {
    var s = String(memory || '');
    var i = s.indexOf('考场：');
    if (i >= 0) { h = s.slice(0, i); x = s.slice(i + 3); }
    else h = s;
    h = h.replace(/^记「[^」]+」[：:]\s*/, '');
  }
  h = h.replace(/[。；;]+$/, '').trim();
  x = x.replace(/[。；;]+$/, '').trim();
  if (!h && !x) return '';
  return '<small class="' + cls + '">' +
    (h ? '<span class="fpm-memory-row"><b>记忆</b> ' + renderInline(h) + '</span>' : '') +
    (x ? '<span class="fpm-memory-row"><b>考场</b> ' + renderInline(x) + '</span>' : '') +
  '</small>';
}
function finalPlanPointHtml(point) {
  if (!point) return '';
  return '<article class="fpm-point">' +
    '<div class="fpm-point-head"><b>' + renderInline(point.name || '知识点') + '</b>' + (point.section ? '<span>' + esc(point.section) + '</span>' : '') + '</div>' +
    (point.detail ? '<p class="md">' + renderInline(point.detail) + '</p>' : '') +
    (point.memory ? finalPlanMemoryHtml(point.memory, point.memoryHook, point.exam, 'fpm-memory-tip') : '') +
    (point.source ? '<small class="fpm-source">出处：' + esc(point.source) + '</small>' : '') +
  '</article>';
}
function finalPlanModuleBodyHtml(m) {
  var pointHtml = m.points.map(finalPlanPointHtml).join('');
  var memory = m.memory.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
  var examples = m.examples.length ? m.examples.map(function (ex) { return finalPlanExampleHtml(ex, m.template); }).join('') : '<div class="final-plan-note">本章暂无完整例题，先按模板复述步骤。</div>';
  return '<div class="fpm-kps"><span class="fpm-label">知识点与出处</span><div class="fpm-points">' + pointHtml + '</div></div>' +
    '<div class="fpm-memory"><h4>本章模板的考场流程</h4><ul>' + memory + '</ul></div>' +
    finalPlanTemplateListHtml(m) +
    '<div class="fpm-examples"><h4>本章例题（含标准解答、模板、详细解析）</h4>' + examples + '</div>';
}
function finalPlanModuleHtml(m, index) {
  if (!m) return '';
  var key = 'm:' + finalSubject() + ':' + m.chapter;
  FINAL_PLAN_LAZY[key] = { type: 'module', m: m };
  var body = '<div class="final-plan-note is-lazy-note" data-final-lazy="' + attr(key) + '">展开本章后加载模板与例题。</div>';
  return '<details class="final-plan-module" data-final-module="' + attr(m.chapter) + '">' +
    '<summary><span class="fpm-index">' + pad(index + 1, 2) + '</span><span class="fpm-title">' + esc(m.chapter) + '</span><span class="fpm-meta">' + m.points.length + ' 个知识点 · ' + m.templates.length + ' 个模板 · ' + m.examples.length + ' 道例题</span></summary>' +
    '<div class="fpm-body">' + body + '</div>' +
  '</details>';
}
function finalPlanDayBodyHtml(d) {
  var detail = '';
  if (d.point) {
    detail += '<div class="fd-point-card"><b>' + renderInline(d.point.name || '知识点') + '</b>' +
      (d.point.section ? '<span class="fd-point-sec">' + renderInline(d.point.section) + '</span>' : '') +
      (d.point.detail ? '<p class="md">' + renderInline(d.point.detail) + '</p>' : '') +
      (d.point.source ? '<small>出处：' + esc(d.point.source) + '</small>' : '') +
      (d.point.memory ? '<div class="fd-memory"><b>记忆与考场用法</b>' + finalPlanMemoryHtml(d.point.memory, d.point.memoryHook, d.point.exam, 'fd-memory-tip') + '</div>' : '') +
    '</div>';
  }
  if (d.reason) detail += '<div class="fd-ai-reason"><b>为什么这样排</b><p>' + renderInline(d.reason) + '</p></div>';
  detail += d.example ? finalPlanExampleHtml(d.example, d.template) : '<div class="final-plan-note">本章暂无完整例题；按模板口述步骤，再回题库做一道同类题。</div>';
  return detail;
}
function finalPlanFillLazy(el) {
  if (!el || el.getAttribute('data-loaded') === '1') return;
  var key = el.getAttribute('data-final-lazy');
  var entry = key ? FINAL_PLAN_LAZY[key] : null;
  if (!entry) return;
  el.setAttribute('data-loaded', '1');
  el.classList.remove('is-lazy-note');
  if (entry.type === 'module') el.innerHTML = finalPlanModuleBodyHtml(entry.m);
  else if (entry.type === 'day') el.innerHTML = finalPlanDayBodyHtml(entry.d);
  else el.innerHTML = entry.rows.map(function (row) {
    return finalReviewCardHtml(row.e, row.day, entry.now, row.subject, entry.preview);
  }).join('');
}
function finalPlanDayHtml(data, date) {
  var key = finalDateKey(date);
  var day = !data.empty && !data.past ? data.days[finalDaysBetween(data.today, date)] : null;
  var head = '<div class="final-review-list-head"><h3>当日计划</h3><span>' + esc(subjectOf(finalSubject()).name) + '</span></div>';
  if (!day) {
    var message = data.empty ? '在「计划设置」中选择考试日期，即可生成每日安排。' :
      (data.past ? '考试日期已过，可在「计划设置」中重新选择。' :
        (key === finalDateKey(data.exam) ? '考试日 · 回顾模板与错因，按模拟卷节奏答题。' : '这一天没有期末复习安排。'));
    return head + '<p class="final-calendar-note">' + message + '</p>';
  }
  var lazyKey = 'd:' + key;
  FINAL_PLAN_LAZY[lazyKey] = { type: 'day', d: day };
  return head + '<div class="final-day' + (day.done ? ' is-done' : '') + '">' +
    '<span class="fd-phase">' + FINAL_PHASES[day.phase].label + '</span>' +
    '<div class="fd-focus"><b class="fd-chapter">' + renderInline(day.chapter || '综合复习') + '</b>' +
      (day.pointName ? '<span class="fd-point">' + renderInline(day.pointName) + (day.pointSection ? ' · ' + renderInline(day.pointSection) : '') + '</span>' : '') +
      '<span class="fd-task">' + renderInline(day.focus) + '</span>' +
      '<details class="fd-more"><summary>知识点、模板与例题</summary><div class="fd-more-body" data-final-lazy="' + attr(lazyKey) + '"></div></details></div>' +
    '<label class="fd-check"><input type="checkbox" data-final-task="' + attr(key) + '"' + (day.done ? ' checked' : '') + '><span>计划完成</span></label>' +
    '</div>';
}

function finalPlanHtml(data) {
  data = data || finalPlanData();
  if (data.empty || data.past) return '';
  var phaseCards = FINAL_PHASES.map(function (p, i) {
    return '<div class="final-phase"><b>' + p.label + '</b><small>' + p.hint + '</small><em>' + (data.phases[i] || 0) + ' 天</em></div>';
  }).join('');
  var modules = data.modules.map(finalPlanModuleHtml).join('');
  var pointTotal = data.modules.reduce(function (n, m) { return n + m.points.length; }, 0);
  var modulesHtml = modules ? '<details class="final-plan-modules final-calendar-disclosure"' +
    (ui.finalChapterLibraryOpen ? ' open' : '') + ' data-final-disclosure="finalChapterLibraryOpen">' +
    '<summary class="final-plan-modules-head"><span>章节参考 · ' + data.chapters.length + ' 章 · ' + pointTotal + ' 个知识点</span></summary>' + modules + '</details>' : '';
  var ai = data.ai;
  var aiReady = typeof aiConfigReady === 'function' && aiConfigReady();
  var aiBusy = !!ui.finalAiPlanBusy;
  var aiLabel = aiBusy ? 'AI 正在排程…' : (ai ? 'AI 已排程' : '用 AI 个性化');
  var aiTitle = aiBusy ? '正在按章节、小节与考试日期生成复习计划' : (aiReady ? (ai ? 'AI 已排程；如需重新生成，先恢复本地排程' : '让已配置的 AI 按章节、小节与考试日期安排每天的学习单元') : '先在设置与同步 → 在线 AI 服务中配置模型');
  var aiActions = '<div class="final-ai-actions">' +
    '<button class="btn btn-xs' + (!ai ? ' btn-primary' : '') + '" data-act="final-ai-plan" type="button"' + ((aiReady && !aiBusy && !ai) ? '' : ' disabled') + ' title="' + attr(aiTitle) + '">' + aiLabel + '</button>' +
    ((ai && !aiBusy) ? '<button class="btn btn-xs" data-act="final-ai-reset" type="button">恢复本地排程</button>' : '') +
  '</div>';
  var aiTips = ai && ai.tips && ai.tips.length ? '<ul>' + ai.tips.map(function (x) { return '<li>' + renderInline(x) + '</li>'; }).join('') + '</ul>' : '';
  var aiPersonal = ai ? finalAiPersonalSummary(ai) : '';
  var aiNote = ai
    ? '<div class="final-ai-note"><b>AI 个性化计划</b><span>' + esc(ai.model || '已配置模型') + ' · ' + (ai.sections && ai.sections.length ? ai.sections.length + ' 节 · ' : '') + ai.units.length + ' 个学习单元' + (aiPersonal ? ' · 已读 ' + esc(aiPersonal) : '') + (ai.filled ? ' · 本地补齐 ' + ai.filled + ' 章' : '') + ' · 题号与出处已对照本地题库校验</span>' + aiTips + '</div>'
    : (ui.finalAiPlanError ? '<div class="final-ai-note is-warn"><b>AI 排程未完成</b><span>' + esc(ui.finalAiPlanError) + '；当前仍使用本地计划。</span></div>' : '');
  var introCopy = ai
    ? '由 ' + esc(ai.model || '已配置模型') + ' 读取你的章节、错题、模拟卷与模拟考记录后生成；章节、知识点、模板与例题都在本地校验，无法校验的条目会被丢弃，失败时自动保留本地计划。'
    : '默认本地排程，不调用外部 API；配置 AI 后可让模型读取你的错题、模拟卷与模拟考记录，按章节、小节与考试时间个性化定制。知识点来自对应科目 skill，逐条标注教材章节与小节出处。';
  var warmMinutes = Math.max(5, Math.round(data.dailyMinutes * 0.15 / 5) * 5);
  var reviewMinutes = warmMinutes;
  var practiceMinutes = Math.max(10, data.dailyMinutes - warmMinutes - reviewMinutes);
  return '<div class="final-plan-intro"><div><b>' + (ai ? 'AI 个性化排程' : '本地排程') + '</b><p>' + esc(introCopy) + '</p></div><div class="final-plan-side"><span class="final-plan-meta">' + data.chapters.length + ' 章' + (data.sections.length ? ' · ' + data.sections.length + ' 节' : '') + ' · ' + pointTotal + ' 个知识点 · 每天约 ' + data.dailyMinutes + ' 分钟</span>' + aiActions + '</div></div>' + aiNote +
    '<div class="final-phase-grid">' + phaseCards + '</div>' +
    '<div class="final-plan-usage"><b>每天怎么用 · 约 ' + data.dailyMinutes + ' 分钟</b><ol><li>先用 ' + warmMinutes + ' 分钟口述当天章节的答题模板。</li><li>用 ' + practiceMinutes + ' 分钟独立做例题，不翻答案。</li><li>用 ' + reviewMinutes + ' 分钟对照考试标准解答和详细解析，补上跳过的步骤。</li><li>把卡点写成一句错因；考前一天只看模板与错因。</li></ol></div>' +
    modulesHtml;
}
function finalSubject() { return finalData().subject || state.activeSubject || 'gaodai'; }
function finalSubjectTabsHtml(showNote, noteText, label) {
  return '<div class="final-subject-tabs" role="tablist" aria-label="' + attr(label || '模拟卷科目') + '">' + SUBJECTS.map(function (s) {
    return '<button class="final-subject-tab' + (s.id === finalSubject() ? ' is-on' : '') + '" data-act="final-subject" data-subject="' + attr(s.id) + '" role="tab" aria-selected="' + (s.id === finalSubject()) + '" type="button">' + esc(s.name) + '</button>';
  }).join('') + (showNote === false ? '' : '<span class="final-subject-note" role="presentation">' + esc(noteText || '一张模拟卷只使用一个科目的题目，不混合科目。') + '</span>') + '</div>';
}

function finalMaterialsHtml() {
  var list = finalMaterials();
  if (!list.length) {
    return '<div class="final-empty"><b>还没有加入题目</b><p>用页面顶部的「挑错题 / 挑题库题」入口加入材料；不加入也能直接生成，系统会从当前科目的标准题库按考试时长抽题。</p></div>';
  }
  return '<div class="final-material-list">' + list.map(function (m, i) {
    return '<div class="final-material">' +
      '<span class="fm-code" aria-hidden="true">' + pad(i + 1, 2) + '</span>' +
      '<span class="fm-main"><b title="' + attr(m.title) + '">' + renderInline(m.title) + '</b><small>' + esc(m.subjectName) + ' · ' + esc(m.chapter) + '</small></span>' +
      '<span class="fm-type">' + (m.type === 'entry' ? '错题' : '题库') + '</span>' +
      '<button class="icon-mini" data-act="final-remove-item" data-key="' + attr(m.key) + '" type="button" aria-label="从本卷移除（不删除原题）" title="从本卷移除，不删除错题或题库原题">×</button>' +
    '</div>';
  }).join('') + '</div>';
}

function finalPaperScoreText(p) {
  var total = (p.items || []).reduce(function (s, it) { return s + (Number(it.score) || 0); }, 0);
  return (p.items || []).length + ' 题 · ' + Math.round(total * 10) / 10 + ' 分';
}

function finalPaperById(id) {
  var fe = finalData();
  return fe.papers.filter(function (p) { return p.id === id; })[0] || fe.papers[0] || null;
}
function finalActivePaper() {
  var fe = finalData();
  var subject = finalSubject();
  var list = fe.papers.filter(function (p) { return (p.subject || (p.items && p.items[0] && p.items[0].subject) || subject) === subject; });
  if (ui.finalPaperId) { var picked = list.filter(function (p) { return p.id === ui.finalPaperId; })[0]; if (picked) return picked; }
  return list[0] || null;
}

function finalChooseMaterials(materials, n, salt) {
  var groups = {};
  materials.filter(Boolean).forEach(function (m) {
    (groups[m.subject] = groups[m.subject] || []).push(m);
  });
  Object.keys(groups).forEach(function (k) {
    groups[k].sort(function (a, b) { return finalPriority(b) - finalPriority(a); });
    var shift = (salt + k.length) % groups[k].length;
    groups[k] = groups[k].slice(shift).concat(groups[k].slice(0, shift));
  });
  var keys = Object.keys(groups);
  var out = [];
  var round = 0;
  while (out.length < n) {
    var added = false;
    for (var i = 0; i < keys.length && out.length < n; i++) {
      var arr = groups[keys[i]];
      if (arr[round]) { out.push(arr[round]); added = true; }
    }
    if (!added) break;
    round++;
  }
  return out;
}

function finalPaperPickByType(materials, type, count, salt) {
  var pool = (materials || []).filter(function (m) { return (m.questionType || 'subjective') === type; });
  if (!pool.length || count <= 0) return [];
  pool.sort(function (a, b) { return finalPriority(b) - finalPriority(a); });
  var shift = (salt + type.length) % pool.length;
  pool = pool.slice(shift).concat(pool.slice(0, shift));
  return pool.slice(0, count);
}
function finalChoosePaperMaterials(materials, n, salt) {
  var all = (materials || []).filter(Boolean);
  var out = [], used = {};
  function add(list) {
    list.forEach(function (m) { if (m && !used[m.key] && out.length < n) { used[m.key] = true; out.push(m); } });
  }
  var choiceCount = Math.min(4, Math.max(2, Math.round(n * 0.3)));
  var fillCount = Math.min(4, Math.max(2, Math.round(n * 0.3)));
  add(finalPaperPickByType(all, 'choice', choiceCount, salt));
  add(finalPaperPickByType(all, 'fill', fillCount, salt));
  add(finalPaperPickByType(all, 'subjective', n - out.length, salt + 7));
  if (out.length < n) {
    var rest = finalChooseMaterials(all, n, salt + 11);
    add(rest);
  }
  return out.slice(0, n);
}
function finalSmartScoreItems(items, total) {
  var list = Array.isArray(items) ? items : [];
  if (!list.length) return list;
  total = Number(total) || 100;
  var objective = [], subjective = [];
  list.forEach(function (it) {
    var t = it && (it.questionType || it.type);
    (t === 'choice' || t === 'fill' ? objective : subjective).push(it);
  });
  var objectivePool = 0;
  if (objective.length) {
    if (subjective.length) {
      // 客观题与填空题统一 3 分，避免客观题单题分值过高；其余分值按难度分给主观题。
      objectivePool = Math.min(total - subjective.length * 0.5, objective.length * 3);
      objectivePool = Math.max(objective.length * 2, objectivePool);
      var subjectiveFloor = subjective.length * 0.5;
      if (subjectiveFloor < total) objectivePool = Math.min(objectivePool, total - subjectiveFloor);
    } else {
      objectivePool = total;
    }
  }
  function difficultyOf(item) {
    var value = Number(item.difficulty || item.stars);
    if (!value) {
      value = 2;
      if (item.type !== 'choice' && item.type !== 'fill') {
        var points = Array.isArray(item.points) ? item.points.length : 0;
        if (points >= 3) value += 0.8;
        if (String(item.standardSolution || '').length > 260) value += 0.7;
        if (String(item.question || '').length > 220) value += 0.5;
      }
    }
    return Math.max(1, Math.min(5, value));
  }
  function distribute(group, pool, weighted) {
    if (!group.length) return;
    var weights = group.map(function (item) { return weighted ? (0.7 + difficultyOf(item) * 0.28) : 1; });
    var weightSum = weights.reduce(function (sum, w) { return sum + w; }, 0);
    var allocated = 0;
    group.forEach(function (item, index) {
      var raw = pool * weights[index] / weightSum;
      var score = Math.max(0.5, Math.round(raw * 2) / 2);
      item.score = score;
      allocated += score;
    });
    var diff = Math.round((pool - allocated) * 2) / 2;
    var last = group[group.length - 1];
    last.score = Math.max(0.5, Math.round((last.score + diff) * 2) / 2);
  }
  distribute(objective, objectivePool, false);
  distribute(subjective, total - objectivePool, true);
  // 最终总分必须精确等于 100（且仍以 0.5 分为单位），避免四舍五入出现 100.5。
  var sum = list.reduce(function (acc, it) { return acc + (Number(it.score) || 0); }, 0);
  var remain = Math.round((total - sum) * 2) / 2;
  if (remain && list.length) {
    var target = remain > 0 ? list[list.length - 1] : list.slice().sort(function (a, b) { return (Number(b.score) || 0) - (Number(a.score) || 0); })[0];
    target.score = Math.max(0.5, Math.round(((Number(target.score) || 0.5) + remain) * 2) / 2);
  }
  list.forEach(function (item) { item.score = Math.max(0.5, Math.round((Number(item.score) || 0.5) * 2) / 2); });
  var finalSum = list.reduce(function (acc, it) { return acc + (Number(it.score) || 0); }, 0);
  var finalRemain = Math.round((total - finalSum) * 2) / 2;
  if (finalRemain) {
    var fix = finalRemain > 0 ? list[list.length - 1] : list.slice().sort(function (a, b) { return (Number(b.score) || 0) - (Number(a.score) || 0); })[0];
    if (fix) fix.score = Math.max(0.5, Math.round(((Number(fix.score) || 0.5) + finalRemain) * 2) / 2);
  }
  return list;
}

function finalGeneratePaper() {
  var fe = finalData();
  var subject = finalSubject();
  var materials = finalMaterialsForChapters(subject);
  if (!materials.length) {
    var sel = finalSelectedChapters(subject);
    var fsecs = finalSelectedSections(subject);
    materials = bankOf(subject).filter(function (b) { return (!sel.length || sel.indexOf(b.chapter) >= 0) && (!fsecs.length || fsecs.indexOf(sectionForItem(subject, b)) >= 0); }).map(function (b) {
      return finalResolveItem({ type: 'bank', subject: subject, id: b.id, key: finalItemKey(subject, 'bank', b.id) });
    }).filter(Boolean);
    if (materials.length) toast('当前未加入期末材料，已直接从本科题库抽题组卷');
  }
  if (!materials.length) {
    toast('当前科目没有可用题目，请检查章节筛选');
    return;
  }
  var duration = Number(fe.duration) || 120;
  var wanted = Math.max(3, Math.min(20, Math.round(duration / 10)));
  var n = Math.min(wanted, materials.length);
  var chosen = finalChoosePaperMaterials(materials, n, fe.papers.length * 3);
  var items = chosen.map(function (m) {
    return {
      key: m.key, subject: m.subject, type: m.type, refId: m.id, code: m.code,
      title: m.title, chapter: m.chapter, question: m.question, answer: m.answer,
      standardSolution: m.standardSolution || '', detailedAnalysis: m.detailedAnalysis || '',
      points: Array.isArray(m.points) ? m.points.slice() : [], pitfalls: Array.isArray(m.pitfalls) ? m.pitfalls.slice() : [],
      options: Array.isArray(m.options) ? m.options.slice() : [], correct: m.correct || '',
      questionType: m.questionType || 'subjective', difficulty: Number(m.stars) || 2,
      score: 0, subjectName: m.subjectName
    };
  });
  finalSmartScoreItems(items, 100);
  var p = {
    id: 'paper-' + Date.now().toString(36),
    subject: subject,
    title: subjectOf(subject).name + ' · 期末模拟卷 · ' + (fe.date || finalDateKey(new Date())) + (finalOrderedSelectedChapters(subject).length ? ' · ' + finalOrderedSelectedChapters(subject).join(' / ') : ''),
    duration: duration,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    items: items
  };
  fe.papers.unshift(p);
  ui.finalPaperId = p.id;
  markDirty();
  render();
  toast('已生成 ' + items.length + ' 题 · ' + duration + ' 分钟模拟卷');
}

function finalToggleTask(dateKey, done) {
  var fe = finalData();
  if (done) fe.done[dateKey] = true; else delete fe.done[dateKey];
  markDirty();
}

function finalSelectPaper(id) {
  ui.finalPaperId = id;
  render();
}
function finalPaperMaterialItem(m) {
  return {
    key: m.key, subject: m.subject, type: m.type, refId: m.id, code: m.code,
    title: m.title, chapter: m.chapter, question: m.question, answer: m.answer,
    standardSolution: m.standardSolution || '', detailedAnalysis: m.detailedAnalysis || '',
    points: Array.isArray(m.points) ? m.points.slice() : [], pitfalls: Array.isArray(m.pitfalls) ? m.pitfalls.slice() : [],
    options: Array.isArray(m.options) ? m.options.slice() : [], correct: m.correct || '',
    questionType: m.questionType || 'subjective', difficulty: Number(m.stars) || 2,
    score: 10, subjectName: m.subjectName
  };
}
function finalPaperImportMaterials(kind) {
  var subject = finalSubject();
  var sel = finalSelectedChapters(subject);
  var list = [];
  if (kind === 'entry') {
    list = entriesOf(subject).map(function (e) { return finalResolveItem({ type: 'entry', subject: subject, id: e.id, key: finalItemKey(subject, 'entry', e.id) }); });
  } else {
    list = bankOf(subject).map(function (b) { return finalResolveItem({ type: 'bank', subject: subject, id: b.id, key: finalItemKey(subject, 'bank', b.id) }); });
  }
  return list.filter(function (m) { return m && (!sel.length || sel.indexOf(m.chapter) >= 0); }).slice(0, 80);
}
function finalPaperImportHtml() {
  if (!ui.finalImportKind) return '';
  var kind = ui.finalImportKind;
  var list = finalPaperImportMaterials(kind);
  var p = finalActivePaper();
  var used = {};
  if (p) p.items.forEach(function (it) { used[it.key] = true; });
  return '<div class="final-import-mask" data-act="final-import-close"><section class="final-import-card"><header><b>' + (kind === 'entry' ? '从错题插入' : '从题库插入') + '</b><button class="icon-mini" data-act="final-import-close" type="button" aria-label="关闭">×</button></header><p class="faint">当前科目 · 当前章节筛选 · 共 ' + list.length + ' 题</p><div class="final-import-list">' + (list.length ? list.map(function (m) { return '<button class="final-import-row" data-act="final-import-add" data-kind="' + kind + '" data-id="' + attr(m.id) + '" type="button"' + (used[m.key] ? ' disabled' : '') + '><span class="fir-type">' + esc(m.questionType === 'choice' ? '客观' : m.questionType === 'fill' ? '填空' : '主观') + '</span><span class="fir-title">' + renderInline(m.title || '') + '</span><span class="fir-chapter">' + esc(m.chapter || '') + '</span><span class="fir-state">' + (used[m.key] ? '已在卷中' : '插入') + '</span></button>'; }).join('') : '<div class="final-empty"><b>没有可插入的题</b><p>换章节筛选，或先把题加入期末复习。</p></div>') + '</div></section></div>';
}
function finalPaperImportOpen(kind) { ui.finalImportKind = kind; render(); }
function finalPaperImportClose() { ui.finalImportKind = ''; render(); }
function finalPaperImportAdd(kind, id) {
  var p = finalActivePaper();
  if (!p) { toast('先创建一张模拟卷'); return; }
  var m = finalPaperImportMaterials(kind).filter(function (x) { return x.id === id; })[0];
  if (!m) { toast('题目不存在'); return; }
  if (p.items.some(function (x) { return x.key === m.key; })) { toast('这道题已经在卷子里'); return; }
  p.items.push(finalPaperMaterialItem(m));
  p.updatedAt = nowIso();
  markDirty();
  render();
  toast('已插入模拟卷');
}
function finalPickerChapter(subject) {
  var all = finalAllChapters(subject);
  var ch = ui.finalPickerChapter || '';
  if (ch && all.indexOf(ch) < 0) ch = '';
  if (!ch) {
    var sel = finalSelectedChapters(subject);
    if (sel.length === 1 && all.indexOf(sel[0]) >= 0) ch = sel[0];
  }
  ui.finalPickerChapter = ch;
  return ch;
}
function finalPickerCheckedMap() {
  if (!ui.finalPickerChecked || typeof ui.finalPickerChecked !== 'object') ui.finalPickerChecked = {};
  return ui.finalPickerChecked;
}
function finalPickerResolve(subject, id) {
  var b = bankOf(subject).filter(function (x) { return x.id === id; })[0];
  if (!b) return null;
  return finalResolveItem({ type: 'bank', subject: subject, id: b.id, key: finalItemKey(subject, 'bank', b.id) });
}
function finalPickerMaterials(subject) {
  var ch = finalPickerChapter(subject);
  return bankOf(subject).filter(function (b) { return b && (!ch || b.chapter === ch); }).map(function (b) {
    return finalResolveItem({ type: 'bank', subject: subject, id: b.id, key: finalItemKey(subject, 'bank', b.id) });
  }).filter(Boolean).slice(0, 60);
}
function finalPickerSelectedIds() {
  var map = finalPickerCheckedMap();
  return Object.keys(map).filter(function (id) { return !!map[id]; });
}
function finalPickerHtml(p) {
  var subject = finalSubject();
  var all = finalAllChapters(subject);
  if (!all.length) return '';
  var chapter = finalPickerChapter(subject);
  var list = finalPickerMaterials(subject);
  var used = {};
  if (p) (p.items || []).forEach(function (it) { if (it && it.key) used[it.key] = true; });
  var map = finalPickerCheckedMap();
  var selected = finalPickerSelectedIds().length;
  var chapterOptions = '<option value="">全部章节</option>' + all.map(function (c) {
    return '<option value="' + attr(c) + '"' + (c === chapter ? ' selected' : '') + '>' + esc(c) + '</option>';
  }).join('');
  var rows = list.map(function (m) {
    var checked = !!map[m.id];
    var already = !!used[m.key];
    return '<label class="fp-row' + (already ? ' is-used' : '') + '">' +
      '<input type="checkbox" data-paper-picker="' + attr(m.id) + '"' + (checked ? ' checked' : '') + (already ? ' disabled' : '') + '>' +
      '<span class="fpr-code">' + esc(m.code || '') + '</span>' +
      '<span class="fpr-main"><b>' + renderInline(m.title || '题库题') + '</b><small>' + esc(m.chapter || '') + ' · ' + esc(m.questionType === 'choice' ? '客观题' : m.questionType === 'fill' ? '填空题' : '主观题') + '</small></span>' +
      '<span class="fpr-state">' + (already ? '已在卷中' : '可加入') + '</span>' +
    '</label>';
  }).join('');
  return '<div class="final-picker" id="finalPaperPicker">' +
    '<div class="final-picker-head"><div><h3>题库选题</h3><p>按章节筛选，勾选题目后加入当前卷，或直接用所选新建一张 100 分卷。</p></div><span class="final-picker-count">已选 ' + selected + ' 题 · 本页 ' + list.length + ' 题</span></div>' +
    '<div class="final-picker-controls">' +
      '<label class="final-picker-field"><span>章节</span><select class="select select-sm" data-paper-picker-chapter>' + chapterOptions + '</select></label>' +
      '<button class="btn btn-xs" data-act="final-picker-select-all" type="button">全选本页</button>' +
      '<button class="btn btn-xs" data-act="final-picker-clear" type="button">清空勾选</button>' +
      '<button class="btn btn-xs btn-primary" data-act="final-picker-add" type="button"' + (!p || !selected ? ' disabled' : '') + '>加入当前卷</button>' +
      '<button class="btn btn-xs" data-act="final-picker-new" type="button"' + (!selected ? ' disabled' : '') + '>用所选新建卷</button>' +
    '</div>' +
    '<div class="final-picker-list">' + (rows || '<div class="final-plan-note">当前章节没有可选题；换一个章节试试。</div>') + '</div>' +
  '</div>';
}
function finalPickerToggleAll() {
  var subject = finalSubject();
  var list = finalPickerMaterials(subject);
  var map = finalPickerCheckedMap();
  var allChecked = list.length && list.every(function (m) { return !!map[m.id]; });
  list.forEach(function (m) { if (allChecked) delete map[m.id]; else map[m.id] = true; });
  render();
}
function finalPickerClear() {
  ui.finalPickerChecked = {};
  render();
}
function finalPickerAdd() {
  var p = finalActivePaper();
  if (!p) { toast('先创建一张模拟卷'); return; }
  var subject = finalSubject();
  var ids = finalPickerSelectedIds();
  if (!ids.length) { toast('先勾选题目'); return; }
  var added = 0;
  ids.forEach(function (id) {
    var m = finalPickerResolve(subject, id);
    if (!m) return;
    if (p.items.some(function (x) { return x.key === m.key; })) return;
    p.items.push(finalPaperMaterialItem(m));
    added++;
  });
  if (!added) { toast('所选题都已经在卷子里'); return; }
  p.updatedAt = nowIso();
  ui.finalPickerChecked = {};
  markDirty();
  render();
  toast('已加入 ' + added + ' 题；可在卷内调整顺序和分值');
}
function finalPickerNew() {
  var subject = finalSubject();
  var ids = finalPickerSelectedIds();
  if (!ids.length) { toast('先勾选题目'); return; }
  var fe = finalData();
  var items = [], chapters = [];
  ids.forEach(function (id) {
    var m = finalPickerResolve(subject, id);
    if (!m) return;
    items.push(finalPaperMaterialItem(m));
    if (m.chapter && chapters.indexOf(m.chapter) < 0) chapters.push(m.chapter);
  });
  if (!items.length) { toast('所选题不存在'); return; }
  finalSmartScoreItems(items, 100);
  var p = {
    id: 'paper-' + Date.now().toString(36),
    subject: subject,
    title: subjectOf(subject).name + ' · 章节选题卷 · ' + (fe.date || finalDateKey(new Date())) + (chapters.length ? ' · ' + chapters.join(' / ') : ''),
    duration: Number(fe.duration) || 120,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    items: items
  };
  fe.papers.unshift(p);
  ui.finalPaperId = p.id;
  ui.finalPickerChecked = {};
  markDirty();
  render();
  toast('已用所选 ' + items.length + ' 题新建模拟卷');
}

function finalDeletePaper() {
  var fe = finalData();
  var p = finalActivePaper();
  if (!p) return;
  if (!window.confirm('只删除这份模拟卷本身？错题、题库和期末材料里的原题都会保留，不会被删除。')) return;
  fe.papers = fe.papers.filter(function (x) { return x.id !== p.id; });
  ui.finalPaperId = fe.papers[0] ? fe.papers[0].id : '';
  markDirty();
  render();
  toast('模拟卷已删除；错题和题库原题保留');
}
function finalRemovePaperItem(index) {
  var p = finalActivePaper();
  if (!p || !p.items[index]) return;
  p.items.splice(index, 1);
  p.updatedAt = nowIso();
  markDirty();
  render();
}
function finalMovePaperItem(index, dir) {
  var p = finalActivePaper();
  if (!p) return;
  var j = index + dir;
  if (j < 0 || j >= p.items.length) return;
  var tmp = p.items[index];
  p.items[index] = p.items[j];
  p.items[j] = tmp;
  p.updatedAt = nowIso();
  markDirty();
  render();
}
function finalAddPaperItem() {
  var p = finalActivePaper();
  if (!p) return;
  var used = {};
  p.items.forEach(function (it) { used[it.key] = true; });
  var next = finalMaterialsForChapters(finalSubject()).filter(function (m) { return !used[m.key]; })[0];
  if (!next) { toast('材料里的题都已经在卷子里了'); return; }
  p.items.push({
    key: next.key, subject: next.subject, type: next.type, refId: next.id, code: next.code,
    title: next.title, chapter: next.chapter, question: next.question, answer: next.answer,
    score: 10, subjectName: next.subjectName
  });
  p.updatedAt = nowIso();
  markDirty();
  render();
}
function finalSavePaper() {
  var p = finalActivePaper();
  if (!p) return;
  p.updatedAt = nowIso();
  markDirty();
  render();
  toast('模拟卷已保存');
}

function finalPaperChipsHtml() {
  var fe = finalData();
  var subject = finalSubject();
  var papers = fe.papers.filter(function (p) { return (p.subject || (p.items && p.items[0] && p.items[0].subject) || subject) === subject; });
  if (!papers.length) return '';
  var active = finalActivePaper();
  var sel = finalPaperSelectionMap();
  var selectedHere = papers.filter(function (p) { return !!sel[p.id]; }).length;
  return '<div class="final-paper-bulk"><label class="final-check"><input type="checkbox" id="finalPaperSelectAll"' + (papers.length && selectedHere === papers.length ? ' checked' : '') + '><span>全选本页</span></label><span class="final-bulk-count">已选 ' + selectedHere + ' / ' + papers.length + '</span><button class="btn btn-xs btn-danger" data-act="final-delete-selected-papers" type="button"' + (selectedHere ? '' : ' disabled') + '>删除选中</button></div>' +
    '<div class="final-paper-chips">' + papers.map(function (p) {
    return '<div class="final-paper-chip-row"><label class="final-check final-check-icon" title="选择这张卷"><input type="checkbox" data-paper-select="' + attr(p.id) + '"' + (sel[p.id] ? ' checked' : '') + '><span class="sr-only">选择 ' + esc(p.title) + '</span></label><button class="final-paper-chip' + (active && p.id === active.id ? ' is-on' : '') + '" data-act="final-select-paper" data-id="' + attr(p.id) + '" type="button">' + esc(p.title) + '<small>' + finalPaperScoreText(p) + '</small></button></div>';
  }).join('') + '</div>';
}
function finalPaperSelectionMap() {
  if (!ui.finalPaperSelected || typeof ui.finalPaperSelected !== 'object') ui.finalPaperSelected = {};
  return ui.finalPaperSelected;
}
function finalPaperToggleSelect(id, on) {
  var sel = finalPaperSelectionMap();
  if (on) sel[id] = true; else delete sel[id];
  render();
}
function finalPaperToggleAll(on) {
  var subject = finalSubject();
  finalData().papers.filter(function (p) { return (p.subject || (p.items && p.items[0] && p.items[0].subject) || subject) === subject; }).forEach(function (p) {
    var sel = finalPaperSelectionMap();
    if (on) sel[p.id] = true; else delete sel[p.id];
  });
  render();
}
function finalDeleteSelectedPapers() {
  var sel = finalPaperSelectionMap();
  var ids = Object.keys(sel);
  if (!ids.length) { toast('先选择要删除的模拟卷'); return; }
  if (!window.confirm('删除选中的 ' + ids.length + ' 张模拟卷？只会删除模拟卷本身，错题和题库中的原题会保留。此操作不能撤销。')) return;
  var fe = finalData();
  fe.papers = fe.papers.filter(function (p) { return !sel[p.id]; });
  ui.finalPaperSelected = {};
  if (!fe.papers.some(function (p) { return p.id === ui.finalPaperId; })) ui.finalPaperId = fe.papers[0] ? fe.papers[0].id : '';
  markDirty();
  render();
  toast('已删除 ' + ids.length + ' 张模拟卷；错题和题库原题保留');
}

function finalPaperItemHtml(it, i, p) {
  return '<article class="final-paper-item" data-index="' + i + '">' +
    '<div class="fpi-head"><span class="fpi-num">' + pad(i + 1, 2) + '</span><span class="fpi-code">' + esc(it.code || '') + '</span><span class="fpi-meta">' + esc(it.subjectName || '') + ' · ' + esc(it.chapter || '') + '</span>' +
    '<label class="fpi-score">分值 <input type="number" min="0" max="100" step="0.5" value="' + attr(it.score) + '" data-paper-item="' + i + ':score"></label>' +
    '<span class="fpi-tools"><button class="icon-mini" data-act="final-move-paper-item" data-index="' + i + '" data-dir="-1" type="button" aria-label="上移">↑</button><button class="icon-mini" data-act="final-move-paper-item" data-index="' + i + '" data-dir="1" type="button" aria-label="下移">↓</button><button class="icon-mini" data-act="final-remove-paper-item" data-index="' + i + '" type="button" aria-label="从本卷移除（不删除原题）" title="从本卷移除，不删除错题或题库原题">×</button></span></div>' +
    '<label class="fpi-label">题目</label><textarea class="fpi-text" data-paper-item="' + i + ':question" rows="3">' + esc(it.question || '') + '</textarea><div class="fpi-preview md" data-paper-preview="' + i + ':question">' + renderMarkdown(stripTypePrefix(it.question || '')) + '</div>' +
    '<label class="fpi-label">答案 / 解析</label><textarea class="fpi-text fpi-answer" data-paper-item="' + i + ':answer" rows="2">' + esc(it.answer || '') + '</textarea><div class="fpi-preview md" data-paper-preview="' + i + ':answer">' + renderMarkdown(it.answer || '') + '</div>' +
  '</article>';
}

function finalPaperSmartScores() {
  var p = finalActivePaper();
  if (!p) return;
  finalSmartScoreItems(p.items, 100);
  p.updatedAt = nowIso();
  markDirty(); render();
  toast('已按题型重新分配分值');
}

// 编辑卡 HTML 由 60-paper-edit.js 唯一提供（含 AI 出卷行与保留提示），这里不再保留旧实现，避免两套布局漂移。
function finalPapersHtml() {
  var fe = finalData();
  var p = finalActivePaper();
  return '<div class="final-paper-head"><div><h2>我的模拟卷</h2><p>' + esc(subjectOf(finalSubject()).name) + ' · 按考试时长自动选题，材料为空时从标准题库抽题；可自由编辑与导出。</p></div><div class="final-paper-head-actions"><button class="btn btn-primary" data-act="final-generate-paper" type="button">生成模拟卷</button></div></div>' +
    finalSubjectTabsHtml() + finalChapterFilterHtml(finalSubject()) +
    '<p class="final-paper-hint">模拟卷用于编辑、保存和导出；需要限时考试请切到「模拟考」。</p>' +
    finalPickerHtml(p) + finalPaperChipsHtml() + (p ? finalPaperEditorHtml(p) : '<div class="final-empty"><b>当前科目还没有模拟卷</b><p>先点「生成模拟卷」；也可以在题库选题里勾选后新建卷。</p></div>') + finalPaperImportHtml();
}

function finalSectionValue() {
  var s = ui.finalSection;
  return s === 'exam' || s === 'paper' ? s : 'plan';
}
function finalSectionTabsHtml() {
  var section = finalSectionValue();
  return '<div class="final-flow"><div class="final-flow-label"><span>FINAL WORKFLOW</span><p>先清到期题，再出卷，最后开考。</p></div>' +
    '<div class="final-section-tabs" role="tablist" aria-label="期末复习模块">' +
    '<button class="final-section-tab' + (section === 'plan' ? ' is-on' : '') + '" data-act="final-section" data-section="plan" role="tab" aria-selected="' + (section === 'plan') + '" type="button"><em>01</em><span class="final-tab-copy"><b>复习</b><span>今日队列 · 每日安排 · 记忆法</span></span></button>' +
    '<button class="final-section-tab' + (section === 'paper' ? ' is-on' : '') + '" data-act="final-section" data-section="paper" role="tab" aria-selected="' + (section === 'paper') + '" type="button"><em>02</em><span class="final-tab-copy"><b>出模拟卷</b><span>选题、编辑、导出</span></span></button>' +
    '<button class="final-section-tab' + (section === 'exam' ? ' is-on' : '') + '" data-act="final-section" data-section="exam" role="tab" aria-selected="' + (section === 'exam') + '" type="button"><em>03</em><span class="final-tab-copy"><b>进行模拟考</b><span>限时、标准/AI 批改、历史</span></span></button>' +
  '</div></div>';
}

function finalExamStartPanelHtml() {
  return '<section class="final-panel card final-exam-entry" id="final-exam-entry"><div class="final-panel-head"><div><span class="final-kicker">STANDARD EXAM</span><h2>期末模拟考</h2></div><span class="final-panel-meta">限时 · 交卷即批改</span></div>' +
    finalSubjectTabsHtml(false) +
    '<p class="final-paper-hint">先选章节：标准题库随机抽题，AI 按章节生成；确认考生守则后开始计时。一科一张卷，不混合科目。</p>' +
    '<div class="final-exam-start-actions">' +
      '<button class="btn btn-primary final-start-primary" data-act="final-start-exam" type="button"><b>从标准题库开考</b><span>不调用 AI · 按标准答案批改</span></button>' +
      '<button class="btn final-start-secondary" data-act="final-ai-exam" type="button"><b>AI 出题开考</b><span>' + ((typeof aiConfigReady === 'function' && aiConfigReady()) ? '按章节生成新题 · 已配置 AI' : '按章节生成新题 · 需配置 API') + '</span></button>' +
    '</div>' +
    '<p class="final-exam-action-note">第一次用建议先走标准题库：不消耗 API，答案可复核，交卷后能逐题回看。</p>' +
    finalExamSummaryHtml() + finalExamHistoryHtml() + '</section>';
}

function finalReviewNext(entry) {
  var keys = reviewPlanKeys(entry);
  for (var i = 0; i < keys.length; i++) if (!(entry.review && entry.review[keys[i]])) return keys[i];
  return '';
}

function finalReviewDueText(entry, day, nowMs) {
  var at = reviewDayAvailableAt(entry, day);
  if (at == null) return '可复习';
  var today = new Date(nowMs == null ? Date.now() : nowMs);
  today.setHours(0, 0, 0, 0);
  var start = today.getTime();
  if (at < start) {
    return '逾期 ' + Math.max(1, finalDaysBetween(new Date(at), today)) + ' 天';
  }
  return '今日到期';
}

function finalReviewScopeValue() {
  return state && state.prefs && state.prefs.reviewScope === 'all' ? 'all' : 'subject';
}

function finalReviewGoalValue() {
  var n = state && state.prefs ? Number(state.prefs.reviewGoal) : 20;
  return [0, 10, 20, 30, 50].indexOf(n) >= 0 ? n : 20;
}

function finalReviewRows(scope, nowMs, date) {
  var now = nowMs == null ? Date.now() : Number(nowMs);
  var today = finalStartOfDay(new Date(now));
  var selected = date || today;
  var start = selected.getTime();
  var end = finalAddDays(selected, 1).getTime();
  var isToday = start === today.getTime();
  var subjects = scope === 'all' ? SUBJECTS.map(function (s) { return s.id; }) : [finalSubject()];
  var rows = [];
  subjects.forEach(function (sid) {
    entriesOf(sid).forEach(function (e) {
      var day = finalReviewNext(e);
      if (!day) return;
      var at = reviewDayAvailableAt(e, day);
      if (at == null || at >= end || (!isToday && at < start)) return;
      rows.push({ e: e, day: day, at: at, subject: sid, late: at < start });
    });
  });
  rows.sort(function (a, b) {
    if (a.at !== b.at) return a.at - b.at;
    return String(a.e.code || a.e.id).localeCompare(String(b.e.code || b.e.id));
  });
  return rows;
}

function finalReviewDueRows(now) {
  return finalReviewRows(finalReviewScopeValue(), now).filter(function (row) { return row.at <= now; });
}

function finalReviewCoreKeys(now) {
  return new Set(finalReviewDueRows(now).slice(0, 3).map(function (row) {
    return finalReviewRowKey(row.subject, row.e.id, row.day);
  }));
}

function finalReviewDetailHtml(e) {
  var answer = e.answer || entryBlockMd(e, ['answer'], /答案|结论/);
  var standard = e.standardSolution || entryBlockMd(e, ['standard', 'solution'], /标准解答|解答过程|标准答案/);
  var analysis = e.detailedAnalysis || entryBlockMd(e, ['analysis', 'detail'], /详细解析|解析/);
  var detail = [
    { title: '答案 / 结论', text: answer, keys: ['answer'] },
    { title: '考试标准解答', text: standard, keys: ['standard', 'solution'] },
    { title: '详细解析', text: analysis, keys: ['analysis', 'detail'] }
  ].map(function (block) {
    var attachments = finalReviewAttachmentsHtml(e, block.keys);
    if (!block.text && !attachments) return '';
    return '<div class="fr-detail-block"><b>' + block.title + '</b>' +
      (block.text ? '<div class="md">' + renderMarkdown(block.text) + '</div>' : '') + attachments + '</div>';
  }).join('');
  return detail || '<p class="fr-detail-empty">这条错题还没有答案与解析，先到错题本里补全。</p>';
}

function finalReviewAttachmentsHtml(entry, keys) {
  return keys.map(function (key) { return entryAttachmentsHtml(entry, key); }).join('');
}

function finalReviewQuestionHtml(entry, question) {
  return '<div class="md fr-question">' + renderMarkdown(stripTypePrefix(question)) + '</div>' +
    finalReviewAttachmentsHtml(entry, ['original', 'question', 'stem']);
}

function finalReviewComparisonHtml(entry, draft) {
  var original = entryBlockMd(entry, ['user', 'attempt'], /我的.*(?:错解|作答|卡点)/) || entry.errorNote;
  var attachments = finalReviewAttachmentsHtml(entry, ['user', 'attempt']);
  if (!draft && !original && !attachments) return '';
  return '<div class="rs-comparison">' +
    (draft ? '<div class="fr-detail-block"><b>本次作答</b><div class="md" data-no-i18n>' + renderMarkdown(draft) + '</div></div>' : '') +
    (original || attachments ? '<div class="fr-detail-block"><b>原错解与卡点</b>' +
      (original ? '<div class="md">' + renderMarkdown(original) + '</div>' : '') + attachments + '</div>' : '') +
  '</div>';
}

function finalReviewRowKey(subject, id, day) {
  return JSON.stringify([subject, id, day]);
}

function finalReviewAttempt(key) {
  if (!ui.reviewAttempts) ui.reviewAttempts = Object.create(null);
  if (!ui.reviewAttempts[key]) ui.reviewAttempts[key] = { text: '', revealed: false };
  return ui.reviewAttempts[key];
}

function finalReviewRatingHtml(row, nowMs) {
  var lang = languageById(state.prefs && state.prefs.lang).id;
  var year = new Date(nowMs).getFullYear();
  var shortDate = new Intl.DateTimeFormat(lang, { month: 'short', day: 'numeric' });
  var fullDate = new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'short', day: 'numeric' });
  return '<div class="rs-rate" role="group" aria-labelledby="review-rating-label">' +
    '<span id="review-rating-label">自评与预计下次复习</span>' +
    ['again', 'hard', 'good', 'easy'].map(function (rating, index) {
      var at = reviewNextAtAfterRating(row.e, row.day, rating, nowMs);
      var date = at == null ? null : new Date(at);
      var when = date ? (date.getFullYear() === year ? shortDate : fullDate).format(date) : '计划完成';
      return '<button class="btn btn-sm' + (rating === 'good' ? ' btn-primary' : '') + '" data-act="review-rate" data-rating="' + rating +
        '" data-id="' + attr(row.e.id) + '" data-subject="' + attr(row.subject) + '" data-day="' + attr(row.day) + '" type="button">' +
        '<span><b aria-hidden="true">' + (index + 1) + '</b> ' + reviewRatingLabel(rating) + '</span>' +
        '<small' + (date ? ' data-no-i18n' : '') + '>' + esc(when) + '</small></button>';
    }).join('') + '</div>';
}

function finalReviewWeekHtml(nowMs) {
  var now = nowMs == null ? Date.now() : Number(nowMs);
  var streak = typeof reviewStreakStats === 'function' ? reviewStreakStats(now) : { streak: 0, weekTotal: 0, days: [] };
  var forecast = typeof reviewForecastStats === 'function' ? reviewForecastStats(now, 7) : { total: 0, days: [] };
  var days = streak.days || [];
  var max = 1;
  days.forEach(function (d) { if (d.count > max) max = d.count; });
  var bars = days.map(function (d) {
    var h = d.count ? Math.max(12, Math.round(d.count / max * 100)) : 4;
    return '<span class="rw-day' + (d.isToday ? ' is-today' : '') + '" title="' + attr(d.key) + ' · ' + d.count + ' 道"><i><b style="height:' + h + '%"></b></i><em>' + esc(d.label) + '</em><small>' + (d.count || '') + '</small></span>';
  }).join('');
  var forecastText = (forecast.days || []).filter(function (d) { return d.count; }).map(function (d) { return d.date + ' ' + d.count; }).join(' · ');
  return '<div class="review-week">' +
    '<div class="rw-main"><div class="rw-head"><b>最近 7 天</b><span>连续 <strong>' + (streak.streak || 0) + '</strong> 天 · 共 ' + (streak.weekTotal || 0) + ' 道</span></div>' +
    '<div class="rw-bars">' + (bars || '<span class="rw-empty">还没有打卡记录</span>') + '</div></div>' +
    '<div class="rw-side"><span class="rw-kicker">明天起 7 天</span><b>' + (forecast.total || 0) + '</b><span class="rw-side-label">道会到期</span><small>' + (forecastText || '暂无新的到期节点') + '</small></div>' +
  '</div>';
}

function finalReviewCardHtml(e, day, nowMs, subjectId, preview) {
  var sid = subjectId || finalSubject();
  var at = reviewDayAvailableAt(e, day);
  var locked = at != null && at > nowMs;
  var due = locked ? '预计 ' + new Date(at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) + ' 开放' : finalReviewDueText(e, day, nowMs);
  var late = due.indexOf('逾期') === 0;
  var q = entryQuestionText(e) || entryTitle(e) || '（没有题干）';
  var keys = reviewPlanKeys(e);
  var idx = keys.indexOf(day);
  var stars = normalizeStars(e.stars);
  return '<article class="final-review-card' + (late ? ' is-late' : '') + '" id="final-review-' + attr(e.id) + '">' +
    '<div class="fr-head"><span class="fr-code">' + esc(e.code || e.id || '') + '</span><b class="fr-title">' + renderInline(entryTitle(e) || q) + '</b><span class="fr-due' + (late ? ' is-late' : '') + '">' + esc(due) + '</span></div>' +
    '<div class="fr-meta">' + esc(subjectOf(sid).name) + (e.chapter ? ' · ' + esc(e.chapter) : '') + ' · 第 ' + (idx + 1) + '/' + keys.length + ' 次 · ' + esc(reviewDayLabel(day)) + ' · <span class="fr-stars">' + '★'.repeat(stars) + '</span></div>' +
    finalReviewQuestionHtml(e, q) +
    '<details class="fr-more"><summary>看答案与解析</summary><div class="fr-more-body">' + finalReviewDetailHtml(e) + '</div></details>' +
    '<div class="fr-actions">' + (preview || locked ? '' : '<button class="btn btn-primary btn-sm" data-act="final-review-check" data-id="' + attr(e.id) + '" data-subject="' + attr(sid) + '" data-day="' + attr(day) + '" type="button">完成 ' + esc(reviewDayLabel(day)) + ' 打卡</button>') + '<a class="btn btn-sm" href="#/' + attr(sid) + '/entries">查看错题本</a></div>' +
  '</article>';
}

function finalReviewSessionCardHtml(row, total, done, skipped, nowMs) {
  var e = row.e;
  var practice = !!ui.reviewPractice;
  var warmup = practice && ui.reviewPractice.kind === 'warmup';
  var q = entryQuestionText(e) || entryTitle(e) || '（没有题干）';
  var due = practice ? '' : finalReviewDueText(e, row.day, nowMs);
  var late = row.late;
  var keys = practice ? [] : reviewPlanKeys(e);
  var idx = keys.indexOf(row.day);
  var stars = normalizeStars(e.stars);
  var key = finalReviewRowKey(row.subject, e.id, row.day);
  var attempt = finalReviewAttempt(key);
  var revealed = attempt.revealed;
  var pct = total ? Math.round(done / total * 100) : 0;
  var actions = revealed
    ? (warmup ? '<div class="rs-actions"><button class="btn btn-primary" data-act="review-practice-next" data-result="solved" data-id="' +
        attr(e.id) + '" type="button">独立做对</button><button class="btn" data-act="review-practice-next" data-result="retry" data-id="' +
        attr(e.id) + '" type="button">看了解析才会</button></div>'
      : (practice ? '<div class="rs-actions"><button class="btn btn-primary" data-act="review-practice-next" data-id="' +
        attr(e.id) + '" type="button">完成这题</button></div>' : finalReviewRatingHtml(row, nowMs)))
    : '<div class="rs-work"><label for="review-attempt">本次作答（可选）</label>' +
        '<textarea class="input" id="review-attempt" data-review-attempt aria-describedby="review-attempt-help" rows="3">' +
        '\n' + esc(attempt.text) + '</textarea>' +
        '<small id="review-attempt-help">可以写下答案、推导或卡住的地方。草稿仅在这一轮复习中保留。</small></div>' +
      '<div class="rs-actions"><button class="btn btn-primary" data-act="review-reveal" type="button">看答案与解析</button></div>';
  return '<section class="review-session-card" id="final-review-session" data-review-key="' + attr(key) + '" aria-labelledby="review-current-title">' +
    '<div class="rs-top"><span>第 ' + (done + skipped + 1) + ' / ' + total + ' 题</span><span>' + (skipped ? '已跳过 ' + skipped + ' 道' : '已完成 ' + done + ' 道') + '</span></div>' +
    '<div class="rs-progress"><i style="width:' + pct + '%"></i></div>' +
    '<div class="rs-head"><h3 class="fr-code" id="review-current-title" tabindex="-1">错题 ' + esc(e.code || e.id || '') + '</h3>' +
      (due ? '<span class="fr-due' + (late ? ' is-late' : '') + '">' + esc(due) + '</span>' : '') + '</div>' +
    '<div class="fr-meta">' + esc(subjectOf(row.subject).name) + (e.chapter ? ' · ' + esc(e.chapter) : '') +
      (practice ? '' : ' · 第 ' + (idx + 1) + '/' + keys.length + ' 次 · ' + esc(reviewDayLabel(row.day))) +
      ' · <span class="fr-stars">' + '★'.repeat(stars) + '</span></div>' +
    finalReviewQuestionHtml(e, q) +
    (revealed ? '<div class="rs-answer"><h4 id="review-answer-title" tabindex="-1">答案与解析</h4>' +
      finalReviewComparisonHtml(e, attempt.text.trim()) + finalReviewDetailHtml(e) + '</div>' : '') +
    actions +
    '<div class="rs-foot"><button class="btn btn-sm" data-act="review-skip" data-id="' + attr(e.id) + '" data-subject="' + attr(row.subject) + '" data-day="' + attr(row.day) +
      '" type="button">这题先跳过</button><button class="btn btn-sm" data-act="review-session-exit" type="button">' + (warmup ? '返回每日安排' : (practice ? '返回筛选结果' : '退出逐题')) + '</button></div>' +
    '<p class="rs-keys">空格显示答案' + (practice ? '' : ' · 1 不熟 · 2 模糊 · 3 掌握 · 4 熟练') + ' · S 跳过 · Esc 退出</p>' +
  '</section>';
}

function finalReviewSessionDoneHtml(total, done, skipped, deferred) {
  var practice = !!ui.reviewPractice;
  var core = !practice && !!ui.reviewCoreKeys;
  var warmup = practice && ui.reviewPractice.kind === 'warmup';
  var retry = warmup ? ui.reviewPractice.retry.size : 0;
  var next = warmup ? finalReviewWarmupAvailable(ui.reviewPractice.remaining).length : 0;
  return '<section class="review-session-card is-done" id="final-review-session">' +
    '<div class="rs-done-mark">✓</div><h3 id="review-current-title" tabindex="-1">' +
      (warmup ? '这一轮加练结束' : (practice ? '这一轮重练结束' : (core ? '核心复习结束' : (total ? '这一轮复习完成' : '今天没有到期错题')))) + '</h3>' +
    '<p>' + (total || core ? '完成 ' + done + ' 道' + (skipped ? '，跳过 ' + skipped + ' 道' : '') + '。' : (practice ? '筛选结果里已没有可练的题。' : '复习队列已经清空。')) +
      (deferred ? ' 另有 ' + deferred + ' 道仍在今日队列。' : '') +
      (warmup ? ' 其中 ' + retry + ' 道看了解析才会；这轮没有改动复习日期。' : '') + '</p>' +
    '<div class="rs-done-actions"><button class="btn" data-act="review-session-exit" type="button">' + (warmup ? '返回每日安排' : (practice ? '返回筛选结果' : '返回复习队列')) +
      '</button>' + (retry && !skipped ? '<button class="btn btn-primary" data-act="review-warmup-retry" type="button">只重练这 ' + retry + ' 道</button>' : '') +
      (next && !skipped ? '<button class="btn btn-sm" data-act="review-warmup-next" type="button">下一组 · ' + Math.min(3, next) + ' 道</button>' : '') +
      (skipped ? '<button class="btn btn-primary" data-act="review-session-clear-skip" type="button">重看跳过的 ' + skipped + ' 道</button>' : '') + '</div>' +
  '</section>';
}

function finalReviewWarmupRows(scope) {
  var ids = scope === 'all' ? SUBJECTS.map(function (s) { return s.id; }) : [finalSubject()];
  var seen = new Set();
  var rows = [];
  ids.forEach(function (subject) {
    entriesOf(subject).forEach(function (entry) {
      if (!entry || !entry.id) return;
      var key = finalReviewRowKey(subject, entry.id, '');
      if (seen.has(key)) return;
      seen.add(key);
      rows.push({ e: entry, subject: subject, day: '' });
    });
  });
  return rows.sort(function (a, b) {
    return normalizeStars(b.e.stars) - normalizeStars(a.e.stars) ||
      String(a.e.code || a.e.id).localeCompare(String(b.e.code || b.e.id));
  });
}

function finalReviewWarmupAvailable(rows) {
  if (!rows || !rows.length) return [];
  return finalReviewPracticeRows({ kind: 'warmup', rows: rows, completed: new Set() }).map(function (row) {
    return { subject: row.subject, id: row.e.id };
  });
}

function finalReviewPracticeRows(practice) {
  if (practice.kind === 'warmup') {
    var subjects = new Map();
    return practice.rows.reduce(function (rows, item) {
      if (!subjects.has(item.subject)) subjects.set(item.subject, new Map(entriesOf(item.subject).map(function (entry) {
        return [entry.id, entry];
      })));
      var e = subjects.get(item.subject).get(item.id);
      if (e && !practice.completed.has(finalReviewRowKey(item.subject, item.id, ''))) rows.push({ e: e, subject: item.subject, day: '' });
      return rows;
    }, []);
  }
  var byId = new Map(entriesOf(practice.subject).map(function (entry) { return [entry.id, entry]; }));
  return practice.ids.filter(function (id) {
    return byId.has(id) && !practice.completed.has(id);
  }).map(function (id) {
    return { e: byId.get(id), day: '', subject: practice.subject };
  });
}

function finalReviewTodayHtml(now) {
  var practice = ui.reviewPractice;
  var allRows = practice ? finalReviewPracticeRows(practice) : finalReviewDueRows(now);
  var coreKeys = !practice && ui.reviewCoreKeys;
  var rows = coreKeys ? allRows.filter(function (row) {
    return coreKeys.has(finalReviewRowKey(row.subject, row.e.id, row.day));
  }) : allRows;
  var skipIds = ui.reviewSkipIds || {};
  var active = rows.filter(function (row) { return !skipIds[finalReviewRowKey(row.subject, row.e.id, row.day)]; });
  var done = Number(ui.reviewSessionDone) || 0;
  var skipped = rows.length - active.length;
  var total = rows.length + done;
  return '<section class="final-panel card final-review-panel" id="final-review-today">' +
    (practice ? '' : '<div class="final-panel-head"><h2>' + (coreKeys ? '核心逐题复习' : '逐题复习') +
      '</h2><span>' + (coreKeys ? '优先最早到期 · 其余保留在今日队列' : '自评结果会调整下一次间隔') + '</span></div>') +
    (active.length ? finalReviewSessionCardHtml(active[0], total, done, skipped, now) :
      finalReviewSessionDoneHtml(total, done, skipped, coreKeys ? allRows.length - rows.length : 0)) + '</section>';
}

function finalReviewCalendarHtml(plan, setup, now) {
  var today = finalStartOfDay(new Date(now));
  var date = finalParseDay(ui.finalReviewDate);
  if (!date || date < today) date = today;
  var key = finalDateKey(date);
  var isToday = key === finalDateKey(today);
  var scope = finalReviewScopeValue();
  var rows = finalReviewRows(scope, now, date);
  var due = rows.filter(function (row) { return row.at <= now; }).length;
  var late = rows.filter(function (row) { return row.late; }).length;
  var goal = finalReviewGoalValue();
  var q = reviewQueueStats(now);
  var completed = scope === 'all' ? (q.completedToday || 0) : ((q.bySubject || {})[finalSubject()] || {}).completedToday || 0;
  var pageSize = 8;
  var pageCount = Math.ceil(rows.length / pageSize);
  var page = Math.max(0, Math.min(pageCount - 1, Number(ui.finalReviewPage) || 0));
  FINAL_PLAN_LAZY = {};
  FINAL_PLAN_LAZY.queue = { type: 'queue', rows: rows.slice(page * pageSize, (page + 1) * pageSize), now: now, preview: !isToday };
  var nav = '<div class="final-calendar-nav" role="group" aria-label="选择复习日期">' +
    '<button class="btn" data-act="final-review-date" data-date="' + finalDateKey(finalAddDays(date, -1)) + '" type="button"' + (isToday ? ' disabled' : '') + '>前一天</button>' +
    '<label><span class="sr-only">复习日期</span><input class="input" type="date" data-final-review-date min="' + finalDateKey(today) + '" value="' + key + '"></label>' +
    '<button class="btn" data-act="final-review-date" data-date="' + finalDateKey(finalAddDays(date, 1)) + '" type="button">后一天</button>' +
    '<button class="btn" data-act="final-review-date" data-date="' + finalDateKey(today) + '" type="button"' + (isToday ? ' disabled' : '') + '>回到今天</button></div>';
  var scopeButtons = '<div class="review-scope" role="group" aria-label="错题复习范围">' +
    '<button class="btn btn-sm' + (scope === 'subject' ? ' is-on' : '') + '" aria-pressed="' + (scope === 'subject') + '" data-act="review-scope" data-scope="subject" type="button">' + esc(subjectOf(finalSubject()).name) + '</button>' +
    '<button class="btn btn-sm' + (scope === 'all' ? ' is-on' : '') + '" aria-pressed="' + (scope === 'all') + '" data-act="review-scope" data-scope="all" type="button">四科合并</button></div>';
  var pagination = pageCount > 1 ? '<div class="final-calendar-nav" role="group" aria-label="错题分页">' +
    '<button class="btn" type="button" data-act="final-review-page" data-page="' + (page - 1) + '"' + (page === 0 ? ' disabled' : '') + '>上一页</button>' +
    '<span>' + (page + 1) + ' / ' + pageCount + ' 页</span>' +
    '<button class="btn" type="button" data-act="final-review-page" data-page="' + (page + 1) + '"' + (page + 1 === pageCount ? ' disabled' : '') + '>下一页</button></div>' : '';
  var queue = rows.length ? '<details class="final-calendar-disclosure final-queue-list"' + (ui.finalQueueOpen ? ' open' : '') +
    ' data-final-disclosure="finalQueueOpen"><summary>展开错题 · ' + rows.length + ' 道</summary>' + pagination +
    '<div class="final-review-list" data-final-lazy="queue"></div></details>' : '<p class="final-calendar-note">' +
    (isToday ? '今天没有到期错题。' : '按当前复习进度，预计当天没有到期错题。') + '</p>';
  var warmupCount = isToday && !due ? finalReviewWarmupRows(scope).length : 0;
  var warmup = warmupCount ? '<p class="final-calendar-note">当前范围共 ' + warmupCount +
    ' 道错题。额外练习不打卡，不提前改变下一次安排。 <button class="btn btn-sm" type="button" data-act="review-warmup-start">加练 ' +
    Math.min(3, warmupCount) + ' 题</button></p>' : '';
  var goalOptions = [0, 10, 20, 30, 50].map(function (n) {
    return '<option value="' + n + '"' + (n === goal ? ' selected' : '') + '>' + (n ? n + ' 道' : '不限') + '</option>';
  }).join('');
  var todayActions = '<label class="review-goal-field"><span>每日目标</span><select class="input" data-review-goal>' + goalOptions + '</select></label>' +
    '<div class="review-start rs-actions" role="group" aria-label="开始复习">' +
    '<button class="btn btn-primary btn-sm" data-act="review-session-start" type="button"' + (due ? '' : ' disabled') + '>开始逐题复习</button>' +
    '<button class="btn btn-sm" data-act="review-session-start-core" title="最多选出 3 道最早到期的题，其余保留" type="button"' +
      (due ? '' : ' disabled') + '>核心 3 题</button></div>';
  return '<section class="final-panel card final-review-panel final-calendar" id="final-review-today">' +
    '<div class="final-panel-head"><h2 id="review-calendar-title" tabindex="-1">每日安排</h2><span role="status">' + key + (isToday ? ' · 今天' : ' · 周' + '日一二三四五六'.charAt(date.getDay())) + '</span></div>' + nav +
    '<div class="final-calendar-day" data-review-date="' + key + '">' +
    '<section class="final-calendar-section">' + finalPlanDayHtml(plan, date) + '</section>' +
    '<section class="final-calendar-section"><div class="final-review-list-head"><h3>错题复习</h3><span>' +
    (isToday ? due + ' 道可复习' + (late ? ' · 逾期 ' + late + ' 道' : '') + (rows.length > due ? ' · 今日稍后 ' + (rows.length - due) + ' 道' : '') + ' · 已完成 ' + completed + (goal ? '/' + goal : '') :
      '预计 ' + rows.length + ' 道到期') + '</span></div>' +
    '<div class="review-toolbar">' + scopeButtons + (isToday ? todayActions : '') + '</div>' + queue + warmup + '</section></div>' +
    '<details class="final-calendar-disclosure" id="final-plan-block"' + (ui.finalSettingsOpen ? ' open' : '') + ' data-final-disclosure="finalSettingsOpen">' +
    '<summary>计划设置</summary><div class="final-plan-panel">' + setup + '<div class="final-plan-toolbar">' +
    finalSubjectTabsHtml(true, '复习计划只使用当前科目的章节与知识点。', '复习计划科目') + finalChapterFilterHtml(finalSubject()) + '</div>' + finalPlanHtml(plan) + '</div></details>' +
    '<details class="final-calendar-disclosure"><summary>复习记录与未来 7 天预览 · 四科</summary>' + finalReviewWeekHtml(now) + '</details></section>';
}

function finalReviewSelectDate(key) {
  var date = finalParseDay(key);
  var today = finalStartOfDay(new Date());
  if (!date || date < today) {
    var input = qs('[data-final-review-date]');
    if (input) input.value = ui.finalReviewDate || finalDateKey(today);
    return;
  }
  ui.finalReviewDate = key;
  ui.finalReviewPage = 0;
  ui.finalQueueOpen = false;
  render();
  var input = qs('[data-final-review-date]');
  if (input) input.focus({ preventScroll: true });
}

function viewFinal() {
  if (typeof finalExamView === 'function') { var ev = finalExamView(); if (ev) return ev; }
  var now = Date.now();
  var section = finalSectionValue();
  if (section === 'plan' && ui.reviewSession && ui.reviewPractice) {
    var warmup = ui.reviewPractice.kind === 'warmup';
    return '<div class="final-page"><div class="page-head"><div><h1 class="page-title">' + (warmup ? '错题加练' : '错题重练') + '</h1><p class="page-sub">' +
      (warmup ? (ui.reviewPractice.scope === 'all' ? '四科' : esc(subjectOf(ui.reviewPractice.subject).name)) +
        ' · 本轮优先较高星级的错题，不修改正式复习安排。'
        : esc(subjectOf(ui.reviewPractice.subject).name) + ' · 筛选结果。练习进度保留在当前轮次，每日打卡在复习计划中记录。') + '</p></div></div>' +
      finalReviewTodayHtml(now) + '</div>';
  }
  var fe = finalData();
  var plan = finalPlanData(new Date(now));
  var count = plan.empty || plan.past ? '—' : String(plan.total);
  var countLabel = plan.empty ? '设定考试日期后开始' : (plan.past ? '日期已过，请修改' : '距离期末考试还有');
  var sessionFocus = section === 'plan' && !!ui.reviewSession;
  var setup = (section === 'exam' || sessionFocus) ? '' : '<section class="final-setup card">' +
      '<div class="final-setup-fields"><label class="field"><span>期末考试日期</span><input class="input" type="date" data-final-field="date" value="' + attr(fe.date) + '"></label>' +
      '<label class="field"><span>考试时长（分钟）</span><input class="input" type="number" min="30" max="300" step="5" data-final-field="duration" value="' + attr(fe.duration) + '"></label>' +
      '<span class="final-setup-hint">改日期或时长后，复习计划和组卷题数会同步更新。</span></div>' +
      (plan.empty || plan.past
        ? '<div class="final-countdown is-empty"><span>' + esc(countLabel) + '</span></div>'
        : '<div class="final-countdown"><span>' + esc(countLabel) + '</span><b>' + esc(count) + '</b><em>天</em></div>') +
    '</section>';
  var body;
  if (section === 'exam') {
    body = finalExamStartPanelHtml();
  } else if (section === 'paper') {
    body = '<div class="final-grid">' +
        '<section class="final-panel card"><div class="final-panel-head"><h2>复习材料</h2><span>' + finalMaterials().length + ' 题</span></div>' + finalMaterialsHtml() + '</section>' +
        '<section class="final-panel card"><div class="final-panel-head"><h2>组卷说明</h2><span>按考试时长抽题</span></div><p class="final-paper-hint">先选章节和材料，再生成模拟卷；题目可编辑、保存、导出 DOCX / PDF。计划与模拟考在各自入口，不混在这张卷里。</p></section>' +
      '</div>' +
      '<section class="final-panel final-papers card">' + finalPapersHtml() + '</section>';
  } else if (sessionFocus) {
    body = finalReviewTodayHtml(now);
  } else {
    body = finalReviewCalendarHtml(plan, setup, now);
  }
  return '<div class="final-page">' +
    '<div class="page-head final-page-head"><div class="final-head-main"><p class="eyebrow">FINAL REVIEW / 复习与模拟卷</p><h1 class="page-title">期末复习</h1><p class="page-sub">复习、出模拟卷、模拟考三个入口分开；<br class="page-break-wide">按日期查看期末计划与到期错题。</p></div><div class="final-head-side"><div class="page-actions"><a class="btn" href="#/' + attr(state.activeSubject) + '/entries">挑错题</a><a class="btn" href="#/' + attr(state.activeSubject) + '/bank">挑题库题</a></div></div></div>' +
    subjectJumpHtml('final') + finalSectionTabsHtml() + (section === 'paper' ? setup : '') + body +
    (ui.finalAiChaptersOpen && typeof finalExamChapterHtml === 'function' ? finalExamChapterHtml() : '') +
    (ui.examRulesOpen && typeof finalExamRulesHtml === 'function' ? finalExamRulesHtml() : '') +
  '</div>';
}

/* ---------- DOCX ---------- */
function finalXmlEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function finalDocxRuns(text) {
  return String(text == null ? '' : text).split('\n').map(function (line, i) {
    return (i ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + finalXmlEsc(line) + '</w:t>';
  }).join('');
}
function finalDocxSup(ch){var m={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","+":"⁺","-":"⁻","=":"⁼","(":"⁽",")":"⁾","n":"ⁿ","i":"ⁱ"};return m[ch]||"";}
function finalDocxSub(ch){var m={"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉","+":"₊","-":"₋","=":"₌","(":"₍",")":"₎","a":"ₐ","e":"ₑ","i":"ᵢ","j":"ⱼ","k":"ₖ","l":"ₗ","m":"ₘ","h":"ₕ","n":"ₙ","o":"ₒ","p":"ₚ","r":"ᵣ","s":"ₛ","t":"ₜ","u":"ᵤ","v":"ᵥ","x":"ₓ"};return m[ch]||"";}
function finalDocxReadGroup(s, at) {
  if (String(s || '').charAt(at) !== '{') return null;
  var depth = 0;
  for (var i = at; i < s.length; i++) {
    var c = s.charAt(i);
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) return { body: s.slice(at + 1, i), end: i + 1 };
    }
  }
  return null;
}
function finalDocxReadArg(s, at) {
  var i = at;
  while (i < s.length && /\s/.test(s.charAt(i))) i++;
  if (s.charAt(i) === '{') { var g = finalDocxReadGroup(s, i); return g ? { text: g.body, end: g.end } : null; }
  if (s.charAt(i) === '\\') { var m = /^\\[A-Za-z]+/.exec(s.slice(i)); if (m) return { text: m[0], end: i + m[0].length }; }
  if (i < s.length) return { text: s.charAt(i), end: i + 1 };
  return null;
}
function finalDocxNormalizeWrappers(s) {
  var style = { mathbb: 1, mathbf: 1, mathrm: 1, mathcal: 1, mathscr: 1, mathfrak: 1, mathsf: 1, mathtt: 1, mathnormal: 1, Bbb: 1, text: 1, operatorname: 1 };
  var accent = { overline: '\u0305', underline: '\u0332', widehat: '\u0302', widetilde: '\u0303', hat: '\u0302', tilde: '\u0303', dot: '\u0307', ddot: '\u0308', bar: '\u0304' };
  var re = /\\(mathbb|mathbf|mathrm|mathcal|mathscr|mathfrak|mathsf|mathtt|mathnormal|Bbb|text|operatorname|overline|underline|widehat|widetilde|hat|tilde|dot|ddot|bar|boldsymbol|vec|overrightarrow|tag|pmod|xrightarrow|xleftarrow|underbrace|overbrace|substack)(?![A-Za-z])\s*/;
  var guard = 0, m;
  while (guard++ < 500) {
    re.lastIndex = 0; m = re.exec(s); if (!m) break;
    var cmd = m[1], arg = finalDocxReadArg(s, m.index + m[0].length);
    if (!arg) break;
    var body = finalDocxNormalizeWrappers(arg.text), rep;
    if (cmd === 'tag') rep = '(' + body + ')';
    else if (cmd === 'pmod') rep = ' (mod ' + body + ') ';
    else if (cmd === 'xrightarrow') rep = '\u2192' + body;
    else if (cmd === 'xleftarrow') rep = '\u2190' + body;
    else if (accent[cmd]) rep = body + accent[cmd];
    else if (cmd === 'boldsymbol' || cmd === 'vec' || cmd === 'overrightarrow') rep = body + '\u20D7';
    else if (cmd === 'substack') rep = body.replace(/\\\\/g, ', ');
    else if (cmd === 'underbrace' || cmd === 'overbrace') rep = body;
    else rep = body;
    s = s.slice(0, m.index) + rep + s.slice(arg.end);
  }
  return s;
}
function finalDocxReplaceSqrtFrac(s) {
  var guard = 0, start = 0, m, at, pos, g, g2, indexText, fallback, body, endAt, a1, a2, rep;
  function fmt(a, b) {
    var clean = function (v) { return String(v).replace(/^\s*\(([^{}]*)\)\s*$/, '$1').trim(); };
    var na = clean(a), db = clean(b);
    var simple = function (v) { return v.length > 0 && v.length <= 6 && !/[\s+\-*/()]/.test(v); };
    if (simple(na) && simple(db)) return na + '/' + db;
    return '(' + na + ')/(' + db + ')';
  }
  while (guard++ < 300) {
    m = /\\sqrt\s*/.exec(s.slice(start));
    if (!m) break;
    at = start + m.index; pos = at + m[0].length; indexText = '';
    if (s.charAt(pos) === '[') {
      var close = s.indexOf(']', pos + 1);
      if (close < 0) { start = at + m[0].length; continue; }
      indexText = s.slice(pos + 1, close).trim(); pos = close + 1;
    }
    g = finalDocxReadGroup(s, pos); fallback = null;
    if (!g) {
      fallback = finalDocxReadArg(s, pos);
      if (!fallback) { start = at + m[0].length; continue; }
    }
    body = finalDocxLatexToText(g ? g.body : fallback.text);
    endAt = g ? g.end : fallback.end;
    s = s.slice(0, at) + (indexText === '3' ? '\u221b' : indexText ? indexText + '\u221a' : '\u221a') + '(' + body + ')' + s.slice(endAt);
    start = at;
  }
  start = 0; guard = 0;
  while (guard++ < 600) {
    m = /\\(?:dfrac|frac|tfrac)\s*/.exec(s.slice(start));
    if (!m) break;
    at = start + m.index; pos = at + m[0].length;
    g = finalDocxReadGroup(s, pos);
    if (g) {
      pos = g.end;
      while (pos < s.length && /\s/.test(s.charAt(pos))) pos++;
      g2 = finalDocxReadGroup(s, pos);
      if (g2) {
        body = finalDocxLatexToText(g.body);
        rep = fmt(body, finalDocxLatexToText(g2.body));
        s = s.slice(0, at) + rep + s.slice(g2.end);
        start = at;
        continue;
      }
    }
    a1 = finalDocxReadArg(s, pos);
    if (!a1) { start = at + m[0].length; continue; }
    a2 = finalDocxReadArg(s, a1.end);
    if (!a2) { start = at + m[0].length; continue; }
    body = finalDocxLatexToText(a1.text);
    rep = fmt(body, finalDocxLatexToText(a2.text));
    s = s.slice(0, at) + rep + s.slice(a2.end);
    start = at;
  }
  return s;
}
function finalDocxLatexToText(x){
 var s=String(x||"");
 s=finalDocxReplaceSqrtFrac(s);
 s=finalDocxNormalizeWrappers(s);
 s=s.replace(/\\leftrightarrow/g,"↔").replace(/\\Leftrightarrow/g,"⇔").replace(/\\leftarrow/g,"←");
 s=s.replace(/\\boldsymbol\s*\{([^{}]*)\}/g,function(_,v){return v+"\u20D7";}).replace(/\\boldsymbol\s*([A-Za-z])/g,function(_,v){return v+"\u20D7";});
 s=s.replace(/\\vec\s*\{([^{}]*)\}/g,function(_,v){return v+"\u20D7";}).replace(/\\vec\s*([A-Za-z])/g,function(_,v){return v+"\u20D7";}).replace(/\\overrightarrow\s*\{([^{}]*)\}/g,function(_,v){return v+"\u20D7";}).replace(/\\overrightarrow\s*([A-Za-z])/g,function(_,v){return v+"\u20D7";}).replace(/\\bar\s*\{([^{}]*)\}/g,function(_,v){return v+"\u0304";});
 s=s.replace(/\\begin\{(p|b|v)matrix\}([\s\S]*?)\\end\{\1matrix\}/g,function(_,t,b){var rows=String(b).split(/\\\\/).map(function(r){return r.split("&").map(function(c){return c.trim();}).join("  ");});var inner=rows.join(" ; ");return t==="v"?"|"+inner+"|":t==="b"?"["+inner+"]":"("+inner+")";});
 s=s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g,function(_,b){return "{ "+String(b).split(/\\\\/).map(function(r){return r.trim();}).join(" ; ")+" }";});
 s=s.replace(/\\dots|\\ldots/g,"…").replace(/\\cdots/g,"⋯").replace(/\\vdots/g,"⋮").replace(/\\ddots/g,"⋱");
 s=s.replace(/\\(?:Bigg|bigg|Big|big)[lrm]?(?![A-Za-z])/g,"").replace(/\\hline/g,"");
 s=s.replace(/\\(equiv|approx|propto|ast|bigcup|bigcap|iddots|lfloor|rfloor|lceil|rceil|lvert|rvert|vert|square|blacksquare|prime|ell|asymp|vee|frown|gtrless|longmapsto|liminf|limsup|varliminf|varlimsup|idotsint)(?![A-Za-z])/g,function(_,n){var m={equiv:"≡",approx:"≈",propto:"∝",ast:"∗",bigcup:"⋃",bigcap:"⋂",iddots:"⋰",lfloor:"⌊",rfloor:"⌋",lceil:"⌈",rceil:"⌉",lvert:"|",rvert:"|",vert:"|",square:"□",blacksquare:"■",prime:"′",ell:"ℓ",asymp:"≈",vee:"∨",frown:"⌢",gtrless:"≷",longmapsto:"⟼",liminf:"lim inf",limsup:"lim sup",varliminf:"lim inf",varlimsup:"lim sup",idotsint:"∫⋯∫"};return m[n]||n;});
 var bstart = 0, bguard = 0, bm, ba1, ba2;
 while (bguard++ < 200) {
   bm = /\\[dD]?binom\s*/.exec(s.slice(bstart));
   if (!bm) break;
   var bat = bstart + bm.index;
   ba1 = finalDocxReadArg(s, bat + bm[0].length);
   if (!ba1) { bstart = bat + bm[0].length; continue; }
   ba2 = finalDocxReadArg(s, ba1.end);
   if (!ba2) { bstart = bat + bm[0].length; continue; }
   s = s.slice(0, bat) + 'C(' + finalDocxLatexToText(ba1.text) + ',' + finalDocxLatexToText(ba2.text) + ')' + s.slice(ba2.end);
   bstart = bat;
 }
 s=s.replace(/\\underbrace\s*\{([^{}]*)\}/g,"$1").replace(/\\overbrace\s*\{([^{}]*)\}/g,"$1");
 s=s.replace(/\\overset\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,function(_,a,b){return b+"^("+a+")";});
 s=s.replace(/\\substack\s*\{([^{}]*)\}/g,function(_,v){return String(v).replace(/\\\\/g,", ");});
 s=s.replace(/\\(?:quad|qquad|,|;|!|:)/g," ").replace(/\\(?:bigl|bigr|Bigl|Bigr|biggl|biggr|left|right)\.?/g,"");
 s=s.replace(/\\Longleftrightarrow/g,"⇔").replace(/\\Longleftarrow/g,"⟸").replace(/\\Longrightarrow/g,"⟹").replace(/\\Leftarrow/g,"⇐").replace(/\\Rightarrow/g,"⇒").replace(/\\leftrightarrow/g,"↔").replace(/\\longrightarrow/g,"⟶").replace(/\\longleftarrow/g,"⟵").replace(/\\uparrow/g,"↑").replace(/\\downarrow/g,"↓").replace(/\\not(?![A-Za-z])/g,"¬").replace(/\\bmod(?![A-Za-z])/g," mod ").replace(/\\parallel/g,"∥").replace(/\\perp/g,"⊥").replace(/\\cong/g,"≅").replace(/\\sim/g,"∼").replace(/\\oplus/g,"⊕").replace(/\\otimes/g,"⊗").replace(/\\subseteq/g,"⊆").replace(/\\supseteq/g,"⊇").replace(/\\supset/g,"⊃");
 s=s.replace(/\\(?:mathbb|mathbf|mathrm|mathcal|mathscr|mathfrak|mathsf|mathtt|mathnormal|Bbb|text|operatorname)\s+([A-Za-z])/g,"$1"); s=s.replace(/\\begin\{[^}]+\}(?:\{[^{}]*\})?/g,"").replace(/\\end\{[^}]+\}/g,"");
 s=s.replace(/\\(?:dfrac|frac)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,function(_,a,b){var clean=function(v){return String(v).replace(/^\s*\(([^{}]*)\)\s*$/,'$1').trim();};var na=clean(a),db=clean(b);if(/^[-+]?\d+$/.test(na) && /^[-+]?\d+$/.test(db)) return na + '/' + db; if(/^[-+]?[A-Za-z0-9]+$/.test(na) && /^[-+]?[A-Za-z0-9]+$/.test(db)) return na + '/' + db; return '(' + na + ')/(' + db + ')';});
 s=s.replace(/\\sqrt\s*\{([^{}]*)\}/g,"√($1)").replace(/\\sqrt\s*([A-Za-z0-9])/g,"√$1");
 s=s.replace(/\\(?:mathbb|mathbf|mathrm|mathcal|mathscr|mathfrak|mathsf|mathtt|mathnormal|Bbb|text|operatorname)\s*\{([^{}]*)\}/g,"$1");
 s=s.replace(/\\left|\\right|\\displaystyle|\\textstyle|\\limits/g,"");
 s=s.replace(/\\(iiint|iint|oint|oiint|lambda|alpha|beta|gamma|delta|theta|xi|zeta|eta|kappa|chi|pi|sigma|omega|mu|nu|phi|varphi|psi|rho|tau|epsilon|varepsilon|Gamma|Delta|Theta|Lambda|Xi|Pi|Sigma|Phi|Psi|Omega|infty|partial|nabla|sum|prod|int|pm|mp|times|cdot|div|leqslant|geqslant|neq|nmid|mid|ne|neq|leq|le|geq|ge|to|rightarrow|Rightarrow|mapsto|iff|implies|in|notin|subseteq|subset|supseteq|supset|cup|cap|setminus|emptyset|varnothing|forall|exists|land|lor|neg|circ|deg|angle|triangle|because|therefore|langle|rangle)/g,function(_,n){var m={lambda:"λ",alpha:"α",beta:"β",gamma:"γ",delta:"δ",theta:"θ",xi:"ξ",zeta:"ζ",eta:"η",kappa:"κ",chi:"χ",pi:"π",sigma:"σ",omega:"ω",mu:"μ",nu:"ν",phi:"φ",varphi:"φ",psi:"ψ",rho:"ρ",tau:"τ",epsilon:"ε",varepsilon:"ε",Gamma:"Γ",Delta:"Δ",Theta:"Θ",Lambda:"Λ",Xi:"Ξ",Pi:"Π",Sigma:"Σ",Phi:"Φ",Psi:"Ψ",Omega:"Ω",iiint:"∭",iint:"∬",oint:"∮",oiint:"∯",nmid:"∤",mid:"∣",ne:"≠",infty:"∞",partial:"∂",nabla:"∇",sum:"Σ",prod:"Π",int:"∫",pm:"±",mp:"∓",times:"×",cdot:"·",div:"÷",le:"≤",leq:"≤",leqslant:"≤",ge:"≥",geq:"≥",geqslant:"≥",neq:"≠",to:"→",rightarrow:"→",Rightarrow:"⇒",mapsto:"↦",iff:"⇔",implies:"⇒",in:"∈",notin:"∉",subset:"⊂",subseteq:"⊆",supset:"⊃",supseteq:"⊇",cup:"∪",cap:"∩",setminus:"∖",emptyset:"∅",varnothing:"∅",forall:"∀",exists:"∃",land:"∧",lor:"∨",neg:"¬",circ:"∘",deg:"deg",angle:"∠",triangle:"△",because:"∵",therefore:"∴",langle:"⟨",rangle:"⟩"};return m[n]||n;});
 s=s.replace(/\\[,;:!]/g," ").replace(/\\/g," ");
 s=s.replace(/\^\{\*\}/g,"*").replace(/\^\*/g,"*");
 s=s.replace(/\^\{([^{}]+)\}/g,function(_,v){var o="",ok=true;for(var i=0;i<v.length;i++){var c=finalDocxSup(v.charAt(i));if(!c){ok=false;break;}o+=c;}return ok?o:("^("+v+")");});
 s=s.replace(/\^([A-Za-z0-9+\-=()])/g,function(_,v){return finalDocxSup(v)||("^"+v);});
 s=s.replace(/_\{([^{}]+)\}/g,function(_,v){var o="",ok=true;for(var i=0;i<v.length;i++){var c=finalDocxSub(v.charAt(i));if(!c){ok=false;break;}o+=c;}return ok?o:("_("+v+")");});
 s=s.replace(/_([A-Za-z0-9+\-=()])/g,function(_,v){return finalDocxSub(v)||("_"+v);});
 s=s.replace(/[{}]/g,"").replace(/\$/g,"").replace(/&/g," ");
 return s;
}
function finalDocxNormalizeText(x) {
  var s = String(x || '');
  // AI/JSON 有时把换行保存成字面量 \n；导出前统一还原，且避开 \nabla、\notin 等 LaTeX 命令。
  s = s.replace(/\\+n(?![A-Za-z])/g, '\n').replace(/\\+r(?![A-Za-z])/g, '\n').replace(/\r\n?/g, '\n');
  return s;
}
function finalDocxMathText(x){
  var raw=finalDocxNormalizeText(x);
  // Matrix/cases must survive to finalDocxPara, where they become native OMML.
  if (/\\begin\{((?:p|b|v|V)?matrix|cases)\}/.test(raw)) return raw.replace(/\*\*([^*]+)\*\*/g,'$1').replace(/__([^_]+)__/g,'$1');
  var s=raw.replace(/\\\$(?=[A-Za-z])/g,"\\");
  s=mathifyPlainText(s);s=s.replace(/\$\$([\s\S]+?)\$\$/g,function(_,v){return finalDocxLatexToText(v);});s=s.replace(/\$([^$]+)\$/g,function(_,v){return finalDocxLatexToText(v);});s=s.replace(/\*\*([^*]+)\*\*/g,"$1").replace(/__([^_]+)__/g,"$1");if(/\\|\$/.test(s)){s=finalDocxLatexToText(s).replace(/\$/g,"").replace(/\\/g,"");}s=s.replace(/\s+nmid\s+/g,' ∤ ').replace(/\s+mid\s+/g,' ∣ ');
  return s;}
function finalDocxCellText(v) {
  return finalDocxLatexToText(String(v == null ? '' : v)).replace(/[&{}]/g, ' ').replace(/\s+/g, ' ').trim();
}
function finalDocxMathRun(v) {
  return '<m:r><m:t xml:space="preserve">' + finalXmlEsc(v) + '</m:t></m:r>';
}
function finalDocxMatrixOmml(kind, body) {
  var rows = String(body || '').split(/\\\\/).map(function (row) {
    return row.replace(/^\s*\[[^\]]*\]/, '').replace(/\\hline/g, '').trim();
  }).filter(function (row, i, arr) { return row || i < arr.length - 1; });
  var grid = rows.map(function (row) {
    return row.split('&').map(finalDocxCellText);
  });
  var cols = Math.max.apply(null, [1].concat(grid.map(function (r) { return r.length; })));
  var mcs = '';
  for (var c = 0; c < cols; c++) mcs += '<m:mc><m:mcPr><m:count m:val="1"/><m:mcJc m:val="center"/></m:mcPr></m:mc>';
  var matrix = '<m:m><m:mPr><m:mcs>' + mcs + '</m:mcs></m:mPr>' + grid.map(function (row) {
    var cells = '';
    for (var j = 0; j < cols; j++) cells += '<m:e>' + (row[j] ? finalDocxMathRun(row[j]) : '<m:r><m:t></m:t></m:r>') + '</m:e>';
    return '<m:mr>' + cells + '</m:mr>';
  }).join('') + '</m:m>';
  if (kind === 'matrix') return matrix;
  var beg = kind === 'pmatrix' ? '(' : kind === 'bmatrix' ? '[' : kind === 'vmatrix' ? '|' : kind === 'Vmatrix' ? '‖' : '{';
  var end = kind === 'pmatrix' ? ')' : kind === 'bmatrix' ? ']' : kind === 'vmatrix' ? '|' : kind === 'Vmatrix' ? '‖' : '';
  return '<m:d><m:dPr><m:begChr m:val="' + finalXmlEsc(beg) + '"/><m:endChr m:val="' + finalXmlEsc(end) + '"/></m:dPr><m:e>' + matrix + '</m:e></m:d>';
}
function finalDocxLatexMathOmml(latex) {
  var s = String(latex || '');
  var re = /\\begin\{((?:p|b|v|V)?matrix|cases)\}([\s\S]*?)\\end\{\1\}/g;
  var out = '', pos = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > pos) out += finalDocxMathRun(finalDocxLatexToText(s.slice(pos, m.index)));
    out += finalDocxMatrixOmml(m[1], m[2]);
    pos = re.lastIndex;
  }
  if (pos < s.length) out += finalDocxMathRun(finalDocxLatexToText(s.slice(pos)));
  return '<m:oMath>' + out + '</m:oMath>';
}
function finalDocxRichRuns(text, rPr) {
  var s = finalDocxNormalizeText(text);
  var re = /\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$|(\\begin\{((?:p|b|v|V)?matrix|cases)\}[\s\S]*?\\end\{\4\})/g;
  var out = '', pos = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > pos) out += '<w:r><w:rPr>' + rPr + '</w:rPr>' + finalDocxRuns(finalDocxLatexToText(s.slice(pos, m.index))) + '</w:r>';
    var math = m[1] != null ? m[1] : m[2] != null ? m[2] : m[3];
    if (math && /\\begin\{/.test(math)) out += finalDocxLatexMathOmml(math);
    else out += '<w:r><w:rPr>' + rPr + '</w:rPr>' + finalDocxRuns(finalDocxLatexToText(math || '')) + '</w:r>';
    pos = re.lastIndex;
  }
  if (pos < s.length) out += '<w:r><w:rPr>' + rPr + '</w:rPr>' + finalDocxRuns(finalDocxLatexToText(s.slice(pos))) + '</w:r>';
  return out;
}
function finalDocxPara(text, opts) {
  opts = opts || {};
  var rPr = (opts.bold ? '<w:b/>' : '') + (opts.size ? '<w:sz w:val="' + opts.size + '"/><w:szCs w:val="' + opts.size + '"/>' : '');
  var pPr = '<w:spacing' + (opts.before != null ? ' w:before="' + opts.before + '"' : '') + ' w:after="' + (opts.after == null ? 100 : opts.after) + '" w:line="' + (opts.line || 320) + '" w:lineRule="auto"/>' + (opts.indent ? '<w:ind w:left="' + opts.indent + '"' + (opts.hanging ? ' w:hanging="' + opts.hanging + '"' : '') + '/>' : '') + (opts.align ? '<w:jc w:val="' + opts.align + '"/>' : '');
  return '<w:p><w:pPr>' + pPr + '</w:pPr>' + finalDocxRichRuns(text, rPr) + '</w:p>';
}
function finalPaperDocxDocumentXml(p) {
  var body = finalDocxPara(p.title, { bold: true, size: 32, align: 'center', after: 120 }) +
    finalDocxPara('考试时长：' + p.duration + ' 分钟　总分：100 分　题量：' + p.items.length + ' 题', { align: 'center', size: 20, after: 240 });
  p.items.forEach(function (it, i) {
    body += finalDocxPara((i + 1) + '．（' + it.score + ' 分）' + (it.title || ''), { bold: true, size: 23, after: 60 });
    body += finalDocxPara(it.question || '', { size: 21, after: 80 });
    var opts = Array.isArray(it.options) ? it.options : [];
    opts.forEach(function (opt, j) {
      var key = opt && opt.key ? String(opt.key) : String.fromCharCode(65 + j);
      var text = opt && opt.text != null ? opt.text : opt;
      body += finalDocxPara(key + '．' + String(text == null ? '' : text), { size: 21, after: 35, indent: 240, hanging: 240 });
    });
    body += finalDocxPara('答题区', { size: 18, after: 40 });
    body += finalDocxPara(' ', { size: 21, after: 200 });
  });
  body += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  body += finalDocxPara('参考答案与解析', { bold: true, size: 28, align: 'center', after: 180 });
  p.items.forEach(function (it, i) {
    var answer = String(it.answer || '').trim();
    var answerLine;
    if (it.correct) {
      var letter = String(it.correct);
      var already = new RegExp('^\\s*' + letter + '\\s*[．.、]').test(answer);
      answerLine = '答案：' + (already ? answer : letter + (answer ? '．' + answer : ''));
    } else {
      answerLine = answer || '暂无答案';
    }
    body += finalDocxPara((i + 1) + '．' + answerLine, { size: 21, after: 70 });
    if (String(it.standardSolution || '').trim()) {
      body += finalDocxPara('标准解答：', { bold: true, size: 20, after: 30 });
      var solText = String(it.standardSolution).trim().replace(/^((?:解|证明|答)[：:])\s*\n+/, '$1\n');
      body += finalDocxPara(solText, { size: 20, after: 70 });
    }
    if (String(it.detailedAnalysis || '').trim()) {
      body += finalDocxPara('详细解析：', { bold: true, size: 20, after: 30 });
      body += finalDocxPara(String(it.detailedAnalysis).trim(), { size: 20, after: 70 });
    }
    var points = Array.isArray(it.points) ? it.points.filter(function (x) { return String(x || '').trim(); }) : [];
    if (points.length) body += finalDocxPara('解题要点：' + points.join('；'), { size: 20, after: 50 });
    var pitfalls = Array.isArray(it.pitfalls) ? it.pitfalls.filter(function (x) { return String(x || '').trim(); }) : [];
    if (pitfalls.length) body += finalDocxPara('易错点：' + pitfalls.join('；'), { size: 20, after: 50 });
  });
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><w:body>' + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>';
}

function finalPaperDocxBlob(p) {
  var documentXml = finalPaperDocxDocumentXml(p);
  var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="SimSun" w:eastAsia="SimSun" w:hAnsi="SimSun"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>';
  var contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
  var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
  var docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  var blob = finalZip([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rootRels },
    { name: 'word/document.xml', data: documentXml },
    { name: 'word/styles.xml', data: stylesXml },
    { name: 'word/_rels/document.xml.rels', data: docRels }
  ]);
  return new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

function finalCrc32(bytes) {
  var table = finalCrc32.table;
  if (!table) {
    table = finalCrc32.table = [];
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[n] = c >>> 0;
    }
  }
  var crc = 0xFFFFFFFF;
  for (var i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function finalZip(files) {
  var enc = new TextEncoder();
  var local = [];
  var central = [];
  var offset = 0;
  files.forEach(function (f) {
    var name = enc.encode(f.name);
    var data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
    var crc = finalCrc32(data);
    var lh = new Uint8Array(30 + name.length);
    var dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0x0800, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, data.length, true);
    dv.setUint32(22, data.length, true);
    dv.setUint16(26, name.length, true);
    lh.set(name, 30);
    local.push(lh, data);
    var ch = new Uint8Array(46 + name.length);
    var cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    ch.set(name, 46);
    central.push(ch);
    offset += lh.length + data.length;
  });
  var centralSize = central.reduce(function (s, x) { return s + x.length; }, 0);
  var eocd = new Uint8Array(22);
  var ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  var parts = local.concat(central, [eocd]);
  var total = parts.reduce(function (s, x) { return s + x.length; }, 0);
  var out = new Uint8Array(total);
  var pos = 0;
  parts.forEach(function (x) { out.set(x, pos); pos += x.length; });
  return out;
}

function finalDownload(blob, name) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function finalSafeName(s) { return String(s || '期末模拟卷').replace(/[\\/:*?"<>|]/g, '').slice(0, 60); }
async function finalExportDocx(paper) {
  var p = paper || finalActivePaper();
  if (!p) { toast('先生成一份模拟卷'); return; }
  if (typeof finalPaperPrepareFigureImages === 'function') {
    toast('正在把图形写入 DOCX…');
    try { await finalPaperPrepareFigureImages(p); } catch (e) { /* 图形失败不阻断文字导出 */ }
  }
  finalDownload(finalPaperDocxBlob(p), finalSafeName(p.title) + '.docx');
  toast('DOCX 已导出');
}
/* ---------- inputs ---------- */
var finalSaveTimer = null;
function finalSaveSoon() {
  if (finalSaveTimer) clearTimeout(finalSaveTimer);
  finalSaveTimer = setTimeout(function () { finalSaveTimer = null; markDirty(); }, 300);
}
function finalUpdatePaperField(el) {
  var p = finalActivePaper();
  if (!p) return;
  var f = el.getAttribute('data-paper-field');
  if (f === 'title') p.title = el.value;
  if (f === 'duration') p.duration = Math.max(15, Math.min(300, Number(el.value) || 120));
  if (f === 'brief') p.brief = String(el.value || '');
  p.updatedAt = nowIso();
  finalSaveSoon();
}
function finalUpdatePaperItem(el) {
  var p = finalActivePaper();
  if (!p) return;
  var parts = String(el.getAttribute('data-paper-item') || '').split(':');
  var i = Number(parts[0]);
  var field = parts[1];
  var it = p.items[i];
  if (!it) return;
  if (field === 'score') it.score = Math.max(0, Math.round((Number(el.value) || 0) * 2) / 2);
  else if (field === 'question') { it.question = el.value; it.__exportOptions = null; it.__exportQuestion = null; }
  else if (field === 'answer') it.answer = el.value;
  else if (field === 'standardSolution') it.standardSolution = el.value;
  else if (field === 'detailedAnalysis') it.detailedAnalysis = el.value;
  else if (field === 'points') it.points = String(el.value || '').split(/[\n；;]/).map(function (x) { return x.trim(); }).filter(Boolean);
  else if (field === 'pitfalls') it.pitfalls = String(el.value || '').split(/[\n；;]/).map(function (x) { return x.trim(); }).filter(Boolean);
  if (it.__exportOptions) { it.__exportOptions = null; it.__exportQuestion = null; }
  p.updatedAt = nowIso();
  var meta = document.querySelector('.final-editor-meta');
  if (meta) meta.textContent = finalPaperScoreText(p);
  var scoreTotal = document.querySelector('[data-paper-score-total]');
  if (scoreTotal) scoreTotal.textContent = Math.round((p.items || []).reduce(function (sum, item) { return sum + (Number(item.score) || 0); }, 0) * 10) / 10;
  var preview = qs('[data-paper-preview="' + i + ':' + field + '"]');
  if (preview && (field === 'question' || field === 'answer')) preview.innerHTML = renderMarkdown(el.value || '');
  if (field === 'points' || field === 'pitfalls') {
    var pv = qs('[data-paper-preview="' + i + ':' + field + '"]');
    if (pv) pv.innerHTML = renderMarkdown(String(el.value || '').split(/[\n；;]/).map(function (x) { return '- ' + x.trim(); }).filter(function (x) { return x !== '- '; }).join('\n'));
  }
  finalSaveSoon();
}

document.addEventListener('toggle', function (e) {
  var detail = e.target;
  if (!detail.matches || !detail.matches('details')) return;
  var key = detail.getAttribute('data-final-disclosure');
  if (key) ui[key] = detail.open;
  if (detail.open && detail.matches('.final-plan-module, .fd-more, .final-queue-list')) {
    finalPlanFillLazy(detail.querySelector('[data-final-lazy]'));
  }
}, true);

document.addEventListener('input', function (e) {
  var t = e.target;
  if (!t || !t.getAttribute) return;
  if (t.getAttribute('data-paper-field')) finalUpdatePaperField(t);
  else if (t.getAttribute('data-paper-item')) finalUpdatePaperItem(t);
});
document.addEventListener('change', function (e) {
  var t = e.target;
  if (!t || !t.getAttribute) return;
  if (t.hasAttribute('data-final-review-date')) { finalReviewSelectDate(t.value); return; }
  if (t.id === 'finalPaperSelectAll') { finalPaperToggleAll(!!t.checked); return; }
  if (t.getAttribute('data-paper-select')) { finalPaperToggleSelect(t.getAttribute('data-paper-select'), !!t.checked); return; }
  if (t.getAttribute('data-final-task')) {
    finalToggleTask(t.getAttribute('data-final-task'), !!t.checked);
    var day = t.closest ? t.closest('.final-day') : null;
    if (day) day.classList.toggle('is-done', !!t.checked);
  } else if (t.getAttribute('data-final-field') === 'date') {
    var fe = finalData();
    if (fe.date !== t.value) fe.planStart = t.value ? finalDateKey(new Date()) : '';
    fe.date = t.value;
    markDirty();
    render();
  } else if (t.getAttribute('data-final-field') === 'duration') {
    var fd = finalData();
    fd.duration = Number(t.value) || 120;
    markDirty();
    render();
  }
});

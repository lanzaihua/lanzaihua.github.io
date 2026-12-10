/* =========================================================
   90-init — events, routing, boot
   ========================================================= */
var suppressHash = false;

function rememberedHash(hash) {
  var h = String(hash || '').replace(/\?.*$/, '');
  if (!h || h === '#') return '#/';
  if (h === '#/final' || h === '#/final/review') h = '#/final/' + ((ui && (ui.finalSection === 'paper' || ui.finalSection === 'exam')) ? ui.finalSection : 'plan');
  if (!/^#\/(?:$|shares$|final\/(?:plan|paper|exam|review)$|notes(?:\/kb)?$|[a-z]+(?:\/(?:overview|stats|entries|bank|templates|guide))?$)/.test(h)) return '';
  return h;
}

function rememberRoute(hash) {
  if (!state || !state.prefs) return;
  if (NOTEBOOK_SITE) reflectSitePath(hash || location.hash);
  var h = rememberedHash(hash || location.hash);
  if (!h || state.prefs.lastRoute === h) return;
  state.prefs.lastRoute = h;
  if (NOTEBOOK_SITE) persistLocal(true);
  else if (typeof markDirty === 'function') markDirty();
}

function reflectSitePath(hash) {
  var route = rememberedHash(hash);
  var path = route && route !== '#/' && route !== '#/home' && route !== '#/welcome' ? '/notebook' + route.slice(1) : '/';
  if (path !== location.pathname) {
    try { history.replaceState(null, '', path + hash); } catch (e) { /* hash routing remains available */ }
  }
}

function restoreSitePath() {
  if (!NOTEBOOK_SITE || location.hash) return;
  var hash = NOTEBOOK_SITE.hash || (location.pathname.indexOf('/notebook/') === 0 ? '#' + location.pathname.slice('/notebook'.length) + location.search : '#/');
  if (hash !== '#/') history.replaceState(null, '', location.pathname + location.search + hash);
}

function restoreLastRoute() {
  var raw = String(location.hash || '');
  // 只有真正没有路由时才恢复上次界面；#/home 与 #/welcome 是用户显式选择回到首页，必须尊重。
  if (raw && raw !== '#' && raw !== '#/') return;
  var last = rememberedHash(state && state.prefs && state.prefs.lastRoute);
  if (!last || last === '#/') return;
  try { history.replaceState(null, '', location.pathname + location.search + last); }
  catch (e) { location.hash = last; }
}

function syncModalScrollLock() {
  var open = !!document.querySelector('dialog[open]');
  document.documentElement.classList.toggle('has-modal', open);
  document.body.classList.toggle('has-modal', open);
}

function setHash(h) {
  suppressHash = true;
  location.hash = h;
  if (NOTEBOOK_SITE) reflectSitePath(h);
  setTimeout(function () { suppressHash = false; }, 0);
}

function linkedEntryId(hash, warn) {
  var match = String(hash || '').match(/[?&]e=([^&]+)/);
  if (!match) return '';
  try { return decodeURIComponent(match[1]); }
  catch (e) {
    if (warn) toast('链接中的条目编号无效，已打开当前页面');
    return '';
  }
}

function scrollToLinkedEntry() {
  var id = linkedEntryId(location.hash);
  var entry = id && document.getElementById('entry-' + id);
  if (entry) entry.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function parseHash() {
  var rawHash = String(location.hash || '');
  var canonicalHash = rawHash.replace(/^#\/xifang(?=\/|$|\?)/, '#/xijing');
  if (canonicalHash !== rawHash) {
    try { history.replaceState(null, '', location.pathname + location.search + canonicalHash); } catch (e) { /* keep parsing */ }
  }
  var h = canonicalHash.replace(/^#\/?/, '');
  var entryId = linkedEntryId(canonicalHash, true);
  if (entryId) ui.open[entryId] = true;
  var clean = h.split('?')[0].split('&')[0];
  var parts = clean.split('/').filter(Boolean);
  if (parts[0] !== 'share' && parts[0] !== 's') { if (document.body && document.body.classList) document.body.classList.remove('share-mode'); document.title = '四科错题本'; }
  if (parts[0] === 's') {
    state.activeView = 'share';
    ui.noteKb = false;
    ui.noteLibrary = true;
    if (typeof shortlinkLoad === 'function') shortlinkLoad(parts[1] || '');
    else shareLoad('', '');
    return;
  }
  if (parts[0] === 'shares') {
    state.activeView = 'shares';
    ui.noteKb = false;
    if (!window.__SITES_SERVER_RENDER__ && typeof shortlinkManagerLoad === 'function') shortlinkManagerLoad();
    return;
  }
  if (parts[0] === 'share') {
    state.activeView = 'share';
    ui.noteKb = false;
    ui.noteLibrary = true;
    shareLoad(parts[1] || '', parts.slice(2).join('/'));
    return;
  }
  if (!parts.length) {
    state.activeView = 'overview';
    ui.noteKb = false;
    ui.noteLibrary = true;
    return;
  }
  if (parts[0] === 'home' || parts[0] === 'welcome') return;
  if (parts[0] === 'final') {
    state.activeView = 'final';
    ui.noteKb = false;
    var fsec = parts[1];
    if (fsec === 'review') {
      ui.finalSection = 'plan';
      try { suppressHash = true; history.replaceState(null, '', location.pathname + location.search + '#/final/plan'); suppressHash = false; } catch (e) { suppressHash = false; }
    } else if (fsec === 'paper' || fsec === 'exam' || fsec === 'plan') ui.finalSection = fsec;
    else {
      var savedSec = state.prefs && state.prefs.finalSection;
      ui.finalSection = savedSec === 'paper' || savedSec === 'exam' ? savedSec : 'plan';
    }
    if (state.prefs) state.prefs.finalSection = ui.finalSection;
    return;
  }
  if (parts[0] === 'notes') { state.activeView = 'notes'; ui.noteBatch = false; ui.noteKb = parts[1] === 'kb'; ui.noteLibrary = !ui.noteKb; return; }
  ui.noteKb = false;
  if (parts[0] && (SUBJ_BY_ID[parts[0]] || parts[0] === 'xijing')) {
    state.activeSubject = subjectFromRoute(parts[0]);
    if (!parts[1]) state.activeView = 'overview';
  }
  if (parts[1] === 'notes') { state.activeView = 'notes'; ui.noteBatch = false; ui.noteKb = false; ui.noteLibrary = true; return; }
  if (parts[1] && VIEWS.some(function (v) { return v.id === parts[1]; })) state.activeView = parts[1];

  var topKnown = !parts[0] || parts[0] === 'final' || parts[0] === 'notes' || !!SUBJ_BY_ID[parts[0]];
  if (!topKnown) {
    state.activeView = 'overview';
    try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) { /* keep current url */ }
    toast('链接指向的页面不存在，已回到首页');
    return;
  }
  if (parts[0] && parts[1] && !VIEWS.some(function (v) { return v.id === parts[1]; })) {
    state.activeView = 'overview';
    var subjectMeta = SUBJ_BY_ID[state.activeSubject] || SUBJECTS[0];
    var targetHash = '#/' + subjectRouteId(state.activeSubject) + '/overview';
    try { history.replaceState(null, '', location.pathname + location.search + targetHash); } catch (e) { /* keep current url */ }
    toast('链接指向的页面不存在，已回到' + (subjectMeta.short || subjectMeta.name) + '总览');
  }
}

function updateHash() {
  var h;
  if (state.activeView === 'final') h = '#/final/' + finalSectionValue();
  else if (state.activeView === 'notes') h = ui.noteKb ? '#/notes/kb' : '#/notes';
  else h = '#/' + subjectRouteId(state.activeSubject) + '/' + state.activeView;
  rememberRoute(h);
  setHash(h);
}

async function copyPlain(text, done) {
  var copied = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      copied = true;
    }
  } catch (e) { /* some browsers deny access to the clipboard API */ }
  if (!copied) copied = fallbackCopy(text);
  if (!copied) {
    toast('复制失败，请检查浏览器剪贴板权限后重试');
    return false;
  }
  if (done) await done();
  else toast('已复制');
  return true;
}

function copyLink(entryId) {
  if (typeof shortlinkOpenShare === 'function') { shortlinkOpenShare('entry', entryId, null); return; }
  if (typeof shareEntryLink === 'function') { shareEntryLink(entryId); return; }
  toast('分享模块未加载，请刷新页面后重试');
}
function fallbackCopy(text) {
  var active = document.activeElement;
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.readOnly = true;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  var dialog = active && typeof active.closest === 'function' && active.closest('dialog[open]');
  (dialog || document.querySelector('dialog[open]') || document.body).appendChild(ta);
  try {
    ta.focus({ preventScroll: true });
    ta.select();
    return document.execCommand('copy') === true;
  } catch (e) {
    return false;
  } finally {
    ta.remove();
    if (active && typeof active.focus === 'function') active.focus({ preventScroll: true });
  }
}

function handleAction(act, el) {
  switch (act) {
    case 'nav-subject': navSubject(el.getAttribute('data-subject')); break;
    case 'nav-view': navView(el.getAttribute('data-view')); break;
    case 'final-add-entry': finalAddEntry(el.getAttribute('data-id')); el.textContent = '已在期末'; el.classList.add('is-added'); break;
    case 'final-add-bank': finalAddBank(el.getAttribute('data-bank-id')); el.textContent = '已在期末'; el.classList.add('is-added'); break;
    case 'final-remove-item': finalRemoveItem(el.getAttribute('data-key')); break;
    case 'final-task-toggle': finalToggleTask(el.getAttribute('data-date'), !!el.checked); break;
    case 'final-generate-paper': finalGeneratePaper(); break;
    case 'final-select-paper': finalSelectPaper(el.getAttribute('data-id')); break;
    case 'final-delete-paper': finalDeletePaper(); break;
    case 'final-delete-selected-papers': finalDeleteSelectedPapers(); break;
    case 'final-remove-paper-item': finalRemovePaperItem(Number(el.getAttribute('data-index'))); break;
    case 'final-move-paper-item': finalMovePaperItem(Number(el.getAttribute('data-index')), Number(el.getAttribute('data-dir'))); break;
    case 'final-add-paper-item': finalAddPaperItem(); break;
    case 'final-import-bank': finalPaperImportOpen('bank'); break;
    case 'final-import-entry': finalPaperImportOpen('entry'); break;
    case 'final-import-close': finalPaperImportClose(); break;
    case 'final-import-add': finalPaperImportAdd(el.getAttribute('data-kind'), el.getAttribute('data-id')); break;
    case 'final-save-paper': finalSavePaper(); break;
    case 'final-export-docx': finalExportDocx(); break;
    case 'final-export-pdf': finalPrintPaper(); break;
    case 'note-paper': {
      var np = noteCurrent(state.activeSubject);
      if (np) { ui.noteMode = 'draw'; np.paper = el.getAttribute('data-paper') || 'ruled'; np.updatedAt = nowIso(); markDirty(); noteRenderKeepToolbar(); }
      break;
    }
    case 'entry-note-paper': entryNotePaperChange(el.getAttribute('data-id'), el.getAttribute('data-paper')); break;
    case 'entry-note-color': entryNoteColorChange(el.getAttribute('data-color')); break;
    case 'entry-note-pen-size': entryNotePenSize(el.getAttribute('data-size')); break;
    case 'entry-note-tool': entryNoteToolChange(el.getAttribute('data-tool')); break;
    case 'entry-note-resize': entryNoteResize(el.getAttribute('data-id'), Number(el.getAttribute('data-delta')) || 0); break;
    case 'entry-note-undo': entryNoteUndo(el.getAttribute('data-id')); break;
    case 'entry-note-clear': entryNoteClear(el.getAttribute('data-id')); break;
    case 'save-entry-note': saveEntryNote(el.getAttribute('data-id')); break;
    case 'entry-note-sync': syncEntryNote(); break;
    case 'entry-note-no-sync': entryNoteNoSync(); break;
    case 'note-open-synced': openEntrySyncedPage(el.getAttribute('data-id')); break;
    case 'note-open-entry': openSyncedEntry(el.getAttribute('data-id')); break;
    case 'note-mode': {
      ui.noteMode = el.getAttribute('data-mode') === 'browse' ? 'browse' : 'draw';
      noteRenderKeepToolbar();
      break;
    }
    case 'note-tool': {
      var nextTool = el.getAttribute('data-tool') || 'pen';
      if (nextTool === 'eraser') noteRememberInkTool(ui.noteTool);
      else noteRememberInkTool(nextTool);
      ui.noteMode = 'draw';
      ui.noteTool = nextTool;
      noteRenderKeepToolbar();
      break;
    }
    case 'note-lasso-delete': noteLassoDelete(); break;
    case 'note-lasso-duplicate': noteLassoDuplicate(); break;
    case 'note-save': if (noteSaveNow()) toast('笔记已保存'); break;
    case 'jump-tpl-chapter': {
      var chapterEl = qs('#tpl-chapter-' + el.getAttribute('data-index'));
      if (chapterEl) chapterEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    }
    case 'guide-jump': {
      var guideTarget = qs('#' + el.getAttribute('data-target'));
      if (!guideTarget) break;
      guideTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var guideHeading = guideTarget.querySelector('.panel-title');
      if (guideHeading) {
        guideHeading.setAttribute('tabindex', '-1');
        guideHeading.focus({ preventScroll: true });
      }
      break;
    }
    case 'note-goto-subject':
      noteSaveNow();
      state.activeSubject = el.getAttribute('data-subject');
      state.activeView = 'overview';
      location.hash = '#/' + subjectRouteId(state.activeSubject);
      break;
    case 'note-pen-style': ui.noteMode = 'draw'; ui.noteTool = 'pen'; noteRememberInkTool('pen'); ui.notePenStyle = el.getAttribute('data-style') || 'ballpoint'; noteRenderKeepToolbar(); break;
    case 'note-color':
      ui.noteMode = 'draw';
      if (ui.noteTool === 'eraser') ui.noteTool = noteLastInkTool();
      ui.noteColor = el.getAttribute('data-color') || '#111111';
      noteRenderKeepToolbar();
      break;
    case 'note-prev': noteChangePage(state.activeSubject, noteIndex(state.activeSubject) - 1); break;
    case 'note-next': noteChangePage(state.activeSubject, noteIndex(state.activeSubject) + 1); break;
    case 'note-page': { var pageIndex = Number(el.getAttribute('data-index')); if (ui.notePageBatch) notePageBatchToggle(pageIndex); else if (ui.noteSwapMode) noteSwapSelect(pageIndex); else noteChangePage(state.activeSubject, pageIndex); break; }
    case 'note-page-batch-start': notePageBatchStart(); break;
    case 'note-page-batch-cancel': notePageBatchCancel(); break;
    case 'note-page-batch-all': notePageBatchAll(); break;
    case 'note-page-batch-delete': notePageBatchDelete(); break;
    case 'note-swap-start': noteSwapStart(); break;
    case 'note-new-page': noteAddBlank(state.activeSubject); break;
    case 'open-notes-library': {
      state.activeView = 'notes';
      ui.noteKb = false;
      ui.noteLibrary = true;
      ui.noteBatch = false;
      if (typeof noteSwapReset === 'function') noteSwapReset();
      updateHash();
      render();
      updateHomeVisibility();
      break;
    }
    case 'note-library': noteOpenLibrary(); break;
    case 'note-library-close': ui.noteLibrary = false; render(); break;
    case 'note-filter': { ui.noteFilter = el.getAttribute('data-filter') || 'all'; ui.noteBatch = false; ui.noteBatchSelected = {}; render(); break; }
    case 'note-switch-books': ui.noteFilter = 'books'; render(); break;
    case 'note-switch-kb': ui.noteFilter = 'kb'; render(); break;
    case 'note-open': noteOpenBook(Number(el.getAttribute('data-book'))); break;
    case 'note-delete-book': noteDeleteBook(Number(el.getAttribute('data-book'))); break;
    case 'note-batch': noteStartBatch(); break;
    case 'note-batch-toggle': noteBatchToggle(Number(el.getAttribute('data-book'))); break;
    case 'note-batch-all': noteBatchAll(); break;
    case 'note-batch-cancel': noteCancelBatch(); break;
    case 'note-batch-delete': noteBatchDelete(); break;
    case 'note-delete-page': noteDeletePage(state.activeSubject); break;
    case 'note-delete-page-side': noteDeletePage(state.activeSubject, Number(el.getAttribute('data-index'))); break;
    case 'note-duplicate-page': noteDuplicatePage(Number(el.getAttribute('data-index'))); break;
    case 'note-move-page': noteMovePage(Number(el.getAttribute('data-from')), Number(el.getAttribute('data-to'))); break;
    case 'note-undo': noteUndoPage(); break;
    case 'note-redo': noteRedoPage(); break;
    case 'note-insert-text': noteOpenTextDialog(''); break;
    case 'note-text-confirm': noteConfirmText(); break;
    case 'note-insert-image': { var ni = qs('#noteInsertImageFile'); if (ni) ni.click(); break; }
    case 'note-insert-figure': if (typeof noteInsertFigure === 'function') noteInsertFigure(state.activeSubject); break;
    case 'note-scan-a4': { var ns = qs('#noteScanA4File'); if (ns) ns.click(); break; }
    case 'note-scan-close': noteScanClose(); break;
    case 'open-knowledge': { ui.noteKb = true; ui.noteLibrary = false; ui.kbGraph = false; if (state.activeView !== 'notes') { state.activeView = 'notes'; } setHash('#/notes/kb'); render(); break; }
    case 'kb-back': kbBack(); break;
    case 'kb-new': kbNew(); break;
    case 'kb-note': kbOpen(el.getAttribute('data-id')); break;
    case 'kb-delete': kbDelete(el.getAttribute('data-id')); break;
    case 'kb-mode': if (ui.kbGraph) { ui.kbGraph = false; } else { ui.kbPreview = !ui.kbPreview; } render(); break;
    case 'kb-insert-figure': if (typeof kbInsertFigure === 'function') kbInsertFigure(); break;
    case 'kb-remove-figure': if (typeof kbRemoveFigure === 'function') kbRemoveFigure(el.getAttribute('data-id')); break;
    case 'kb-graph': ui.kbGraph = !ui.kbGraph; render(); break;
    case 'kb-tag': { var kbt = el.getAttribute('data-tag'); ui.kbTag = ui.kbTag === kbt ? '' : kbt; render(); break; }
    case 'kb-link': kbOpenLink(el.getAttribute('data-title')); break;
    case 'note-scan-more': { var sm = qs('#noteScanMoreFile'); if (sm) sm.click(); break; }
    case 'note-scan-filter': noteScanSetFilter(el.getAttribute('data-filter')); break;
    case 'note-scan-pick': noteScanPick(Number(el.getAttribute('data-index'))); break;
    case 'note-scan-remove': noteScanRemove(Number(el.getAttribute('data-index'))); break;
    case 'note-scan-rotate': noteScanRotate(Number(el.getAttribute('data-dir'))); break;
    case 'note-scan-auto': noteScanAutoCrop(); break;
    case 'note-scan-ocr': noteScanOcrCurrent(); break;
    case 'note-scan-ocr-copy': noteScanOcrCopy(); break;
    case 'note-scan-ocr-download': noteScanOcrDownload(); break;
    case 'note-scan-save': noteScanSave(); break;
    case 'note-rename': noteOpenRenameDialog(); break;
    case 'note-rename-book': noteOpenRenameDialog(Number(el.getAttribute('data-book'))); break;
    case 'note-cover': noteOpenCoverDialog(); break;
    case 'note-cover-book': noteOpenCoverDialog(Number(el.getAttribute('data-book'))); break;
    case 'note-cover-import': { var cf = qs('#noteCoverFile'); if (cf) cf.click(); break; }
    case 'note-cover-remove': noteRemoveCoverImage(); break;
    case 'note-cover-crop-fit': noteCoverCropSetFit(el.getAttribute('data-fit')); break;
    case 'note-cover-crop-apply': noteCoverCropApply(); break;
    case 'note-cover-crop-cancel': { var ccd = qs('#noteCoverCropDialog'); if (ccd && ccd.open) ccd.close(); break; }
    case 'note-cover-pick': notePickCover(el.getAttribute('data-cover')); break;
    case 'note-cover-confirm': noteConfirmCover(); break;
    case 'note-rename-confirm': noteConfirmRename(); break;
    case 'note-open-export': noteOpenExportDialog(); break;
    case 'note-export-start': noteExportStart(); break;
    case 'note-export-pages-all': noteExportSelectPages(true); break;
    case 'note-export-pages-none': noteExportSelectPages(false); break;
    case 'note-item-edit': noteEditItem(); break;
    case 'note-item-delete': noteConfirmDeleteItem(); break;
    case 'note-delete-item': noteDeleteSelected(); break;
    case 'note-clear': noteClearPage(); break;
    case 'note-import': { var f = qs('#noteFile'); if (f) f.click(); break; }
    case 'toggle-entry': toggleEntry(el.getAttribute('data-id')); break;
    case 'entry-same-point-start': entrySamePointStart(el.getAttribute('data-id')); break;
    case 'entry-same-point-rate': entrySamePointRate(el.getAttribute('data-id'), el.getAttribute('data-bank-id'), el.getAttribute('data-value'), el); break;
    case 'set-mastery': setMastery(el.getAttribute('data-id'), el.getAttribute('data-value')); break;
    case 'entry-error-tag': toggleEntryErrorType(el.getAttribute('data-id'), el.getAttribute('data-error-type')); break;
    case 'toggle-review': toggleReview(el.getAttribute('data-id'), el.getAttribute('data-day')); break;
    case 'filter-status': filterFor(state.activeSubject).status = el.getAttribute('data-value'); render(); break;
    case 'stats-entry-filter': {
      var drillSubject = el.getAttribute('data-subject');
      var drillFacet = el.getAttribute('data-facet');
      var drillValue = el.getAttribute('data-value');
      if (!SUBJ_BY_ID[drillSubject] || !drillValue || (drillFacet !== 'chapter' && drillFacet !== 'error')) break;
      resetEntryFilters(drillSubject)[drillFacet] = drillValue;
      var drillSearch = qs('#searchInput');
      if (drillSearch) drillSearch.value = '';
      state.activeSubject = drillSubject;
      state.activeView = 'entries';
      updateHash();
      render();
      focusRouteHeading();
      break;
    }
    case 'filter-chapter': {
      var f = filterFor(state.activeSubject);
      f.chapter = el.getAttribute('data-chapter');
      state.activeView = 'entries';
      updateHash();
      render();
      break;
    }
    case 'add-entry': openEditor(state.activeSubject, null); break;
    case 'ai-open': openAiDialog(el.getAttribute('data-subject') || state.activeSubject); break;
    case 'ai-submit': aiSubmit(); break;
    case 'ai-defer': aiDeferAdd(); break;
    case 'open-ai-defer': openAiDeferDialog(); break;
    case 'ai-defer-open': aiDeferOpen(el.getAttribute('data-id')); break;
    case 'ai-defer-remove': aiDeferRemove(el.getAttribute('data-id')); break;
    case 'open-ai-from-defer-empty': { var ad = qs('#aiDeferDialog'); if (ad) ad.close(); openAiDialog(state.activeSubject); break; }
    case 'ai-abort': if (aiState.abort) aiState.abort.abort(); break;
    case 'ai-retry': aiRetry(); break;
    case 'ai-remove-wrong-image': aiRemoveWrongImage(Number(el.getAttribute('data-index'))); break;
    case 'ai-remove-image': {
      var aiIdx = Number(el.getAttribute('data-index'));
      if (aiIdx >= 0 && aiIdx < aiState.images.length) {
        aiState.images.splice(aiIdx, 1);
        renderAiForm();
      }
      break;
    }
    case 'ai-save': aiSaveDirect(); break;
    case 'ai-open-saved': aiOpenSaved(); break;
    case 'ai-save-edit': aiSaveEdit(); break;
    case 'edit-entry': openEditor(state.activeSubject, el.getAttribute('data-id')); break;
    case 'delete-entry': deleteEntry(state.activeSubject, el.getAttribute('data-id')); break;
    case 'jump-entry': jumpToEntry(el.getAttribute('data-id')); break;
    case 'goto-template': gotoTemplate(el.getAttribute('data-template')); break;
    case 'bank-origin':
      bankFilterFor(state.activeSubject).origin = el.getAttribute('data-value') || 'all';
      ui.bankShowLimit = 120;
      render();
      break;
    case 'toggle-bank-filters': {
      var openNow = document.body.classList.toggle('bank-filters-open');
      el.setAttribute('aria-expanded', openNow ? 'true' : 'false');
      break;
    }
    case 'clear-bank-filters': {
      var bf = bankFilterFor(state.activeSubject);
      bf.chapter = 'all';
      bf.section = 'all';
      bf.category = 'all';
      bf.type = 'all';
      bf.template = 'all';
      bf.diff = 'all';
      bf.origin = 'all';
      ui.bankShowLimit = 120;
      render();
      break;
    }
    case 'clear-template-filters': {
      var tf0 = templateFilterFor(state.activeSubject);
      tf0.chapter = 'all';
      tf0.section = 'all';
      render();
      break;
    }
      break;
    case 'clear-entry-filters': {
      var ef = resetEntryFilters(state.activeSubject);
      ef.sort = 'date-desc';
      state.prefs.entrySorts = state.prefs.entrySorts || {};
      state.prefs.entrySorts[state.activeSubject] = 'date-desc';
      persistLocal();
      render();
      break;
    }
    case 'goto-bank': gotoBank(el.getAttribute('data-template')); break;
    case 'open-bank-item': openBankItem(el.getAttribute('data-bank-id')); break;
    case 'toggle-bank-answer': {
      var id = el.getAttribute('data-bank-id');
      ui.bankOpen[id] = !ui.bankOpen[id];
      render();
      var bankEl = document.getElementById('bank-' + id);
      if (bankEl) bankEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (typeof decorateMathScrollers === 'function') setTimeout(function () { decorateMathScrollers(bankEl); }, 30);
      break;
    }
    case 'bank-show-more': ui.bankShowLimit = Math.max(120, Number(ui.bankShowLimit) || 120) + 120; render(); break;
    case 'add-from-bank': addFromBank(el.getAttribute('data-bank-id')); break;
    case 'add-from-entry': addFromEntry(el.getAttribute('data-id')); break;
    case 'open-changelog': openChangelog(); break;
    case 'open-attachment': {
      var attImg = el.querySelector('img');
      if (attImg) openAttachmentLightbox(attImg.src, attImg.alt || '手写作答');
      break;
    }
    case 'close-attachment': {
      var attDlg = qs('#entryImageLightbox');
      if (attDlg) attDlg.close();
      break;
    }
    case 'merge-conflict-renumber': resolveMergeConflict('renumber'); break;
    case 'merge-conflict-skip': resolveMergeConflict('skip'); break;
    case 'confirm-import': {
      var modeEl = qs('input[name="importMode"]:checked');
      applyImportMode(modeEl ? modeEl.value : 'merge');
      break;
    }
    case 'copy-link': copyLink(el.getAttribute('data-id')); break;
    case 'insert-entry-figure': {
      var figBlock = qs('#f-figure-block');
      figureInsertEntry(figBlock ? figBlock.value : 'original');
      break;
    }
    case 'remove-entry-figure': figureRemoveEntry(el.getAttribute('data-figure-id')); break;
    case 'figure-tutorial-reset': {
      figureResetTutorial();
      toast('绘图使用提示已恢复，下次打开图形板会重新出现');
      break;
    }
    case 'share': {
      var shareKind = el.getAttribute('data-share-kind');
      var shareId = el.getAttribute('data-share-id') || el.getAttribute('data-id') || '';
      var shareIndex = el.getAttribute('data-share-index');
      if (shareKind && typeof shortlinkOpenShare === 'function') shortlinkOpenShare(shareKind, shareId, shareIndex);
      else if (shareKind) shareCopyKind(shareKind, shareId, shareIndex, el);
      break;
    }
    case 'share-copy-current': shareCopyCurrent(); break;
    case 'share-import': shareImportCurrent(el.getAttribute('data-share-target')); break;
    case 'share-go-home': {
      var shareBack = (typeof shareReturnTarget === 'function' && shareReturnTarget()) || '#/';
      if (typeof shareClearReturn === 'function') shareClearReturn();
      document.body.classList.remove('share-mode');
      setHash(shareBack);
      parseHash();
      render();
      break;
    }
    case 'shortlink-copy-long': shortlinkCopyLong(); break;
    case 'shortlink-consent': shortlinkShare.step = 'consent'; shortlinkShare.error = ''; shortlinkShare.pow = null; shortlinkShare.powError = ''; shortlinkRenderDialog(); break;
    case 'shortlink-back': shortlinkShare.step = 'choose'; shortlinkShare.error = ''; shortlinkRenderDialog(); break;
    case 'shortlink-create': shortlinkCreateCurrent(); break;
    case 'shortlink-pow-retry': shortlinkPreparePow(); break;
    case 'shortlink-retry-build': shortlinkRetryBuild(); break;
    case 'shortlink-copy-url': {
      var su = qs('#shortlinkResultUrl');
      if (su) copyPlain(su.value, function () { toast('短链接已复制'); });
      break;
    }
    case 'shortlink-copy-token': {
      var st = shortlinkShare.record && shortlinkShare.record.ownerToken;
      if (st) copyPlain(st, function () { toast('撤销密钥已复制，请妥善保存'); });
      break;
    }
    case 'shortlink-export': if (shortlinkShare.record) shortlinkDownloadRecord(shortlinkShare.record); break;
    case 'shortlink-open-manager': shortlinkOpenManager(); break;
    case 'shortlink-manager-retry': shortlinkManagerLoad(); break;
    case 'shortlink-manager-refresh': shortlinkRefreshStatuses(); break;
    case 'shortlink-open-share-demo': location.hash = '#/' + subjectRouteId(state.activeSubject) + '/bank'; break;
    case 'shortlink-copy-record': shortlinkCopyRecord(el.getAttribute('data-code')); break;
    case 'shortlink-open-record': shortlinkOpenRecord(el.getAttribute('data-code')); break;
    case 'shortlink-export-record': shortlinkExportRecord(el.getAttribute('data-code')); break;
    case 'shortlink-revoke-record': shortlinkRevokeRecord(el.getAttribute('data-code')); break;
    case 'shortlink-delete-record': shortlinkDeleteRecord(el.getAttribute('data-code')); break;
    case 'shortlink-filter': shortlinkManager.filter = el.getAttribute('data-filter') || 'all'; render(); break;
    case 'shortlink-copy-long-record': shortlinkCopyLongRecord(el.getAttribute('data-id')); break;
    case 'shortlink-open-long-record': shortlinkOpenLongRecord(el.getAttribute('data-id')); break;
    case 'shortlink-delete-long-record': shortlinkDeleteLongRecord(el.getAttribute('data-id')); break;
    case 'shortlink-retry': if (shareView.retryCode) shortlinkLoad(shareView.retryCode); break;
    case 'copy-template-md': {
      var tplId = el.getAttribute('data-template');
      var tpl = templatesOf(state.activeSubject).filter(function (x) { return x.id === tplId; })[0];
      if (tpl) copyPlain(templateMarkdown(tpl), function () { toast('模板 Markdown 已复制'); });
      break;
    }
    case 'copy-bank-md': {
      var bid = el.getAttribute('data-bank-id');
      var bit = bankOf(state.activeSubject).filter(function (x) { return x.id === bid; })[0];
      if (bit) copyPlain(bankMarkdown(bit), function () { toast('题目 Markdown 已复制'); });
      break;
    }
    case 'copy-entry-md': {
      var eid = el.getAttribute('data-id');
      var ent = findEntry(state.activeSubject, eid);
      if (ent) copyPlain(entryMarkdown(ent), function () { toast('错题 Markdown 已复制'); });
      break;
    }
    case 'add-block': addBlockEditor(qs('#newBlockKey').value); break;
    case 'block-remove': {
      var b = el.closest('[data-block]');
      if (b) b.remove();
      break;
    }
    case 'block-up': {
      var up = el.closest('[data-block]');
      if (up && up.previousElementSibling) up.parentNode.insertBefore(up, up.previousElementSibling);
      break;
    }
    case 'block-down': {
      var down = el.closest('[data-block]');
      if (down && down.nextElementSibling) down.parentNode.insertBefore(down.nextElementSibling, down);
      break;
    }
    case 'block-preview': {
      var host = el.closest('[data-block]');
      if (!host) break;
      var pv = qs('.preview', host);
      var ta = qs('.b-md', host);
      if (!pv || !ta) break;
      pv.innerHTML = renderMarkdown(ta.value);
      pv.classList.toggle('is-on');
      break;
    }
    case 'add-variant': {
      var vh = qs('#variantEditors');
      if (vh) {
        var wrap = document.createElement('div');
        wrap.innerHTML = variantEditorHtml({ q: '', a: '' });
        vh.appendChild(wrap.firstChild);
      }
      break;
    }
    case 'variant-remove': {
      var vn = el.closest('[data-variant]');
      if (vn) vn.remove();
      break;
    }
    case 'save-entry': saveEditor(); break;
    case 'close-dialog': {
      var dlg = qs('#' + el.getAttribute('data-dialog'));
      if (dlg) dlg.close();
      break;
    }
    case 'open-settings': openSettings(); break;
    case 'dismiss-api-welcome': dismissApiWelcome(false); break;
    case 'configure-api-welcome': dismissApiWelcome(true); break;
    case 'open-language': { var sd = qs('#settings'); if (sd && sd.open) sd.close(); openLanguageDialog(); break; }
    case 'ai-image': openAiFormImage(false, el.getAttribute('data-index')); break;
    case 'ai-wrong-image': openAiFormImage(true, el.getAttribute('data-index')); break;
    case 'ai-defer-image': openAiDeferImage(el.getAttribute('data-id'), el.getAttribute('data-index')); break;
    case 'ai-defer-image-prev': stepAiDeferLightbox(-1); break;
    case 'ai-defer-image-next': stepAiDeferLightbox(1); break;
    case 'ai-defer-image-close': closeAiDeferLightbox(); break;
    case 'ai-defer-expand': toggleAiDeferText(el); break;
    case 'set-language': setLanguage(el.getAttribute('data-id')); break;
    case 'auto-ai-now': autoAiNow(el.getAttribute('data-id')); break;
    case 'auto-ai-retry': autoAiRetry(el.getAttribute('data-id')); break;
    case 'auto-ai-skip': autoAiSkip(el.getAttribute('data-id')); break;
    case 'auto-ai-cancel': autoAiCancel(el.getAttribute('data-id')); break;
    case 'toggle-auto-ai': {
      state.prefs.autoAi = !autoAiEnabled();
      persistLocal();
      if (autoAiEnabled()) { autoAiKick(); } else { render(); }
      openSettings();
      break;
    }
    case 'model-pick': {
      var pickInput = qs('#aiModel');
      aiOpenModelMenu();
      if (pickInput) pickInput.focus();
      break;
    }
    case 'model-choose': {
      var chosenModel = el.getAttribute('data-model');
      var chooseInput = qs('#aiModel');
      if (chooseInput && chosenModel) chooseInput.value = chosenModel;
      if (chooseInput) chooseInput.focus();
      aiCloseModelMenu();
      if (typeof aiUpdateModelHint === 'function') aiUpdateModelHint();
      break;
    }
    case 'clear-ai-model-blacklist': {
      aiClearModelBlacklist();
      openSettings();
      toast('已恢复被移除的模型');
      break;
    }
    case 'save-ai-config': {
      var protocolEl = qs('#aiProtocol');
      var baseEl = qs('#aiBaseUrl');
      var modelEl = qs('#aiModel');
      var keyEl = qs('#aiApiKey');
      var oldCfg = aiConfig();
      var protocol = protocolEl ? protocolEl.value : oldCfg.protocol;
      var baseUrl = baseEl ? baseEl.value.trim() : '';
      var model = modelEl ? modelEl.value.trim() : '';
      var key = keyEl ? keyEl.value.trim() : '';
      if (!key) key = oldCfg.apiKey;
      if (!key) { toast('请填写 API Key'); break; }
      if (!model) { toast('请填写模型名称'); break; }
      if (!/^https?:\/\//i.test(baseUrl)) { toast('API 地址需要以 http:// 或 https:// 开头'); break; }
      aiSaveConfig({ protocol: protocol, baseUrl: baseUrl, model: model, apiKey: key });
      toast('AI 服务已保存 · ' + aiProtocolLabel(protocol));
      if (typeof autoAiKick === 'function') autoAiKick();
      openSettings();
      break;
    }
    case 'save-user-name': saveUserName(); break;
    case 'clear-ai-config': {
      aiClearConfig();
      toast('已清除 AI 服务设置');
      openSettings();
      break;
    }
    case 'cycle-theme': cycleTheme(); break;
    case 'set-theme': {
      state.prefs.theme = el.getAttribute('data-theme');
      applyTheme();
      persistLocal();
      openSettings();
      break;
    }
    case 'push-sync': {
      if (NOTEBOOK_SITE) { pushSync(true); break; }
      var tok = qs('#syncToken');
      if (tok) { sync.token = tok.value.trim(); safeStorage.set(TOKEN_KEY, sync.token); }
      if (!(state.rev || 0) && sync.available) {
        pullSync(true).then(function () { pushSync(true); });
      } else {
        pushSync(true);
      }
      break;
    }
    case 'request-persist': {
      if (typeof storageRequestPersist !== 'function') { toast('当前浏览器不支持持久化申请'); break; }
      storageRequestPersist().then(function (ok) {
        toast(ok ? '浏览器已授予持久化存储，清理缓存时不会自动删除错题本' : '浏览器未授予持久化；数据仍保存在本机，建议定期导出备份');
        var capEl = qs('#storageCapacityText');
        if (capEl && typeof storageCapacityLabel === 'function') capEl.textContent = storageCapacityLabel();
      });
      break;
    }
    case 'pull-sync': {
      var tok2 = qs('#syncToken');
      if (tok2) { sync.token = tok2.value.trim(); safeStorage.set(TOKEN_KEY, sync.token); }
      pullSync(true);
      break;
    }
    case 'dismiss-pages-banner':
      pagesBannerDismissed = true;
      safeStorage.set('sanke-pages-banner-dismissed', '1');
      render();
      break;
    case 'export-state': exportState(); break;
    case 'export-site-backup': if (NOTEBOOK_SITE) exportSiteBackup(); break;
    case 'retry-site-bank':
      if (NOTEBOOK_SITE && window.__BANK_SOURCE__ === 'failed') {
        bankLoadPromise = null;
        window.__BANK_SOURCE__ = '';
        window.__BANK_LOAD_ERROR__ = '';
        render();
        loadBankData().then(finishNotebookBankLoad);
      }
      break;
    case 'import-state': {
      var fi = qs('#importFile');
      if (fi) fi.click();
      break;
    }
    case 'reset-state': {
      confirmDialog(NOTEBOOK_SITE ? '要重置本机副本吗？' : '要恢复初始数据吗？', NOTEBOOK_SITE ? '这会清空当前账号在此浏览器中的学习记录和页面设置。未同步的改动会丢失，已同步的记录可在设置中手动拉取。' : '这会清空错题、笔记、AI 服务配置、同步口令和所有设置，只保留模板库与题库；导出的 JSON 备份不受影响。此操作无法撤销，请确认。', function () {
        var oldRev = state.rev || 0;
        safeStorage.clearByPrefix('sanke-');
        storageRecoveryBlocked = false;
        state = seedState();
        state.rev = oldRev + 1;
        ui = { open: {}, bankOpen: {}, filters: {}, bankFilters: {}, noteLibrary: true, noteFilter: 'all', noteQuery: '' };
        sync.token = '';
        sync.available = !!(NOTEBOOK_SITE && NOTEBOOK_SITE.account);
        sync.online = false;
        sync.enabled = false;
        sync.paused = true;
        sync.baseRev = null;
        sync.detail = '';
        sync.lastSync = null;
        pagesBannerDismissed = false;
        qsa('dialog[open]').forEach(function (d) { d.close(); });
        persistLocal();
        applyTheme();
        render();
        renderSyncStatus();
        toast(NOTEBOOK_SITE ? '本机副本已重置' : '已恢复初始数据 · 模板与题库保留');
      });
      break;
    }
    case 'open-notifications': if (typeof openNotifications === 'function') openNotifications(); break;
    case 'close-notifications': if (typeof closeNotifications === 'function') closeNotifications(); break;
    case 'notif-filter': {
      ui.notifFilter = el.getAttribute('data-filter') || 'all';
      if (typeof renderNotifications === 'function') renderNotifications();
      var activeFilter = qs('#notifFilters [aria-pressed="true"]');
      if (activeFilter) activeFilter.focus({ preventScroll: true });
      break;
    }
    case 'notif-expand': {
      var nid = el.getAttribute('data-id');
      ui.notifOpen = ui.notifOpen || {};
      ui.notifOpen[nid] = !ui.notifOpen[nid];
      if (ui.notifOpen[nid] && typeof notifMarkRead === 'function') notifMarkRead(nid);
      if (typeof renderNotifications === 'function') renderNotifications();
      break;
    }
    case 'notif-delete': if (typeof notifDelete === 'function') notifDelete(el.getAttribute('data-id')); break;
    case 'notif-delete-selected': if (typeof notifDeleteSelected === 'function') notifDeleteSelected(); break;
    case 'notif-mark-all-read': if (typeof notifMarkAllRead === 'function') notifMarkAllRead(); break;
    default: break;
  }
}

function refocusAfterRender(selector) {
  setTimeout(function () {
    var el = document.querySelector(selector);
    if (el && typeof el.focus === 'function') { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
  }, 0);
}

function focusRouteHeading() {
  var main = qs('#main');
  if (!main) return;
  var heading = main.querySelector('h1') || main.querySelector('h2');
  if (!heading) return;
  heading.setAttribute('tabindex', '-1');
  try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
}

function bindEvents() {
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    e.preventDefault();
    handleAction(el.getAttribute('data-act'), el);
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.matches && t.matches('[data-notif-check]')) {
      ui.notifSelected = ui.notifSelected || {};
      var nid = t.getAttribute('data-id');
      if (t.checked) ui.notifSelected[nid] = true; else delete ui.notifSelected[nid];
      if (typeof renderNotifications === 'function') renderNotifications();
    } else if (t && t.id === 'notifSelectAll') {
      ui.notifSelected = {};
      if (t.checked) (state.notifications || []).forEach(function (n) { ui.notifSelected[n.id] = true; });
      if (typeof renderNotifications === 'function') renderNotifications();
    } else if (t && t.id === 'shortlinkExpiry') {
      shortlinkShare.expiry = t.value;
      if (typeof shortlinkUpdateExpiryUi === 'function') shortlinkUpdateExpiryUi();
    } else if (t && t.id === 'shortlinkExpiryUnit') {
      shortlinkShare.customUnit = t.value;
      if (typeof shortlinkUpdateExpiryUi === 'function') shortlinkUpdateExpiryUi();
    } else if (t && t.id === 'shortlinkCloudConsent') {
      shortlinkShare.cloudConsent = !!t.checked;
    } else if (t.matches('[data-filter]')) {
      var key = t.getAttribute('data-filter');
      filterFor(state.activeSubject)[key] = t.value;
      if (key === 'chapter') filterFor(state.activeSubject).section = 'all';
      if (key === 'sort') {
        state.prefs.entrySorts = state.prefs.entrySorts || {};
        state.prefs.entrySorts[state.activeSubject] = t.value;
        persistLocal();
      }
      render();
      refocusAfterRender('[data-filter="' + key + '"]');
    } else if (t.matches('[data-bank-filter]')) {
      var bk = t.getAttribute('data-bank-filter');
      var bff = bankFilterFor(state.activeSubject);
      bff[bk] = t.value;
      if (bk === 'chapter') bff.section = 'all';
      ui.bankShowLimit = 120;
      render();
      refocusAfterRender('[data-bank-filter="' + bk + '"]');
    } else if (t.matches('[data-template-filter]')) {
      var tk = t.getAttribute('data-template-filter');
      var tff = templateFilterFor(state.activeSubject);
      tff[tk] = t.value;
      if (tk === 'chapter') tff.section = 'all';
      render();
      refocusAfterRender('[data-template-filter="' + tk + '"]');
    } else if (t.matches('#aiThinkingToggle') || t.matches('#settingsThinkingToggle')) {
      aiSaveThinking({ enabled: t.checked });
      aiSyncThinkingControls();
    } else if (t.matches('#aiThinkingEffort') || t.matches('#settingsThinkingEffort')) {
      aiSaveThinking({ effort: t.value });
      aiSyncThinkingControls();
    } else if (t.matches('#aiProtocol')) {
      var preset = AI_PROTOCOL_PRESETS[t.value];
      if (preset) {
        var base = qs('#aiBaseUrl'); var model = qs('#aiModel');
        if (base) base.value = preset.baseUrl;
        setAiModelPicker(t.value, preset.model);
        if (typeof aiUpdateModelHint === 'function') aiUpdateModelHint();
      }
    } else if (t.matches('#importFile')) {
      importStateFile(t.files && t.files[0]);
      t.value = '';
    }
  });

  document.addEventListener('focusin', function (e) {
    if (e.target && e.target.id === 'aiModel') aiOpenModelMenu();
  });
  document.addEventListener('change', function (e) {
  if (e.target && e.target.name === 'noteExportScope') noteExportSyncScope();
  if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-note-export-page')) noteExportUpdatePageSummary();
});

document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'shortlinkExpiryAmount') {
      shortlinkShare.customAmount = e.target.value;
      if (typeof shortlinkUpdateExpiryUi === 'function') shortlinkUpdateExpiryUi();
      return;
    }
    if (e.target && e.target.id === 'aiModel') { aiRefreshModelMenu(e.target.value); if (typeof aiUpdateModelHint === 'function') aiUpdateModelHint(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') aiCloseModelMenu();
  });
  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest || !e.target.closest('.model-combo')) aiCloseModelMenu();
  });

  var search = qs('#searchInput');
  if (search) {
    var timer = null;
    search.addEventListener('input', function () {
      if (typeof examSearchLocked === 'function' && examSearchLocked()) return;
      if (typeof knowledgeSearchOnInput === 'function') knowledgeSearchOnInput(search.value);
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (state.activeView === 'overview') { render(); return; }
        render();
      }, 160);
    });
  }

  window.addEventListener('storage-warning', function (e) {
    var msg = e && e.detail && e.detail.message;
    if (msg && typeof toast === 'function') toast(msg);
  });
  window.addEventListener('hashchange', function () {
    if (suppressHash) return;
    parseHash();
    rememberRoute(location.hash);
    render();
    updateHomeVisibility();
    scrollToLinkedEntry();
    focusRouteHeading();
  });

  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('toggle', function () {
      d.__toastOrder = d.open ? Date.now() : 0;
      mountToast();
      syncModalScrollLock();
    });
  });

  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('cancel', function () { /* native close */ });
  });
  var importDlg = qs('#importDialog');
  if (importDlg) importDlg.addEventListener('close', function () { pendingImport = null; });
  var entryNoteDlg = qs('#entryNoteSyncDialog');
  if (entryNoteDlg) entryNoteDlg.addEventListener('close', function () { if (!entryNoteDlg.open) pendingEntryNoteSync = null; });
  var mergeDlg = qs('#mergeConflictDialog');
  if (mergeDlg) mergeDlg.addEventListener('close', function () { if (!mergeDlg.open) pendingMerge = null; });
  var aiDlg = qs('#aiDialog');
  if (aiDlg) {
    aiDlg.addEventListener('close', function () {
      if (aiState.abort) { aiState.abort.abort(); aiState.abort = null; }
      clearAiStage();
      aiState.busy = false;
    });
  }

  window.addEventListener('focus', function () {
    if (sync.available && !document.hidden) pullSync(false);
  });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && sync.available) pullSync(false);
  });
}

function syncResponsiveLabels() {
  var search = qs('#searchInput');
  if (!search) return;
  if (typeof examSearchLocked === 'function' && examSearchLocked()) {
    search.disabled = true;
    search.placeholder = '模拟考进行中 · 搜索已锁定';
    return;
  }
  var label = '搜索题目 / 知识点';
  var needs = typeof i18nNeeds === 'function' && i18nNeeds();
  if (needs && typeof i18nFor === 'function') {
    try {
      var hit = i18nFor()[label];
      if (hit) label = hit;
    } catch (e) { /* cache unavailable */ }
  }
  if (search.__i18nAttrDone) delete search.__i18nAttrDone.placeholder;
  if (search.__i18nAttrSource) delete search.__i18nAttrSource.placeholder;
  search.placeholder = label;
  if (needs && label === '搜索题目 / 知识点' && typeof scheduleI18n === 'function') {
    scheduleI18n(80);
  }
}

function showFatalError(reason) {
  try {
    if (window.__sankeFatalShown) return;
    window.__sankeFatalShown = true;
    var box = document.createElement('div');
    box.className = 'fatal-error';
    box.setAttribute('role', 'alert');
    box.setAttribute('aria-live', 'assertive');
    var title = document.createElement('strong');
    title.textContent = '页面遇到异常，操作没有生效';
    var body = document.createElement('p');
    body.textContent = '浏览器里的错题数据不会被删除。可以先刷新重试；如果反复出现，请先导出备份，再排查原因。';
    var detail = document.createElement('code');
    detail.textContent = String(reason || 'unknown error').slice(0, 240);
    var actions = document.createElement('div');
    actions.className = 'fatal-actions';
    var retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn btn-primary';
    retry.textContent = '刷新页面';
    retry.addEventListener('click', function () { location.reload(); });
    var backup = document.createElement('button');
    backup.type = 'button';
    backup.className = 'btn';
    backup.textContent = '导出备份';
    backup.addEventListener('click', function () {
      try {
        Promise.resolve(exportState()).catch(function () { if (typeof toast === 'function') toast('导出失败，请到「设置与同步」重试'); });
      } catch (err) { if (typeof toast === 'function') toast('导出失败，请到「设置与同步」重试'); }
    });
    actions.appendChild(backup); actions.appendChild(retry);
    box.appendChild(title); box.appendChild(body); box.appendChild(detail); box.appendChild(actions);
    document.body.appendChild(box);
    retry.focus({ preventScroll: true });
  } catch (e) { /* 错误边界自身不能再次抛错 */ }
}

function restoreSpaRedirect() {
  try {
    var m = String(location.search || '').match(/[?&]spa_redirect=([^&]+)/);
    if (!m) return false;
    var deep = decodeURIComponent(m[1]);
    if (!deep || deep.charAt(0) !== '/') return false;
    if (/^\/(?:index\.html)?(?:[?#]|$)/.test(deep)) return false;
    if (/\.[a-z0-9]+(?:[?#]|$)/i.test(deep)) return false;
    var hashAt = deep.indexOf('#');
    var hashPart = hashAt >= 0 ? deep.slice(hashAt) : '';
    var beforeHash = hashAt >= 0 ? deep.slice(0, hashAt) : deep;
    var qAt = beforeHash.indexOf('?');
    var path = qAt >= 0 ? beforeHash.slice(0, qAt) : beforeHash;
    var query = qAt >= 0 ? beforeHash.slice(qAt + 1) : '';
    var seg = path.replace(/^\/+/, '').replace(/\/+$/, '');
    var next = hashPart || ('#/' + seg + (query ? '?' + query : ''));
    if (window.history && history.replaceState) history.replaceState(null, '', '/' + next);
    else location.hash = next;
    return true;
  } catch (e) { return false; }
}

function finishNotebookBankLoad() {
  if (window.__BANK_LOAD_ERROR__) {
    toast('题库加载失败：' + window.__BANK_LOAD_ERROR__ + '；错题与笔记仍可使用');
  } else if (NOTEBOOK_SITE) {
    delete window.__NOTEBOOK_BANK_COUNTS__;
  }
  if (!NOTEBOOK_SITE || !siteSyncEditing()) render();
}

async function boot() {
  window.addEventListener('error', function (e) {
    if (!e || !e.error) return;
    if (e.error && e.error.name === 'AbortError') return;
    showFatalError(e.error && e.error.message ? e.error.message : '脚本错误');
  });
  window.addEventListener('unhandledrejection', function (e) {
    var reason = e && e.reason;
    if (reason && reason.name === 'AbortError') return;
    showFatalError(reason && reason.message ? reason.message : String(reason || '未处理的异步错误'));
  });
  // 对话框关闭后，如果焦点落回 body 或已关闭的 dialog，就回到当前页标题，
  // 避免键盘与读屏用户丢失位置；原生 dialog 已正确归还焦点时不抢焦点。
  document.addEventListener('close', function (e) {
    var dlg = e.target;
    if (!dlg || !dlg.matches || !dlg.matches('dialog')) return;
    setTimeout(function () {
      var active = document.activeElement;
      if (!active || active === document.body || dlg.contains(active)) focusRouteHeading();
    }, 0);
  }, true);
  if (typeof safeStorage !== 'undefined' && !safeStorage.supported()) {
    setTimeout(function () { if (typeof toast === 'function') toast('浏览器存储不可用：本次改动只保留在内存中，刷新会丢失；请检查无痕模式或站点存储权限'); }, 0);
  }
  try {
    var tm = String(location.search || '').match(/[?&]token=([^&]+)/);
    if (tm) {
      sync.token = decodeURIComponent(tm[1]);
      safeStorage.set(TOKEN_KEY, sync.token);
      if (window.history && history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
    }
  } catch (e) { /* file:// */ }
  await storageHydrate();
  if (typeof aiHydrateKey === 'function') await aiHydrateKey();
  storageEstimate().then(function () { return storageRequestPersist(); });
  applyTheme();
  restoreSpaRedirect();
  restoreSitePath();
  restoreLastRoute();
  parseHash();
  rememberRoute(location.hash);
  if (typeof finalExamAutoCollectExpired === 'function') finalExamAutoCollectExpired();
  // 先渲染一次外壳：题库 JSON 有数 MB，慢网下若不先画首页，用户会只看到空白容器。
  var syncStarted;
  var siteBankLoad;
  if (NOTEBOOK_SITE) {
    syncStarted = initSync();
    siteBankLoad = loadBankData();
    if (NOTEBOOK_SITE.cloudRev && isFreshLocal) await syncStarted;
    render();
  } else {
    render();
    await loadBankData();
    finishNotebookBankLoad();
  }
  if (typeof initNotifications === 'function') initNotifications();
  syncResponsiveLabels();
  window.addEventListener('resize', syncResponsiveLabels);
  var navResizeTimer = null;
  window.addEventListener('resize', function () {
    if (navResizeTimer) clearTimeout(navResizeTimer);
    navResizeTimer = setTimeout(function () {
      if (typeof renderTopbar === 'function') renderTopbar();
    }, 120);
  });
  updateHomeVisibility();
  bindEvents();
  if (siteBankLoad) siteBankLoad.then(finishNotebookBankLoad);
  if ('serviceWorker' in navigator && window.isSecureContext) {
    setTimeout(function () {
      var v = encodeURIComponent(window.__BUILD_ID__ || 'dev');
      navigator.serviceWorker.register((NOTEBOOK_SITE ? '/' : '') + 'sw.js?v=' + v).catch(function () { /* 离线缓存不可用不影响主流程 */ });
    }, 1200);
  }
  var apiWelcomeDlg = qs('#apiWelcomeDialog');
  if (apiWelcomeDlg) apiWelcomeDlg.addEventListener('cancel', function (e) { e.preventDefault(); dismissApiWelcome(false); });
  if (typeof initI18n === 'function') initI18n();
  startHomeClock();
  var fi = document.createElement('input');
  fi.type = 'file';
  fi.accept = 'application/json,application/gzip,.json,.gz';
  fi.id = 'importFile';
  fi.style.display = 'none';
  document.body.appendChild(fi);
  (syncStarted || initSync()).then(function () {
    if (typeof startAutoAi === 'function') startAutoAi();
    scrollToLinkedEntry();
  });
  setInterval(function () {
    if (sync.available && !document.hidden) pullSync(false);
  }, 15000);
  if (NOTEBOOK_SITE) {
    window.addEventListener('storage', function (event) {
      if (event.key === 'notebook-session-change' ||
          (event.key === 'notebook-sites-active-scope' && event.newValue !== NOTEBOOK_SITE.account)) location.reload();
    });
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) location.reload();
    });
    window.addEventListener('online', function () { pullSync(false); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pullSync(false); });
  }
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener ? mq.addEventListener('change', function () { if ((state.prefs.theme || 'auto') === 'auto') applyTheme(); }) : null;
  }
}

document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'noteLibrarySearch') noteFilterLibrary(e.target.value);
});

document.addEventListener('keydown', function (e) {
  if (state.activeView !== 'notes') return;
  if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 's') {
    e.preventDefault();
    if (noteSaveNow()) toast('笔记已保存');
  }
});

if (!window.__SITES_SERVER_RENDER__) boot();

/* =========================================================
   55-notifications — 全站通知中心
   ========================================================= */
var NOTIF_MAX = 50;
var NOTIF_KIND_LABEL = { update: '更新', review: '复习', tip: '提示', warn: '提醒' };
var NOTIF_CATEGORY_LABEL = { all: '全部', learning: '学习提醒', operation: '操作记录', system: '系统通知', announcement: '公告' };
var NOTIF_CATEGORY_ORDER = ['all', 'learning', 'operation', 'system', 'announcement'];

function notifCategory(n) {
  var kind = n && n.kind;
  if (kind === 'notice') return 'announcement';
  if (kind === 'update') return 'system';
  if (kind === 'review') return 'learning';
  if (kind === 'warn') return /复习|到期|逾期|掌握|打卡/.test(String((n && (n.title || '')) + (n && n.body) || '')) ? 'learning' : 'system';
  return 'operation';
}

function notifFilteredItems(items) {
  var filter = NOTIF_CATEGORY_ORDER.indexOf(ui.notifFilter) >= 0 ? ui.notifFilter : 'all';
  if (!filter || filter === 'all') return items;
  return (items || []).filter(function (n) { return notifCategory(n) === filter; });
}

function notifCategoryCounts(items) {
  var counts = { all: (items || []).length, learning: 0, operation: 0, system: 0, announcement: 0 };
  (items || []).forEach(function (n) { counts[notifCategory(n)]++; });
  return counts;
}

function notifFiltersHtml(items) {
  var counts = notifCategoryCounts(items);
  var active = NOTIF_CATEGORY_ORDER.indexOf(ui.notifFilter) >= 0 ? ui.notifFilter : 'all';
  return NOTIF_CATEGORY_ORDER.map(function (key) {
    return '<button class="notif-filter' + (active === key ? ' is-on' : '') + '" data-act="notif-filter" data-filter="' + key + '" type="button" aria-pressed="' + (active === key) + '">' +
      (key === 'announcement' ? announcementLabel() : NOTIF_CATEGORY_LABEL[key]) + '<span>' + (counts[key] || 0) + '</span></button>';
  }).join('');
}
var notifToastLast = '';
var notifToastAt = 0;
var notifMirrorSuppressed = false;

function notifId() {
  return 'n-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

function notifUnreadCount() {
  return notificationVisibleItems().filter(function (n) { return n && !n.read; }).length;
}

function notifAdd(title, body, kind, extra) {
  state.notifications = Array.isArray(state.notifications) ? state.notifications : [];
  state.notifications.unshift(Object.assign({
    id: notifId(),
    title: String(title || '提示'),
    body: String(body || ''),
    kind: kind || 'tip',
    read: false,
    time: nowIso()
  }, extra || {}));
  if (state.notifications.length > NOTIF_MAX) state.notifications = state.notifications.slice(0, NOTIF_MAX);
}

function notifUpdateSignature(latest) {
  var raw = [latest.date || '', latest.title || '', latest.notifySummary || latest.summary || ''].join('|') + '||' +
    (latest.items || []).map(function (it) { return (it.group || '') + ':' + (it.text || ''); }).join('||') + '||notify||' +
    (latest.notifyItems || []).map(function (it) { return (it.group || '') + ':' + (it.text || ''); }).join('||');
  var h = 2166136261;
  for (var i = 0; i < raw.length; i++) h = Math.imul(h ^ raw.charCodeAt(i), 16777619) >>> 0;
  return String(latest.date || '') + '|' + (h >>> 0).toString(36);
}

function notifPageLabel() {
  try {
    if (typeof isHomeRoute === 'function' && isHomeRoute()) return '欢迎页';
    if (state && state.activeView === 'notes') return '笔记库';
    var subj = typeof currentSubject === 'function' ? currentSubject() : null;
    var view = (typeof VIEWS !== 'undefined' ? VIEWS : []).filter(function (v) { return v.id === (state && state.activeView); })[0];
    return (subj ? subj.name : '') + (view ? ' · ' + view.label : '');
  } catch (e) { return '四科错题本'; }
}

function notifTitleFor(text) {
  var m = text.match(/^已记录\s+(D\d+)\s+复习/);
  if (m) return '复习打卡 · ' + m[1];
  m = text.match(/^已取消\s+(D\d+)\s+打卡/);
  if (m) return '已取消复习 · ' + m[1];
  if (/已掌握/.test(text)) return '已标记掌握';
  if (/未掌握/.test(text)) return '已取消掌握';
  if (/^主题：/.test(text)) return '主题已切换';
  if (/已复制|链接已复制/.test(text)) return '内容已复制';
  if (/已保存|保存成功/.test(text)) return '保存完成';
  if (/已删除/.test(text)) return '删除完成';
  if (/已创建/.test(text)) return '创建完成';
  if (/已导入|导入完成/.test(text)) return '导入完成';
  if (/已同步|已载入|同步完成/.test(text)) return '同步完成';
  if (/失败|错误|异常|无法|不能/.test(text)) return '操作未完成';
  if (/将在|还需等到|未解锁|下次解锁/.test(text)) return '解锁时间提示';
  if (/请先/.test(text)) return '操作顺序提示';
  if (/翻译/.test(text)) return '翻译状态';
  return '操作提示';
}

function mirrorToastNotification(msg, meta) {
  if (notifMirrorSuppressed) return;
  meta = meta && typeof meta === 'object' ? meta : {};
  var text = String(msg || '').trim();
  if (!text) return;
  var now = Date.now();
  if (text === notifToastLast && now - notifToastAt < 4000) return;
  notifToastLast = text;
  notifToastAt = now;
  var isWarn = /失败|错误|异常|无法|不能|请先|不足|未到期|未开放|未解锁|已被|为空|超时|锁/.test(text);
  var title = String(meta.title || notifTitleFor(text));
  var kind = meta.kind || (isWarn ? 'warn' : 'tip');
  var lines = [];
  if (meta.detail) lines.push(String(meta.detail));
  lines.push(text);
  lines.push('页面：' + notifPageLabel());
  notifAdd(title, lines.join('\n'), kind);
  markDirty();
  renderNotificationBadge();
  var layer = qs('#notifLayer');
  if (layer && !layer.hidden) renderNotifications();
}

function notifPreview(text) {
  var s = String(text || '').replace(/\s+/g, ' ').trim();
  return s.length > 120 ? s.slice(0, 120) + '…' : s;
}

function notifRenderInline(text) {
  if (typeof renderInline === 'function') return renderInline(text);
  return esc(text);
}

function notifRenderMarkdown(text) {
  if (typeof renderMarkdown === 'function') return renderMarkdown(text);
  return '<p>' + esc(text) + '</p>';
}

function notifTime(iso) {
  var d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso || '');
  return formatDate(iso) + ':' + pad(d.getSeconds(), 2);
}

function notifClock(date) {
  var d = date instanceof Date ? date : new Date();
  if (isNaN(d.getTime())) d = new Date();
  return pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2) + ':' + pad(d.getSeconds(), 2);
}

function renderNotificationBadge() {
  var count = notifUnreadCount();
  qsa('[data-notif-badge]').forEach(function (badge) {
    badge.hidden = count <= 0;
    badge.textContent = count > 99 ? '99+' : String(count);
  });
  qsa('[data-act="open-notifications"]').forEach(function (btn) {
    btn.setAttribute('aria-label', count > 0 ? '打开通知，' + count + ' 条未读' : '打开通知');
  });
}

function notifParseUpdateMeta(body) {
  var first = String(body || '').split('\n')[0] || '';
  var m = first.match(/^版本[：:]\s*(\d{4}-\d{2}-\d{2})\s*[·・]\s*(.+)$/);
  if (!m) return { date: '', label: first.replace(/^版本[：:]\s*/, '') };
  return { date: m[1], label: m[2] };
}

function notifUpdateDate(n) {
  var stamp = String(n.title || '').match(/网页已更新\s*·\s*(\d{4}-\d{2}-\d{2})/);
  return stamp ? stamp[1] : notifParseUpdateMeta(n.body).date;
}

function notifUpdateDigestHtml(meta, summary, items, plainText) {
  var inline = plainText ? esc : notifRenderInline;
  var html = '<div class="notif-update">';
  if (meta.date || meta.label) {
    html += '<div class="notif-update-head">';
    if (meta.date) html += '<span class="notif-update-date">' + esc(meta.date) + '</span>';
    if (meta.label) html += '<span class="notif-update-label">' + inline(meta.label) + '</span>';
    html += '</div>';
  }
  if (summary) html += '<p class="notif-update-summary">' + inline(summary) + '</p>';
  if (items.length) {
    html += '<div class="notif-update-list">';
    items.forEach(function (it, i) {
      html += '<div class="notif-update-item">' +
        '<span class="notif-update-index">' + pad(i + 1, 2) + '</span>' +
        '<div class="notif-update-body"><p class="notif-update-group">' + esc(it.group) + '</p>' +
        '<p class="notif-update-text">' + inline(it.text) + '</p></div>' +
        '</div>';
    });
    html += '</div>';
  }
  html += '</div>';
  return html;
}
// Display only: the canonical Chinese notification and its signature remain unchanged.
// Translate only exact, uniquely matched rows actually present in this receipt.
var NOTIF_UPDATE_LANGUAGE_LABELS = {"zh-CN": ["网页已更新", "更新", "条要点"], "zh-TW": ["網頁已更新", "更新", "項要點"], "en": ["Website updated", "Update", "highlights"], "de": ["Website aktualisiert", "Update", "Highlights"], "fr": ["Site mis à jour", "Mise à jour", "points clés"], "ja": ["サイトを更新しました", "更新", "件の要点"], "ko": ["웹사이트 업데이트", "업데이트", "주요 항목"], "es": ["Sitio actualizado", "Actualización", "puntos clave"], "pt": ["Site atualizado", "Atualização", "destaques"], "ru": ["Сайт обновлён", "Обновление", "ключевых пунктов"]};
function notifUpdateLocale(){
 var l=(state.prefs&&state.prefs.lang)||'zh-CN';
 return Object.prototype.hasOwnProperty.call(NOTIF_UPDATE_LANGUAGE_LABELS,l)?l:'zh-CN';
}
function notifRefreshLocalizedUpdate(l){
 var layer=qs('#notifLayer');
 if(l===notifUpdateLocale()&&layer&&!layer.hidden)renderNotifications();
}
function notifLocalizedUpdate(n,meta,summary,items){
 var l=notifUpdateLocale();
 if(l==='zh-CN'||typeof UPDATE_LOG==='undefined'||typeof changelogLocalizedLog!=='function')return null;
 var index=UPDATE_LOG.findIndex(function(u){return u.date===meta.date;});
 if(index<0)return null;
 var log=UPDATE_LOG[index];
 // Do not translate a custom or older title simply by matching the date.
 if(meta.label!==log.title||n.title!=='网页已更新 · '+meta.date+' · '+log.title)return null;
 var localized=changelogLocalizedLog(l);
 if(!localized){
   if(typeof changelogLoad==='function')changelogLoad(l);
   return null;
 }
 var trans=localized[index], labels=NOTIF_UPDATE_LANGUAGE_LABELS[l];
 if(!trans||trans.date!==meta.date||trans.items.length!==log.items.length)return null;
 var translated=items.map(function(it){
   var matches=[];
   log.items.forEach(function(row,i){if(row.group===it.group&&row.text===it.text)matches.push(i);});
   return matches.length===1?trans.items[matches[0]]:it;
 });
 return {title:labels[0]+' · '+meta.date+' · '+trans.title,kind:labels[1],label:trans.title,
   summary:summary&&(summary===log.summary)?trans.summary:summary,items:translated,
   countLabel:labels[2],complete:(!summary||summary===log.summary)&&items.every(function(it,i){return translated[i]!==it;})};
}

function notificationItemHtml(n) {
  var expanded = !!(ui.notifOpen && ui.notifOpen[n.id]);
  var selected = !!(ui.notifSelected && ui.notifSelected[n.id]);
  var kind = n.kind === 'notice' ? announcementLabel() : NOTIF_KIND_LABEL[n.kind] || '提示';
  var body = String(n.body || '');
  var update = n.kind === 'update';
  var updateItems = update ? notifParseUpdateItems(body) : [];
  var updateSummary = update ? notifParseUpdateSummary(body) : '';
  var updateMeta = update ? notifParseUpdateMeta(body) : { date: '', label: '' };
  var showDigestHead = update && !/^网页已更新\s*·\s*\d{4}-\d{2}-\d{2}/.test(String(n.title || ''));
  var localized=update?notifLocalizedUpdate(n,updateMeta,updateSummary,updateItems):null;
  var title=n.title;
  if(localized){title=localized.title;kind=localized.kind;updateMeta={date:updateMeta.date,label:localized.label};updateSummary=localized.summary;updateItems=localized.items;}
  var previewText = update ? (updateSummary || (updateItems[0] && updateItems[0].text) || body) : body;
  var pin=localized?' data-no-i18n':'';
  var bodyPin=localized?' data-no-i18n':'';
  var updateCount = update && updateItems.length ? '<span class="notif-update-count"'+pin+'>' + updateItems.length + ' '+esc(localized?localized.countLabel:'条要点')+'</span>' : '';
  return '<article class="notif-item' + (n.read ? '' : ' is-unread') + (expanded ? ' is-expanded' : '') + '" data-notif-id="' + attr(n.id) + '">' +
    '<label class="notif-check"><input type="checkbox" data-notif-check data-id="' + attr(n.id) + '"' + (selected ? ' checked' : '') + ' aria-label="选择这条通知"><span></span></label>' +
    '<div class="notif-main">' +
      '<div class="notif-meta"><span class="notif-kind"'+pin+'>' + esc(kind) + '</span><time datetime="' + attr(n.time) + '">' + esc(notifTime(n.time)) + '</time>' + updateCount + '</div>' +
      '<button class="notif-item-title md" data-act="notif-expand" data-id="' + attr(n.id) + '" type="button" aria-expanded="' + expanded + '"'+pin+'>' + esc(title) + '</button>' +
      '<div class="notif-preview md"'+bodyPin+'>' + (n.kind==='notice'||localized?esc(previewText):notifRenderInline(previewText)) + '</div>' +
      (expanded ? '<div class="notif-full md"'+bodyPin+'>' + (update && (updateItems.length || updateSummary) ? notifUpdateDigestHtml(showDigestHead ? updateMeta : { date: '', label: '' }, updateSummary, updateItems, !!localized) : (n.kind==='notice'?'<p>'+esc(body).replace(/\n/g,'<br>')+'</p>':notifRenderMarkdown(body))) + '</div>' : '') +
    '</div>' +
    '<button class="notif-delete" data-act="notif-delete" data-id="' + attr(n.id) + '" type="button" aria-label="删除这条通知" title="删除">×</button>' +
  '</article>';
}

function renderNotifications() {
  var list = qs('#notifList');
  if (!list) return;
  var allItems = notificationVisibleItems();
  var items = notifFilteredItems(allItems);
  var filterHost = qs('#notifFilters');
  if (filterHost) filterHost.innerHTML = notifFiltersHtml(allItems);
  var countEl = qs('#notifCount');
  if (countEl) countEl.textContent = allItems.length ? allItems.length + ' 条 · ' + notifUnreadCount() + ' 未读' : '';
  var all = qs('#notifSelectAll');
  var selectedCount = allItems.filter(function (n) { return ui.notifSelected && ui.notifSelected[n.id]; }).length;
  if (all) {
    all.checked = items.length > 0 && items.every(function (n) { return ui.notifSelected && ui.notifSelected[n.id]; });
    all.indeterminate = selectedCount > 0 && !all.checked;
    all.disabled = items.length === 0;
  }
  qsa('.notif-tool').forEach(function (btn) {
    btn.disabled = allItems.length === 0;
  });
  var del = qs('[data-act="notif-delete-selected"]');
  var markAll = qs('[data-act="notif-mark-all-read"]');
  if (markAll) {
    markAll.disabled = notifUnreadCount() === 0;
    markAll.title = markAll.disabled ? '没有未读通知' : '把全部未读通知标为已读';
  }
  if (del) del.disabled = selectedCount === 0;
  if (!allItems.length) {
    list.innerHTML = '<div class="notif-empty"><span class="notif-empty-mark" aria-hidden="true">○</span><p class="notif-empty-title">还没有通知</p><p class="notif-empty-text">网页更新、复习提醒和提示会出现在这里。</p></div>';
    renderNotificationBadge();
    return;
  }
  if (!items.length) {
    list.innerHTML = '<div class="notif-empty"><span class="notif-empty-mark" aria-hidden="true">○</span><p class="notif-empty-title">这个分类还没有通知</p><p class="notif-empty-text">切换到「全部」查看其他分类，或等下一次操作后再来。</p></div>';
    renderNotificationBadge();
    return;
  }
  list.innerHTML = items.map(notificationItemHtml).join('');
  renderNotificationBadge();
}

function openNotifications() {
  var layer = qs('#notifLayer');
  var panel = qs('#notifPanel');
  if (!layer || !panel) return;
  layer.hidden = false;
  layer.classList.toggle('notif-from-home', typeof isHomeRoute === 'function' && isHomeRoute());
  document.documentElement.classList.add('notif-open');
  renderNotifications();
  qsa('[data-act="open-notifications"]').forEach(function (btn) { btn.setAttribute('aria-expanded', 'true'); });
  try { panel.focus({ preventScroll: true }); } catch (e) { /* noop */ }
}

function notifMarkRead(id) {
  if (/^ann-/.test(id)) { if (announcementReceipt(id,false)) renderNotifications(); return; }
  var n = (state.notifications || []).filter(function (item) { return item && item.id === id; })[0];
  if (!n || n.read) return;
  n.read = true;
  markDirty();
  renderNotifications();
}

function closeNotifications() {
  var layer = qs('#notifLayer');
  if (!layer || layer.hidden) return;
  layer.hidden = true;
  document.documentElement.classList.remove('notif-open');
  qsa('[data-act="open-notifications"]').forEach(function (btn) { btn.setAttribute('aria-expanded', 'false'); });
  var trigger = qs('[data-act="open-notifications"]');
  if (trigger) { try { trigger.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
}

function notifDelete(id) {
  if (/^ann-/.test(id)) { announcementReceipt(id,true); if(ui.notifSelected)delete ui.notifSelected[id]; if(ui.notifOpen)delete ui.notifOpen[id]; renderNotifications(); return; }
  state.notifications = (state.notifications || []).filter(function (n) { return n.id !== id; });
  if (ui.notifSelected) delete ui.notifSelected[id];
  if (ui.notifOpen) delete ui.notifOpen[id];
  markDirty();
  renderNotifications();
}

function notifDeleteSelected() {
  var ids = Object.keys(ui.notifSelected || {}).filter(function (id) { return ui.notifSelected[id]; });
  if (!ids.length) return;
  ids.filter(function(id){return /^ann-/.test(id);}).forEach(function(id){announcementReceipt(id,true);});
  var personal=ids.filter(function(id){return !/^ann-/.test(id);});
  if(personal.length){state.notifications = (state.notifications || []).filter(function (n) { return personal.indexOf(n.id) < 0; }); markDirty();}
  ui.notifSelected = {};
  renderNotifications();
}

function notifMarkAllRead() {
  var publicChanged=false; announcementItems().forEach(function(n){if(!n.read){announcementReceipt(n.id,false);publicChanged=true;}});
  var changed = false;
  (state.notifications || []).forEach(function (n) {
    if (!n || n.read) return;
    n.read = true;
    changed = true;
  });
  if (!changed && !publicChanged) return;
  if(changed)markDirty();
  renderNotifications();
}

function notifParseUpdateItems(body) {
  var out = [];
  String(body || '').split('\n').forEach(function (line) {
    var m = line.match(/^\s*\d+\.\s*【([^】]+)】(.*)$/);
    if (m) out.push({ group: m[1], text: m[2] });
  });
  return out;
}

function notifParseUpdateSummary(body) {
  var lines = String(body || '').split('\n');
  if (!lines.length || !/^版本：/.test(lines[0])) return '';
  for (var i = 1; i < lines.length; i++) {
    var line = String(lines[i] || '').trim();
    if (!line) continue;
    if (/^本次更新内容/.test(line)) break;
    return line;
  }
  return '';
}

function notifUpdateDelta(latest, previousItems, previousSummary) {
  var items = (latest && latest.items) || [];
  var prev = Array.isArray(previousItems) ? previousItems : [];
  var deltas = [];
  items.forEach(function (it, index) {
    var group = it.group || '更新';
    var text = String(it.text || '');
    var p = prev[index] && prev[index].group === group ? prev[index] : null;
    if (!p) p = prev.filter(function (x, i) { return i !== index && x.group === group; })[0] || null;
    if (p && String(p.text || '') === text) return;
    var part = text;
    if (p && p.text) {
      var oldText = String(p.text);
      if (text.indexOf(oldText) === 0) part = text.slice(oldText.length);
      else {
        var n = 0;
        while (n < oldText.length && n < text.length && oldText.charAt(n) === text.charAt(n)) n++;
        if (n >= 24 && n < text.length) part = text.slice(n);
      }
    }
    part = part.replace(/^[\s；;，,。、:：\-—]+/, '').trim();
    if (part) deltas.push({ group: group, text: part });
  });
  var summary = String((latest && (latest.notifySummary || latest.summary)) || '');
  return { items: deltas, summary: summary, summaryChanged: !!summary && summary !== String(previousSummary || '') };
}

function notifRebuildUpdateBody(n) {
  var existingItems = notifParseUpdateItems(n.body);
  var metadataItems = Array.isArray(n.updateItems) ? n.updateItems : [];
  var edition = null;
  if (!metadataItems.length && typeof UPDATE_LOG !== 'undefined' && Array.isArray(UPDATE_LOG)) {
    var stamp = notifUpdateDate(n);
    edition = UPDATE_LOG.filter(function (u) { return u && String(u.date || '') === stamp; })[0] || null;
  }
  if (!metadataItems.length && edition) metadataItems = edition.notifyItems || edition.items || [];
  var items = metadataItems.length ? metadataItems.map(function (it) {
    return { group: it && it.group ? String(it.group) : '更新', text: String(it && it.text || '') };
  }) : existingItems;
  var existingSummary = notifParseUpdateSummary(n.body);
  var summary = String(n.updateSummary || existingSummary || (edition && (edition.notifySummary || edition.summary)) || '').trim();
  // 旧版本建的通知只写了“版本：…”一行，正文没有摘要和条目；这里按已存元数据原地补齐，
  // 不新增第二条通知，也不把旧文案重复一遍。
  var missingSummary = !!summary && !existingSummary;
  var missingItems = items.length > 0 && existingItems.length === 0;
  if (!missingSummary && !missingItems) return n;
  var first = String(n.body || '').split('\n')[0] || '';
  var lines = [first];
  if (summary) lines.push(summary);
  if (items.length) {
    lines.push('');
    lines.push('本次更新内容：');
    items.forEach(function (it, i) {
      lines.push((i + 1) + '. 【' + it.group + '】' + it.text);
    });
  }
  n.body = lines.join('\n');
  if (items.length) n.updateItems = items;
  if (summary) n.updateSummary = summary;
  return n;
}

function initNotifications() {
  if (!state.notifications) state.notifications = [];
  (state.notifications || []).forEach(function (n) {
    if (!n || typeof n.body !== 'string') return;
    var cleaned = n.body.replace(/\n?构建：[^\n]*/g, '').replace(/\n{3,}/g, '\n\n').trim();
    if (cleaned !== n.body) n.body = cleaned;
    if (n.kind === 'update') notifRebuildUpdateBody(n);
  });
  var seenUpdateDates = {};
  state.notifications = state.notifications.filter(function (n) {
    if (!n || n.kind !== 'update') return true;
    var stamp = notifUpdateDate(n);
    var key = stamp || String(n.title || n.id || '');
    if (seenUpdateDates[key]) return false;
    seenUpdateDates[key] = true;
    return true;
  });
  if (!ui.notifSelected) ui.notifSelected = {};
  if (!ui.notifOpen) ui.notifOpen = {};
  var latest = (typeof UPDATE_LOG !== 'undefined' && UPDATE_LOG && UPDATE_LOG[0]) ? UPDATE_LOG[0] : null;
  var versionKey = latest ? notifUpdateSignature(latest) : '';
  var buildId = String((typeof window !== 'undefined' && window.__BUILD_ID__) || '');
  var alreadyNotified = !!(state.notifications || []).some(function (n) {
    return n && n.kind === 'update' && n.updateSignature === versionKey;
  });
  var hasUpdateEdition = !!(state.notifications || []).some(function (n) {
    return n && n.kind === 'update' && latest && notifUpdateDate(n) === latest.date;
  });
  var contentChanged = !!latest && state.notifVersion !== versionKey;
  var missingUpdateNotice = contentChanged && !alreadyNotified && !hasUpdateEdition;
  var lastUpdate = (state.notifications || []).filter(function (n) { return n && n.kind === 'update'; })[0] || null;
  var previousItems = Array.isArray(state.notifUpdateItems) && state.notifUpdateItems.length
    ? state.notifUpdateItems
    : (lastUpdate && Array.isArray(lastUpdate.updateItems) ? lastUpdate.updateItems : (lastUpdate ? notifParseUpdateItems(lastUpdate.body) : []));
  var previousSummary = typeof state.notifUpdateSummary === 'string'
    ? state.notifUpdateSummary
    : (lastUpdate && typeof lastUpdate.updateSummary === 'string' ? lastUpdate.updateSummary : (lastUpdate ? notifParseUpdateSummary(lastUpdate.body) : ''));
  var previousNotifyItems = Array.isArray(state.notifNotifyItems) ? state.notifNotifyItems : [];
  var sameDayUpdate = latest && state.notifications.find(function (n) {
    return n && n.kind === 'update' && notifUpdateDate(n) === latest.date;
  });
  var notifyDelta = latest && Array.isArray(latest.notifyItems) && latest.notifyItems.length
    ? latest.notifyItems.filter(function (it) {
        var group = it.group || '更新';
        var text = String(it.text || '');
        if (previousNotifyItems.length) {
          return !previousNotifyItems.some(function (p) { return p && (p.group || '更新') === group && String(p.text || '') === text; });
        }
        return !previousItems.some(function (p) { return p && (p.group || '更新') === group && String(p.text || '') === text; });
      })
    : [];
  var hasPreviousEdition = !!(previousNotifyItems.length || previousItems.length);
  var delta = latest && Array.isArray(latest.notifyItems) && latest.notifyItems.length
    ? { items: (hasPreviousEdition ? notifyDelta : latest.notifyItems), summary: String(latest.notifySummary || latest.summary || ''), summaryChanged: !!(latest.notifySummary || latest.summary) && String(latest.notifySummary || latest.summary || '') !== String(previousSummary || '') }
    : (latest ? notifUpdateDelta(latest, previousItems, previousSummary) : { items: [], summary: '', summaryChanged: false });
  var previousSummaryText = String(previousSummary || '');
  var deltaSummaryText = String(delta.summary || '');
  if (delta.summaryChanged && previousSummaryText && deltaSummaryText.indexOf(previousSummaryText) === 0) {
    delta.summary = deltaSummaryText.slice(previousSummaryText.length).replace(/^[\s；;，,。、:：\-—]+/, '');
  }
  var hasNewContent = delta.items.length > 0 || (delta.summaryChanged && !!delta.summary && !alreadyNotified);
  var isSameDateRefresh = !!sameDayUpdate;
  if (latest && (missingUpdateNotice || (contentChanged && !alreadyNotified && (hasNewContent || isSameDateRefresh)))) {
    var bodyItems = isSameDateRefresh ? (latest.notifyItems || []) : delta.items;
    var bodySummary = isSameDateRefresh
      ? String(latest.notifySummary || latest.summary || '')
      : (delta.summaryChanged ? delta.summary : '');
    var upLines = ['版本：' + (latest.date || '') + ' · ' + (latest.title || '新版本')];
    if (bodySummary) upLines.push(bodySummary);
    if (bodyItems.length) {
      upLines.push('');
      upLines.push('本次更新内容：');
      bodyItems.forEach(function (it, i) {
        upLines.push((i + 1) + '. 【' + (it.group || '更新') + '】' + it.text);
      });
    }
    var updateTitle = '网页已更新 · ' + (latest.date || '') + ' · ' + (latest.title || '新版本');
    var updateExtra = {
      updateSignature: versionKey,
      buildId: buildId,
      updateItems: (latest.items || []).map(function (it) { return { group: it.group || '更新', text: String(it.text || '') }; }),
      updateSummary: String(latest.notifySummary || latest.summary || '')
    };
    if (isSameDateRefresh) {
      // 同一天只保留一条更新通知：同一分组的文案原地更新，新分组才追加，避免重复条目。
      sameDayUpdate.title = updateTitle;
      var existingNotified = Array.isArray(sameDayUpdate.notifiedItems)
        ? sameDayUpdate.notifiedItems.map(function (p) { return { group: p.group || '更新', text: String(p.text || '') }; })
        : notifParseUpdateItems(sameDayUpdate.body).map(function (p) { return { group: p.group || '更新', text: String(p.text || '') }; });
      var currentItems = (latest.notifyItems || latest.items || []).map(function (it) { return { group: it.group || '更新', text: String(it.text || '') }; });
      var changedItems = currentItems.filter(function (it) {
        return !existingNotified.some(function (p) { return p.group === it.group && p.text === it.text; });
      });
      var beforeGroups = (latest.items || []).map(function (it) { return it.group || '更新'; });
      var mergedItems = existingNotified.filter(function (it) { return beforeGroups.indexOf(it.group) >= 0; });
      currentItems.forEach(function (it) {
        var hit = -1;
        for (var i = 0; i < mergedItems.length; i += 1) {
          if (mergedItems[i].group === it.group) { hit = i; break; }
        }
        if (hit >= 0) mergedItems[hit] = it;
        else mergedItems.push(it);
      });
      var sameSummary = String(latest.notifySummary || latest.summary || '');
      var sameLines = ['版本：' + (latest.date || '') + ' · ' + (latest.title || '新版本')];
      if (sameSummary) sameLines.push(sameSummary);
      if (mergedItems.length) {
        sameLines.push('');
        sameLines.push('本次更新内容：');
        mergedItems.forEach(function (it, i) {
          sameLines.push((i + 1) + '. 【' + it.group + '】' + it.text);
        });
      }
      if (changedItems.length || delta.summaryChanged) {
        // 同一天内容有变化时只保留这一条；已通知分组原地更新，不再追加同名条目的旧文案。
        sameDayUpdate.body = sameLines.join('\n');
        sameDayUpdate.read = false;
        sameDayUpdate.time = nowIso();
      }
      sameDayUpdate.kind = 'update';
      Object.assign(sameDayUpdate, updateExtra);
      sameDayUpdate.notifiedItems = mergedItems;
      sameDayUpdate.time = sameDayUpdate.time || nowIso();
    } else {
      updateExtra.notifiedItems = bodyItems.map(function (it) { return { group: it.group || '更新', text: String(it.text || '') }; });
      notifAdd(updateTitle, upLines.join('\n'), 'update', updateExtra);
    }
    state.notifVersion = versionKey;
    state.notifBuildId = buildId;
    state.notifNotifyItems = (latest.notifyItems || []).map(function (it) { return { group: it.group || '更新', text: String(it.text || '') }; });
    state.notifUpdateItems = (latest.items || []).map(function (it) { return { group: it.group || '更新', text: String(it.text || '') }; });
    state.notifUpdateSummary = String(latest.notifySummary || latest.summary || '');
  } else if (latest) {
    state.notifVersion = versionKey;
    if (buildId) state.notifBuildId = buildId;
  }
  var today = formatDate(nowIso()).slice(0, 10);
  if (state.notifReviewDate !== today) {
    var due = 0;
    SUBJECTS.forEach(function (s) {
      (state.entries[s.id] || []).forEach(function (e) {
        if (!e || !Array.isArray(e.reviewPlan)) return;
        var next = reviewPlanKeys(e).filter(function (d) { return !e.review[d]; })[0];
        if (next && reviewDayUnlocked(e, next)) due++;
      });
    });
    if (due > 0) {
      notifAdd('有 ' + due + ' 道题到复习时间', '打开错题页，按顺序完成今天的复习打卡；一次只开放一个节点。', 'review');
    }
    state.notifReviewDate = today;
  }
  if (!state.notifWelcomed) {
    notifAdd('欢迎使用四科错题本', '题目、模板、题库和笔记都保存在本机；设置里可以导出备份。', 'tip');
    state.notifWelcomed = true;
  }
  // 欢迎语与“今天已提醒”只属于本机 UI 状态，不能把全新本机标记为有未同步改动。
  if (state.notifVersion || state.notifBuildId || state.notifUpdateItems) markDirty();
  else persistLocal();
  renderNotifications();
  renderNotificationBadge();
  announcementStart();
}


document.addEventListener('click', function (e) {
  var layer = qs('#notifLayer');
  if (!layer || layer.hidden) return;
  var t = e.target;
  if (!t || !t.closest) return;
  if (t.closest('#notifPanel') || t.closest('[data-act="open-notifications"]')) return;
  closeNotifications();
});

document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  var layer = qs('#notifLayer');
  if (layer && !layer.hidden) closeNotifications();
});

// Public notices stay outside synchronized notebook state.
var ANNOUNCEMENT_LOCALES=['zh-CN','zh-TW','en','de','fr','ja','ko','es','ru','pt'];
var ANNOUNCEMENT_FEED_URL='https://four-subject-notebook-announcements.pages.dev/api/announcements'; // closed until release approval
var announcementFeedPending=false, announcementStarted=false, announcementActive=[], announcementServerTime=0, announcementReceivedAt=0;
var ANNOUNCEMENT_RECEIPTS='notebook-announcement-receipts-v2', announcementReceiptMemory={}, announcementReceiptStorageFailed=false;
function announcementNoticeValid(n){
 return n&&typeof n==='object'&&Object.keys(n).sort().join(',')==='copy,endsAt,id,startsAt'&&/^ann-[a-z0-9-]{1,70}$/.test(n.id)&&Number.isSafeInteger(n.startsAt)&&Number.isSafeInteger(n.endsAt)&&n.endsAt>n.startsAt&&n.endsAt-n.startsAt<=31*86400&&n.copy&&Object.keys(n.copy).sort().join(',')===ANNOUNCEMENT_LOCALES.slice().sort().join(',')&&ANNOUNCEMENT_LOCALES.every(function(l){var c=n.copy[l];return c&&Object.keys(c).sort().join(',')==='body,title'&&typeof c.title==='string'&&c.title.length>0&&c.title.length<=100&&typeof c.body==='string'&&c.body.length>0&&c.body.length<=1000;});
}
function announcementNow(){return announcementServerTime+Math.floor(Math.max(0,performance.now()-announcementReceivedAt)/1000);}
function announcementReceipts(){ if(announcementReceiptStorageFailed)return announcementReceiptMemory;
 try{var parsed=JSON.parse(safeStorage.get(ANNOUNCEMENT_RECEIPTS)||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed)){var clean={};Object.keys(parsed).filter(function(k){return /^ann-[a-z0-9-]{1,70}$/.test(k);}).forEach(function(k){var v=parsed[k];if(v&&typeof v.read==='boolean'&&typeof v.dismissed==='boolean'&&Number.isSafeInteger(v.expires))clean[k]=v;});announcementReceiptMemory=clean;}}catch(e){}
 return announcementReceiptMemory;
}
function announcementReceipt(id,dismiss){
 var n=announcementActive.find(function(x){return x.id===id;});if(!n)return false;
 var receipts=announcementReceipts(),old=receipts[id]||{};receipts[id]={read:true,dismissed:!!dismiss||!!old.dismissed,expires:n.endsAt};
 Object.keys(receipts).forEach(function(k){if(receipts[k].expires+32*86400<announcementNow())delete receipts[k];});
 announcementReceiptMemory=receipts;
 try{if(!safeStorage.set(ANNOUNCEMENT_RECEIPTS,JSON.stringify(receipts),{silent:true}))announcementReceiptStorageFailed=true;}catch(e){announcementReceiptStorageFailed=true; /* keep only memory, no false persisted claim */}
 return true;
}
function announcementItems(){
 if(!announcementServerTime||performance.now()-announcementReceivedAt>120000)return [];
 var t=announcementNow(),receipts=announcementReceipts(),lang=(state.prefs&&state.prefs.lang)||'zh-CN';
 return announcementActive.filter(function(n){return n.startsAt<=t&&t<n.endsAt&&!(receipts[n.id]&&receipts[n.id].dismissed);}).map(function(n){var c=n.copy[lang]||n.copy['zh-CN'];return {id:n.id,kind:'notice',title:c.title,body:c.body,time:new Date(n.startsAt*1000).toISOString(),read:!!(receipts[n.id]&&receipts[n.id].read)};});
}
function notificationVisibleItems(){return announcementItems().concat((state.notifications||[]).filter(function(n){return n&&n.kind!=='notice';}));}
function announcementApplyFeed(feed){
 if(!feed||Object.keys(feed).sort().join(',')!=='notices,serverTime,version'||feed.version!==1||!Number.isSafeInteger(feed.serverTime)||feed.serverTime<1||!Array.isArray(feed.notices)||feed.notices.length>20||!feed.notices.every(announcementNoticeValid)||new Set(feed.notices.map(function(n){return n.id;})).size!==feed.notices.length)return false;
 announcementActive=feed.notices.filter(function(n){return n.startsAt<=feed.serverTime&&feed.serverTime<n.endsAt;});announcementServerTime=feed.serverTime;announcementReceivedAt=performance.now();
 return true;
}
function announcementRefreshUi(){renderNotificationBadge();var layer=qs('#notifLayer');if(layer&&!layer.hidden)renderNotifications();}
async function fetchPublicAnnouncements(){
 if(!ANNOUNCEMENT_FEED_URL||announcementFeedPending)return;
 announcementFeedPending=true;var controller=new AbortController(),timer=setTimeout(function(){controller.abort();},5000);
 try{var r=await fetch(ANNOUNCEMENT_FEED_URL,{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});if(!r.ok||!/^application\/json\b/i.test(r.headers.get('Content-Type')||''))return;
 var reader=r.body.getReader(),parts=[],size=0;while(true){var part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>64000){await reader.cancel();return;}parts.push(part.value);}var bytes=new Uint8Array(size),offset=0;parts.forEach(function(x){bytes.set(x,offset);offset+=x.byteLength;});
 if(announcementApplyFeed(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))))announcementRefreshUi();
 }catch(e){}finally{clearTimeout(timer);announcementFeedPending=false;announcementRefreshUi();}
}
function announcementStart(){if(!ANNOUNCEMENT_FEED_URL||announcementStarted||typeof setInterval!=='function'||typeof window==='undefined'||!window.addEventListener||typeof fetch!=='function')return;announcementStarted=true;fetchPublicAnnouncements();setInterval(function(){if(!document.hidden)fetchPublicAnnouncements();announcementRefreshUi();},30000);document.addEventListener('visibilitychange',function(){if(!document.hidden){announcementRefreshUi();fetchPublicAnnouncements();}});window.addEventListener('storage',function(e){if(e.key===ANNOUNCEMENT_RECEIPTS)announcementRefreshUi();});}

function announcementLabel(){var labels={'zh-CN':'公告','zh-TW':'公告',en:'Announcement',de:'Mitteilung',fr:'Annonce',ja:'お知らせ',ko:'공지',es:'Aviso',ru:'Объявление',pt:'Aviso'};return labels[(state.prefs&&state.prefs.lang)||'zh-CN']||labels.en;}

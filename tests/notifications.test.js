'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

function notifications() {
  const ctx = {
    ui: { notifFilter: 'all' },
    state: { notifications: [] },
    qs: () => null,
    qsa: () => [],
    esc: (s) => String(s == null ? '' : s),
    attr: (s) => String(s == null ? '' : s),
    pad: (n, w) => String(n).padStart(w, '0'),
    nowIso: () => '2026-11-22T12:00:00+08:00',
    markDirty: () => {},
    formatDate: () => '2026-11-22',
    renderInline: (s) => String(s || ''),
    renderMarkdown: (s) => '<p>' + String(s || '') + '</p>',
    document: { addEventListener: () => {} }
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'js', '55-notifications.js'), 'utf8'), ctx);
  return ctx;
}

test('same-day update notification appends only new items and never re-sends old ones', () => {
  const ctx = notifications();
  ctx.SUBJECTS = [];
  ctx.state = {
    notifications: [],
    notifWelcomed: true,
    notifReviewDate: '2026-11-28',
    prefs: {}
  };
  const oldItem = { group: '修复', text: '旧条目只通知一次' };
  const oldSummary = '旧摘要';
  ctx.UPDATE_LOG = [{ date: '2026-11-28', title: '测试更新', summary: oldSummary, items: [oldItem], notifyItems: [oldItem] }];
  const oldKey = ctx.notifUpdateSignature(ctx.UPDATE_LOG[0]);
  ctx.state.notifications = [{
    id: 'n-update', title: '网页已更新 · 2026-11-28 · 测试更新', kind: 'update', read: false,
    time: '2026-11-28T21:00:00+08:00',
    body: '版本：2026-11-28 · 测试更新\n' + oldSummary + '\n\n本次更新内容：\n1. 【修复】' + oldItem.text,
    updateSignature: oldKey,
    updateItems: [oldItem],
    updateSummary: oldSummary,
    notifiedItems: [oldItem]
  }];
  ctx.state.notifVersion = oldKey;
  ctx.state.notifUpdateItems = [oldItem];
  ctx.state.notifNotifyItems = [oldItem];
  ctx.initNotifications();
  const update = ctx.state.notifications.find(n => n.kind === 'update');
  assert.equal((update.body.match(/旧条目只通知一次/g) || []).length, 1);

  const newItem = { group: '新增', text: '新条目只出现一次' };
  ctx.UPDATE_LOG[0].items.push(newItem);
  ctx.UPDATE_LOG[0].notifyItems.push(newItem);
  ctx.UPDATE_LOG[0].summary = '新摘要';
  ctx.initNotifications();
  const refreshed = ctx.state.notifications.find(n => n.kind === 'update');
  assert.equal((refreshed.body.match(/旧条目只通知一次/g) || []).length, 1);
  assert.equal((refreshed.body.match(/新条目只出现一次/g) || []).length, 1);
  assert.match(refreshed.body, /新摘要/);

  const revisedItem = { group: '新增', text: '新条目文本已更新' };
  ctx.UPDATE_LOG[0].notifyItems[1] = revisedItem;
  ctx.UPDATE_LOG[0].items[1] = revisedItem;
  ctx.initNotifications();
  const revised = ctx.state.notifications.find(n => n.kind === 'update');
  assert.equal((revised.body.match(/【新增】/g) || []).length, 1, 'revised item keeps one group entry');
  assert.match(revised.body, /新条目文本已更新/);
  assert.ok(!revised.body.includes('新条目只出现一次'), 'old item text is replaced, not duplicated');
});

test('dismissing an update does not replay it; a new edition still notifies', () => {
  const ctx = notifications();
  ctx.SUBJECTS = [];
  ctx.state.notifWelcomed = true;
  const item = { group: '复习', text: '按日期显示每日任务' };
  ctx.UPDATE_LOG = [{ date: '2026-11-30', title: '复习优化', summary: '复习更新', items: [item], notifyItems: [item] }];
  ctx.initNotifications();
  assert.equal(ctx.state.notifications.length, 1);
  ctx.notifDelete(ctx.state.notifications[0].id);
  ctx.initNotifications();
  assert.equal(ctx.state.notifications.length, 0);
  const newItem = { group: '通知', text: '修复通知筛选' };
  ctx.UPDATE_LOG[0].items.push(newItem);
  ctx.UPDATE_LOG[0].notifyItems.push(newItem);
  ctx.initNotifications();
  assert.equal(ctx.state.notifications.length, 1);
  assert.match(ctx.state.notifications[0].body, /修复通知筛选/);
  assert.doesNotMatch(ctx.state.notifications[0].body, /按日期显示每日任务/);
});

test('legacy update notification gets its stored summary and items back without duplicating', () => {
  const ctx = notifications();
  ctx.SUBJECTS = [];
  const item = { group: '分享链接', text: '旧通知缺少正文摘要' };
  ctx.UPDATE_LOG = [{ date: '2026-11-28', title: '测试更新', summary: '旧通知摘要', items: [item], notifyItems: [item] }];
  const key = ctx.notifUpdateSignature(ctx.UPDATE_LOG[0]);
  ctx.state = {
    notifications: [{
      id: 'n-legacy', title: '网页已更新 · 2026-11-28 · 测试更新', kind: 'update', read: false,
      time: '2026-11-28T21:00:00+08:00',
      body: '版本：2026-11-28 · 测试更新',
      updateSignature: key, updateItems: [item], updateSummary: '旧通知摘要', notifiedItems: [item]
    }],
    notifWelcomed: true,
    notifReviewDate: '2026-11-28',
    notifVersion: key,
    notifUpdateItems: [item],
    notifUpdateSummary: '旧通知摘要',
    notifNotifyItems: [item],
    prefs: {}
  };
  ctx.initNotifications();
  const update = ctx.state.notifications.find(n => n.kind === 'update');
  assert.equal(ctx.state.notifications.filter(n => n.kind === 'update').length, 1, 'still one update notice');
  assert.match(update.body, /旧通知摘要/);
  assert.match(update.body, /1\. 【分享链接】旧通知缺少正文摘要/);
  ctx.initNotifications();
  const again = ctx.state.notifications.find(n => n.kind === 'update');
  assert.equal((again.body.match(/旧通知摘要/g) || []).length, 1, 'summary is not duplicated');
  assert.equal((again.body.match(/旧通知缺少正文摘要/g) || []).length, 1, 'item is not duplicated');
});

test('notification categories keep the five filters meaningful and always render', () => {
  const ctx = notifications();
  const items = [
    { id: 'u', title: '网页已更新', body: '', kind: 'update' },
    { id: 'r', title: '复习提醒 · D1', body: '', kind: 'review' },
    { id: 't', title: '已保存', body: '', kind: 'tip' },
    { id: 'w1', title: '操作未完成', body: '存储空间不足', kind: 'warn' },
    { id: 'w2', title: '复习提醒未完成', body: '还有题未打卡', kind: 'warn' }
  ];
  assert.equal(ctx.notifCategory(items[0]), 'system');
  assert.equal(ctx.notifCategory(items[1]), 'learning');
  assert.equal(ctx.notifCategory(items[2]), 'operation');
  assert.equal(ctx.notifCategory(items[3]), 'system');
  assert.equal(ctx.notifCategory(items[4]), 'learning');
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.notifCategoryCounts(items))), { all: 5, learning: 2, operation: 1, system: 2, announcement: 0 });
  assert.equal(ctx.notifFiltersHtml(items).split('data-act="notif-filter"').length - 1, 5);
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'styles.css'), 'utf8');
  assert.match(css, /\.notif-panel\s*\{\s*height:\s*min\(72vh,\s*620px\)/);
  assert.match(css, /\.notif-list\s*\{[^}]*flex:\s*1 1 auto[^}]*min-height:\s*0/);
  assert.match(css, /\.notif-head,\.notif-toolbar,\.notif-filters\{flex:0 0 auto;?\}/);
  assert.match(css, /\.notif-filters\{[^}]*min-height:46px[^}]*\}/);
  assert.match(css, /@media \(max-width: 640px\) \{\s*\.notif-panel \{ height: 78dvh; \}/);
  assert.match(css, /@media \(max-width: 430px\)[\s\S]*\.notif-filters \.notif-filter \{ flex: 0 0 calc\(50% - 3px\) !important/);
  assert.match(css, /\.exam-foot \{ padding: 14px 16px 10px !important/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*\.exam-foot \{ padding: 12px 14px calc\(12px \+ env\(safe-area-inset-bottom/);
});

test('legacy update notification without metadata rebuilds from the matching edition', () => {
  const ctx = notifications();
  ctx.SUBJECTS = [];
  const item = { group: '短链接', text: '正文只剩版本行' };
  ctx.UPDATE_LOG = [{ date: '2026-11-28', title: '测试更新', summary: '从更新记录补回的摘要', items: [item], notifyItems: [item] }];
  const key = ctx.notifUpdateSignature(ctx.UPDATE_LOG[0]);
  ctx.state = {
    notifications: [{
      id: 'n-legacy-bare', title: '网页已更新 · 2026-11-28 · 测试更新', kind: 'update', read: false,
      time: '2026-11-28T21:00:00+08:00',
      body: '版本：2026-11-28 · 测试更新',
      updateSignature: key
    }],
    notifWelcomed: true,
    notifReviewDate: '2026-11-28',
    notifVersion: key,
    prefs: {}
  };
  ctx.initNotifications();
  const update = ctx.state.notifications.find(n => n.kind === 'update');
  assert.equal(ctx.state.notifications.filter(n => n.kind === 'update').length, 1, 'still one update notice');
  assert.match(update.body, /从更新记录补回的摘要/);
  assert.match(update.body, /1\. 【短链接】正文只剩版本行/);
  assert.equal(update.updateSummary, '从更新记录补回的摘要');
  ctx.initNotifications();
  const again = ctx.state.notifications.find(n => n.kind === 'update');
  assert.equal((again.body.match(/从更新记录补回的摘要/g) || []).length, 1, 'summary is not duplicated');
});

test('five notification filters count and isolate each category', () => {
  const ctx = notifications();
  const items = [
    { id: 'u1', kind: 'update', title: '网页已更新', body: '版本说明' },
    { id: 'r1', kind: 'review', title: '复习提醒', body: '今天有 2 道题' },
    { id: 't1', kind: 'tip', title: '已保存', body: '已保存 1 条错题' },
    { id: 'w1', kind: 'warn', title: '操作未完成', body: '存储空间不足' }
  ];
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.notifCategoryCounts(items))), { all: 4, learning: 1, operation: 1, system: 2, announcement: 0 });
  for (const [filter, ids] of Object.entries({ all: ['u1','r1','t1','w1'], learning: ['r1'], operation: ['t1'], system: ['u1','w1'] })) {
    ctx.ui.notifFilter = filter;
    assert.deepEqual(ctx.notifFilteredItems(items).map(n => n.id), ids, filter);
    assert.match(ctx.notifFiltersHtml(items), new RegExp('data-filter="' + filter + '"'));
  }
  ctx.ui.notifFilter = 'learning';
  assert.equal((ctx.notifFiltersHtml(items).match(/data-act="notif-filter"/g) || []).length, 5, 'all five chips render');
});

test('repairing the body of an older same-day notice still marks a new release unread', () => {
  const ctx = notifications();
  ctx.SUBJECTS = [];
  ctx.state.notifWelcomed = true;
  ctx.state.notifications = [{
    id: 'legacy', kind: 'update', read: true,
    title: '网页已更新 · 2026-11-30 · 旧标题',
    body: '版本：2026-11-30 · 旧标题\n旧摘要'
  }];
  const item = { group: '复习', text: '新增日期选择' };
  ctx.UPDATE_LOG = [{ date: '2026-11-30', title: '新标题', summary: '新摘要', items: [item], notifyItems: [item] }];
  ctx.initNotifications();
  assert.equal(ctx.state.notifications.length, 1);
  assert.equal(ctx.state.notifications[0].read, false);
  assert.match(ctx.state.notifications[0].body, /新摘要/);
  assert.doesNotMatch(ctx.state.notifications[0].body, /旧摘要/);
});

test('public announcements have an exclusive localized category, without double counting system', () => {
  const ctx = notifications();
  const items = [{id:'ann-test',kind:'notice',title:'Meeting',body:'Reminder'},{id:'u',kind:'update'},{id:'r',kind:'review'},{id:'o',kind:'tip'}];
  assert.equal(ctx.notifCategory(items[0]),'announcement');
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.notifCategoryCounts(items))),{all:4,learning:1,operation:1,system:1,announcement:1});
  ctx.ui.notifFilter='announcement';
  assert.deepEqual(ctx.notifFilteredItems(items).map(n=>n.id),['ann-test']);
  ctx.ui.notifFilter='system';
  assert.deepEqual(ctx.notifFilteredItems(items).map(n=>n.id),['u']);
  const labels={'zh-CN':'公告','zh-TW':'公告',en:'Announcement',de:'Mitteilung',fr:'Annonce',ja:'お知らせ',ko:'공지',es:'Aviso',ru:'Объявление',pt:'Aviso'};
  for(const [lang,label] of Object.entries(labels)){
    ctx.state.prefs={lang};ctx.ui.notifFilter='announcement';
    assert.ok(ctx.notifFiltersHtml(items).includes('aria-pressed="true">'+label+'<span>1</span>'));
  }
});
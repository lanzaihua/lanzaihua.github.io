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

test('notification categories keep the four filters meaningful and always render', () => {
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
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.notifCategoryCounts(items))), { all: 5, learning: 2, operation: 1, system: 2 });
  assert.equal(ctx.notifFiltersHtml(items).split('data-act="notif-filter"').length - 1, 4);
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

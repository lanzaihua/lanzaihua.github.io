/* =========================================================
   03-sync — self-hosted JSON sync (optional)
   ========================================================= */
function apiHeaders(extra) {
  var h = { 'Accept': 'application/json' };
  if (sync.token) h['X-Notebook-Token'] = sync.token;
  if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
  return h;
}

function setSyncState(mode, detail) {
  sync.mode = mode;
  sync.online = mode === 'online';
  if (detail) sync.detail = detail;
  renderSyncStatus();
}

function syncToast(msg, meta) {
  var hasMirror = typeof notifMirrorSuppressed !== 'undefined';
  var prev = hasMirror ? notifMirrorSuppressed : false;
  if (hasMirror) notifMirrorSuppressed = true;
  try { toast(msg, meta); } finally { if (hasMirror) notifMirrorSuppressed = prev; }
}

function localHasContent() {
  if (!state || !state.entries) return false;
  if ((state.notes || []).length) return true;
  return SUBJECTS.some(function (s) { return (state.entries[s.id] || []).length > 0; });
}

async function initSync() {
  if (NOTEBOOK_SITE) return initSiteSync();
  if (PAGES) {
    setSyncState('local', 'GitHub Pages 静态版 · 本机保存');
    return;
  }
  if (!/^https?:$/.test(location.protocol)) {
    setSyncState('local', '文件打开 · 本机保存');
    return;
  }
  try {
    var health = await fetch('/api/health', { headers: apiHeaders(), cache: 'no-store' });
    if (health.status === 401) {
      sync.available = true;
      setSyncState('locked', '需要访问口令');
      if (typeof render === 'function') render();
      return;
    }
    if (!health.ok) throw new Error('no api');
    var healthInfo = null;
    try { healthInfo = await health.json(); } catch (e) {}
    sync.available = true;
    if (healthInfo && healthInfo.stateCorrupted) {
      setSyncState('conflict', '本地数据文件损坏，已保留原始副本');
      syncToast('本地数据文件损坏，已保留原始副本；请先导出副本或恢复备份，再继续保存');
      if (typeof render === 'function') render();
      return;
    }
    var res = await fetch('/api/state', { headers: apiHeaders(), cache: 'no-store' });
    if (res.status === 401) {
      setSyncState('locked', '需要访问口令');
      if (typeof render === 'function') render();
      return;
    }
    if (res.status >= 500) {
      var stateError = null;
      try { stateError = await res.json(); } catch (e) {}
      if (stateError && stateError.code === 'STATE_CORRUPTED') {
        setSyncState('conflict', '本地数据文件损坏，已保留原始副本');
        syncToast('本地数据文件损坏，已保留原始副本；请先导出副本或恢复备份，再继续保存');
        if (typeof render === 'function') render();
        return;
      }
      throw new Error('bad state');
    }
    if (!res.ok) throw new Error('bad state');
    var remote = await res.json();
    sync.baseRev = Number.isFinite(state.syncBaseRev) ? state.syncBaseRev : Number(remote.rev || 0);
    if (remote && remote.state && remote.state.entries) {
      // 全新本机（没有错题、没有笔记）首次连接：先接收云端，绝不拿空状态覆盖远端。
      if (isFreshLocal && !localHasContent()) {
        subjectMigrationPending = false;
        adoptRemote(remote, false, true);
        sync.lastSync = remote.updatedAt;
        setSyncState('online', remote.rev != null ? ('rev ' + remote.rev) : '');
        syncToast('已载入云端最新版本');
        return;
      }
      var unsynced = state.syncDirty === true || (!isFreshLocal && state.syncBaseRev == null && state.updatedAt !== remote.state.updatedAt);
      if (unsynced && (!Number.isFinite(state.syncBaseRev) || Number(remote.rev || 0) !== state.syncBaseRev)) {
        setSyncState('conflict', '本机改动与云端版本需要合并');
        syncToast('本机与云端都有数据，已保留本机内容；请先导出备份，再手动拉取并合并');
        return;
      }
      if (unsynced) {
        schedulePush(50);
        setSyncState('online', '等待同步本机改动');
        return;
      }
      var localTime = new Date(state.updatedAt).getTime();
      var remoteTime = new Date(remote.state.updatedAt || 0).getTime();
      if (isFreshLocal) {
        adoptRemote(remote, false);
        syncToast('已载入云端最新版本');
      } else if (remoteTime > localTime && (state.rev || 0) <= (remote.rev || 0)) {
        adoptRemote(remote, false);
        syncToast('已载入云端最新版本');
      } else if (remoteTime === localTime && (remote.rev || 0) > (state.rev || 0)) {
        state.rev = remote.rev;
        persistLocal();
      } else if ((state.rev || 0) > (remote.rev || 0)) {
        schedulePush(50);
      }
    } else {
      schedulePush(50);
    }
    sync.lastSync = remote && remote.updatedAt;
    setSyncState('online', remote && remote.rev != null ? ('rev ' + remote.rev) : '');
    if (subjectMigrationPending) { subjectMigrationPending = false; schedulePush(1000); }
  } catch (e) {
    sync.available = false;
    setSyncState('local', '未连接同步服务');
  }
  renderSyncStatus();
}

function adoptRemote(remote, skipRender, skipMigrationPush) {
  if (!remote || !remote.state) return;
  var st = migrateState(remote.state);
  st.rev = NOTEBOOK_SITE ? Math.max(state.rev || 0, remote.rev || 0) + 1 : (remote.rev || st.rev || 0);
  st.syncDirty = false;
  st.syncBaseRev = Number(remote.rev || 0);
  sync.baseRev = st.syncBaseRev;
  st.updatedAt = remote.updatedAt || st.updatedAt;
  var theme = state.prefs ? state.prefs.theme : 'auto';
  var routeView = state.activeView;
  var routeSubject = state.activeSubject;
  state = st;
  if (routeView) {
    state.activeView = routeView;
    state.activeSubject = routeSubject;
  }
  isFreshLocal = false;
  state.prefs = state.prefs || {};
  state.prefs.theme = theme;
  var migratedKeys = subjectMigrationPending;
  persistLocal();
  if (migratedKeys && !skipMigrationPush) schedulePush(1000);
  applyTheme();
  if (!skipRender && typeof render === 'function') render();
}

var pushTimer = null;
function schedulePush(delay) {
  if (!sync.available) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(function () { pushSync(false); }, delay == null ? 900 : delay);
}

async function pushSync(manual) {
  if (NOTEBOOK_SITE) return pushSiteSync(manual);
  if (!sync.available) {
    if (manual) syncToast('当前没有连接同步服务，数据只在本机');
    return;
  }
  if (sync.busy) { sync.pending = true; return; }
  sync.busy = true;
  renderSyncStatus();
  try {
    var lastErr = null;
    for (var attempt = 0; attempt < 3; attempt++) {
      try {
        var sentUpdatedAt = state.updatedAt;
        var body = JSON.stringify({ baseRev: Number.isFinite(sync.baseRev) ? sync.baseRev : (Number.isFinite(state.syncBaseRev) ? state.syncBaseRev : 0), state: state });
        var res = await fetch('/api/state', {
          method: 'PUT',
          headers: apiHeaders({ 'Content-Type': 'application/json' }),
          body: body
        });
        if (res.status === 409) {
          state.syncDirty = true;
          setSyncState('conflict', '云端与本机存在冲突');
          syncToast('同步冲突：已保留本机改动。请先导出本机备份，再拉取并合并云端数据');
          return;
        }
        if (res.status === 401) {
          setSyncState('locked', '需要访问口令');
          syncToast('同步服务需要访问口令，请在设置里填写');
          return;
        }
        if (res.status === 413) {
          setSyncState('error', '同步数据过大');
          syncToast('同步数据超过服务端上限：请删除笔记里的图片或导出备份后精简，再重试');
          return;
        }
        if (res.status >= 400 && res.status < 500) {
          var detail = '';
          try { var err = await res.json(); detail = err && err.error ? String(err.error) : ''; } catch (e2) {}
          setSyncState('error', '同步被拒绝');
          syncToast('同步被拒绝（HTTP ' + res.status + '）' + (detail ? '：' + detail : ''));
          return;
        }
        if (!res.ok) throw new Error('HTTP ' + res.status);
        var data = await res.json();
        sync.baseRev = Number(data.rev);
        state.syncBaseRev = sync.baseRev;
        state.rev = data.rev;
        if (state.updatedAt === sentUpdatedAt) { state.updatedAt = data.updatedAt || state.updatedAt; state.syncDirty = false; }
        else { state.syncDirty = true; sync.pending = true; }
        persistLocal();
        sync.lastSync = data.updatedAt;
        setSyncState('online', 'rev ' + data.rev);
        if (manual) syncToast('已同步到云端 · rev ' + data.rev);
        return;
      } catch (e) {
        lastErr = e;
        if (attempt < 2) await new Promise(function (r) { setTimeout(r, 800 * (attempt + 1)); });
      }
    }
    throw lastErr || new Error('push failed');
  } catch (e) {
    setSyncState('offline', '同步失败，稍后重试');
    if (manual) syncToast('同步失败：' + (e.message || e));
  } finally {
    sync.busy = false;
    renderSyncStatus();
    if (sync.pending) { sync.pending = false; schedulePush(150); }
  }
}

async function pullSync(manual) {
  if (NOTEBOOK_SITE) return pullSiteSync(manual);
  if (!sync.available) {
    if (manual) syncToast('未连接同步服务');
    return;
  }
  try {
    var res = await fetch('/api/state', { headers: apiHeaders(), cache: 'no-store' });
    if (res.status === 401) { setSyncState('locked', '需要访问口令'); return; }
    if (!res.ok) throw new Error('pull failed');
    var remote = await res.json();
    if (!remote.state || !remote.state.entries) { if (manual) syncToast('云端还没有数据'); return; }
    if (state.syncDirty || sync.mode === 'conflict') {
      if (manual && typeof confirmDialog === 'function') {
        confirmDialog('用云端数据替换本机内容？', '本机存在未同步改动。请先导出备份；继续将载入云端数据，之后可以再合并刚才的备份。', function () {
          adoptRemote(remote, false);
          setSyncState('online', 'rev ' + remote.rev);
          syncToast('已载入云端数据，可导入本机备份并合并');
        });
      } else setSyncState('conflict', '本机改动尚未同步');
      return;
    }
    var localTime = new Date(state.updatedAt).getTime();
    var remoteTime = new Date(remote.state.updatedAt || 0).getTime();
    if ((isFreshLocal && !(state.rev || 0)) || remoteTime > localTime) {
      adoptRemote(remote, false);
      syncToast('已拉取云端最新版本');
    } else if (manual) {
      syncToast('云端没有比本地更新的版本');
    }
    sync.lastSync = remote.updatedAt;
    setSyncState('online', 'rev ' + remote.rev);
  } catch (e) {
    setSyncState('offline', '拉取失败');
    if (manual) syncToast('拉取失败');
  }
}

function renderSyncStatus() {
  var text = sync.available
    ? (sync.online ? '云端同步 · ' + (sync.lastSync ? timeAgo(sync.lastSync) : '已连接') : (sync.mode === 'locked' ? '需要口令' : '未连接'))
    : '本机保存';
  if (sync.busy) text = '同步中…';
  if (NOTEBOOK_SITE) {
    if (!sync.online && !sync.busy) text = sync.detail || '本机保存';
    if (sync.online && state.syncDirty && !sync.busy) text = '本机改动待同步';
    var working = sync.busy || sync.pulling;
    qsa('[data-site-sync-push]').forEach(function (el) {
      el.textContent = sync.mode === 'conflict' ? '用本机版本更新云端' : (sync.enabled ? '立即同步' : '开启云同步');
      el.disabled = working || !sync.available || sync.mode === 'locked';
    });
    qsa('[data-site-sync-pull]').forEach(function (el) {
      el.disabled = working || !sync.available || sync.mode === 'locked';
    });
    qsa('[data-site-sync-export]').forEach(function (el) {
      el.disabled = sync.exporting || !sync.available || sync.mode === 'locked';
      el.textContent = sync.exporting ? '正在导出…' : '导出云端备份';
    });
    qsa('[data-site-sync-conflict]').forEach(function (el) {
      el.hidden = sync.mode !== 'conflict';
    });
  }
  qsa('[data-sync-text]').forEach(function (el) { el.textContent = text; });
  qsa('[data-sync-dot]').forEach(function (d) {
    d.className = 'sync-dot' + (sync.busy ? '' : sync.online ? ' ok' : sync.available ? ' err' : '');
  });
}

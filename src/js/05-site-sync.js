var SITE_WRITE_RECEIPT = 'sanke-site-pending-write';

function siteSyncHasLocalData() {
  var exam = state.finalExam || {};
  return SUBJECTS.some(function (s) {
    return ['entries', 'notes', 'userBank', 'userTemplates'].some(function (key) {
      return ((state[key] && state[key][s.id]) || []).length;
    });
  }) || (state.noteBooks || []).length || (state.knowledgeNotes || []).some(function (note) {
    return ['kb-welcome', 'kb-review', 'kb-formula'].indexOf(note.id) < 0 || note.createdAt !== note.updatedAt;
  }) || exam.date || Object.keys(exam.done || {}).length || (exam.items || []).length || (exam.papers || []).length || (exam.examHistory || []).length || exam.mock;
}

async function siteSyncRequest(metadata, body) {
  var response = await fetch('/api/state' + (metadata ? '?metadata=1' : ''), {
    method: body ? 'PUT' : 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(body ? 45000 : 20000),
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-Notebook-Account': NOTEBOOK_SITE.account
    },
    body: body
  });
  var data;
  try { data = await response.json(); } catch (e) { data = {}; }
  if (response.ok && data && Number.isSafeInteger(data.rev) && data.rev >= 0) return data;
  var error = new Error((data && data.error) || '云同步请求失败');
  error.status = response.ok ? (response.redirected || !/application\/json/i.test(response.headers.get('Content-Type') || '') ? 401 : 502) : response.status;
  throw error;
}

function siteSyncError(error, manual) {
  var mode = error.status === 401 || error.status === 403 ? 'locked' : error.status === 413 ? 'too-large' : 'offline';
  if (mode === 'too-large') sync.rejectedRev = state.rev;
  setSyncState(mode, mode === 'locked' ? '请刷新页面以恢复账号会话' :
    mode === 'too-large' ? '云同步上限为 24 MiB' :
    navigator.onLine === false ? '已离线 · 改动保存在本机' : '云同步暂不可用 · 改动保存在本机');
  if (mode === 'locked' && typeof location !== 'undefined') location.reload();
  else if (manual) syncToast(sync.detail);
}

async function initSiteSync() {
  if (!NOTEBOOK_SITE.account) {
    setSyncState('local', '本机保存');
    return;
  }
  sync.available = true;
  sync.baseRev = Number.isSafeInteger(state.syncBaseRev) ? state.syncBaseRev : null;
  sync.enabled = sync.baseRev !== null;
  await pullSiteSync(false);
}

function siteWriteMatchesState(write) {
  return write && write.localRev === state.rev && write.localTime === state.updatedAt;
}

function acknowledgeSiteWrite(result, write) {
  sync.baseRev = result.rev;
  sync.enabled = true;
  sync.paused = false;
  state.syncBaseRev = result.rev;
  if (siteWriteMatchesState(write)) {
    state.updatedAt = result.updatedAt || state.updatedAt;
    state.syncDirty = false;
  } else if (state.syncDirty) {
    sync.pending = true;
  }
  var pending = safeStorage.getJSON(SITE_WRITE_RECEIPT, null);
  if (pending && pending.writeId === write.writeId) safeStorage.remove(SITE_WRITE_RECEIPT);
  persistLocal(true);
  sync.lastSync = result.updatedAt;
  setSyncState('online', '云端版本 ' + result.rev);
}

function siteSyncEditing() {
  if (typeof topOpenDialog === 'function' && topOpenDialog()) return true;
  if (state.activeView === 'notes' && !ui.noteLibrary) return true;
  return typeof examAccessLocked === 'function' && examAccessLocked();
}

function adoptSiteState(remote) {
  if (storageRecoveryBlocked) return false;
  var localPrefs = state.prefs || {};
  remote.state.prefs = Object.assign({}, remote.state.prefs, {
    lastRoute: localPrefs.lastRoute,
    apiNoticeDismissed: localPrefs.apiNoticeDismissed,
    lastBackupAt: localPrefs.lastBackupAt
  });
  ['notifications', 'notifVersion', 'notifBuildId', 'notifUpdateItems'].forEach(function (key) {
    remote.state[key] = state[key];
  });
  adoptRemote(remote, false, true);
  sync.enabled = true;
  sync.lastSync = remote.updatedAt;
  setSyncState('online', '云端版本 ' + remote.rev);
  return true;
}

async function pullSiteSync(manual) {
  if (!sync.available || sync.busy || sync.pulling || storageRecoveryBlocked) return;
  if (sync.paused && !manual) return;
  if (manual) sync.paused = false;
  if (navigator.onLine === false) {
    siteSyncError(new Error('offline'), manual);
    return;
  }
  sync.pulling = true;
  renderSyncStatus();
  try {
    var meta = await siteSyncRequest(true);
    var receipt = safeStorage.getJSON(SITE_WRITE_RECEIPT, null);
    if (receipt && receipt.writeId === meta.writeId && meta.rev === receipt.baseRev + 1) {
      acknowledgeSiteWrite(meta, receipt);
      if (manual) syncToast('已确认云端收到上次同步');
      return;
    }
    if (!meta.rev) {
      // New accounts can sync immediately. Existing unsynced device data still
      // requires confirmation before it becomes the first cloud version.
      if (sync.baseRev === null && !siteSyncHasLocalData()) {
        sync.baseRev = state.syncBaseRev = 0;
        sync.enabled = true;
        persistLocal(true);
      }
      if (sync.baseRev === 0) {
        setSyncState('online', '云同步已开启');
        if (state.syncDirty) schedulePush(50);
      } else {
        setSyncState(sync.enabled ? 'conflict' : 'ready', sync.enabled ? '云端版本已变化' : '可在设置开启');
      }
      if (manual) syncToast('云端还没有保存数据');
      return;
    }
    if (sync.baseRev === meta.rev) {
      sync.enabled = true;
      sync.lastSync = meta.updatedAt;
      if (state.syncDirty && sync.rejectedRev === state.rev) {
        setSyncState('too-large', '云同步上限为 24 MiB');
        if (manual) syncToast(sync.detail);
        return;
      }
      setSyncState('online', '云端版本 ' + meta.rev);
      if (state.syncDirty) schedulePush(50);
      else if (manual) syncToast('已是最新云端版本');
      return;
    }
    var hasLocalEdits = sync.baseRev === null ? siteSyncHasLocalData() : state.syncDirty === true;
    if (hasLocalEdits) {
      setSyncState('conflict', '本机与云端各有改动');
      if (manual) confirmDialog('载入云端数据？', '继续会用云端版本替换本机内容。需要保留本机改动时，请先取消，再选择「导出本机备份」。', async function () {
        if (sync.busy || sync.pulling) return;
        sync.pulling = true;
        var rev = state.rev;
        try {
          var remote = await siteSyncRequest(false);
          if (state.rev !== rev) { syncToast('拉取期间新增了本机改动，请重新确认'); return; }
          if (remote.state && adoptSiteState(remote)) syncToast('已载入云端版本');
        }
        catch (error) { siteSyncError(error, true); }
        finally { sync.pulling = false; }
      });
      return;
    }
    if (!manual && siteSyncEditing()) {
      setSyncState('deferred', '云端有更新 · 编辑完成后自动拉取');
      return;
    }
    var revBeforePull = state.rev;
    var data = await siteSyncRequest(false);
    if (state.rev !== revBeforePull) {
      setSyncState('conflict', '拉取期间新增了本机改动');
      return;
    }
    if (!manual && siteSyncEditing()) {
      setSyncState('deferred', '云端有更新 · 编辑完成后自动拉取');
      return;
    }
    if (data.state && adoptSiteState(data) && manual) syncToast('已载入云端版本');
  } catch (error) {
    siteSyncError(error, manual);
  } finally {
    sync.pulling = false;
    renderSyncStatus();
    if (sync.pending) { sync.pending = false; schedulePush(150); }
  }
}

async function pushSiteSync(manual, confirmedRev) {
  if (!sync.available || storageRecoveryBlocked) {
    if (manual) syncToast('云同步需登录后使用，本机数据仍可保存');
    return;
  }
  if (sync.busy || sync.pulling) {
    sync.pending = true;
    return;
  }
  if (!manual && (!sync.enabled || sync.mode === 'conflict' || sync.mode === 'locked' || !state.syncDirty || sync.rejectedRev === state.rev)) return;
  if (navigator.onLine === false) {
    siteSyncError(new Error('offline'), manual);
    return;
  }
  if (manual && confirmedRev == null && (!sync.enabled || sync.mode === 'conflict')) {
    sync.pulling = true;
    renderSyncStatus();
    try {
      var meta = await siteSyncRequest(true);
      confirmDialog(meta.rev ? '用本机版本更新云端？' : '启用账号云同步？',
        meta.rev
          ? '这会替换云端版本。需要保留云端内容时，请先取消，再选择「导出云端备份」。'
          : '此设备的错题、笔记（含图片）、复习进度和试卷记录将保存到当前登录账号，供其他设备同步。',
        function () { pushSiteSync(true, meta.rev); });
    } catch (error) { siteSyncError(error, true); }
    finally { sync.pulling = false; renderSyncStatus(); }
    return;
  }
  var baseRev = confirmedRev == null ? sync.baseRev : confirmedRev;
  var pending = safeStorage.getJSON(SITE_WRITE_RECEIPT, null);
  var receipt = siteWriteMatchesState(pending) && pending.baseRev === baseRev ? pending :
    { baseRev: baseRev, writeId: crypto.randomUUID(), localRev: state.rev, localTime: state.updatedAt };
  sync.busy = true;
  renderSyncStatus();
  try {
    var snapshot = Object.assign({}, state, { prefs: Object.assign({}, state.prefs) });
    ['apiKey', 'dshToken', 'accessToken', 'syncToken', 'ai', 'sync', 'notifications'].forEach(function (key) { delete snapshot[key]; });
    ['apiKey', 'dshToken', 'accessToken', 'syncToken'].forEach(function (key) { delete snapshot.prefs[key]; });
    var body = JSON.stringify({ baseRev: baseRev, writeId: receipt.writeId, state: snapshot });
    safeStorage.set(SITE_WRITE_RECEIPT, JSON.stringify(receipt), { silent: true });
    var data;
    try { data = await siteSyncRequest(false, body); }
    catch (error) {
      if (error.status && error.status < 500) throw error;
      data = await siteSyncRequest(false, body);
    }
    acknowledgeSiteWrite(data, receipt);
    if (manual) syncToast('已保存到当前账号');
  } catch (error) {
    if (error.status === 409) {
      setSyncState('conflict', '本机与云端各有改动');
      syncToast('云端版本已变化，本机改动已保留。请在设置里处理冲突。');
    } else siteSyncError(error, manual);
  } finally {
    sync.busy = false;
    renderSyncStatus();
    if (sync.pending) { sync.pending = false; schedulePush(150); }
  }
}

async function exportSiteBackup() {
  if (!sync.available || sync.exporting) return;
  sync.exporting = true;
  renderSyncStatus();
  try {
    var remote = await siteSyncRequest(false);
    if (!remote.state) { syncToast('云端还没有可导出的数据'); return; }
    var payload = { app: 'sanke-cuotiben', version: 4, exportedAt: nowIso(), state: remote.state };
    downloadNotebookBackup(new Blob([JSON.stringify(payload)], { type: 'application/json' }),
      '错题本云端备份-v' + remote.rev + '-' + todayStamp() + '.json');
    syncToast('已导出云端版本 ' + remote.rev);
  } catch (error) {
    syncToast(error.status === 401 || error.status === 403 ? '请刷新页面后再导出云端备份' : '云端备份下载失败，请稍后重试');
  } finally {
    sync.exporting = false;
    renderSyncStatus();
  }
}

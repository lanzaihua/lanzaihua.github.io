/* =========================================================
   06-shortlink — 短链接分享 v1.0
   长链接仍是默认路径；短链接只保存已生成的分享 token，不改旧载荷。
   ========================================================= */
var SHORTLINK_DB = 'sanke-shortlink-v1';
var SHORTLINK_STORE = 'shares';
var SHORTLINK_DB_VERSION = 1;
var SHORTLINK_MAX_BYTES = 256 * 1024;
var SHORTLINK_CODE_RE = /^[0-9A-Za-z]{9}$/;
var SHORTLINK_STATUS_LABEL = { active: '有效', expired: '已过期', revoked: '已撤销', not_found: '不存在' };
var SHORTLINK_EXPIRY_PRESETS = [
  { value: '600', label: '10 分钟' },
  { value: '1800', label: '30 分钟' },
  { value: '3600', label: '1 小时' },
  { value: '21600', label: '6 小时' },
  { value: '43200', label: '12 小时' },
  { value: '86400', label: '1 天' },
  { value: '259200', label: '3 天' },
  { value: '432000', label: '5 天' },
  { value: '604800', label: '7 天' },
  { value: '1209600', label: '14 天' },
  { value: '2592000', label: '1 个月' },
  { value: '7776000', label: '3 个月' },
  { value: '15552000', label: '半年' },
  { value: '31536000', label: '1 年' },
  { value: '94608000', label: '3 年' },
  { value: '', label: '永久' },
  { value: 'custom', label: '自定义' }
];
var SHORTLINK_EXPIRY_MIN = 60;
var SHORTLINK_EXPIRY_MAX = 3 * 365 * 24 * 60 * 60;
var shortlinkDbPromise = null;
var shortlinkTurnstilePromise = null;
var shortlinkManager = { status: 'idle', items: [], error: '', refreshing: false };
var shortlinkShare = { step: 'loading', kind: '', id: '', index: null, payload: null, token: '', longUrl: '', record: null, error: '', busy: false, turnstileToken: '', turnstileError: '', expiry: '', customAmount: '30', customUnit: 'minutes', cloudConsent: false };
var shortlinkTurnstileWidget = null;
var shortlinkTurnstileHost = null;

function shortlinkApiBase() {
  var v = (typeof window !== 'undefined' && window.__SHORTLINK_API_BASE__) ? String(window.__SHORTLINK_API_BASE__) : '';
  return v.trim().replace(/\/+$/, '');
}
function shortlinkTurnstileSiteKey() {
  var v = (typeof window !== 'undefined' && window.__SHORTLINK_TURNSTILE_SITE_KEY__) ? String(window.__SHORTLINK_TURNSTILE_SITE_KEY__) : '';
  return v.trim();
}
function shortlinkConfigured() { return !!shortlinkApiBase(); }
function shortlinkError(code, message, status) {
  var e = new Error(message || code || '短链接请求失败');
  e.code = code || 'NETWORK_ERROR';
  e.status = status || 0;
  return e;
}
function shortlinkMessage(error) {
  var code = error && error.code ? error.code : '';
  var map = {
    PAYLOAD_TOO_LARGE: '这份内容超过 256KB，短链接无法保存。请改用「复制长链接」，它只在本地生成。',
    UNSUPPORTED_VERSION: '短链接载荷版本不兼容，请刷新页面后重试。',
    TURNSTILE_FAILED: '人机验证没有通过，请重试；如果一直失败，请改用长链接。',
    RATE_LIMITED: '生成太频繁了，请稍后再试；长链接随时可用。',
    SHARE_NOT_FOUND: '这条短链接不存在，可能已被删除。',
    SHARE_EXPIRED: '这条短链接已经过期。',
    SHARE_REVOKED: '分享者已经撤销了这条短链接。',
    INVALID_OWNER_TOKEN: '撤销密钥不正确，无法撤销。',
    SERVICE_UNAVAILABLE: '短链接服务暂不可用，请稍后再试。',
    NETWORK_ERROR: '网络不可用或短链接服务无法连接。'
  };
  return map[code] || (error && error.message) || '短链接请求失败';
}
function shortlinkEpochSeconds(value) {
  var n = Number(value);
  if (!isFinite(n) || n <= 0) return null;
  return n > 1e12 ? Math.floor(n / 1000) : Math.floor(n);
}
function shortlinkDate(seconds) {
  var n = shortlinkEpochSeconds(seconds);
  if (!n) return '永久';
  try { return formatDate(new Date(n * 1000).toISOString()); }
  catch (e) { return String(seconds); }
}
function shortlinkShortDate(seconds) {
  var n = shortlinkEpochSeconds(seconds);
  if (!n) return '永久';
  try { return formatDate(new Date(n * 1000).toISOString()).slice(0, 16); }
  catch (e) { return String(seconds); }
}

function shortlinkExpiryOptionsHtml(selected) {
  var value = selected == null ? '' : String(selected);
  var found = SHORTLINK_EXPIRY_PRESETS.some(function (p) { return p.value === value; });
  if (!found) value = '';
  return SHORTLINK_EXPIRY_PRESETS.map(function (p) {
    return '<option value="' + attr(p.value) + '"' + (p.value === value ? ' selected' : '') + '>' + esc(p.label) + '</option>';
  }).join('');
}
function shortlinkExpiryCustomUnitHtml(selected) {
  var units = [{ value: 'minutes', label: '分钟' }, { value: 'hours', label: '小时' }, { value: 'days', label: '天' }];
  var unit = selected || 'minutes';
  return units.map(function (u) {
    return '<option value="' + u.value + '"' + (u.value === unit ? ' selected' : '') + '>' + u.label + '</option>';
  }).join('');
}
function shortlinkReadExpiry() {
  var select = qs('#shortlinkExpiry');
  var value = select ? select.value : (shortlinkShare.expiry || '');
  if (value !== 'custom') return { value: value, seconds: value ? Number(value) : null };
  var amountEl = qs('#shortlinkExpiryAmount');
  var unitEl = qs('#shortlinkExpiryUnit');
  var raw = amountEl ? String(amountEl.value || '').trim() : '';
  var amount = Number(raw);
  var unit = unitEl ? unitEl.value : (shortlinkShare.customUnit || 'minutes');
  if (!raw || !isFinite(amount) || Math.floor(amount) !== amount || amount <= 0) {
    return { value: 'custom', error: '自定义有效期请填写大于 0 的整数。' };
  }
  var factor = unit === 'days' ? 86400 : (unit === 'hours' ? 3600 : 60);
  var seconds = amount * factor;
  if (seconds < SHORTLINK_EXPIRY_MIN || seconds > SHORTLINK_EXPIRY_MAX) {
    return { value: 'custom', error: '有效期需在 1 分钟到 3 年之间。' };
  }
  return { value: 'custom', seconds: seconds };
}
function shortlinkExpiryHintText() {
  var choice = shortlinkReadExpiry();
  if (choice.error) return choice.error;
  if (!choice.seconds) return '永久有效，直到你主动撤销。';
  var when = formatDate(new Date((Math.floor(Date.now() / 1000) + choice.seconds) * 1000).toISOString());
  return '将在 ' + when + ' 到期（按本机时间）。';
}
function shortlinkUpdateExpiryUi() {
  var select = qs('#shortlinkExpiry');
  var custom = qs('#shortlinkExpiryCustom');
  var hint = qs('#shortlinkExpiryHint');
  var isCustom = !!(select && select.value === 'custom');
  if (custom) custom.hidden = !isCustom;
  if (hint) {
    var choice = shortlinkReadExpiry();
    hint.textContent = choice.error || (choice.seconds ? '将在 ' + formatDate(new Date((Math.floor(Date.now() / 1000) + choice.seconds) * 1000).toISOString()) + ' 到期（按本机时间）。' : '永久有效，直到你主动撤销。');
    hint.classList.toggle('is-error', !!choice.error);
  }
}

function shortlinkDbOpen() {
  if (shortlinkDbPromise) return shortlinkDbPromise;
  shortlinkDbPromise = new Promise(function (resolve, reject) {
    if (typeof indexedDB === 'undefined') { reject(new Error('当前浏览器不支持 IndexedDB')); return; }
    var req;
    try { req = indexedDB.open(SHORTLINK_DB, SHORTLINK_DB_VERSION); }
    catch (e) { reject(e); return; }
    req.onupgradeneeded = function () {
      var db = req.result;
      if (!db.objectStoreNames.contains(SHORTLINK_STORE)) db.createObjectStore(SHORTLINK_STORE, { keyPath: 'code' });
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error || new Error('短链接记录库打开失败')); };
    req.onblocked = function () { reject(new Error('短链接记录库被其他标签页占用')); };
  });
  shortlinkDbPromise.catch(function () { shortlinkDbPromise = null; });
  return shortlinkDbPromise;
}
function shortlinkDbAll() {
  return shortlinkDbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(SHORTLINK_STORE, 'readonly');
      var req = tx.objectStore(SHORTLINK_STORE).getAll();
      req.onsuccess = function () {
        var rows = (req.result || []).slice().sort(function (a, b) { return Number(b.createdAt) - Number(a.createdAt); });
        resolve(rows);
      };
      req.onerror = function () { reject(req.error || new Error('读取短链接记录失败')); };
    });
  });
}
function shortlinkDbPut(record) {
  return shortlinkDbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(SHORTLINK_STORE, 'readwrite');
      tx.objectStore(SHORTLINK_STORE).put(record);
      tx.oncomplete = function () { resolve(record); };
      tx.onerror = function () { reject(tx.error || new Error('保存短链接记录失败')); };
      tx.onabort = function () { reject(tx.error || new Error('保存短链接记录中止')); };
    });
  });
}
function shortlinkDbGet(code) {
  return shortlinkDbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(SHORTLINK_STORE, 'readonly');
      var req = tx.objectStore(SHORTLINK_STORE).get(code);
      req.onsuccess = function () { resolve(req.result || null); };
      req.onerror = function () { reject(req.error || new Error('读取短链接记录失败')); };
    });
  });
}
function shortlinkDbDelete(code) {
  return shortlinkDbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(SHORTLINK_STORE, 'readwrite');
      tx.objectStore(SHORTLINK_STORE).delete(code);
      tx.oncomplete = function () { resolve(true); };
      tx.onerror = function () { reject(tx.error || new Error('删除短链接记录失败')); };
    });
  });
}

async function shortlinkRequest(path, options, timeoutMs) {
  var base = shortlinkApiBase();
  if (!base) throw shortlinkError('SERVICE_UNAVAILABLE', '短链接服务尚未配置');
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, timeoutMs || 15000);
  var init = Object.assign({ method: 'GET', signal: controller.signal }, options || {});
  init.headers = Object.assign({ 'Accept': 'application/json' }, init.headers || {});
  var res;
  try {
    res = await fetch(base + path, init);
  } catch (e) {
    clearTimeout(timer);
    throw shortlinkError('NETWORK_ERROR', e && e.name === 'AbortError' ? '请求超时' : '网络不可用');
  }
  clearTimeout(timer);
  var body = null;
  try { body = await res.json(); } catch (e) { body = null; }
  if (!res.ok || !body || body.ok !== true) {
    var code = body && body.error && body.error.code ? body.error.code : 'NETWORK_ERROR';
    var msg = body && body.error && body.error.message ? body.error.message : '';
    throw shortlinkError(code, msg, res.status);
  }
  return body.data;
}

async function shortlinkCreate(payloadText, expiresInSeconds, turnstileToken) {
  var bytes = new TextEncoder().encode(String(payloadText || '')).length;
  if (!payloadText) throw shortlinkError('INVALID_REQUEST', '分享载荷为空');
  if (bytes > SHORTLINK_MAX_BYTES) throw shortlinkError('PAYLOAD_TOO_LARGE');
  return await shortlinkRequest('/v1/shares', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      payload: payloadText, payloadVersion: SHARE_VERSION,
      expiresInSeconds: expiresInSeconds == null ? null : Number(expiresInSeconds),
      turnstileToken: turnstileToken || ''
    })
  }, 20000);
}
async function shortlinkGet(code) {
  return await shortlinkRequest('/v1/shares/' + encodeURIComponent(code), { method: 'GET' }, 12000);
}
async function shortlinkStatus(code) {
  return await shortlinkRequest('/v1/shares/' + encodeURIComponent(code) + '/status', { method: 'GET' }, 10000);
}
async function shortlinkRevoke(code, ownerToken) {
  return await shortlinkRequest('/v1/shares/' + encodeURIComponent(code), {
    method: 'DELETE', headers: { Authorization: 'Bearer ' + ownerToken }
  }, 12000);
}
async function shortlinkDecodeToken(token) {
  var text = await shareUnpackText(token);
  var raw;
  try { raw = JSON.parse(text); } catch (e) { throw new Error('分享内容已损坏'); }
  if (!raw || !raw.kind) throw new Error('分享内容缺少类型');
  return shareValidatePayload(raw, raw.kind);
}

function shortlinkEnsureDialog() {
  var dlg = qs('#shortlinkDialog');
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.id = 'shortlinkDialog';
  dlg.className = 'dlg-share';
  dlg.setAttribute('aria-labelledby', 'shortlinkTitle');
  dlg.innerHTML = '<div class="dlg-head"><div class="dlg-head-copy"><p class="dlg-kicker">SHARE LINK</p><h2 class="dlg-title" id="shortlinkTitle">分享</h2></div>' +
    '<button class="icon-btn" data-act="close-dialog" data-dialog="shortlinkDialog" type="button" aria-label="关闭">×</button></div>' +
    '<div class="dlg-body" id="shortlinkBody"></div>';
  document.body.appendChild(dlg);
  return dlg;
}
function shortlinkOpenDialog() {
  var dlg = shortlinkEnsureDialog();
  if (!dlg.open) dlg.showModal();
}
function shortlinkRenderDialog() {
  var body = qs('#shortlinkBody');
  if (!body) return;
  var s = shortlinkShare;
  if (s.step === 'loading') {
    body.innerHTML = '<div class="shortlink-loading" aria-live="polite"><span class="shortlink-spinner" aria-hidden="true"></span><p>正在整理这份分享内容…</p><p class="faint">内容只在本机压缩；此时还没有上传任何数据。</p></div>';
    return;
  }
  if (s.step === 'error') {
    body.innerHTML = '<div class="shortlink-state is-error"><p class="shortlink-state-title">分享还没准备好</p><p class="shortlink-state-text">' + esc(s.error || '未知错误') + '</p>' +
      '<div class="shortlink-actions"><button class="btn" data-act="close-dialog" data-dialog="shortlinkDialog" type="button">关闭</button><button class="btn btn-primary" data-act="shortlink-retry-build" type="button">重试</button></div></div>';
    return;
  }
  if (s.step === 'consent') {
    body.innerHTML = shortlinkConsentHtml(s);
    shortlinkMountTurnstile();
    return;
  }
  if (s.step === 'done') {
    body.innerHTML = shortlinkDoneHtml(s);
    return;
  }
  body.innerHTML = shortlinkChoiceHtml(s);
}

function shortlinkChoiceHtml(s) {
  var configured = shortlinkConfigured();
  var tooLarge = Number(s.tokenBytes || 0) > SHORTLINK_MAX_BYTES;
  var meta = shareKindLabel(s.kind) + ' · ' + shareCleanText(s.payload && s.payload.title || '', 120);
  return '<div class="shortlink-intro"><p class="shortlink-kicker">选择分享方式</p><h3 class="shortlink-heading">' + esc(meta) + '</h3>' +
    '<p class="shortlink-copy">长链接在本地生成，不上传；短链接会先把这份内容保存到 Cloudflare，再把 9 位短码放进网址。</p></div>' +
    '<div class="shortlink-options">' +
      '<section class="shortlink-option"><div class="shortlink-option-head"><span class="shortlink-option-icon" aria-hidden="true">↗</span><div><b>长链接</b><span>本地生成 · 不上传 · 换设备也能看</span></div></div>' +
        '<p>链接较长，但完全离线，适合题目和整份模拟卷。</p><button class="btn btn-primary" data-act="shortlink-copy-long" type="button">复制长链接</button></section>' +
      '<section class="shortlink-option"><div class="shortlink-option-head"><span class="shortlink-option-icon" aria-hidden="true">⌁</span><div><b>短链接</b><span>9 位短码 · 需要上传 · 可撤销</span></div></div>' +
        '<p>内容保存到云端，任何拿到链接的人都能查看；可以设置有效期。</p>' +
        '<button class="btn" data-act="shortlink-consent" type="button"' + (configured && !tooLarge ? '' : ' disabled') + '>生成短链接</button>' +
        (!configured ? '<p class="shortlink-warn">短链接服务尚未配置。部署 Worker 后，把地址写入 <code>SHORTLINK_API_BASE</code> 再重新构建。</p>' : '') +
        (tooLarge ? '<p class="shortlink-warn">这份内容压缩后约 ' + Math.ceil(Number(s.tokenBytes || 0) / 1024) + 'KB，超过短链接 256KB 上限。请改用长链接。</p>' : '') +
      '</section>' +
    '</div>' +
    '<div class="shortlink-foot"><button class="linkish" data-act="shortlink-open-manager" type="button">我的分享</button><span class="faint">只管理这台浏览器创建的短链接</span></div>';
}

function shortlinkConsentHtml(s) {
  return '<div class="shortlink-intro"><p class="shortlink-kicker">云端上传确认</p><h3 class="shortlink-heading">选择有效期，然后确认上传</h3>' +
    '<p class="shortlink-copy">生成短链接需要将本次分享内容上传至 Cloudflare 云端存储。任何获得有效分享链接的人都可能查看该内容。原有长链接分享仍可在本地生成，无需上传数据。</p></div>' +
    '<div class="shortlink-consent-box"><label class="shortlink-check"><input type="checkbox" id="shortlinkCloudConsent"' + (s.cloudConsent ? ' checked' : '') + '> <span>我已了解并同意把本次分享内容上传到云端。</span></label>' +
    '<label class="field"><span>有效期</span><select id="shortlinkExpiry" class="select">' + shortlinkExpiryOptionsHtml(s.expiry) + '</select></label>' +
    '<div class="shortlink-expiry-custom" id="shortlinkExpiryCustom"' + (s.expiry === 'custom' ? '' : ' hidden') + '><label class="field"><span>自定义时长</span><input id="shortlinkExpiryAmount" class="input" type="number" inputmode="numeric" min="1" step="1" value="' + attr(s.customAmount || '30') + '"></label><label class="field"><span>单位</span><select id="shortlinkExpiryUnit" class="select">' + shortlinkExpiryCustomUnitHtml(s.customUnit) + '</select></label></div>' +
    '<p class="shortlink-expiry-hint" id="shortlinkExpiryHint" aria-live="polite">' + esc(shortlinkExpiryHintText()) + '</p>' +
    (shortlinkTurnstileSiteKey() ? '<div class="shortlink-turnstile" id="shortlinkTurnstile"></div>' : '<p class="shortlink-warn">当前没有配置 Turnstile Site Key；如果服务端要求人机验证，生成会被拒绝，请改用长链接。</p>') +
    '</div>' +
    '<div class="shortlink-actions"><button class="btn" data-act="shortlink-back" type="button">取消，用长链接</button><button class="btn btn-primary" data-act="shortlink-create" type="button"' + (s.busy ? ' disabled' : '') + '>' + (s.busy ? '正在生成…' : '确认生成短链接') + '</button></div>' +
    (s.error ? '<p class="shortlink-error" role="alert">' + esc(s.error) + '</p>' : '');
}

function shortlinkDoneHtml(s) {
  var rec = s.record || {};
  return '<div class="shortlink-intro"><p class="shortlink-kicker">短链接已生成</p><h3 class="shortlink-heading">把链接发给同学吧</h3>' +
    '<p class="shortlink-copy">内容已经上传；换设备、换浏览器或未登录都能打开。撤销密钥只保存在这台浏览器，清除浏览数据后将无法撤销。</p></div>' +
    '<label class="field"><span>短链接</span><input id="shortlinkResultUrl" class="input" type="text" readonly value="' + attr(rec.shortUrl || '') + '"></label>' +
    '<p class="shortlink-expiry-hint">' + (rec.expiresAt ? '有效期至 ' + esc(shortlinkDate(rec.expiresAt)) + '，过期后自动失效。' : '永久有效，直到你主动撤销。') + '</p>' +
    '<div class="shortlink-actions"><button class="btn btn-primary" data-act="shortlink-copy-url" type="button">复制短链接</button>' +
      '<button class="btn" data-act="shortlink-copy-token" type="button">复制撤销密钥</button>' +
      '<button class="btn" data-act="shortlink-export" type="button">导出撤销信息</button></div>' +
    '<div class="shortlink-key"><span class="shortlink-key-label">撤销密钥</span><code id="shortlinkOwnerToken">' + esc(rec.ownerToken || '') + '</code><p class="faint">不要把它发到公开群聊；只用于撤销这条分享。</p></div>' +
    '<div class="shortlink-foot"><button class="linkish" data-act="shortlink-open-manager" type="button">打开我的分享</button><button class="linkish" data-act="close-dialog" data-dialog="shortlinkDialog" type="button">完成</button></div>';
}

function shortlinkDownloadRecord(rec) {
  var text = '四科错题本 · 短链接撤销信息\n\n' +
    '短链接：' + (rec.shortUrl || '') + '\n' +
    '短码：' + (rec.code || '') + '\n' +
    '撤销密钥：' + (rec.ownerToken || '') + '\n' +
    '创建时间：' + shortlinkDate(rec.createdAt) + '\n' +
    '有效期：' + (rec.expiresAt ? shortlinkDate(rec.expiresAt) : '永久') + '\n\n' +
    '请妥善保存。清除浏览器数据后，若没有这份备份，将无法撤销该链接。\n';
  var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'shortlink-' + (rec.code || 'share') + '-owner-token.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function shortlinkLoadTurnstile() {
  if (!shortlinkTurnstileSiteKey()) return Promise.resolve(false);
  if (window.turnstile) return Promise.resolve(true);
  if (shortlinkTurnstilePromise) return shortlinkTurnstilePromise;
  shortlinkTurnstilePromise = new Promise(function (resolve) {
    var script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = function () { resolve(!!window.turnstile); };
    script.onerror = function () { resolve(false); };
    document.head.appendChild(script);
  });
  return shortlinkTurnstilePromise;
}
async function shortlinkMountTurnstile() {
  var siteKey = shortlinkTurnstileSiteKey();
  if (!siteKey) return;
  var host = qs('#shortlinkTurnstile');
  if (!host) return;
  if (shortlinkTurnstileHost === host && shortlinkTurnstileWidget !== null) return;
  if (shortlinkTurnstileWidget !== null && window.turnstile && typeof window.turnstile.remove === 'function') {
    try { window.turnstile.remove(shortlinkTurnstileWidget); } catch (e) {}
    shortlinkTurnstileWidget = null;
  }
  shortlinkTurnstileHost = host;
  host.innerHTML = '';
  var ok = await shortlinkLoadTurnstile();
  if (!ok) {
    shortlinkShare.turnstileError = '人机验证脚本没有加载成功，请检查网络或改用长链接。';
    host.innerHTML = '<p class="shortlink-error" role="alert">' + esc(shortlinkShare.turnstileError) + '</p>';
    return;
  }
  try {
    shortlinkTurnstileWidget = window.turnstile.render(host, {
      sitekey: siteKey,
      callback: function (token) { shortlinkShare.turnstileToken = token; shortlinkShare.turnstileError = ''; },
      'error-callback': function () { shortlinkShare.turnstileError = '人机验证失败，请重试。'; },
      'expired-callback': function () { shortlinkShare.turnstileToken = ''; }
    });
  } catch (e) {
    shortlinkTurnstileWidget = null;
    shortlinkTurnstileHost = null;
    host.innerHTML = '<p class="shortlink-error" role="alert">人机验证初始化失败，请改用长链接。</p>';
  }
}

async function shortlinkOpenShare(kind, id, index) {
  shortlinkShare = { step: 'loading', kind: kind, id: id, index: index, payload: null, token: '', tokenBytes: 0, longUrl: '', record: null, error: '', busy: false, turnstileToken: '', turnstileError: '', expiry: '', customAmount: '30', customUnit: 'minutes', cloudConsent: false };
  shortlinkOpenDialog();
  shortlinkRenderDialog();
  try {
    var payload = await shareBuildPayload(kind, id, index);
    var token = await shareEncodePayload(payload);
    var longUrl = shareUrl(kind, token);
    if (!longUrl) throw new Error('当前是本机文件，链接只能在当前电脑打开；请从线上站点分享');
    shortlinkShare.payload = payload;
    shortlinkShare.token = token;
    shortlinkShare.tokenBytes = new TextEncoder().encode(token).length;
    shortlinkShare.longUrl = longUrl;
    shortlinkShare.step = 'choose';
    shortlinkRenderDialog();
  } catch (e) {
    shortlinkShare.step = 'error';
    shortlinkShare.error = e && e.message ? e.message : '分享内容生成失败';
    shortlinkRenderDialog();
  }
}

async function shortlinkCopyLong() {
  var s = shortlinkShare;
  if (!s.longUrl) { toast('长链接还没有生成'); return; }
  copyPlain(s.longUrl, function () {
    var size = Math.round(s.longUrl.length / 1024);
    toast(size > 120 ? '长链接已复制（约 ' + size + ' KB），请用邮件或文件完整发送' : '长链接已复制，完全在本机生成，没有上传');
  });
}

async function shortlinkCreateCurrent() {
  var s = shortlinkShare;
  var checkbox = qs('#shortlinkCloudConsent');
  if (!checkbox || !checkbox.checked) { shortlinkShare.error = '请先勾选同意上传本次分享内容。'; shortlinkRenderDialog(); return; }
  if (s.busy) return;
  var choice = shortlinkReadExpiry();
  if (choice.error) { shortlinkShare.error = choice.error; shortlinkRenderDialog(); return; }
  if (shortlinkTurnstileSiteKey() && !s.turnstileToken) {
    shortlinkShare.error = s.turnstileError || '请先完成人机验证。';
    shortlinkRenderDialog();
    return;
  }
  var expiry = choice.seconds || null;
  shortlinkShare.busy = true;
  shortlinkShare.error = '';
  shortlinkShare.cloudConsent = true;
  var btn = qs('[data-act="shortlink-create"]');
  if (btn) { btn.disabled = true; btn.textContent = '正在生成…'; }
  try {
    var data = await shortlinkCreate(s.token, expiry, s.turnstileToken);
    var record = {
      code: data.code, shortUrl: data.shortUrl, ownerToken: data.ownerToken,
      createdAt: data.createdAt, expiresAt: data.expiresAt || null,
      status: 'active', kind: s.kind, title: (s.payload && s.payload.title) || '',
      label: shareKindLabel(s.kind), lastCheckedAt: Date.now()
    };
    try { await shortlinkDbPut(record); }
    catch (e) {
      shortlinkShare.busy = false;
      shortlinkShare.step = 'done';
      shortlinkShare.record = record;
      shortlinkRenderDialog();
      toast('短链接已生成，但本机记录没有保存；请现在复制撤销密钥');
      return;
    }
    shortlinkShare.busy = false;
    shortlinkShare.step = 'done';
    shortlinkShare.record = record;
    shortlinkRenderDialog();
    toast('短链接已生成，换设备也能打开');
  } catch (e) {
    shortlinkShare.busy = false;
    shortlinkShare.error = shortlinkMessage(e);
    shortlinkRenderDialog();
  }
}

function shortlinkOpenManager() {
  qsa('dialog[open]').forEach(function (d) { try { d.close(); } catch (e) { /* already closed */ } });
  if (document.body && document.body.classList) document.body.classList.remove('share-mode');
  location.hash = '#/shares';
}

async function shortlinkManagerLoad(force) {
  if (shortlinkManager.status === 'loading') return;
  shortlinkManager.status = 'loading';
  if (state.activeView === 'shares' && typeof render === 'function') render();
  try {
    shortlinkManager.items = await shortlinkDbAll();
    shortlinkManager.status = 'ready';
    shortlinkManager.error = '';
  } catch (e) {
    shortlinkManager.status = 'error';
    shortlinkManager.error = e && e.message ? e.message : '短链接记录读取失败';
  }
  if (state.activeView === 'shares' && typeof render === 'function') render();
  if (force !== false) shortlinkRefreshStatuses();
}

async function shortlinkRefreshStatuses() {
  if (shortlinkManager.refreshing || !shortlinkConfigured()) return;
  shortlinkManager.refreshing = true;
  // 每条都回源核对：本地缓存的 expired/not_found 可能来自一次网络故障或旧后端，
  // 不能因为缓存是终态就永远不再检查，否则未到期的链接会一直显示失效。
  var items = shortlinkManager.items.slice(0, 30);
  var changed = false;
  for (var i = 0; i < items.length; i++) {
    var rec = items[i];
    if (!rec || !rec.code || rec.status === 'revoked') continue;
    try {
      var st = await shortlinkStatus(rec.code);
      if (st && st.status) {
        var nextStatus = st.status;
        var nextExpires = st.expiresAt == null ? rec.expiresAt : st.expiresAt;
        if (nextStatus !== rec.status || nextExpires !== rec.expiresAt) {
          rec.status = nextStatus;
          rec.expiresAt = nextExpires || null;
          rec.lastCheckedAt = Date.now();
          try { await shortlinkDbPut(rec); } catch (e) { /* 状态只是展示 */ }
          changed = true;
        } else if (!rec.lastCheckedAt) {
          rec.lastCheckedAt = Date.now();
          changed = true;
        }
      }
    } catch (e) { /* 离线或服务故障时保留本地状态，绝不把错误当成过期 */ }
  }
  shortlinkManager.refreshing = false;
  if (changed && state.activeView === 'shares' && typeof render === 'function') render();
}

function shortlinkSafeUrl(url, code) {
  var u = String(url || '');
  if (/^https?:\/\//i.test(u)) return u;
  return '#/s/' + encodeURIComponent(String(code || ''));
}
function shortlinkStatusClass(status) {
  return status === 'active' ? 'is-active' : (status === 'revoked' ? 'is-revoked' : (status === 'expired' ? 'is-expired' : 'is-missing'));
}
function shortlinkManagerHtml() {
  if (shortlinkManager.status === 'error') {
    return '<section class="shortlink-page"><div class="shortlink-state is-error"><p class="shortlink-state-title">我的分享打不开</p><p class="shortlink-state-text">' + esc(shortlinkManager.error) + '</p><button class="btn" data-act="shortlink-manager-retry" type="button">重试</button></div></section>';
  }
  if (shortlinkManager.status === 'loading') {
    return '<section class="shortlink-page"><div class="shortlink-loading" aria-live="polite"><span class="shortlink-spinner" aria-hidden="true"></span><p>正在读取本机短链接记录…</p></div></section>';
  }
  var rows = shortlinkManager.items;
  var head = '<header class="page-head shortlink-page-head"><div><p class="page-eyebrow">SHORTLINKS · LOCAL RECORDS</p><h1 class="page-title">我的分享</h1><p class="page-sub">只列出这台浏览器创建并保存了撤销密钥的短链接；不会读取其他人的分享。</p></div>' +
    '<div class="page-actions"><button class="btn" data-act="shortlink-manager-refresh" type="button">刷新状态</button><button class="btn" data-act="shortlink-open-share-demo" type="button">去题库挑一道</button></div></header>';
  if (!rows.length) {
    return '<section class="shortlink-page">' + head + '<div class="empty-state"><p class="es-title">还没有短链接</p><p class="es-text">在题库、错题、模板、模拟卷或笔记里点「分享 / 复制链接」，选择「短链接」并确认上传后，记录会出现在这里。</p></div></section>';
  }
  var list = rows.map(function (rec) {
    var active = rec.status === 'active';
    return '<article class="shortlink-record"><div class="shortlink-record-main"><div class="shortlink-record-top"><code class="shortlink-code">' + esc(rec.code) + '</code>' +
      '<span class="shortlink-status ' + shortlinkStatusClass(rec.status) + '">' + esc(SHORTLINK_STATUS_LABEL[rec.status] || rec.status || '未知') + '</span></div>' +
      '<a class="shortlink-url" href="' + attr(shortlinkSafeUrl(rec.shortUrl, rec.code)) + '" target="_blank" rel="noopener">' + esc(shortlinkSafeUrl(rec.shortUrl, rec.code)) + '</a>' +
      '<p class="shortlink-record-meta">' + esc(rec.label || '分享') + (rec.title ? ' · ' + esc(rec.title) : '') + '<span>创建 ' + esc(shortlinkShortDate(rec.createdAt)) + ' · ' + (rec.expiresAt ? '到期 ' + esc(shortlinkShortDate(rec.expiresAt)) : '永久') + '</span></p></div>' +
      '<div class="shortlink-record-actions">' +
        '<button class="btn btn-xs" data-act="shortlink-copy-record" data-code="' + attr(rec.code) + '" type="button">复制链接</button>' +
        '<button class="btn btn-xs" data-act="shortlink-open-record" data-code="' + attr(rec.code) + '" type="button">查看</button>' +
        '<button class="btn btn-xs" data-act="shortlink-export-record" data-code="' + attr(rec.code) + '" type="button">导出密钥</button>' +
        (active ? '<button class="btn btn-xs btn-danger" data-act="shortlink-revoke-record" data-code="' + attr(rec.code) + '" type="button">撤销</button>' : '') +
        '<button class="btn btn-xs" data-act="shortlink-delete-record" data-code="' + attr(rec.code) + '" type="button">移除记录</button>' +
      '</div></article>';
  }).join('');
  return '<section class="shortlink-page">' + head + '<div class="shortlink-records">' + list + '</div>' +
    '<p class="shortlink-note">短链接内容保存在 Cloudflare；撤销后立即清空云端载荷，本机记录只保留状态。清除浏览器数据会同时丢失撤销密钥。</p></section>';
}

function shortlinkRecordByCode(code) {
  return shortlinkManager.items.filter(function (x) { return x.code === code; })[0] || null;
}
function shortlinkCopyRecord(code) {
  var rec = shortlinkRecordByCode(code);
  if (!rec) { toast('记录不存在'); return; }
  copyPlain(rec.shortUrl, function () { toast('短链接已复制'); });
}
function shortlinkOpenRecord(code) {
  location.hash = '#/s/' + code;
}
function shortlinkExportRecord(code) {
  var rec = shortlinkRecordByCode(code);
  if (!rec) { toast('记录不存在'); return; }
  shortlinkDownloadRecord(rec);
}
function shortlinkDeleteRecord(code) {
  var rec = shortlinkRecordByCode(code);
  if (!rec) return;
  confirmDialog('移除这条本机记录？', '只删除本机保存的链接和撤销密钥，不会自动撤销云端分享。请先撤销，或确认不再需要管理它。', async function () {
    try {
      await shortlinkDbDelete(code);
      shortlinkManager.items = shortlinkManager.items.filter(function (x) { return x.code !== code; });
      render();
      toast('本机记录已移除');
    } catch (e) { toast('移除失败：' + (e && e.message ? e.message : '未知错误')); }
  }, false, '移除记录');
}
function shortlinkRevokeRecord(code) {
  var rec = shortlinkRecordByCode(code);
  if (!rec) return;
  if (!rec.ownerToken) { toast('这条记录没有撤销密钥，无法撤销'); return; }
  confirmDialog('撤销这条短链接？', '撤销后任何设备都无法再读取其中的内容，云端载荷会立即清空。此操作不可撤销。', async function () {
    try {
      await shortlinkRevoke(rec.code, rec.ownerToken);
      rec.status = 'revoked';
      rec.lastCheckedAt = Date.now();
      try { await shortlinkDbPut(rec); } catch (e) { /* 展示状态仍更新 */ }
      render();
      toast('分享已撤销');
    } catch (e) { toast('撤销失败：' + shortlinkMessage(e)); }
  }, true, '确认撤销');
}

async function shortlinkLoad(code) {
  var seq = (shortlinkLoad.seq || 0) + 1;
  shortlinkLoad.seq = seq;
  document.body.classList.add('share-mode');
  document.title = '正在打开短链接 · 四科错题本';
  if (state.activeView !== 'share') state.activeView = 'share';
  shareView = { status: 'loading', kind: '', payload: null, error: '', seq: seq, retryCode: '' };
  if (typeof render === 'function') render();
  try {
    if (!SHORTLINK_CODE_RE.test(code)) throw new Error('短码格式不正确');
    if (!shortlinkConfigured()) throw new Error('短链接服务尚未配置，无法打开这条分享');
    var data = await shortlinkGet(code);
    if (seq !== shortlinkLoad.seq) return;
    var payload = await shortlinkDecodeToken(data.payload);
    if (seq !== shortlinkLoad.seq) return;
    payload.shortCode = code;
    shareView = { status: 'ready', kind: payload.kind, payload: payload, error: '', seq: seq, retryCode: code };
    document.title = payload.title + ' · 四科错题本';
    if (typeof render === 'function') render();
  } catch (e) {
    if (seq !== shortlinkLoad.seq) return;
    shareView = { status: 'error', kind: '', payload: null, error: shortlinkMessage(e) || (e && e.message) || '短链接无法打开', seq: seq, retryCode: code };
    document.title = '短链接无法打开 · 四科错题本';
    if (typeof render === 'function') render();
  }
}

function shortlinkRetryBuild() {
  var s = shortlinkShare;
  if (!s.kind) { toast('没有可重试的分享'); return; }
  shortlinkOpenShare(s.kind, s.id, s.index);
}

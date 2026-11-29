'use strict';
/* 07-figure — 内置图形板：坐标平面、函数图像、几何对象、只读渲染与图形题。
   数据只存 JSON（不含 HTML），渲染走 SVG；不执行用户输入的脚本。 */
var FIGURE_VERSION = 1;
var FIGURE_MAX_OBJECTS = 80;
var FIGURE_MAX_POINTS = 60;
var FIGURE_COLORS = ['#a14b2e', '#2f6f62', '#3f5f9e', '#8a5a2b', '#7a4a7e', '#3d6b3a'];
var figureEditor = null;
var figureSeq = 0;

function figureUid(prefix) {
  figureSeq += 1;
  return String(prefix || 'o') + figureSeq;
}
function figureClone(x) {
  try { return JSON.parse(JSON.stringify(x)); } catch (e) { return null; }
}
function figureNum(v, fallback) {
  var n = Number(v);
  return isFinite(n) ? n : fallback;
}
function figureEscape(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function figureSafeFill(v, fallback) {
  var s = String(v == null ? '' : v).trim();
  if (/^#[0-9a-fA-F]{3,4}$/.test(s) || /^#[0-9a-fA-F]{6}$/.test(s) || /^#[0-9a-fA-F]{8}$/.test(s)) return s;
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/.test(s)) return s;
  return fallback;
}
function figureDefaultView() {
  return { xmin: -6, xmax: 6, ymin: -4, ymax: 4 };
}
function figureNormalizeView(v) {
  var out = figureDefaultView();
  if (!v || typeof v !== 'object') return out;
  out.xmin = figureNum(v.xmin, out.xmin);
  out.xmax = figureNum(v.xmax, out.xmax);
  out.ymin = figureNum(v.ymin, out.ymin);
  out.ymax = figureNum(v.ymax, out.ymax);
  if (!(out.xmax > out.xmin)) { out.xmin = -6; out.xmax = 6; }
  if (!(out.ymax > out.ymin)) { out.ymin = -4; out.ymax = 4; }
  var span = Math.max(out.xmax - out.xmin, out.ymax - out.ymin);
  if (span > 400) {
    var cx = (out.xmin + out.xmax) / 2, cy = (out.ymin + out.ymax) / 2;
    out.xmin = cx - 200; out.xmax = cx + 200; out.ymin = cy - 200; out.ymax = cy + 200;
  }
  return out;
}
function figureNormalize(spec) {
  var s = spec && typeof spec === 'object' ? figureClone(spec) : {};
  s = s && typeof s === 'object' ? s : {};
  s.v = FIGURE_VERSION;
  s.view = figureNormalizeView(s.view);
  s.grid = s.grid !== false;
  s.axes = s.axes !== false;
  s.caption = String(s.caption || '').slice(0, 80);
  s.objects = Array.isArray(s.objects) ? s.objects.slice(0, FIGURE_MAX_OBJECTS) : [];
  s.objects = s.objects.map(function (o) {
    var x = o && typeof o === 'object' ? figureClone(o) : null;
    if (!x || !x.kind) return null;
    x.id = String(x.id || figureUid('o')).slice(0, 32);
    x.color = /^#[0-9a-fA-F]{6}$/.test(String(x.color || '')) ? String(x.color) : FIGURE_COLORS[0];
    x.label = String(x.label || '').slice(0, 24);
    x.width = Math.max(1, Math.min(6, figureNum(x.width, 2)));
    if (x.fill != null) {
      var fill = figureSafeFill(x.fill, '');
      if (fill) x.fill = fill; else delete x.fill;
    }
    if (x.kind === 'polygon' || x.kind === 'area') {
      x.points = (Array.isArray(x.points) ? x.points : []).slice(0, FIGURE_MAX_POINTS).map(function (p) {
        return [figureNum(p && p[0], 0), figureNum(p && p[1], 0)];
      });
    }
    return x;
  }).filter(Boolean);
  return s;
}
function figureDefaultSpec() {
  return figureNormalize({ view: figureDefaultView(), grid: true, axes: true, objects: [] });
}
function figureForBank(id, slot) {
  var map = typeof window !== 'undefined' && window.__BANK_FIGURES__ ? window.__BANK_FIGURES__ : null;
  var row = map && map[String(id || '')];
  if (!row) return null;
  var spec = row[slot === 'solution' ? 'solution' : 'question'];
  return spec ? figureNormalize(spec) : null;
}
function figureBankHtml(id, slot) {
  var f = figureForBank(id, slot);
  return f ? figureHtml(f, { className: 'figure-bank' }) : '';
}
var FIGURE_BLOCK_LABEL = { original: '题目', standard: '标准解答', analysis: '详细解析', answer: '答案' };
function figureEditorListHtml(list) {
  list = Array.isArray(list) ? list.filter(function (a) { return a && a.figure; }) : [];
  if (!list.length) return '<p class="faint" style="font-size:11.5px">还没有图形。选好内容块后点「插入图形」，在图形板里画点、线、圆或函数曲线。</p>';
  return list.map(function (a) {
    var label = a.label || (FIGURE_BLOCK_LABEL[a.block] || '图形');
    return '<div class="editor-figure" data-figure-id="' + attr(a.id || '') + '">' +
      figureHtml(a.figure, { className: 'figure-entry-preview' }) +
      '<div class="editor-figure-bar"><span>' + esc(label) + '</span>' +
      '<button class="icon-mini" data-act="remove-entry-figure" data-figure-id="' + attr(a.id || '') + '" type="button" title="删除图形" aria-label="删除图形">×</button></div>' +
    '</div>';
  }).join('');
}
function figureEditorExisting(dlg) {
  var out = [];
  try {
    var att = document.getElementById('f-attachments');
    var list = att ? JSON.parse(att.value || '[]') : [];
    if (Array.isArray(list)) out = out.concat(list.filter(function (a) { return a && a.figure; }));
  } catch (err) { /* 旧数据损坏时只显示本次新图 */ }
  return out.concat((dlg && dlg._newFigures) || []);
}
function figureRefreshEditorList(dlg) {
  var box = document.getElementById('f-figures-list');
  if (box) box.innerHTML = figureEditorListHtml(figureEditorExisting(dlg));
}
function figureInsertEntry(block) {
  var dlg = document.getElementById('editor');
  if (!dlg || typeof figureOpenEditor !== 'function') return;
  var key = block || (document.getElementById('f-figure-block') || {}).value || 'original';
  figureOpenEditor(null, {
    title: '为「' + (FIGURE_BLOCK_LABEL[key] || '内容') + '」画图',
    onSave: function (spec) {
      dlg._newFigures = dlg._newFigures || [];
      dlg._newFigures.push({ id: 'fig-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), label: FIGURE_BLOCK_LABEL[key] || '图形', block: key, figure: spec });
      figureRefreshEditorList(dlg);
      toast('图形已插入「' + (FIGURE_BLOCK_LABEL[key] || '内容') + '」，保存错题后生效');
    }
  });
}
function figureRemoveEntry(id) {
  var dlg = document.getElementById('editor');
  if (!dlg || !id) return;
  dlg._newFigures = (dlg._newFigures || []).filter(function (f) { return f.id !== id; });
  var att = document.getElementById('f-attachments');
  if (att) {
    try {
      var list = JSON.parse(att.value || '[]');
      if (Array.isArray(list)) att.value = JSON.stringify(list.filter(function (a) { return !(a && a.id === id); }));
    } catch (err) { /* ignore */ }
  }
  figureRefreshEditorList(dlg);
}
function figureFromEntry(e, blockKey) {
  var list = e && Array.isArray(e.attachments) ? e.attachments : [];
  var a = list.filter(function (x) { return x && x.figure && String(x.block || '') === String(blockKey || ''); })[0];
  return a ? figureNormalize(a.figure) : null;
}

/* ---------- 表达式：只允许数字、x、常数、四则、乘方与白名单函数 ---------- */
var FIGURE_FUNCS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: function (x) { return 1 / Math.tan(x); },
  sec: function (x) { return 1 / Math.cos(x); }, csc: function (x) { return 1 / Math.sin(x); },
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  ln: Math.log, log: function (x) { return Math.log(x) / Math.LN10; }, lg: function (x) { return Math.log(x) / Math.LN10; },
  exp: Math.exp, sqrt: Math.sqrt, abs: Math.abs, sign: Math.sign,
  floor: Math.floor, ceil: Math.ceil, round: Math.round
};
function figureTokenize(src) {
  var s = String(src || '').replace(/\u2212/g, '-').replace(/\u00d7/g, '*').replace(/\u00f7/g, '/').replace(/\s+/g, '');
  if (!s) throw new Error('表达式为空');
  var re = /([0-9]+(?:\.[0-9]+)?|\.[0-9]+|[A-Za-z]+|\*\*|[-+*/^(),])/g;
  var out = [], m, last = 0;
  while ((m = re.exec(s))) {
    if (m.index !== last) throw new Error('含不支持的字符');
    out.push(m[1]); last = re.lastIndex;
  }
  if (last !== s.length) throw new Error('含不支持的字符');
  return out;
}
function figureCompile(expr) {
  var tokens = figureTokenize(expr), pos = 0;
  function peek() { return tokens[pos]; }
  function take() { return tokens[pos++]; }
  function primary() {
    var t = take();
    if (t == null) throw new Error('表达式不完整');
    if (t === '(') { var v = expression(); if (take() !== ')') throw new Error('括号不匹配'); return v; }
    if (t === '-') { var neg = primary(); return function (x) { return -neg(x); }; }
    if (t === '+') return primary();
    if (/^[0-9.]/.test(t)) { var n = Number(t); return function () { return n; }; }
    if (/^[A-Za-z]+$/.test(t)) {
      var low = t.toLowerCase();
      if (low === 'x') return function (x) { return x; };
      if (low === 'pi') return function () { return Math.PI; };
      if (low === 'e') return function () { return Math.E; };
      if (FIGURE_FUNCS[low]) {
        if (take() !== '(') throw new Error('函数要带括号：' + low + '(x)');
        var arg = expression();
        if (take() !== ')') throw new Error('函数括号不匹配');
        var fn = FIGURE_FUNCS[low];
        return function (x) { return fn(arg(x)); };
      }
      throw new Error('不认识的名称：' + t);
    }
    throw new Error('无法解析：' + t);
  }
  function power() {
    var base = primary();
    if (peek() === '^' || peek() === '**') { take(); var ex = unary(); return function (x) { return Math.pow(base(x), ex(x)); }; }
    return base;
  }
  function unary() {
    if (peek() === '-') { take(); var f = unary(); return function (x) { return -f(x); }; }
    if (peek() === '+') { take(); return unary(); }
    return power();
  }
  function term() {
    var f = unary();
    while (peek() === '*' || peek() === '/') {
      var op = take(), g = unary();
      f = op === '*' ? (function (a, b) { return function (x) { return a(x) * b(x); }; })(f, g) : (function (a, b) { return function (x) { return a(x) / b(x); }; })(f, g);
    }
    // 隐式乘法：2x、2(x+1)、(x+1)(x-1)、x sin(x)
    while (peek() != null && /^(?:[0-9.(]|[A-Za-z]+$)/.test(peek()) && !/^(?:pi|e)$/i.test(peek() || '') ? true : (peek() === '(')) {
      var g2 = unary();
      f = (function (a, b) { return function (x) { return a(x) * b(x); }; })(f, g2);
    }
    return f;
  }
  function expression() {
    var f = term();
    while (peek() === '+' || peek() === '-') {
      var op = take(), g = term();
      f = op === '+' ? (function (a, b) { return function (x) { return a(x) + b(x); }; })(f, g) : (function (a, b) { return function (x) { return a(x) - b(x); }; })(f, g);
    }
    return f;
  }
  var fn = expression();
  if (pos < tokens.length) throw new Error('有多余内容：' + tokens.slice(pos).join(''));
  return fn;
}
function figureEval(expr, x) {
  try { var fn = figureCompile(expr); var y = fn(x); return isFinite(y) ? y : NaN; } catch (e) { return NaN; }
}

/* ---------- SVG 渲染 ---------- */
function figureNiceStep(span) {
  var raw = Math.abs(span) / 8;
  var exp = Math.floor(Math.log(raw) / Math.LN10);
  var base = Math.pow(10, exp);
  var n = raw / base;
  var step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * base;
}
function figureProject(spec, w, h, pad) {
  pad = pad || { l: 36, r: 18, t: 18, b: 34 };
  var v = spec.view, pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
  var s = Math.min(pw / (v.xmax - v.xmin), ph / (v.ymax - v.ymin));
  var ox = pad.l + (pw - (v.xmax - v.xmin) * s) / 2;
  var oy = pad.t + (ph - (v.ymax - v.ymin) * s) / 2;
  return {
    s: s, x: function (x) { return ox + (x - v.xmin) * s; }, y: function (y) { return oy + (v.ymax - y) * s; },
    ix: function (px) { return v.xmin + (px - ox) / s; }, iy: function (py) { return v.ymax - (py - oy) / s; },
    clampY: function (y) { return Math.max(pad.t - 2, Math.min(h - pad.b + 2, y)); }
  };
}
function figureLinePath(pr, x1, y1, x2, y2, v) {
  var dx = x2 - x1, dy = y2 - y1;
  if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) return '';
  var t = [];
  if (Math.abs(dx) > 1e-9) {
    t.push((v.xmin - x1) / dx); t.push((v.xmax - x1) / dx);
  }
  if (Math.abs(dy) > 1e-9) {
    t.push((v.ymin - y1) / dy); t.push((v.ymax - y1) / dy);
  }
  var pts = t.filter(function (k) { return isFinite(k); }).map(function (k) { return [x1 + k * dx, y1 + k * dy]; })
    .filter(function (p) { return p[0] >= v.xmin - 1e-7 && p[0] <= v.xmax + 1e-7 && p[1] >= v.ymin - 1e-7 && p[1] <= v.ymax + 1e-7; });
  if (pts.length < 2) return '';
  return 'M' + pr.x(pts[0][0]).toFixed(2) + ' ' + pr.y(pts[0][1]).toFixed(2) + 'L' + pr.x(pts[1][0]).toFixed(2) + ' ' + pr.y(pts[1][1]).toFixed(2);
}
function figureFunctionPath(pr, v, expr, domain, h, w) {
  var a = Array.isArray(domain) && isFinite(domain[0]) ? domain[0] : v.xmin;
  var b = Array.isArray(domain) && isFinite(domain[1]) ? domain[1] : v.xmax;
  a = Math.max(a, v.xmin); b = Math.min(b, v.xmax);
  if (!(b > a)) return '';
  var fn;
  try { fn = figureCompile(expr); } catch (e) { return ''; }
  var n = Math.max(240, Math.min(1400, Math.round((b - a) * 80)));
  var d = '', run = false, prevPy = null;
  for (var i = 0; i <= n; i++) {
    var x = a + (b - a) * i / n;
    var y;
    try { y = fn(x); } catch (e2) { y = NaN; }
    if (!isFinite(y) || Math.abs(y) > 1e6) { run = false; prevPy = null; continue; }
    var px = pr.x(x), py = pr.y(y);
    if (py < -2000 || py > h + 2000) { run = false; prevPy = null; continue; }
    if (prevPy != null && Math.abs(py - prevPy) > h * 1.4) run = false;
    d += (run ? 'L' : 'M') + px.toFixed(2) + ' ' + py.toFixed(2);
    run = true; prevPy = py;
  }
  return d;
}
function figureArrowDefs() {
  return '<defs><marker id="figArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="currentColor"/></marker></defs>';
}
function figureSvg(spec, opts) {
  opts = opts || {};
  var s = figureNormalize(spec);
  var w = Math.max(240, figureNum(opts.width, 720));
  var h = Math.max(160, figureNum(opts.height, 480));
  var pr = figureProject(s, w, h);
  var v = s.view;
  var out = [];
  out.push('<svg class="figure-svg" viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="' + figureEscape(s.caption || '数学图形') + '" xmlns="http://www.w3.org/2000/svg">');
  out.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#fbf8f1"/>');
  var clipId = 'figClip' + (++figureSeq);
  out.push('<clipPath id="' + clipId + '"><rect x="0" y="0" width="' + w + '" height="' + h + '"/></clipPath>');
  if (s.grid) {
    var stepX = figureNiceStep(v.xmax - v.xmin), stepY = figureNiceStep(v.ymax - v.ymin);
    var gx0 = Math.ceil(v.xmin / stepX) * stepX, gy0 = Math.ceil(v.ymin / stepY) * stepY;
    var gl = [];
    for (var gx = gx0; gx <= v.xmax + 1e-9; gx += stepX) {
      var sx = pr.x(gx).toFixed(2);
      gl.push('<line x1="' + sx + '" y1="' + pr.y(v.ymax).toFixed(2) + '" x2="' + sx + '" y2="' + pr.y(v.ymin).toFixed(2) + '" stroke="' + (Math.abs(gx) < 1e-9 ? '#d8cfc0' : '#e9e2d6') + '" stroke-width="' + (Math.abs(gx) < 1e-9 ? 1.2 : 1) + '"/>');
    }
    for (var gy = gy0; gy <= v.ymax + 1e-9; gy += stepY) {
      var sy = pr.y(gy).toFixed(2);
      gl.push('<line x1="' + pr.x(v.xmin).toFixed(2) + '" y1="' + sy + '" x2="' + pr.x(v.xmax).toFixed(2) + '" y2="' + sy + '" stroke="' + (Math.abs(gy) < 1e-9 ? '#d8cfc0' : '#e9e2d6') + '" stroke-width="' + (Math.abs(gy) < 1e-9 ? 1.2 : 1) + '"/>');
    }
    out.push('<g>' + gl.join('') + '</g>');
    var labels = [];
    for (var tx = gx0; tx <= v.xmax + 1e-9; tx += stepX) {
      if (Math.abs(tx) < 1e-9) continue;
      labels.push('<text x="' + pr.x(tx).toFixed(2) + '" y="' + (pr.y(0) + 14).toFixed(2) + '" text-anchor="middle" font-size="10" fill="#8b8175">' + figureEscape(figureTick(tx)) + '</text>');
    }
    for (var ty = gy0; ty <= v.ymax + 1e-9; ty += stepY) {
      if (Math.abs(ty) < 1e-9) continue;
      labels.push('<text x="' + (pr.x(0) - 6).toFixed(2) + '" y="' + (pr.y(ty) + 3).toFixed(2) + '" text-anchor="end" font-size="10" fill="#8b8175">' + figureEscape(figureTick(ty)) + '</text>');
    }
    out.push('<g>' + labels.join('') + '</g>');
  }
  if (s.axes) {
    var ax = pr.x(0), ay = pr.y(0);
    var ax0 = pr.x(v.xmin), ax1 = pr.x(v.xmax), ay0 = pr.y(v.ymin), ay1 = pr.y(v.ymax);
    var axis = '<g color="#6d6257">';
    if (ax >= 0 && ax <= w) axis += '<line x1="' + ax.toFixed(2) + '" y1="' + ay0.toFixed(2) + '" x2="' + ax.toFixed(2) + '" y2="' + ay1.toFixed(2) + '" stroke="currentColor" stroke-width="1.4" marker-end="url(#figArrow)"/>';
    if (ay >= 0 && ay <= h) axis += '<line x1="' + ax0.toFixed(2) + '" y1="' + ay.toFixed(2) + '" x2="' + ax1.toFixed(2) + '" y2="' + ay.toFixed(2) + '" stroke="currentColor" stroke-width="1.4" marker-end="url(#figArrow)"/>';
    if (ax >= 0 && ax <= w && ay >= 0 && ay <= h) axis += '<text x="' + (ax + 8).toFixed(2) + '" y="' + (ay - 7).toFixed(2) + '" font-size="11" fill="#6d6257">O</text>';
    if (ax1 > 0) axis += '<text x="' + (ax1 - 4).toFixed(2) + '" y="' + (ay - 8).toFixed(2) + '" text-anchor="end" font-size="11" fill="#6d6257">' + figureEscape(s.xLabel || 'x') + '</text>';
    if (ay1 > 0) axis += '<text x="' + (ax + 8).toFixed(2) + '" y="' + (ay1 + 12).toFixed(2) + '" font-size="11" fill="#6d6257">' + figureEscape(s.yLabel || 'y') + '</text>';
    out.push(axis + '</g>');
  }
  out.push(figureArrowDefs());
  var body = [];
  s.objects.forEach(function (o) {
    var color = o.color, width = o.width, dash = o.dash ? ' stroke-dasharray="6 4"' : '';
    var common = ' stroke="' + color + '" stroke-width="' + width + '" fill="none"' + dash;
    if (o.kind === 'function') {
      var d = figureFunctionPath(pr, v, o.expr, o.domain, h, w);
      if (d) body.push('<path d="' + d + '"' + common + '/>');
      if (o.label) body.push(figureLabel(pr, o.label, v.xmax, figureEval(o.expr, v.xmax), color));
    } else if (o.kind === 'point') {
      var px = pr.x(o.x), py = pr.y(o.y);
      body.push('<circle cx="' + px.toFixed(2) + '" cy="' + py.toFixed(2) + '" r="4" fill="' + color + '" stroke="#fff" stroke-width="1.5"/>');
      if (o.label) body.push(figureLabel(pr, o.label, o.x, o.y, color));
    } else if (o.kind === 'segment' || o.kind === 'vector') {
      var x1 = pr.x(o.x1), y1 = pr.y(o.y1), x2 = pr.x(o.x2), y2 = pr.y(o.y2);
      body.push('<line x1="' + x1.toFixed(2) + '" y1="' + y1.toFixed(2) + '" x2="' + x2.toFixed(2) + '" y2="' + y2.toFixed(2) + '"' + common + (o.kind === 'vector' ? ' marker-end="url(#figArrow)"' : '') + '/>');
      if (o.label) body.push(figureLabel(pr, o.label, (o.x1 + o.x2) / 2, (o.y1 + o.y2) / 2, color));
    } else if (o.kind === 'line') {
      var ld = figureLinePath(pr, o.x1, o.y1, o.x2, o.y2, v);
      if (ld) body.push('<path d="' + ld + '"' + common + '/>');
      if (o.label) body.push(figureLabel(pr, o.label, o.x2, o.y2, color));
    } else if (o.kind === 'circle') {
      var cx = pr.x(o.cx), cy = pr.y(o.cy), rr = Math.abs(o.r * pr.s);
      body.push('<circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + rr.toFixed(2) + '"' + common + '/>');
      if (o.label) body.push(figureLabel(pr, o.label, o.cx + o.r * 0.72, o.cy + o.r * 0.72, color));
    } else if (o.kind === 'polygon') {
      if (o.points.length >= 2) {
        var pts = o.points.map(function (p) { return pr.x(p[0]).toFixed(2) + ',' + pr.y(p[1]).toFixed(2); }).join(' ');
        body.push('<polygon points="' + pts + '" fill="' + figureEscape(figureSafeFill(o.fill, 'rgba(161,75,46,0.10)')) + '" stroke="' + color + '" stroke-width="' + width + '"/>');
      }
    } else if (o.kind === 'area') {
      var xa = figureNum(o.x1, v.xmin), xb = figureNum(o.x2, v.xmax);
      xa = Math.max(xa, v.xmin); xb = Math.min(xb, v.xmax);
      if (xb > xa) {
        var top = [], bot = [];
        for (var ii = 0; ii <= 160; ii++) {
          var xx = xa + (xb - xa) * ii / 160;
          var yt = figureEval(o.top || o.f1 || '0', xx), yb = figureEval(o.bottom || o.f2 || '0', xx);
          if (!isFinite(yt) || !isFinite(yb)) continue;
          top.push([xx, yt]); bot.push([xx, yb]);
        }
        if (top.length > 2) {
          var poly = top.map(function (p) { return pr.x(p[0]).toFixed(2) + ',' + pr.y(p[1]).toFixed(2); })
            .concat(bot.reverse().map(function (p) { return pr.x(p[0]).toFixed(2) + ',' + pr.y(p[1]).toFixed(2); })).join(' ');
          body.push('<polygon points="' + poly + '" fill="' + figureEscape(figureSafeFill(o.fill, 'rgba(47,111,98,0.14)')) + '" stroke="none"/>');
        }
      }
    } else if (o.kind === 'parametric') {
      var ta = Array.isArray(o.range) ? figureNum(o.range[0], -Math.PI) : -Math.PI;
      var tb = Array.isArray(o.range) ? figureNum(o.range[1], Math.PI) : Math.PI;
      var fx, fy;
      try { fx = figureCompile(String(o.xExpr || 'cos(t)').replace(/\bt\b/g, 'x')); fy = figureCompile(String(o.yExpr || 'sin(t)').replace(/\bt\b/g, 'x')); } catch (e3) { fx = fy = null; }
      if (fx && fy) {
        var dd = '', rr2 = false;
        for (var ti = 0; ti <= 400; ti++) {
          var tt = ta + (tb - ta) * ti / 400;
          var qx = fx(tt), qy = fy(tt);
          if (!isFinite(qx) || !isFinite(qy)) { rr2 = false; continue; }
          dd += (rr2 ? 'L' : 'M') + pr.x(qx).toFixed(2) + ' ' + pr.y(qy).toFixed(2); rr2 = true;
        }
        if (dd) body.push('<path d="' + dd + '"' + common + '/>');
      }
    } else if (o.kind === 'conic') {
      var c = o;
      var crot = Number(c.rot) || 0;
      var ccos = Math.cos(crot), csin = Math.sin(crot);
      var cpt = function (x, y) { return [c.cx + (x - c.cx) * ccos - (y - c.cy) * csin, c.cy + (x - c.cx) * csin + (y - c.cy) * ccos]; };
      var p1 = [], p2 = [];
      if (c.type === 'ellipse') {
        for (var k = 0; k <= 180; k++) {
          var ang = k * Math.PI * 2 / 180;
          p1.push(cpt(c.cx + c.rx * Math.cos(ang), c.cy + c.ry * Math.sin(ang)));
        }
        body.push('<polygon points="' + p1.map(function (p) { return pr.x(p[0]).toFixed(2) + ',' + pr.y(p[1]).toFixed(2); }).join(' ') + '"' + common + '/>');
      } else if (c.type === 'hyperbola') {
        var hd = '', hs = false;
        for (var kk = -120; kk <= 120; kk++) {
          var t2 = kk / 30;
          var hp = cpt(c.cx + c.rx * Math.cosh(t2), c.cy + c.ry * Math.sinh(t2));
          hd += (hs ? 'L' : 'M') + pr.x(hp[0]).toFixed(2) + ' ' + pr.y(hp[1]).toFixed(2); hs = true;
        }
        var hd2 = '', hs2 = false;
        for (var kk2 = -120; kk2 <= 120; kk2++) {
          var t3 = kk2 / 30;
          var hp2 = cpt(c.cx - c.rx * Math.cosh(t3), c.cy + c.ry * Math.sinh(t3));
          hd2 += (hs2 ? 'L' : 'M') + pr.x(hp2[0]).toFixed(2) + ' ' + pr.y(hp2[1]).toFixed(2); hs2 = true;
        }
        body.push('<path d="' + hd + '"' + common + '/><path d="' + hd2 + '"' + common + '/>');
      } else if (c.type === 'parabola') {
        var pd = '', ps = false;
        for (var k3 = -180; k3 <= 180; k3++) {
          var t4 = k3 / 30;
          var px2 = c.cx + c.p * t4 * t4 * (c.dir === 'y' ? 1 : 1);
          var py2 = c.cy + 2 * c.p * t4;
          if (c.dir === 'x') { var tmp = px2; px2 = py2; py2 = tmp; }
          var pp = cpt(px2, py2);
          pd += (ps ? 'L' : 'M') + pr.x(pp[0]).toFixed(2) + ' ' + pr.y(pp[1]).toFixed(2); ps = true;
        }
        body.push('<path d="' + pd + '"' + common + '/>');
      }
      if (o.label) body.push(figureLabel(pr, o.label, o.cx, o.cy, color));
    } else if (o.kind === 'surface3d') {
      var expr = String(o.expr || 'x^2+y^2');
      if (expr) {
        var ur = Array.isArray(o.urange) ? o.urange : [-3, 3];
        var vr = Array.isArray(o.vrange) ? o.vrange : [-3, 3];
        var N = Math.max(8, Math.min(36, Number(o.mesh) || 22));
        var yaw = figureNum(o.yaw, -0.62), pitch = figureNum(o.pitch, 0.52);
        var cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        var pts = [], zmin = Infinity, zmax = -Infinity;
        for (var iu = 0; iu <= N; iu++) {
          var uu = ur[0] + (ur[1] - ur[0]) * iu / N;
          var row = [];
          for (var iv = 0; iv <= N; iv++) {
            var vv = vr[0] + (vr[1] - vr[0]) * iv / N;
            var frow;
            try { frow = figureCompile(expr.replace(/\by\b/g, '(' + Number(vv).toFixed(6) + ')')); } catch (e4) { frow = null; }
            var zz = frow ? frow(uu) : 0;
            if (!isFinite(zz)) zz = 0;
            zmin = Math.min(zmin, zz); zmax = Math.max(zmax, zz);
            var X = uu * cyw - vv * syw;
            var Y = uu * syw + vv * cyw;
            row.push({ sx: X, sy: Y * sp - zz * cp, dep: Y * cp + zz * sp, z: zz, u: uu, v: vv });
          }
          pts.push(row);
        }
        var bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
        pts.forEach(function (row) { row.forEach(function (p) { bx0 = Math.min(bx0, p.sx); bx1 = Math.max(bx1, p.sx); by0 = Math.min(by0, p.sy); by1 = Math.max(by1, p.sy); }); });
        var span = Math.max(bx1 - bx0, by1 - by0) || 1;
        var scale = Math.min(w, h) * 0.78 / span;
        var ox = w / 2 - (bx0 + bx1) / 2 * scale, oy = h / 2 - (by0 + by1) / 2 * scale;
        var diskR = Math.min(Math.abs(ur[1] - ur[0]), Math.abs(vr[1] - vr[0])) / 2;
        var meshLine = function (arr) {
          var d = '', on = false;
          arr.forEach(function (pt) {
            var inside = pt.u * pt.u + pt.v * pt.v <= diskR * diskR;
            if (!inside) { on = false; return; }
            d += (on ? 'L' : 'M') + (pt.sx * scale + ox).toFixed(2) + ' ' + (pt.sy * scale + oy).toFixed(2);
            on = true;
          });
          return d;
        };
        var meshPath = '';
        for (var mi = 0; mi <= N; mi++) meshPath += meshLine(pts[mi]);
        for (var mj = 0; mj <= N; mj++) {
          var col = [];
          for (var mk = 0; mk <= N; mk++) col.push(pts[mk][mj]);
          meshPath += meshLine(col);
        }
        body.push('<path d="' + meshPath + '" fill="none" stroke="' + color + '" stroke-width="0.8" stroke-opacity="0.72"/>');
        if (o.label) body.push('<text x="' + (w / 2) + '" y="' + (h - 16) + '" text-anchor="middle" font-size="12" fill="' + color + '" font-family="serif">' + figureEscape(o.label) + '</text>');
      }
    } else if (o.kind === 'text') {
      body.push('<text x="' + pr.x(o.x).toFixed(2) + '" y="' + pr.y(o.y).toFixed(2) + '" font-size="13" fill="' + color + '" font-family="serif">' + figureEscape(o.text || '') + '</text>');
    }
  });
  out.push('<g clip-path="url(#' + clipId + ')">' + body.join('') + '</g>');
  if (!s.objects.length) out.push('<text x="' + (w / 2) + '" y="' + (h / 2) + '" text-anchor="middle" font-size="13" fill="#a89c8c">用上方工具添加点、线、函数或图形</text>');
  out.push('</svg>');
  return out.join('');
}
function figureTick(v) {
  var a = Math.abs(v);
  if (a >= 1000) return String(Math.round(v));
  if (a >= 1) return String(Math.round(v * 100) / 100);
  return String(Math.round(v * 1000) / 1000);
}
function figureLabel(pr, text, x, y, color) {
  var px = pr.x(x), py = pr.y(y);
  return '<text x="' + (px + 7).toFixed(2) + '" y="' + (py - 7).toFixed(2) + '" font-size="12" fill="' + color + '" font-family="serif" paint-order="stroke" stroke="#fbf8f1" stroke-width="3">' + figureEscape(text) + '</text>';
}
function figureHtml(spec, opts) {
  if (!spec) return '';
  opts = opts || {};
  var s = figureNormalize(spec);
  return '<figure class="figure-card' + (opts.className ? ' ' + opts.className : '') + '">' + figureSvg(s, opts) + (s.caption ? '<figcaption>' + figureEscape(s.caption) + '</figcaption>' : '') + '</figure>';
}
function figureSvgDataUrl(spec, opts) {
  var svg = figureSvg(spec, opts);
  try { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); } catch (e) { return ''; }
}

/* ---------- 编辑器 ---------- */
function figureEditorHtml() {
  return '<div class="figure-dialog" role="dialog" aria-modal="true" aria-labelledby="figureDialogTitle">' +
    '<header class="figure-dialog-head"><div><span class="figure-kicker">FIGURE BOARD · 图形板</span><h2 id="figureDialogTitle">画图与配图</h2></div><button class="icon-btn" data-figure-act="close" type="button" aria-label="关闭">×</button></header>' +
    '<div class="figure-toolbar" role="toolbar" aria-label="绘图工具">' +
      '<button class="figure-tool is-on" data-figure-tool="select" type="button">选择</button>' +
      '<button class="figure-tool" data-figure-tool="point" type="button">点</button>' +
      '<button class="figure-tool" data-figure-tool="segment" type="button">线段</button>' +
      '<button class="figure-tool" data-figure-tool="line" type="button">直线</button>' +
      '<button class="figure-tool" data-figure-tool="circle" type="button">圆</button>' +
      '<button class="figure-tool" data-figure-tool="polygon" type="button">多边形</button>' +
      '<button class="figure-tool" data-figure-tool="vector" type="button">向量</button>' +
      '<button class="figure-tool" data-figure-tool="function" type="button">函数</button>' +
      '<button class="figure-tool" data-figure-tool="area" type="button">区域</button>' +
      '<button class="figure-tool" data-figure-tool="text" type="button">文字</button>' +
      '<span class="figure-toolbar-spacer"></span>' +
      '<button class="figure-tool" data-figure-act="undo" type="button" title="撤销">↶</button>' +
      '<button class="figure-tool" data-figure-act="redo" type="button" title="重做">↷</button>' +
      '<button class="figure-tool" data-figure-act="delete" type="button" title="删除选中">删除</button>' +
      '<button class="figure-tool" data-figure-act="clear" type="button" title="清空">清空</button>' +
    '</div>' +
    '<div class="figure-main">' +
      '<div class="figure-canvas-wrap"><svg id="figureCanvas" class="figure-canvas" viewBox="0 0 720 480" role="application" aria-label="绘图画布"></svg><div class="figure-canvas-hint" id="figureHint"></div></div>' +
      '<aside class="figure-side">' +
        '<div class="figure-side-block"><b>视图</b><div class="figure-range"><label>x <input type="number" step="1" data-figure-view="xmin" aria-label="x 最小"></label><label>至 <input type="number" step="1" data-figure-view="xmax" aria-label="x 最大"></label></div><div class="figure-range"><label>y <input type="number" step="1" data-figure-view="ymin" aria-label="y 最小"></label><label>至 <input type="number" step="1" data-figure-view="ymax" aria-label="y 最大"></label></div><div class="figure-checks"><label><input type="checkbox" data-figure-opt="grid"> 网格</label><label><input type="checkbox" data-figure-opt="axes"> 坐标轴</label></div></div>' +
        '<div class="figure-side-block figure-tool-panel" data-figure-panel="function" hidden><b>函数</b><label class="figure-field">y = <input type="text" id="figureExpr" value="x^2" placeholder="如 sin(x)、x^2/4" aria-label="函数表达式"></label><div class="figure-range"><label>x <input type="number" step="0.5" id="figureDomainA" value="-6" aria-label="定义域起点"></label><label>至 <input type="number" step="0.5" id="figureDomainB" value="6" aria-label="定义域终点"></label></div><button class="btn btn-xs" data-figure-act="add-function" type="button">添加函数</button><p class="faint">支持 sin/cos/tan/ln/log/exp/sqrt/abs，乘方用 ^。</p></div>' +
        '<div class="figure-side-block figure-tool-panel" data-figure-panel="area" hidden><b>曲线间区域</b><label class="figure-field">上边界 <input type="text" id="figureAreaTop" value="2x+1" aria-label="区域上边界"></label><label class="figure-field">下边界 <input type="text" id="figureAreaBottom" value="0" aria-label="区域下边界"></label><div class="figure-range"><label>x <input type="number" step="0.5" id="figureAreaA" value="0" aria-label="区域起点"></label><label>至 <input type="number" step="0.5" id="figureAreaB" value="2" aria-label="区域终点"></label></div><button class="btn btn-xs" data-figure-act="add-area" type="button">添加区域</button></div>' +
        '<div class="figure-side-block figure-tool-panel" data-figure-panel="text" hidden><b>文字</b><label class="figure-field"><input type="text" id="figureText" value="A" maxlength="24" aria-label="文字内容"></label><p class="faint">点画布放置文字。</p></div>' +
        '<div class="figure-side-block"><b>对象</b><div class="figure-objects" id="figureObjects"></div><p class="faint" id="figureSelected"></p></div>' +
        '<div class="figure-side-block"><b>教学</b><button class="btn btn-xs" data-figure-act="tutorial" type="button">再看一次使用提示</button><p class="faint">提示只在第一次打开时自动出现。</p></div>' +
      '</aside>' +
    '</div>' +
    '<footer class="figure-dialog-foot"><span class="faint" id="figureStatus">拖动空白处平移，滚轮缩放</span><span class="figure-foot-actions"><button class="btn btn-ghost" data-figure-act="cancel" type="button">取消</button><button class="btn" data-figure-act="save" type="button">保存图形</button></span></footer>' +
    '<div class="figure-tutorial" id="figureTutorial" hidden><div class="figure-tutorial-card"><span class="figure-kicker">QUICK TOUR · 第一次用</span><h3 id="figureTutorialTitle">先认坐标系</h3><p id="figureTutorialBody"></p><div class="figure-tutorial-foot"><span id="figureTutorialStep">1 / 3</span><button class="btn btn-xs" data-figure-act="tutorial-next" type="button">下一步</button></div></div></div>' +
  '</div>';
}
function figureOpenEditor(spec, options) {
  options = options || {};
  figureCloseEditor();
  var overlay = document.createElement('div');
  overlay.className = 'figure-overlay';
  overlay.id = 'figureDialog';
  overlay.innerHTML = figureEditorHtml();
  // <dialog> 处于浏览器 top layer；图形板必须挂进已打开的对话框，否则会被弹窗盖住。
  var hostDialog = document.querySelector('dialog[open]');
  (hostDialog || document.body).appendChild(overlay);
  document.body.classList.add('figure-open');
  var ed = {
    spec: figureNormalize(spec || figureDefaultSpec()),
    options: options,
    tool: 'select',
    pending: [],
    selected: null,
    history: [],
    index: -1,
    drag: null,
    pan: null,
    tutorialStep: 0
  };
  figureEditor = ed;
  figureHistoryPush();
  var canvas = overlay.querySelector('#figureCanvas');
  canvas.addEventListener('pointerdown', figurePointerDown);
  canvas.addEventListener('pointermove', figurePointerMove);
  canvas.addEventListener('pointerup', figurePointerUp);
  canvas.addEventListener('pointercancel', figurePointerUp);
  canvas.addEventListener('wheel', figureWheel, { passive: false });
  canvas.addEventListener('dblclick', figureDoubleClick);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  overlay.addEventListener('click', figureDialogClick);
  overlay.addEventListener('input', figureDialogInput);
  document.addEventListener('keydown', figureKeydown);
  figureRenderEditor();
  if (!(state && state.prefs && state.prefs.figureTutorialSeen)) figureShowTutorial(0);
}
function figureCloseEditor() {
  var el = document.getElementById('figureDialog');
  if (el && el.parentNode) el.parentNode.removeChild(el);
  document.body.classList.remove('figure-open');
  document.removeEventListener('keydown', figureKeydown);
  figureEditor = null;
}
function figureEditorSpec() { return figureEditor ? figureEditor.spec : null; }
function figureHistoryPush() {
  if (!figureEditor) return;
  var snap = JSON.stringify(figureEditor.spec);
  if (figureEditor.history[figureEditor.index] === snap) return;
  figureEditor.history = figureEditor.history.slice(0, figureEditor.index + 1);
  figureEditor.history.push(snap);
  if (figureEditor.history.length > 60) figureEditor.history.shift();
  figureEditor.index = figureEditor.history.length - 1;
}
function figureUndo() {
  if (!figureEditor || figureEditor.index <= 0) return;
  figureEditor.index -= 1;
  figureEditor.spec = JSON.parse(figureEditor.history[figureEditor.index]);
  figureEditor.selected = null;
  figureRenderEditor();
}
function figureRedo() {
  if (!figureEditor || figureEditor.index >= figureEditor.history.length - 1) return;
  figureEditor.index += 1;
  figureEditor.spec = JSON.parse(figureEditor.history[figureEditor.index]);
  figureEditor.selected = null;
  figureRenderEditor();
}
function figureRenderEditor() {
  if (!figureEditor) return;
  var root = document.getElementById('figureDialog');
  if (!root) return;
  var canvas = root.querySelector('#figureCanvas');
  canvas.innerHTML = figureSvgInner(figureEditor.spec, 720, 480);
  root.querySelectorAll('[data-figure-tool]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-figure-tool') === figureEditor.tool); });
  root.querySelectorAll('[data-figure-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-figure-panel') !== figureEditor.tool; });
  var v = figureEditor.spec.view;
  root.querySelectorAll('[data-figure-view]').forEach(function (el) { el.value = v[el.getAttribute('data-figure-view')]; });
  root.querySelectorAll('[data-figure-opt]').forEach(function (el) { el.checked = el.getAttribute('data-figure-opt') === 'grid' ? figureEditor.spec.grid : figureEditor.spec.axes; });
  var list = root.querySelector('#figureObjects');
  list.innerHTML = figureEditor.spec.objects.map(function (o, i) {
    var name = figureObjectName(o);
    return '<button class="figure-object' + (figureEditor.selected === o.id ? ' is-on' : '') + '" data-figure-act="select-object" data-figure-id="' + figureEscape(o.id) + '" type="button"><span>' + figureEscape(name) + '</span><em>' + figureEscape(o.label || '') + '</em></button>';
  }).join('') || '<p class="faint">还没有对象。</p>';
  var sel = figureEditor.spec.objects.filter(function (o) { return o.id === figureEditor.selected; })[0];
  root.querySelector('#figureSelected').textContent = sel ? '已选：' + figureObjectName(sel) : '点对象可选中，拖动点可微调。';
  root.querySelector('#figureHint').textContent = figureEditor.pending.length ? '再点一下完成当前图形' : (figureEditor.tool === 'select' ? '拖动空白处平移，滚轮缩放' : '在画布上点击放置');
}
function figureSvgInner(spec, w, h) {
  var svg = figureSvg(spec, { width: w, height: h });
  return svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
}
function figureObjectName(o) {
  var names = { point: '点', segment: '线段', line: '直线', circle: '圆', polygon: '多边形', vector: '向量', function: '函数', area: '区域', parametric: '参数曲线', conic: '圆锥曲线', text: '文字' };
  var n = names[o.kind] || o.kind;
  if (o.kind === 'function') n += ' y=' + (o.expr || '');
  else if (o.kind === 'point') n += ' (' + figureTick(o.x) + ',' + figureTick(o.y) + ')';
  else if (o.kind === 'circle') n += ' r=' + figureTick(o.r);
  else if (o.kind === 'text') n += ' ' + (o.text || '');
  return n;
}
function figureCanvasPoint(evt) {
  var canvas = document.getElementById('figureCanvas');
  var r = canvas.getBoundingClientRect();
  var pr = figureProject(figureEditor.spec, 720, 480);
  var px = (evt.clientX - r.left) / r.width * 720;
  var py = (evt.clientY - r.top) / r.height * 480;
  return { x: pr.ix(px), y: pr.iy(py), px: px, py: py, pr: pr };
}
function figureFindPoint(spec, x, y) {
  var best = null, dist = 18;
  spec.objects.forEach(function (o) {
    if (o.kind === 'point') {
      var d = Math.abs(o.x - x) + Math.abs(o.y - y);
      if (d < dist) { dist = d; best = o; }
    }
  });
  return best;
}
function figurePointerDown(evt) {
  if (!figureEditor) return;
  var p = figureCanvasPoint(evt);
  var hit = figureFindPoint(figureEditor.spec, p.x, p.y);
  if (hit) {
    figureEditor.selected = hit.id;
    figureEditor.drag = { id: hit.id };
    figureRenderEditor();
    return;
  }
  if (figureEditor.tool === 'select') {
    figureEditor.pan = { startX: evt.clientX, startY: evt.clientY, view: figureClone(figureEditor.spec.view) };
    return;
  }
  figureCanvasClick(p.x, p.y);
}
function figurePointerMove(evt) {
  if (!figureEditor) return;
  if (figureEditor.drag) {
    var p = figureCanvasPoint(evt);
    var o = figureEditor.spec.objects.filter(function (x) { return x.id === figureEditor.drag.id; })[0];
    if (o && o.kind === 'point') { o.x = figureRound(p.x); o.y = figureRound(p.y); figureRenderEditor(); }
    return;
  }
  if (figureEditor.pan) {
    var dx = (evt.clientX - figureEditor.pan.startX) / 720 * (figureEditor.pan.view.xmax - figureEditor.pan.view.xmin);
    var dy = (evt.clientY - figureEditor.pan.startY) / 480 * (figureEditor.pan.view.ymax - figureEditor.pan.view.ymin);
    figureEditor.spec.view = { xmin: figureEditor.pan.view.xmin - dx, xmax: figureEditor.pan.view.xmax - dx, ymin: figureEditor.pan.view.ymin + dy, ymax: figureEditor.pan.view.ymax + dy };
    figureRenderEditor();
  }
}
function figurePointerUp() {
  if (!figureEditor) return;
  if (figureEditor.drag || figureEditor.pan) figureHistoryPush();
  figureEditor.drag = null;
  figureEditor.pan = null;
}
function figureRound(v) { return Math.round(v * 100) / 100; }
function figureWheel(evt) {
  if (!figureEditor) return;
  evt.preventDefault();
  var p = figureCanvasPoint(evt);
  var v = figureEditor.spec.view, k = evt.deltaY > 0 ? 1.12 : 0.89;
  figureEditor.spec.view = {
    xmin: p.x + (v.xmin - p.x) * k, xmax: p.x + (v.xmax - p.x) * k,
    ymin: p.y + (v.ymin - p.y) * k, ymax: p.y + (v.ymax - p.y) * k
  };
  figureRenderEditor();
}
function figureDoubleClick(evt) {
  if (figureEditor && figureEditor.tool === 'polygon') { evt.preventDefault(); figureCommitPolygon(); }
}
function figureCanvasClick(x, y) {
  var ed = figureEditor, tool = ed.tool;
  x = figureRound(x); y = figureRound(y);
  if (tool === 'point') { figureAddObject({ kind: 'point', x: x, y: y, label: '' }); return; }
  if (tool === 'text') {
    var input = document.getElementById('figureText');
    var text = String(input && input.value || 'A').trim().slice(0, 24) || 'A';
    figureAddObject({ kind: 'text', x: x, y: y, text: text, color: FIGURE_COLORS[1] });
    return;
  }
  if (tool === 'segment' || tool === 'line' || tool === 'vector' || tool === 'circle') {
    ed.pending.push([x, y]);
    if (ed.pending.length === 2) {
      var a = ed.pending[0], b = ed.pending[1];
      if (tool === 'circle') {
        var r = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (r > 0.02) figureAddObject({ kind: 'circle', cx: a[0], cy: a[1], r: figureRound(r), label: '' });
      } else if (tool === 'line') {
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.02) figureAddObject({ kind: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1], label: '' });
      } else {
        figureAddObject({ kind: tool, x1: a[0], y1: a[1], x2: b[0], y2: b[1], label: '' });
      }
      ed.pending = [];
    }
    figureRenderEditor();
    return;
  }
  if (tool === 'polygon') {
    ed.pending.push([x, y]);
    figureRenderEditor();
    return;
  }
  if (tool === 'area') {
    // 区域由侧栏输入添加，不响应画布点击。
    return;
  }
}
function figureCommitPolygon() {
  var ed = figureEditor;
  if (!ed || ed.pending.length < 3) { ed.pending = []; figureRenderEditor(); return; }
  figureAddObject({ kind: 'polygon', points: ed.pending.slice(), label: '' });
  ed.pending = [];
}
function figureAddObject(o) {
  if (!figureEditor) return;
  o.id = figureUid('o');
  o.color = o.color || FIGURE_COLORS[figureEditor.spec.objects.length % FIGURE_COLORS.length];
  o.width = o.width || 2;
  figureEditor.spec.objects.push(o);
  if (figureEditor.spec.objects.length > FIGURE_MAX_OBJECTS) figureEditor.spec.objects.shift();
  figureEditor.selected = o.id;
  figureHistoryPush();
  figureRenderEditor();
}
function figureDialogClick(evt) {
  if (!figureEditor) return;
  var t = evt.target.closest('[data-figure-act],[data-figure-tool]');
  if (!t) return;
  var tool = t.getAttribute('data-figure-tool');
  if (tool) {
    if (tool !== 'polygon' && figureEditor.pending.length) figureEditor.pending = [];
    figureEditor.tool = tool;
    figureRenderEditor();
    return;
  }
  var act = t.getAttribute('data-figure-act');
  if (act === 'close' || act === 'cancel') { figureCloseEditor(); return; }
  if (act === 'save') { figureSave(); return; }
  if (act === 'undo') { figureUndo(); return; }
  if (act === 'redo') { figureRedo(); return; }
  if (act === 'delete') { figureDeleteSelected(); return; }
  if (act === 'clear') {
    if (!figureEditor.spec.objects.length) return;
    if (!window.confirm('清空画布上的全部对象？')) return;
    figureEditor.spec.objects = []; figureEditor.selected = null; figureHistoryPush(); figureRenderEditor(); return;
  }
  if (act === 'select-object') {
    figureEditor.selected = t.getAttribute('data-figure-id'); figureRenderEditor(); return;
  }
  if (act === 'add-function') { figureAddFunction(); return; }
  if (act === 'add-area') { figureAddArea(); return; }
  if (act === 'tutorial') { figureShowTutorial(0); return; }
  if (act === 'tutorial-next') { figureTutorialNext(); return; }
}
function figureDialogInput(evt) {
  if (!figureEditor) return;
  var t = evt.target;
  if (t.hasAttribute && t.hasAttribute('data-figure-view')) {
    var k = t.getAttribute('data-figure-view');
    figureEditor.spec.view[k] = figureNum(t.value, figureEditor.spec.view[k]);
    figureEditor.spec.view = figureNormalizeView(figureEditor.spec.view);
    figureRenderEditor();
    return;
  }
  if (t.hasAttribute && t.hasAttribute('data-figure-opt')) {
    var opt = t.getAttribute('data-figure-opt');
    figureEditor.spec[opt] = !!t.checked;
    figureRenderEditor();
  }
}
function figureKeydown(evt) {
  if (!figureEditor) return;
  if (evt.key === 'Escape') {
    if (figureEditor.pending.length) { figureEditor.pending = []; figureRenderEditor(); }
    else figureCloseEditor();
  }
  if ((evt.ctrlKey || evt.metaKey) && evt.key.toLowerCase() === 'z') { evt.preventDefault(); evt.shiftKey ? figureRedo() : figureUndo(); }
  if (evt.key === 'Delete' || evt.key === 'Backspace') {
    if (figureEditor.selected && !/INPUT|TEXTAREA/.test(String(evt.target && evt.target.tagName))) { evt.preventDefault(); figureDeleteSelected(); }
  }
  if (evt.key === 'Enter' && figureEditor.tool === 'polygon') figureCommitPolygon();
}
function figureDeleteSelected() {
  if (!figureEditor || !figureEditor.selected) return;
  figureEditor.spec.objects = figureEditor.spec.objects.filter(function (o) { return o.id !== figureEditor.selected; });
  figureEditor.selected = null;
  figureHistoryPush();
  figureRenderEditor();
}
function figureAddFunction() {
  var expr = String((document.getElementById('figureExpr') || {}).value || '').trim();
  try { figureCompile(expr); } catch (e) { if (typeof toast === 'function') toast('函数表达式无法解析：' + e.message); return; }
  var a = figureNum((document.getElementById('figureDomainA') || {}).value, figureEditor.spec.view.xmin);
  var b = figureNum((document.getElementById('figureDomainB') || {}).value, figureEditor.spec.view.xmax);
  if (!(b > a)) { if (typeof toast === 'function') toast('定义域终点要大于起点'); return; }
  figureAddObject({ kind: 'function', expr: expr, domain: [a, b], label: '' });
}
function figureAddArea() {
  var top = String((document.getElementById('figureAreaTop') || {}).value || '0').trim();
  var bottom = String((document.getElementById('figureAreaBottom') || {}).value || '0').trim();
  try { figureCompile(top); figureCompile(bottom); } catch (e) { if (typeof toast === 'function') toast('区域边界无法解析：' + e.message); return; }
  var a = figureNum((document.getElementById('figureAreaA') || {}).value, 0);
  var b = figureNum((document.getElementById('figureAreaB') || {}).value, 1);
  if (!(b > a)) { if (typeof toast === 'function') toast('区域终点要大于起点'); return; }
  figureAddObject({ kind: 'area', top: top, bottom: bottom, x1: a, x2: b, color: FIGURE_COLORS[3] });
}
function figureSave() {
  if (!figureEditor) return;
  var spec = figureNormalize(figureEditor.spec);
  var cb = figureEditor.options.onSave;
  if (typeof cb === 'function') cb(spec);
  if (state && state.prefs) { state.prefs.figureTutorialSeen = true; if (typeof markDirty === 'function') markDirty(); }
  figureCloseEditor();
  if (typeof toast === 'function') toast('图形已保存');
}
var FIGURE_TUTORIAL = [
  ['先认坐标系', '横轴 x、纵轴 y，拖动空白处平移，滚轮缩放。网格和坐标轴可以在右侧开关。'],
  ['选工具再落笔', '点、线段、直线、圆、多边形、向量、函数、区域、文字都在顶部。两点工具点两下；多边形点完按 Enter 或双击。'],
  ['保存前先检查', '点对象可拖动微调，右侧可删除；保存后图形会嵌入当前题目或解答。之后可在设置里重看提示。']
];
function figureShowTutorial(step) {
  var box = document.getElementById('figureTutorial');
  if (!box || !figureEditor) return;
  figureEditor.tutorialStep = step || 0;
  box.hidden = false;
  var item = FIGURE_TUTORIAL[figureEditor.tutorialStep];
  var title = box.querySelector('#figureTutorialTitle'), body = box.querySelector('#figureTutorialBody'), no = box.querySelector('#figureTutorialStep');
  if (title) title.textContent = item[0];
  if (body) body.textContent = item[1];
  if (no) no.textContent = (figureEditor.tutorialStep + 1) + ' / ' + FIGURE_TUTORIAL.length;
  var btn = box.querySelector('[data-figure-act="tutorial-next"]');
  if (btn) btn.textContent = figureEditor.tutorialStep >= FIGURE_TUTORIAL.length - 1 ? '开始画图' : '下一步';
}
function figureTutorialNext() {
  if (!figureEditor) return;
  if (figureEditor.tutorialStep >= FIGURE_TUTORIAL.length - 1) {
    var box = document.getElementById('figureTutorial');
    if (box) box.hidden = true;
    if (state && state.prefs) { state.prefs.figureTutorialSeen = true; if (typeof markDirty === 'function') markDirty(); }
    return;
  }
  figureShowTutorial(figureEditor.tutorialStep + 1);
}
function figureResetTutorial() {
  if (!state || !state.prefs) return;
  state.prefs.figureTutorialSeen = false;
  if (typeof markDirty === 'function') markDirty();
  if (typeof toast === 'function') toast('绘图提示已恢复，下次打开图形板会再次显示');
}

/* ---------- 只读渲染与导出 ---------- */
function figureRenderOnly(spec, opts) { return figureHtml(spec, opts || {}); }
function figureToPngDataUrl(spec, width, height) {
  return new Promise(function (resolve) {
    var svg = figureSvg(spec, { width: width || 960, height: height || 640 });
    var img = new Image();
    var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    img.onload = function () {
      try {
        var c = document.createElement('canvas');
        c.width = width || 960; c.height = height || 640;
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#fbf8f1'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/png'));
      } catch (e) { resolve(''); }
    };
    img.onerror = function () { resolve(''); };
    img.src = url;
  });
}

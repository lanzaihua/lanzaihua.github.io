'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const DEBUG = path.join(ROOT, 'debug');
const POWERSHELL = process.env.POWERSHELL || 'powershell';
const PYTHON = process.env.PYTHON || 'python';
const REQUIRE_WORD = process.argv.includes('--require-word');
const REQUIRE_WPS = process.argv.includes('--require-wps');

function run(cmd, args, timeout = 180000) {
  const out = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', timeout, windowsHide: true });
  return { status: out.status, stdout: (out.stdout || '').trim(), stderr: (out.stderr || '').trim(), error: out.error };
}

function pdfMetrics(pdf) {
  const r = run(PYTHON, [path.join(ROOT, 'tools', 'pdf-text-audit.py'), pdf], 60000);
  if (r.status !== 0) return { error: r.stderr || r.stdout || 'pdf audit failed' };
  const line = r.stdout.split(/\r?\n/).filter(Boolean).pop();
  try { return JSON.parse(line); } catch (err) { return { error: 'bad pdf audit json: ' + line.slice(0, 200) }; }
}

function auditOne(label, docx, pdf, checks, engine) {
  const failures = [];
  if (fs.existsSync(pdf)) fs.unlinkSync(pdf);
  const render = run(POWERSHELL, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ROOT, 'tools', 'export-docx-pdf.ps1'), '-Docx', docx, '-Pdf', pdf, '-Engine', engine], 90000);
  const renderLine = render.stdout || render.stderr;
  const timedOut = !!(render.error && render.error.code === 'ETIMEDOUT');
  if (timedOut || render.status !== 0 || !renderLine.includes('OK pages=')) {
    const unavailable = renderLine.includes('OFFICE_UNAVAILABLE');
    const reason = timedOut ? '导出超时' : (renderLine || (render.error && render.error.message) || '导出失败');
    return { label, ok: false, skipped: unavailable, failures: [label + ': ' + reason.slice(0, 300)] };
  }
  if (!fs.existsSync(pdf)) return { label, ok: false, failures: [label + ': PDF 未生成'] };
  const metrics = pdfMetrics(pdf);
  if (metrics.error) return { label, ok: false, failures: [label + ': ' + metrics.error] };
  for (const check of checks) {
    if (!check.test(metrics)) failures.push(label + ': ' + check.why);
  }
  return { label, ok: failures.length === 0, failures, metrics: { pages: metrics.pages, chars: metrics.chars, bytes: fs.statSync(pdf).size } };
}

function main() {
  if (process.platform !== 'win32') {
    const required = REQUIRE_WORD || REQUIRE_WPS;
    const result = { ok: !required, skipped: 'not-windows', checks: 0, failures: required ? ['真实 Word/WPS 导出要求 Windows COM 环境'] : [] };
    console.log(JSON.stringify(result, null, 2));
    return required ? 1 : 0;
  }
  fs.mkdirSync(DEBUG, { recursive: true });
  const gen1 = run(process.execPath, [path.join(ROOT, 'tools', 'make-export-sample.js')], 120000);
  const gen2 = run(process.execPath, [path.join(ROOT, 'tools', 'make-matrix-export.js')], 120000);
  const genFailures = [];
  if (gen1.status !== 0) genFailures.push('基础样本生成失败: ' + (gen1.stderr || gen1.stdout).slice(0, 300));
  if (gen2.status !== 0) genFailures.push('矩阵样本生成失败: ' + (gen2.stderr || gen2.stdout).slice(0, 300));
  if (genFailures.length) {
    console.log(JSON.stringify({ ok: false, checks: 0, failures: genFailures }, null, 2));
    return 1;
  }
  const base = path.join(DEBUG, 'export-verify.docx');
  const matrix = path.join(DEBUG, 'export-matrix.docx');
  const baseChecks = [
      { why: 'PDF 少于 3 页', test: m => m.pages >= 3 },
      { why: 'PDF 正文少于 800 字', test: m => m.chars >= 800 },
      { why: '缺少“期末模拟卷”', test: m => m.text.includes('期末模拟卷') },
      { why: '缺少“参考答案与解析”', test: m => m.text.includes('参考答案与解析') },
      { why: '缺少“详细解析”', test: m => m.text.includes('详细解析') },
      { why: '残留 LaTeX 反斜杠', test: m => m.backslash === 0 },
      { why: '残留 LaTeX 美元符', test: m => m.dollar === 0 },
      { why: '出现替换乱码', test: m => m.replacement === 0 },
  ];
  const matrixChecks = [
      { why: 'PDF 少于 2 页', test: m => m.pages >= 2 },
      { why: 'PDF 正文少于 600 字', test: m => m.chars >= 600 },
      { why: '缺少“矩阵与分段函数”', test: m => m.text.includes('矩阵与分段函数') },
      { why: '缺少“分段”', test: m => m.text.includes('分段') },
      { why: '缺少三对角递推答案 -16', test: m => m.text.includes('-16') },
      { why: '缺少三对角递推答案 -3', test: m => m.text.includes('-3') },
      { why: 'D_k 下标未转成 Dₖ', test: m => m.text.includes('Dₖ') && !m.text.includes('D_k') },
      { why: '残留 LaTeX 反斜杠', test: m => m.backslash === 0 },
      { why: '残留 LaTeX 美元符', test: m => m.dollar === 0 },
      { why: '出现替换乱码', test: m => m.replacement === 0 },
  ];
  const engines = [];
  if (REQUIRE_WORD || !REQUIRE_WPS) engines.push('Word');
  if (REQUIRE_WPS) engines.push('WPS');
  const reports = engines.flatMap(engine => {
    const suffix = engine.toLowerCase();
    return [
      auditOne(engine + ' 基础样本', base, path.join(DEBUG, 'export-verify-' + suffix + '.pdf'), baseChecks, engine),
      auditOne(engine + ' 矩阵与分段样本', matrix, path.join(DEBUG, 'export-matrix-' + suffix + '.pdf'), matrixChecks, engine)
    ];
  });
  if (reports.every(r => r.skipped) && !REQUIRE_WORD && !REQUIRE_WPS) {
    console.log(JSON.stringify({ ok: true, skipped: 'word-unavailable', checks: 0, failures: [], reports }, null, 2));
    return 0;
  }
  const failures = reports.flatMap(r => r.failures);
  const result = { ok: failures.length === 0, checks: reports.length, failures, reports };
  console.log(JSON.stringify(result, null, 2));
  return result.ok ? 0 : 1;
}
process.exitCode = main();

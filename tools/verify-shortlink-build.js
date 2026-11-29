#!/usr/bin/env node
/*
 * 发布前硬门槛：Pages 产物必须真的带短链功能。
 * 背景：2026-11-29 曾把不含短链代码的旧构建部署到 github.io，用户点开 #/s/<code> 直接失效。
 * 这个脚本只读 dist-pages/index.html，检查注入值、路由与调用点，任何一项缺失就以非零退出。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const file = process.env.PAGES_INDEX || path.join(__dirname, '..', 'dist-pages', 'index.html');
if (!fs.existsSync(file)) {
  console.error('FAIL: 找不到 Pages 产物 ' + file + '，先运行 npm run build:pages');
  process.exit(1);
}
const html = fs.readFileSync(file, 'utf8');
const problems = [];

function injected(name) {
  const re = new RegExp('window\\.' + name + ' = window\\.' + name + ' \\|\\| ("(?:[^"\\\\]|\\\\.)*")');
  const m = html.match(re);
  if (!m) { problems.push('缺少注入语句 window.' + name + ' = ...'); return ''; }
  try { return JSON.parse(m[1]); } catch (e) { problems.push('window.' + name + ' 不是合法 JSON 字符串'); return ''; }
}

const apiBase = injected('__SHORTLINK_API_BASE__').trim();
const sitekey = injected('__SHORTLINK_TURNSTILE_SITE_KEY__').trim();

if (!apiBase) {
  problems.push('SHORTLINK_API_BASE 为空：构建时没有传环境变量，短链接会被静默禁用');
} else if (!/^https:\/\/[^\s]+$/i.test(apiBase)) {
  problems.push('SHORTLINK_API_BASE 不是 https 地址：' + apiBase);
}
if (!sitekey) {
  problems.push('SHORTLINK_TURNSTILE_SITE_KEY 为空：生产环境无法创建短链接');
} else if (!/^(0x|1x)[0-9A-Za-z_-]{10,}$/.test(sitekey)) {
  problems.push('SHORTLINK_TURNSTILE_SITE_KEY 形状不对：' + sitekey);
}
if (html.indexOf("'#/s/'") === -1 && html.indexOf('"#/s/"') === -1) {
  problems.push('缺少 #/s/<code> 短链路由');
}
if (html.indexOf('shortlinkLoad(parts[1]') === -1) {
  problems.push('缺少 shortlinkLoad(parts[1]) 路由调用：很可能部署了旧构建');
}
if (html.indexOf('function shortlinkApiBase()') === -1) {
  problems.push('缺少 shortlinkApiBase() 实现');
}
if (!/<meta[^>]+name="description"[^>]+content="[^"]*"/i.test(html)) {
  problems.push('缺少页面 description');
}

if (problems.length) {
  console.error('FAIL: Pages 产物不含可用的短链接功能：');
  problems.forEach(function (p) { console.error(' - ' + p); });
  process.exit(1);
}
console.log('OK: Pages 产物包含短链路由与后端配置（api=' + apiBase + ', sitekey=' + sitekey.slice(0, 10) + '…）');

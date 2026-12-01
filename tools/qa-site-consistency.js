'use strict';
/* Cross-page consistency gate: counts, dates, stale copy and skill links. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const problems = [];
const read = (p) => fs.readFileSync(p, 'utf8');

function add(cond, msg) { if (cond) problems.push(msg); }

const banks = ['bank-algebra.json', 'bank-analysis.json', 'bank-geometry.json', 'bank-western.json']
  .map((f) => JSON.parse(read(path.join(SRC, 'data', f))));
const totals = banks.map((b) => (b.items || []).length);
add(totals[0] < 2429 || totals[1] < 8352 || totals[2] < 1241 || totals[3] < 2988, '四科题库计数低于下限：' + totals.join(' / '));
add(totals.reduce((a, b) => a + b, 0) < 15010, '题库总数低于 15010');

const jsFiles = fs.readdirSync(path.join(SRC, 'js')).filter((f) => /\.js$/.test(f));
const js = jsFiles.map((f) => read(path.join(SRC, 'js', f))).join('\n');
const allSource = js + '\n' + read(path.join(SRC, 'index.template.html')) + '\n' + read(path.join(SRC, 'styles.css'));
add(/901\s*题|题库\s*901|解几\s*901/.test(allSource), '页面仍含解析几何 901 的旧计数');
add(/8251/.test(allSource), '页面仍含 8251 的旧计数');
const styles = read(path.join(SRC, 'styles.css'));
add(!/\.home-title\s*\{[^}]*max-width:\s*none\s*!important/.test(styles), '首页标题可能再次被 20ch 窄宽强制换行');
add(/\.home-icon-group\s*\{[^}]*position:\s*fixed/s.test(styles), '手机首页工具栏又变成固定悬浮，可能遮挡内容');
add(!/\.bank-option math[\s\S]{0,500}display:\s*inline\s*!important/.test(styles), '题库选项公式可能再次按块级公式换行');
add(/display:\s*revert/.test(styles), 'MathML 子元素又被 revert 成 UA 的 block math，行内公式会独占整行');
add(!/\.math-inline-scroll math > \*:not\(mtable\)[\s\S]{0,220}display:\s*inline math/.test(styles), '行内公式 mrow 必须保持 inline math');
add(!/\.exam-result-option\s*\{[^}]*display:\s*flex/.test(styles), '模拟考结果选项缺少 flex 排版，选项字母可能单独占行');
add(!/\.hw-recent-list\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/.test(styles), '首页最近记录列缺少 minmax(0,1fr)，长标题会撑开并压到相邻栏');
add(/\.hw-bottom\s*\{[^}]*display:\s*none/.test(styles), '首页工作台在窄屏又被整段隐藏');
add(/(?:解几|解析几何)[^\n]{0,20}92\s*道/.test(allSource), '页面仍含解析几何 92 的旧计数');
add(!(/<b>A<\/b>高代错题/.test(js) && /<b>GA<\/b>高代题库/.test(js)), '规范页编号速查必须区分错题条目与题库编号');
add(/仅本机保存<\/span><\/span>\s*·\s*数据保存在浏览器与自建服务里/.test(js), '页脚仍把“仅本机保存”和“自建服务”并列');
add(/从空白开始/.test(js), '首页仍有“从空白开始”旧文案');

const serviceWorker = read(path.join(SRC, 'static', 'sw.js'));
add(!/url\.pathname\.indexOf\('\/api\/'\)\s*===\s*0/.test(serviceWorker), 'Service Worker 可能把 /api 私有响应写入缓存');
add(!/CACHE_VERSION/.test(serviceWorker) || !/'sike-cuotiben-'\s*\+\s*CACHE_VERSION/.test(serviceWorker), 'Service Worker 缓存名没有绑定版本，旧页面可能继续命中');
add(!/req\.headers\.get\('range'\)/.test(serviceWorker), 'Service Worker 可能缓存 Range 分段响应');
const notFoundHtml = read(path.join(SRC, 'static', '404.html'));
add(!/spa_redirect/.test(notFoundHtml), '404 页不会把深链还原到查询参数路由');
const coreJs = read(path.join(SRC, 'js', '00-core.js'));
add(!/var safeStorage =/.test(coreJs) || !/memoryOnly/.test(coreJs), '缺少带内存降级的 safeStorage');
// 00-core 是唯一存储出口；48-changelog 只在更新文案里提到 localStorage，不是运行代码。
add(/localStorage\.(getItem|setItem|removeItem)/.test(jsFiles.filter((f) => f !== '00-core.js' && f !== '48-changelog.js').map((f) => read(path.join(SRC, 'js', f))).join('\n')), '仍有模块绕过 safeStorage 直接读写 localStorage');
const initJs = read(path.join(SRC, 'js', '90-init.js'));
add(!/function focusRouteHeading\(\)/.test(initJs) || !/focusRouteHeading\(\);/.test(initJs), '路由切换后没有恢复标题焦点');
add(!/unhandledrejection/.test(initJs) || !/showFatalError/.test(initJs), '缺少全局错误边界');
add(!/\.fatal-error\s*\{/.test(styles) || !/min-height:\s*44px/.test(styles), '缺少错误卡片或移动端 44px 触控目标');
add((read(path.join(SRC, 'index.template.html')).match(/http-equiv="Cache-Control"/g) || []).length > 0, 'HTML 仍有 Cache-Control meta，会强制绕过缓存重复下载 15MB');
add(!/getItem\((?:notebookStoragePrefix\s*\+\s*)?key\)\s*!==\s*str/.test(coreJs), 'safeStorage 没有回读校验，静默写入失败会被当成成功');
const server = read(path.join(ROOT, 'server.js'));
add(!/function resolveSafeAiBaseUrl/.test(server) || !/requestJson\(/.test(server) || /fetch\(aiEndpoint/.test(server), 'server.js 缺少 AI 上游 SSRF 防护或未固定 DNS');
add(!/req\.destroy\(\)/.test(server), 'server.js 超大请求体没有中止连接');
add(!/application\/manifest\+json/.test(server), 'server.js 缺少 webmanifest MIME');
add(/writeHead\([^)]*200[^)]*\)[\s\S]{0,120}index\.html/.test(server), 'server.js 可能仍把缺失静态资源回退成首页 200');
add(!/securityHeaders/.test(server), 'server.js 缺少基本安全响应头');

const changelog = read(path.join(SRC, 'js', '48-changelog.js'));
const sandbox = {
  window: {},
  document: {
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    getElementById() { return null; }
  },
  console
};
vm.runInNewContext(changelog + '\n;globalThis.__UPDATE_LOG__ = UPDATE_LOG;', sandbox, { filename: '48-changelog.js' });
const logs = sandbox.__UPDATE_LOG__;
add(!Array.isArray(logs) || !logs.length, '更新记录无法解析');

const keys = logs.map((b) => b.date + '|' + b.title);
add(new Set(keys).size !== keys.length, '更新记录存在同一天同标题的重复块');
const dates = logs.map((b) => b.date);
add(new Set(dates).size !== dates.length, '更新记录同一天存在多块，需合并为一块：' + dates.join(','));
add(/UPDATE_LOG\[0\]\.date\s*=/.test(changelog), '更新记录日期仍会被构建日静默改写');
for (let i = 1; i < dates.length; i++) add(dates[i] > dates[i - 1], '更新记录日期未按新到旧排列：' + dates[i - 1] + ' → ' + dates[i]);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
dates.forEach((d) => add(d > today, '更新记录日期晚于今天：' + d));
add(!dates.includes('2026-11-03'), '缺少 2026-11-03 更新记录');
add(!dates.includes('2026-11-15'), '缺少 2026-11-15 更新记录');
add(dates.filter((d) => d <= '2026-11-16').length !== 25, '2026-11-16 及更早的历史版本不是 25 个');
add(/解几题库[^\n]*900/.test(changelog.slice(changelog.indexOf('2026-11-05'), changelog.indexOf('2026-11-04'))), '最新更新仍含解析几何 900 旧计数');
add(!/["\']title["\']:\s*["\']题库方案["\']/.test(changelog), '11-03 未改为题库方案，可能与 11-04 重建冲突');
add(!/["\']title["\']:\s*["\']题库与界面["\']/.test(changelog), '缺少 11-04 题库重建记录');
logs.forEach((b) => {
  const items = Array.isArray(b.items) ? b.items : [];
  const groups = new Set(items.map((it) => it.group).filter(Boolean));
  add(!b.date || !b.title, '更新记录缺少日期或标题');
  add(!items.length, b.date + ' 更新记录没有条目');
  add(Array.from(b.title).length > 10, '更新标题超过 10 字：' + b.title);
  items.forEach((it) => add(!it.group || !it.text, b.date + ' 更新条目缺少分组或正文'));
});

const readme = read(path.join(ROOT, 'README.md'));
add(/(?:解析几何|解几)[^\n]{0,30}901/.test(readme), '仓库 README 仍含解析几何 901 旧计数');
add(/8251/.test(readme), '仓库 README 仍含 8251');
add(/(?:解几|解析几何)[^\n]{0,20}92\s*道/.test(readme), '仓库 README 仍含解析几何 92 的旧计数');
add(!readme.includes('3554833568@qq.com'), '仓库 README 缺少邮箱');

const headings = Array.from(readme.matchAll(/^### (\d{4}-\d{2}-\d{2}) · (.+)$/gm)).map((m) => ({
  date: m[1],
  title: m[2].trim(),
  start: m.index,
  bodyStart: m.index + m[0].length
}));
add(!headings.length, '仓库 README 没有可核对的更新块');
headings.forEach((h, i) => {
  const next = headings[i + 1];
  const body = readme.slice(h.bodyStart, next ? next.start : undefined);
  const log = logs.filter((b) => b.date === h.date && b.title === h.title)[0];
  if (!log) {
    problems.push('README 更新块在 UPDATE_LOG 中找不到：' + h.date + ' · ' + h.title);
    return;
  }
  const count = body.match(/\*\*(\d+) 项 · (\d+) 组\*\*/);
  if (!count) {
    problems.push('README 更新块缺少计数：' + h.date + ' · ' + h.title);
    return;
  }
  const rows = Array.from(body.matchAll(/^\| \*\*(.+?)\*\* \|/gm)).map((m) => m[1].trim());
  const rowGroups = new Set(rows);
  const items = log.items || [];
  const itemGroups = new Set(items.map((it) => it.group));
  const n = Number(count[1]);
  const m = Number(count[2]);
  if (n !== items.length) problems.push('README 项数与代码不一致：' + h.date + ' ' + n + ' vs ' + items.length);
  if (m !== itemGroups.size) problems.push('README 组数与代码不一致：' + h.date + ' ' + m + ' vs ' + itemGroups.size);
  if (rows.length !== n) problems.push('README 表格行数与项数不一致：' + h.date + ' ' + rows.length + ' vs ' + n);
  if (rowGroups.size !== m) problems.push('README 表格分组数与组数不一致：' + h.date + ' ' + rowGroups.size + ' vs ' + m);
});

const latest = logs[0];
const latestHeading = headings[0];
if (!latestHeading || latestHeading.date !== latest.date || latestHeading.title !== latest.title) {
  problems.push('README 最新更新标题与 UPDATE_LOG[0] 不一致');
} else {
  const next = headings[1];
  const latestBlock = readme.slice(latestHeading.bodyStart, next ? next.start : undefined);
  if (!/assets\/v2\/[0-9]+[a-z]?-changelog\.png/.test(latestBlock)) problems.push('README 最新更新块缺少更新记录截图');
  if (/20261108-changelog\.png/.test(readme)) problems.push('README 仍引用旧的 20261108 更新记录截图');
  const notifyGroups = (latest.notifyItems || []).map((it) => it.group);
  notifyGroups.forEach((g) => add(!(latest.items || []).some((it) => it.group === g), '最新通知条目不在更新记录中：' + g));
  const summary = String(latest.summary || '').trim();
  const notifySummary = String(latest.notifySummary || '').trim();
  add(!summary, '最新更新缺少摘要');
  add(summary.length > 180, '最新更新摘要过长：' + summary.length + ' 字');
  add(!notifySummary, '最新更新缺少通知摘要');
  add(notifySummary.length > 160, '最新更新通知摘要过长：' + notifySummary.length + ' 字');
  add(!latestBlock.includes(summary), 'README 最新更新摘要与更新记录不一致');
  const seenItems = new Set();
  (latest.items || []).forEach((it) => {
    const key = String(it.group || '') + '\u0000' + String(it.text || '');
    add(seenItems.has(key), '最新更新出现重复分组与正文：' + it.group);
    seenItems.add(key);
  });
  const seenNotify = new Set();
  (latest.notifyItems || []).forEach((it) => {
    const key = String(it.group || '') + '\u0000' + String(it.text || '');
    add(seenNotify.has(key), '最新通知出现重复分组与正文：' + it.group);
    seenNotify.add(key);
  });
  if (/^\| \*\*/m.test(latestBlock)) {
    const rows = (latestBlock.match(/^\| \*\*/gm) || []).length;
    if (rows !== (latest.items || []).length) problems.push('README 最新更新表格行数不一致');
  }
}
const imageRefs = Array.from(readme.matchAll(/src="(assets\/v2\/[^"]+)"/g)).map((m) => m[1]);
const imageRoots = [path.join(ROOT, '导出', 'assets-v2'), path.join(ROOT, 'assets', 'v2')].filter((dir) => fs.existsSync(dir));
if (imageRoots.length) {
  imageRefs.forEach((ref) => {
    const name = path.basename(ref);
    const local = imageRoots.map((dir) => path.join(dir, name)).find((file) => fs.existsSync(file));
    add(!local, 'README 引用的截图不存在：' + ref);
  });
}


const badgeColors = Array.from(readme.matchAll(/img\.shields\.io\/badge\/[^"?]*-([0-9A-Fa-f]{6})\?/g)).map((m) => m[1].toUpperCase());
add(badgeColors.length !== 9, '仓库徽章不是 9 个');
add(new Set(badgeColors).size !== badgeColors.length, '仓库徽章颜色有重复：' + badgeColors.join(','));

// 同一天只允许一条发布记录：README、CHANGELOG 与更新记录里不能再出现 .3.x 这类点分版本号。
const changelogMd = read(path.join(ROOT, 'CHANGELOG.md'));
[['README.md', readme], ['CHANGELOG.md', changelogMd], ['src/js/48-changelog.js', changelog]].forEach(([name, text]) => {
  add(/\bv?\d{4}\.\d{2}\.\d{2}\.\d+\b/.test(text), name + ' 仍含点分版本号；同一天只保留一条发布记录');
});
const readmeSourceZip = /releases\/download\/v\d{4}\.\d{2}\.\d{2}\/source\.zip/.test(readme);
const readmeReleasePending = /RELEASE-PENDING/.test(readme);
add(!readmeSourceZip && !readmeReleasePending, 'README 需给出日期 Release 的源码链接，或明确标注 Release 待发布');
add(readmeSourceZip && readmeReleasePending, 'README 不能同时标注 Release 待发布和源码下载链接');

// CHANGELOG.md 的最新一块必须与网页更新记录同步，避免同一日期在两处出现不同计数与条目。
const clFirst = changelogMd.match(/^## ([^\n]+)\n\n(\d{4}-\d{2}-\d{2})\n\n\*\*(\d+) 项 · (\d+) 组\*\*/m);
add(!clFirst, 'CHANGELOG.md 缺少最新更新块');
if (clFirst) {
  const clStart = changelogMd.indexOf(clFirst[0]);
  const clEnd = changelogMd.indexOf('\n## ', clStart + clFirst[0].length);
  const clBody = changelogMd.slice(clStart, clEnd < 0 ? undefined : clEnd);
  const clItems = (clBody.match(/^- \*\*/gm) || []).length;
  const latestGroups = new Set((latest.items || []).map((it) => it.group)).size;
  add(clFirst[1].trim() !== latest.title || clFirst[2] !== latest.date, 'CHANGELOG.md 最新块标题/日期与更新记录不一致');
  add(Number(clFirst[3]) !== (latest.items || []).length || Number(clFirst[4]) !== latestGroups || clItems !== (latest.items || []).length, 'CHANGELOG.md 最新块计数/条目与更新记录不一致');
}

// README 只展开最新一块，11-14 及更早全部收进 details。
const updateStart = readme.indexOf('## 更新记录');
const updateDetails = updateStart >= 0 ? readme.indexOf('<details>', updateStart) : -1;
add(updateStart < 0 || updateDetails < 0, 'README 没有把历史更新收进 details');
if (updateStart >= 0 && updateDetails > updateStart) {
  const visible = readme.slice(updateStart, updateDetails);
  add((visible.match(/^### \d{4}-\d{2}-\d{2}/gm) || []).length !== 1, 'README 更新记录只能展开最新一块');
  const historyCount = new Set(dates).size - 1;
  const prevDate = logs[1].date;
  const historyTitle = '<summary>历史更新 · ' + prevDate + ' 及更早 · ' + historyCount + ' 个版本</summary>';
  add(!readme.slice(updateDetails, updateDetails + 160).includes(historyTitle), 'README 历史折叠标题必须是 ' + historyTitle);
}

['advanced-algebra', 'mathematical-analysis', 'analytic-geometry', 'western-economics'].forEach((s) => {
  add(!fs.existsSync(path.join(ROOT, 'skills', s, 'SKILL.md')), '缺少开源 skill：skills/' + s);
});

if (problems.length) {
  console.error(JSON.stringify({ ok: false, problems }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, totals, dates: dates.length }, null, 2));

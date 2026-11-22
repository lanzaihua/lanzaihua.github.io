# -*- coding: utf-8 -*-
import json, os, re, subprocess, urllib.request, urllib.error
root = r'D:\学习\大一\错题本网页'
out = r'D:\dsh-tmp\release'
TAG = 'v2026.11.22'
STATIC = 'sike-cuotiben-static-v2026.11.22.zip'
url = subprocess.run(['git', '-C', root, 'remote', 'get-url', 'origin'], capture_output=True, text=True, encoding='utf-8').stdout.strip()
m = re.search(r'https://([^@]+)@github\.com/([^/]+)/(.+?)(?:\.git)?$', url)
token, owner, repo = m.groups()
if token.startswith('x-access-token:'):
    token = token.split(':', 1)[1]
base = 'https://api.github.com/repos/%s/%s' % (owner, repo)
headers = {'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json', 'User-Agent': 'dsh-release'}
def api(path, method='GET', data=None, ctype='application/json'):
    body = None
    if data is not None:
        body = data if isinstance(data, bytes) else json.dumps(data).encode('utf-8')
    h = dict(headers)
    if body:
        h['Content-Type'] = ctype
    req = urllib.request.Request(base + path, data=body, method=method, headers=h)
    with urllib.request.urlopen(req, timeout=300) as r:
        raw = r.read()
        return json.loads(raw.decode('utf-8')) if raw else {}
body = r'''## 四科错题本 v2026.11.22 · 通知、难度与题库收口

**9 项 · 9 组**

题库扩至 14908 题：补入高代习题精选 168 道、辅导书补充题 3 道、吉米第 5–6 卷 1314 道（六卷累计 3759 道）；通知筛选、难度星级、AI 协议与 DOCX 修复；全库逐题复核完成。231 项测试通过。

### 本轮更新
- 精选补录：高等代数习题精选精解第三批补录 168 道，十章例题逐条对账，重复题与 OCR 残缺题跳过；高等代数 2429，全库 14908。
- 辅导补录：高等代数辅导与习题解答第四版补充题逐号对账，补入第 2 章第 5 题、第 4 章第 3、8 题共 3 道；第 2 章第 6 题因电路图 OCR 缺失不猜题。
- 六卷补录：吉米多维奇第 5–6 卷按 300dpi 页图逐题核对，补入 1314 道（第 5 卷 753、第 6 卷 561），六卷累计 3759 道；重复题跳过，原书印误在解析中注明。
- 通知修复：四类筛选独立成固定一行，不再被长列表压扁或裁掉；筛选、展开和删除时筛选位置都不跳。更新通知被删除或旧版缺失时，下次打开会重新提醒。
- 难度星级：全库 14908 题按内容重新标定 1–5 星，同一章同一题型按题干、子问、关键词与解答长度排序，每星至少 10 题；卡片、筛选与组卷读同一个数字。
- 全库复核：全库 14908 题按分片独立复核完成，修正错答、错选项与含糊解析；148 条选项或设问歧义在复核记录中单列。
- 自定义协议：设置新增“自定义（OpenAI 兼容）”和“自定义（Anthropic 兼容）”，Base URL 与模型名手填，厂商新增兼容接口时无需改代码。
- 导出修复：DOCX 导出补齐花体字母、双向箭头、组合数、重音与大型运算符，修正多字符上标被截断；71 题全章分层样本在 Word 与 WPS 各导出 68 页，逐页复核页数一致、0 残留 LaTeX 命令、0 越界。
- 防复发：新增通知面板真实浏览器门禁（四类筛选完整可见、不被裁切）、难度分布审计和 231 项回归；全库渲染、严格 QA、LaTeX、数学语言审计保持 0 问题。

### 验证
- 回归测试 231 项通过；严格题库 QA 14908 唯一、problems 0 / warnings 0；教材课后 1876、习题集 4682。
- 全库渲染审计 14908 题 0 失败；数学语言审计 165744 字段 0；574 点记忆/考场用法审计 0 失败。
- 公式、模拟卷、筛选、期末复习、搜索、通知、8 视口浏览器、无障碍、性能、拆包、尺寸与发布一致性门禁通过。
- BUILD_ID 2026.11.22-76312cfe；GitHub Pages 与 Release 以同一提交构建。

完整记录见仓库 docs/VERIFICATION.md、docs/audit/BANK-INGEST-COVERAGE.md 与 docs/reports/。'''
try:
    rel = api('/releases/tags/' + TAG)
except urllib.error.HTTPError as e:
    if e.code != 404:
        raise
    rel = api('/releases', method='POST', data={'tag_name': TAG, 'name': '四科错题本 v2026.11.22 · 通知、难度与全库复核', 'body': body, 'draft': False, 'prerelease': False})
    print('created release', rel['id'])
for a in rel.get('assets', []):
    if a['name'] in ('source.zip', 'SHA256SUMS', STATIC):
        api('/releases/assets/%d' % a['id'], method='DELETE')
        print('deleted', a['name'])
for name in ['source.zip', STATIC, 'SHA256SUMS']:
    p = os.path.join(out, name)
    req = urllib.request.Request('https://uploads.github.com/repos/%s/%s/releases/%d/assets?name=%s' % (owner, repo, rel['id'], name), data=open(p, 'rb').read(), method='POST', headers=dict(headers, **{'Content-Type': 'application/octet-stream'}))
    with urllib.request.urlopen(req, timeout=600) as r:
        a = json.loads(r.read().decode('utf-8'))
    print('uploaded', a['name'], a['size'])
api('/releases/%d' % rel['id'], method='PATCH', data={'body': body, 'name': '四科错题本 v2026.11.22 · 通知、难度与全库复核', 'target_commitish': 'main'})
print('body updated')
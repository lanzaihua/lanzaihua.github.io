# -*- coding: utf-8 -*-
import json, os, re, subprocess, urllib.request, urllib.error
root = r'D:\学习\大一\错题本网页'
out = r'D:\dsh-tmp\release'
TAG = 'v2026.11.28'
STATIC = 'sike-cuotiben-static-v2026.11.28.zip'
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
body = r'''## 四科错题本 v2026.11.28 · 分享链接与图形板

**2 项 · 2 组**

题库、错题、模板、模拟卷、模拟考记录、手写笔记与知识笔记支持只读分享链接，换设备、换浏览器也能打开；新增四科通用图形板，题目与解答都能配图，DOCX 与分享链接一并带图。首批 11 道典型作图题已配好并校验，更多作图题仍在校对。240 项测试通过。

### 本轮更新
- 分享链接：题库题、错题、模板、模拟卷、模拟考记录、手写笔记与知识笔记新增「复制链接」；内容压缩进 URL，打开后只读展示题目、解答、试卷或笔记页，不依赖分享者的本机 IndexedDB，也不写入查看者的数据。手写笔记最多带 40 页压缩图；链接超过浏览器可处理长度时明确提示，不静默截断；用 file:// 打开的本机文件会提示链接不能跨设备，不复制假链接。
- 图形板：四科新增点、线段、直线、圆、多边形、向量、函数、参数曲线、圆锥曲线、区域与文字工具；题目、标准解答、详细解析、错题、模拟卷、模拟考和分享链接都能配图，DOCX 导出写入 word/media PNG。首次使用有三步提示，设置里可恢复。首批 11 道作图题（解析几何二次曲线、数学分析函数图像、西经 IS-LM）已配图并核对残差；3D 曲面与其余作图题仍在校对，不冒充全部完成。

### 验证
- 回归测试 240 项通过；新增 4 项分享单元测试与 4 项图形单元测试（表达式白名单、SVG 转义、全部图形规范渲染、7 类入口接线）。
- qa:share：七类内容生成链接并在全新浏览器上下文以 390/768/1440 打开；qa:figure：390/768/1440 验证题库图、错题插入、模拟卷配图、教程重置与横向溢出，0 failures。
- 严格题库 QA 15010 唯一、problems 0 / warnings 0；教材课后 1876、习题集 4784；全库渲染审计 0 失败。
- 公式、模拟卷、筛选、期末复习、搜索、通知、8 视口浏览器、无障碍、性能、拆包、尺寸与发布一致性门禁继续通过。
- BUILD_ID 2026.11.28-440f978a；GitHub Pages 与 Release 以同一提交构建。

完整记录见仓库 docs/VERIFICATION.md、docs/audit/BANK-INGEST-COVERAGE.md 与 docs/reports/。'''
try:
    rel = api('/releases/tags/' + TAG)
except urllib.error.HTTPError as e:
    if e.code != 404:
        raise
    rel = api('/releases', method='POST', data={'tag_name': TAG, 'name': '四科错题本 v2026.11.28 · 分享链接与图形板', 'body': body, 'draft': False, 'prerelease': False})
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
api('/releases/%d' % rel['id'], method='PATCH', data={'body': body, 'name': '四科错题本 v2026.11.28 · 分享链接与图形板', 'target_commitish': 'main'})
print('body updated')
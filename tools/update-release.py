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
body = r'''## 四科错题本 v2026.11.28 · 跨设备分享链接

**1 项 · 1 组**

新增题库、错题、模板、模拟卷、模拟考记录、手写笔记与知识笔记的只读分享链接；内容压缩在链接内，换设备、换浏览器或未登录也能打开；不读取本机数据，链接不含 API Key。236 项测试通过。

### 本轮更新
- 分享链接：题库题、错题、模板、模拟卷、模拟考记录、手写笔记与知识笔记新增「复制链接」；内容压缩进 URL，打开后只读展示题目、解答、试卷或笔记页，不依赖分享者的本机 IndexedDB，也不写入查看者的数据。手写笔记最多带 40 页压缩图；链接超过浏览器可处理长度时明确提示，不静默截断；用 file:// 打开的本机文件会提示链接不能跨设备，不复制假链接。

### 验证
- 回归测试 236 项通过；新增 4 项分享单元测试（gzip 往返、字段白名单、版本/空内容拒绝、七类入口接线）。
- 新增 qa:share 浏览器门禁：七类内容在 390 宽生成链接，并在全新浏览器上下文以 390/768/1440 打开；标题、公式、笔记图片完整，0 个 .math-raw、0 个裸 $、0 横向溢出，解压后的链接不含密钥字段。
- 严格题库 QA 15010 唯一、problems 0 / warnings 0；教材课后 1876、习题集 4784；全库渲染审计 0 失败。
- 公式、模拟卷、筛选、期末复习、搜索、通知、8 视口浏览器、无障碍、性能、拆包、尺寸与发布一致性门禁继续通过。
- BUILD_ID 2026.11.28-be15b597；GitHub Pages 与 Release 以同一提交构建。

完整记录见仓库 docs/VERIFICATION.md、docs/audit/BANK-INGEST-COVERAGE.md 与 docs/reports/。'''
try:
    rel = api('/releases/tags/' + TAG)
except urllib.error.HTTPError as e:
    if e.code != 404:
        raise
    rel = api('/releases', method='POST', data={'tag_name': TAG, 'name': '四科错题本 v2026.11.28 · 跨设备分享链接', 'body': body, 'draft': False, 'prerelease': False})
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
api('/releases/%d' % rel['id'], method='PATCH', data={'body': body, 'name': '四科错题本 v2026.11.28 · 跨设备分享链接', 'target_commitish': 'main'})
print('body updated')
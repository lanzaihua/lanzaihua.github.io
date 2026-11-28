# -*- coding: utf-8 -*-
import json, os, re, subprocess, urllib.request, urllib.error
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.environ.get('RELEASE_OUT', os.path.join(root, '..', 'release-assets'))
TAG = 'v2026.11.28'
STATIC = 'sike-cuotiben-static-v2026.11.28.zip'
url = subprocess.run(['git', '-C', root, 'remote', 'get-url', 'origin'], capture_output=True, text=True, encoding='utf-8').stdout.strip()
token = os.environ.get('GITHUB_TOKEN', '')
m = re.search(r'https://(?:([^@]+)@)?github\.com/([^/]+)/(.+?)(?:\.git)?$', url)
if m:
    cred, owner, repo = m.groups()
    if cred:
        token = cred.split(':', 1)[1] if cred.startswith('x-access-token:') else cred
else:
    m = re.search(r'git@github\.com:([^/]+)/(.+?)(?:\.git)?$', url)
    if not m:
        raise SystemExit('cannot parse git remote: ' + url)
    owner, repo = m.groups()
if not token:
    raise SystemExit('GITHUB_TOKEN is required when the remote is SSH')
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
body = r'''## 四科错题本 v2026.11.28 · 分享短链接与图形

**5 项 · 5 组**

七类内容支持只读长链接，并可选用 9 位短链接（需配置 Cloudflare Worker）；四科图形板可画函数、曲线、多边形并嵌入 DOCX；知识笔记关系图谱自动推断连线，手机端优先显示画布。分享页可一键加入对应库；模拟考底栏、通知筛选与设置分组收口。262 项测试通过，短链 Worker 16 项；本站 Pages 待发布。

### 本轮更新
- 分享链接：题库题、错题、模板、模拟卷、模拟考记录、手写笔记与知识笔记新增「复制链接」；内容压缩进 URL，打开后只读展示题目、解答、试卷或笔记页，不依赖分享者的本机 IndexedDB，也不写入查看者的数据。手写笔记最多带 40 页压缩图；链接超过浏览器可处理长度时明确提示，不静默截断；用 file:// 打开的本机文件会提示链接不能跨设备，不复制假链接。
- 图形板：四科新增点、线段、直线、圆、多边形、向量、函数、参数曲线、圆锥曲线、区域与文字工具；题目、标准解答、详细解析、错题、模拟卷、模拟考和分享链接都能配图，DOCX 导出写入 word/media PNG。首次使用有三步提示，设置里可恢复。首批 11 道作图题（解析几何二次曲线、数学分析函数图像、西经 IS-LM）已配图并核对残差；另补 6 道二次曲面 3D 线框（旋转抛物面、圆锥面、双叶双曲面、椭圆抛物面、双曲抛物面），3D 曲面题共 8 道。题库其余函数图像题按需配图，不冒充全库每题都有图。
- 交互收口：分享页可一键加入对应库；AI 录入与 AI 出卷先做题干去重（相似度 >50% 视为重复）；模拟考底栏与 360px 通知筛选不再贴边或挤成 3+1；设置页新增「绘图与笔记」，绘图提示回到正确位置；笔记与知识笔记可直接插入图形板画的图。
- 短链接：题库题、错题、模板、模拟卷、模拟考记录、手写笔记与知识笔记可选择 9 位短链接；内容压缩后经用户明确同意上传到 Cloudflare Worker + D1，任何设备可读；撤销令牌只存本机，撤销后立即清空云端载荷；未配置服务时自动禁用并保留长链接。
- 关系图谱：知识笔记正文里的科目、章节、574 个知识点与标签参与匹配，显式 [[双链]] 保留方向；共同知识点、同章、同标签或正文高度相近才连线，只表示科目的宽泛标签不单独连线。节点自动布局并避让标签，可拖动、滚轮缩放；点节点显示完整依据，双击打开笔记。手机端打开图谱时直接显示画布，不再先滚过笔记列表；返回编辑只保留一处。

### 验证
- 回归测试 262 项通过；短链 Worker 测试 16 项、短链浏览器 QA 23 项检查；新增 7 项短链契约、4 项分享、4 项图形与 5 项关系图谱单元测试。
- 短链接 Worker 已部署；Pages 端需以 SHORTLINK_API_BASE 与 Turnstile Site Key 构建后才会启用短链入口；未配置时界面保留长链接并禁用短链。
- qa:share：七类内容生成链接并在全新浏览器上下文打开；qa:figure：390/768/1440 验证题库图、错题插入、模拟卷配图、教程重置与横向溢出；qa:kb-graph：390/768/1440 验证 13 条笔记、22 条关系、知识点命中、回链与缩放，0 failures。
- 严格题库 QA 15010 唯一、problems 0 / warnings 0；教材课后 1876、习题集 4784；全库渲染审计 0 失败。
- 公式、模拟卷、筛选、期末复习、搜索、通知、8 视口浏览器、无障碍、性能、拆包、尺寸与发布一致性门禁继续通过。
- 本地构建以构建输出为准；Pages 与 Release 在未完成发布验收前不宣称线上短链可用。

完整记录见仓库 docs/VERIFICATION.md、docs/audit/BANK-INGEST-COVERAGE.md 与 docs/reports/。'''
try:
    rel = api('/releases/tags/' + TAG)
except urllib.error.HTTPError as e:
    if e.code != 404:
        raise
    rel = api('/releases', method='POST', data={'tag_name': TAG, 'name': '四科错题本 v2026.11.28 · 分享短链接与图形', 'body': body, 'draft': False, 'prerelease': False})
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
api('/releases/%d' % rel['id'], method='PATCH', data={'body': body, 'name': '四科错题本 v2026.11.28 · 分享短链接与图形', 'target_commitish': 'main'})
print('body updated')
# 短链接分享 v1.0 · 当前实现审计

审计日期：2026-11-28（Asia/Shanghai）
基准分支：`main` · 提交 `27bab16` · 构建号 `2026.11.28-af3bfc83`
工作区：tracked 文件干净；新功能分支 `feature/shortlink-sharing-v1`

本文件只记录仓库中真实存在的文件、函数与调用关系。未执行过的验证会标为“未验证”。

## 1. 长链接生成入口

| 场景 | 入口 | 文件 |
|---|---|---|
| 题库卡“复制链接” | `data-act="share" data-share-kind="bank"` | `src/js/30-library.js:594` |
| 模板“复制链接” | `data-act="share" data-share-kind="template"` | `src/js/30-library.js:422` |
| 知识笔记“复制链接” | `data-act="share" data-share-kind="kb"` | `src/js/51-knowledge.js:211` |
| 手写笔记“分享” | `data-act="share" data-share-kind="notebook"` | `src/js/49-notes.js:566,767` |
| 模拟卷“复制分享链接” | `data-act="share" data-share-kind="paper"` | `src/js/60-paper-edit.js:67` |
| 模拟考记录“链接” | `data-act="share" data-share-kind="exam"` | `src/js/59-exam.js:522` |
| 错题详情“复制链接” | `copyLink(entryId)` → `shareEntryLink(entryId)` | `src/js/90-init.js:123-126`、`src/js/05-share.js:544-546` |
| 分享页自身“复制本页链接” | `data-act="share-copy-current"` | `src/js/05-share.js:368`、`90-init.js:444` |

统一事件处理：`src/js/90-init.js:437-443` 读取 `data-share-kind/id/index`，调用
`shareCopyKind(kind, id, index, el)`。

## 2. 序列化与压缩

文件：`src/js/05-share.js`

- 版本：`SHARE_VERSION = 1`（第 5 行），写入 payload 的 `v` 字段（第 207 行）。
- 上限：`SHARE_MAX_TOKEN = 1500000`、`SHARE_MAX_PAYLOAD = 2000000`（第 6-7 行，字符数，不是 UTF-8 字节数）。
- 压缩：`sharePackText(text)`（第 35-47 行）使用浏览器原生 `CompressionStream('gzip')`，输出 `g.<base64url>`；不支持时回退 `u.<base64url>`。
- Base64URL：`shareBytesToB64url` / `shareB64urlToBytes`（第 17-33 行）。
- 解压：`shareUnpackText(token)`（第 49-67 行）用 `DecompressionStream('gzip')`。
- 编码入口：`shareEncodePayload(payload)`（第 322-328 行）→ `JSON.stringify` → `sharePackText`。
- 解码入口：`shareDecodePayload(kind, token)`（第 330-336 行）→ `JSON.parse` → `shareValidatePayload`。
- 载荷校验：`shareValidatePayload(payload, kind)`（第 281-320 行）按 kind 重建白名单字段；
  错题/题库等结构化数据经 `shareSafeData`（第 69-87 行）深度 6、数组 300、字符串 30000 截断，
  并剔除 `apiKey/token/secret/password/attachments/draw/strokes/image/src/dataUrl`。
- 分享种类：`bank/template/entry/paper/exam/notebook/kb`（第 10-15 行）。

结论：短链接只应保存**已经生成的 token 字符串**，接收端复用 `shareUnpackText` 与
`shareValidatePayload`，不改旧载荷结构。

## 3. 长链接 URL

`shareBaseUrl()`（第 89-96 行）取 `location.origin + location.pathname`（去掉 hash）；
`shareUrl(kind, token)`（第 98-100 行）生成：

```
<base>#/share/<kind>/<token>
```

路由解析：`src/js/90-init.js:44-65`。`#/share/<kind>/<token>` 设置
`state.activeView = 'share'`，调用 `shareLoad(kind, token)`；`renderMain` 在
`src/js/15-shell.js:535-546` 只渲染分享页，不渲染其他页面。

未知 path 当前会 toast「链接指向的页面不存在，已回到首页」（`90-init.js:88-93`），
因此新增 `#/s/<code>` 必须加入路由白名单，不能走未知路径回退。

## 4. 分享详情渲染

- 加载态/错误态/成功态：`viewShare()`（`05-share.js:457-489`）。
- 内容：`renderMarkdown` 渲染 markdown；图形经 `figureHtml`；手写笔记显示图片网格。
- 工具栏：`shareToolbarHtml(payload)`（第 364-372 行）包含复制本页链接、加入对应库、打开我的错题本。
- 分享解析成功后才 `document.body.classList.add('share-mode')`，页面标题也在此设置。

短链接应复用 `viewShare` 的三种状态和工具栏，不能另写一套内容渲染。

## 5. IndexedDB

文件：`src/js/00-core.js`

- 数据库：`IDB_NAME = 'sanke-cuotiben-store'`，版本 `IDB_VERSION = 1`（第 27-28 行）。
- 对象仓库：`state`，单键 `current` 保存整个 state（第 29-30 行）。
- 升级逻辑：`storageOpenDb()` 的 `onupgradeneeded` 只创建 `state`（第 147-162 行）。
- 其他模块大量依赖该版本；直接在 v1 上加 store 需要提升版本，旧标签页可能触发
  `onblocked`。

决策：短链接管理记录使用**独立数据库** `sanke-shortlink-v1` / store `shares`，
不修改 `sanke-cuotiben-store` 的版本与结构。这样不会影响错题、笔记、复习计划，
也不需要迁移旧数据。

## 6. 现有分享的安全边界

- `shareSafeData` 剔除明显密钥字段；但 markdown 是用户原文，可能包含用户主动写入的敏感内容。
- 手写笔记的页面图片以 data URL 放进 token（`shareBuildNotebook` 第 168-203 行），
  单本最多 40 页、每页宽 760px JPEG 0.62，实际 token 可能达到数百 KB 到 1MB。
- 现有上限是字符数，不是 UTF-8 字节数；服务端必须独立按字节校验，不能信任前端。
- 现有链接不经过服务器，复制即完成；短链接必须新增“上传云端”的明确授权。

## 7. 构建与配置

- `build.js` 把 `src/js/*.js` 按文件名排序拼接进单文件（第 25-26、85 行），
  `05-share.js` 之后可新增 `06-shortlink.js`，无需改动模块加载器。
- 模板占位符在 `src/index.template.html:549-551`；构建时 `build.js:387-398` 替换。
- 当前没有通用运行时配置对象；短链接 API 地址应新增构建期占位符，并允许
  `window.__SHORTLINK_API_BASE__` 运行时覆盖（便于本地 QA，不必改产物）。
- CSP 在 `server.js` 与 `_headers`：`script-src 'self' 'unsafe-inline'`。加载 Turnstile
  需要显式加入 `https://challenges.cloudflare.com`（script/frame/connect）。

## 8. 兼容性风险

1. 旧 `#/share/...` 必须保持原解析与渲染；新增 `#/s/...` 只做并行分支。
2. 旧 payload 没有独立 schema 版本，只有 `v:1`；短链接服务原样存 token，不拆字段，避免升级风险。
3. 把 2MB 字符上限的内容上传到 D1 会超过 256KB；超限时必须保留长链接并提示，不得截断。
4. 分享页是公开只读页；短链接读取接口不得返回撤销令牌、哈希、内部字段。
5. 短链接服务不可用时，`shareCopyKind`、本地保存、IndexedDB、AI、模拟考均不得被阻断。
6. Turnstile 脚本被 CSP 拦下时，前端必须显示“人机验证未就绪”，不能静默上传。
7. 云端 API 地址为空时，短链接入口必须禁用并说明原因，而不是请求相对路径 `/v1`。

## 9. 需要复用 / 需要新增

复用：

- `shareBuildPayload`、`shareEncodePayload`、`shareUnpackText`、`shareValidatePayload`
- `viewShare`、`shareToolbarHtml`、`renderMarkdown`、`figureHtml`
- 现有 hash 路由、dialog 事件委托、`copyPlain`、`toast`、`confirmDialog`

新增：

- `src/js/06-shortlink.js`：API 客户端、独立 IndexedDB、分享方式弹窗、短链路由加载、
  “我的分享”页面。
- `infrastructure/shortlink-worker/`：Worker、D1 迁移、单元/集成测试、wrangler 配置。
- `.github/workflows/deploy-shortlink.yml`、`docs/shortlink/*`。
- 测试：Worker 单元/集成、前端静态契约、浏览器端到端。

## 10. 审计结论

现有分享模块已经具备完整的压缩、URL 编码、校验、渲染与导入链路。短链接 v1.0 应只做
“token 的云端映射”，不重写分享数据结构；前端通过独立模块调用 API，接收端把云端返回的
token 交给现有解析器。这样旧链接零改动，短链接失败也不影响本地优先架构。

# 四科错题本 · 短链接分享 v1.0 · 最终实施报告

日期：2026-11-30（Asia/Shanghai）
分支：main
最终生产构建号：**2026.11.30-1f561ce7**
正式站点：<https://lanzaihua.github.io/>
发布方式：GitHub Actions 从 main 构建并部署 GitHub Pages

## 1. 结论

**短链接分享 v1.0 已在正式站点上线。** 线上构建 2026.11.30-1f561ce7 含 #/s/ 路由、shortlinkApiBase()、非空 API base 与生产 Turnstile sitekey。

- 生产四链路均已用真实 Chromium 实测：创建 600 秒短链、全新上下文跨设备读取、用一次性令牌撤销、10 秒短链到期。
- 创建不再依赖本机不可达的第三方挑战域：前端解同源 SHA-256 工作量证明后提交；Worker 保留 Turnstile 校验作为兜底。
- 有效期扩为 21 档，从 10 秒到 3 年、永久与自定义；到期时间在创建前、完成页与撤销信息中显示到秒。
- 我的分享同时列出短链与长链：长链只存本机、完全不上传；短链可撤销；支持全部、短链、长链筛选，点开后返回仍停在我的分享。
- 既有短链 #/s/7OFyLwKED 已恢复，标题公式按 KaTeX 渲染，不再显示 LaTeX 源码。

## 2. 根因与修复

### 2.1 旧构建没有短链代码

11-28 部署到 GitHub Pages 的旧构建不包含 #/s/ 路由与 shortlinkApiBase()。D1 中的记录仍为 active，所以不是数据丢失，而是页面不认识该路由。修复为 Actions 构建与部署，并在发布前检查产物。

### 2.2 短链读取绕开不可达网络

旧前端把 API base 指向本机不可达的第三方短链域名。现统一走可达的 Cloudflare Pages Functions /api 转发到 Worker；该地址只在代码与构建变量中使用，不写进公开文档。

### 2.3 未到期却显示失效

- Worker 的 epochSeconds 把历史毫秒时间戳归一为秒，避免 1.79e12 被当成已过期。
- 前端只跳过 revoked 状态；expired、not_found 与网络错误不再永久写死，会重新回源。
- /status 返回 serverTime、createdAt、expiresAt、revokedAt，前端按服务端时间显示真实到期。

### 2.4 生产人机校验卡住

Turnstile 挑战节点在本机网络不可达，页面停在 Verifying 并报 600010。保留 Turnstile 服务端校验，同时新增同源工作量证明：GET /v1/challenge 签发 HMAC 保护、5 分钟有效的挑战；客户端计算 SHA-256 前导零后随创建请求提交。Worker 校验签名、有效期、难度与摘要，失败再尝试 Turnstile。

### 2.5 过期分享与返回路径

过期或撤销的分享只显示阅读与返回，不再渲染加入按钮，避免把空内容报成“不是正常分享内容”。点击返回按会话记录回到我的分享或总览；#/s/ 路由退出后，空 hash 会重置 activeView 为 overview，分享页不会残留。

### 2.6 同批修复

- 分享页标题只渲染显式 $...$ 公式，编号里的连字符不再被误排成公式。
- 通知四类筛选固定显示计数，选中后列表即时收窄；旧更新通知缺摘要时从同日更新记录原地补全，不重复推送。
- 模拟考跳题按真实吸顶栏高度设置 scroll-margin，390/768/1440 题干完整可见。
- AI 录入把题干写入 e.question，并在题库与错题本双库查重；手工录入的题目块也能命中，命中后提示无需重复添加。
- 我的分享增加长链接记录与筛选；长链只在本机 IndexedDB，复制成功后记录，不上传。

## 3. 架构

~~~text
浏览器
  └─ https://lanzaihua.github.io/（GitHub Pages 前端）
       ├─ 静态资源与题库分片
       └─ fetch(构建时注入的内部 HTTPS 转发端点)
              └─ Pages Functions /api/*  → Worker four-subject-shortlink
                   ├─ 同源 PoW（SHA-256 前导零 + HMAC 签名挑战）
                   ├─ Turnstile siteverify（兜底，生产 fail closed）
                   ├─ D1 four-subject-shortlink（share_links / share_rate_limits）
                   └─ cron 0 3 * * * 清理过期行
~~~

- 正式入口是 GitHub Pages；本报告所述的 Cloudflare 服务负责公开短链与转发；账号和云同步使用独立后端，不使用短链资料库。
- Worker 严格 CORS：允许正式站点来源，其余 Origin 403。
- 转发层重设 Origin、传递客户端 IP 供限流，并统一返回 Cache-Control: no-store。
- 构建变量由 workflow 注入；README、更新记录与公开文档不写内部端点地址。

## 4. 安全与数据边界

- D1 只存 ownerToken 的 HMAC-SHA256，不存明文；比较使用常量时间。
- SQL 全部参数绑定；短码 9 位 Base62，使用 crypto.getRandomValues 与拒绝采样，冲突重试。
- payload 最大 256 KiB UTF-8；服务端 JSON 上限 2 MiB。
- PoW 难度 3（3 个十六进制前导零），挑战 5 分钟有效，签名绑定客户端 IP 哈希；难度限制 1 至 5。
- 生产创建默认受限流约束；Turnstile 缺失或失败时，PoW 通过仍可创建；两者都失败返回 TURNSTILE_FAILED。
- 撤销后立即把 payload 置 NULL；过期与撤销返回明确状态，读取返回 410。
- 响应 no-store、noindex；CORS 无通配符；日志不打印 payload、ownerToken、Turnstile token。
- 云端 payload 对 Cloudflare 可见，不是端到端加密；短链泄露即可读，不是访问控制。
- 撤销令牌只存本机 IndexedDB；丢失后无法撤销，只能等过期或运维删行；轮换 pepper 会使全部旧令牌失效。

## 5. 测试记录（2026-11-30）

| 命令 / 检查 | 结果 |
|---|---|
| npm test | **279 / 279 通过** |
| npm run test:shortlink-worker | **19 / 19 通过** |
| node tools/qa-shortlink.js（mock） | **37 checks，0 failures**；含校验卡与 768 内容高度 |
| 生产创建 + 跨设备读取 | **PASS**，baYZsBviw，新上下文标题正常，pageerror 0 |
| 生产撤销 | **PASS**，200 已撤销，刷新后 410，导入按钮 0 |
| 生产 10 秒过期 | **PASS**，YRW4Fm0zG 到期 410，返回首页成功 |
| npm run verify:build | 三处构建号一致，problems [] |
| npm run verify:shortlink-build | 通过，产物含 API base、sitekey、路由与渲染函数 |
| node tools/qa-site-consistency.js | 2429 / 8352 / 1241 / 2988，33 天 |
| qa-size | root 3.91 MB、dist 38.06 MB、pages 3.91 MB，problems [] |
| 本地 QA | qa:polish、qa:resume、qa:kb-graph、qa:share、qa:figure、qa:a11y、qa:pages、qa:responsive 均通过 |

## 6. 发布流程

1. 构建：SHORTLINK_API_BASE=<内部转发端点> SHORTLINK_TURNSTILE_SITE_KEY=0x4AAAAAAGXCoHTpX5KkMS_z npm run build:pages，复制 dist-pages/index.html 到根 index.html，再 npm run build。
2. 本地门禁：npm test、npm run verify:build、npm run verify:shortlink-build、qa:shortlink。
3. 提交并推送 main；pages.yml 自动构建并部署 GitHub Pages。
4. 线上复核：首页 BUILD_ID、#/s/ 路由、生产创建、跨设备读取、撤销、10 秒过期与 API health。
5. 同日只保留一条 Release，资产与 SHA256SUMS 同步更新。

## 7. 未完成与边界

1. 未做真实高并发或滥用压测；免费额度下的 D1、Worker 与 Turnstile 配额未压测。
2. 未做 Cloudflare 全球多区域延迟对比。
3. PoW 是滥用摩擦与限流补充，不等同于 CAPTCHA；正常创建已不依赖第三方挑战域，Turnstile 仅作兜底。
4. GitHub Pages 的 Actions 部署依赖账号状态；若账号再次被限制，站点可能退回旧构建。发布后必须检查线上 BUILD_ID 与短链读取，不能只看 Actions 成功。

## 8. 发布结论

- 正式站点与短链生产四链路均已实测，既有 7OFyLwKED 可用。
- 构建产物检查、Worker 合同、前端路由与过期处理、AI 双库查重、通知筛选、长链接筛选均有回归测试。
- 报告只写实际执行结果；未完成的压测与全球延迟对比明确列为边界。

# 四科错题本 · 短链接分享 v1.0 · 最终实施报告

日期：2026-11-29（Asia/Shanghai）
分支：main
最终生产构建号：**2026.11.29-498809a9**
正式站点：<https://lanzaihua.github.io/>
发布方式：GitHub Actions 从 main 构建并部署 GitHub Pages

## 1. 结论

**短链接分享 v1.0 已在正式站点上线，图片中的短链 <https://lanzaihua.github.io/#/s/7OFyLwKED> 已用真实浏览器打开验证。**

- GitHub Pages 已从 build_type=legacy 切换为 build_type=workflow，由 .github/workflows/pages.yml 在每次 push main 后构建并部署。
- 线上 BUILD_ID 为 2026.11.29-498809a9，产物包含 #/s/ 路由、shortlinkApiBase()、非空 API base 与生产 Turnstile sitekey。
- 真实浏览器（390×1000）打开 #/s/7OFyLwKED：HTTP 200，标题为 E-010 西方经济学错题，SHORT LINK · 7OFyLwKED 标记存在，公式渲染 105 个 math 元素，无 pageerror、无 console error。
- 短链读写经 Cloudflare 内部 HTTPS 转发端点到达 Worker four-subject-shortlink，再由 D1 读写；该端点地址不写进公开文档，前端构建时注入。
- staging 全链路 **31/31**：创建 9 位短链、ownerToken 只返回一次、跨设备读取、公式渲染、撤销、撤销后 410、60 秒过期、过期后 410。
- 生产 Create 仍要求真人完成 Turnstile；自动化浏览器会被判定为机器人，因此生产“创建”不由 headless 验收冒充，已用真实浏览器完成既有短链读取验收。

## 2. 根因与修复

### 2.1 图片短链为什么打不开

1. 11-28 部署到 GitHub Pages 的旧构建 2026.11.28-af3bfc83 **不包含短链代码**：HTML 中没有 #/s/ 路由，也没有 shortlinkApiBase()。短码记录在 D1 中仍是 active，所以不是数据被删，而是旧页面根本不认识该路由。
2. 恢复 Actions 后部署的新构建一度把 API base 指向 workers.dev；本机网络对该域名超时，导致短链读取失败。
3. 修复为 GitHub Pages 构建时注入可达的 Cloudflare 内部转发端点，并通过 Pages Functions 转发到 Worker。该链路已实测返回 health 200、status active 与完整 payload。

### 2.2 防复发

- tools/verify-shortlink-build.js：构建后检查 dist-pages/index.html 必须含 #/s/、shortlinkLoad(parts[1]、function shortlinkApiBase()、meta description，且 API base 必须为 https、sitekey 必须匹配 ^(0x|1x)[0-9A-Za-z_-]{10,}$；任一缺失非零退出。
- package.json 新增 verify:shortlink-build。
- pages.yml 在 build:pages 之后强制执行该检查，产物不合格不会上传部署。
- quality.yml 的构建环境与 Pages 构建保持一致，并在比对已提交产物前执行同一检查，避免两条流水线产出不同构建号。
- tests/shortlink.test.js 新增契约：workflow 不得使用不可达的 workers.dev 且必须调用 verify:shortlink-build；空配置产物必须失败。当前 9/9 通过。

### 2.3 同批修复

- 旧“网页已更新”通知缺摘要：打开通知面板时从对应日期的更新记录原地补全，不新增第二条、不重复推送。
- 模拟考跳题被 124px 吸顶栏遮挡：按真实顶栏高度写入 --exam-anchor-offset，同时设置 scroll-padding 与 scroll-margin，390/768/1440 题干完整。
- 分享弹窗二次打开旧 Turnstile widget 未清理：挂载前先 remove 并清空容器，再 render。
- 短链有效期由永久/7 天/30 天/1 年扩为 17 档（10 分钟至 3 年、永久、自定义），前端校验 1 分钟至 3 年，Worker 上限同步为 3 年。

## 3. 架构

~~~text
浏览器
  └─ https://lanzaihua.github.io/（GitHub Pages 静态站）
       ├─ 静态资源与题库分片
       └─ fetch(注入的 Cloudflare 内部 HTTPS 转发端点)
              └─ Pages Functions /api/*  → Worker four-subject-shortlink
                   ├─ Turnstile siteverify（生产 fail closed）
                   ├─ D1 four-subject-shortlink（share_links / share_rate_limits）
                   └─ cron 0 3 * * * 清理过期行
~~~

- 正式入口是 GitHub Pages；Cloudflare 侧只作为短链后端与内部转发，不对外宣传地址。
- Worker 严格 CORS：允许 https://lanzaihua.github.io，其余 Origin 403。
- 转发层重设 Origin、传递客户端 IP 供限流，并统一返回 Cache-Control: no-store。
- GitHub Pages 构建变量由 workflow 注入；源码与构建注入可见，README、更新记录与公开文档不写内部端点地址。

## 4. 安全与数据边界

- D1 只存 ownerToken 的 HMAC-SHA256，不存明文；比较使用常量时间。
- SQL 全部参数绑定；短码 9 位 Base62，使用 crypto.getRandomValues 与拒绝采样，冲突重试。
- payload 最大 256 KiB UTF-8；服务端 JSON 上限 2 MiB。
- 生产 Turnstile 缺失或校验失败直接拒绝创建；staging 使用官方测试 secret，只用于链路验收。
- 撤销后立即把 payload 置 NULL；过期与撤销返回明确状态，读取返回 410。
- 响应 no-store、noindex；CORS 无通配符；日志不打印 payload、ownerToken 或 Turnstile token。
- 云端 payload 对 Cloudflare 可见，不是端到端加密；短链泄露即可读，不是访问控制。
- 撤销令牌只存本机 IndexedDB；丢失后无法撤销，只能等过期或运维删行；轮换 pepper 会使全部旧令牌失效。

## 5. 测试记录（2026-11-29）

| 命令 / 检查 | 结果 |
|---|---|
| npm test | **271 / 271 通过** |
| npm run test:shortlink-worker | **16 / 16 通过** |
| node tools/qa-shortlink.js（mock） | **26 checks，0 failures** |
| staging 全链路 acceptance-shortlink-online.js | **31 / 31 PASS**，debug/acceptance-staging/summary.json |
| 生产只读 PRODUCTION_READONLY=1 | **13 / 13 PASS** |
| npm run verify:build | 三处构建号一致，problems [] |
| npm run verify:shortlink-build | 通过，产物含 API base、sitekey、路由与渲染函数 |
| node tools/qa-site-consistency.js | 2429 / 8352 / 1241 / 2988，33 天 |
| 真实浏览器短链读取 | #/s/7OFyLwKED 200，标题、短链标记、公式渲染均通过，无 pageerror |
| 本地 QA | qa:polish 360/390/768/1440 0 failures；qa:resume、qa:kb-graph、qa:share、qa:figure、qa:final、qa:a11y、qa:pages、qa:size、qa:responsive 均通过 |

## 6. 发布流程

1. 构建：SHORTLINK_API_BASE=<内部转发端点> SHORTLINK_TURNSTILE_SITE_KEY=0x4AAAAAAGXCoHTpX5KkMS_z npm run build，再 npm run prepare:pages。
2. 本地门禁：npm test、npm run verify:build、npm run verify:shortlink-build。
3. 提交并 push main；pages.yml 自动构建并部署 GitHub Pages。
4. 线上复核：首页 BUILD_ID、#/s/ 路由、短链读取、API health、CORS 与 404。
5. 同日只保留一条 Release，资产与 SHA256SUMS 同步更新。

## 7. 未完成与边界

1. 生产短链“创建”未由自动化完成：Turnstile 对 Playwright/Edge 自动化返回 600010 或无限 Verifying；官方测试 key 在同一浏览器可立即出 token，说明不是页面、CSP 或 DOM 问题。生产创建仍需真人验证，这是安全设计。
2. 未做真实高并发/滥用压测；免费额度下的 D1 与 Turnstile 配额未压测。
3. 未做 Cloudflare 全球多区域延迟对比。
4. GitHub Pages 的 Actions 部署依赖账号状态；若账号再次被限制，站点会退回旧构建并导致短链 404。发布后必须检查线上 BUILD_ID 与短链读取，不能只看 Actions 成功。

## 8. 发布结论

- 正式站点与短链读取已验证，图片中的 7OFyLwKED 已恢复。
- 发布前产物检查与 CI 契约已加入，防止再次部署“没有短链代码”的旧构建。
- 生产创建仍需真人 Turnstile；报告不把 staging 或自动化结果写成生产创建验收。

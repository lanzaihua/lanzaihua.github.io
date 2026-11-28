# 四科错题本 · 短链接分享 v1.0 · 最终实施报告

日期：2026-11-29（Asia/Shanghai）
分支：main
最终生产构建号：**2026.11.29-16e013a9**
线上镜像：<https://four-subject-notebook.pages.dev/>
短链 API：同源 `https://four-subject-notebook.pages.dev/api` → Worker `four-subject-shortlink`
GitHub Pages：<https://lanzaihua.github.io/> 仍 404（账号级阻塞，未恢复）

## 1. 结论先行

**短链接分享 v1.0 已上线到 Cloudflare Pages 镜像，代码、构建、Worker、D1、Turnstile 与本地/线上只读验收均完成。**

- 生产只读验收 **13/13**：health、CORS 允许/拒绝、题库加载、API base、sitekey、分享双选项、长链、预检、无 token 创建 403、无效 token 创建 403、未知短码 404 与显式 `not_found`。
- staging 全链路 **31/31**：创建 9 位短链、ownerToken 只返回一次、跨设备读取、公式渲染、长链仍可用、我的分享、撤销、撤销后 410、60 秒过期、过期后 410。
- 生产环境的“创建”需要真人完成 Turnstile；headless/headed 自动化浏览器都被 Turnstile 判定为机器人（600010 或卡在 Verifying），不能用测试 key 冒充生产验收。staging 使用 Turnstile 官方测试 sitekey/secret，因此 31/31 证明的是代码与 D1 链路，不是生产人机挑战。
- GitHub Pages 仍不可用：未登录 `github.com/lanzaihua`、仓库主页与 `lanzaihua.github.io` 均 404；Actions dispatch 返回 422 `Actions has been disabled for this user.`。该问题不能由代码修复，详见 `docs/PAGES-RECOVERY.md`。**没有把 github.io 标记为可用，也没有伪造线上地址。**

## 2. 交付物

| 类别 | 文件 | 状态 |
|---|---|---|
| Worker | `infrastructure/shortlink-worker/src/app.js` | 完成并部署 |
| Worker | `infrastructure/shortlink-worker/src/store.js` | 完成并部署 |
| Worker | `infrastructure/shortlink-worker/src/index.js` | 完成并部署 |
| D1 | `infrastructure/shortlink-worker/migrations/0001_create_share_links.sql` | 生产与 staging 均已应用 |
| 配置 | `infrastructure/shortlink-worker/wrangler.toml` | 生产，D1 `fd02bce6-026a-473b-a329-7a35a2bdf4dc` |
| 配置 | `infrastructure/shortlink-worker/wrangler.staging.toml` | staging，独立 D1 与测试 Turnstile secret |
| Pages 代理 | `functions/api/[[path]].js` | Pages Functions 同源转发 |
| 前端 | `src/js/06-shortlink.js` | 完成；修复二次打开 widget 复用 |
| 构建 | `build.js`、`src/index.template.html` | 注入 API base 与 sitekey |
| 线上验收 | `tools/acceptance-shortlink-online.js` | staging 31/31、生产只读 13/13 |
| Worker 测试 | `infrastructure/shortlink-worker/test/worker.test.mjs` | 16/16 |
| 前端 Mock QA | `tools/qa-shortlink.js` | 23 checks |
| 契约测试 | `tests/shortlink.test.js` | 通过（含在 264 项内） |

## 3. 架构

```text
浏览器
  └─ https://four-subject-notebook.pages.dev/
       ├─ 静态站（dist-pages，构建 2026.11.29-16e013a9）
       └─ /api/*  → Pages Functions functions/api/[[path]].js
                      └─ https://four-subject-shortlink.lanzaihua.workers.dev
                           ├─ Turnstile siteverify（生产 fail closed）
                           ├─ D1 four-subject-shortlink（share_links / share_rate_limits）
                           └─ cron 0 3 * * * 清理过期行
```

- 选择同源 `/api` 的原因：本机与部分网络无法直连 `workers.dev`；同源代理同时消除 CORS 与 DNS 依赖。
- Worker 仍保留严格 CORS：`PUBLIC_ORIGIN=https://lanzaihua.github.io`，`DEV_ORIGINS=https://four-subject-notebook.pages.dev`；匿名 Origin 403。
- Pages Functions 重设 `Origin` 为浏览器 Origin，并把 `CF-Connecting-IP` 转成 `X-Forwarded-For`，供 Worker 限流使用；响应去掉上游 CORS 头后按允许 Origin 回写，`Cache-Control: no-store`。

## 4. 安全与数据边界

- D1 只存 ownerToken 的 HMAC-SHA256，不存明文；比较使用常量时间。
- SQL 全部参数绑定；短码 9 位 Base62，使用 `crypto.getRandomValues` 与拒绝采样，冲突重试。
- payload 最大 256 KiB UTF-8；服务端 JSON 上限 2 MiB。
- 生产 Turnstile 缺失或校验失败直接拒绝创建；staging 使用官方测试 secret，仅用于验收。
- 撤销后立即把 payload 置 NULL；过期与撤销返回明确状态，读取返回 410。
- 响应 `no-store`、`noindex`；CORS 无通配符；日志不打印 payload、ownerToken 或 Turnstile token。
- 云端 payload 对 Cloudflare 可见，不是端到端加密；短链泄露即可读，不是访问控制。
- 撤销令牌只存本机 IndexedDB；丢失后无法撤销，只能等过期或运维删行；轮换 pepper 会使全部旧令牌失效。

## 5. 测试记录（2026-11-29）

| 命令 | 结果 |
|---|---|
| `npm test` | **264 / 264 通过**，0 失败，11.0s |
| `npm run test:shortlink-worker` | **16 / 16 通过** |
| `node tools/qa-shortlink.js`（mock） | **23 checks，0 failures** |
| staging 全链路 `acceptance-shortlink-online.js` | **31 / 31 PASS**，`debug/acceptance-staging/summary.json` |
| 生产只读 `PRODUCTION_READONLY=1` | **13 / 13 PASS**，`debug/acceptance-production/summary.json` |
| `node tools/qa-site-consistency.js` | ok true，2429 / 8352 / 1241 / 2988，33 天 |
| `npm run verify:build` | 三处构建号一致，problems [] |
| 本地 QA | qa:polish 360/390/768/1440 0 failures；qa:resume、qa:kb-graph、qa:share、qa:figure、qa:final、qa:a11y、qa:pages、qa:size、qa:responsive 均通过 |

staging 创建样例：`https://four-subject-notebook-staging.pages.dev/#/s/eQliNETcK`（已撤销）；过期样例 `rupupbc0j`。这些是 staging 数据，不是生产短链。

## 6. 生产部署

- Pages 项目：`four-subject-notebook`，production branch `main`，生产域 `https://four-subject-notebook.pages.dev/`。
- 构建：`SHORTLINK_API_BASE=https://four-subject-notebook.pages.dev/api`、`SHORTLINK_TURNSTILE_SITE_KEY=0x4AAAAAAGXCoHTpX5KkMS_z`。
- 部署：`wrangler pages deploy dist-pages --project-name four-subject-notebook --branch main`；部署前临时移走 34.2 MB 的 `data/bank.json`（超过 Pages 25 MiB 单文件上限），部署后移回。
- Worker：`four-subject-shortlink`；D1：`four-subject-shortlink`；Turnstile widget `0x4AAAAAAGXCoHTpX5KkMS_z`，模式 `non-interactive`，允许域含 `four-subject-notebook.pages.dev` 与 `lanzaihua.github.io`。
- Pages Functions 与静态站同次部署；`/api/v1/health` 返回 `{"ok":true,"service":"four-subject-shortlink","version":"1.0.0"}`。

## 7. 未完成与边界

1. 生产短链“创建”尚未由自动化完成：Turnstile 对 Playwright/Edge 自动化返回 600010 或无限 Verifying；官方测试 key 在同一浏览器可立即出 token，证明不是页面、CSP 或 DOM 问题。
2. GitHub Pages 与 `lanzaihua.github.io` 仍 404；账号匿名不可见 + Actions 账号级禁用。恢复步骤见 `docs/PAGES-RECOVERY.md`。
3. 未做真实高并发/滥用压测；免费额度下的 D1 与 Turnstile 配额未压测。
4. 未做 Cloudflare 全球多区域延迟对比。

## 8. 发布结论

- 线上镜像可用，短链入口已启用；生产只读链路与 staging 全链路均已验证。
- 生产创建需要真人 Turnstile，这是安全设计，不是缺陷；报告不把 staging 结果写成生产创建验收。
- 同日只发一条 `v2026.11.29` Release；README 徽章如实写 `GITHUB.IO-404` 与 `HOST-Cloudflare Pages`。

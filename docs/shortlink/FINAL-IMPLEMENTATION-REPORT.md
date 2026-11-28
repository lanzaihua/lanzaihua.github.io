# 四科错题本 · 短链接分享 v1.0 · 最终实施报告

日期：2026-11-28（Asia/Shanghai）
分支：main（短链功能已合并）
基线：2a8e83d50f60（merge: shortlink sharing v1 with live acceptance）
最终生产构建号：2026.11.28-4b5c8122
最近部署提交：main 3676629（其后 9a913e4、3e4d5f5 为文档与索引提交）；gh-pages ea13815

## 1. 结论先行

**代码、构建、本地测试与 Cloudflare 后端配置已完成；GitHub Pages 发布与线上四条链路验收未完成，因此短链接仍不能标记为可用。**

- 已完成：长链接保留、9 位短链、创建/读取/状态/撤销、256KB、Turnstile、CORS、HMAC、限流、本机“我的分享”、独立 IndexedDB、服务不可用降级、Worker 测试、前端契约、浏览器 QA、生产构建、Cloudflare Worker 部署、D1 迁移、Worker secrets、Turnstile widget、main 推送、gh-pages 产物推送。
- 未完成：GitHub Pages 实际发布、线上创建/跨设备读取/撤销/过期四条链路验收、Release 发布。
- 阻塞：该 GitHub 账号的 Actions 被账户级禁用。Pages 内部构建 workflow 无法运行，2026-11-28T13:25:12Z 的 build 1411724831 永久停在 `building`；新建临时仓库也无法触发 Pages 构建。API 返回 422 `Actions has been disabled for this user.`。
- 因此**不能**声称短链接或站点已上线。当前 Pages 地址仍返回 404；前端构建虽已注入生产 API base 与 Turnstile site key，但未发布，用户无法在线上使用短链。
- 详细证据与恢复步骤见 `docs/PAGES-RECOVERY.md`。

## 2. 交付物

| 类别 | 文件 | 状态 |
|---|---|---|
| Worker | infrastructure/shortlink-worker/src/app.js | 完成，已部署 |
| Worker | infrastructure/shortlink-worker/src/store.js | 完成，已部署 |
| Worker | infrastructure/shortlink-worker/src/index.js | 完成，已部署 |
| D1 | infrastructure/shortlink-worker/migrations/0001_create_share_links.sql | 已应用 remote |
| 配置 | infrastructure/shortlink-worker/wrangler.toml | database_id 已填 |
| 测试 | infrastructure/shortlink-worker/test/worker.test.mjs | 16 项通过 |
| 前端 | src/js/06-shortlink.js | 完成 |
| 前端 | src/js/05-share.js、90-init.js、15-shell.js、40-editor.js | 接入完成 |
| 构建 | build.js、src/index.template.html | 生产变量注入完成 |
| 样式 | src/styles.css | 完成 |
| 安全头 | server.js、_headers、src/static/_headers | 完成 |
| QA | tools/qa-shortlink.js、tools/shortlink-mock-server.js | 23 项通过 |
| 线上验收 | tools/acceptance-shortlink-online.js、.github/workflows/acceptance-shortlink.yml | 已就绪，未运行 |
| 契约测试 | tests/shortlink.test.js | 7 项通过 |
| CI | .github/workflows/quality.yml、deploy-shortlink.yml、pages.yml | 已接入；Actions 被禁用 |
| 文档 | docs/shortlink/01–06、docs/PAGES-RECOVERY.md | 完成 |

## 3. 需求对照

| 需求 | 实现 | 验证 |
|---|---|---|
| 保留 #/share/kind/token | 原路由不动；短链是新增 #/s/code | 旧长链浏览器探针通过 |
| 新增 9 位 Base62 短码 | CODE_LENGTH=9、CODE_RE、拒绝采样 | Worker 测试 |
| 创建/读取/撤销/状态 API | 5 个端点 | Worker 15+1 项测试 |
| 256KB UTF-8 | 前端字节检查 + Worker TextEncoder + JSON 2MB | 正好 256KiB 通过；超限 400 |
| Turnstile | 前端组件、Worker siteverify、生产缺 Secret 失败关闭 | 成功/失败/缺 Secret 三种测试 |
| CORS 白名单 | PUBLIC_ORIGIN + DEV_ORIGINS | 预检/拒绝测试 |
| 撤销令牌 HMAC | HMAC-SHA256(pepper)，常量时间比较 | D1 只存 hash 断言 |
| 本机“我的分享” | 独立 IndexedDB，状态刷新、复制、导出、撤销、移除 | 浏览器 QA |
| 明确同意才上传 | checkbox 必选；未勾选不请求 | QA |
| 服务不可用不影响本地 | 长链接始终可用；短链禁用/报错 | 断网 QA |
| 页面分享内容一键入库 | 题目、模板、笔记、知识笔记、模拟卷、模拟考记录、手写笔记 | qa:share 7 类 + 跨库浏览器实测 |
| 不虚构部署/测试 | 本报告列明未验证项 | — |

## 4. 安全要点

- D1 不存明文 ownerToken，只存 HMAC。
- SQL 全部参数绑定。
- 生产缺 Turnstile Secret 直接拒绝创建。
- 响应 no-store / noindex，CORS 无通配符。
- 短码/标题/链接全部转义；撤销后 payload 立即 NULL。
- CSP 只放行 Turnstile 所需域名，frame-ancestors none。
- 限流按哈希 IP；日志不含 payload/token。

详细威胁模型与已知边界见 04-security-and-privacy.md。

## 5. 实际测试记录（2026-11-28）

| 命令 | 结果 |
|---|---|
| npm test | **262/262 通过**，0 失败，9.7s |
| npm run test:shortlink-worker | 16/16 通过 |
| PAGE_URL=http://127.0.0.1:4200 npm run qa:shortlink | 23 checks / 0 failures |
| PAGE_URL=http://127.0.0.1:4200 node tools/qa-share.js | SHARE QA PASS 7 kinds |
| PAGE_URL=http://127.0.0.1:4200 node tools/qa-figure.js | ok true，390/768/1440 |
| PAGE_URL=http://127.0.0.1:4200 node tools/qa-kb-graph.js | PASS 390/768/1440 |
| PAGE_URL=http://127.0.0.1:4200 node tools/qa-notifications.js | filters/expansion/update reminders 通过 |
| PAGE_URL=http://127.0.0.1:4200 node tools/qa-resume.js | 刷新恢复 5 条链路通过 |
| PAGE_URL=http://127.0.0.1:4200 node tools/qa-ui-polish.js | 360/390/768/1440 failures=0 |
| PAGE_URL=http://127.0.0.1:4200 node tools/qa-a11y.js | 所有路由无问题 |
| PAGE_URL=http://127.0.0.1:4201 node tools/qa-responsive.js | 8 视口全绿，404 深链恢复通过 |
| node tools/qa-site-consistency.js | ok true，2429/8352/1241/2988，32 天 |
| npm run verify:pages | EXIT 0 |
| 构建 | 4,063,291 B；build 2026.11.28-4b5c8122 |
| 浏览器 320/360/390 考试底栏 | 无贴边、无重叠、无横向溢出 |
| 浏览器 320/360/390 全路由 | documentElement 无横向溢出 |

## 6. 已部署与未验证

已部署：

1. Cloudflare Worker `four-subject-shortlink`，账号子域 `lanzaihua`，理论地址 `https://four-subject-shortlink.lanzaihua.workers.dev`。
2. D1 `four-subject-shortlink`，uuid `fd02bce6-026a-473b-a329-7a35a2bdf4dc`，表 `share_links`、`share_rate_limits`、`d1_migrations`。
3. Worker secrets：`OWNER_TOKEN_PEPPER`、`TURNSTILE_SECRET_KEY`。
4. Turnstile widget：sitekey `0x4AAAAAAGXCoHTpX5KkMS_z`，域 `lanzaihua.github.io`，managed。
5. main 生产构建：`index.html` 已注入上述 API base 与 sitekey。
6. gh-pages `ea13815`：完整 dist-pages 静态产物（73MB）。

未验证（必须等 Pages 恢复后做）：

1. 真实 Pages→Worker CORS。
2. 线上短链创建。
3. 跨设备读取。
4. 撤销后 410。
5. 60 秒过期后 410。
6. 真实 D1 并发/限流/定时清理。
7. 生产 CSP 与 Turnstile iframe 的实际兼容性。
8. Cloudflare 冷启动与全球延迟。

## 7. 上线所需动作（当前只剩 GitHub 侧）

1. 打开 <https://github.com/settings/actions>，确认 Actions 未被账户级禁用；若 Disabled，改为 Allow all actions。
2. 打开 <https://github.com/settings/billing>，确认没有未处理的付款/额度问题。
3. 若两处都正常，联系 GitHub Support，附 build id `1411724831`、错误 `Actions has been disabled for this user.`、时间 `2026-11-28T13:25:12Z`。
4. 恢复后在 Settings → Pages 确认 Source=`gh-pages`、目录 `/(root)`，点 Save 触发构建；或向 main 推一个空提交。
5. 构建完成后验证 `https://lanzaihua.github.io/` 200 与深链 `/gaodai/bank`。
6. 运行 `.github/workflows/acceptance-shortlink.yml`（workflow_dispatch），由 GitHub runner 访问 workers.dev 完成四条链路；本机无法直连 workers.dev。
7. 四条链路全部通过后，才把 README 的 `PAGES-PENDING` 改为在线徽章，并按 docs/RELEASE.md 发同日唯一一条 v2026.11.28 Release。

## 8. 剩余风险

- 云端 payload 对 Cloudflare 可见；不是端到端加密。
- 撤销令牌在本机 IndexedDB 明文保存。
- 撤销令牌丢失后无法撤销；只能等过期或联系运维删 D1 行。
- 轮换 pepper 会让旧令牌全部失效。
- 短链泄露即可读；不是访问控制。
- 无内容审核；分享内容由用户负责。
- 未做真实负载/滥用测试。
- GitHub Actions 被账户级禁用期间，Pages 与 acceptance workflow 都无法运行。

## 9. 分支与发布结论

- main 已合并短链功能与生产构建；gh-pages 已推送当前静态产物。
- 由于 Pages 仍 404，**不发布 Release、不把 PAGES/RELEASE 徽章改为在线、不宣称短链可用**。
- 恢复 Actions 并完成四条线上链路后，才进入 Release 与 README 在线状态收口。

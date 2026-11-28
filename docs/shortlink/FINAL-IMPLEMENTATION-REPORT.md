# 四科错题本 · 短链接分享 v1.0 · 最终实施报告

日期：2026-11-28（Asia/Shanghai）
分支：feature/shortlink-sharing-v1
基线：main 27bab16
最终本地构建号：2026.11.28-23d16554

## 1. 结论先行

**代码与本地验证完成，真实 Cloudflare 部署未执行。**

- 已完成：长链接保留、9 位短链、创建/读取/状态/撤销、256KB、Turnstile、CORS、HMAC、限流、本机“我的分享”、独立 IndexedDB、服务不可用降级、Worker 测试、前端契约、浏览器 QA、部署工作流、六份文档。
- 未完成：创建 D1、写入 Secret、部署 Worker、配置线上构建变量、线上创建/读取/撤销验收。
- 原因：本机与仓库都没有 Cloudflare 凭据（无 CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID，无 wrangler 登录态）。
- 因此**不能**声称短链接已上线。当前构建未配置 SHORTLINK_API_BASE，前端会禁用短链接并提示改用长链接；长链接功能不受影响。

## 2. 交付物

| 类别 | 文件 | 状态 |
|---|---|---|
| Worker | infrastructure/shortlink-worker/src/app.js | 完成 |
| Worker | infrastructure/shortlink-worker/src/store.js | 完成 |
| Worker | infrastructure/shortlink-worker/src/index.js | 完成 |
| D1 | infrastructure/shortlink-worker/migrations/0001_create_share_links.sql | 完成 |
| 配置 | infrastructure/shortlink-worker/wrangler.toml | 完成（database_id 待填） |
| 测试 | infrastructure/shortlink-worker/test/worker.test.mjs | 16 项通过 |
| 前端 | src/js/06-shortlink.js | 完成 |
| 前端 | src/js/05-share.js、90-init.js、15-shell.js、40-editor.js | 接入完成 |
| 构建 | build.js、src/index.template.html | 注入完成 |
| 样式 | src/styles.css | 完成 |
| 安全头 | server.js、_headers、src/static/_headers | 完成 |
| QA | tools/qa-shortlink.js、tools/shortlink-mock-server.js | 23 项通过 |
| 契约测试 | tests/shortlink.test.js | 7 项通过 |
| CI | .github/workflows/quality.yml、deploy-shortlink.yml | 已接入 |
| 文档 | docs/shortlink/01–06 | 完成 |
| 报告 | docs/shortlink/FINAL-IMPLEMENTATION-REPORT.md | 本文件 |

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
| GitHub Actions 部署 | opt-in 工作流，测试→迁移→部署→健康检查 | 静态契约；未实际运行 |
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

## 5. 实际测试记录

| 命令 | 结果 |
|---|---|
| npm run test:shortlink-worker | 16/16 通过 |
| npm test | 256/256 通过 |
| npm run check | EXIT 0（严格 QA、LaTeX、数学语言、全库渲染、DOCX 等） |
| PAGE_URL=http://127.0.0.1:4199 npm run qa:shortlink | 23 checks / 0 failures |
| browser probe | 创建、跨设备读取、长链回退、撤销 410 通过 |
| node tools/qa-site-consistency.js | ok true，四科 2429/8352/1241/2988，32 天 |
| node build.js | dist 38,939.3KB，build 2026.11.28-23d16554 |
| node build.js --pages / publish-pages | dist-pages、根 index.html 同构建号 |

## 6. 未验证项

1. 真实 Cloudflare Worker 部署。
2. 真实 D1 数据库创建与迁移。
3. 真实 Turnstile Site Key/Secret。
4. 真实 Pages→Worker CORS。
5. 真实 D1 并发/限流/定时清理。
6. Cloudflare 配额、冷启动、全球延迟。
7. 线上短链创建/读取/撤销验收。
8. 生产 CSP 与 Turnstile iframe 的实际兼容性。
9. 真实撤销令牌丢失后的用户支持流程。

## 7. 上线所需动作（按顺序）

1. 提供 Cloudflare 凭据：CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID；或在本机执行 wrangler login。
2. npx wrangler d1 create four-subject-shortlink，把 database_id 写入 wrangler.toml。
3. 写入 OWNER_TOKEN_PEPPER、TURNSTILE_SECRET_KEY。
4. npx wrangler d1 migrations apply four-subject-shortlink --remote。
5. npx wrangler deploy；记录 Worker URL。
6. 用 SHORTLINK_API_BASE 与 SHORTLINK_TURNSTILE_SITE_KEY 重新构建 Pages。
7. 部署 Pages；线上完成创建/读取/撤销。
8. 回填 06-test-report.md 与发布说明。

## 8. 剩余风险

- 云端 payload 对 Cloudflare 可见；不是端到端加密。
- 撤销令牌在本机 IndexedDB 明文保存。
- 撤销令牌丢失后无法撤销；只能等过期或联系运维删 D1 行。
- 轮换 pepper 会让旧令牌全部失效。
- 短链泄露即可读；不是访问控制。
- 无内容审核；分享内容由用户负责。
- 未做真实负载/滥用测试。

## 9. 分支与发布建议

- 当前不合并 main、不发布 Release、不部署 Pages：因为后端未上线，合并只会得到一个禁用的短链接入口。
- 建议先完成 Cloudflare 部署，再用同一构建变量重建 Pages，最后合并 main 并按 docs/RELEASE.md 发布。
- 若必须先合并前端：把短链接卡片保持禁用（当前行为），发布说明明确“待配置”，不要宣称可用。

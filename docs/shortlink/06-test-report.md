# 短链接 v1.0 测试报告

> 本报告只记录**实际执行**的命令与结果。真实 Cloudflare 部署未执行，相关项明确标为未验证。

## 1. 环境

- 日期：2026-11-28（Asia/Shanghai）。
- 仓库：D:/学习/大一/错题本网页。
- 分支：feature/shortlink-sharing-v1。
- Node：v24。
- 本地服务：node server.js 127.0.0.1:4199；mock API 127.0.0.1:8787。
- 浏览器：本机 Edge（playwright-core channel 回退）。

## 2. Worker 单元/集成

命令：

    cd infrastructure/shortlink-worker
    npm test

结果：**16/16 通过**。

覆盖：

- health 不泄露 Secret。
- 创建/读取/状态/撤销全链路；D1 只存 owner_token_hash，响应不返回 hash。
- 9 位 Base62 短码；碰撞重试。
- 非法短码、未知短码、错误撤销令牌。
- 正好 256 KiB 通过，超 1 字节/Payload 无限大拒绝；UTF-8 字节计数。
- 非法 JSON、错误版本、有效期边界。
- 过期 410 与 status=expired。
- 生产缺 Turnstile Secret 失败关闭；Turnstile 成功/失败。
- 创建限流第 11 次 429。
- D1 故障 503，不泄露内部信息。
- CORS 白名单与预检；非 JSON 创建拒绝。
- 清理：过期清 payload、30 天墓碑删除。
- 畸形百分号编码返回 400，不抛 500。

## 3. 仓库测试

命令：

    npm test

结果：**256/256 通过**。

其中 tests/shortlink.test.js 7 项，覆盖：

- 前端独立 IndexedDB、localStorage 不含 ownerToken、显式上传同意文案、256KB 常量、撤销调用、状态刷新、短链路由与旧长链共存。
- #/s 与 #/shares 路由、分享页 retry、短码标签。
- build 注入 SHORTLINK_API_BASE / TURNSTILE_SITE_KEY，不硬编码 Worker URL。
- CSP 放行 Turnstile 且 frame-ancestors none。
- Worker 协议常量、HMAC、CORS 无通配符、D1 参数绑定。
- 部署工作流 opt-in、Secret 不回显。

## 4. 真实浏览器 QA

命令：

    PAGE_URL=http://127.0.0.1:4199 node tools/qa-shortlink.js

结果：**23 checks / 0 failures**，覆盖 390/768/1440：

- 分享弹窗出现长链接/短链接两种方式。
- 未勾选同意时不创建。
- 复制长链接；长链接仍可离线打开。
- 创建短链；短码 9 位；短链写入本机 IDB。
- localStorage 不含 ownerToken。
- 新浏览器上下文打开短链，标题/公式正常。
- 未知短码显示错误。
- “我的分享”列表、状态、撤销；撤销后 410。
- API 断开时长链接仍可用。
- 响应式：无横向溢出，按钮文字不裁切。
- 截图：debug/qa-shortlink-{choose,done,manager,shared,revoked,offline}-390.png。

补充探针 tools/_probe_shortlink.js：

- 创建成功，短链 http://127.0.0.1:4199/#/s/xv6Xziqxw（mock 环境）。
- 新 context 读取成功，raw=0、math=1。
- 旧长链仍打开。
- 管理页 1 条记录；撤销后状态“已撤销”，直达提示“分享者已经撤销了这条短链接。”。
- 撤销令牌 43 字符。

## 5. 站点质量门禁

本次短链接改动还需要通过既有门禁；最终结果见交付说明。必须执行：

    npm run check
    npm run qa:formulas
    npm run qa:paper
    npm run qa:filters
    npm run qa:final
    npm run qa:responsive
    npm run qa:a11y
    npm run qa:perf
    node build.js
    node build.js --pages
    node tools/verify-build-consistency.js
    node tools/publish-pages.js --check

qa:shortlink 已加入 package.json，并已加入 GitHub Actions quality.yml 的真实浏览器步骤；CI 会在启动 server.js 后运行它。

### 5.1 最终执行结果（2026-11-28，build 2026.11.28-23d16554）

| 命令 | 结果 |
|---|---|
| npm run check | EXIT 0：256 项根测试、Worker 16 项、严格 QA 15010 唯一、题库/LaTeX/数学语言/全库渲染 0 问题、DOCX 134326 字段 0 失败 |
| npm run qa:formulas | 14 个检查面，bad 全空、broken 0、横向溢出 -10 |
| npm run qa:paper | 18 个宽度，0 failures |
| npm run qa:filters | 22 个宽度，0 failures |
| npm run qa:final | 四科 × 390/768/1440，failures [] |
| npm run qa:responsive | 8 视口，failures [] |
| npm run qa:a11y | 8 个路由，全部 [] |
| npm run qa:perf | FCP 392ms / DCL 1122ms / load 1138ms / bankSwitch 583ms / heap 72MB，problems [] |
| node tools/verify-build-consistency.js | root/dist/pages 均为 23d16554，problems [] |
| node tools/publish-pages.js --check | 字节一致 |
| node tools/verify-skill-packs.js | 四科 10/23/6/17，problems [] |
| node tools/qa-size.js | root 3.87MB / dist 38.03MB / pages 3.87MB / ratio 10.2%，problems [] |

本报告仍不包含真实 Cloudflare 部署与线上短链验收。

## 6. 未验证项（不得标为已通过）

1. 真实 Cloudflare Worker 部署。
2. 真实 D1 迁移与查询；本地 mock 不是 D1。
3. 真实 Turnstile Site Key/Secret 的端到端验证。
4. 真实 CORS 跨域（Pages 域名 → Worker 域名）。
5. 真实 D1 并发创建碰撞、限流、清理任务。
6. Cloudflare 免费/付费配额、冷启动、全球延迟。
7. 真实撤销令牌在清除浏览器数据后的丢失路径。
8. 生产环境 CSP 与 Turnstile iframe 的兼容性。
9. 线上短链创建/读取/撤销验收。

## 7. 结论

代码级与本地浏览器级功能完成，根测试 256 项、Worker 测试 16 项、短链 QA 23 项均通过。**生产部署与线上验收未完成，原因是缺少 Cloudflare 凭据**；不得对外宣称“短链接已上线”。拿到凭据后按 05-deployment-guide.md 执行并补记本报告。

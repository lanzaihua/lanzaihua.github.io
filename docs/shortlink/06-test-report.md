# 短链接 v1.0 测试报告

> 本报告只记录**实际执行**的命令与结果。Cloudflare 后端已部署；GitHub Pages 发布与线上四条链路验收未完成，相关项明确标为未验证。

## 1. 环境

- 日期：2026-11-28（Asia/Shanghai）。
- 仓库：D:/work/live-main；远端 lanzaihua/lanzaihua.github.io。
- 分支：main（短链已合并）。
- Node：v24。
- 本地服务：dist-pages 在 127.0.0.1:4200；带 404.html 的 dist-pages 在 127.0.0.1:4201；本地 Worker dev 已释放。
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

结果：**262/262 通过**，0 失败，9.7s。

其中 tests/shortlink.test.js 7 项，覆盖：

- 前端独立 IndexedDB、localStorage 不含 ownerToken、显式上传同意文案、256KB 常量、撤销调用、状态刷新、短链路由与旧长链共存。
- #/s 与 #/shares 路由、分享页 retry、短码标签。
- build 注入 SHORTLINK_API_BASE / TURNSTILE_SITE_KEY，不硬编码 Worker URL。
- CSP 放行 Turnstile 且 frame-ancestors none。
- Worker 协议常量、HMAC、CORS 无通配符、D1 参数绑定。
- 部署工作流 opt-in、Secret 不回显。

## 4. 真实浏览器 QA

命令：

    PAGE_URL=http://127.0.0.1:4200 node tools/qa-shortlink.js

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

其他浏览器 QA：

| 命令 | 结果 |
|---|---|
| node tools/qa-share.js | SHARE QA PASS 7 kinds |
| node tools/qa-figure.js | ok true，390/768/1440 |
| node tools/qa-kb-graph.js | PASS 390/768/1440 |
| node tools/qa-notifications.js | filters/expansion/update reminders 通过 |
| node tools/qa-resume.js | 刷新恢复 5 条链路通过 |
| node tools/qa-ui-polish.js | 360/390/768/1440 failures=0 |
| node tools/qa-a11y.js | 所有路由无问题 |
| node tools/qa-responsive.js（4201，含 404.html） | 8 视口全绿，404 深链恢复通过 |

## 5. 站点质量门禁

最终构建：**2026.11.28-4b5c8122**；root index 与 dist-pages/index.html 均 4,063,291 B；题库 2429/8352/1241/2988。

| 命令 | 结果 |
|---|---|
| node tools/qa-site-consistency.js | ok true，四科 2429/8352/1241/2988，32 天 |
| npm run verify:pages | EXIT 0 |
| npm run verify:build | 通过（root/dist/pages 同构建号） |
| node tools/qa-size.js | problems [] |
| 320/360/390 全路由溢出检测 | 无横向溢出 |
| 320/360/390 考试底栏 | 无贴边、无重叠 |

## 6. Cloudflare 真实部署

已执行并核实：

1. Worker `four-subject-shortlink` 已部署；账号子域 `lanzaihua`；理论地址 `https://four-subject-shortlink.lanzaihua.workers.dev`。
2. D1 `four-subject-shortlink` uuid `fd02bce6-026a-473b-a329-7a35a2bdf4dc`，表 `share_links`、`share_rate_limits`、`d1_migrations`。
3. Worker secrets `OWNER_TOKEN_PEPPER`、`TURNSTILE_SECRET_KEY` 已设置。
4. Turnstile widget sitekey `0x4AAAAAAGXCoHTpX5KkMS_z`，域 `lanzaihua.github.io`，mode managed。
5. 生产构建已注入上述 API base 与 sitekey。

## 7. 未验证项（不得标为已通过）

1. 真实 Pages→Worker CORS。
2. 线上短链创建。
3. 跨设备读取。
4. 撤销后 410。
5. 60 秒过期后 410。
6. 真实 D1 并发创建碰撞、限流、清理任务。
7. 真实 Turnstile 端到端（生产 sitekey + secret + 浏览器挑战）。
8. 生产 CSP 与 Turnstile iframe 的兼容性。
9. Cloudflare 冷启动、全球延迟与配额。
10. 撤销令牌在清除浏览器数据后的丢失路径。

## 8. 结论

代码级、本地浏览器级与 Cloudflare 后端部署已完成；根测试 262 项、Worker 测试 16 项、短链 QA 23 项、8 视口响应式 QA 均通过。**GitHub Pages 仍 404，线上四条链路未验收；原因是该 GitHub 账号的 Actions 被账户级禁用，Pages 内部构建无法运行。** 在 Actions 恢复并完成线上验收前，不得对外宣称“短链接已上线”。恢复步骤见 docs/PAGES-RECOVERY.md。

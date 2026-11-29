# 短链接 v1.0 测试报告

> 本报告只记录实际执行过的命令与结果。日期：2026-11-29（Asia/Shanghai）。正式站点为 <https://lanzaihua.github.io/>，由 GitHub Actions 从 main 构建并部署。

## 1. 结论

- 图片中的短链 <https://lanzaihua.github.io/#/s/7OFyLwKED> 已用真实浏览器打开：HTTP 200，标题、短链标记与公式渲染正常，无 pageerror、无 console error。
- GitHub Pages 线上构建含 `#/s/` 路由、`shortlinkApiBase()`、非空 API base 与生产 Turnstile sitekey。
- 短链读取、创建、撤销、过期链路在 staging 以官方 Turnstile 测试 key 完成 **31/31**；生产只读验收 **13/13**；生产创建仍需真人完成 Turnstile，未用测试 key 冒充。
- 有效期新增 17 个选项：10 分钟、30 分钟、1 小时、6 小时、12 小时、1 天、3 天、5 天、7 天、14 天、1 个月、3 个月、半年、1 年、3 年、永久、自定义；自定义范围 1 分钟至 3 年，Worker 上限同步为 3 年。

## 2. Worker 单元/集成

    cd infrastructure/shortlink-worker
    npm test

结果：**16/16 通过**。覆盖 health 不泄露 Secret；创建/读取/状态/撤销；D1 只存 owner_token_hash；9 位 Base62 与碰撞重试；未知短码与错误撤销令牌；256 KiB UTF-8 边界；错误 JSON/版本/有效期；过期 410；生产缺 Turnstile Secret 失败关闭；限流第 11 次 429；D1 故障 503；CORS 白名单与预检；清理任务；畸形百分号编码不崩溃；3 年上限 94608000 秒通过、94608001 秒拒绝。

## 3. 仓库测试

    npm test

结果：**271/271 通过，0 失败**。其中 tests/shortlink.test.js 14 项，覆盖本地优先、显式上传同意、有效期预设与自定义、撤销、路由、构建注入、产物守卫、Worker 合同与部署工作流不泄密。

## 4. 浏览器 QA

    PAGE_URL=http://127.0.0.1:4202 node tools/qa-shortlink.js

结果：**26 checks / 0 failures**，覆盖 390/768/1440：长链/短链双选项、未勾选同意不创建、长链离线可用、创建 9 位短码并写入本机 IndexedDB、localStorage 不含 ownerToken、新上下文跨设备读取、公式渲染、撤销后 410、API 断开时长链仍可用、17 档有效期与自定义到期提示、完成页有效期标注、无横向溢出。

其他浏览器 QA：

| 命令 | 结果 |
|---|---|
| qa-share.js | 7 类分享全部 PASS |
| qa-figure.js | ok true，390/768/1440 |
| qa-kb-graph.js | PASS 390/768/1440 |
| qa-notifications.js | 四类筛选、展开、更新提醒通过 |
| qa-resume.js | 5 条刷新恢复链路通过 |
| qa-ui-polish.js | 360/390/768/1440 failures=0 |
| qa-final.js | 多章/多节/每日内容通过 |
| qa-a11y.js | 8 条路由全部 [] |
| qa-responsive.js（4204，含 404 fallback） | 8 视口全绿，深链恢复通过 |

## 5. 站点与线上验收

- 构建：**2026.11.29-498809a9**；root/dist/dist-pages 三处一致；`verify:build` problems []；`verify:shortlink-build` 通过。
- 站点一致性：四科 2429 / 8352 / 1241 / 2988，更新记录 33 天。
- `qa-pages`：items 2429，首次 network、刷新 IndexedDB。
- `qa-size`：root 3.89 MB、dist 38.04 MB、pages 3.89 MB，ratio 10.2%，problems []。
- staging 全链路：**31/31 PASS**，summary 在 `debug/acceptance-staging/summary.json`；覆盖创建、ownerToken 只返回一次、跨设备读取、公式、撤销、撤销后 410、60 秒过期、过期后 410。
- 生产只读：**13/13 PASS**，summary 在 `debug/acceptance-production-final`；覆盖 health、CORS 允许/拒绝、题库加载、API base、sitekey、双分享选项、长链、预检 204、无 token/无效 token 403、未知短码 404、status not_found。
- GitHub Pages 线上：BUILD_ID 与构建号一致；真实浏览器打开 7OFyLwKED 通过。

## 6. Cloudflare 部署

- Worker `four-subject-shortlink`；D1 `four-subject-shortlink` uuid `fd02bce6-026a-473b-a329-7a35a2bdf4dc`；表 `share_links`、`share_rate_limits`、`d1_migrations`。
- Secrets `OWNER_TOKEN_PEPPER`、`TURNSTILE_SECRET_KEY` 已设置；Turnstile sitekey `0x4AAAAAAGXCoHTpX5KkMS_z`。
- 浏览器经可达的 Pages Functions `/api` 转发到 Worker；该内部地址只在代码与构建变量中使用，不写入公开文档。
- GitHub Pages 构建由 Actions 注入 API base 与 sitekey；`pages.yml` 在部署前运行 `verify:shortlink-build`。

## 7. 未验证项与边界

1. 生产短链“创建”未由自动化完成：Turnstile 对 Playwright/Edge 自动化返回 600010 或停在 Verifying；官方测试 key 在同一浏览器可立即出 token。生产创建仍需真人验证，这是预期安全边界。
2. 未做真实高并发/滥用压测；免费额度下的 D1 与 Turnstile 配额未压测。
3. 未做 Cloudflare 全球多区域延迟对比。
4. 撤销令牌只存本机 IndexedDB，清除浏览器数据后无法撤销，只能等过期或运维删行。

## 8. 防复发

- 构建后检查产物必须含短链路由、渲染函数、非空 https API base 与合法 sitekey；缺失即失败。
- 部署工作流禁止直连本机不可达的 workers.dev，统一走可达的转发端点。
- 旧更新通知缺摘要、模拟考跳题遮挡、分享弹窗 Turnstile 复用均有回归测试。

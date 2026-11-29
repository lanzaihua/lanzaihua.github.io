# 短链接 v1.0 测试报告

> 只记录实际执行过的命令与结果。日期：2026-11-29（Asia/Shanghai）。正式站点 <https://lanzaihua.github.io/>，由 GitHub Actions 从 main 构建并部署。

## 1. 结论

- 线上构建 **2026.11.30-c5cc697b**，含 #/s/ 路由、shortlinkApiBase()、非空 API base 与生产 Turnstile sitekey。
- 生产创建不再依赖第三方挑战域：前端向同一后端申请挑战，本地计算 SHA-256 前导零后提交证明；Turnstile 仍保留为服务端兜底。
- 生产四链路已实测：创建、跨设备读取、撤销、10 秒过期。撤销后读取 410，过期后读取 410，且都不再显示加入按钮。
- 有效期共 21 档：10 秒、30 秒、1 分钟、5 分钟、10 分钟、30 分钟、1 小时、6 小时、12 小时、1 天、3 天、5 天、7 天、14 天、1 个月、3 个月、半年、1 年、3 年、永久、自定义；自定义范围 10 秒至 3 年。
- 既有短链 <https://lanzaihua.github.io/#/s/7OFyLwKED> 继续可读，标题公式按 KaTeX 渲染，不显示 LaTeX 源码。

## 2. Worker 单元与集成

    cd infrastructure/shortlink-worker
    npm test

结果：**19/19 通过**。覆盖 health 不泄露 Secret；创建、读取、状态、撤销；D1 只存 owner_token_hash；9 位 Base62 与碰撞重试；未知短码与错误撤销令牌；256 KiB UTF-8 边界；错误 JSON、版本与有效期；过期 410；生产缺 Turnstile Secret 时失败关闭；限流第 11 次 429；D1 故障 503；CORS 白名单与预检；清理任务；畸形百分号编码；3 年上限 94608000 秒通过、94608001 秒拒绝；PoW 挑战签发、正确解通过、篡改 nonce 拒绝。

## 3. 仓库测试

    npm test

结果：**281/281 通过，0 失败**。其中 tests/shortlink.test.js 17 项、tests/share.test.js 5 项，覆盖本地优先、显式上传同意、21 档有效期与自定义、撤销、路由、长链接记录与筛选、构建注入、产物守卫、Worker 合同、PoW 前端与部署工作流不泄密。

## 4. 浏览器 QA

    PAGE_URL=http://127.0.0.1:4202 node tools/qa-shortlink.js

结果：**37 checks / 0 failures**，覆盖 390/768/1440：长链与短链双选项、未勾选同意不创建、长链离线可用、创建 9 位短码并写入本机 IndexedDB、localStorage 不含 ownerToken、新上下文跨设备读取、公式渲染、撤销后 410、API 断开时长链仍可用、21 档有效期、自定义到期提示、完成页有效期标注、10 秒过期后无加入按钮、返回首页、长链接与短链接筛选、无横向溢出；分享弹窗显示校验状态、构建号、挑战/签名/限流/撤销四条事实，768 与 1440 使用内容高度而非整屏空白。

其他浏览器 QA：

| 命令 | 结果 |
|---|---|
| qa-share.js | 7 类分享全部 PASS |
| qa-ai-dedupe.js | 错题本命中后不重复入库，显示编号 |
| qa-notifications.js | 四类筛选计数与列表一致 |
| qa-figure.js | ok true，390/768/1440 |
| qa-kb-graph.js | PASS 390/768/1440 |
| qa-resume.js | 刷新恢复链路通过 |
| qa-ui-polish.js | 360/390/768/1440 failures=0 |
| qa-a11y.js | 8 条路由全部 [] |
| qa-responsive.js（4204，含 404 fallback） | 8 视口全绿，深链恢复通过 |

## 5. 生产链路验收

对象为正式站点与生产 Worker，使用真实 Chromium、全新浏览器上下文：

| 链路 | 操作 | 结果 |
|---|---|---|
| 创建 | 解同源 PoW 后 POST 创建 600 秒短链 baYZsBviw | 201，返回 9 位短码与一次性 ownerToken |
| 跨设备读取 | 新上下文打开 #/s/baYZsBviw | 标题、SHORT LINK 标记正常，pageerror 0 |
| 撤销 | Bearer ownerToken DELETE | 200，分享已撤销；刷新后 410，导入按钮 0 个，返回按钮 1 个 |
| 过期 | 创建 10 秒短链 YRW4Fm0zG，等待 12 秒后打开 | 410，这条短链接已经过期；导入按钮 0 个 |
| 返回首页 | 在过期页点击返回 | hash 回到 #/，分享页消失，首页问候语出现 |

生产 API 的 status 同时返回 serverTime、createdAt、expiresAt、revokedAt；毫秒历史时间戳由服务端归一为秒，前端不再把一次网络错误或旧缓存当作终止状态。

## 6. 构建与站点

- 构建：**2026.11.30-c5cc697b**；root、dist、dist-pages 三处一致；verify:build problems []；verify:shortlink-build 通过。
- 站点一致性：四科 2429 / 8352 / 1241 / 2988，更新记录 33 天。
- qa-size：root 3.91 MB、dist 38.06 MB、pages 3.91 MB，ratio 10.3%，problems []。
- GitHub Pages 由 Actions 部署；线上首页实测 BUILD_ID 与构建号一致。

## 7. Cloudflare 部署

- Worker four-subject-shortlink；D1 four-subject-shortlink uuid fd02bce6-026a-473b-a329-7a35a2bdf4dc；表 share_links、share_rate_limits、d1_migrations。
- Secrets OWNER_TOKEN_PEPPER、TURNSTILE_SECRET_KEY 已设置；Turnstile sitekey 0x4AAAAAAGXCoHTpX5KkMS_z。
- 浏览器经可达的内部 /api 转发到 Worker；该地址只在代码与构建变量中使用，不写入公开文档。
- GitHub Pages 构建由 Actions 注入 API base 与 sitekey；pages.yml 在部署前运行 verify:shortlink-build。

## 8. 未验证项与边界

1. 未做真实高并发或滥用压测；D1、Worker 与 Turnstile 的免费额度未压测。
2. 未做 Cloudflare 全球多区域延迟对比。
3. 撤销令牌只存本机 IndexedDB，清除浏览器数据后无法撤销，只能等过期或运维删行。
4. PoW 是滥用摩擦与限流补充，不等同于 CAPTCHA；生产仍保留 Turnstile 校验路径，实际网络无法完成第三方挑战时自动使用 PoW。

## 9. 防复发

- 构建后检查产物必须含短链路由、渲染函数、非空 https API base 与合法 sitekey；缺失即失败。
- 部署工作流禁止直连本机不可达的第三方短链域名，统一走可达的转发端点。
- 时间戳统一按秒处理，毫秒输入归一；状态刷新只跳过已撤销记录，过期与未找到都会回源。
- 过期或撤销的分享只保留阅读与返回，不渲染加入按钮；返回目标由 sessionStorage 决定，默认回总览。
- 旧更新通知缺摘要、模拟考跳题遮挡、分享弹窗复用、AI 录入查重、长链接筛选均有回归测试。

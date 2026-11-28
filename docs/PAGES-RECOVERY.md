# GitHub Pages 恢复步骤与 Cloudflare Pages 镜像（2026-11-29）

**结论**：`https://lanzaihua.github.io/` 仍返回 404。代码与 `gh-pages` 产物都已推送，但 GitHub 账号处于“登录后可用、未登录不可见”的账号级异常；同时 Actions 被账号级禁用，Pages 内部构建无法运行。这不是 Jekyll、CNAME、HTTPS、分支内容或 Pages 配置问题，不改账号状态，任何代码与构建都无法让该域名上线。

为避免阻塞使用，站点已部署到 **Cloudflare Pages 镜像：<https://four-subject-notebook.pages.dev/>**，构建号 **2026.11.29-16e013a9**。镜像不是 `lanzaihua.github.io`，也不改变 GitHub Pages 仍待恢复的事实。

## 一、实测证据（2026-11-28 23:00 – 2026-11-29 02:00 +08）

| 检查 | 结果 |
|---|---|
| 未登录 `https://github.com/lanzaihua` | **404**（同时间 `https://github.com/torvalds` 为 200） |
| 未登录 `https://github.com/lanzaihua/lanzaihua.github.io` | **404** |
| 带 PAT `GET /user` | 200，login `lanzaihua`，id 317526699，主邮箱已验证 |
| 带 PAT `GET /repos/lanzaihua/lanzaihua.github.io` | 200，仓库 public，默认分支 `main` |
| 匿名 `GET /users/lanzaihua` | **404**；带 PAT 同请求 200 |
| `GET /repos/.../actions/permissions` | `enabled: true`，`allowed_actions: all`（仓库层允许，问题在账号层） |
| `GET /repos/.../actions/runs` | `total_count: 0` |
| `POST /repos/.../actions/workflows/pages.yml/dispatches` | 422 `{"message":"Actions has been disabled for this user.","status":"422"}` |
| `GET /repos/.../pages` | 200；source `gh-pages`，build_type `legacy`，https_enforced true，status 长期 `building` |
| 最新 Pages build | id `1411724831`，commit `2a8e83d50f60...`，created/updated `2026-11-28T13:25:12Z`，duration 0，永久 `building` |
| 推送 `gh-pages` | 成功，但 latest build 不变，站点仍 404 |
| `POST /repos/.../pages/builds` | 201 `queued`，仍无新 build 取代 latest |
| `https://lanzaihua.github.io/` | HTTP 404，9,115 B 标准 Pages 404 页 |
| 临时仓库 `lanzaihua/pages-smoke-test-20261128` | 建 Pages 201，但 builds/latest 404，站点 404；新仓库也建不起来 |

**判定**：账号级可见性异常叠加 Actions 账号级禁用，导致 `pages-build-deployment` 无法运行；仓库内容、Pages source、HTTPS、CNAME 均正常。改分支、改 build_type、改 custom_404、推 `gh-pages`、新建仓库均无法绕过。

## 二、用户需要执行的操作（按顺序）

1. 用账号本人登录 <https://github.com/>，打开 <https://github.com/settings/profile>。若顶部出现 “Your account has been flagged” 或类似提示，按提示申诉。
2. 打开 <https://github.com/settings/emails>，确认主邮箱已验证。
3. 打开 <https://github.com/settings/actions>，若显示 Disabled，改为 Allow all actions and reusable workflows。
4. 打开 <https://github.com/settings/billing>，确认没有未处理的付款/额度问题。
5. 若 1–4 正常，联系 GitHub Support，附：
   - 仓库：`lanzaihua/lanzaihua.github.io`
   - 未登录主页 404：`https://github.com/lanzaihua`（同时间 torvalds 200）
   - 卡住的 build id：`1411724831`
   - 错误：`Actions has been disabled for this user.`（HTTP 422）
   - 起始时间：`2026-11-28T13:25:12Z`
6. 恢复后在 Settings → Pages 确认 Source=`Deploy from a branch`、分支 `gh-pages`、目录 `/(root)`，点 Save 触发构建。
7. 用 `curl -I https://lanzaihua.github.io/` 验证 200，再验证深链 `https://lanzaihua.github.io/gaodai/bank` 能经根 `404.html` 还原。

## 三、当前 Cloudflare Pages 镜像

- 地址：<https://four-subject-notebook.pages.dev/>，production branch `main`。
- 构建号：`2026.11.29-16e013a9`（以线上 `window.__BUILD_ID__` 为准）。
- 短链前端注入：
  - `window.__SHORTLINK_API_BASE__ = "https://four-subject-notebook.pages.dev/api"`
  - `window.__SHORTLINK_TURNSTILE_SITE_KEY__ = "0x4AAAAAAGXCoHTpX5KkMS_z"`
- 同源代理：`functions/api/[[path]].js` → Worker `four-subject-shortlink`。
- Worker 的 `PUBLIC_ORIGIN` 仍为 `https://lanzaihua.github.io`，`DEV_ORIGINS` 含 `https://four-subject-notebook.pages.dev`；Turnstile 允许域同时含两者。
- 生产只读验收 13/13；staging 创建/跨设备/撤销/过期 31/31。生产创建仍需要真人完成 Turnstile。

## 四、GitHub Pages 恢复后的验收顺序

1. `curl -I https://lanzaihua.github.io/` 返回 200。
2. 首页 `window.__BUILD_ID__` 与 tag 对应。
3. `https://lanzaihua.github.io/gaodai/bank` 深链恢复。
4. 以 Worker 直连地址重建并部署，创建、跨设备读取、撤销、过期四条链路全部通过。
5. 才把 README 的 `GITHUB.IO-404` 改为在线徽章，并补记 GitHub Pages 验收。

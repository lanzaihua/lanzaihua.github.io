# GitHub Pages 恢复与发布步骤（2026-11-29 00:05 更新）

本文件记录 `https://lanzaihua.github.io/` 返回 404 的实测证据、判定与恢复步骤。

**结论：代码与静态产物都已推送（`main` 860f405、`gh-pages` 67f15d5），但 GitHub 账号当前处于“登录后可用、未登录不可见”的账号级异常：未登录访问 `https://github.com/lanzaihua` 与仓库主页均返回 404，API 仍显示仓库 public；同时 Actions 被账号级禁用，Pages 内部构建无法运行。** 这不是 Jekyll、CNAME、HTTPS、分支内容或 Pages 配置的问题；不改账号状态，任何代码与构建都无法让站点上线。

## 一、实测证据（2026-11-28 23:00 – 2026-11-29 00:05 +08）

| 检查 | 结果 |
|---|---|
| 未登录 `https://github.com/lanzaihua` | **404**（同时间 `https://github.com/torvalds` 为 200） |
| 未登录 `https://github.com/lanzaihua/lanzaihua.github.io` | **404**（223,435 B 的 GitHub 404 页） |
| 带 PAT `GET /user` | 200，login `lanzaihua`，id 317526699，plan free |
| 带 PAT `GET /repos/lanzaihua/lanzaihua.github.io` | 200，仓库 public，默认分支 `main` |
| `GET /repos/.../actions/permissions` | `enabled: true`，`allowed_actions: all`（仓库层已允许，问题在账号层） |
| `GET /repos/.../actions/runs` | `total_count: 0` |
| `POST /repos/.../actions/workflows/pages.yml/dispatches` | 422 `{"message":"Actions has been disabled for this user.","status":"422"}` |
| `GET /repos/.../pages` | 200；source `gh-pages`，build_type `legacy`，custom_404 true，https_enforced true，status `building` |
| 最新 Pages build | id `1411724831`，commit `2a8e83d50f60...`，created/updated `2026-11-28T13:25:12Z`，duration 0，status 一直 `building` |
| 最近一次成功 build | id `1410462203`，2026-11-28T02:49:18Z，commit `27bab16`，status `built` |
| 推送 `gh-pages` `67f15d5` | 推送成功，但 latest build 仍是 13:25 的 building，站点仍 404 |
| `POST /repos/.../pages/builds` | 201 `queued`，依旧没有新 build 取代 latest |
| `https://lanzaihua.github.io/` | HTTP 404，9,115 B 标准 Pages 404 页 |
| 临时仓库 `lanzaihua/pages-smoke-test-20261128` | `POST /pages` 201，但 builds/latest 404，站点 404；新仓库也建不起来 |
| GitHub Status | Pages operational、Actions operational，排除平台故障 |

**判定**：账号级异常（未登录主页 404）叠加 Actions 账号级禁用，导致 Pages 的 `pages-build-deployment` 无法运行；仓库内容、Pages source、HTTPS、CNAME 都正常。改分支、改 build_type、改 custom_404、推 `gh-pages`、新建仓库均无法绕过。

## 二、用户需要执行的操作（按顺序）

1. 用账号本人登录 <https://github.com/>，打开 <https://github.com/settings/profile>。若页面顶部出现 “Your account has been flagged” 或类似提示，按提示提交申诉；这是当前最可能的根因。
2. 打开 <https://github.com/settings/emails>，确认主邮箱已完成验证。
3. 打开 <https://github.com/settings/actions>，确认 Actions 未被账户级禁用；若显示 Disabled，改为 Allow all actions and reusable workflows。
4. 打开 <https://github.com/settings/billing>，确认没有未处理的付款/额度问题。
5. 若 1–4 都正常，联系 GitHub Support，附上：
   - 仓库：`lanzaihua/lanzaihua.github.io`
   - 未登录主页 404：`https://github.com/lanzaihua`（同时间 torvalds 200）
   - 卡住的 build id：`1411724831`
   - 错误：`Actions has been disabled for this user.`（HTTP 422）
   - 起始时间：2026-11-28T13:25:12Z
6. 账号恢复后，在仓库 Settings → Pages 确认 Source 为 `Deploy from a branch`、分支 `gh-pages`、目录 `/(root)`，点 Save 触发构建。
7. 构建成功后用 `curl -I https://lanzaihua.github.io/` 验证 200，再验证深链 `https://lanzaihua.github.io/gaodai/bank` 能经根 `404.html` 还原到 `#/gaodai/bank`。

## 三、当前已准备好的内容

- `main` HEAD：`860f405`（`content: add six 3D quadric figures and sync production records`）。
- `gh-pages` HEAD：`67f15d5`（`build: publish 2026.11.28-603a8883 pages artifact`），内容为 `dist-pages/` 的完整静态产物：`index.html` 4,065,936 B、四科题库分片、`404.html`、`_headers`、`sw.js`、`.nojekyll`。
- 生产构建号：`2026.11.28-603a8883`；题库 2429 / 8352 / 1241 / 2988。
- 前端已注入：
  - `window.__SHORTLINK_API_BASE__ = "https://four-subject-shortlink.lanzaihua.workers.dev"`
  - `window.__SHORTLINK_TURNSTILE_SITE_KEY__ = "0x4AAAAAAGXCoHTpX5KkMS_z"`
- Cloudflare Worker `four-subject-shortlink` 已部署；D1 `four-subject-shortlink`（uuid `fd02bce6-026a-473b-a329-7a35a2bdf4dc`）已建 `share_links`、`share_rate_limits`；Worker secrets `OWNER_TOKEN_PEPPER`、`TURNSTILE_SECRET_KEY` 已设置；Turnstile widget sitekey `0x4AAAAAAGXCoHTpX5KkMS_z`，域 `lanzaihua.github.io`。
- 本机无法直连 `workers.dev`（DNS 污染 + SNI 级失败），因此线上创建/跨设备读取/撤销/过期四条链路仍未验收；在 Pages 恢复前不能把短链标记为可用。

## 四、恢复后的验收顺序

1. `curl -I https://lanzaihua.github.io/` 返回 200。
2. 打开首页，确认构建号 `2026.11.28-603a8883`。
3. 打开 `https://lanzaihua.github.io/gaodai/bank`，确认深链恢复。
4. 在浏览器中创建一条短链，换无痕窗口读取，撤销后确认 410，创建 60 秒有效期的短链并等待过期后确认 410。
5. 四条链路全部通过后，才把 README 的 `PAGES-PENDING` 改为在线徽章，并发同日唯一一条 Release。

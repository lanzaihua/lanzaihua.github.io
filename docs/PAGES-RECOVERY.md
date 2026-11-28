# GitHub Pages 恢复与发布步骤（2026-11-28 23:30 更新）

本文件记录 `https://lanzaihua.github.io/` 返回 404 的实测证据、判定与恢复步骤。**结论：账号与仓库已恢复可见，代码已推送到 `main`，构建产物也已推送到 `gh-pages`；但该 GitHub 账号的 Actions 被账户级禁用，Pages 内部的 `pages-build-deployment` 无法运行，导致 2026-11-28 13:25 UTC 的构建永久停在 `building`，站点仍返回 404。** 这不是 Jekyll、CNAME、HTTPS 或分支内容的问题。

## 一、实测证据（2026-11-28 23:00–23:20 +08）

| 检查 | 结果 |
|---|---|
| `GET /repos/lanzaihua/lanzaihua.github.io` | 200，仓库 public，默认分支 `main` |
| `GET /repos/.../pages` | 200；source 已切到 `gh-pages`，build_type `legacy`，custom_404 `true`，https_enforced `true` |
| 最新 Pages build | id `1411724831`，commit `2a8e83d50f60...`，created/updated `2026-11-28T13:25:12Z`，duration `0`，status 一直 `building` |
| 最近一次成功 build | id `1410462203`，2026-11-28T02:49:18Z，commit `27bab16`，status `built` |
| `POST /repos/.../pages/builds` | 201 `queued`，但 latest 仍是 13:25 的 building，没有新 build 入队 |
| `PUT /repos/.../pages` 切到 `gh-pages` | 204；latest build 不变 |
| 推送 `gh-pages` | `ea13815`，18 个文件、28,661 行插入；之后仍无新 build，站点仍 404 |
| `https://lanzaihua.github.io/` | HTTP 404，9115 B，GitHub Pages 标准 404 页 |
| 对照临时仓库 `lanzaihua/pages-smoke-test-20261128` | `POST /pages` 201，但 `GET /pages/builds/latest` 404，站点 404；新仓库也无法触发 Pages 构建 |
| `POST /repos/.../actions/workflows/pages.yml/dispatches` | 422 `{"message":"Actions has been disabled for this user.","status":"422"}` |
| `GET /repos/.../actions/runs` | `total_count: 0` |
| Actions 账单用量 | 2026-10 Linux 1380 分钟；2026-11 Linux 5540 分钟；netAmount 均为 0；仓库 public |
| GitHub Status | Pages operational、Actions operational，排除平台故障 |

**判定**：仓库可见性与代码推送都正常；唯一阻断是账号级 Actions 被禁用/额度受限，Pages 依赖的内部 workflow 无法运行。改分支、改 build_type、改 custom_404、推送 `gh-pages`、新建仓库都不能绕过。

## 二、用户需要执行的操作

1. 打开 <https://github.com/settings/actions>，确认 Actions 没有被账户级禁用；若显示 Disabled，改为 Allow all actions and reusable workflows。
2. 打开 <https://github.com/settings/billing>，确认 Billing 没有未处理的付款/额度问题。公开仓库的 Actions 通常免费，但账号被风控或额度异常时仍需处理。
3. 如果以上两处都正常，联系 GitHub Support，附上：
   - 仓库：`lanzaihua/lanzaihua.github.io`
   - 卡住的 build id：`1411724831`
   - 错误：`Actions has been disabled for this user.`（HTTP 422）
   - 时间：2026-11-28T13:25:12Z 起
4. 恢复后，在仓库 Settings → Pages 确认 Source 为 `Deploy from a branch`、分支 `gh-pages`、目录 `/(root)`，然后点 Save 触发一次构建；也可以直接向 `main` 推一个空提交触发。
5. 构建成功后用 `curl -I https://lanzaihua.github.io/` 验证 200，再验证深链 `https://lanzaihua.github.io/gaodai/bank` 能经根 `404.html` 还原到 `#/gaodai/bank`。

## 三、当前已准备好的内容

- `main` HEAD：`3676629`（`ci: deploy static Pages artifact through GitHub Actions`）。
- `gh-pages` HEAD：`ea13815`，内容为 `dist-pages/` 的完整静态产物：`index.html` 4,065,936 B、四科题库分片、`404.html`、`_headers`、`sw.js`、`.nojekyll`。
- 生产构建号：`2026.11.28-603a8883`；题库 2429 / 8352 / 1241 / 2988。
- 前端已注入：
  - `window.__SHORTLINK_API_BASE__ = "https://four-subject-shortlink.lanzaihua.workers.dev"`
  - `window.__SHORTLINK_TURNSTILE_SITE_KEY__ = "0x4AAAAAAGXCoHTpX5KkMS_z"`
- Cloudflare Worker `four-subject-shortlink` 已部署；D1 `four-subject-shortlink`（uuid `fd02bce6-026a-473b-a329-7a35a2bdf4dc`）已建 `share_links`、`share_rate_limits`；Worker secrets `OWNER_TOKEN_PEPPER`、`TURNSTILE_SECRET_KEY` 已设置；Turnstile widget sitekey `0x4AAAAAAGXCoHTpX5KkMS_z`，域 `lanzaihua.github.io`。
- 本机无法直连 `workers.dev`（SNI 级失败），因此线上创建/跨设备读取/撤销/过期四条链路仍未验收；在 Pages 恢复前不能把短链标记为可用。

## 四、恢复后的验收顺序

1. `curl -I https://lanzaihua.github.io/` 返回 200。
2. 打开首页，确认构建号 `2026.11.28-603a8883`。
3. 打开 `https://lanzaihua.github.io/gaodai/bank`，确认深链恢复。
4. 在浏览器中创建一条短链，换无痕窗口读取，撤销后确认 410，创建 60 秒有效期的短链并等待过期后确认 410。
5. 四条链路全部通过后，才把 README 的 `PAGES-PENDING` 改为在线徽章，并发同日唯一一条 Release。

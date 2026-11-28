# GitHub Pages 恢复与发布步骤（2026-11-28）

本文件记录 `https://lanzaihua.github.io/` 返回 404 的实测证据、判定与恢复步骤。结论先说清楚：**当前不是 Pages 分支、CNAME、HTTPS 或构建配置的问题，而是 GitHub 账号与仓库在 API 上整体不可见。** 在账号恢复前，任何仓库内改动都无法提交、合并或触发 Pages 构建。

## 一、实测证据

| 检查 | 结果 |
|---|---|
| `https://lanzaihua.github.io/` | HTTP 404，9115 B，GitHub Pages 标准 404 页 |
| DNS | `185.199.108.153` / `109.153` / `110.153` / `111.153`，IPv6 `2606:50c0:8000::153` 等，均为 GitHub Pages 正常地址 |
| 响应头 | `Server: GitHub.com`、`X-Cache: HIT`，说明请求已到 GitHub 边缘，不是 DNS 或本地网络故障 |
| `GET /repos/lanzaihua/lanzaihua.github.io` | 404 Not Found |
| `GET /repos/lanzaihua/lanzaihua.github.io/pages` | 404 Not Found |
| `GET /users/lanzaihua` | 404 Not Found |
| `GET /users/lanzaihua/repos` | 200，返回空数组 `[]` |
| `GET /search/users?q=lanzaihua` | `total_count: 0` |
| `GET /search/repositories?q=lanzaihua.github.io` | `total_count: 0` |
| 仓库凭据 | `api.github.com/user` 返回 401 `Bad credentials` |

对照检查 `/users/torvalds`、`/users/octocat` 均返回 200，说明网络、代理与 GitHub API 本身正常。**账号级 404 + 仓库级 404 + 搜索 0 结果 + token 401** 只能由账号被停用、删除、改名或凭据被撤销解释；仅修改 Pages 设置无法修复。

## 二、恢复顺序

1. **确认账号状态**：浏览器登录 `https://github.com/lanzaihua`。
   - 能登录但用户名 404：账号可能被改名，检查 Settings → Account 的旧用户名记录。
   - 无法登录：走 GitHub 账号恢复；若账号被停用，按 GitHub 支持邮件申诉。
   - 搜索为 0：账号当前对公开 API 不可见，必须先恢复可见性。
2. **确认仓库**：登录后打开 `https://github.com/lanzaihua/lanzaihua.github.io`。
   - 仓库存在：检查 Settings → General 的仓库可见性，至少需 Public 才能匿名读取。
   - 仓库不存在：新建同名仓库，把本地完整源码推回；不要只推构建产物。
3. **配置 Pages**：Settings → Pages → Build and deployment。
   - Source 选 `Deploy from a branch`。
   - 本仓库现有 `gh-pages` 分支与根目录构建产物；若沿用原发布方式，分支选 `gh-pages`、目录选 `/(root)`。
   - 若改为从 `main` 发布，目录选 `/(root)`，并确认根 `index.html`、`data/bank*.json`、`404.html` 都已提交。
   - Custom domain 留空（当前没有 CNAME 需求）；Enforce HTTPS 勾选。
4. **触发构建**：保存后等待 Actions / Pages 构建完成；用 `curl -I https://lanzaihua.github.io/` 验证 200。
5. **验证深链**：直接打开 `https://lanzaihua.github.io/gaodai/bank`，应经根 `404.html` 的 `?spa_redirect=` 回到 `#/gaodai/bank`；这是本仓库 `src/static/404.html` 与 `src/js/90-init.js` 的既有链路。
6. **再启用短链**：Pages 恢复后，用构建变量重建：
   ```bash
   SHORTLINK_API_BASE=https://four-subject-shortlink.lanzaihua.workers.dev \
   SHORTLINK_TURNSTILE_SITE_KEY=<Turnstile Site Key> \
   npm run prepare:pages
   ```
   然后发布根产物。没有 Site Key 时不要填假值；短链入口会保持禁用，长链接仍可用。

## 三、当前已完成的部署事实

- Cloudflare Worker `four-subject-shortlink` 已部署；账号子域为 `lanzaihua`，理论地址 `https://four-subject-shortlink.lanzaihua.workers.dev`。
- D1 数据库 `four-subject-shortlink`（uuid `fd02bce6-026a-473b-a329-7a35a2bdf4dc`）已建表：`share_links`、`share_rate_limits`、`d1_migrations`。
- 本机网络无法直连 `workers.dev`（SNI 级失败），因此**没有**完成线上创建/读取/撤销/过期四条链路验收；不能把短链标记为可用。
- GitHub 账号恢复前，Pages、Release 与仓库页更新都无法发布。

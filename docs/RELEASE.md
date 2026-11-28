# 发布流程与一致性门禁

本仓库同时产出四样东西：Cloudflare Pages 线上镜像、GitHub Pages 静态站、GitHub Release 资产、可离线打开的单文件 `dist/index.html`。它们必须指向同一个提交与同一个构建号。

> **当前线上入口**：<https://four-subject-notebook.pages.dev/>（Cloudflare Pages，生产分支 main）。
> `https://lanzaihua.github.io/` 仍因 GitHub 账号“登录后可用、未登录不可见”且 Actions 被账号级禁用而返回 404，详见 `docs/PAGES-RECOVERY.md`。在账号恢复前，不以 github.io 作为可用地址，也不伪造其截图或构建状态。

## 0. 两个托管端的分工

| 托管端 | 地址 | 当前状态 | 短链 API |
|---|---|---|---|
| Cloudflare Pages | https://four-subject-notebook.pages.dev/ | **可用**，生产镜像 | 同源 `/api` → Worker `four-subject-shortlink` |
| GitHub Pages | https://lanzaihua.github.io/ | **404，账号级阻塞** | 恢复后需以 Worker 直连地址另建构建 |

Cloudflare Pages 的 `/api/*` 由 `functions/api/[[path]].js` 转发到 Worker，因此浏览器不需要直连 `workers.dev`，也避免跨域问题。GitHub Pages 若恢复，必须重新以 `SHORTLINK_API_BASE=https://four-subject-shortlink.lanzaihua.workers.dev` 构建，不能复用 Pages 镜像的 `/api` 构建。

## 1. 每次发布必须按顺序完成

1. `npm test`：264 项单元与集成测试；`npm run test:shortlink-worker`：Worker 16 项。
2. `npm run check`：题库基线、LaTeX 卫生、严格题库 QA、站点一致性、语言检查、Python 审计。
3. 生产构建（**两个环境变量必须同时给**）：

   ```bash
   SHORTLINK_API_BASE=https://four-subject-notebook.pages.dev/api \
   SHORTLINK_TURNSTILE_SITE_KEY=0x4AAAAAAGXCoHTpX5KkMS_z \
   npm run build
   ```

4. 同步 Pages 产物：

   ```bash
   SHORTLINK_API_BASE=https://four-subject-notebook.pages.dev/api \
   SHORTLINK_TURNSTILE_SITE_KEY=0x4AAAAAAGXCoHTpX5KkMS_z \
   npm run prepare:pages
   ```

5. `npm run verify:build`：root / dist / dist-pages 构建号一致，root 与 dist-pages 字节一致。
6. 本地真浏览器验收（服务 `dist-pages`）：`qa:pages`、`qa:responsive`、`qa:final`、`qa:polish`、`qa:a11y`、`qa:share`、`qa:figure`、`qa:kb-graph`、`qa:notif`、`qa:resume`、`qa:shortlink`。
7. 部署 Cloudflare Pages：

   ```bash
   # data/bank.json 34.2 MB，超过 Pages 单文件 25 MiB 上限，部署时临时移走
   mv dist-pages/data/bank.json /tmp/bank.json.hold
   CLOUDFLARE_API_KEY=... CLOUDFLARE_EMAIL=... \
     wrangler pages deploy dist-pages --project-name four-subject-notebook --branch main --commit-dirty=true
   mv /tmp/bank.json.hold dist-pages/data/bank.json
   ```

8. 线上验收：
   - `curl https://four-subject-notebook.pages.dev/` 取 `window.__BUILD_ID__`，必须与本地一致；
   - `/api/v1/health` 200，允许 Origin 回 ACAO，陌生 Origin 403；
   - 未知路径 404，题库分片 200；
   - `node tools/acceptance-shortlink-online.js`（`PRODUCTION_READONLY=1`）13 项只读检查；
   - 创建/跨设备/撤销/过期在 staging 环境用 Turnstile 官方测试 key 跑 31 项全链路；生产环境的创建需要真人完成 Turnstile，自动化浏览器会被判定为机器人，不能把测试 key 的结果冒充生产验收。
9. 提交并推送 `main`；**不要只把修复留在本地或分支上**。
10. 打当天 tag：`git tag vYYYY.MM.DD && git push origin vYYYY.MM.DD`。
11. 生成 Release 资产：`python tools/make-release-assets.py`。`source.zip` 必须是 `git archive HEAD` 的完整 tracked 文件；静态站 zip 必须含 `skills.js`、`_headers` 与全部题库分片。
12. 发布同日唯一一条 Release，标题、日期、项数与正文取同一天 `UPDATE_LOG` 记录，不加小版本后缀。
13. 发布后核对 `source.zip`、静态站 zip、`SHA256SUMS` 可下载，摘要一致；线上 BUILD_ID 与 tag 对应。

## 2. GitHub Pages 恢复后的额外步骤

1. 账号恢复可见、Actions 恢复后，在 Settings → Pages 确认 Source=`gh-pages`、目录 `/(root)`。
2. 用 Worker 直连地址重建，不要用 `/api` 镜像构建：
   `SHORTLINK_API_BASE=https://four-subject-shortlink.lanzaihua.workers.dev`
3. 推送 `dist-pages` 到 `gh-pages`，触发构建，确认首页与深链 200。
4. 把 Turnstile widget 的允许域保留 `lanzaihua.github.io`。
5. 运行 `node tools/verify-release.js --online`；该脚本以 github.io 为线上基准，账号恢复前必然失败，属预期。

## 3. 已经发生过的疏漏（防复发）

- **本地提交未推送**：发布检查直接比较 HEAD 与 origin/main。
- **构建号与 README 徽章不一致**：`tests/regressions.test.js` 会断言徽章与 root 构建号一致；重建后必须同步 README 徽章。
- **Pages 单文件超限**：`data/bank.json` 34.2 MB，直接部署会报 `Pages only supports files up to 25 MiB`；部署前临时移走，部署后移回。
- **Functions 未上传**：Pages 直传只打包仓库根 `functions/`，不在 `dist-pages/functions`；必须在仓库根执行 `wrangler pages deploy dist-pages`。
- **源码包不完整**：打包器固定用 `git archive HEAD`，发布检查核对摘要。
- **把 staging 测试 key 当成生产验收**：生产创建必须真人 Turnstile；只读检查与 staging 全链路要分开报告。

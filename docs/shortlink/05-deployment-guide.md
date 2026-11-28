# 短链接部署手册

> 状态：**尚未执行真实部署**。仓库中没有 Cloudflare 账号凭据（无 CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID，无 wrangler 登录态）。以下是从零开始的准确步骤；在拿到凭据前，线上站点不会启用短链接。

## 0. 前置条件

- Cloudflare 账号，已开通 Workers 与 D1。
- 一个 Turnstile 站点（用于生产人机验证）。
- 仓库写权限；GitHub Pages 仍用现有发布流程。
- Node 22+。本机当前 Node 24。

## 1. 创建 D1

    cd infrastructure/shortlink-worker
    npx wrangler login
    npx wrangler d1 create four-subject-shortlink

把输出中的 database_id 填入 wrangler.toml 的 database_id，替换 REPLACE_WITH_D1_DATABASE_ID。

执行迁移：

    npx wrangler d1 migrations apply four-subject-shortlink --remote

本地验证可用 --local。

## 2. 配置 Secret

    npx wrangler secret put OWNER_TOKEN_PEPPER
    npx wrangler secret put TURNSTILE_SECRET_KEY

OWNER_TOKEN_PEPPER 用至少 32 字节随机值，例如：

    node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"

不要把值写进 wrangler.toml、README、Issue 或日志。轮换 pepper 会让旧撤销令牌失效。

TURNSTILE_SECRET_KEY 来自 Cloudflare Turnstile 控制台；同页拿到 Site Key，填入前端构建变量。

## 3. 核对 wrangler.toml

    name = "four-subject-shortlink"
    main = "src/index.js"
    compatibility_date = "2025-11-01"
    workers_dev = true

    [vars]
    PUBLIC_ORIGIN = "https://lanzaihua.github.io"
    ENVIRONMENT = "production"

    [[d1_databases]]
    binding = "DB"
    database_name = "four-subject-shortlink"
    database_id = "<真实 ID>"
    migrations_dir = "migrations"

    [triggers]
    crons = ["0 3 * * *"]

PUBLIC_ORIGIN 必须与前端实际站点完全一致（协议+域名，无尾斜杠），否则返回的 shortUrl 会指向错误站点。

## 4. 本地验证（不需要 Cloudflare 账号）

    npm ci --ignore-scripts
    npm test
    npm run check
    npx wrangler d1 migrations apply four-subject-shortlink --local
    cp .dev.vars.example .dev.vars
    npx wrangler dev --local

另开一个终端：

    curl -s http://127.0.0.1:8787/v1/health
    curl -s -X POST http://127.0.0.1:8787/v1/shares \
      -H 'Content-Type: application/json' \
      -H 'Origin: http://127.0.0.1:8787' \
      -d '{"payload":"g.test","payloadVersion":1}'

本地 Worker 的 ENVIRONMENT 不能是 production，否则缺 Turnstile Secret 会失败关闭；.dev.vars.example 已给出开发配置。

## 5. 部署 Worker

    npx wrangler deploy

记录输出地址，例如 https://four-subject-shortlink.<account>.workers.dev。验证：

    curl -s https://four-subject-shortlink.<account>.workers.dev/v1/health

预期：

    {"ok":true,"service":"four-subject-shortlink","version":"1.0.0"}

如果返回 503，先检查 D1 binding 与迁移。

## 6. 前端构建

在仓库根目录：

    SHORTLINK_API_BASE="https://four-subject-shortlink.<account>.workers.dev" \
    SHORTLINK_TURNSTILE_SITE_KEY="<site-key>" \
    node build.js

检查：

    grep -o '__SHORTLINK_API_BASE__[^;]*' dist/index.html | head

然后按现有流程：

    node build.js --pages
    node tools/publish-pages.js
    cp index.html 导出/四科错题本.html
    node tools/verify-build-consistency.js
    node tools/publish-pages.js --check

注意：dist、dist-pages、根 index.html、导出/四科错题本.html 必须同一构建号；构建号包含短链接配置。

## 7. GitHub Actions 自动部署（可选）

仓库 Settings → Secrets and variables → Actions：

Secrets：

- CLOUDFLARE_API_TOKEN：Workers Scripts:Edit、D1:Edit、Account Settings:Read（最小权限按实际调整）。
- CLOUDFLARE_ACCOUNT_ID。

Variables：

- SHORTLINK_DEPLOY_ENABLED=true（不设则工作流跳过，不会误部署）
- SHORTLINK_WORKER_URL=https://four-subject-shortlink.<account>.workers.dev

工作流 .github/workflows/deploy-shortlink.yml 会先跑 Worker 测试，再迁移 D1、部署、curl /v1/health。任何一步失败都不会静默发布。

## 8. Pages 发布

短链接 Worker 与 Pages 是两套部署：

1. Worker 先部署并通过 /v1/health。
2. 用带 SHORTLINK_API_BASE 的环境变量构建 Pages 产物。
3. 按 docs/RELEASE.md 走 build、build:pages、prepare、verify、qa、commit、push、tag、Release。
4. 线上打开任意题库题 → 分享 → 短链接，完成一次真实创建/读取/撤销。

## 9. 验收清单

- [ ] /v1/health 返回 200。
- [ ] 创建短链返回 201，短码 9 位。
- [ ] 换浏览器/无痕窗口打开短链，内容完整，公式正常。
- [ ] 撤销后原短链返回 410，D1 payload 为 NULL。
- [ ] 过期短链返回 410。
- [ ] 不在 CORS 白名单的 Origin 返回 403。
- [ ] 缺少/错误 Turnstile 返回 403。
- [ ] 超 256KB payload 返回 400。
- [ ] 第 11 次创建/10 分钟返回 429。
- [ ] localStorage 中没有 ownerToken。
- [ ] 断网后长链接仍可打开。
- [ ] 清除浏览器数据后短链仍可读（但无法撤销）。

## 10. 回滚

1. 前端回退：用上一版构建号重新发布 Pages，短链接按钮消失；长链接不受影响。
2. Worker 回退：Cloudflare Dashboard → Workers → 选择版本回滚；D1 数据保留。
3. 紧急止血：在 Cloudflare 禁用 Worker 路由；已发出的短链会 404/无法解析，长链接仍可用。
4. 不要 DROP share_links；撤销/过期记录保留 30 天墓碑，便于审计。

## 11. 当前阻塞

未执行第 1–8 步，原因是本机与仓库都没有 Cloudflare 凭据。没有凭据时：

- 不能创建 D1；
- 不能写 Secret；
- 不能部署 Worker；
- 不能完成线上创建/读取/撤销验收。

因此当前分支的短链接前端在未配置构建下会禁用短链接按钮，并提示改用长链接；这是预期的安全降级，不是“已上线”。

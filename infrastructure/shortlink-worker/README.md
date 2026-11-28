# 四科错题本短链接 Worker

Cloudflare Workers + D1。**没有真实 Cloudflare 凭据时不能部署**；本目录中的代码与测试可本地运行。

## 本地

```bash
cd infrastructure/shortlink-worker
npm ci --ignore-scripts
npm test
npx wrangler d1 migrations apply four-subject-shortlink --local
cp .dev.vars.example .dev.vars
npx wrangler dev --local
```

## 首次部署（需要用户自行授权）

1. 登录 Cloudflare：`npx wrangler login`。
2. 创建 D1：`npx wrangler d1 create four-subject-shortlink`，把返回的 `database_id` 写入 `wrangler.toml`。
3. 设置密钥：
   - `npx wrangler secret put OWNER_TOKEN_PEPPER`（随机 32 字节以上）
   - `npx wrangler secret put TURNSTILE_SECRET_KEY`（Turnstile 后台生成）
4. 迁移：`npx wrangler d1 migrations apply four-subject-shortlink --remote`。
5. 部署：`npx wrangler deploy`。
6. 把 Worker 地址写入站点构建变量 `SHORTLINK_API_BASE`，例如
   `https://four-subject-shortlink.<account>.workers.dev`。

GitHub Actions 部署需要仓库 Secrets：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。
工作流只在 `SHORTLINK_DEPLOY_ENABLED=true` 的仓库变量下运行。

## 接口

见 `docs/shortlink/03-api-reference.md`。所有载荷按 UTF-8 字节校验，上限 256KB。

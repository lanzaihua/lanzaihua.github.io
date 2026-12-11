# 发布流程

四科错题本的前端、公开短链与私有云同步职责分开：

| 托管端 | 地址 | 状态 | 说明 |
|---|---|---|---|
| GitHub Pages | https://lanzaihua.github.io/ | 正式入口 | 由 GitHub Actions 从 main 构建并发布；页面与题库都从这里访问 |
| 内部测试镜像 | 仅内部使用，不在 README、更新记录或文档中公开 | 测试 | 只用于预览与后端转发验证，不作为对外入口 |
| Cloudflare 账号与云同步后端 | 由前端在许可配置中连接，不替换主站域名 | 候选，未在正式站开放 | 负责注册、登录、同步及恢复；私有同步数据进入 Cloudflare D1，不提交 GitHub |

短链后端是 Cloudflare Worker + D1，前端通过一个可达的 HTTPS API 前缀访问。正式入口
必须使用 GitHub Pages 构建，产物里的 `__SHORTLINK_API_BASE__` 指向可达的后端转发地址；
不要把已验证的公开短链前缀替换成云同步 Worker 地址。账号和云同步有独立连接、存储与发布验收；候选包不能作为公开 Pages 产物上传。

## 构建

生产构建必须显式给出两个变量（值按当前部署填写，不要把内部地址写进仓库文档）：

```bash
SHORTLINK_API_BASE=<可达的 HTTPS API 前缀> \
SHORTLINK_TURNSTILE_SITE_KEY=0x4AAAAAAGXCoHTpX5KkMS_z \
npm run build
```

GitHub Pages 的构建由 `.github/workflows/pages.yml` 完成，变量写在 workflow 的 `env`
里，不写进 README 或更新记录。workflow 在 `build:pages` 之后强制执行：

```bash
npm run verify:shortlink-build
```

该守卫会检查 `dist-pages/index.html` 是否真的包含短链路由、非空的 HTTPS API 前缀、
合法的 Turnstile sitekey，以及页面标题。任何一项缺失都会让发布失败，避免再次把
不含短链的旧构建发到线上。

## Cloudflare 内部镜像

内部镜像的同一构建命令用于预览和生产：给定与 Pages 相同的公开短链配置后，
运行 `npm run build:cloudflare`。它生成单独的 `dist-cloudflare`，不替换
GitHub Pages 的产物，也不发布短链 Worker。根目录 `wrangler.jsonc` 只对应
这个镜像，预览执行 `wrangler preview`，生产执行 `wrangler deploy`。
不借部署打开生产或预览 URL，也不添加 DNS、自定义域或路由。

Workers 静态资源有单文件限制，因此镜像打包时保留四科分片，并把完整题库
兜底文件按原始字节分成两个静态文件。镜像按需拼接并流式返回
`/data/bank.json`，保持原路径、内容以及原题库加载和离线缓存行为。
本地可比对两部分拼接结果与 Pages 的完整文件，再用 Wrangler dry run
验证打包；发布门禁仍要求实际 Cloudflare 预览构建通过。

## 发布步骤

1. 在获准发布的工作树确认无额外改动，`git log -1` 是本次要发布的提交。
2. 更新 `src/js/48-changelog.js` 当天更新块、`README.md` 最近更新、`CHANGELOG.md`
   与 `docs/shortlink/FINAL-IMPLEMENTATION-REPORT.md`；同日只保留一条更新块。
3. 用生产变量执行 `npm run build`，再执行 `npm run prepare:pages`。
4. 执行 `npm run verify:build`，确认 root / dist / dist-pages 的构建号一致、
   根 `index.html` 与 `dist-pages/index.html` 字节一致。
5. 把 `README.md` 的 VERSION 徽章改成最新构建号（`VERSION-YYYY.MM.DD--<hash>`）。
6. 执行 `npm test` 与 `npm run verify:shortlink-build`。
7. 执行站点一致性、通知、响应式、分享、关系图谱、图形板、无障碍、题库、体积、
   短链 mock 与 Worker 单元测试等门禁。
8. 提交并推送 main；GitHub Actions 的 Pages workflow 会自动构建、校验并部署。
9. 等 workflow 成功，打开 `https://lanzaihua.github.io/` 核对 `window.__BUILD_ID__`。
10. 用真实浏览器从正式域名打开一条真实短链，确认标题、正文、公式与“短链已生成”
    标记都正常；再从“我的分享”撤销，确认之后返回撤销提示。
11. 修改后重新发 Release 时，先确认旧 Release 是同日唯一一条；同日不要拆成多条。
12. 用 `tools/make-release-assets.py` 生成 `source.zip`、静态包与 `SHA256SUMS`，
    上传后核对摘要。
13. 最后更新 Release 正文里的构建号、测试数与验收结果。

## 短链验收边界

- 正式网页使用服务器签发的限时工作量证明。创建前的校验卡显示构建号、校验状态、服务端检查及撤销方式。
- 服务端另支持由环境配置的 Turnstile 校验方式。使用官方测试 sitekey 的结果适用于 staging。
- 分项记录创建、另一浏览器读取、撤销、过期。只执行读取时，验收结果应标明「只读」。
- 验收脚本为 `tools/acceptance-shortlink-online.js`，只读模式使用 `PRODUCTION_READONLY=1`。

## 发布后检查

- `https://lanzaihua.github.io/` 返回 200，构建号与本次一致。
- 页面能加载题库分片，短链路由 `#/s/<code>` 可打开真实记录。
- 撤销后短链返回撤销提示，过期后返回过期提示。
- README、CHANGELOG、网页更新记录三处标题、日期、项数、摘要一致。
- 不在公开文档中写入内部测试镜像的地址。

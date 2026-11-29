# GitHub Pages 恢复记录

## 结论

`lanzaihua.github.io` 已恢复，正式入口为 <https://lanzaihua.github.io/>。GitHub Pages 现在使用 **GitHub Actions** 发布，不再依赖 `gh-pages` 分支的旧构建。

## 故障时的证据

2026-11-28 至 11-29 期间出现过三个同时存在的现象：

1. 未登录访问 `https://github.com/lanzaihua` 与仓库主页都返回 404；带 token 的 API 仍能读到公开仓库。
2. Pages 的 latest build 长时间停在 `building`，`duration` 为 0；手动触发构建返回 queued，但 latest 不变。
3. 触发 Actions workflow 返回 422：`Actions has been disabled for this user.`。

这不是 Jekyll、CNAME 或 HTTPS 配置问题，而是账号可见性与账号级 Actions 状态叠加。代码层面的重新构建、改分支、改 Pages 源都无法绕过。

## 恢复动作

1. 账号恢复可见，仓库主页与匿名 API 重新返回 200。
2. 启用账号级 Actions。
3. 将 Pages 的 `build_type` 从 `legacy` 切换为 `workflow`：

   ```
   PUT /repos/lanzaihua/lanzaihua.github.io/pages
   {"build_type": "workflow"}
   ```

4. 使用仓库内的 `.github/workflows/pages.yml`：push 到 `main` 或手动 `workflow_dispatch`，构建 `dist-pages` 后由 `actions/deploy-pages` 发布。
5. 确认线上首页的 `window.__BUILD_ID__` 与本地构建一致，并确认 HTML 内包含短链路由与后端配置。

## 当前发布链路

- 源分支：`main`
- 工作流：`.github/workflows/pages.yml`
- 构建命令：`npm run build:pages`
- 产物检查：`npm run verify:shortlink-build`
- 发布动作：`actions/upload-pages-artifact` + `actions/deploy-pages`

构建时的短链后端地址与 Turnstile sitekey 由 workflow 的环境变量注入。仓库页与更新记录不公开内部测试环境地址。

## 防复发

- `npm run verify:shortlink-build` 会检查产物里的 API 地址、Turnstile sitekey、`#/s/` 路由、`shortlinkLoad(parts[1])` 调用和 `shortlinkApiBase()` 实现；任一项缺失就让 workflow 失败，避免再发布“没有短链功能”的旧构建。
- `tests/shortlink.test.js` 断言 workflow 不指向不可达的 `workers.dev`，并且必须调用产物检查。
- 发布后必须打开一次真实短链（例如 `https://lanzaihua.github.io/#/s/<code>`）确认能读到标题、正文与公式，而不是只看首页 200。

## 验收命令

```bash
curl -sI https://lanzaihua.github.io/
curl -s https://lanzaihua.github.io/ | grep -o 'window.__BUILD_ID__="[^"]*"'
curl -s https://lanzaihua.github.io/ | grep -c 'shortlinkLoad(parts\[1\])'
```

首页 200 只能证明静态文件可访问；短链是否可用必须用真实短码打开验证。

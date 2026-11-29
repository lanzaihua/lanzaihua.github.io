# 短链接分享 v1.0 · 架构与数据流

## 1. 边界

短链接是**可选增强**，不替代现有长链接：

| 路径 | 生成位置 | 是否上传 | 依赖 |
|---|---|---|---|
| `#/share/<kind>/<token>` | 浏览器本地 | 否 | 无 |
| `#/s/<9位Base62>` | Cloudflare Worker + D1 | 是，用户明确勾选后 | Worker、D1、Turnstile |

长链接始终可用。短链接创建失败、服务未配置、断网或撤销后，长链接不受影响。

## 2. 组件

```text
浏览器
  ├─ src/js/05-share.js        生成/解析长链接 payload（gzip + Base64URL）
  ├─ src/js/06-shortlink.js    分享方式弹窗、授权、短链 API 客户端、本机记录
  ├─ src/js/90-init.js         路由 #/s/<code>、#/shares、动作分发
  ├─ src/js/15-shell.js        渲染“我的分享”
  └─ IndexedDB
       ├─ sanke-cuotiben-store/v1   主数据（state）
       └─ sanke-shortlink-v1/shares 仅本机：code、shortUrl、ownerToken、状态

Cloudflare
  ├─ Worker（infrastructure/shortlink-worker）
  │    ├─ src/app.js      协议、校验、Turnstile、CORS、限流、HMAC、状态机
  │    ├─ src/store.js    参数化 D1 访问
  │    └─ src/index.js    fetch / scheduled 入口
  └─ D1
       ├─ share_links        短码、payload、版本、字节数、时间、状态、owner hash
       └─ share_rate_limits  按哈希 IP + 窗口计数
```

## 3. 创建短链

1. 用户从题库/错题/模板/模拟卷/模拟考记录/笔记/知识笔记点分享。
2. `shareBuildPayload` 生成只读结构；`shareEncodePayload` 压缩为 token。
3. 弹窗先展示长链接，用户选择“短链接”。
4. 勾选“同意上传”，选择 10 分钟到 3 年的预设有效期或自定义时长；如配置 Turnstile，先完成人机验证。
5. 前端 `shortlinkCreate` 以 UTF-8 字节校验 token ≤ 256KB，POST `/v1/shares`。
6. Worker 验证 Content-Type、JSON、payloadVersion、UTF-8 字节、有效期、Turnstile、限流。
7. Worker 生成 9 位 Base62 短码与 32 字节随机撤销令牌；D1 只保存 `HMAC-SHA256(pepper, ownerToken)`。
8. 返回 `{code, shortUrl, ownerToken, createdAt, expiresAt}`。
9. 前端把短码、短链、撤销令牌与标题写入独立 IndexedDB；撤销令牌不写 localStorage。

## 4. 打开短链

1. URL 命中 `#/s/<code>`。
2. `shortlinkLoad` 校验 9 位格式，GET `/v1/shares/<code>`。
3. Worker 查询 D1，按 `revoked_at`、`expires_at` 判定 404/410/200。
4. 前端解压并 `shareValidatePayload` 重新校验结构，再走原来的只读分享渲染。
5. 分享页显示短码标签；“加入我的题库/错题本/…”沿用现有导入逻辑。

## 5. 撤销

1. “我的分享”读取本机记录。
2. DELETE `/v1/shares/<code>`，`Authorization: Bearer <ownerToken>`。
3. Worker 对令牌做 HMAC，常量时间比较；成功后 D1 置 `revoked`、`revoked_at`，并立即 `payload = NULL`。
4. 之后的 GET 返回 410；本机记录状态改为已撤销。
5. DELETE 幂等：重复撤销仍返回成功，但不会恢复载荷。

## 6. 过期与清理

- 创建时可设 60 秒至 3 年，或永久。
- 读取时实时判断过期；过期返回 410。
- 每日定时任务：把到期 active 记录置 expired 并清空 payload；30 天后删除 expired/revoked 墓碑；清理 7 天前限流窗口。

## 7. 本机记录

`sanke-shortlink-v1` 与主数据分开，避免影响 `sanke-cuotiben-store` 的版本升级：

```js
{ code, shortUrl, ownerToken, createdAt, expiresAt, status, kind, title, label, lastCheckedAt }
```

只保存**这台浏览器创建**的分享。换设备打开短链可读内容，但不会得到撤销令牌；这是有意的权限隔离。

## 8. 配置与构建

`build.js` 从环境变量读取并注入：

- `SHORTLINK_API_BASE`
- `SHORTLINK_TURNSTILE_SITE_KEY`

模板使用：

```js
window.__SHORTLINK_API_BASE__ = window.__SHORTLINK_API_BASE__ || <注入值>;
window.__SHORTLINK_TURNSTILE_SITE_KEY__ = window.__SHORTLINK_TURNSTILE_SITE_KEY__ || <注入值>;
```

这样 QA 可以在页面加载前覆盖配置，生产构建也不会硬编码某个 Worker 地址。构建号会纳入这两个值；改配置必须重新构建。

## 9. 故障降级

| 故障 | 行为 |
|---|---|
| 未配置 `SHORTLINK_API_BASE` | 短链接按钮禁用，提示改用长链接；长链接正常 |
| 创建超时/断网 | 弹窗保留错误，长链接仍可复制 |
| 读取 404/410 | 显示不存在/过期/已撤销，提供返回入口 |
| API 断开 | 长链接仍可打开；短链无法解析 |
| 本机 IDB 写失败 | 短链已创建，提示立即复制撤销密钥 |
| 服务端 503 | 显示暂不可用，不静默重试扣费 |
| Turnstile 失败 | 显示失败，允许改用长链接 |

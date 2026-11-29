# 短链接 API v1.0

Base URL 由部署决定，例如 `https://four-subject-shortlink.<account>.workers.dev`。所有响应 `Content-Type: application/json; charset=utf-8`，且带：

```text
Cache-Control: no-store
X-Robots-Tag: noindex, nofollow
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
```

## 通用

### 成功

```json
{ "ok": true, "data": { } }
```

### 失败

```json
{ "ok": false, "error": { "code": "INVALID_REQUEST", "message": "请求格式错误" } }
```

错误码：

| code | HTTP | 说明 |
|---|---:|---|
| INVALID_REQUEST | 400 | 方法/路径/JSON/Content-Type/字段非法 |
| INVALID_CODE | 400 | 短码不是 9 位 Base62 |
| PAYLOAD_TOO_LARGE | 400 | UTF-8 payload 超过 262144 字节 |
| UNSUPPORTED_VERSION | 400 | payloadVersion 不是 1 |
| INVALID_OWNER_TOKEN | 401 | 撤销令牌错误 |
| TURNSTILE_FAILED | 403 | 人机验证失败或未配置 Secret |
| SHARE_NOT_FOUND | 404 | 不存在 |
| SHARE_EXPIRED | 410 | 已过期 |
| SHARE_REVOKED | 410 | 已撤销 |
| REQUEST_TOO_LARGE | 413 | JSON 请求体超过 2MB |
| RATE_LIMITED | 429 | 超过限流 |
| INTERNAL_ERROR | 500 | 内部错误 |
| SERVICE_UNAVAILABLE | 503 | D1/配置不可用 |

### CORS

- 只允许 `PUBLIC_ORIGIN` 与逗号分隔的 `DEV_ORIGINS`。
- 实际响应返回匹配的 `Access-Control-Allow-Origin` 与 `Vary: Origin`。
- 不在白名单的 Origin 直接 403，不返回通配符。
- OPTIONS 返回 204，允许 `GET, POST, DELETE, OPTIONS` 与 `Content-Type, Authorization`。

## GET /v1/health

检查 Worker 与 D1。

```json
{ "ok": true, "service": "four-subject-shortlink", "version": "1.0.0" }
```

D1 不可用时 503。

## POST /v1/shares

创建短链。要求 `Content-Type: application/json`。

```json
{
  "payload": "g.<gzip-base64url-token>",
  "payloadVersion": 1,
  "expiresInSeconds": 604800,
  "turnstileToken": "optional-turnstile-response"
}
```

- `payload`：必填，非空字符串；按 UTF-8 字节 ≤ 262144（256 KiB）。
- `payloadVersion`：必填，必须是 1。
- `expiresInSeconds`：可选；`null`/省略为永久；否则 60–94608000（3 年）的整数。
- `turnstileToken`：生产环境配置 Secret 时必填，≤2048 字符。

成功 201：

```json
{
  "ok": true,
  "data": {
    "code": "aB3dE9xYz",
    "shortUrl": "https://lanzaihua.github.io/#/s/aB3dE9xYz",
    "ownerToken": "32-byte-base64url",
    "createdAt": 1795850000,
    "expiresAt": 1796454800
  }
}
```

`ownerToken` 只在这里返回一次；D1 只保存 HMAC，不保存明文。调用方必须自行保存，否则无法撤销。

请求体上限 2MB（为 JSON 转义留余量）；payload 本身仍按 256KB 校验。

## GET /v1/shares/:code

成功 200：

```json
{
  "ok": true,
  "data": {
    "code": "aB3dE9xYz",
    "payload": "g....",
    "payloadVersion": 1,
    "createdAt": 1795850000,
    "expiresAt": null
  }
}
```

- 不存在 404 `SHARE_NOT_FOUND`。
- 已过期 410 `SHARE_EXPIRED`。
- 已撤销 410 `SHARE_REVOKED`。
- 每次读取按哈希 IP 限流 240 次/分钟；限流表故障不阻断读取。

## GET /v1/shares/:code/status

轻量状态查询，不返回 payload。

```json
{ "ok": true, "data": { "code": "aB3dE9xYz", "status": "active" } }
```

status 可为 `active`、`expired`、`revoked`、`not_found`。即使不存在也返回 200，便于管理页批量刷新。

## DELETE /v1/shares/:code

请求头：

```text
Authorization: Bearer <ownerToken>
```

成功 200：

```json
{ "ok": true, "message": "分享已撤销" }
```

- 令牌错误 401。
- 不存在 404。
- 已撤销再调用仍 200（幂等），但不会恢复 payload。
- 撤销会把 `payload` 置 NULL，保留 30 天墓碑后删除。

## 限流

| 操作 | 维度 | 限额 |
|---|---|---:|
| 创建 | 哈希 IP（HMAC pepper） | 10 次 / 10 分钟 |
| 读取 | 哈希 IP | 240 次 / 分钟 |

超限 429。限流窗口记录在 D1，7 天后清理。

## 状态机

```text
active ──(到期)──> expired ──(30 天)──> 删除
  │
  └──(owner 撤销)──> revoked ──(30 天)──> 删除
```

读取时实时判断到期，不依赖定时任务；定时任务负责清空 payload 与删除墓碑。

## 部署相关

Worker 的 `PUBLIC_ORIGIN` 决定 `shortUrl` 的站点前缀，必须与前端实际站点一致。GitHub Pages 项目页与自定义域名的前缀不同，切换域名后要更新该变量并重新部署 Worker。

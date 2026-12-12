# 动态网页可行性报告（历史记录）

> 以下是 2026-11-28 的架构记录，不代表当前状态。现行候选方案保留 GitHub Pages 原入口，浏览器连接独立 Cloudflare Worker，私有数据存入 D1，见 [最新方案与验收边界](cloudflare-notebook-preview.md)。本文保留当时的测试结论和旧方案对比。原域名继续用作正式入口；浏览器可跨源连接获准的 Cloudflare 后端，无须把 GitHub Pages 当作服务器代理。下文关于域名必须更换及当时入口不可访问的判断已不适用于当前架构。

日期：2026-11-28 21:45（Asia/Shanghai）
对象：https://lanzaihua.github.io 与 https://github.com/lanzaihua/lanzaihua.github.io
当时结论（2026-11-28）：**已有浏览器端交互，当日的服务端方案尚未验收。** 不是“技术上绝对做不到”，而是当前托管、账号、域名与验收条件同时不成立。按“严格测试后上线”的要求，不能把未验收的东西称为已上线。

## 1. 先把“动态网页”拆成三层

| 层 | 含义 | 现状 | 能否在 GitHub Pages 上做 |
|---|---|---|---|
| 表现层动态 | JS 改 DOM、SPA 路由、弹窗、图表、IndexedDB | **已经是** | 能 |
| 数据层动态 | 云端保存、跨设备同步、账号、多用户 | 只有本地 Node 后端；公网没有 | 不能，Pages 不运行服务端代码 |
| 服务端渲染动态 | 每次请求由服务器生成 HTML / API | 没有公网服务端 | 不能 |

所以“把网站做成动态网页”如果指第一层，它已经是；如果指第二层或第三层，当时需要调整托管架构；现行候选架构将网页托管与后端分开，GitHub Pages 无须换域。

## 2. 我实际验证了什么

### 2.1 本地 Node 后端可用，但不是公网多用户系统

在仓库根目录运行：

    PORT=4180 NOTEBOOK_TOKEN=test-token-123 node server.js

实测结果：

- 无 token GET /api/health → 401 {"error":"unauthorized"}
- 带 token → 200，返回 rev=1、token=true、ai.configured=false
- GET / → 200，39,873,873 B，返回单文件页面
- PUT /api/state 用 baseRev=0（当前 rev=1）→ 409，返回当前 rev/state
- baseRev=1 + 合法 entries → 200 {"rev":2}
- 再 GET /api/state 能读回保存内容
- 测试后已恢复 data/state.json

这说明同步语义（token、乐观锁、409、读写）是通的。但它同时暴露了不能直接公网化的原因：

- **单 token 保护 /api/ 下全部接口**：拿到 token 就拿到整个错题本，没有用户隔离。
- **单状态文件 data/state.json**：一个进程、一个文件，不是多用户数据库。
- **无账号、无设备配对、无权限模型、无审计、无删除账号流程**。
- **无 TLS 终止、无限流、无备份轮换**；直接暴露 4180 不适合公网。

### 2.2 GitHub Pages 仍然是 404

2026-11-28 21:43 后重复请求：

- 带 D:/work/.ghtoken 请求 api.github.com/user → 401 Bad credentials
- 不带 token 请求 api.github.com/users/lanzaihua → 404
- 不带 token 请求 api.github.com/repos/lanzaihua/lanzaihua.github.io → 404
- https://lanzaihua.github.io/ → 404，响应来自 185.199.110.153（GitHub Pages 边缘），正文是 “There isn't a GitHub Pages site here.”

这不是本机网络问题：GitHub API 本身可用，账号级 404 说明账号/仓库当前不可见。Pages 不能发布，也就没有“上线”的落点。

### 2.3 Cloudflare 侧：有 Worker，但没有可绑定的域名和 Pages 项目

用 D:/work/.cftoken 查询：

- Account ID：6adb16db9467e2c0a0f0dd638c482e1c
- workers.dev 子域：lanzaihua
- 短链 Worker：four-subject-shortlink，URL https://four-subject-shortlink.lanzaihua.workers.dev
- /zones → total_count: 0
- /accounts/{id}/pages/projects → total_count: 0
- /user/tokens/verify 仍返回 1000 Invalid API Token（token 是账号级/权限受限，不是 user-scoped），但上述账号级接口可用

关键限制：

- **没有 zone**：不能把 lanzaihua.github.io 绑到 Worker 或 Pages。lanzaihua.github.io 是 GitHub 的域名，不是用户可管理的 Cloudflare zone。
- **GitHub Pages 不能反向代理到 Worker**：静态托管没有服务端路由。
- **没有 Pages 项目**：即使现在创建，默认地址是 *.pages.dev，不是现有域名。

### 2.4 本机无法验收 workers.dev / pages.dev

curl 实测：

| URL | 结果 |
|---|---|
| https://four-subject-shortlink.lanzaihua.workers.dev/v1/health | 000，12s 超时 |
| https://lanzaihua.github.io/ | 404，185.199.110.153 |
| https://trycloudflare.com/ | 200 |
| https://pages.dev/ | 000 |
| https://www.cloudflare.com/ | 200 |

所以就算现在把动态服务部署到 Workers/Pages，本机也无法做真实浏览器验收；Turnstile 也只在真实域名上通过。按项目此前定的标准（创建、跨设备读取、撤销、过期四条真实链路），不能拿“curl 控制面成功”冒充“线上验收通过”。

## 3. 当时为什么未上线

四个条件同时不成立：

1. **托管层不成立**：GitHub Pages 只发静态文件，不能跑 Node/数据库；Cloudflare 账号没有 zone、没有 Pages 项目，无法把服务端挂到现有域名。
2. **账号层不成立**：GitHub 账号/仓库 404、token 401，现有站点本身都无法更新或访问。
3. **产品层不成立**：server.js 是单用户单 token 单 JSON 文件，不是公网多用户系统；直接暴露会把所有人的错题本放在同一个状态里。
4. **验收层不成立**：本机访问不了 workers.dev/pages.dev，无法完成真实浏览器验收；没有验收就不能说上线。

## 4. 当时比较过的方案（已被现行方案取代）

### 方案 A：Cloudflare 全栈（推荐，若必须公网动态）

- **静态壳**：Cloudflare Pages 部署 4MB 的 index.html + data/*，不要直接搬 38MB 单文件。
- **API**：Pages Functions 或独立 Worker，提供 /api/state、/api/auth/*、/api/ai/*。
- **数据**：D1 存 users/devices/notebooks/entries/revisions；大状态用 R2 快照，避免 D1 单行上限。
- **认证**：邮箱魔法链接或设备配对码；HttpOnly Secure Cookie；每用户独立命名空间；不再用单一共享 token。
- **同步**：保留 baseRev 乐观锁，409 返回服务器状态；条目级合并、墓碑、离线队列。
- **安全**：Turnstile、限流、配额、审计、账号删除、备份恢复、CORS 白名单。
- **域名**：需要把自有域名接入 Cloudflare（有 zone），或接受 *.pages.dev；**不能**继续用 lanzaihua.github.io。
- **测试**：单元 + D1 集成 + 两浏览器跨设备 + 冲突 + 离线 + 滥用 + 备份恢复，全部通过后才上线。
- **工作量**：MVP 约 3–5 天；达到“可公开、可删号、可恢复”的生产级约 1–2 周。

### 方案 B：VPS / Node 托管

复用 server.js，补多用户、数据库、TLS、限流、备份。需要一台服务器和一个域名；当前没有可用服务器，且比 Cloudflare 多运维成本。

### 方案 C：保持静态 SPA（推荐，若目标是学习工具）

现有站点的动态交互、IndexedDB、题库分片、分享、短链都已经可用；错题默认只在本机，隐私最好、成本最低。这是历史方案中的本机使用模式，不是新候选版的云同步部署方式。

## 5. 本次没有做什么

- 没有把动态版本部署到生产。
- 没有修改现有短链 Worker 的职责。
- 没有声称 https://lanzaihua.github.io 可用；当日观测为 HTTP 404，不能作为当前站点状态。
- 没有用 trycloudflare 临时隧道冒充上线；隧道依赖本机、URL 临时，不适合作为正式地址。

## 6. 当时记录的前置条件（非当前发布清单）

按优先级：

1. 恢复 GitHub 账号 lanzaihua，确认仓库与 Pages 可见，提供新的 repo/workflow token。
2. 如果走 Cloudflare：把一个可管理的域名接入 Cloudflare（或明确接受 *.pages.dev），并创建 Pages 项目。
3. 提供一个能访问 workers.dev/pages.dev 的验收环境（GitHub Actions runner 或另一台机器）。
4. 明确“动态”的目标：只是交互动态（已满足），还是账号 + 跨设备云同步（需要方案 A/B）。

满足 1–3 之前，任何“上线”都会变成无法验收的口头承诺，这与项目此前“不得虚报线上地址”的约定冲突。

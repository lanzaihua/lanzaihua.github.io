# 短链接安全与隐私

## 1. 数据最小化

短链只保存**已经生成的长链接 token**，不重新序列化、不补字段、不读取本机 IndexedDB。token 是只读分享内容（题库题、错题、模板、试卷、考试记录、笔记页/知识笔记），不含：

- AI API Key、DSH token、同步 token；
- 本机全部错题、笔记库、复习状态；
- 浏览器指纹、账号、邮箱。

分享载荷按 shareValidatePayload 重建，导入端只接受允许的字段与长度。

## 2. 上传必须显式同意

- 默认展示长链接，短链接是第二个选项。
- 短链接必须先勾选“我已了解并同意把本次分享内容上传到云端”，否则不发起请求。
- 首次创建时可选有效期；不选为永久，但可在“我的分享”撤销。
- 未配置 API 时按钮禁用，不假装成功。

## 3. 谁能读

任何拿到短链的人都能读，直到过期或被撤销。短链不是私密分享，页面会明确提示。不要分享含个人信息、密钥、未公开材料的 token。

## 4. 撤销令牌

- 32 字节 crypto.getRandomValues，Base64URL 编码，约 43 字符。
- D1 只保存 HMAC-SHA256(OWNER_TOKEN_PEPPER, token)，不保存明文。
- 撤销时重新 HMAC，使用常量时间比较。
- 撤销令牌只保存在创建者的 IndexedDB；换设备打开短链不会得到令牌，也不能撤销。
- 清除浏览器数据会丢失令牌；可提前导出撤销信息。

## 5. 传输与 CORS

- 生产必须 HTTPS；Worker 默认部署在 Cloudflare 域名下。
- CORS 白名单只允许 PUBLIC_ORIGIN 与 DEV_ORIGINS，不使用 *。
- 预检与实际请求都校验 Origin；不在名单直接 403。
- 响应禁止缓存，带 noindex, nofollow，避免搜索引擎收录分享内容。

## 6. 人机验证

- 生产环境 ENVIRONMENT=production 且未配置 TURNSTILE_SECRET_KEY 时，创建请求失败关闭（403），不会“默认放行”。
- 配置 Secret 后，Worker 调用 Cloudflare siteverify，8 秒超时；失败/超时都拒绝创建。
- 前端 Site Key 由构建变量注入；CSP 只放行 challenges.cloudflare.com 的脚本与 iframe。
- Turnstile 只保护创建；读取与撤销不要求人机验证。

## 7. 限流与滥用

- 创建按哈希 IP 10 次/10 分钟；读取 240 次/分钟。
- IP 先与 OWNER_TOKEN_PEPPER 做 HMAC 再入库，不在 D1 存原始 IP。
- 超限 429；限流表故障时创建返回 503，读取继续（可用性优先，但读取仍受 D1 性能约束）。
- 短码 9 位 Base62，拒绝采样，约 53.6 bit；连续 8 次碰撞后放弃并返回 500，不覆盖已有记录。

## 8. 注入与 XSS

- 所有 D1 查询使用 prepare().bind()，不拼接用户输入。
- 短码用 ^[0-9A-Za-z]{9}$ 校验；非法百分号编码返回 400，不让 decodeURIComponent 抛 500。
- 前端所有短码、短链、标题、状态都经 esc/attr 转义；状态 class 使用白名单映射。
- 下载文件是 text/plain;charset=utf-8，不执行 HTML。
- 服务端不把上游错误正文回显给客户端；日志只记录事件、字节数、是否过期。

## 9. CSP 与页面隔离

站点 CSP 在 server.js、_headers、src/static/_headers 同步：

- script-src 允许 self、内联脚本与 https://challenges.cloudflare.com；
- frame-src 允许 Turnstile；
- frame-ancestors none；
- object-src none、base-uri self。

Turnstile iframe 由 Cloudflare 提供，其内部策略由 Cloudflare 管理。

## 10. 日志

允许记录：事件名、payload 字节数、是否设置过期、错误类型。
禁止记录：payload 明文、ownerToken、完整分享 URL、IP 明文、Turnstile token、API Key。

## 11. 已知边界（必须如实告知）

1. **Cloudflare 可见明文 payload**：这是普通云端存储，不是端到端加密。若需要 E2E，需要另一套密钥协商方案，v1.0 未实现。
2. **撤销令牌在本机 IndexedDB 明文保存**：它本身就是能力凭证；没有额外的本机加密。敏感场景应改用长链接或缩短有效期。
3. **D1 静态加密由 Cloudflare 提供**，应用层没有字段级加密。
4. **限流基于 IP 哈希**；NAT/代理后的用户共享限额，恶意分布式请求仍可能绕过单 IP 限额。
5. **Turnstile 依赖 Cloudflare 网络**；其不可用时创建失败，但长链接仍可用。
6. **短链一旦泄露即可被读取**；撤销是唯一止血手段。不要把它当作访问控制。
7. **轮换 OWNER_TOKEN_PEPPER 会使旧撤销令牌全部失效**；轮换前必须通知用户并保留旧 pepper 的过渡方案（v1.0 未实现多密钥）。
8. **未做内容审核**；分享内容由用户负责，站点只做结构校验。

## 12. 安全验收清单

- [x] 不在 URL/日志/localStorage 出现 ownerToken。
- [x] D1 只存 HMAC，常量时间比较。
- [x] CORS 白名单，无通配符。
- [x] 生产缺 Turnstile Secret 失败关闭。
- [x] 256KB UTF-8 上限，请求体上限 2MB。
- [x] SQL 全部参数绑定。
- [x] 撤销立即清空 payload。
- [x] 响应 no-store / noindex。
- [x] CSP 放行 Turnstile 且保持 frame-ancestors none。
- [ ] 真实 Cloudflare 环境渗透测试（未部署，无法执行）。
- [ ] 真实 D1 并发/容量压测（未部署，无法执行）。

# Cloudflare 动态版候选

目标入口仍是 https://lanzaihua.github.io/。本分支是源码与隔离验收，不部署生产，不公布私有试点地址。公开题库、模板、通用资源保留于 GitHub。工作区数据、附件和单独的密码校验值分别进入 Cloudflare D1；密码不写入学习快照、仓库或备份。单独的云端密钥库尚未作为本分支的发布功能启用。

## 在本机复现

需要 Node.js、OpenSSL 和 Chromium（将 CHROMIUM_PATH 写为安装路径）。测试使用本地 HTTPS、合成账号和离线 Workerd/D1，不使用正式数据或申请云资源。

1. 在仓库根目录运行 npm ci，再运行 npm ci --prefix infrastructure/cloudflare-notebook。
2. 执行 node --test infrastructure/notebook-oidc/*.test.mjs infrastructure/cloudflare-notebook/native-independent-config.test.mjs。
3. 运行以下隔离构建与浏览器用例；换自己的 Chromium 路径。没有外部旧站源码时，内置模拟旧账号只验证交接协议，不代表正式旧账号可接续。

    NOTEBOOK_PREVIEW_FRONTEND=https://notebook-front.test \
    NOTEBOOK_PREVIEW_BACKEND=https://notebook-auth.test \
    NOTEBOOK_PREVIEW_ONBOARDING=1 NOTEBOOK_PREVIEW_REGISTRATION=1 \
    NOTEBOOK_PREVIEW_ROTATION=1 NOTEBOOK_PREVIEW_AUTOSYNC=1 NOTEBOOK_PREVIEW_ATTACHMENTS=1 \
    node build.js --pages --isolated-notebook-preview

    CHROMIUM_PATH=/path/to/chromium \
    NOTEBOOK_TEST_REGISTRATION=1 NOTEBOOK_TEST_ROTATION=1 NOTEBOOK_TEST_AUTOSYNC=1 \
    NOTEBOOK_TEST_ACCOUNT_SWITCH=1 NOTEBOOK_TEST_ATTACHMENTS=1 NOTEBOOK_TEST_DRAFTS=1 NOTEBOOK_TEST_BINDINGS=1 \
    node --test tests/fixtures/isolated-full-browser-acceptance.mjs

普通 npm run build:pages 不引入试点地址或注册按钮，即使误设上述预览变量。只有隔离构建才挂接预览适配器。源码没有默认账号、D1 实例标识、部署密钥、现有用户资料或可直接部署的生产配置。

## 旧账号接续的验收范围

- 本地端到端复验已使用旧站已发布的 v10 源码与全新测试数据库：注册测试首账号、由旧站原有登录处理程序验证、到新版设置新密码、保留旧用户名并进入对应工作区。拒绝导入不会写入 D1；明确确认后，另一浏览器能读取同一条错题。旧密码只提交到旧站，新密码只提交到新版，旧站的密码校验值不变。
- 旧站的普通成员关系不能证明账号归属。后来注册或共享的账号，如缺少独立归属记录，不应自动认领；知道某个账号的正确密码仍可按正常流程登录，但不能凭密码把旧账号的归属转给自己。
- 有权限读取旧站原版源码的维护者，可在本地测试中额外设置 `NOTEBOOK_LEGACY_V10_SOURCE` 指向经核验的旧站 v10 源码目录。不要复制旧站真实数据库、浏览器会话或密钥，也不要把旧站私有源码放进公开仓库。
- 本地复验不等于正式旧账号已可接续。线上仍需在空白私有副本验证旧站签发与新站校验，再确认准许上线的范围；不得为通过验收而扩大旧站权限或降低归属校验要求。

## 同一浏览器绑定多个账号

「设置 → 管理云端账号」可在验证身份之后给账号保存一个本机昵称，也可进入现有邀请注册流程。这个列表只存在当前浏览器、不会进入云同步快照；不记录真实用户名、密码、会话或 API 密钥。点击已绑定的账号要重新输入该账号的凭据，若登录成另一个账号，页面只核对账号标识，不读取或写入错题数据。移除快捷入口不删除云端账号、草稿或学习资料。

此候选保留现有的本机资料归属保护：切换后可使用当前账号自己的独立云端工作区；不会把已归属旧账号的本机资料迁移给新账号。快捷列表不会同步到其他设备。

## 独立本机与离线工作区

额外设置 `NOTEBOOK_PREVIEW_OFFLINE_WORKSPACES=1` 后再构建上述隔离版；浏览器验收另设 `NOTEBOOK_TEST_OFFLINE_WORKSPACES=1`。TLS 测试流量仅进入本地合成后端。正式构建不会启用该功能。

- 身份核对完成后才加载对应的本机存储。错题、笔记、附件、考试状态、草稿、同步版本及本机 AI 设置按账号分开。公共题库和应用离线壳可共用；Worker 不缓存登录、接口或私人数据。
- 开过并完成离线准备的已登录标签页可断网工作并刷新，同一账号重新联网登录后才可继续同步。新标签页或主动退出后必须联网重新登录，不会自动打开上一个账号的资料。这不是对浏览器管理员或开发者工具的加密隔离，不要将共享浏览器当作访问控制边界。
- 能核实原归属的旧本机工作区保留给原账号；未绑定的旧本机资料仍在访客工作区。登录后可在「设置 → 复制访客旧资料」核对数量，再确认复制到当前账号的本机工作区；原件不删除，复制本身不上传。目标已有本地或云端学习资料、已经开启同步、或预览后资料发生变化时，不会覆盖。未保存草稿、密码、AI 密钥及会话不随复制迁移。需要上线同步时另行确认。
- 「退出本机工作区」不会删除资料。切换前等待本机写入确认；保存失败时停在原工作区，便于导出备份。
- 首次安装离线壳需要联网并下载公开题库分片；清空浏览器数据会删除尚未同步的本机资料。AI 服务、云同步和生成公开分享链接需要联网。

发布前要单独完成真实 Cloudflare 地址和身份入口、公开注册及旧用户名归属、实际跨设备同步与公开分享回归。私有试点不算主站已切换。切换后才更新正式日期、版本号和 Release。

## 正式发布前的接线与回滚检查

**两套入口分开。** 主站继续由 GitHub Pages 提供页面和公开题库。既有 Cloudflare 短链接服务、域名和分享数据库不改绑。新版账号和云同步须使用独立的 Worker HTTPS 端点，且只信任准确的主站来源。普通 Pages 构建当前不启用云账号；不要把私有试点产物改名后发布到主站。

### 发布门槛

1. 记录当前线上 Pages 构建、仓库提交及短链接健康状态。按仓库时区要求记发布、上线日期；站内更新记录按访问设备的本地时区呈现。
2. 单独验收正式后端的 Worker 版本、域名、限流与配置。D1 账号凭据、学习记录与可选密钥库用各自的数据库，核对绑定指向且不复用分享库或私有试点。密钥只进入运行时 secret；不开启生产密码、请求正文或凭据日志。发布前仍未验证的密钥功能保持关闭。
3. 在不切换主页流量的情况下用测试账号先跑联调：正确和错误凭据、修改密码与会话撤销、跨设备保存与恢复、同浏览器换账号不串草稿、拒绝导入零写入，确认后才迁移；重新验长短链接。有旧账号无法证明原归属时不自动接续。公开注册要等独立的归属、用户名冲突及限流检查通过。
4. 对比主站配色、图标、导航和移动端；核对正式构建不含试点域名、合成数据、个人账号或密钥。缺少任何验收证据时不启用生产开关，不发新 Release。

### GitHub Pages 接线候选

显式执行 `NOTEBOOK_RELEASE_BACKEND=<已核实的独立 Workers HTTPS 来源> node build.js --pages --notebook-cloud-release-candidate` 生成 `dist-notebook-release-candidate/`。必须沿用现有的短链接构建环境变量。不把示例域名当实际端点。普通构建仍输出 `dist-pages/`，不会读取这个入口。候选产物不能在发布 CI 里生成，不附带离线 Service Worker，且设置禁止索引，方便线下验证，不是可发布包。

候选版只从 `https://lanzaihua.github.io` 向一个精确的独立 Workers 域名发起手动登录和同步。默认不弹云端注册提示，不打开自动上传、公开注册、改密、附件或密钥库。首次登录只发送临时登录挑战；返回后不会自动上传。超限草稿保留、可导出。以上是受限联调边界，不是最终产品功能的删减。实际后端、源站证书、D1 绑定与发布权还需线上核验。

### D1 正式候选存储适配层

`NOTEBOOK_RELEASE_D1_SNAPSHOTS=1` 仅在固定主站来源下选择分块 D1 快照；与私有试点或 R2 同时配置会拒绝启动。没有设置此开关时，行为保持不变。这不是生产部署。学习数据先限定为 6 MiB 的结构化快照（不包括独立的附件），超过上限返回 HTTP 413 并保留原云端版本。正式开放前仍需验证浏览器会保留本机草稿并提示可导出，不能只看后端拒绝。新表只在批准的学习数据 D1 上做增量迁移，不覆盖旧分享、账号或密钥表，也不会直接读旧 R2 对象。

### 正式登录的共享限流

生产 D1 模式需要凭据库的增量迁移 `release-rate-limit.sql` 与独立的 `NOTEBOOK_RELEASE_RATE_KEY` Worker Secret。缺任一项就拒绝请求，不会回退到单节点计数或继续校验密码。跨节点使用 D1 原子批次同时核对全站和分账号／访客限额；普通工作区与登录验证分开计数。只存经过密钥散列的短期计数键，不存原始 IP、用户名或密码。启用前必须配好过期清理，并验证正常登录、同一账号并发尝试、过期恢复和平台故障时的提示。这个护栏不替代 Cloudflare 边缘流量防护；公开前要核对免费额度和拒绝服务风险。

### 出现问题时

- 先关云功能入口、暂停新写入并保留本机草稿；保留原站和分享服务。前端回到记录过的已验收 Pages 构建，后端回到确认与当前数据库结构兼容的 Worker 版本。之前加载的页面也不能继续向停用端点写入。
- Worker 回滚只回滚程序，不会回滚 D1 数据。若数据有问题，先保存现状和恢复点，再在隔离数据库验证恢复；不全库覆盖、不删除新账号或用户改动，不把 D1 恢复当常规回滚。
- 若密码验证异常、出现跨账号可见数据、发生未确认上传、或短链接不再可用，立即止损，不以“先上线再修”绕过。

参考：[Cloudflare Worker 回滚](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)、[Cloudflare D1 恢复](https://developers.cloudflare.com/d1/reference/time-travel/)。

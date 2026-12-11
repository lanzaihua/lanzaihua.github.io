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

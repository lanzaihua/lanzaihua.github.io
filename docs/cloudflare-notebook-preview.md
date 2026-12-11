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

## 同一浏览器绑定多个账号

「设置 → 管理云端账号」可在验证身份之后给账号保存一个本机昵称，也可进入现有邀请注册流程。这个列表只存在当前浏览器、不会进入云同步快照；不记录真实用户名、密码、会话或 API 密钥。点击已绑定的账号要重新输入该账号的凭据，若登录成另一个账号，页面只核对账号标识，不读取或写入错题数据。移除快捷入口不删除云端账号、草稿或学习资料。

此候选保留现有的本机资料归属保护：切换后可使用当前账号自己的独立云端工作区；不会把已归属旧账号的本机资料迁移给新账号。当前不包含每账号各一套完整本机离线工作区，也不会在其他设备同步这个快捷列表。

发布前要单独完成真实 Cloudflare 地址和身份入口、公开注册及旧用户名归属、实际跨设备同步与公开分享回归。私有试点不算主站已切换。切换后才更新正式日期、版本号和 Release。

# EdgeOne Makers 部署

EdgeOne Makers 部署使用腾讯云云函数，**单个文件最大 6 MB（6,000,000 字节），不支持分片上传**。

## 📂 第一步：Fork 项目

<!-- @include: ./_shared.md#fork -->

## 🔑 第二步：准备 EdgeOne Makers 资源和数据库

### 2.1 获取 API Token

1. 登录 EdgeOne Makers 控制台（[国际站](https://console.tencentcloud.com/edgeone/makers?tab=settings) / [国内站](https://console.cloud.tencent.com/edgeone/makers?tab=settings)），进入 "API Token"
2. 点击 "创建 API Token"，填写描述并选择有效期
3. 点击 "提交"，**保存生成的 Token**

### 2.2 创建数据库

Turso 和 Cloudflare D1 二选一。

#### Turso 数据库（推荐） {#turso-数据库}

1. 登录 [Turso 控制台](https://app.turso.tech/)，点击 "Create Database"
2. 填写数据库名称，选择区域并创建
3. 在数据库详情页复制 "Database URL"，以 `libsql://` 或 `https://` 开头
4. 点击 "Create Token"，创建允许读写该库的令牌，**保存生成的 Token**

#### Cloudflare D1 数据库

EdgeOne Makers 通过 REST API 读写 D1，受 [Cloudflare API 频率限制](https://developers.cloudflare.com/fundamentals/api/reference/limits/)约束。

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)，**记录账户 ID**
2. 进入 "存储和数据库" → "D1 SQL 数据库"，创建数据库并**记录数据库 ID**
3. 打开 [API 令牌](https://dash.cloudflare.com/?to=/:account/settings/profile/api-tokens) 页面，创建自定义令牌。在 "账户策略" 中选择 D1 数据库所在的账户，添加 "D1 编辑" 权限并**保存生成的 Token**

## ⚙️ 第三步：配置 GitHub Secrets {#github-secrets}

<!-- @include: ./_shared.md#github-secrets -->

| Secret 名称 | 说明 | 是否必填 |
|---|---|---|
| `EDGEONE_API_TOKEN` | 第 2.1 步获取的 EdgeOne API Token | ✅ 必填 |
| `TURSO_DATABASE_URL` | Turso 数据库地址 | Turso 必填 |
| `TURSO_AUTH_TOKEN` | Turso 数据库读写令牌 | Turso 必填 |
| `CF_ACCOUNT_ID` | Cloudflare 账户 ID | D1 必填 |
| `CF_D1_DATABASE_ID` | D1 数据库 ID | D1 必填 |
| `CF_API_TOKEN` | 具有 D1 编辑权限的 Cloudflare API 令牌 | D1 必填 |
| `DB_PROVIDER` | 填写 `turso` 或 `d1`，只配置一种数据库时自动识别 | 两种都配置时必填 |
| `EDGEONE_PROJECT_NAME` | 项目名（默认 `cloudflare-imgbed`）。部署时自动创建项目，已有同名项目时直接更新 | 可选 |
| `EDGEONE_AREA` | 加速区域，仅在创建项目时生效。可选 `global`（全球，默认）、`overseas`（中国大陆以外）或 `chinese-mainland`（中国大陆） | 可选 |
| `MAINTENANCE_CRON` | 默认每天 UTC 02:00 [清理到期文件](/config/upload#expiry-cleanup)。填写五段式 Cron 表达式（UTC）可调整时间，两次执行至少间隔 24 小时。填 `off` 可关闭 | 可选 |
| `EDGEONE_VARS` | [站点环境变量](#edgeone-vars)，如 AI 加密密钥 | 可选 |

### EDGEONE_VARS 格式说明 {#edgeone-vars}

大部分设置可在管理后台修改。如需配置[站点环境变量](/config/environment)，请将它们写成一个 JSON 对象，保存到 GitHub Secret `EDGEONE_VARS` 中。

例如，为[智能设置](/config/ai#ai-secret)配置加密密钥时，请将示例值替换为至少 32 个字符的随机字符串。

```json
{
  "AI_CONFIG_SECRET": "请替换为至少 32 个字符的随机密钥"
}
```

## 🚀 第四步：运行部署

1. 进入 Fork 仓库的 "Actions" 页面
2. 在左侧选择 "Deploy to EdgeOne Makers"
3. 点击 "Run workflow"，选择要部署的分支（默认 `main`）
4. 可选填写本次部署的项目名，留空时使用 GitHub Secrets 中的 `EDGEONE_PROJECT_NAME` 或默认名称
5. 点击 "Run workflow" 开始部署

如果数据库检查失败，请核对 [**GitHub Secrets**](https://cfbed.sanyue.de/deployment/edgeone.html#github-secrets) 和数据库权限。如果部署后修改了 GitHub Secrets，请手动运行对应的部署工作流。

部署成功后，可通过 EdgeOne Makers 控制台提供的地址或自定义域名访问图床。

## 🚀 下一步

<!-- @include: ./_shared.md#cloud-upload -->

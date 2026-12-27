# EdgeOne Makers 部署

EdgeOne Makers 是腾讯云提供的 Serverless 部署平台。您可以通过 GitHub Actions 部署图床，使用 Turso 或 Cloudflare D1 保存文件记录和站点设置，原文件保存在您配置的[存储渠道](/config/upload)中。

::: tip 如何选择数据库
- **Turso**：新建图床推荐使用，创建数据库后只需填写数据库地址和令牌。
- **Cloudflare D1**：已有 D1 的站点可以沿用原库。Makers 通过 REST API 读写 D1，受 [Cloudflare API 频率限制](https://developers.cloudflare.com/fundamentals/api/reference/limits/)约束。访问量较大的站点建议使用 [Cloudflare Workers](./worker) 的原生绑定。
:::

## 📂 第一步：Fork 项目

1. 访问 [CloudFlare ImgBed 项目](https://github.com/MarSeventh/CloudFlare-ImgBed)
2. 点击右上角的 **Fork** 按钮
3. 选择您的 GitHub 账户，点击 **Create fork**

## 🔑 第二步：准备 EdgeOne Makers 资源和数据库

### 2.1 创建项目并获取 API Token

1. 登录 [EdgeOne Makers](https://pages.edgeone.ai/)，进入控制台
2. 创建项目，选择 **直接上传**，填写项目名并选择加速区域
3. **记录项目名**，后续部署时需要使用
4. 参考 [API Token 获取指南](https://pages.edgeone.ai/document/api-token) 创建有权部署该项目的令牌，**保存生成的 Token**

### 2.2 创建数据库

Turso 和 D1 二选一。首次部署时会自动建表，已有图床数据库可以跳过创建步骤。

#### Turso 数据库

1. 登录 [Turso 控制台](https://app.turso.tech/)，点击 **Create Database**
2. 填写数据库名称，选择区域并创建
3. 在数据库详情页复制 **Database URL**，以 `libsql://` 或 `https://` 开头
4. 点击 **Create Token**，创建允许读写该库的令牌，**保存生成的 Token**

#### Cloudflare D1 数据库

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)，**记录账户 ID**
2. 进入 **存储和数据库 → D1 SQL 数据库**，创建或选择已有的图床数据库，**记录数据库 ID**
3. 进入 **我的个人资料 → API 令牌**，创建自定义令牌，授予目标账户 **D1 编辑** 权限，**保存生成的 Token**

## ⚙️ 第三步：配置 GitHub Secrets {#github-secrets}

在 Fork 的仓库中进入 **Settings → Secrets and variables → Actions → Secrets**，点击 **New repository secret**，分别添加项目名、部署令牌和一组数据库凭据。无需在 EdgeOne Makers 控制台设置环境变量。

| Secret 名称 | 说明 | 是否必填 |
|---|---|---|
| `EDGEONE_PROJECT_NAME` | 第 2.1 步创建的项目名 | ✅ 必填 |
| `EDGEONE_API_TOKEN` | 第 2.1 步获取的 EdgeOne API Token | ✅ 必填 |
| `TURSO_DATABASE_URL` | Turso 数据库地址 | Turso 必填 |
| `TURSO_AUTH_TOKEN` | Turso 数据库读写令牌 | Turso 必填 |
| `CF_ACCOUNT_ID` | Cloudflare 账户 ID | D1 必填 |
| `CF_D1_DATABASE_ID` | D1 数据库 ID | D1 必填 |
| `CF_API_TOKEN` | 具有 D1 编辑权限的 Cloudflare API 令牌 | D1 必填 |
| `DB_PROVIDER` | 填写 `turso` 或 `d1`，只配置一种数据库时自动识别 | 两种都配置时必填 |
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

1. 进入 Fork 仓库的 **Actions** 页面
2. 在左侧选择 **Deploy to EdgeOne Makers**
3. 点击 **Run workflow**，选择要部署的分支（默认 `main`）
4. 点击 **Run workflow** 开始部署

如果数据库检查失败，请核对 [GitHub Secrets](#github-secrets) 和数据库权限。更新代码或修改 Secret 后，请重新运行部署工作流。

部署成功后，可通过 EdgeOne Makers 控制台提供的地址或自定义域名访问图床。

## 🚀 下一步

部署完成后，前往[上传设置](/config/upload)添加存储渠道，再上传一个文件确认配置生效。

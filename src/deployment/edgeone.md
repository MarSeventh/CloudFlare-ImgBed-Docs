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
| `DB_PROVIDER` | 同时配置两种数据库时填写 `turso` 或 `d1` | 可选 |
| `MAINTENANCE_CRON` | 默认每天 UTC 02:00 [清理到期文件](/config/upload#expiry-cleanup)。填 `off` 可关闭，或填写五段式 Cron 表达式（UTC）调整时间。免费版两次执行至少间隔 24 小时 | 可选 |
| `EDGEONE_VARS` | [站点环境变量](#edgeone-vars)，如 AI 加密密钥 | 可选 |

请将 `MAINTENANCE_CRON` 单独添加为 GitHub Secret。例如，填写 `0 6 * * *` 表示每天 UTC 06:00 执行。修改后重新运行部署工作流。

### EDGEONE_VARS 格式说明 {#edgeone-vars}

大部分设置可在管理后台修改。如需配置[环境变量](/config/environment)，请添加名为 `EDGEONE_VARS` 的 GitHub Secret，将所有变量写在同一个 JSON 对象中。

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

部署前会检查数据库，自动补齐缺少的表、已支持的字段、索引和触发器。检查失败时会停止发布，请核对 [GitHub Secrets](#github-secrets) 和数据库权限后重试。更新代码或修改 Secret 后，需重新运行工作流。

部署成功后，可通过 Makers 控制台提供的访问地址或自定义域名打开图床。

### 使用本地命令行部署（可选）

完成第 2 步后，在本地终端中设置[第 3 步](#github-secrets)所列的数据库变量，按需添加 `MAINTENANCE_CRON` 和 `EDGEONE_VARS`。使用浏览器登录时无需设置部署令牌。安装 Node.js 22，进入图床后端仓库根目录，运行以下命令。将 `my-imgbed` 替换为项目名，中国站账号请将 `global` 改为 `china`。

```sh
npm ci --workspace=@cloudflare-imgbed/common --workspace=@cloudflare-imgbed/edgeone --omit=dev
npx --yes edgeone@1.7.15 login --site global
npm run deploy:edgeone -- my-imgbed
```

本地部署和 GitHub Actions 使用相同的数据库检查和发布流程。

## 🚀 下一步

1. 访问 `/dashboard`，进入 **系统设置 → 安全设置 → [认证管理](/config/security#auth)**，在 **管理端认证** 中设置管理后台的用户名和密码。
2. 如需限制上传，在 **用户端认证** 中设置上传密码。
3. 前往[上传设置](/config/upload)添加存储渠道，再上传一个文件确认配置生效。

- **上传文件**：云函数的请求体和响应体上限均为 [6 MB](https://pages.edgeone.ai/document/cloud-functions)。网页对支持分片的渠道使用 5 MiB 分片，WebDAV 存储渠道的单文件上传上限为 5 MiB。
- **读取文件**：`/file/` 由边缘函数提供下载。HEAD 响应的 `Content-Length` 可能为 0，可通过 `X-File-Size` 或 Range 请求的 `Content-Range` 获取文件大小。
- **Cloudflare 功能**：R2 可通过 [S3 渠道](/config/upload#s3)接入。Makers 不支持原生 R2 绑定和 Cloudflare 图片缩放。
- **文件有效期**：关闭定时清理后，文件到期仍会立即停止访问，可在管理端手动清理。

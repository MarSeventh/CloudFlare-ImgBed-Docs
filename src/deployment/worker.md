# Cloudflare Workers 部署

Cloudflare Workers 部署是 Pages 部署之外的另一种 Serverless 部署方式。与 Pages 相比，Workers 提供更灵活的路由控制和更高的自定义能力，适合需要精细控制部署流程的用户。

::: tip Pages vs Workers
- **Pages 部署**：更简单，适合大多数用户，通过 Cloudflare Dashboard 可视化操作即可完成，支持自动更新
- **Workers 部署**：通过 GitHub Actions 部署，适合熟悉 CI/CD 流程的用户，支持 push 到 main 分支时自动部署，也可手动触发

两种方式功能完全一致，选择适合自己的即可。
:::

## 📂 第一步：Fork 项目

1. 访问 [CloudFlare ImgBed 项目](https://github.com/MarSeventh/CloudFlare-ImgBed)
2. 点击右上角的 "Fork" 按钮
3. 选择您的 GitHub 账户
4. 确认 Fork 完成

## 🔑 第二步：准备 Cloudflare 资源

### 2.1 获取 API Token 和 Account ID

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 点击右上角头像 → "我的个人资料" → "API 令牌"
3. 点击 "创建令牌"
4. 选择 "编辑 Cloudflare Workers" 模板
5. 确认权限并创建，**记录生成的 Token**
6. 返回 Dashboard 首页，在右侧栏找到并**记录 Account ID**

### 2.2 创建数据库

数据库用于存储文件元数据，可选 KV 或 D1（二选一）。

| 特点 | KV 数据库 | D1 数据库 |
|------|-----------|-----------|
| 读写性能 | 高 | 较低 |
| 免费额度 | 少 | 多 |

#### KV 数据库

1. 在 Dashboard 中选择 "存储和数据库" → "Workers KV"
2. 点击 "创建实例"，名称填 `img_url`
3. 创建完成后，**记录命名空间 ID**

#### D1 数据库

1. 在 Dashboard 中选择 "存储和数据库" → "D1 SQL 数据库"
2. 点击 "创建数据库"，名称填 `img_d1`
3. 创建完成后，**记录数据库 ID**
4. 在 "控制台" 选项卡中执行初始化 SQL（见 [init.sql](https://github.com/MarSeventh/CloudFlare-ImgBed/blob/main/database/init.sql)）

### 2.3 创建 R2 存储桶（可选）

如果需要使用 R2 存储渠道：

1. 在 Dashboard 中选择 "存储和数据库" → "R2 对象存储"
2. 点击 "创建存储桶"，**记录存储桶名称**

## ⚙️ 第三步：配置 GitHub Secrets {#github-secrets}

在 Fork 的仓库中，进入 **Settings → Secrets and variables → Actions → Secrets**，添加以下 Secrets：

| Secret 名称 | 说明 | 是否必填 |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token | ✅ 必填 |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID | ✅ 必填 |
| `D1_DATABASE_ID` | D1 数据库 ID | 二选一 |
| `KV_NAMESPACE_ID` | KV 命名空间 ID | 二选一 |
| `R2_BUCKET_NAME` | R2 存储桶名称 | 可选 |
| `WORKER_NAME` | Worker 名称（默认 `cloudflare-imgbed`） | 可选 |
| `WORKER_VARS` | [Worker 环境变量](#worker-vars)，如 AI 加密密钥 | 可选 |
| `WRANGLER_CONFIG` | [额外的 Wrangler 配置](#wrangler-config)，如日志设置 | 可选 |
| `EXPIRY_CLEANUP_CRON` | 文件有效期清理的 Cron 表达式（如 `*/30 * * * *`），启用 [文件有效期](/config/upload#expiry-cleanup) 时配置 | 可选 |

### WORKER_VARS 格式说明 {#worker-vars}

存储渠道和访问权限可在管理后台设置。需要配置[环境变量](/config/environment)时，再添加名为 `WORKER_VARS` 的 GitHub Secret。

将需要的变量写在同一个 JSON 对象中。下面的示例将性能追踪采样率设为 50%，并为[智能设置](/config/ai#ai-secret)配置加密密钥。

```json
{
  "sampleRate": 0.5,
  "AI_CONFIG_SECRET": {
    "value": "请替换为至少 32 个字符的随机密钥",
    "type": "secret"
  }
}
```

- **普通变量**直接填写变量值，如 `sampleRate`。
- **密钥和 Token** 填在 `value` 中，并将 `type` 设为 `"secret"`。

::: warning 保护密钥
如果省略 `type`，部署后密钥会以明文显示在 Cloudflare 控制台中。
:::

### 额外的 Wrangler 配置 {#wrangler-config}

使用默认设置时可跳过此项。如需在每次部署时启用 Worker 日志，可添加名为 `WRANGLER_CONFIG` 的 GitHub Secret，并填入以下 JSON。

```json
{
  "observability": {
    "enabled": true
  }
}
```

如需关闭 `workers.dev` 访问，请先配置好自定义域名或路由，再在 JSON 顶层添加 `"workers_dev": false`。

数据库、R2、环境变量和到期清理计划请使用[上表](#github-secrets)中对应的 Secret。其他选项见 [Wrangler 配置文档](https://developers.cloudflare.com/workers/wrangler/configuration/)。

`WRANGLER_CONFIG` 不支持数组或 `null`，也不能覆盖部署脚本管理的设置。

## 🚀 第四步：运行部署

1. 进入 Fork 仓库的 **Actions** 页面
2. 在左侧选择 **Deploy to Cloudflare Workers**
3. 点击 **Run workflow**
4. 选择要部署的分支（默认 `main`）
5. 可选修改 Worker 名称（优先级：手动输入 > Secrets 中的 `WORKER_NAME` > `cloudflare-imgbed`）
6. 点击 **Run workflow** 开始部署

部署完成后，可以通过自定义域名或已启用的 `https://<worker-name>.<account-subdomain>.workers.dev` 地址访问。

## 🚀 下一步

部署完成后，前往[上传设置](/config/upload)添加存储渠道，再上传一个文件确认配置生效。

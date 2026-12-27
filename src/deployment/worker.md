# Cloudflare Workers 部署

Cloudflare Workers 部署是 Pages 部署之外的另一种 Serverless 部署方式。与 Pages 相比，Workers 提供更灵活的路由控制和更高的自定义能力，适合需要精细控制部署流程的用户。

::: tip Pages vs Workers
- **Pages 部署**：更简单，适合大多数用户，通过 Cloudflare Dashboard 可视化操作即可完成，支持自动更新
- **Workers 部署**：通过 GitHub Actions 部署，适合熟悉 CI/CD 流程的用户，支持自动部署和手动部署

两种方式功能完全一致，选择适合自己的即可。
:::

## 📂 第一步：Fork 项目

<!-- @include: ./_shared.md#fork -->

## 🔑 第二步：准备 Cloudflare 资源

### 2.1 获取 API Token 和 Account ID

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 点击右上角头像 → "我的个人资料" → "API 令牌"
3. 点击 "创建令牌"
4. 选择 "编辑 Cloudflare Workers" 模板
5. 使用 D1 时，请为令牌添加目标账户的 **D1 编辑** 权限。创建令牌并**保存生成的 Token**
6. 返回 Dashboard 首页，在右侧栏找到并**记录 Account ID**

### 2.2 选择数据库（可选）

默认使用 D1，无需手动创建数据库。使用默认配置时，在 [GitHub Secrets](#github-secrets) 中填写 `CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID` 即可。

| 特点 | KV 数据库 | D1 数据库 |
|------|-----------|-----------|
| 读写性能 | 高 | 较低 |
| 免费额度 | 少 | 多 |

#### D1 数据库

部署时，GitHub Actions 会查找名为 `<Worker 名称>-db` 的数据库（默认为 `cloudflare-imgbed-db`），不存在时自动创建。首次部署会自动建表，后续部署会补齐缺失的字段、索引和触发器。

如需指定数据库，或更改 Worker 名称后继续使用原库，请在 Cloudflare Dashboard 的 **存储和数据库 → D1 SQL 数据库** 中复制数据库 ID，填入 `D1_DATABASE_ID`。

#### KV 数据库

1. 在 Dashboard 中选择 "存储和数据库" → "Workers KV"
2. 点击 "创建实例"，名称填 `img_url`
3. 创建完成后，**记录命名空间 ID**

### 2.3 创建 R2 存储桶（可选）

如果需要使用 R2 存储渠道：

1. 在 Dashboard 中选择 "存储和数据库" → "R2 对象存储"
2. 点击 "创建存储桶"，**记录存储桶名称**

## ⚙️ 第三步：配置 GitHub Secrets {#github-secrets}

<!-- @include: ./_shared.md#github-secrets -->

| Secret 名称 | 说明 | 是否必填 |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token | ✅ 必填 |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID | ✅ 必填 |
| `D1_DATABASE_ID` | 指定要使用的 D1 数据库 ID | 可选 |
| `KV_NAMESPACE_ID` | KV 命名空间 ID，填写后使用 KV，跳过 D1 初始化 | 可选 |
| `R2_BUCKET_NAME` | R2 存储桶名称 | 可选 |
| `WORKER_NAME` | Worker 名称（默认 `cloudflare-imgbed`） | 可选 |
| `WORKER_VARS` | [Worker 环境变量](#worker-vars)，如 AI 加密密钥 | 可选 |
| `WRANGLER_CONFIG` | [额外的 Wrangler 配置](#wrangler-config)，如日志设置 | 可选 |
| `MAINTENANCE_CRON` | 默认每 30 分钟[清理到期文件](/config/upload#expiry-cleanup)，使用 KV 时还会合并索引。未设置时优先沿用 `EXPIRY_CLEANUP_CRON`。更新成功后会替换该 Worker 的定时触发器，填 `off` 可全部移除 | 可选 |

### WORKER_VARS 格式说明 {#worker-vars}

绝大部分设置可在管理后台进行。如需配置[环境变量](/config/environment)，请添加名为 `WORKER_VARS` 的 GitHub Secret，并将所有变量写在同一个 JSON 对象中。

下面的示例将性能追踪采样率设为 50%，并为[智能设置](/config/ai#ai-secret)配置加密密钥。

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

如需自定义 [Wrangler 配置](https://developers.cloudflare.com/workers/wrangler/configuration/)，请添加名为 `WRANGLER_CONFIG` 的 GitHub Secret，填入一个 JSON 对象。配置中不能使用数组或 `null`，也不能覆盖部署脚本管理的设置。下面的示例会在每次部署时启用 Worker 日志。

```json
{
  "observability": {
    "enabled": true
  }
}
```

如需关闭 `workers.dev` 访问，请先配置自定义域名或路由，然后在 JSON 顶层添加 `"workers_dev": false`。

## 🚀 第四步：运行部署

1. 进入 Fork 仓库的 **Actions** 页面
2. 在左侧选择 **Deploy to Cloudflare Workers**
3. 点击 **Run workflow**
4. 选择要部署的分支（默认 `main`）
5. 可选修改 Worker 名称（优先级：手动输入 > Secrets 中的 `WORKER_NAME` > `cloudflare-imgbed`）
6. 点击 **Run workflow** 开始部署

若 **Configure maintenance schedule** 步骤出现警告，图床已部署成功，但定时计划可能未生效。请检查 Cron 表达式、API Token 权限和触发器额度后重新运行工作流。如果部署后修改了 GitHub Secrets，请手动运行对应的部署工作流。

部署完成后，可以通过自定义域名或已启用的 `https://<worker-name>.<account-subdomain>.workers.dev` 地址访问。

## 🚀 下一步

<!-- @include: ./_shared.md#cloud-upload -->

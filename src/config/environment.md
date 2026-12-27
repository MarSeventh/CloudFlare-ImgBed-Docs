# 环境变量

大部分功能可以在管理后台的 **系统设置** 中配置。AI 密钥、定时维护计划和服务端口等参数需要通过环境变量设置。

## 在哪里设置

- **Cloudflare Pages**：进入项目的 **设置 → 变量和机密**，选择生产或预览环境，保存后重新部署。
- **Cloudflare Workers**：通过 GitHub Actions 部署时，在仓库的 [`WORKER_VARS` 机密](/deployment/worker#worker-vars) 中填写运行时变量，将 `MAINTENANCE_CRON` 作为单独的仓库机密设置，修改后重新运行部署工作流。
- **EdgeOne Makers**：将[数据库凭据](../deployment/edgeone#github-secrets)分别添加到 GitHub Secrets。如需调整定时清理计划，单独添加 `MAINTENANCE_CRON`。站点变量按需写入 [`EDGEONE_VARS`](../deployment/edgeone#edgeone-vars)，修改后重新运行部署工作流。
- **Docker**：在 `docker-compose.yml` 对应服务的 `environment` 中填写变量，然后重新创建容器。
- **手动部署**：在启动 Node.js 的环境中设置变量，然后重启服务。

请勿将密钥提交到代码仓库。在 Pages 中保存密钥时选择机密类型，在 `WORKER_VARS` 中将密钥的 `type` 设为 `"secret"`。

## 可用变量

| 变量名 | 适用范围 | 用途 |
| --- | --- | --- |
| `TURSO_DATABASE_URL`、`TURSO_AUTH_TOKEN` | EdgeOne Makers | [连接 Turso / libSQL](../deployment/edgeone)，填写数据库地址和读写令牌。 |
| `CF_ACCOUNT_ID`、`CF_D1_DATABASE_ID`、`CF_API_TOKEN` | EdgeOne Makers | 通过 REST API 连接 Cloudflare D1，填写账户 ID、数据库 ID 和有 D1 编辑权限的令牌。 |
| `DB_PROVIDER` | EdgeOne Makers | 只配置一个数据库时自动识别。同时配置两种数据库时，填写 `turso` 或 `d1`。 |
| `AI_CONFIG_SECRET` | Cloudflare Pages<br>Workers<br>EdgeOne Makers<br>Node.js<br>Docker | 用于加密模型供应商的 API Key，需使用至少 32 个字符的随机密钥。更换前请查看[智能设置](./ai#ai-secret)中的注意事项。 |
| `MAINTENANCE_CRON` | Workers<br>Node.js<br>Docker | 默认每 30 分钟[清理到期文件](./upload#expiry-cleanup)，使用 KV 的 Workers 还会合并索引。填 `off` 可关闭。<br>使用五段式 Cron（UTC），默认值为 `*/30 * * * *`，星期日到星期六对应 `1` 到 `7`。<br>**旧版兼容**：未设置此项时，Workers 优先沿用 `EXPIRY_CLEANUP_CRON`，Node.js 和 Docker 优先沿用 `EXPIRY_CLEANUP_INTERVAL_MINUTES`（`0` 表示关闭）。 |
| `MAINTENANCE_CRON` | EdgeOne Makers | 默认每天 UTC 02:00 [清理到期文件](./upload#expiry-cleanup)（`0 2 * * *`）。可填写五段式 Cron 表达式（UTC）或填 `off` 关闭。免费版两次执行至少间隔 24 小时。 |
| `PORT` | Node.js<br>Docker | 服务监听端口，默认 `8080`。在 Docker 中修改时，请同步调整容器端口映射。 |
| `sampleRate` | Pages<br>Workers<br>Node.js<br>Docker | 远端遥测采样率，取值范围为 `0` 到 `1`。未设置或填写无效值时使用 `1`。 |

## 旧版配置对照

新部署的站点建议直接在管理后台配置以下选项。迁移旧站点时，可根据变量名查找对应的设置。

| 变量名 | 后台设置位置 |
| --- | --- |
| `BASIC_USER`、`BASIC_PASS`、`AUTH_CODE` | [认证管理](./security#auth) |
| `TG_BOT_TOKEN`、`TG_CHAT_ID`、`TG_PROXY_URL` | [Telegram 渠道](./upload#telegram) |
| `HF_TOKEN`、`HF_REPO`、`HF_PRIVATE` | [Hugging Face 渠道](./upload#huggingface)（仅适用于 Dataset） |
| `ALLOWED_DOMAINS`、`WhiteList_Mode` | [访问管理](./security#access) |
| `ModerateContentApiKey` | [图像审查](./security#image-review) |
| `AllowRandom` | [随机图像 API](./other#random) |
| `disable_telemetry` | [远端遥测](./other#telemetry) |
| `CF_ZONE_ID`、`CF_EMAIL`、`CF_API_KEY` | [Cloudflare 缓存设置](./other#cloudflare) |

# 环境变量

大部分功能可以在管理后台的 **系统设置** 中配置。AI 密钥、定时维护计划和服务端口等参数需要通过环境变量设置。

## 在哪里设置

- **Cloudflare Pages**：进入项目的 **设置 → 变量和机密**，选择生产或预览环境，保存后重新部署。
- **Cloudflare Workers**：通过 GitHub Actions 部署时，在仓库的 [`WORKER_VARS` 机密](/deployment/worker#worker-vars) 中填写运行时变量，将 `MAINTENANCE_CRON` 作为单独的仓库机密设置，修改后重新运行部署工作流。
- **Docker**：在 `docker-compose.yml` 对应服务的 `environment` 中填写变量，然后重新创建容器。
- **手动部署**：在启动 Node.js 的环境中设置变量，然后重启服务。

请勿将密钥提交到代码仓库。在 Pages 中保存密钥时选择机密类型，在 `WORKER_VARS` 中将密钥的 `type` 设为 `"secret"`。

## 可用变量

| 变量名 | 适用范围 | 用途 |
| --- | --- | --- |
| `AI_CONFIG_SECRET` | 所有部署方式 | 用于加密模型供应商的 API Key，需使用至少 32 个字符的随机密钥。更换前请查看[智能设置](./ai#ai-secret)中的注意事项。 |
| `MAINTENANCE_CRON` | Workers、Node.js、Docker | [定时维护](./upload#expiry-cleanup)计划，使用五段式 Cron 表达式，同时处理到期清理和索引维护。Node.js 和 Docker 未设置时默认每 10 分钟执行一次，设为 `off` 可关闭；Workers 未设置时不创建定时触发器。 |
| `PORT` | Node.js、Docker | 服务监听端口，默认 `8080`。在 Docker 中修改时，请同步调整容器端口映射。 |
| `sampleRate` | Pages、Workers、Node.js、Docker | 远端遥测采样率，取值范围为 `0` 到 `1`。未设置或填写无效值时使用 `1`。 |

Workers 在 [GitHub Actions 的仓库机密](/deployment/worker#github-secrets) 中设置 `MAINTENANCE_CRON`，Node.js 和 Docker 在运行环境中设置同名变量。计划同时[清理到期文件](./upload#expiry-cleanup)并维护 KV 文件索引，推荐设为 `*/30 * * * *`，每 30 分钟执行一次。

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

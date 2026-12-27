# Environment Variables

Most settings are available under **System Settings** in the admin panel. Set the AI encryption secret, scheduled maintenance and server options through environment variables.

## Where to set variables

- **Cloudflare Pages** — Open **Settings → Variables and Secrets** in your project. Choose the production or preview environment, then redeploy.
- **Cloudflare Workers** — When deploying with GitHub Actions, add runtime variables to the [`WORKER_VARS` secret](/en/deployment/worker#worker-vars). Set `MAINTENANCE_CRON` as a separate repository secret, then run the deployment workflow again.
- **Docker** — Add variables to the service's `environment` section in `docker-compose.yml` and recreate the container.
- **Manual deployment** — Set variables in the environment that starts the Node.js process, then restart it.

Keep secrets out of source control. On Pages, use the secret type. In `WORKER_VARS`, set `type` to `"secret"` for sensitive values.

## Available variables

| Variable | Applies to | Purpose |
| --- | --- | --- |
| `AI_CONFIG_SECRET` | Pages<br>Workers<br>Node.js<br>Docker | A random secret of at least 32 characters for encrypting provider API keys. See [AI Settings](./ai#ai-secret) before changing it. |
| `MAINTENANCE_CRON` | Workers<br>Node.js<br>Docker | Schedule [expired file cleanup](./upload#expiry-cleanup) in UTC. Workers using KV also merge the file index. Use a five-field Cron expression such as `*/30 * * * *` for every 30 minutes. Weekdays run from `1` (Sunday) to `7` (Saturday). Use `off` to disable maintenance. |
| `PORT` | Node.js<br>Docker | Listening port, default `8080`. If you change it in Docker, update the container port mapping too. |
| `sampleRate` | Pages<br>Workers<br>Node.js<br>Docker | Fraction of requests sampled for remote telemetry, from `0` to `1`. Missing or invalid values default to `1`. |

When `MAINTENANCE_CRON` is unset, Workers use `EXPIRY_CLEANUP_CRON`. If neither is set, existing triggers are unchanged. Node.js and Docker use `EXPIRY_CLEANUP_INTERVAL_MINUTES` (`0` disables cleanup) and default to every 10 minutes.

## Settings from earlier versions

For new deployments, configure these options in the admin panel. If you are migrating an older deployment, use this table to find the corresponding settings.

| Variables | Where to configure them |
| --- | --- |
| `BASIC_USER`, `BASIC_PASS`, `AUTH_CODE` | [Authentication Management](./security#auth) |
| `TG_BOT_TOKEN`, `TG_CHAT_ID`, `TG_PROXY_URL` | [Telegram channel](./upload#telegram) |
| `HF_TOKEN`, `HF_REPO`, `HF_PRIVATE` | [Hugging Face channel](./upload#huggingface) (Dataset only) |
| `ALLOWED_DOMAINS`, `WhiteList_Mode` | [Access Management](./security#access) |
| `ModerateContentApiKey` | [Image Review](./security#image-review) |
| `AllowRandom` | [Random Image API](./other#random) |
| `disable_telemetry` | [Remote Telemetry](./other#telemetry) |
| `CF_ZONE_ID`, `CF_EMAIL`, `CF_API_KEY` | [Cloudflare cache settings](./other#cloudflare) |

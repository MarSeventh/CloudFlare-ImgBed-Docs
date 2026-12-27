# Environment Variables

Most settings are available under **System Settings** in the admin panel. Set the AI encryption secret, scheduled maintenance and server options through environment variables.

## Where to set variables

- **Cloudflare Pages** — Open **Settings → Variables and Secrets** in your project. Choose the production or preview environment, then redeploy.
- **Cloudflare Workers** — When deploying with GitHub Actions, add runtime variables to the [`WORKER_VARS` secret](/en/deployment/worker#worker-vars). Set `MAINTENANCE_CRON` as a separate repository secret, then run the deployment workflow again.
- **EdgeOne Makers** — Add [database credentials](../deployment/edgeone#github-secrets) as individual GitHub Secrets. Set `MAINTENANCE_CRON` as a separate secret to customize cleanup. Use [`EDGEONE_VARS`](../deployment/edgeone#edgeone-vars) for optional site variables, then run the workflow again.
- **Docker** — Add variables to the service's `environment` section in `docker-compose.yml` and recreate the container.
- **Manual deployment** — Set variables in the environment that starts the Node.js process, then restart it.

Keep secrets out of source control. On Pages, use the secret type. In `WORKER_VARS`, set `type` to `"secret"` for sensitive values.

## Available variables

| Variable | Applies to | Purpose |
| --- | --- | --- |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | EdgeOne Makers | [Connect to Turso / libSQL](../deployment/edgeone) with the database URL and a read/write token. |
| `CF_ACCOUNT_ID`, `CF_D1_DATABASE_ID`, `CF_API_TOKEN` | EdgeOne Makers | Connect to Cloudflare D1 over REST with the account ID, database ID and a token with D1 Edit permission. |
| `DB_PROVIDER` | EdgeOne Makers | Detected automatically for a single database. Set to `turso` or `d1` if you configure both. |
| `AI_CONFIG_SECRET` | Cloudflare Pages<br>Workers<br>EdgeOne Makers<br>Node.js<br>Docker | A random secret of at least 32 characters for encrypting provider API keys. See [AI Settings](./ai#ai-secret) before changing it. |
| `MAINTENANCE_CRON` | Workers<br>Node.js<br>Docker | [Expired file cleanup](./upload#expiry-cleanup) runs every 30 minutes by default. Workers using KV also merge the file index. Set to `off` to disable maintenance.<br>Use a five-field Cron expression in UTC. The default is `*/30 * * * *`. Weekdays run from `1` (Sunday) to `7` (Saturday).<br>**Legacy settings** — If unset, Workers use `EXPIRY_CLEANUP_CRON` when available. Node.js and Docker honor `EXPIRY_CLEANUP_INTERVAL_MINUTES` (`0` disables cleanup). |
| `MAINTENANCE_CRON` | EdgeOne Makers | [Expired file cleanup](./upload#expiry-cleanup) runs daily at 02:00 UTC by default (`0 2 * * *`). Use a five-field Cron expression in UTC or set `off` to disable it. The free plan requires at least 24 hours between runs. |
| `PORT` | Node.js<br>Docker | Listening port, default `8080`. If you change it in Docker, update the container port mapping too. |
| `sampleRate` | Pages<br>Workers<br>Node.js<br>Docker | Fraction of requests sampled for remote telemetry, from `0` to `1`. Missing or invalid values default to `1`. |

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

# Environment Variables

Most settings are available under **System Settings** in the admin panel. Use the deployment environment for the AI encryption secret, scheduled maintenance and server options.

## Where to set variables

- **Cloudflare Pages** — Open **Settings → Variables and Secrets** in your project. Choose the production or preview environment, then redeploy.
- **Cloudflare Workers** — When deploying with GitHub Actions, add runtime variables to the [`WORKER_VARS` secret](/en/deployment/worker#worker-vars). Set the maintenance schedule separately, then run the deployment workflow again.
- **Docker** — Add variables to the service's `environment` section in `docker-compose.yml` and recreate the container.
- **Manual deployment** — Set variables in the environment that starts the Node.js process, then restart it.

Keep secrets out of source control. On Pages, use the secret type. In `WORKER_VARS`, set `type` to `"secret"` for sensitive values.

## Runtime settings

| Variable | Applies to | Purpose |
| --- | --- | --- |
| `AI_CONFIG_SECRET` | All deployments | A random secret of at least 32 characters for encrypting provider API keys. See [AI Settings](./ai#ai-secret) before changing it. |
| `MAINTENANCE_CRON` | Workers, Node.js and Docker | Five-field [maintenance schedule](./upload#expiry-cleanup) for expiry cleanup and index maintenance. Node.js and Docker run every 10 minutes by default when unset. Use `off` to disable it. Workers create no trigger when it is unset. |
| `PORT` | Node.js and Docker | Listening port, default `8080`. If you change it in Docker, update the container port mapping too. |
| `sampleRate` | Deployments with telemetry enabled | Fraction of requests sampled for performance tracing, from `0` to `1`. Missing or invalid values default to `1`. |

## Scheduled maintenance

Set `MAINTENANCE_CRON` as a [GitHub Actions secret](/en/deployment/worker#github-secrets) for Workers, or as a runtime variable for Node.js and Docker. The same schedule runs [expired file cleanup](./upload#expiry-cleanup) and maintains the KV file index. We recommend `*/30 * * * *` to run every 30 minutes.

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

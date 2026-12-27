# EdgeOne Pages Deployment

EdgeOne Pages (also called EdgeOne Makers in the console) hosts the frontend and backend. The database stores file records and settings. Original files stay in your [storage channels](../config/upload).

## Prepare the database

Turso is recommended for new sites. Existing Cloudflare D1 users can keep their database. Choose one set of server-side environment variables.

| Database | Variables | Where to find them |
| --- | --- | --- |
| Turso / libSQL | `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Create a database in [Turso](https://turso.tech/), copy its `libsql://` or HTTPS URL and create a read/write token for that database |
| Cloudflare D1 | `CF_ACCOUNT_ID`, `CF_D1_DATABASE_ID`, `CF_API_TOKEN` | Copy the account and database IDs from Cloudflare and create a token with D1 Edit permission for that account |

For an **empty database**, run [database/init.sql](https://github.com/MarSeventh/CloudFlare-ImgBed/blob/main/database/init.sql) in its SQL console. For an existing database, back it up and check [version updates](./update) for required migrations. Switching databases does not copy records, settings or storage credentials.

If both sets of variables are present, set `DB_PROVIDER` to `turso` or `d1`. Remote D1 queries use the REST API and count toward [Cloudflare API rate limits](https://developers.cloudflare.com/fundamentals/api/reference/limits/). For busy sites using D1, consider native bindings on [Cloudflare Workers](./worker).

## Create a project and restrict access

1. Create a **Direct Upload** project in the EdgeOne console, choose your acceleration region and note the project name.
2. Add the database variables to the production environment.
3. Set `BASIC_USER` and `BASIC_PASS` to protect the dashboard. Set `AUTH_CODE` to restrict uploads. For an existing site, check [security settings](../config/security) saved in the database. They take precedence over environment variables.

Keep keys on the server and avoid public frontend variable prefixes. Keep database and storage credentials out of the repository.

## Deploy the project

### GitHub Actions

Fork the [repository](https://github.com/MarSeventh/CloudFlare-ImgBed). Under **Settings → Secrets and variables → Actions**, add the following entries.

- Under **Variables**, set `EDGEONE_PROJECT_NAME` to the name of the project you created.
- Under **Secrets**, set `EDGEONE_API_TOKEN` to an EdgeOne API token with deployment access to that project.

Open **Actions → Deploy to EdgeOne Pages**, select **Run workflow**, check the branch and start the workflow. This publishes to production. Run it again manually after updating the code or changing environment variables.

### Local CLI

Install Node.js 22 and run these commands from the backend repository root. Replace `my-imgbed` with your project name. Use `--site global` for international accounts or `--site china` for mainland China accounts.

```sh
npm ci --workspace=@cloudflare-imgbed/common --workspace=@cloudflare-imgbed/edgeone --omit=dev
npm run build:edgeone
cd data/edgeone
npx --yes edgeone@1.7.15 login --site global
npx --yes edgeone@1.7.15 makers link --mode link_existing --skip-env-sync --name my-imgbed
npx --yes edgeone@1.7.15 makers deploy --env production --name my-imgbed --skip-ai-gateway-sync
```

Deploy from `data/edgeone`. Uploading `frontend-dist` alone publishes only the static site. The CLI writes project variables to a local `.env` and server-side bundles under `.edgeone/`. Keep these files private and out of version control.

## Verify your deployment

Sign in at `/dashboard` and set up at least one [upload channel](../config/upload). Upload a small image and a file larger than 5 MiB. Check both the file list and the original links. If database configuration fails, check the production variables and database schema. Redeploy after changing variables.

- Uploads use Node.js Cloud Functions. The web uploader uses 5 MiB chunks for channels that support multipart uploads. WebDAV storage accepts single uploads up to 5 MiB in the web uploader. For API requests, leave space for form fields within the [6 MB limit](https://pages.edgeone.ai/document/cloud-functions) on both Cloud Function requests and responses.
- Edge Functions serve downloads under `/file/`. EdgeOne may set `Content-Length` to zero on HEAD responses. Read `X-File-Size` or send `Range: bytes=0-0` and check the total size in `Content-Range`.
- Cloudflare image resizing and native R2 bindings are unavailable. You can use R2 through its S3-compatible API.
- Expired files become inaccessible immediately. Automatic cleanup runs daily at 02:00 UTC and processes one batch. You can also run cleanup manually from the dashboard.

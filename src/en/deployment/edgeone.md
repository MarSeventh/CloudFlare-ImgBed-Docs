# EdgeOne Makers Deployment

EdgeOne Makers deployments use Tencent Cloud Functions and **limit each file to 6 MB (6,000,000 bytes)**. Chunked uploads are unavailable.

## 📂 Step 1: Fork the Project

<!-- @include: ./_shared.md#fork -->

## 🔑 Step 2: Prepare EdgeOne Makers Resources and a Database

### 2.1 Get an API Token

1. Sign in to the EdgeOne Makers console ([International](https://console.tencentcloud.com/edgeone/makers?tab=settings) / [China](https://console.cloud.tencent.com/edgeone/makers?tab=settings)) and open "API Token"
2. Click "Create API Token", enter a description and select an expiration date
3. Click "Submit" and **save the token**

### 2.2 Create a Database

Choose either Turso or Cloudflare D1.

#### Turso Database (Recommended) {#turso-database}

1. Sign in to the [Turso dashboard](https://app.turso.tech/) and click "Create Database"
2. Enter a name, select a region and create the database
3. Copy the "Database URL" starting with `libsql://` or `https://` from the database details
4. Click "Create Token", grant read/write access to this database and **save the token**

#### Cloudflare D1 Database

EdgeOne Makers reads and writes D1 data through the REST API, which is subject to [Cloudflare API rate limits](https://developers.cloudflare.com/fundamentals/api/reference/limits/).

1. Sign in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and **save the account ID**
2. Open "Storage & Databases" → "D1 SQL Database", create a database and **save the database ID**
3. Open [API Tokens](https://dash.cloudflare.com/?to=/:account/settings/profile/api-tokens) and create a custom token. Under "Account policy", select the account that owns the D1 database, add "D1 Edit" and **save the token**

## ⚙️ Step 3: Configure GitHub Secrets {#github-secrets}

<!-- @include: ./_shared.md#github-secrets -->

| Secret Name | Description | Required |
|---|---|---|
| `EDGEONE_API_TOKEN` | EdgeOne API token from Step 2.1 | ✅ Required |
| `TURSO_DATABASE_URL` | Turso database URL | Turso |
| `TURSO_AUTH_TOKEN` | Turso read/write token | Turso |
| `CF_ACCOUNT_ID` | Cloudflare account ID | D1 |
| `CF_D1_DATABASE_ID` | D1 database ID | D1 |
| `CF_API_TOKEN` | Cloudflare API token with D1 Edit permission | D1 |
| `DB_PROVIDER` | Set to `turso` or `d1`. The workflow detects a single database automatically | If both are configured |
| `EDGEONE_PROJECT_NAME` | Project name (default `cloudflare-imgbed`). The workflow creates the project or updates the existing project with that name | Optional |
| `EDGEONE_AREA` | Acceleration area for new projects only. Choose `global` (default), `overseas` (outside mainland China) or `chinese-mainland` (mainland China) | Optional |
| `MAINTENANCE_CRON` | [Expired file cleanup](/en/config/upload#expiry-cleanup) runs daily at 02:00 UTC by default. Enter a five-field Cron expression in UTC with at least 24 hours between runs, or `off` to disable cleanup | Optional |
| `EDGEONE_VARS` | [Site environment variables](#edgeone-vars), such as the AI encryption key | Optional |

### EDGEONE_VARS Format {#edgeone-vars}

You can manage most settings in the dashboard. To configure [**site environment variables**](/en/config/environment), save them as a single JSON object in the `EDGEONE_VARS` GitHub secret. During deployment, the workflow automatically syncs these settings and your database credentials to the production environment variables in Makers.

For example, to configure the encryption key for [AI Settings](/en/config/ai#ai-secret), replace the sample value with a random string of at least 32 characters.

```json
{
  "AI_CONFIG_SECRET": "replace-with-a-random-key-of-at-least-32-characters"
}
```

## 🚀 Step 4: Run the Deployment

1. Open the "Actions" tab in your fork
2. Select "Deploy to EdgeOne Makers" on the left
3. Click "Run workflow" and select the deployment branch (default `main`)
4. Optionally enter a project name for this run. Leave it blank to use the `EDGEONE_PROJECT_NAME` secret or the default name
5. Click "Run workflow" to start deployment

If the database check fails, verify your [GitHub Secrets](#github-secrets) and database permissions.

After deployment, open your site using the URL shown in the EdgeOne Makers console or your custom domain.

Rerun the deployment workflow after changing GitHub Secrets or the cloud function region.

## 🚀 Next Steps

<!-- @include: ./_shared.md#cloud-upload -->

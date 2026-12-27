# EdgeOne Makers Deployment

EdgeOne Makers is a serverless platform from Tencent Cloud. Deploy ImgBed through GitHub Actions and use Turso or Cloudflare D1 for file records and site settings. Original files stay in your [storage channels](/en/config/upload).

::: tip Choosing a database
- **Turso** is recommended for new sites. All you need after creating a database is its URL and token.
- **Cloudflare D1** lets you keep an existing ImgBed database. Makers uses the REST API, which counts toward [Cloudflare API rate limits](https://developers.cloudflare.com/fundamentals/api/reference/limits/). For busy sites, consider native D1 bindings on [Cloudflare Workers](./worker).
:::

## 📂 Step 1: Fork the Project

1. Visit [CloudFlare ImgBed](https://github.com/MarSeventh/CloudFlare-ImgBed)
2. Click **Fork** in the upper right corner
3. Select your GitHub account and click **Create fork**

## 🔑 Step 2: Prepare EdgeOne Makers Resources and a Database

### 2.1 Create a Project and Get an API Token

1. Sign in to [EdgeOne Makers](https://pages.edgeone.ai/) and open the console
2. Create a **Direct Upload** project, enter a project name and select an acceleration region
3. **Save the project name** for deployment
4. Follow the [API Token guide](https://pages.edgeone.ai/document/api-token) to create a token with permission to deploy the project. **Save the token**

### 2.2 Create a Database

Choose Turso or D1. Deployment creates the tables automatically. Skip database creation if you already have an ImgBed database.

#### Turso Database

1. Sign in to the [Turso dashboard](https://app.turso.tech/) and click **Create Database**
2. Enter a name, select a region and create the database
3. Copy the **Database URL** starting with `libsql://` or `https://` from the database details
4. Click **Create Token**, grant read/write access to this database and **save the token**

#### Cloudflare D1 Database

1. Sign in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and **save the account ID**
2. Open **Storage & Databases → D1 SQL Database**, create or select your ImgBed database and **save the database ID**
3. Under **My Profile → API Tokens**, create a custom token with **D1 Edit** permission for the target account and **save the token**

## ⚙️ Step 3: Configure GitHub Secrets {#github-secrets}

In your fork, go to **Settings → Secrets and variables → Actions → Secrets**. Click **New repository secret** for each entry. Add the project name, deployment token and credentials for one database. You can leave the environment variables in the EdgeOne Makers console empty.

| Secret Name | Description | Required |
|---|---|---|
| `EDGEONE_PROJECT_NAME` | Project name from Step 2.1 | ✅ Required |
| `EDGEONE_API_TOKEN` | EdgeOne API token from Step 2.1 | ✅ Required |
| `TURSO_DATABASE_URL` | Turso database URL | Turso |
| `TURSO_AUTH_TOKEN` | Turso read/write token | Turso |
| `CF_ACCOUNT_ID` | Cloudflare account ID | D1 |
| `CF_D1_DATABASE_ID` | D1 database ID | D1 |
| `CF_API_TOKEN` | Cloudflare API token with D1 Edit permission | D1 |
| `DB_PROVIDER` | Set to `turso` or `d1` if both databases are configured | Optional |
| `EDGEONE_VARS` | [Site environment variables](#edgeone-vars), such as the dashboard password or AI encryption key | Optional |

### EDGEONE_VARS Format {#edgeone-vars}

You can manage most settings in the dashboard. To configure [environment variables](/en/config/environment) before deployment, add a GitHub Secret named `EDGEONE_VARS` and enter the site variables as a single JSON object.

For example, set the dashboard username and password before your first deployment. Replace the sample values with your own username and a strong password.

```json
{
  "BASIC_USER": "admin",
  "BASIC_PASS": "replace-with-a-strong-random-password"
}
```

Add `AUTH_CODE` to the same object to restrict uploads. For [AI Settings](/en/config/ai#ai-secret), add `AI_CONFIG_SECRET`. [Authentication settings](/en/config/security#auth) saved in the dashboard take precedence over the corresponding environment variables.

::: warning Protect your dashboard
Anyone can access the dashboard if no administrator username or password is configured. Set a password through `EDGEONE_VARS` before your first deployment.
:::

## 🚀 Step 4: Run the Deployment

1. Open the **Actions** tab in your fork
2. Select **Deploy to EdgeOne Makers** on the left
3. Click **Run workflow** and select the deployment branch (default `main`)
4. Click **Run workflow** to start deployment

Before publishing, the workflow checks the database and adds missing tables, supported columns, indexes and triggers. If the check fails, deployment stops. Check your [GitHub Secrets](#github-secrets) and database permissions before retrying. Run the workflow again after updating the code or changing secrets.

After deployment, open the URL in the Makers console or use your custom domain.

### Deploy from the Local CLI (Optional)

For local deployment, create the project and database in Step 2. Set the database variables from [Step 3](#github-secrets) in your terminal and optionally set `EDGEONE_VARS`. Browser login replaces the deployment token. Install Node.js 22 and run the following commands from the backend repository root. Replace `my-imgbed` with the project name. Use `china` instead of `global` for mainland China accounts.

```sh
npm ci --workspace=@cloudflare-imgbed/common --workspace=@cloudflare-imgbed/edgeone --omit=dev
npx --yes edgeone@1.7.15 login --site global
npm run deploy:edgeone -- my-imgbed
```

The local command and GitHub Actions use the same database checks and deployment steps.

## 🚀 Next Steps

Sign in at `/dashboard`, add a storage channel under [Upload Settings](/en/config/upload) and upload a file to verify the configuration.

- **Uploads**. Cloud Functions limit requests and responses to [6 MB](https://pages.edgeone.ai/document/cloud-functions). The web uploader uses 5 MiB chunks on supported channels and limits WebDAV storage uploads to 5 MiB per file.
- **Downloads**. Edge Functions serve `/file/`. If HEAD returns a zero `Content-Length`, read `X-File-Size` or check `Content-Range` on a Range request.
- **Cloudflare features**. Connect R2 through the [S3 channel](/en/config/upload#s3). Makers does not support native R2 bindings or Cloudflare image resizing.
- **File expiry**. Expired files become inaccessible immediately. Cleanup runs daily at 02:00 UTC in batches. You can also start cleanup from the dashboard.

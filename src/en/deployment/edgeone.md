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
4. Follow the [API Token guide](https://pages.edgeone.ai/document/api-token) to create a token that can read project environment variables and deploy the project. **Save the token**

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

### 2.3 Configure Project Environment Variables {#environment}

Open **Settings → Environment Variables** in the EdgeOne Makers project, select **Production** and add the variables for your chosen database.

| Variable | Description | Required |
|---|---|---|
| `TURSO_DATABASE_URL` | Turso database URL | Turso |
| `TURSO_AUTH_TOKEN` | Turso read/write token | Turso |
| `CF_ACCOUNT_ID` | Cloudflare account ID | D1 |
| `CF_D1_DATABASE_ID` | D1 database ID | D1 |
| `CF_API_TOKEN` | Cloudflare API token | D1 |
| `DB_PROVIDER` | Set to `turso` or `d1` if both databases are configured | Optional |
| `BASIC_USER`, `BASIC_PASS` | Dashboard username and password, recommended on first deployment | Optional |
| `AUTH_CODE` | Upload authorization code | Optional |
| `AI_CONFIG_SECRET` | Encryption key for [AI Settings](/en/config/ai#ai-secret) | Optional |

You can manage most settings in the dashboard. For existing sites, check [authentication settings](/en/config/security#auth) saved in the database. They take precedence over the corresponding environment variables.

## ⚙️ Step 3: Configure GitHub Actions {#github-secrets}

In your fork, go to **Settings → Secrets and variables → Actions** and add both entries.

| Name | Location | Description |
|---|---|---|
| `EDGEONE_API_TOKEN` | **Secrets** | EdgeOne API token from Step 2.1 |
| `EDGEONE_PROJECT_NAME` | **Variables** | Project name from Step 2.1 |

::: warning Protect your keys
Store database credentials only in the Makers production environment. The deployment workflow reads those variables, so run it only on trusted branches.
:::

## 🚀 Step 4: Run the Deployment

1. Open the **Actions** tab in your fork
2. Select **Deploy to EdgeOne Makers** on the left
3. Click **Run workflow** and select the deployment branch (default `main`)
4. Click **Run workflow** to start deployment

Before publishing, the workflow checks the database and adds missing tables, supported columns, indexes and triggers. If the check fails, deployment stops. Verify the project name, [environment variables](#environment) and database permissions before retrying. Run the workflow again after updating the code or changing environment variables.

After deployment, open the URL in the Makers console or use your custom domain.

### Deploy from the Local CLI (Optional)

To deploy locally, follow Step 2 to configure your project and database. Install Node.js 22 and run the following commands from the backend repository root. Replace `my-imgbed` with the project name. Use `china` instead of `global` for mainland China accounts.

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

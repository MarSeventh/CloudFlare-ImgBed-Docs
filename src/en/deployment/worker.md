# Cloudflare Workers Deployment

Cloudflare Workers deployment is an alternative serverless deployment method alongside Pages. Compared to Pages, Workers offers more flexible routing control and higher customizability, suitable for users who need fine-grained control over the deployment process.

::: tip Pages vs Workers
- **Pages deployment**: Simpler, suitable for most users, can be completed through the Cloudflare Dashboard UI, supports automatic updates
- **Workers deployment**: Supports automatic and manual deployments through GitHub Actions for users familiar with CI/CD workflows

Both methods provide identical functionality. Choose whichever suits you best.
:::

## 📂 Step 1: Fork the Project

<!-- @include: ./_shared.md#fork -->

## 🔑 Step 2: Prepare Cloudflare Resources

### 2.1 Get API Token and Account ID

1. Login to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Click your avatar → "My Profile" → "API Tokens"
3. Click "Create Token"
4. Select the "Edit Cloudflare Workers" template
5. If you use D1, make sure the token has **D1 Edit** permission for the target account. Create the token and **save it**
6. Return to the Dashboard home page, find and **save the Account ID** in the right sidebar

### 2.2 Choose a Database (Optional)

The workflow sets up D1 automatically by default. You only need to set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in [GitHub Secrets](#github-secrets).

| Feature | KV Database | D1 Database |
|---------|-------------|-------------|
| Read/Write Performance | High | Lower |
| Free Quota | Less | More |

#### D1 Database

GitHub Actions looks for a database named `<worker-name>-db` (by default, `cloudflare-imgbed-db`) and creates it if needed. The first deployment creates the tables. Subsequent deployments add missing columns, indexes and triggers.

To select a database or keep the same one when renaming your Worker, copy its ID from **Storage & Databases → D1 SQL Database** in the Cloudflare dashboard and set `D1_DATABASE_ID`.

#### KV Database

1. In Dashboard, select "Storage & Databases" → "Workers KV"
2. Click "Create instance", name it `img_url`
3. After creation, **save the Namespace ID**

### 2.3 Create R2 Bucket (Optional)

If you need to use the R2 storage channel:

1. In Dashboard, select "Storage & Databases" → "R2 Object Storage"
2. Click "Create bucket", **save the bucket name**

## ⚙️ Step 3: Configure GitHub Secrets {#github-secrets}

<!-- @include: ./_shared.md#github-secrets -->

| Secret Name | Description | Required |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token | ✅ Required |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID | ✅ Required |
| `D1_DATABASE_ID` | ID of a specific D1 database to use | Optional |
| `KV_NAMESPACE_ID` | KV namespace ID. When set, the workflow uses KV and skips D1 initialization | Optional |
| `R2_BUCKET_NAME` | R2 Bucket name | Optional |
| `WORKER_NAME` | Worker name (default `cloudflare-imgbed`) | Optional |
| `WORKER_VARS` | [Worker environment variables](#worker-vars), such as the AI encryption key | Optional |
| `WRANGLER_CONFIG` | [Additional Wrangler settings](#wrangler-config), such as logging | Optional |
| `MAINTENANCE_CRON` | [Expired file cleanup](/en/config/upload#expiry-cleanup) and KV index updates run every 30 minutes by default. If unset, the workflow honors `EXPIRY_CLEANUP_CRON` when available. A successful update replaces this Worker’s Cron Triggers. Set to `off` to remove them all. | Optional |

### WORKER_VARS Format {#worker-vars}

You can manage most settings in the admin panel. If you need to set [environment variables](/en/config/environment), add a GitHub Secret named `WORKER_VARS` and enter all the variables as a single JSON object.

This example sets the performance tracing sample rate to 50% and provides the encryption key for [AI Settings](/en/config/ai#ai-secret).

```json
{
  "sampleRate": 0.5,
  "AI_CONFIG_SECRET": {
    "value": "replace-with-a-random-key-of-at-least-32-characters",
    "type": "secret"
  }
}
```

- For **ordinary variables** such as `sampleRate`, enter the value directly.
- For **keys and tokens**, enter the key or token in `value` and set `type` to `"secret"`.

::: warning Protect your keys
If you omit `type`, the Cloudflare dashboard will display the key in plain text after deployment.
:::

### Additional Wrangler Settings {#wrangler-config}

To customize [Wrangler settings](https://developers.cloudflare.com/workers/wrangler/configuration/), add a GitHub Secret named `WRANGLER_CONFIG` and set its value to a JSON object. The configuration cannot contain arrays or `null`, or override settings managed by the deployment script. The following example enables Workers Logs on every deployment.

```json
{
  "observability": {
    "enabled": true
  }
}
```

To disable access through `workers.dev`, first set up a custom domain or route, then add `"workers_dev": false` at the top level of the JSON object.

## 🚀 Step 4: Run Deployment

1. Go to the **Actions** page of your forked repository
2. Select **Deploy to Cloudflare Workers** on the left
3. Click **Run workflow**
4. Select the branch to deploy (default `main`)
5. Optionally modify the Worker name (priority: manual input > `WORKER_NAME` Secret > `cloudflare-imgbed`)
6. Click **Run workflow** to start deployment

A warning in **Configure maintenance schedule** means the Worker was deployed, but the schedule may not have taken effect. Check the Cron expression, API token permissions and Cron Trigger quota, then rerun the workflow. If you change GitHub Secrets after deployment, run the corresponding deployment workflow manually.

After deployment, access your site through your custom domain or `https://<worker-name>.<account-subdomain>.workers.dev` if enabled.

## 🚀 Next Steps

<!-- @include: ./_shared.md#cloud-upload -->

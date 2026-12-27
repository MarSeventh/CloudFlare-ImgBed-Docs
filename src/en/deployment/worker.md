# Cloudflare Workers Deployment

Cloudflare Workers deployment is an alternative serverless deployment method alongside Pages. Compared to Pages, Workers offers more flexible routing control and higher customizability, suitable for users who need fine-grained control over the deployment process.

::: tip Pages vs Workers
- **Pages deployment**: Simpler, suitable for most users, can be completed through the Cloudflare Dashboard UI, supports automatic updates
- **Workers deployment**: Deployed via GitHub Actions, suitable for users familiar with CI/CD workflows, supports auto-deploy on push to main branch, can also be triggered manually

Both methods provide identical functionality. Choose whichever suits you best.
:::

## 📂 Step 1: Fork the Project

1. Visit [CloudFlare ImgBed Project](https://github.com/MarSeventh/CloudFlare-ImgBed)
2. Click the "Fork" button in the top right corner
3. Select your GitHub account
4. Confirm the Fork is complete

## 🔑 Step 2: Prepare Cloudflare Resources

### 2.1 Get API Token and Account ID

1. Login to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Click your avatar → "My Profile" → "API Tokens"
3. Click "Create Token"
4. Select the "Edit Cloudflare Workers" template
5. Confirm permissions and create, **save the generated Token**
6. Return to the Dashboard home page, find and **save the Account ID** in the right sidebar

### 2.2 Create Database

The database stores file metadata. Choose between KV or D1 (pick one).

| Feature | KV Database | D1 Database |
|---------|-------------|-------------|
| Read/Write Performance | High | Lower |
| Free Quota | Less | More |

#### KV Database

1. In Dashboard, select "Storage & Databases" → "Workers KV"
2. Click "Create instance", name it `img_url`
3. After creation, **save the Namespace ID**

#### D1 Database

1. In Dashboard, select "Storage & Databases" → "D1 SQL Database"
2. Click "Create database", name it `img_d1`
3. After creation, **save the Database ID**
4. In the "Console" tab, execute the initialization SQL (see [init.sql](https://github.com/MarSeventh/CloudFlare-ImgBed/blob/main/database/init.sql))

### 2.3 Create R2 Bucket (Optional)

If you need to use the R2 storage channel:

1. In Dashboard, select "Storage & Databases" → "R2 Object Storage"
2. Click "Create bucket", **save the bucket name**

## ⚙️ Step 3: Configure GitHub Secrets {#github-secrets}

In your forked repository, go to **Settings → Secrets and variables → Actions → Secrets** and add the following:

| Secret Name | Description | Required |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token | ✅ Required |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID | ✅ Required |
| `D1_DATABASE_ID` | D1 Database ID | Pick one |
| `KV_NAMESPACE_ID` | KV Namespace ID | Pick one |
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

After deployment, access your site through your custom domain or `https://<worker-name>.<account-subdomain>.workers.dev` if enabled.

A warning in **Configure maintenance schedule** means the Worker was deployed, but the schedule may not have taken effect. Check the Cron expression, API token permissions and Cron Trigger quota, then rerun the workflow.

## 🚀 Next Steps

After deployment, go to [Upload Settings](/en/config/upload) to add a storage channel, then upload a file to check that it works.

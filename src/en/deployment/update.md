# Version Updates

Before updating, review the [announcements](https://github.com/MarSeventh/CloudFlare-ImgBed/discussions/categories/announcements) and the [breaking updates log](https://github.com/MarSeventh/CloudFlare-ImgBed/blob/main/.github/breaking-updates/breaking-updates.json). Complete any required preparations first.

## Updating via GitHub {#github}

Sync your fork to update Cloudflare Pages, Cloudflare Workers or EdgeOne Makers.

<!-- @include: ./_shared.md#actions-update -->

### Automatic Updates {#auto-update}

1. In your fork, go to **Settings → General → Features** and enable **Issues** to receive compatibility notices.
2. Open **Actions**, select **Upstream Sync** and click **Enable workflow**.

**Upstream Sync** checks the upstream repository daily and syncs new commits to `main`. If an update requires confirmation, the workflow pauses and opens an issue. Follow the instructions in the issue, then run **Upstream Sync** manually with the confirmation box checked.

### Manual Updates

Select the `main` branch in your fork and click **Sync fork → Update branch**.

![Sync Updates](/images/deployment/sync-fork.png)

### Cloudflare Pages Deployment

Pages automatically redeploys projects connected to your GitHub repository. Check the deployment history in the Cloudflare dashboard.

### Cloudflare Workers Deployment

Once you’ve set up [Workers deployment credentials](./worker#github-secrets), check the latest run under **Actions → Deploy to Cloudflare Workers**.

### EdgeOne Makers Deployment

Once you’ve set up [Makers deployment credentials](./edgeone#github-secrets), check the latest run under **Actions → Deploy to EdgeOne Makers**.

Deployment checks and updates the database schema automatically. Back up your database before upgrading. Switching databases does not transfer existing data.

For CLI deployments, pull the latest code and redeploy using the same project name.

## Docker Deployment

### Docker Compose Update

```bash
# Pull latest image
docker compose pull

# Restart service
docker compose up -d
```

### Docker Command Update

```bash
# Pull latest image
docker pull marseventh/cloudflare-imgbed:latest

# Run container
docker run -d \\
  --name cloudflare-imgbed \\
  -p 7658:8080 \\
  -v $(pwd)/data:/app/data \\
  -v $(pwd)/wrangler.toml:/app/wrangler.toml \\
  marseventh/cloudflare-imgbed:latest
```

## Manual Deployment

Pull latest code, rebuild and deploy:

```bash
git pull
npm install
npm run start:docker
```

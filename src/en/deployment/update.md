# Version Updates

Before updating, review the [announcements](https://github.com/MarSeventh/CloudFlare-ImgBed/discussions/categories/announcements) and the [breaking updates log](https://github.com/MarSeventh/CloudFlare-ImgBed/blob/main/.github/breaking-updates/breaking-updates.json). Complete any required preparations first.

## Updating via GitHub {#github}

If you deploy ImgBed on Cloudflare Pages, Cloudflare Workers or EdgeOne Makers, you can update it automatically or manually. Both methods sync new commits from the upstream repository to your fork’s `main` branch and trigger a new deployment.

### Automatic Updates {#auto-update}

1. In your fork, go to **Settings → General → Features** and enable **Issues** to receive compatibility notices.
2. Open **Actions**, select **Upstream Sync** and click **Enable workflow**.

**Upstream Sync** checks the upstream repository daily and syncs new commits to `main`. If an update requires confirmation, the workflow pauses and opens an issue. Follow the instructions in the issue, then run **Upstream Sync** manually with the confirmation box checked.

### Manual Updates

Select the `main` branch in your fork and click **Sync fork → Update branch**.

![Sync Updates](/images/deployment/sync-fork.png)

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

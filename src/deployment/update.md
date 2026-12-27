# 版本更新

更新前，请先查看[公告](https://github.com/MarSeventh/CloudFlare-ImgBed/discussions/categories/announcements)和[兼容性更新日志](https://github.com/MarSeventh/CloudFlare-ImgBed/blob/main/.github/breaking-updates/breaking-updates.json)，按要求完成准备工作。

## 通过 GitHub 更新 {#github}

Cloudflare Pages、Cloudflare Workers 和 EdgeOne Makers 都可以通过同步 Fork 更新。

<!-- @include: ./_shared.md#actions-update -->

### 自动更新 {#auto-update}

1. 在 Fork 仓库的 **Settings → General → Features** 中勾选 **Issues**，以便接收兼容性更新通知。
2. 进入 **Actions**，选择 **Upstream Sync**，点击 **Enable workflow**。

**Upstream Sync** 每天检查一次上游仓库，有新提交时自动同步到 `main`。如遇需要确认的兼容性更新，工作流会暂停同步并创建 Issue。请按通知完成准备工作，再手动运行 **Upstream Sync**，勾选确认选项后继续更新。

### 手动更新

在 Fork 仓库中切换到 `main` 分支，点击 **Sync fork → Update branch**。

![同步更新](/images/deployment/sync-fork.png)

### Cloudflare Pages 部署

已关联 GitHub 仓库的 Pages 项目会自动重新部署。可在 Cloudflare 控制台的项目部署记录中查看进度。

### Cloudflare Workers 部署

配置 [Workers 部署凭据](./worker#github-secrets)后，可在 **Actions → Deploy to Cloudflare Workers** 查看部署结果。

### EdgeOne Makers 部署

配置 [Makers 部署凭据](./edgeone#github-secrets)后，可在 **Actions → Deploy to EdgeOne Makers** 查看部署结果。

部署时会自动检查并更新数据库结构。升级前请备份数据库，切换数据库不会自动迁移原有数据。

使用命令行部署时，请拉取最新代码，沿用原项目名重新部署。

## Docker 部署

### Docker Compose 更新

```bash
# 拉取最新镜像
docker compose pull

# 重启服务
docker compose up -d
```

### Docker 命令更新

```bash
# 拉取最新镜像
docker pull marseventh/cloudflare-imgbed:latest

# 运行容器
docker run -d \
  --name cloudflare-imgbed \
  -p 7658:8080 \
  -v $(pwd)/data:/app/data \
  -v $(pwd)/wrangler.toml:/app/wrangler.toml \
  marseventh/cloudflare-imgbed:latest
```

## 手动部署

拉取最新代码，重新构建并部署：

```bash
git pull
npm install
npm run start:docker
```

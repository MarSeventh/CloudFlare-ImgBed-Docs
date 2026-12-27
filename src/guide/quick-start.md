# 快速开始

本指南将帮助您在 15 分钟内快速部署并使用 CloudFlare ImgBed。如果您更喜欢视频教程，也可以参考如下视频教程搭建，但是不能保证视频教程始终是最新的，遇到问题还请以本文档为准。

<div class="guide-video">
    <iframe
        title="CloudFlare ImgBed 部署教程"
        src="//player.bilibili.com/player.html?bvid=BV1EeNu6zEAe&page=1"
        allowfullscreen
    ></iframe>
</div>

## 📱 快速体验

### 体验站点

我们提供了一个体验站点：[cfbed.1314883.xyz](https://cfbed.1314883.xyz/)

**访问码**：`cfbed`

::: tip 提示
体验站点可能会有访问限制，请勿用于生产环境，建议您自行部署以获得更好的体验。
:::

## 🎯 部署概览

CloudFlare ImgBed 支持多种部署方式：

| 部署方式 | 难度 | 费用 | 推荐指数 |
|---------|------|------|---------|
| Cloudflare Pages | ⭐ | 一定额度内免费 | ⭐⭐⭐⭐⭐ |
| Cloudflare Workers | ⭐⭐ | 一定额度内免费 | ⭐⭐⭐⭐ |
| EdgeOne Makers | ⭐⭐ | 一定额度内免费 | ⭐⭐⭐⭐ |
| Docker | ⭐⭐ | 服务器费用 | ⭐⭐⭐⭐⭐ |
| 手动部署 | ⭐⭐⭐ | 服务器费用 | ⭐⭐⭐ |

## 🚀 部署指南

### Cloudflare Pages 部署

基于 Cloudflare Pages 的部署方式，无需服务器，通过 Dashboard 可视化操作，支持自动更新，适合大多数用户，参见 [Cloudflare Pages 部署指南](/deployment/pages)。

### Cloudflare Workers 部署

通过 GitHub Actions 部署到 Cloudflare Workers，支持[自动更新](/deployment/update#auto-update)。[查看部署指南](/deployment/worker)

### EdgeOne Makers 部署

EdgeOne Makers 可连接 Turso 或已有的 Cloudflare D1 数据库，支持命令行部署。通过 GitHub Actions 部署时支持[自动更新](/deployment/update#auto-update)。[查看部署指南](/deployment/edgeone)

### Docker 部署

基于 Docker 的部署方式，适合有服务器资源的用户，参见 [Docker 部署指南](/deployment/docker)。

### 手动部署

手动搭建项目环境并部署，适合有开发经验的用户，参见 [手动部署指南](/deployment/manual)。

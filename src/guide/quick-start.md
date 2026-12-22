# 快速开始

本指南将帮助您在 15 分钟内快速部署并使用 CloudFlare ImgBed。如果您更喜欢视频教程，也可以参考如下视频教程搭建，但是不能保证视频教程始终是最新的，遇到问题还请以本文档为准。

<div style="position: relative; padding: 30% 45%;">
    <iframe 
        src="//player.bilibili.com/player.html?bvid=BV1EeNu6zEAe&page=1" 
        scrolling="no" 
        border="0" 
        frameborder="no" 
        framespacing="0" 
        allowfullscreen="true" 
        style="position: absolute; width: 100%; height: 100%; left: 0; top: 0;"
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
| Docker | ⭐⭐ | 服务器费用 | ⭐⭐⭐⭐⭐ |
| 手动部署 | ⭐⭐⭐ | 服务器费用 | ⭐⭐⭐ |

## 🚀 部署指南

### 前期准备

无论您选择哪种部署方式，都需要按照所需存储渠道进行一些必要配置，参见 [前期准备](/deployment/prerequisites)。

### Cloudflare Pages 部署

基于 Cloudflare Pages 的部署方式，无需服务器，通过 Dashboard 可视化操作，支持自动更新，适合大多数用户，参见 [Cloudflare Pages 部署指南](/deployment/pages)。

### Cloudflare Workers 部署

基于 Cloudflare Workers 的部署方式，通过 GitHub Actions 一键部署，需要手动触发更新，参见 [Cloudflare Workers 部署指南](/deployment/worker)。

### Docker 部署

基于 Docker 的部署方式，适合有服务器资源的用户，参见 [Docker 部署指南](/deployment/docker)。

### 手动部署

手动搭建项目环境并部署，适合有开发经验的用户，参见 [手动部署指南](/deployment/manual)。


## 🎉 下一步

恭喜！您已经成功部署了 CloudFlare ImgBed。现在可以：

- [上传设置](/config/upload) - 添加存储渠道，设置上传格式和文件有效期
- [网页设置](/config/page) - 自定义站点外观和上传页默认选项
- [查看 API 文档](/api/upload) - 集成到您的应用
- [了解功能特性](/guide/features) - 发掘更多可能性


# Quick Start

This guide will help you quickly deploy and use CloudFlare ImgBed in 15 minutes. If you prefer video tutorials, you can also refer to the following video guide for setup, but we cannot guarantee that the video is always up to date. Please refer to this document if you encounter any issues.

<div class="guide-video">
    <iframe
        title="CloudFlare ImgBed deployment tutorial"
        src="//player.bilibili.com/player.html?bvid=BV1EeNu6zEAe&page=1"
        allowfullscreen
    ></iframe>
</div>

## 📱 Quick Experience

### Demo Site

We provide a demo site: [cfbed.1314883.xyz](https://cfbed.1314883.xyz/)

**Access Code**: `cfbed`

::: tip Note
The demo site may have access restrictions. Please do not use it for production environments. We recommend deploying your own instance for a better experience.
:::

## 🎯 Deployment Overview

CloudFlare ImgBed supports multiple deployment methods:

| Deployment Method | Difficulty | Cost | Recommendation |
|------------------|----------|------|---------------|
| Cloudflare Pages | ⭐ | Free within certain limits | ⭐⭐⭐⭐⭐ |
| Cloudflare Workers | ⭐⭐ | Free within certain limits | ⭐⭐⭐⭐ |
| EdgeOne Makers | ⭐⭐ | Free within certain limits | ⭐⭐⭐⭐ |
| Docker | ⭐⭐ | Server costs | ⭐⭐⭐⭐⭐ |
| Manual Deployment | ⭐⭐⭐ | Server costs | ⭐⭐⭐ |

## 🚀 Deployment Guide

### Cloudflare Pages Deployment

Cloudflare Pages-based deployment requires no server, with visual Dashboard setup and automatic updates, suitable for most users. See [Cloudflare Pages Deployment Guide](/en/deployment/pages).

### Cloudflare Workers Deployment

Deploy to Cloudflare Workers through GitHub Actions with optional [automatic updates](/en/deployment/update#auto-update). [Deployment guide](/en/deployment/worker)

### EdgeOne Makers Deployment

Deploy to EdgeOne Makers with Turso or Cloudflare D1. Use GitHub Actions for [automatic updates](/en/deployment/update#auto-update) or deploy from the CLI. [Deployment guide](/en/deployment/edgeone)

### Docker Deployment

Docker-based deployment method is suitable for users with server resources. See [Docker Deployment Guide](/en/deployment/docker).

### Manual Deployment

Manually build the project environment and deploy, suitable for users with development experience. See [Manual Deployment Guide](/en/deployment/manual).

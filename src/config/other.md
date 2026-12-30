---
outline: [2, 3]
---

# 其他设置

在管理后台进入 "系统设置" → "其他设置"，管理远端遥测、Cloudflare 缓存清理、随机图像 API、访客图库和 WebDAV 服务。

## 远端遥测 {#telemetry}

远端遥测帮助开发者排查错误，报告中可能包含站点域名、访问链接、上传者的 IP 和位置等信息。如果不希望分享这些信息，可以关闭此项。

关闭[记录上传 IP](./security#upload-ip) 后，图床会停止上报上传请求的遥测数据。

## Cloudflare API Token {#cloudflare}

使用 Pages 自定义域名缓存文件时，请填写以下信息，以便图床在删除文件、调整黑白名单或提前到期时清除 CDN 缓存。Workers 默认启用的 Workers Cache 无需这些凭据就能清除文件缓存。

- **区域 ID**（`CF_ZONE_ID`）：图床域名在 Cloudflare 中的 Zone ID。
- **账户邮箱**（`CF_EMAIL`）：Cloudflare 账户的邮箱地址。
- **API Key**（`CF_API_KEY`）：Cloudflare 账户的 Global API Key。

![查看域名的 Zone ID](/images/deployment/cf-zone-id.png)
![查看账户的 Global API Key](/images/deployment/cf-api-key.png)

## 随机图像 API {#random}

启用[随机图像 API](/api/random) 后，可指定允许读取的目录，默认为根目录。填写绝对路径，多个目录用英文逗号分隔。例如，`/img/cover` 表示允许读取该目录及其所有子目录中的文件。

## 访客图库

启用后，访客无需登录即可浏览指定目录中的图片。在 "开放目录" 中填写目录路径，开头的 `/` 可以省略，多个目录用英文逗号分隔。例如，填写 `img/gallery,img/wallpapers` 后，访客可以通过 `/browse/img/gallery` 打开第一个图库。

## WebDAV

启用 [WebDAV 服务](/api/webdav) 后，可以通过 WebDAV 客户端管理图床中的文件。

- **用户名** 和 **密码**：在 WebDAV 客户端中连接图床时使用。
- **上传渠道**：选择新文件的存储渠道，支持 Telegram、Cloudflare R2、S3、Discord、HuggingFace 和 WebDAV。
- **指定渠道名**：同一类型下有多个渠道时，可指定使用其中一个。

如果需要把文件存到外部 WebDAV 服务器，请在上传设置中添加 [WebDAV 渠道](./upload#webdav-channel)。

---
outline: [2, 3]
---

# 上传设置

在管理后台进入 **系统设置 → 上传设置**，添加存储渠道、限制上传格式或设置文件有效期。

## 上传渠道管理

### 配置 Telegram 渠道 {#telegram}

先通过 Telegram 的 [@BotFather](https://t.me/BotFather) 创建 Bot，再准备一个用于存储文件的频道。

#### 获取 Bot Token

1. 在 Telegram 中搜索 **@BotFather**。
2. 发送 `/newbot`，按提示输入 Bot 名称和用户名。
3. 保存 BotFather 返回的 Bot Token，格式类似 `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`。

![创建 Telegram Bot](/images/deployment/telegram-bot-creation.png)

#### 获取 Chat ID

1. 创建一个 Telegram 频道，将 Bot 添加为频道管理员并授予发布消息权限。
2. 在频道中发送一条测试消息，并将消息转发给 [@VersaToolsBot](https://t.me/VersaToolsBot)。
3. 保存返回的频道 ID，例如 `-1001234567890`。

<div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
    <img src="/images/deployment/telegram-channel-management.png" alt="Telegram 频道管理" width="25%">
    <img src="/images/deployment/telegram-channel-management-1.png" alt="Telegram 频道管理" width="25%">
    <img src="/images/deployment/telegram-channel-management-2.png" alt="Telegram 频道管理" width="48%">
</div>

![获取频道 ID](/images/deployment/telegram-channel-id.png)

::: warning 注意
- 频道 ID 前的 `-` 号必须保留。
- Bot 必须具有频道管理员权限。
:::

1. 在 **Telegram** 渠道下点击 **添加渠道**。
2. 填写渠道名称、从 @BotFather 获取的 **Bot Token** 和频道的 **Chat ID**。如果 ID 以负号开头，请保留负号。
3. 如果服务器需要通过代理访问 Telegram API，填写 **代理 URL**。
4. 启用渠道并点击 **保存**。

::: tip 关于代理配置
如果您的服务器无法直接访问 Telegram API，可以配置代理 URL。您可以使用 Cloudflare Worker 搭建简单的代理服务：
```javascript
// worker.js
export default {
    async fetch(request) {
        const url = new URL(request.url);
        const target = `https://api.telegram.org${url.pathname}${url.search}`;
        const resp = await fetch(target, {
            method: request.method,
            headers: request.headers,
            body: request.body,
            redirect: 'follow'
        });
        return new Response(resp.body, {
            status: resp.status,
            headers: resp.headers
        });
    }
};
```
部署此 Worker 后，将 Worker 地址填入代理 URL 字段即可。
:::

### 配置 R2 渠道 {#r2}

Cloudflare Pages 或 Workers 需要先创建 R2 存储桶并完成绑定。Docker 和手动部署使用本地 R2，无需创建 Cloudflare 存储桶。

根据部署方式选择对应的配置方法。

#### 创建 Cloudflare R2 存储桶

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)。
2. 进入 **R2 对象存储**，点击 **创建存储桶**。
3. 输入存储桶名称并选择存储区域，然后完成创建。

![创建 R2 存储桶](/images/deployment/r2-bucket-creation.png)
![创建 R2 存储桶](/images/deployment/r2-bucket-creation-1.png)

- **Cloudflare Pages**：进入项目的 **设置 → 绑定**，添加 R2 存储桶，变量名称填写 `img_r2`，选择已创建的存储桶后重新部署。
- **Cloudflare Workers**：使用项目的部署工作流时，在 [GitHub Secrets](/deployment/worker#github-secrets) 中将 `R2_BUCKET_NAME` 设为存储桶名称，重新运行部署工作流。
- **Docker 和手动部署**：内置 R2 渠道将文件保存在本地的 `data/r2` 目录，无需绑定 Cloudflare 存储桶。

![配置 R2 渠道](/images/deployment/r2-config.png)

部署完成后，在 **上传设置** 中查看 R2 渠道。如需使用[图像审查](./security#image-review)，编辑渠道并填写 R2 公开访问链接。

#### 配置公开访问

如果要启用图像审查，进入 R2 存储桶的 **Settings → Public access**，启用 **Allow Access** 或配置自定义域名，然后将完整公开访问地址填入渠道配置。

![配置 R2 存储桶公开访问](/images/deployment/r2-public-access.png)

::: tip 提示
使用量超出 Cloudflare R2 免费额度后可能产生费用。

![Cloudflare R2 免费额度](/images/deployment/r2-free-tier.png)
:::

### 配置 S3 渠道 {#s3}

先准备一个 S3 兼容存储桶和访问密钥。需要准备 Access Key ID、Secret Access Key、Bucket Name 和 Endpoint，Region 按服务商要求填写。

#### 支持的服务商

| 服务商 | 地区 | 特点 |
| --- | --- | --- |
| Amazon S3 | 全球 | 原生 S3 服务 |
| 七牛云 | 中国 | 国内访问速度快 |
| 又拍云 | 中国 | 支持 CDN 加速 |
| Backblaze B2 | 美国 | 价格较低 |
| Cloudflare R2 | 全球 | 与 Cloudflare 生态集成 |
| MinIO | 全球 | 开源 S3 兼容存储 |

::: tip 提示
以上服务商经过项目测试。其他 S3 兼容服务商可能存在接口差异，请先确认其支持 S3 的对象读写和分片上传。
:::

- **Access Key ID**：访问密钥 ID
- **Secret Access Key**：机密访问密钥
- **Bucket Name**：存储桶名称
- **Endpoint**：服务端点（完整 URL，如 https://s3.us-east-005.backblazeb2.com）
- **PathStyle**：路径样式（如需兼容旧 S3 版本，开启此选项）
- **Region**：存储区域（可选）
- **CDN 域名**：（可选）自定义 CDN 加速域名，设置后优先通过 CDN 读取文件

### 配置 Discord 渠道 {#discord}

先在 [Discord Developer Portal](https://discord.com/developers/applications) 创建应用和 Bot，将 Bot 邀请到目标服务器，并准备启用开发者模式后复制的 Channel ID。

#### 创建 Discord Bot

1. 打开 Discord Developer Portal，点击 **New Application** 创建应用。
2. 进入 **Bot** 页面，点击 **Add Bot** 并复制 Bot Token。

#### 获取 Channel ID

1. 在 Discord 客户端的 **用户设置 → 高级** 中开启 **开发者模式**。
2. 创建用于存储文件的频道，右键点击频道并选择 **复制频道 ID**。
3. 将 Bot 邀请到服务器，并授予发送消息和附件的权限。

::: warning 注意
- 普通用户单文件限制为 10MB，Nitro 用户为 25MB。
- Discord 有接口频率限制，不建议用于大规模并发上传。
:::

- **渠道名称**：自定义名称
- **Bot Token**：Discord Bot Token
- **Channel ID**：Discord 频道 ID
- **Is Nitro**：是否为 Nitro 用户（Nitro 用户单文件限制为 25MB，普通用户为 10MB）
- **代理 URL**：（可选）自定义代理地址

### 配置 Hugging Face 渠道 {#huggingface}

先注册 [Hugging Face](https://huggingface.co/) 账号，并在 [Access Tokens](https://huggingface.co/settings/tokens) 中创建有写入权限的 Access Token。Storage Bucket 还需要在 Token 菜单中选择 **Generate S3 credentials**，并保存只显示一次的 Secret Access Key。

添加 **HuggingFace** 渠道时选择存储类型。保存后如需切换类型，请另建渠道。

- **存储桶名称**或**仓库名**：填写完整名称，如 `username/photos`。使用组织账号时，将 `username` 换成组织名
- **Access Token**：两种类型都需要有写入权限的[访问令牌](https://huggingface.co/settings/tokens)，用于创建和管理存储桶或仓库
- **新建为私有**：默认开启，首次上传时自动创建私有存储桶或仓库。接入已有的公开存储桶或仓库时，请关闭此项
- **私有**：编辑渠道时修改此项会同步更改 Hugging Face 上的可见性。图床外链的访问权限由[安全设置](./security)控制

在 **渠道详情** 中刷新可同步 Hugging Face 上的可见性和已用空间。

#### Storage Bucket（推荐）

还需填写在 Hugging Face 上生成的 S3 密钥（Access Key ID 和 Secret Access Key），用于读写文件。启用 **容量限制** 后，该渠道的用量达到设定阈值时会暂停上传。

#### Dataset 仓库

大文件通过 LFS 直传。渠道详情中的 **有效文件占用** 只统计 `main` 分支的现有文件。

::: warning 清理历史记录
删除文件后，旧版本仍可能占用空间。渠道详情中的 **清理历史记录** 会保留当前文件，永久清除整个仓库 `main` 分支的历史版本。其他分支仍可能占用空间，[用量统计](https://huggingface.co/docs/hub/storage-limits)会在 36 小时内更新。
:::

### 配置 WebDAV 渠道 {#webdav-channel}

WebDAV 可使用 Nextcloud、Alist、坚果云等支持 WebDAV 的服务。先准备一个可访问的 WebDAV 服务地址，以及服务要求的用户名和密码。如果需要直接访问公开文件，再准备对应的公开 HTTP/CDN 地址。

- **渠道名称**：自定义名称
- **WebDAV 基础地址**：WebDAV 服务的完整 URL（如 `https://dav.example.com/remote.php/dav/files/user/imgbed/`）
- **用户名**：（可选）WebDAV 认证用户名
- **密码**：（可选）WebDAV 认证密码
- **公开访问链接**：（可选）公开 HTTP/CDN 地址，配置后服务端支持直接从该地址读取文件
- **自定义请求头**：（可选）额外的 HTTP 请求头，JSON 对象格式（如 `{"X-Api-Key":"value"}`）
- **自动创建目录**：上传文件前自动创建父级目录，默认开启

::: tip 提示
如果 WebDAV 服务有单独的公开 HTTP/CDN 地址，请填写到 **公开访问链接**。否则图床会通过 WebDAV 地址读取文件，外链访问效果取决于服务商的权限设置。
:::

## 上传格式限制 {#upload-formats}

启用后可按扩展名限制允许上传的文件格式，默认关闭。

- **白名单**：仅允许所选格式，启用时至少选择一种。
- **黑名单**：禁止所选格式。
- **文件格式**：选择或输入扩展名，例如 `jpg`、`pdf`、`tar.gz`，不区分大小写。
- **常用格式组**：快速添加图片、视频、音频、常用文档或压缩文件格式，添加后可以继续增删。

设置完成后点击“保存”。不符合规则的文件会在上传失败时提示格式不允许上传，API 上传同样受限。无扩展名文件在白名单模式下禁止上传，在黑名单模式下允许上传；上传页将文件转换为 WebP 时，按 `webp` 格式判断。已有文件仍可正常访问和重命名。

## 文件有效期 {#file-expiry}

用于自动清理临时文件，默认关闭。开启后，文件到期将无法通过图床访问，并在后续清理时删除。

- **启用**：为之后上传的文件启用有效期；关闭不会改变已有文件的到期时间
- **可选有效期**：输入时长后按回车添加，`h` 表示小时、`d` 表示天，例如 `12h`、`7d`；`forever` 表示永久，最长 3650 天，最多 20 项
- **默认有效期**：上传者未选择有效期，或不允许自选时使用；可从列表选择，也可输入 `6h`、`15d` 等时长后回车，新时长会自动加入可选有效期
- **允许上传者自选**：开启后，上传者可以从可选有效期中选择；关闭时统一使用默认有效期

设置完成后点击“保存”。允许自选时，上传者可在上传设置弹窗中选择有效期；管理员也可在文件到期前，通过文件详情修改到期时间或改为永久。

### 到期清理 {#expiry-cleanup}

文件到期满 5 分钟后可以清理。点击“立即清理”可删除一批到期文件，仍有待清理文件时可再次点击。“已到期待清理”显示当前可清理的文件数量，使用 KV 存储时为估算值。

| 部署方式 | 自动清理设置 |
| --- | --- |
| Workers | 在仓库 Secrets 中设置 `MAINTENANCE_CRON`，例如 `*/30 * * * *` 表示每 30 分钟清理一次，保存后重新部署 |
| Node / Docker | 默认每 10 分钟清理一次；通过环境变量 `EXPIRY_CLEANUP_INTERVAL_MINUTES` 调整间隔，单位为分钟，设为 `0` 关闭 |
| Pages | 开启文件有效期时，打开文件管理会触发清理；没有定时任务，也可使用“立即清理” |

::: tip 使用提醒
- 需要保留的文件，请在到期前改为永久；关闭有效期功能不会取消已有文件的到期时间
- 需要按时失效的文件，建议上传时就设置有效期，并使用图床链接分享；存储公开链接需等文件被清理后才失效，浏览器已缓存的文件也可能继续显示
- Telegram 和外链渠道只删除图床记录，远端文件不会被删除；通过图床 WebDAV 服务上传的文件不设置有效期
:::

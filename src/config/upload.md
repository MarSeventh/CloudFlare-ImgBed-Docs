---
outline: [2, 3]
pageClass: upload-settings-doc
---

# 上传设置

在管理后台进入 "系统设置" → "上传设置"，管理存储渠道、限制上传格式或设置文件有效期。

## 上传渠道管理

首次使用只需配置一种存储渠道。Docker 和手动部署已内置本地存储，可直接上传。

| 渠道 | 适用场景 |
| --- | --- |
| [✈️ Telegram](#telegram) | 免费存储图片和小型文件 |
| [🪣 Cloudflare R2](#r2) | 在 Pages 或 Workers 中直接绑定存储桶，或使用服务器本地存储 |
| [🔗 S3](#s3) | 已有 S3 兼容存储，或需要接入多个 R2 存储桶 |
| [💬 Discord](#discord) | 使用 Discord 服务器的文字频道存储小型文件 |
| [🤗 Hugging Face](#huggingface) | 使用存储桶或数据集仓库存储图片和较大文件 |
| [🌐 WebDAV](#webdav-channel) | 接入支持 WebDAV 的网盘或 NAS |

### 通用配置

除 R2 外，其他渠道均可通过 "添加渠道" 配置。选择渠道类型并填写对应字段后，点击 "确认添加"。首次配置后可上传一张图片，打开返回的链接验证。

- **渠道名称**：用于关联已上传文件，创建后不能修改。同一类型下名称不能重复，仅支持中文、英文字母、数字、下划线和连字符。
- **负载均衡**：开启后，上传请求会分配到同一类型的多个可用渠道，关闭时使用第一个可用渠道。指定渠道名称时优先使用该渠道。
- **容量限制**：R2、S3、Hugging Face Storage Bucket 和 WebDAV 支持。首次开启时需统计已有文件容量。R2 可在编辑渠道时开启。
  - **容量上限（GB）**：为该渠道设置的可用容量。
  - **停用阈值（%）**：达到该比例后暂停向该渠道上传。例如上限为 10 GB、阈值为 95% 时，用量达到 9.5 GB 即暂停上传。

### ✈️ 配置 Telegram 渠道 {#telegram}

Telegram 通过 Bot 将文件发送到指定频道。

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称，例如 `tg-images` |
| Bot Token | 向 [@BotFather](https://t.me/BotFather) 发送 `/newbot`，按提示创建 Bot，复制返回的 Token |
| Chat ID | 创建频道，将 Bot 设为管理员并赋予发布消息的权限。<br>在频道发送一条测试消息，转发给 [@VersaToolsBot](https://t.me/VersaToolsBot)，复制频道 ID。保留开头的 `-`，例如 `-1001234567890` |
| 代理域名 | 可选。服务器无法访问 Telegram API 时填写，仅填域名，不含协议 |

::: tip 代理配置
可在 [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) 部署代理 Worker，将其域名填入 "代理域名"。

<details>
<summary>查看 Cloudflare Worker 代理示例</summary>

```javascript
export default {
    async fetch(request) {
        const url = new URL(request.url);
        const target = `https://api.telegram.org${url.pathname}${url.search}`;
        const response = await fetch(target, {
            method: request.method,
            headers: request.headers,
            body: request.body,
            redirect: 'follow'
        });
        return new Response(response.body, {
            status: response.status,
            headers: response.headers
        });
    }
};
```
</details>
:::

### 🪣 配置 R2 渠道 {#r2}

R2 渠道由部署环境自动提供，不能在管理后台手动添加。

| 部署方式 | 配置说明 |
| --- | --- |
| Cloudflare Pages | 在 [R2 对象存储](https://dash.cloudflare.com/?to=/:account/r2/overview) 创建存储桶。进入 [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages)，选择 Pages 项目，在 "设置" → "绑定" 中添加 R2 存储桶绑定，变量名填 `img_r2`，保存后重新部署 |
| Cloudflare Workers | 在 [R2 对象存储](https://dash.cloudflare.com/?to=/:account/r2/overview) 创建存储桶，在 [GitHub Secrets](/deployment/worker#github-secrets) 中将 `R2_BUCKET_NAME` 设为存储桶名称，然后重新部署 |
| EdgeOne Makers | 通过 [S3 渠道](#s3)接入 R2，无法直接绑定存储桶 |
| Docker / 手动部署 | 文件保存在本地 `data/r2` 目录，无需创建 Cloudflare 存储桶 |

::: tip 公开访问链接（可选）
如需直接访问 Cloudflare R2 中的文件，在存储桶的 "Settings" 中[绑定自定义域名或启用公开开发 URL](https://developers.cloudflare.com/r2/buckets/public-buckets/)，再编辑 R2 渠道，将完整地址填入 "公开访问链接"。
:::

::: warning 免费额度
Cloudflare R2 [每月免费额度](https://developers.cloudflare.com/r2/pricing/)包括 10 GB 标准存储、100 万次 Class A 操作（写入、列出）和 1000 万次 Class B 操作（读取）。删除文件和出站流量免费。
:::

### 🔗 配置 S3 渠道 {#s3}

S3 渠道可接入 Amazon S3 和兼容 S3 协议的对象存储服务。

#### 支持的服务商

| 服务商 | 存储桶、区域与访问密钥 |
| --- | --- |
| Amazon S3 | 在 [S3 控制台](https://console.aws.amazon.com/s3/buckets) 查看存储桶区域，查找[对应端点](https://docs.aws.amazon.com/zh_cn/general/latest/gr/s3.html)。<br>在 [IAM 用户](https://console.aws.amazon.com/iam/home#/users) 的 "安全凭证" 中创建访问密钥 |
| 七牛云 | 在 [对象存储](https://portal.qiniu.com/kodo/bucket) 查看空间区域，对照 [S3 服务域名](https://developer.qiniu.com/products/kodo/development-guidelines/aws-s3-compatible/0-s3-access-domainname) 获取区域 ID 和端点。<br>在 [密钥管理](https://portal.qiniu.com/developer/user/key) 获取 AccessKey 和 SecretKey |
| 又拍云 | 在 [云存储](https://console.upyun.com/services/file/) 查看服务名称，端点为 `https://s3.api.upyun.com`。<br>在 [操作员](https://console.upyun.com/account/operators/) 中编辑已授权的操作员，获取 [S3 访问凭证](https://help.upyun.com/knowledge-base/aws-s3兼容/) |
| Backblaze B2 | 在 [Buckets](https://secure.backblaze.com/b2_buckets.htm) 查看 Endpoint 和区域（见下表示例）。<br>在 [Application Keys](https://secure.backblaze.com/app_keys.htm) 创建密钥，`keyID` 对应访问密钥 ID，`applicationKey` 对应机密访问密钥 |
| Cloudflare R2 | 在 [R2 概述](https://dash.cloudflare.com/?to=/:account/r2/overview) 查看 S3 API 地址，区域填 `auto`。<br>在 "API Tokens" → "Manage" 中[创建读写令牌](https://developers.cloudflare.com/r2/api/tokens/)，复制生成的两项 S3 密钥 |
| MinIO | 在自建控制台查看存储桶，使用服务器的 S3 API 地址和区域。<br>在控制台创建访问密钥，或向管理员获取 |

不保证兼容其他 S3 服务。

#### 渠道配置

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称，例如 `s3-images` |
| Endpoint | 填写完整的 S3 服务地址，例如 `https://s3.us-east-005.backblazeb2.com`，不含存储桶名称 |
| CDN 域名 | 可选。填写完整地址，例如 `https://cdn.example.com`，读取文件时优先使用 |
| 自定义 User-Agent | 可选。服务商要求指定客户端时填写 |
| 存储桶名称（Bucket Name） | 在服务商控制台创建或选择存储桶，填写其名称 |
| 存储桶区域（Region） | 填写存储桶所在区域的 ID，例如 `us-east-005`。服务商未指定时保留 `auto` |
| 访问密钥 ID（Access Key ID） | 使用有权读写和删除该存储桶内文件的访问密钥，填写其 ID |
| 机密访问密钥（Secret Access Key） | 填写与上述 ID 配对的密钥，创建时及时保存 |
| 路径风格（Path Style） | 服务商要求将桶名放在 URL 路径中时开启，例如 OpenList 的 S3 映射 |

### 💬 配置 Discord 渠道 {#discord}

图床通过 Discord Bot 将文件作为附件发送到指定文字频道，无需自行运行机器人程序。

1. **创建应用**。在 [Discord Developer Portal](https://discord.com/developers/applications) 点击 "New Application"。Discord 会自动为新应用创建并启用一个 Bot。
2. **获取 Bot Token**。打开应用左侧的 [Bot](https://discord.com/developers/applications/select/bot) 页面，在 "Token" 下点击 "Reset Token"，复制并妥善保存令牌。已有令牌可直接使用，重置后旧令牌会失效。
3. **配置权限**。打开 [Installation](https://discord.com/developers/applications/select/installation)，启用 "Guild Install"，在 "Install Link" 中选择 "Discord Provided Link"。在 "Default Install Settings" → "Guild Install" 的 "Scopes" 中添加 `bot`，勾选以下权限并保存。
   - "View Channels"（查看频道）
   - "Send Messages"（发送消息）
   - "Attach Files"（上传附件）
   - "Read Message History"（读取消息历史），用于获取已上传文件的附件地址
4. **邀请 Bot**。复制并打开 "Install Link" 中的安装链接，选择目标服务器并授权。
5. **指定存储频道**。在目标服务器中创建或选择一个文字频道，确认 Bot 在该频道拥有第 3 步列出的权限。在 [Discord](https://discord.com/channels/@me) 的 "用户设置" → "高级" 中开启 "开发者模式"，右键该频道，选择 "复制频道 ID"。

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称，例如 `discord-images` |
| Bot Token | 填写第 2 步获取的 Bot 令牌 |
| Channel ID | 填写第 5 步复制的文字频道 ID |
| 代理域名 | 可选。用于上传、读取和删除文件，仅填域名，不含协议 |
| Nitro 会员 | 单个附件默认上限为 10 MB。确认目标频道支持 25 MB 附件后再开启 |

::: tip 代理配置
代理会接收 Bot Token，请仅使用可信域名。可在 [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) 部署以下 Worker，同时转发 Discord API 和附件请求。

<details>
<summary>查看 Cloudflare Worker 代理示例</summary>

```javascript
export default {
    async fetch(request) {
        const { pathname, search } = new URL(request.url);
        const api = pathname.startsWith('/api/v10/channels/');
        if (!api && !pathname.startsWith('/attachments/')) {
            return new Response('Not Found', { status: 404 });
        }

        const host = api ? 'discord.com' : 'cdn.discordapp.com';
        const headers = new Headers();
        const names = api ? ['Authorization', 'Content-Type', 'User-Agent'] : ['Range'];
        for (const name of names) {
            if (request.headers.has(name)) headers.set(name, request.headers.get(name));
        }

        return fetch(`https://${host}${pathname}${search}`, {
            method: request.method,
            headers,
            body: request.body,
            redirect: 'manual'
        });
    }
};
```
</details>
:::

::: warning 注意
Discord 有接口频率限制，不建议用于大规模并发上传。
:::

### 🤗 配置 Hugging Face 渠道 {#huggingface}

[Storage Bucket](https://huggingface.co/docs/hub/storage-buckets) 通过 S3 协议读写文件，适合日常存储。[Dataset](https://huggingface.co/docs/hub/datasets) 使用数据集仓库，保留文件历史版本。渠道保存后不能切换存储类型。

#### Storage Bucket（推荐）

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称，例如 `hf-images` |
| 存储类型 | 选择 "Storage Bucket" |
| 存储桶名称 | 填写完整名称，例如 `username/photos`，组织账号使用组织名。存储桶不存在时会在首次上传时自动创建 |
| Access Token | 在 [Access Tokens](https://huggingface.co/settings/tokens) 创建有写入权限的令牌，用于创建存储桶、修改可见性和查询用量 |
| 访问密钥 ID（Access Key ID） | 在 [Access Tokens](https://huggingface.co/settings/tokens) 中打开上述令牌右侧的编辑菜单，选择 "Generate S3 credentials"，复制与该令牌绑定的访问密钥 ID |
| 机密访问密钥（Secret Access Key） | 与访问密钥 ID 同时生成，仅显示一次。这对密钥用于上传、读取和删除文件 |
| 新建为私有 | 默认开启。接入已有公开存储桶时关闭 |
| 私有 | 编辑渠道时修改，保存后同步更新 Hugging Face 上的可见性 |

#### Dataset

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称，例如 `hf-dataset` |
| 存储类型 | 选择 "Dataset" |
| 仓库名 | 填写完整名称，例如 `username/photos`。仓库不存在时会在首次上传时自动创建 |
| Access Token | 在 [Access Tokens](https://huggingface.co/settings/tokens) 创建有写入权限的令牌，用于创建仓库、修改可见性和上传文件 |
| 新建为私有 | 默认开启。接入已有公开仓库时关闭 |
| 私有 | 编辑渠道时修改，保存后同步更新 Hugging Face 上的可见性 |

::: warning 清理历史记录
对于 Dataset 存储，删除文件后旧版本仍可能占用空间。渠道详情中的 "清理历史记录" 会保留当前文件，清理 `main` 分支的历史版本。其他分支仍可能占用空间，用量统计会延迟更新。
:::

### 🌐 配置 WebDAV 渠道 {#webdav-channel}

WebDAV 可将文件上传到已有的网盘或 NAS。

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称，例如 `webdav-images` |
| WebDAV 基础地址 | 填写已有存储目录的 WebDAV 地址，例如 `https://example.com/dav/images/` |
| 用户名 | 需要认证时填写 WebDAV 用户名 |
| 密码 | 需要认证时填写 WebDAV 密码或应用密码 |
| 公开访问链接 | 可选。填写同一目录的完整公开地址，读取文件时优先使用 |
| 自定义请求头 | 可选。填写 JSON 对象，例如 `{"X-Api-Key":"value"}` |
| 自动创建目录 | 默认开启，上传时自动创建基础地址下的子目录 |

## 上传格式限制 {#upload-formats}

按扩展名限制上传格式，默认关闭。启用后选择限制模式和文件格式，点击 "保存" 生效。

- **白名单**：仅允许所选格式，至少选择一种。
- **黑名单**：禁止所选格式。
- **常用格式组**：批量添加图片、视频、音频、常用文档或压缩文件格式。
- **允许上传的格式 / 禁止上传的格式**：选择或输入扩展名，例如 `jpg`、`pdf`、`tar.gz`。不区分大小写，最多 200 种。

::: tip 判断规则
- 上传页面和 API 上传均受限制，已有文件的访问和重命名不受影响。
- 无扩展名文件在白名单模式下禁止上传，在黑名单模式下允许上传。
- 上传页将文件转换为 WebP 时，按 `webp` 判断。
:::

## 文件有效期 {#file-expiry}

用于自动清理临时文件，默认关闭。文件到期后无法通过图床访问，后续清理时才会删除。

- **启用**：仅影响之后上传的文件。关闭后，已有文件的到期时间不变。
- **允许上传者自选**：开启后，上传页和 API 只接受下方列出的有效期。关闭时统一使用默认有效期。
- **可选有效期**：输入时长后按回车添加，例如 `12h`（12 小时）、`7d`（7 天）或 `forever`（永久）。最长 3650 天，最多 20 项。
- **默认有效期**：上传者未选择时使用。可从列表选择，也可输入新时长后按回车，系统会自动将其加入可选有效期。

点击 "保存" 后生效。文件到期前，管理员可在文件详情中修改到期时间或改为 "永久"。

### 到期清理 {#expiry-cleanup}

文件到期满 5 分钟后可以清理。点击 "立即清理" 可删除一批到期文件，仍有待清理文件时可再次点击。"已到期待清理" 显示当前可清理的文件数量，使用 KV 存储时为估算值。

| 部署方式 | 自动清理设置 |
| --- | --- |
| Workers | 默认每 30 分钟清理一次，使用 KV 时还会合并文件索引。修改仓库 Secret [`MAINTENANCE_CRON`](./environment) 后需重新部署 |
| Node.js / Docker | 默认每 30 分钟清理一次。通过环境变量 [`MAINTENANCE_CRON`](./environment) 调整计划，设为 `off` 可关闭 |
| EdgeOne Makers | 默认每天 UTC 02:00 自动清理一批。将仓库 Secret [`MAINTENANCE_CRON`](./environment) 设为 `off` 并重新部署即可关闭 |
| Cloudflare Pages | 无定时任务。开启文件有效期后，访问文件管理或系统状态时会尝试清理，也可点击 "立即清理" |

::: tip 使用提醒
- 需要按时失效时，请分享图床链接。存储端的公开链接在清理前可能仍可访问，浏览器也可能显示缓存内容。
- Telegram 和外链渠道只删除图床记录，远端文件会保留。
- 通过图床提供的 WebDAV 服务上传的文件不设置有效期。
:::

---
outline: [2, 3]
---

# 上传设置

在管理后台进入 **系统设置 → 上传设置**，管理存储渠道、限制上传格式或设置文件有效期。

## 上传渠道管理

- **渠道名称**：用于关联已上传文件，创建后不能修改。同一渠道类型下不能重名，支持中文、英文字母、数字、下划线和连字符，不支持空格
- **负载均衡**：Telegram、S3、Discord、Hugging Face 和 WebDAV 支持。开启后，未指定渠道的上传会在已启用渠道之间分配，关闭时使用第一个渠道
- **容量限制**：支持容量限制的渠道首次启用时，需要先统计已有文件容量

### ✈️ 配置 Telegram 渠道 {#telegram}

Telegram 适合免费存储图片和小型文件。

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称 |
| Bot Token | 在 Telegram 搜索 [**@BotFather**](https://t.me/BotFather)，发送 `/newbot`，按提示创建 Bot 后获取 |
| Chat ID | 创建频道并将 Bot 设为管理员，赋予 Bot 发布消息的权限。发送测试消息后转发给 [@VersaToolsBot](https://t.me/VersaToolsBot) 获取。填写时保留 ID 前的 `-`，例如 `-1001234567890` |
| 代理域名 | 可选。服务器无法访问 Telegram API 时填写，仅填写域名，不含协议 |

::: tip 关于代理配置
可以使用 Cloudflare Worker 转发 Telegram API。部署代理 Worker 后，将 Worker 域名填入 **代理域名**。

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

Cloudflare R2 是 Cloudflare 提供的对象存储服务。

R2 渠道由部署绑定自动提供，不能在管理后台手动新增。

| 部署方式 | 配置说明 |
| --- | --- |
| Cloudflare Pages | 在 [Cloudflare Dashboard](https://dash.cloudflare.com/) 创建 R2 存储桶，并在项目 **设置 → 绑定** 中绑定，变量名称为 `img_r2` |
| Cloudflare Workers | 创建 R2 存储桶，在 [GitHub Secrets](/deployment/worker#github-secrets) 中将 `R2_BUCKET_NAME` 设为存储桶名称，然后重新部署 |
| Docker / 手动部署 | 无需创建 Cloudflare 存储桶，文件保存在本地 `data/r2` 目录 |

::: tip R2 配置说明
需要通过公开地址访问 R2 文件时，在 R2 存储桶的 **Settings → Public access** 中启用 **Allow Access** 或配置自定义域名，再在编辑渠道时将完整公开地址填入 **公开访问链接**。

编辑 R2 渠道时可以开启容量限制，设置容量上限和停用阈值。达到停用阈值后，渠道会停用上传。
:::

::: warning 免费额度
Cloudflare R2 每月免费提供 10 GB 标准存储、100 万次 Class A 操作（写入、列出和删除）和 1000 万次 Class B 操作（读取），出站流量免费。
:::

### 🔗 配置 S3 渠道 {#s3}

S3 渠道适用于 Amazon S3、Backblaze B2、七牛云等兼容 S3 协议的存储服务。

| 字段 | 填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称 |
| Endpoint | 服务端点完整 URL，例如 `https://s3.us-east-005.backblazeb2.com` |
| CDN 域名 | 可选。设置后优先通过该域名读取文件 |
| User-Agent | 可选。服务商要求特定 User-Agent 时填写 |
| Bucket Name | 存储桶名称 |
| Region | 存储区域，按服务商要求填写，不确定时填写 `auto` |
| Access Key ID | 服务商提供的访问密钥 ID |
| Secret Access Key | 服务商提供的机密访问密钥 |
| PathStyle | 某些旧版或自建 S3 服务需要开启 |
| 容量限制 | 可选。启用后填写容量上限和停用阈值 |
| 容量上限（GB） | 启用容量限制后填写 |
| 停用阈值 | 启用容量限制后填写，达到该比例时停用上传 |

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
其他 S3 兼容服务商不保证兼容。
:::

### 💬 配置 Discord 渠道 {#discord}

Discord 适合存储小型文件。

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称 |
| Bot Token | 在 [Discord Developer Portal](https://discord.com/developers/applications) 的 **Bot → Add Bot** 中创建并复制 |
| Channel ID | 开启 Discord **用户设置 → 高级 → 开发者模式**，右键目标频道并选择 **复制频道 ID**，再将 Bot 邀请到目标服务器并授予查看频道、发送消息和上传附件的权限 |
| Is Nitro | Nitro 用户单文件限制为 25MB，普通用户为 10MB |
| 代理域名 | 可选。仅填写代理域名，不含协议 |

::: warning 注意
Discord 有接口频率限制，不建议用于大规模并发上传。
:::

### 🤗 配置 Hugging Face 渠道 {#huggingface}

Hugging Face 提供 **Storage Bucket** 和 **Dataset** 两种存储类型。

#### Storage Bucket（推荐）

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 存储类型 | 添加渠道时选择 **Storage Bucket**，保存后不能切换类型 |
| 存储桶名称 | 填写完整名称，例如 `username/photos`，组织账号使用组织名。资源不存在时会在首次上传时自动创建 |
| Access Token | 用于创建存储桶、修改可见性和查询用量，在 [Access Tokens](https://huggingface.co/settings/tokens) 创建有写入权限的令牌 |
| Access Key ID | S3 凭据与 Access Token 绑定，用于上传、读取和删除文件。在 [Access Tokens](https://huggingface.co/settings/tokens) 页面找到对应令牌，点击条目右侧的编辑菜单并选择 **Generate S3 credentials** 后获取 |
| Secret Access Key | 与 Access Key ID 同时生成，密钥只显示一次，用于上传、读取和删除文件 |
| 新建为私有 | 默认开启。接入已有公开资源时关闭 |
| 私有 | 编辑渠道时同步修改 Hugging Face 资源可见性 |
| 容量限制 | 可选。启用后填写容量上限和停用阈值 |
| 容量上限（GB） | 启用容量限制后填写 |
| 停用阈值 | 启用容量限制后填写，达到该比例时停用上传 |

#### Dataset

| 字段 | 获取方式或填写说明 |
| --- | --- |
| 存储类型 | 添加渠道时选择 **Dataset**，保存后不能切换类型 |
| 仓库名 | 填写完整名称，例如 `username/photos`。仓库不存在时会在首次上传时自动创建 |
| Access Token | 用于创建仓库、修改可见性和上传文件，在 [Access Tokens](https://huggingface.co/settings/tokens) 创建有写入权限的令牌 |
| 新建为私有 | 默认开启。接入已有公开仓库时关闭 |
| 私有 | 编辑渠道时同步修改 Hugging Face 仓库可见性 |

::: warning 清理历史记录
对于 Dataset 存储，删除文件后旧版本仍可能占用空间。渠道详情中的 **清理历史记录** 会保留当前文件，清理 `main` 分支的历史版本。其他分支仍可能占用空间，用量统计会延迟更新。
:::

### 🌐 配置 WebDAV 渠道 {#webdav-channel}

WebDAV 适合已有 Nextcloud、Alist、坚果云等 WebDAV 服务的用户。

| 字段 | 填写说明 |
| --- | --- |
| 渠道名称 | 自定义名称 |
| WebDAV 基础地址 | WebDAV 服务完整 URL，例如 `https://dav.example.com/remote.php/dav/files/user/imgbed/` |
| 用户名 | 服务要求的认证用户名，可选 |
| 密码 | 服务要求的认证密码，可选 |
| 公开访问链接 | 可选。公开 HTTP/CDN 地址，设置后可直接读取文件 |
| 自定义请求头 | 可选，JSON 对象格式，例如 `{"X-Api-Key":"value"}` |
| 自动创建目录 | 上传前自动创建父级目录，默认开启 |
| 容量限制 | 可选。启用后填写容量上限和停用阈值 |
| 容量上限（GB） | 启用容量限制后填写 |
| 停用阈值 | 启用容量限制后填写，达到该比例时停用上传 |

::: tip 提示
如果 WebDAV 服务有单独的公开 HTTP/CDN 地址，请填写到 **公开访问链接**。否则图床会通过 WebDAV 地址读取文件，外链访问效果取决于服务商权限。
:::

## 上传格式限制 {#upload-formats}

启用后可按扩展名限制允许上传的文件格式，默认关闭。

- **白名单**：仅允许所选格式，启用时至少选择一种。
- **黑名单**：禁止所选格式。
- **文件格式**：选择或输入扩展名，例如 `jpg`、`pdf`、`tar.gz`，不区分大小写。
- **常用格式组**：快速添加图片、视频、音频、常用文档或压缩文件格式，添加后可以继续增删，最多 200 种。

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
| Workers | 在仓库 Secrets 中设置 `MAINTENANCE_CRON`，例如 `*/30 * * * *` 表示每 30 分钟执行一次维护任务，保存后重新部署 |
| Node / Docker | 使用环境变量 `MAINTENANCE_CRON` 设置五段式 Cron 计划，例如 `*/30 * * * *`；未设置时默认每 10 分钟执行一次，设为 `off` 可关闭 |
| Pages | 开启文件有效期时，打开文件管理会触发清理；没有定时任务，也可使用“立即清理” |

::: tip 使用提醒
- 需要保留的文件，请在到期前改为永久；关闭有效期功能不会取消已有文件的到期时间
- 需要按时失效的文件，建议上传时就设置有效期，并使用图床链接分享；存储公开链接需等文件被清理后才失效，浏览器已缓存的文件也可能继续显示
- Telegram 和外链渠道只删除图床记录，远端文件不会被删除；通过图床 WebDAV 服务上传的文件不设置有效期
:::

---
outline: [2, 3]
---

# Upload Settings

Go to **System Settings → Upload Settings** to manage storage channels, restrict file formats and set file expiry.

## Upload Channel Management

- **Channel name** — Links uploaded files to their storage channel and cannot be changed after creation. Names must be unique within each channel type and may contain Chinese characters, English letters, digits, underscores and hyphens, but no spaces
- **Load balancing** — Supported by Telegram, S3, Discord, Hugging Face and WebDAV. When enabled, uploads without a specified channel are distributed across enabled channels. When disabled, the first channel is used
- **Quota Limit** — The first activation on a supported channel calculates existing file sizes

### ✈️ Configure Telegram Channel {#telegram}

Telegram is suitable for free storage of images and small files.

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | A name of your choice |
| Bot Token | Search for [**@BotFather**](https://t.me/BotFather), send `/newbot` and follow the prompts |
| Chat ID | Make the Bot an administrator of the target channel and grant it permission to post messages. Forward a test message to [@VersaToolsBot](https://t.me/VersaToolsBot) and copy the returned ID. Keep the `-` before the ID, such as `-1001234567890` |
| Proxy Domain | Optional. Enter the domain only, without a protocol, when the server cannot reach the Telegram API |

::: tip Proxy configuration
You can use a Cloudflare Worker to proxy the Telegram API. Enter the Worker domain as **Proxy Domain** after deployment.

<details>
<summary>View a Cloudflare Worker proxy example</summary>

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

### 🪣 Configure R2 Channel {#r2}

Cloudflare R2 is Cloudflare's object storage service.

The R2 channel is provided automatically after the deployment binding is configured. It cannot be added manually in the admin panel.

| Deployment | Configuration |
| --- | --- |
| Cloudflare Pages | Create an R2 bucket in the [Cloudflare Dashboard](https://dash.cloudflare.com/) and bind it under **Settings → Bindings** with the variable name `img_r2` |
| Cloudflare Workers | Create an R2 bucket, set `R2_BUCKET_NAME` to its name in [GitHub Secrets](/en/deployment/worker#github-secrets), then redeploy |
| Docker / manual deployment | No Cloudflare bucket is required. Files are stored in the local `data/r2` directory |

::: tip R2 configuration
To access R2 files through a public URL, open **Settings → Public access** for the R2 bucket, enable **Allow Access** or configure a custom domain, then edit the channel and enter the complete public URL under **Public Access URL**.

When editing an R2 channel, you can enable Quota Limit and set a quota and disable threshold. Uploads are disabled when the threshold is reached.
:::

::: warning Free tier
Cloudflare R2 includes 10 GB of Standard storage, 1 million Class A operations (writes and listings) and 10 million Class B operations (reads) each month at no charge. Deletions and egress are free.
:::

### 🔗 Configure S3 Channel {#s3}

Use the S3 channel with services compatible with the S3 protocol, such as Amazon S3, Backblaze B2 and Qiniu Cloud.

| Field | What to enter |
| --- | --- |
| Channel Name | A name of your choice |
| Endpoint | Complete service URL, such as `https://s3.us-east-005.backblazeb2.com` |
| CDN Domain | Optional. Files are read through this domain first |
| User-Agent | Optional. Enter one when required by the provider |
| Bucket Name | Bucket name |
| Region | Storage region required by the provider. Use `auto` if unsure |
| Access Key ID | Access key ID from the provider |
| Secret Access Key | Secret access key from the provider |
| PathStyle | Enable it for some older or self-hosted S3 services |
| Quota Limit | Optional. Enable it to set a quota and disable threshold |
| Quota Limit (GB) | Enter it when Quota Limit is enabled |
| Disable Threshold | Enter it when Quota Limit is enabled. Uploads are disabled at this percentage |

#### Supported providers

| Provider | Region | Features |
| --- | --- | --- |
| Amazon S3 | Global | Native S3 service |
| Qiniu Cloud | China | Fast domestic access |
| Upyun | China | CDN acceleration |
| Backblaze B2 | USA | Lower pricing |
| Cloudflare R2 | Global | Cloudflare ecosystem integration |
| MinIO | Global | Open-source S3-compatible storage |

::: tip Note
Compatibility with other S3-compatible providers is not guaranteed.
:::

### 💬 Configure Discord Channel {#discord}

Discord is suitable for small files.

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | A name of your choice |
| Bot Token | Create the Bot under **Bot → Add Bot** in the [Discord Developer Portal](https://discord.com/developers/applications) and copy the token |
| Channel ID | Enable **User Settings → Advanced → Developer Mode**, right-click the target channel and choose **Copy Channel ID**, then invite the Bot to the target server and grant access to view channels, send messages and attach files |
| Is Nitro | Nitro users have a 25MB single-file limit, regular users have 10MB |
| Proxy Domain | Optional. Enter the proxy domain only, without a protocol |

::: warning Note
Discord API rate limits make this channel unsuitable for high-concurrency uploads.
:::

### 🤗 Configure a Hugging Face Channel {#huggingface}

Hugging Face provides **Storage Buckets** and **Dataset** repositories.

#### Storage Bucket (recommended)

| Field | How to get it or what to enter |
| --- | --- |
| Storage Type | Select **Storage Bucket** when adding the channel. The type cannot be changed after saving |
| Bucket Name | Enter the full name, such as `username/photos`. Use the organization name for an organization resource. A missing resource is created on the first upload |
| Access Token | Used to create buckets, change visibility and query usage. Create a token with write access in [Access Tokens](https://huggingface.co/settings/tokens) |
| Access Key ID | S3 credentials are tied to an Access Token and are used to upload, read and delete files. On the [Access Tokens](https://huggingface.co/settings/tokens) page, open the edit menu on the right of the token entry and choose **Generate S3 credentials** |
| Secret Access Key | Generated with the Access Key ID and shown only once. Used to upload, read and delete files |
| Create as private | Enabled by default. Disable it for an existing public resource |
| Private | Editing this setting also updates visibility on Hugging Face |
| Quota Limit | Optional. Enable it to set a quota and disable threshold |
| Quota Limit (GB) | Enter it when Quota Limit is enabled |
| Disable Threshold | Enter it when Quota Limit is enabled. Uploads are disabled at this percentage |

#### Dataset

| Field | How to get it or what to enter |
| --- | --- |
| Storage Type | Select **Dataset** when adding the channel. The type cannot be changed after saving |
| Repository Name | Enter the full name, such as `username/photos`. A missing repository is created on the first upload |
| Access Token | Used to create repositories, change visibility and upload files. Create a token with write access in [Access Tokens](https://huggingface.co/settings/tokens) |
| Create as private | Enabled by default. Disable it for an existing public repository |
| Private | Editing this setting also updates repository visibility on Hugging Face |

::: warning Clear history
For Dataset storage, previous versions can still take up space after deletion. **Clear history** in Channel Details keeps the current files and removes the history on `main`. Other branches may still use storage, and usage statistics update with a delay.
:::

### 🌐 Configure WebDAV Channel {#webdav-channel}

WebDAV is suitable for existing services such as Nextcloud, Alist and Nutstore.

| Field | What to enter |
| --- | --- |
| Channel Name | A name of your choice |
| WebDAV Base URL | Full service URL, such as `https://dav.example.com/remote.php/dav/files/user/imgbed/` |
| Username | Service username, if required |
| Password | Service password, if required |
| Public Access URL | Optional. Public HTTP/CDN URL for direct file reads |
| Custom Headers | Optional JSON object, such as `{"X-Api-Key":"value"}` |
| Auto Create Directory | Creates parent directories before upload, enabled by default |
| Quota Limit | Optional. Enable it to set a quota and disable threshold |
| Quota Limit (GB) | Enter it when Quota Limit is enabled |
| Disable Threshold | Enter it when Quota Limit is enabled. Uploads are disabled at this percentage |

::: tip Note
If your WebDAV service provides a separate public HTTP/CDN URL, enter it as **Public Access URL**. Otherwise, files are read through WebDAV and external access depends on the provider's permissions.
:::

## Upload Format Restrictions {#upload-formats}

Enable this setting to control which file extensions can be uploaded. It is off by default.

- **Whitelist**: allow only the selected formats; select at least one before enabling it.
- **Blacklist**: block the selected formats.
- **Formats**: select or enter extensions such as `jpg`, `pdf` or `tar.gz`. Letter case does not matter.
- **Common format groups**: quickly add images, videos, audio, documents or archives, then add or remove individual formats. Up to 200 extensions are supported.

Click **Save** to apply your choices. Rejected uploads show a format-not-allowed message; the same rules apply to API uploads. Files without an extension are blocked in whitelist mode and allowed in blacklist mode. If the upload page converts a file to WebP, the `webp` rule applies. Existing files remain available and can still be renamed.

## File Expiry {#file-expiry}

Use file expiry to automatically remove temporary files. It is off by default. When enabled, expired files become inaccessible through the image bed and are deleted during cleanup.

- **Enable**: apply expiry to future uploads; turning it off does not change existing expiry times
- **Available options**: enter a duration and press Enter to add it. Use `h` for hours or `d` for days, such as `12h` or `7d`, and `forever` for no expiry. Up to 3650 days and 20 options are supported
- **Default expiry**: used when the uploader makes no choice or is not allowed to choose; select from the list or enter a duration such as `6h` or `15d` and press Enter. New durations are automatically added to the available options
- **Let uploaders choose**: allow uploaders to select an available option; when off, the default always applies

Click "Save" after configuring these options. When choosing is allowed, uploaders can select an expiry in the upload settings dialog. Administrators can also change the expiry or choose "Never expire" in file details before a file expires.

### Cleanup {#expiry-cleanup}

Files become eligible for cleanup 5 minutes after expiry. Click "Clean up now" to delete a batch, and click again if files remain. "Expired, awaiting cleanup" shows the number currently eligible for cleanup; this is an estimate with KV storage.

| Deployment | Automatic cleanup setup |
| --- | --- |
| Workers | Cleanup runs every 30 minutes by default. Workers using KV also merge the file index. Redeploy after changing the [`MAINTENANCE_CRON`](./environment) repository secret |
| Node.js / Docker | Cleanup runs every 30 minutes by default. Set [`MAINTENANCE_CRON`](./environment) to change the schedule or use `off` to disable it |
| Pages | Opening file management triggers cleanup while file expiry is enabled; there is no scheduled task, and "Clean up now" is also available |

::: tip Usage notes
- To keep a file, make it permanent before it expires; disabling the feature does not cancel existing expiry times
- For files that must expire on time, set expiry when uploading and share the image bed link. Public storage links remain accessible until cleanup, and browsers may still display cached copies
- Telegram and external-link channels only remove the image bed record, not the remote file; uploads through the image bed's WebDAV service do not receive an expiry
:::

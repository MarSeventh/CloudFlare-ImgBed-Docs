---
outline: [2, 3]
---

# Upload Settings

Go to **System Settings → Upload Settings** to add storage channels, restrict file formats and set file expiry.

## Upload Channel Management

### ✈️ Configure Telegram Channel {#telegram}

Telegram is suitable for free storage of images and small files. Create a Bot through [@BotFather](https://t.me/BotFather), then prepare a channel for storing files.

#### Prepare and configure

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | A name of your choice |
| Bot Token | Search for **@BotFather**, send `/newbot` and follow the prompts |
| Chat ID | Make the Bot an administrator of the target channel, forward a test message to [@VersaToolsBot](https://t.me/VersaToolsBot), and copy the returned ID, such as `-1001234567890` |
| Proxy URL | Optional. Use it when the server cannot reach the Telegram API |

Add a **Telegram** channel in Upload Settings, enter the values above and save it. Keep the `-` sign before the Chat ID and grant the Bot permission to post messages.

::: tip Proxy configuration
You can use a Cloudflare Worker to proxy the Telegram API. Enter the Worker URL as **Proxy URL** after deployment.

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

Cloudflare Pages and Workers use Cloudflare R2. Docker and manual deployments use the local R2 directory.

#### Prepare and configure

| Deployment | What to prepare |
| --- | --- |
| Cloudflare Pages | Create an R2 bucket in the Cloudflare Dashboard and bind it under **Settings → Bindings** with the variable name `img_r2` |
| Cloudflare Workers | Create an R2 bucket, set `R2_BUCKET_NAME` to its name in [GitHub Secrets](/en/deployment/worker#github-secrets), then redeploy |
| Docker / manual deployment | No Cloudflare bucket is required. Files are stored in the local `data/r2` directory |

#### Public access

To use [Image Review](./security#image-review), open **Settings → Public access** for the R2 bucket, enable **Allow Access** or configure a custom domain, then enter the public URL in Channel Details.

::: tip Note
Usage beyond the Cloudflare R2 free tier is billed at the current official rates.
:::

### 🔗 Configure S3 Channel {#s3}

Use the S3 channel with services compatible with the S3 protocol, such as Amazon S3, Backblaze B2 and Qiniu Cloud.

#### Prepare and configure

| Field | What to enter |
| --- | --- |
| Access Key ID | Access key ID from the provider |
| Secret Access Key | Secret access key from the provider |
| Bucket Name | Bucket name |
| Endpoint | Complete service URL, such as `https://s3.us-east-005.backblazeb2.com` |
| PathStyle | Enable it for some older or self-hosted S3 services |
| Region | Storage region, if required by the provider |
| CDN Domain | Optional. Files are read through this domain first |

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
The providers above have been tested by the project. Other S3-compatible providers may have interface differences. Confirm that they support object reads, writes and multipart uploads before use.
:::

### 💬 Configure Discord Channel {#discord}

Discord is suitable for small files. Create an application and Bot in the [Discord Developer Portal](https://discord.com/developers/applications), then invite the Bot to the target server.

#### Prepare and configure

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | A name of your choice |
| Bot Token | Create the Bot under **Bot → Add Bot** in Developer Portal and copy the token |
| Channel ID | Enable **User Settings → Advanced → Developer Mode**, right-click the target channel and choose **Copy Channel ID** |
| Is Nitro | Nitro users have a 25MB single-file limit, regular users have 10MB |
| Proxy URL | Optional. Custom proxy address |

Invite the Bot to the server and grant permission to send messages and attachments.

::: warning Note
Discord API rate limits make this channel unsuitable for high-concurrency uploads.
:::

### 🤗 Configure a Hugging Face Channel {#huggingface}

Hugging Face supports **Storage Buckets** and **Dataset** repositories. Select the type when adding a channel. The type cannot be changed after saving.

#### Prepare and configure

| Field | How to get it or what to enter |
| --- | --- |
| Bucket Name / Repository Name | Enter the full name, such as `username/photos`. Use the organization name for an organization resource |
| Access Token | Create a token with write access in [Access Tokens](https://huggingface.co/settings/tokens) |
| Create as private | Enabled by default. Disable it for an existing public resource |
| Private | Editing this setting also updates visibility on Hugging Face |

For **Storage Buckets**, choose **Generate S3 credentials** in the token menu and save the Access Key ID and Secret Access Key because the secret is shown only once. Enable Quota Limit to pause uploads at the configured threshold.

For **Dataset**, large files upload through LFS. **File total** in Channel Details shows the total size of files currently on the `main` branch by path.

::: warning Clear history
Previous versions can still take up space after deletion. **Clear history** in Channel Details keeps the current files and removes the history on `main`. Other branches may still use storage, and usage statistics update with a delay.
:::

### 🌐 Configure WebDAV Channel {#webdav-channel}

WebDAV is suitable for existing services such as Nextcloud, Alist and Nutstore.

#### Prepare and configure

| Field | What to enter |
| --- | --- |
| Channel Name | A name of your choice |
| WebDAV Base URL | Full service URL, such as `https://dav.example.com/remote.php/dav/files/user/imgbed/` |
| Username / Password | Service credentials, if required |
| Public Access URL | Optional. Public HTTP/CDN URL for direct file reads |
| Custom Headers | Optional JSON object, such as `{"X-Api-Key":"value"}` |
| Auto Create Directory | Creates parent directories before upload, enabled by default |

::: tip Note
If your WebDAV service provides a separate public HTTP/CDN URL, enter it as **Public Access URL**. Otherwise, files are read through WebDAV and external access depends on the provider's permissions.
:::

## Upload Format Restrictions {#upload-formats}

Enable this setting to control which file extensions can be uploaded. It is off by default.

- **Whitelist**: allow only the selected formats; select at least one before enabling it.
- **Blacklist**: block the selected formats.
- **Formats**: select or enter extensions such as `jpg`, `pdf` or `tar.gz`. Letter case does not matter.
- **Common format groups**: quickly add images, videos, audio, documents or archives, then add or remove individual formats.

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
| Workers | Set the `MAINTENANCE_CRON` repository secret, for example `*/30 * * * *` for every 30 minutes, then redeploy |
| Node / Docker | Runs every 10 minutes by default; set `EXPIRY_CLEANUP_INTERVAL_MINUTES` to change the interval in minutes, or `0` to disable it |
| Pages | Opening file management triggers cleanup while file expiry is enabled; there is no scheduled task, and "Clean up now" is also available |

::: tip Usage notes
- To keep a file, make it permanent before it expires; disabling the feature does not cancel existing expiry times
- For files that must expire on time, set expiry when uploading and share the image bed link. Public storage links remain accessible until cleanup, and browsers may still display cached copies
- Telegram and external-link channels only remove the image bed record, not the remote file; uploads through the image bed's WebDAV service do not receive an expiry
:::

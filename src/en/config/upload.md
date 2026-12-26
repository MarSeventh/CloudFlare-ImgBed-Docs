---
outline: [2, 3]
---

# Upload Settings

Go to **System Settings → Upload Settings** to add storage channels, restrict file formats and set file expiry.

## Upload Channel Management

### Configure Telegram Channel {#telegram}

Create a Bot through Telegram [@BotFather](https://t.me/BotFather), then prepare a channel for storing files.

#### Get the Bot Token

1. Search for **@BotFather** in Telegram.
2. Send `/newbot` and follow the prompts to enter a Bot name and username.
3. Save the Bot Token returned by BotFather. It looks like `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`.

![Create Telegram Bot](/images/deployment/telegram-bot-creation.png)

#### Get the Chat ID

1. Create a Telegram channel, add the Bot as an administrator and grant it permission to post messages.
2. Send a test message in the channel and forward it to [@VersaToolsBot](https://t.me/VersaToolsBot).
3. Save the channel ID, for example `-1001234567890`.

<div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
    <img src="/images/deployment/telegram-channel-management.png" alt="Telegram channel management" width="25%">
    <img src="/images/deployment/telegram-channel-management-1.png" alt="Telegram channel management" width="25%">
    <img src="/images/deployment/telegram-channel-management-2.png" alt="Telegram channel management" width="48%">
</div>

![Get Channel ID](/images/deployment/telegram-channel-id.png)

::: warning Note
- Keep the `-` sign before the channel ID.
- The Bot must have channel administrator permissions.
:::

1. Under **Telegram**, click **Add Channel**.
2. Enter a channel name, the **Bot Token** from @BotFather and the **Chat ID** of your channel. Keep the leading minus sign if present.
3. If your server needs a proxy to reach the Telegram API, enter the **Proxy URL**.
4. Enable the channel and click **Save**.

::: tip About Proxy Configuration
If your server cannot directly access the Telegram API, you can configure a proxy URL. You can use Cloudflare Worker to set up a simple proxy service:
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
After deploying this Worker, fill in the Worker address in the Proxy URL field.
:::

### Configure R2 Channel {#r2}

Cloudflare Pages and Workers require an R2 bucket to be created and bound first. Docker and manual deployments use the local R2 channel and do not require a Cloudflare bucket.

Choose the instructions for your deployment.

#### Create a Cloudflare R2 bucket

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Open **R2 Object Storage** and click **Create bucket**.
3. Enter a bucket name, choose a storage region and create the bucket.

![Create R2 Bucket](/images/deployment/r2-bucket-creation.png)
![Create R2 Bucket](/images/deployment/r2-bucket-creation-1.png)

- **Cloudflare Pages** — Open **Settings → Bindings** in your project, add an R2 bucket binding named `img_r2`, select your bucket and redeploy.
- **Cloudflare Workers** — If you use the project's deployment workflow, set `R2_BUCKET_NAME` to your bucket name in [GitHub Secrets](/en/deployment/worker#github-secrets) and rerun the workflow.
- **Docker and manual deployments** — The built-in R2 channel stores files locally in `data/r2`. You can use it without a Cloudflare bucket.

![Configure R2 Channel](/images/deployment/r2-config.png)

After deployment, check the R2 channel in **Upload Settings**. To use [Image Review](./security#image-review), edit the channel and enter its public R2 URL.

#### Configure public access

To enable Image Review, open **Settings → Public access** for the R2 bucket, enable **Allow Access** or configure a custom domain, and enter the complete public URL in the channel settings.

![Configure R2 Bucket Public Access](/images/deployment/r2-public-access.png)

::: tip Note
Cloudflare may charge for R2 usage beyond the free tier.

![Cloudflare R2 free tier](/images/deployment/r2-free-tier.png)
:::

### Configure S3 Channel {#s3}

Prepare an S3-compatible bucket and access credentials first. You need the Access Key ID, Secret Access Key, Bucket Name and Endpoint. Enter the Region if your provider requires it.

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

- **Access Key ID**: Access key ID
- **Secret Access Key**: Secret access key
- **Bucket Name**: Bucket name
- **Endpoint**: Service endpoint (complete URL, e.g., https://s3.us-east-005.backblazeb2.com)
- **PathStyle**: Path style (enable this option for compatibility with older S3 versions)
- **Region**: Storage region (optional)
- **CDN Domain**: (Optional) Custom CDN acceleration domain. When set, the server tries the CDN first when reading files.

### Configure Discord Channel {#discord}

Create an application and Bot in the [Discord Developer Portal](https://discord.com/developers/applications), invite the Bot to the target server and copy the Channel ID with Developer Mode enabled.

#### Create a Discord Bot

1. Open Discord Developer Portal and click **New Application**.
2. Open the **Bot** page, click **Add Bot** and copy the Bot Token.

#### Get the Channel ID

1. Enable **Developer Mode** under **User Settings → Advanced** in Discord.
2. Create a channel for storing files, right-click it and select **Copy Channel ID**.
3. Invite the Bot to the server and grant permission to send messages and attachments.

::: warning Note
- The single-file limit is 10MB for regular users and 25MB for Nitro users.
- Discord API rate limits make this channel unsuitable for high-concurrency uploads.
:::

- **Channel Name**: Custom name
- **Bot Token**: Discord Bot Token
- **Channel ID**: Discord Channel ID
- **Is Nitro**: Whether the account is Nitro (Nitro users have 25MB single file limit, regular users have 10MB)
- **Proxy URL**: (Optional) Custom proxy address

### Configure a Hugging Face Channel {#huggingface}

Create a [Hugging Face](https://huggingface.co/) account and generate an Access Token with write access in [Access Tokens](https://huggingface.co/settings/tokens). Storage Buckets also require **Generate S3 credentials** from the token menu. Save the Secret Access Key because it is shown only once.

Choose the storage type when adding a **HuggingFace** channel. To switch types later, add a new channel.

- **Bucket Name** or **Repository Name**: Enter `owner/name`, where `owner` is your username or organization, e.g. `username/photos`.
- **Access Token**: Both types require a [token with write access](https://huggingface.co/settings/tokens) to create and manage buckets or repositories.
- **Create as private**: Enabled by default. The first upload creates the bucket or repository if needed. When connecting an existing public resource, turn this option off.
- **Private**: Changing this setting updates visibility on Hugging Face. [Security settings](./security) control access to ImgBed links.

Refresh **Channel Details** to sync visibility and storage usage with Hugging Face.

#### Storage Bucket (recommended)

For file transfers, enter the S3 credentials generated on Hugging Face (**Access Key ID** and **Secret Access Key**). Enable **Quota Limit** to pause uploads when this channel reaches the configured threshold.

#### Dataset

Large files upload directly via LFS. **Active files** in Channel Details shows the total size of the files currently on the `main` branch.

::: warning Clear history
Previous versions can still take up space after you delete a file. **Clear history** in the channel details keeps the current files and permanently removes all previous versions on the repository’s `main` branch. Other branches may still use storage. [Storage usage](https://huggingface.co/docs/hub/storage-limits) updates within 36 hours.
:::

### Configure WebDAV Channel {#webdav-channel}

WebDAV works with services such as Nextcloud, Alist and Nutstore. Prepare an accessible WebDAV service URL and the username and password it requires. If files should be accessed directly, also prepare a public HTTP/CDN URL.

- **Channel Name**: Custom name
- **WebDAV Base URL**: Full URL of the WebDAV service (e.g., `https://dav.example.com/remote.php/dav/files/user/imgbed/`)
- **Username**: (Optional) WebDAV authentication username
- **Password**: (Optional) WebDAV authentication password
- **Public Access URL**: (Optional) Public HTTP/CDN address. When configured, the server can read files directly from this URL
- **Custom Headers**: (Optional) Additional HTTP headers in JSON object format (e.g., `{"X-Api-Key":"value"}`)
- **Auto Create Directory**: Automatically create parent directories before uploading files, enabled by default

::: tip Note
If your WebDAV service provides a separate public HTTP/CDN URL, enter it as **Public Access URL**. Otherwise, the image bed reads files through the WebDAV URL, and external access depends on the provider's permissions.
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

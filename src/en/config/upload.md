---
outline: [2, 3]
pageClass: upload-settings-doc
---

# Upload Settings

Go to "System Settings" → "Upload Settings" in the admin panel to manage storage channels, restrict upload formats and set file expiry.

## Upload Channel Management

You only need one storage channel to start. Docker and manual deployments include local storage, so you can upload files right away.

| Channel | When to use it |
| --- | --- |
| [✈️ Telegram](#telegram) | Store images and small files for free |
| [🪣 Cloudflare R2](#r2) | Bind a bucket to Pages or Workers, or use local storage on your server |
| [🔗 S3](#s3) | Connect an S3-compatible service or multiple R2 buckets |
| [💬 Discord](#discord) | Store small files in a Discord text channel |
| [🤗 Hugging Face](#huggingface) | Store images and larger files in a bucket or dataset repository |
| [🌐 WebDAV](#webdav-channel) | Connect a cloud drive or NAS that supports WebDAV |

### Common settings

For channels other than R2, select "Add Channel", choose a channel type, fill in the fields below and select "Confirm Add". Upload an image and open the returned link to check your setup.

- **Channel Name** links uploaded files to their storage channel. Names must be unique within each type and cannot be changed later. Use only Chinese characters, English letters, digits, underscores and hyphens.
- **Load Balance** distributes uploads across available channels of the same type. When off, uploads use the first available channel. A specified channel name takes priority.
- **Quota Limit** is available for R2, S3, Hugging Face Storage Bucket and WebDAV. Calculate existing usage when you first enable it. For R2, edit the channel to enable it.
  - **Quota Limit (GB)** sets the capacity allocated to the channel.
  - **Disable Threshold (%)** pauses uploads to the channel at the specified percentage. For example, a 10 GB quota with a 95% threshold pauses uploads at 9.5 GB.

### ✈️ Configure Telegram Channel {#telegram}

Telegram uses a bot to send files to a channel.

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | Choose a name, such as `tg-images` |
| Bot Token | Send `/newbot` to [@BotFather](https://t.me/BotFather), follow the prompts and copy the token |
| Chat ID | Create a channel, make the bot an administrator and grant it permission to post messages.<br>Post a test message in the channel and forward it to [@VersaToolsBot](https://t.me/VersaToolsBot). Copy the channel ID, including the leading `-`, e.g. `-1001234567890` |
| Proxy Domain | Optional. If the server cannot reach the Telegram API, enter the proxy domain without the protocol |

::: tip Proxy configuration
Deploy a proxy Worker in [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) and enter its domain in "Proxy Domain".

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

Your deployment provides the R2 channel automatically. You cannot add it manually in the admin panel.

| Deployment | Configuration |
| --- | --- |
| Cloudflare Pages | Create a bucket in [R2 Object Storage](https://dash.cloudflare.com/?to=/:account/r2/overview). Open your Pages project in [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages). Under "Settings" → "Bindings", bind the bucket as `img_r2`, save and redeploy |
| Cloudflare Workers | Create a bucket in [R2 Object Storage](https://dash.cloudflare.com/?to=/:account/r2/overview). Set `R2_BUCKET_NAME` to the bucket name in [GitHub Secrets](/en/deployment/worker#github-secrets) and redeploy |
| EdgeOne Makers | Add R2 through its [S3-compatible API](#s3). Native R2 bindings are unavailable |
| Docker / manual deployment | Files are stored locally in `data/r2`. You do not need a Cloudflare bucket |

::: tip Public Access URL (optional)
For direct access to files in Cloudflare R2, [connect a custom domain or enable the public development URL](https://developers.cloudflare.com/r2/buckets/public-buckets/) under the bucket's "Settings". Edit the R2 channel and enter the full URL in "Public Access URL".
:::

::: warning Free tier
The [Cloudflare R2 free tier](https://developers.cloudflare.com/r2/pricing/) includes 10 GB of Standard storage, 1 million Class A operations (writes and listings) and 10 million Class B operations (reads) each month. Deletions and egress are free.
:::

### 🔗 Configure S3 Channel {#s3}

The S3 channel connects to Amazon S3 and S3-compatible object storage services.

#### Supported providers

| Provider | Bucket, region and access keys |
| --- | --- |
| Amazon S3 | Find the bucket region in the [S3 console](https://console.aws.amazon.com/s3/buckets) and look up its [endpoint](https://docs.aws.amazon.com/general/latest/gr/s3.html)<br>Create an access key under "Security credentials" for an [IAM user](https://console.aws.amazon.com/iam/home#/users) |
| Qiniu Cloud | Check the region in [Kodo](https://portal.qiniu.com/kodo/bucket) and look up the [region ID and S3 endpoint](https://developer.qiniu.com/products/kodo/development-guidelines/aws-s3-compatible/0-s3-access-domainname)<br>Get the AccessKey and SecretKey from [Key management](https://portal.qiniu.com/developer/user/key) |
| Upyun | Find the service name in [Cloud Storage](https://console.upyun.com/services/file/). Use `https://s3.api.upyun.com`<br>Edit the authorized [operator](https://console.upyun.com/account/operators/) to get the [S3 credentials](https://help.upyun.com/knowledge-base/aws-s3兼容/) |
| Backblaze B2 | Find the endpoint and region in [Buckets](https://secure.backblaze.com/b2_buckets.htm) (see the example below).<br>Create a key in [Application Keys](https://secure.backblaze.com/app_keys.htm). Use `keyID` as the access key ID and `applicationKey` as the secret |
| Cloudflare R2 | Find the S3 API URL in [R2 Overview](https://dash.cloudflare.com/?to=/:account/r2/overview). Use `auto` for the region<br>Under "API Tokens" → "Manage", [create a read/write token](https://developers.cloudflare.com/r2/api/tokens/) and copy both S3 credentials |
| MinIO | Find the bucket in your console. Use your server's S3 API URL and region<br>Create an access key in your console or ask your administrator |

Compatibility with other S3 providers is not guaranteed.

#### Channel settings

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | Choose a name, such as `s3-images` |
| Endpoint | Full S3 service URL without the bucket name, e.g. `https://s3.us-east-005.backblazeb2.com` |
| CDN Domain | Optional. Enter the full URL, e.g. `https://cdn.example.com`. File reads try this URL first |
| Custom User-Agent | Optional. Enter the client identifier if required by your provider |
| Bucket Name | Create or select a bucket in the provider's console and enter its name |
| Bucket Region | Enter the region ID, e.g. `us-east-005`. Keep `auto` if the provider does not specify a region |
| Access Key ID | Enter the ID of a key that can read, write and delete files in the bucket |
| Secret Access Key | Enter the matching secret. Save it when you create the key |
| Path Style | Enable this for services that require the bucket name in the URL path, such as OpenList's S3 mapping |

### 💬 Configure Discord Channel {#discord}

The image bed uses a Discord bot to send files as attachments to a text channel. You don't need to run a separate bot program.

1. **Create an app.** Select "New Application" in the [Discord Developer Portal](https://discord.com/developers/applications). Discord automatically creates and enables a bot for the new app.
2. **Get the bot token.** Open the app's [Bot page](https://discord.com/developers/applications/select/bot) from the sidebar. Under "Token", select "Reset Token", then copy and securely store the token. If you already have a token, reuse it. Resetting it invalidates the old one.
3. **Set permissions.** Open [Installation](https://discord.com/developers/applications/select/installation), enable "Guild Install" and select "Discord Provided Link" under "Install Link". Under "Default Install Settings" → "Guild Install", add `bot` to "Scopes". Select the following permissions and save your changes.
   - "View Channels"
   - "Send Messages"
   - "Attach Files"
   - "Read Message History" to retrieve attachment URLs for uploaded files
4. **Invite the bot.** Copy and open the URL under "Install Link", choose your server and authorize the bot.
5. **Choose a storage channel.** Create or select a text channel on the server and make sure the bot has the permissions listed in step 3 for that channel. In [Discord](https://discord.com/channels/@me), enable "Developer Mode" under "User Settings" → "Advanced". Right-click the channel and select "Copy Channel ID".

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | Choose a name, such as `discord-images` |
| Bot Token | Enter the bot token from step 2 |
| Channel ID | Enter the text channel ID from step 5 |
| Proxy Domain | Optional. Enter the domain without the protocol to proxy uploads, downloads and deletions |
| Nitro Member | The default limit is 10 MB per attachment. Enable only if the target channel supports 25 MB attachments |

::: tip Proxy configuration
Use a trusted proxy because it receives your Bot Token. Deploy the following Worker in [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) to forward both Discord API and attachment requests.

<details>
<summary>View a Cloudflare Worker proxy example</summary>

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

::: warning Rate limits
Discord API rate limits make this channel unsuitable for large numbers of concurrent uploads.
:::

### 🤗 Configure a Hugging Face Channel {#huggingface}

[Storage Buckets](https://huggingface.co/docs/hub/storage-buckets) use S3 for everyday file storage. [Dataset repositories](https://huggingface.co/docs/hub/datasets) keep a history of file versions. You cannot switch storage types after saving the channel.

#### Storage Bucket (recommended)

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | Choose a name, such as `hf-images` |
| Storage type | Select "Storage Bucket" |
| Bucket Name | Enter the full name, e.g. `username/photos`. For an organization, use its name in place of the username. The first upload creates the bucket if it does not exist |
| Access Token | Create a token with write access in [Access Tokens](https://huggingface.co/settings/tokens) to create buckets, change visibility and check usage |
| Access Key ID | In [Access Tokens](https://huggingface.co/settings/tokens), open the edit menu to the right of that token and select "Generate S3 credentials". Copy the access key ID linked to the token |
| Secret Access Key | Save the secret shown once alongside the access key ID. The pair is used to upload, read and delete files |
| Create as private | On by default. Turn it off when connecting an existing public bucket |
| Private | Editing this setting also updates visibility on Hugging Face when you save |

#### Dataset

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | Choose a name, such as `hf-dataset` |
| Storage type | Select "Dataset" |
| Repository Name | Enter the full name, e.g. `username/photos`. The first upload creates the repository if it does not exist |
| Access Token | Create a token with write access in [Access Tokens](https://huggingface.co/settings/tokens) to create repositories, change visibility and upload files |
| Create as private | On by default. Turn it off when connecting an existing public repository |
| Private | Editing this setting also updates visibility on Hugging Face when you save |

::: warning Clear history
For Dataset storage, previous versions can still take up space after deletion. "Clear history" in Channel Details keeps the current files and removes the history on `main`. Other branches may still use storage, and usage statistics update with a delay.
:::

### 🌐 Configure WebDAV Channel {#webdav-channel}

WebDAV uploads files to an existing cloud drive or NAS.

| Field | How to get it or what to enter |
| --- | --- |
| Channel Name | Choose a name, such as `webdav-images` |
| WebDAV Base URL | Enter the WebDAV URL of an existing folder, e.g. `https://example.com/dav/images/` |
| Username | WebDAV username, if required |
| Password | WebDAV password or app password, if required |
| Public Access URL | Optional. Enter the full public URL of the same folder. File reads try this URL first |
| Custom Headers | Optional. Enter a JSON object, e.g. `{"X-Api-Key":"value"}` |
| Auto Create Directories | On by default. Creates subfolders under the base URL when uploading |

## Upload Format Restrictions {#upload-formats}

Restrict uploads by file extension. This is off by default. Enable it, choose a mode and formats, then click "Save".

- **Whitelist** allows only the selected formats. Select at least one.
- **Blacklist** blocks the selected formats.
- **Common format groups** add images, videos, audio, documents or archives in bulk.
- Under "Allowed formats" or "Blocked formats", select or enter up to 200 extensions, e.g. `jpg`, `pdf` or `tar.gz`. Matching is case-insensitive.

::: tip How the rules apply
- The upload page and API follow the same rules. Existing files remain accessible and can still be renamed.
- Files without an extension are blocked in whitelist mode and allowed in blacklist mode.
- If the upload page converts a file to WebP, the `webp` rule applies.
:::

## File Expiry {#file-expiry}

File expiry automatically removes temporary files and is off by default. Expired files become inaccessible through the image bed immediately. Cleanup deletes them later.

- **Enable** applies to future uploads. Turning it off leaves existing expiry times unchanged.
- **Let uploaders choose**: When enabled, the upload page and API accept only the expiry options listed below. Otherwise, the default applies to all uploads.
- Under "Available options", enter a duration such as `12h` (12 hours), `7d` (7 days) or `forever` (no expiry). Press Enter to add each option. You can set up to 20 options, with a maximum duration of 3650 days.
- **Default expiry** applies when the uploader makes no choice. Select a duration or type a new one and press Enter to add it to the available options.

Click "Save" to apply changes. Before a file expires, an administrator can change its expiry or choose "Never" in the file details.

### Cleanup {#expiry-cleanup}

Files become eligible for cleanup 5 minutes after expiry. Click "Clean up now" to delete a batch, and click again if files remain. "Expired, awaiting cleanup" shows the number currently eligible for cleanup; this is an estimate with KV storage.

| Deployment | Automatic cleanup setup |
| --- | --- |
| Workers | Cleanup runs every 30 minutes by default. Workers using KV also merge the file index. Redeploy after changing the [`MAINTENANCE_CRON`](./environment) repository secret |
| Node.js / Docker | Cleanup runs every 30 minutes by default. Set [`MAINTENANCE_CRON`](./environment) to change the schedule or use `off` to disable it |
| EdgeOne Makers | One batch runs daily at 02:00 UTC by default. Set the [`MAINTENANCE_CRON`](./environment) repository secret to `off` to disable cleanup, then redeploy |
| Cloudflare Pages | No scheduled tasks. With file expiry enabled, opening File Management or System Status can trigger cleanup. You can also click "Clean up now" |

::: tip Usage notes
- Share the image bed link if access must expire on time. Public storage links may still work until cleanup, and browsers may display cached copies.
- For Telegram and external links, cleanup removes only the image bed record. The remote file remains.
- Files uploaded through the image bed's WebDAV service do not expire.
:::

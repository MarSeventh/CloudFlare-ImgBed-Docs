# Configuration Guide

This section details the various configuration options and custom settings for CloudFlare ImgBed.

## 🗂️ Upload Settings {#🗂️-storage-channel-configuration}

Upload-related settings are configured in "System Settings" → "Upload Settings" in the admin backend

### Upload Channel Management

#### Configure Telegram Channel

1. Enter "System Settings" → "Upload Settings" from the top left menu
2. Find "Telegram Channel Configuration"
3. Click "Add Channel"
4. Fill in the prepared Token and Chat ID:
   - **Channel Name**: Custom name (e.g., Main Channel)
   - **Bot Token**: Token obtained from @BotFather
   - **Chat ID**: Channel ID (retain the `-` sign if present)
   - **Proxy URL**: (Optional) Custom proxy address for Telegram API requests
   - **Enable Status**: On
5. Click "Save Settings"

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

#### Configure R2 Channel

For server deployment, Cloudflare R2 storage is added by default. The following steps are only for Cloudflare deployment:

1. Bind R2 bucket in project settings:
   - Select "Settings" → "Bindings"
   - Add "R2 bucket"
   - **Variable name**: `img_r2`
   - **R2 bucket**: Select the created bucket

![Configure R2 Channel](/images/deployment/r2-config.png)

2. Configure in admin backend:
   - Enter "System Settings" → "Upload Settings"
   - Configure R2 channel parameters
   - If image review is needed, fill in R2 public access link
::: tip Note
Please note the free tier limits of Cloudflare R2, exceeding which may incur costs.
   ![Note](/images/deployment/r2-free-tier.png)
:::

#### Configure S3 Channel

Fill in the S3 channel configuration in the admin backend:

- **Access Key ID**: Access key ID
- **Secret Access Key**: Secret access key
- **Bucket Name**: Bucket name
- **Endpoint**: Service endpoint (complete URL, e.g., https://s3.us-east-005.backblazeb2.com)
- **PathStyle**: Path style (enable this option for compatibility with older S3 versions)
- **Region**: Storage region (optional)
- **CDN Domain**: (Optional) Custom CDN acceleration domain. The file will firstly read from CDN if configured.

#### Configure Discord Channel

Fill in the Discord channel configuration in the admin backend:

- **Channel Name**: Custom name
- **Bot Token**: Discord Bot Token
- **Channel ID**: Discord Channel ID
- **Is Nitro**: Whether the account is Nitro (Nitro users have 25MB single file limit, regular users have 10MB)
- **Proxy URL**: (Optional) Custom proxy address

#### Configure HuggingFace Channel

Fill in the HuggingFace channel configuration in the admin backend:

- **Channel Name**: Custom name
- **Token**: HuggingFace Access Token (obtain from https://huggingface.co/settings/tokens)
- **Repo**: Repository name (format: username/repo-name, username must be filled correctly, it will automatically create a dataset type repository)
- **Is Private**: Whether the repository is private

::: tip Note
HuggingFace channel supports large file direct upload, suitable for uploading files larger than 20MB. For large files, the system will automatically use LFS protocol for chunked uploads.
:::

#### Configure WebDAV Channel

Fill in the WebDAV channel configuration in the admin backend:

- **Channel Name**: Custom name
- **WebDAV Base URL**: Full URL of the WebDAV service (e.g., `https://dav.example.com/remote.php/dav/files/user/imgbed/`)
- **Username**: (Optional) WebDAV authentication username
- **Password**: (Optional) WebDAV authentication password
- **Public Access URL**: (Optional) Public HTTP/CDN address. When configured, the server can read files directly from this URL
- **Custom Headers**: (Optional) Additional HTTP headers in JSON object format (e.g., `{"X-Api-Key":"value"}`)
- **Auto Create Directory**: Automatically create parent directories before uploading files, enabled by default


### Upload Format Restrictions {#upload-formats}

Enable this setting to control which file extensions can be uploaded. It is off by default.

- **Whitelist**: allow only the selected formats; select at least one before enabling it.
- **Blacklist**: block the selected formats.
- **Formats**: select or enter extensions such as `jpg`, `pdf` or `tar.gz`. Letter case does not matter.
- **Common format groups**: quickly add images, videos, audio, documents or archives, then add or remove individual formats.

Click **Save** to apply your choices. Rejected uploads show a format-not-allowed message; the same rules apply to API uploads. Files without an extension are blocked in whitelist mode and allowed in blacklist mode. If the upload page converts a file to WebP, the `webp` rule applies. Existing files remain available and can still be renamed.

### File Expiry {#file-expiry}

Use file expiry to automatically remove temporary files. It is off by default. When enabled, expired files become inaccessible through the image bed and are deleted during cleanup.

- **Enable**: apply expiry to future uploads; turning it off does not change existing expiry times
- **Available options**: enter a duration and press Enter to add it. Use `h` for hours or `d` for days, such as `12h` or `7d`, and `forever` for no expiry. Up to 3650 days and 20 options are supported
- **Default expiry**: used when the uploader makes no choice or is not allowed to choose; select from the list or enter a duration such as `6h` or `15d` and press Enter. New durations are automatically added to the available options
- **Let uploaders choose**: allow uploaders to select an available option; when off, the default always applies

Click "Save" after configuring these options. When choosing is allowed, uploaders can select an expiry in the upload settings dialog. Administrators can also change the expiry or choose "Never expire" in file details before a file expires.

#### Cleanup

Files become eligible for cleanup 5 minutes after expiry. Click "Clean up now" to delete a batch, and click again if files remain. "Expired, awaiting cleanup" shows the number currently eligible for cleanup; this is an estimate with KV storage.

| Deployment | Automatic cleanup setup |
| --- | --- |
| Workers | Set the `EXPIRY_CLEANUP_CRON` repository secret, for example `*/30 * * * *` for every 30 minutes, then redeploy |
| Node / Docker | Runs every 10 minutes by default; set `EXPIRY_CLEANUP_INTERVAL_MINUTES` to change the interval in minutes, or `0` to disable it |
| Pages | Opening file management triggers cleanup while file expiry is enabled; there is no scheduled task, and "Clean up now" is also available |

::: tip Usage notes
- To keep a file, make it permanent before it expires; disabling the feature does not cancel existing expiry times
- For files that must expire on time, set expiry when uploading and share the image bed link. Public storage links remain accessible until cleanup, and browsers may still display cached copies
- Telegram and external-link channels only remove the image bed record, not the remote file; uploads through the image bed's WebDAV service do not receive an expiry
:::

## 🔒 Security Settings

Security-related settings are configured in "System Settings" → "Security Settings" in the admin backend

### Authentication Management

- User Authentication: Used for web user login and API authentication
- Admin Authentication: Admin username and password for accessing the admin backend

### Upload Management

#### Image Moderation

The moderation channels support both nsfwjs and moderatecontent.com. Please configure it yourself by following the steps below.

##### 1.moderatecontent.com

- Visit [ModerateContent](https://moderatecontent.com/)

- Register and obtain a free API Key (currently free registration is no longer supported)

- Enter the API Key in the management console under "System Settings" → "Security Settings"

##### 2.nsfwjs

Deploy the nsfwjs moderation service using Docker:
```bash
# Example command
docker run -d -p 127.0.0.1:5000:5000/tcp \
  --env PORT=5000 \
  --restart=always \
  eugencepoi/nsfw_api:latest
```
Enter the moderation service address in the management console under "System Settings" → "Security Settings", e.g., https://nsfwjs.your.domain

#### IP Geolocation Query

IP Geolocation Query calls a third-party IP information API during file upload and writes the query result to the file metadata field `UploadAddress`. Configure it in "System Settings" → "Security Settings" → "Upload Management" in the admin backend.

Currently, the only supported query channel is `Custom API`.

##### Custom API Configuration

- **Enable Query**: When enabled, uploads request the custom API according to the configuration. When disabled, `UploadAddress` is saved as `未知`.
- **API Path**: The custom API URL, for example `https://api.example.com/ip`.
- **Query Parameters**: Add request parameter names and values as a list. Parameter values support the `{ip}` placeholder, which is replaced with the actual upload IP.
  - Example: parameter name `ip`, parameter value `{ip}`; the final request becomes `https://api.example.com/ip?ip=1.2.3.4`.
- **Response Fields**: Configure JSON response field paths as a list, for example `country.name` and `city`.
  - The final display text is joined in field order, separated by `，`.
  - Dot paths and array indexes are supported, for example `location.country.name` and `items[0].city`.

##### Response Example

Assume the custom API returns:

```json
{
  "country": {
    "name": "China"
  },
  "city": "Shenzhen"
}
```

Configure response fields as:

```text
country.name
city
```

The final value written to `UploadAddress` is:

```text
China，Shenzhen
```

If response fields are not configured, the API returns non-JSON content, field extraction fails, or the request fails, `UploadAddress` is saved as `未知`.

### Access Management

- Domain Filtering
  - Allowed Domains: List of domains allowed to access (leave empty to allow all domains, otherwise manually add the image hosting's own domain)
- Whitelist Mode: When enabled, only files added to the whitelist can be accessed
- Image Resizing
  - **Enable**: Disabled by default. When enabled, the [Read API](/en/api/file) can process images using the `width`, `height`, and `fit` parameters
  - **Allowed Sizes**: Leave empty to allow any valid dimensions, or enter comma-separated combinations such as `320xauto,autox480,1280x720`. Here, `auto` leaves that dimension unrestricted, while numeric dimensions must be from `1` to `4096`

::: warning Notice
Cloudflare Pages deployments must also enable image transformations in the Cloudflare Dashboard under **Build → Media → Images → Transformations**. URL-based image transformations do not support `pages.dev` domains; bind a custom domain managed by Cloudflare to the Pages project before using this feature.
:::

- Session Security Policy
  - **Secure Mode**: When enabled, the Session Cookie will include the `Secure` attribute and only be transmitted over HTTPS connections. Make sure your site has HTTPS enabled, otherwise the browser will not send the Cookie and login will fail. Disabled by default.
  - **User Session Max Age**: How long a user session remains valid after login, in days, minimum 1, default `14` days.
  - **Admin Session Max Age**: How long an admin session remains valid after login, in days, minimum 1, default `14` days.

## 🌐 Web Settings

Frontend web-related settings are configured in "System Settings" → "Web Settings" in the admin backend

### Global Settings

- **Site Title**: The name shown in the browser tab and page title. Example: `Sanyue ImgHub`.
- **Site Icon**: The browser tab icon URL. Use a publicly accessible image URL.
- **Default Language**: The website default used when the user has no persisted language preference. Options are “简体中文” and English, with Simplified Chinese as the default. On page entry, the locale is initialized in this order: persisted user preference → website default → Simplified Chinese.
- **Site Name**: The image hosting name shown on frontend pages. Example: `Sanyue ImgHub`.
- **Site Logo**: The logo image URL shown on frontend pages. A transparent PNG or WebP is recommended.
- **Logo Link**: The URL opened when clicking the logo. Leave empty to use the default GitHub link. Example: `https://example.com`.
- **Enable Background Image**: Controls whether background images are loaded across all pages. Enabled by default. After disabling and saving, pages use a solid-color background on the next reload; background sources are still configured by the background options under Client Settings and Admin Settings.
- **Background Interval**: Background carousel interval in milliseconds. Default `3000`; use `10000` for 10 seconds.
- **Background Opacity**: Background image opacity. Use a decimal between `0` and `1`. Default `1`; example `0.8`.
- **[Frontend asset CDN](./asset-cdn)**: Serve scripts, stylesheets, fonts and bundled images through a CDN without changing links to uploaded files.
- **Default URL Prefix**: Used to generate default file access links and the `publicUrl` field in successful Upload API responses. It only affects displayed links and returned API links, and does not change the actual file access path. This is useful for scenarios such as CDN acceleration; make sure the custom prefix is accessible. Example: `https://img.example.com/file/`; leave empty to use the current site domain.

### Client Settings

- **Announcement**: Announcement shown on the upload page. HTML tags are supported. Example: `<b>Maintenance</b>: scheduled at 23:00 tonight`.
- **Directory Suggestions**: Controls whether the upload page shows the directory tree picker. When enabled, users can visually select the target folder instead of typing the path manually.
- **Default Channel Type**: The storage channel type selected by default on the upload page. Supports Telegram, Cloudflare R2, S3, Discord, HuggingFace, and WebDAV.
- **Default Channel Name**: When multiple channels exist under the selected channel type, specify which channel name should be used by default. Select the default channel type first.
- **Default Upload Directory**: The default upload directory. Use a valid path starting with `/` and avoid special characters. Leave empty for the root directory. Example: `/images/wallpaper`.
- **Default Naming**: The default file naming mode on the upload page. Options are Default, Prefix Only, Original Name, and Short Link.
- **Default Convert to WebP**: When enabled, images are converted to WebP in the browser before upload to reduce file size.
- **Default Compression**: When enabled, browser-side compression is used by default for image uploads.
- **Default Compress Threshold**: Images larger than this value are compressed automatically, in MB, range `1-20`. Default `5`.
- **Default Compress Target**: Target size after compression, in MB, range `0.5` to the compression threshold. Default `4`.
- **Login Background**: User login page background. Enter `bing` to use Bing wallpaper rotation, or a JSON image array for custom rotation, e.g. `["https://example.com/1.jpg","https://example.com/2.jpg"]`; use one image for a fixed background, e.g. `["https://example.com/1.jpg"]`.
- **Upload Background**: Upload page background. Uses the same format as Login Background.
- **Footer Portal Link**: The footer portal destination, such as a personal blog, homepage, or project URL. Example: `https://blog.example.com`.
- **Hide Footer**: When enabled, hides the frontend footer. Disabled by default.

### Admin Settings

- **Login Background**: Admin login page background. Uses the same format as the client Login Background.
- **Admin Background**: Admin dashboard background. Uses the same format as the client Login Background.

## 🤖 AI Settings {#ai-settings}

Configure AI capabilities in the admin backend under **System Settings → AI Settings**.

### Configure the Encryption Secret

Before first use, set `AI_CONFIG_SECRET` in the deployment environment to a **random secret of at least 32 characters** to encrypt stored provider API Keys.

::: warning Keep the secret safe
Keep `AI_CONFIG_SECRET` fixed and back it up separately from the database; if it is changed or lost, saved provider API Keys cannot be decrypted. Do not commit real secrets to the repository!
:::

Deployment options:

- **Cloudflare Pages**: Add `AI_CONFIG_SECRET` as a secret under the project's **Settings → Variables and Secrets**. Configure the production or preview environment you use, then redeploy.
- **Cloudflare Workers**: Add `AI_CONFIG_SECRET` to the `WORKER_VARS` GitHub Secret with your secret in `value` and `type: "secret"`, then run deployment again. See [WORKER_VARS Format](/en/deployment/worker#worker-vars) for the format and examples.
- **Docker**: Uncomment the reserved field in `docker-compose.yml` and supply your secret.

### General Settings

| Setting | Description | Default / Range |
|---------|-------------|-----------------|
| Enable AI | Main switch for AI capabilities | Off by default |
| Provider timeout (ms) | Maximum wait for a single model call | `20000`, range `1000–20000` |
| Maximum images per batch | Maximum images per recognition request; the frontend splits larger selections into batches | `3`, range `1–3` |
| Concurrent model calls | Simultaneous model calls within each recognition request | `2`, range `1–2` |

#### Providers

Click **Add provider** and complete the dialog:

- **Name**: A name to distinguish the provider.
- **Protocol**: Currently `OpenAI compatible (chat)`.
- **Base URL**: Enter the API base address, such as `https://api.example.com/v1`. The server appends `/chat/completions`. Public HTTPS addresses are required by default; credentials, query parameters, and fragments are not allowed.
- **API Key**: Enter the provider key, which is encrypted using `AI_CONFIG_SECRET` when saved. Leave this field blank while editing to preserve the existing key; select **Delete saved Key** to remove it.
- **Enable provider**: Disabled providers' models cannot be used for recognition or connection tests.

Up to 8 providers can be configured. Remove or reassign a provider's models before deleting the provider.

#### Models

Click **Add model**, select a provider, and enter the **Model identifier** supplied by that provider. Available options:

| Setting | Description |
|---------|-------------|
| Supports images | Required for image tag recognition; verify that the provider actually accepts image requests for this model |
| Structured output | **Prompt constraints**: Request JSON through instructions for broader compatibility. **Native JSON object**: Enable the API's native JSON object mode, which requires provider and model support |
| Maximum output tokens | Limit response length; default `256`, range `64–2048` |

Up to 16 models can be configured. **Test connection** on a model card tests text calls only and does not prove image input is available.

### Prompt Management

Edit **Image tag recognition prompt** or restore the built-in prompt. Supported variables:

| Variable | Purpose |
|----------|---------|
| `{language}` | Tag language |
| `{maxTags}` | Maximum tags per image |
| `{preferredTags}` | Preferred tag vocabulary |

### Image Tag Recognition

- **Enable recognition**: The main switch for image tag recognition; Enable AI must also be on.
- **Automatically tag uploads**: Off by default; both AI and image tag recognition must be enabled. After a web or API upload succeeds, the server sends the original image to the selected model in the background and appends recognized tags to existing tags. The upload response does not wait for recognition. Tags remain unchanged if reading or recognition fails, or if no tags are returned.
- **Model**: Select an available image model; options show both the model identifier and provider.
- **Tag language**: Simplified Chinese or English; defaults to Simplified Chinese.
- **Maximum tags per image**: Default `6`, range `1–10`.
- **Preferred tags**: Separate with English commas `,`, Chinese commas `，`, or newlines, up to 100 tags. The model considers relevant vocabulary but is not guaranteed to use it every time.

::: tip Image and runtime limits
JPEG, PNG, WebP, AVIF, and GIF are supported, with an original-file limit of 20 MiB. SVG and non-image files are unsupported. Manual recognition uses a browser-generated preview, taking the first decoded frame for GIF. Automatic recognition sends the original image, so format and animation support depend on the model provider.

Automatic tagging supports ordinary, chunked and direct uploads through R2, S3, Telegram, Discord, HuggingFace and WebDAV, without requiring public image links. The External channel and files over the size limit are excluded from automatic recognition.

Each recognition request has a processing deadline of at most 25 seconds. Automatic recognition shares this deadline between reading the original and calling the model. Manual recognition allows at most 3 images per batch and 2 concurrent calls; these batch limits do not cap site-wide automatic tagging concurrency. Background tasks remain subject to the deployment platform's CPU, memory and task duration limits, and completion also depends on model latency.
:::

## 🛠️ Other Settings
Other setting items are configured in "System Settings" → "Other Settings" in the admin backend

### Remote Telemetry
This helps developers capture and locate bugs, but may collect information such as access links and domain names during the process. If you don't want to disclose such information to project developers, please disable this feature in the admin backend.

### Random Image API
- Directory: Directories with random image permissions, default is root directory, multiple directories separated by commas; all directories use absolute paths, e.g., `/img/cover`, indicating that files in this directory and all its subdirectories can be accessed by the random image API.

### Visitor Gallery
Allows unauthenticated users to access files in specified directories, useful for creating public galleries or album displays.
- Enable Public Browse: Turn on or off the public browse feature
- Allowed Directories: Directories with public access permissions, multiple directories separated by commas; all directories use absolute paths (either start with `/` or not), e.g., `/img/gallery,/img/wallpapers`

::: tip Note
Once enabled, users can access the public gallery via the `/browse/directory-name` path, e.g., `/browse/img/gallery`
:::

### CloudFlare API Token
Under normal circumstances, due to the existence of CloudFlare CDN cache, operations such as deletion, blacklisting, and whitelisting in the admin backend will not take effect immediately and need to wait until the cache expires. To make operations take effect immediately, it is recommended to set this item as follows:
- `CF_ZONE_ID`: Cloudflare Zone ID of the bound domain
![How to get](/images/deployment/cf-zone-id.png)
- `CF_EMAIL`: Cloudflare account email
- `CF_API_KEY`: Cloudflare Global API Key
![How to get](/images/deployment/cf-api-key.png)

### WebDAV
WebDAV service related settings, detailed introduction and usage methods can be found in the [API documentation](../api/webdav.md).
- Enable WebDAV Service: Turn on or off the WebDAV service
- Username: WebDAV login username
- Password: WebDAV login password
- Upload Channel: Storage channel used when uploading files via WebDAV, supports Telegram, Cloudflare R2, S3, Discord, HuggingFace, WebDAV
- Channel Name: When the selected upload channel has multiple configurations, specify which channel name to use for uploading

## 🔧 Environment Variables List

::: warning Note
The legacy business environment variables listed below were deprecated after v2.0; configure them in the admin backend. `AI_CONFIG_SECRET` and the [cleanup settings](#file-expiry) above still require deployment environment variables or repository secrets.
:::

### Basic Authentication Configuration

| Variable Name | Type | Required | Description | Example Value |
|--------------|------|----------|-------------|---------------|
| `BASIC_USER` | string | No | Admin username | `admin` |
| `BASIC_PASS` | string | No | Admin password | `your_secure_password` |
| `AUTH_CODE` | string | No | Upload authentication code | `your_auth_code` |

### Storage Channel Configuration

#### Telegram Channel

| Variable Name | Type | Required | Description | Example Value |
|--------------|------|----------|-------------|---------------|
| `TG_BOT_TOKEN` | string | Yes | Telegram Bot Token | `123456789:ABCdefGHI...` |
| `TG_CHAT_ID` | string | Yes | Telegram Channel ID | `-1001234567890` |

### Feature Switch Configuration

| Variable Name | Type | Default | Description |
|--------------|------|---------|-------------|
| `AllowRandom` | boolean | `false` | Enable random image API |
| `WhiteList_Mode` | boolean | `false` | Enable whitelist mode |
| `disable_telemetry` | boolean | `false` | Disable telemetry data |
| `sampleRate` | number | `1` | Sentry performance tracing sample rate, from `0` to `1`; invalid values fall back to `1` |

### Security Configuration

| Variable Name | Type | Description | Example Value |
|--------------|------|-------------|---------------|
| `ALLOWED_DOMAINS` | string | List of domains allowed to access | `domain1.com,domain2.com` |
| `ModerateContentApiKey` | string | Image content review API Key | `your_api_key` |

### CDN Cache Configuration

| Variable Name | Type | Description | Purpose |
|--------------|------|-------------|---------|
| `CF_ZONE_ID` | string | Cloudflare Zone ID | Automatically clear CDN cache |
| `CF_EMAIL` | string | Cloudflare account email | Automatically clear CDN cache |
| `CF_API_KEY` | string | Cloudflare Global API Key | Automatically clear CDN cache |

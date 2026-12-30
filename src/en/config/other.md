---
outline: [2, 3]
---

# Other Settings

Go to "System Settings" → "Other Settings" to manage telemetry, Cloudflare cache purges, the random image API, public galleries and WebDAV.

## Remote Telemetry {#telemetry}

Telemetry helps developers diagnose errors. Reports may include your domain, the URLs visitors access, and uploaders’ IP addresses and locations. Turn this off if you prefer not to share that information.

Turning off [Record Upload IP](./security#upload-ip) also stops telemetry for upload requests.

## Cloudflare API Token {#cloudflare}

If you cache files on a Pages custom domain, enter the credentials below so ImgBed can purge the CDN cache when you delete a file, change its access rules, or move its expiration date earlier. Workers Cache, enabled by default on Workers, purges files without these credentials.

- **Zone ID** (`CF_ZONE_ID`) for the domain connected to your site
- **Account Email** (`CF_EMAIL`) for your Cloudflare account
- **API Key** (`CF_API_KEY`), your Cloudflare Global API Key

![Where to find the Zone ID](/images/deployment/cf-zone-id.png)
![Where to find the Global API Key](/images/deployment/cf-api-key.png)

## Random Image API {#random}

Enable the [Random Image API](/en/api/random) and specify which directories it can read. The default is the root directory. Use absolute paths separated by commas. For example, `/img/cover` includes files in that directory and its subdirectories.

## Public Gallery

Enable public browsing to let visitors view images without signing in. In "Open Directory", list paths separated by commas, such as `img/gallery,img/wallpapers`. The leading slash is optional. Visitors can open the first gallery at `/browse/img/gallery`.

## WebDAV

Enable the [WebDAV service](/en/api/webdav) to manage files in your image bed from a WebDAV client.

- **Username** and **Password** are the credentials for your WebDAV client.
- **Upload Channel** determines where to store new files. You can use Telegram, Cloudflare R2, S3, Discord, HuggingFace or WebDAV.
- **Specified Channel** lets you choose a particular channel when you have several of the same type.

To store uploads on an external WebDAV server, add a [WebDAV channel](./upload#webdav-channel) in Upload Settings.

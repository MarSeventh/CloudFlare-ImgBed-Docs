---
outline: [2, 3]
---

# Page Settings

Go to **System Settings → Page Settings** to customize your site, set upload defaults and choose backgrounds for the upload page and admin panel.

## Global Settings {#global}

- **Site Title**: The name shown in the browser tab and page title. Example: `Sanyue ImgHub`.
- **Site Icon**: The browser tab icon URL. Use a publicly accessible image URL.
- **Default Language**: Choose Simplified Chinese (the default) or English. Visitors who have already selected a language keep their preference.
- **Site Name**: The image hosting name shown on frontend pages. Example: `Sanyue ImgHub`.
- **Site Logo**: The logo image URL shown on frontend pages. A transparent PNG or WebP is recommended.
- **Logo Link**: The URL opened when clicking the logo. Leave empty to use the default GitHub link. Example: `https://example.com`.
- **Enable Background Image**: Controls whether background images are loaded across all pages. Enabled by default. After disabling and saving, pages use a solid-color background on the next reload; background sources are still configured by the background options under Client Settings and Admin Settings.
- **Background Interval**: Background carousel interval in milliseconds. Default `3000`; use `10000` for 10 seconds.
- **Background Opacity**: Background image opacity. Use a decimal between `0` and `1`. Default `1`; example `0.8`.
- **Default URL Prefix**: Sets the prefix for displayed file links and the `publicUrl` returned by the [Upload API](/en/api/upload). Leave it empty to use the current site domain. If you enter a custom prefix such as `https://img.example.com/file/`, make sure it serves your files.

### Frontend asset CDN {#asset-cdn}

A CDN can speed up the upload page and admin panel by serving scripts, stylesheets, fonts and bundled images. Uploaded files and their links are unaffected.

The CDN is off by default. Turn on **Frontend asset CDN**, choose a **CDN provider**, then save and reload the page.

![Frontend asset CDN switch and provider options](/images/deployment/asset-cdn-settings-en.png)

| Provider | When to use it |
| --- | --- |
| [jsDelivr](https://www.jsdelivr.com/) | The default provider automatically selects a route for each visitor. |
| [JSDMirror](https://github.com/jsdmirror/JSDMirror) | Try this third-party mirror if your visitors find jsDelivr slow. See its [availability policy](https://github.com/jsdmirror/JSDMirror/blob/main/SLA.md). |
| [ZStatic](https://www.zstatic.net/) | Requires an ICP filing. ZStatic serves scripts, stylesheets and fonts. Its [file type restrictions](https://www.zstatic.net/guide/tech/unpkg-supported-filetypes/) mean that bundled images still load from your site. |

#### Deployment requirements {#build-check}

Your deployment's Git commit and frontend files must match an official `cloudflare-imgbed` package on npm.

- **Cloudflare Pages** — For Git deployments, set the build command to `npm run build:info` and the output directory to `frontend-dist`, then redeploy.
- **Cloudflare Workers** — The project's GitHub Actions workflow generates the build manifest automatically.
- **Docker** — The official image includes the build manifest.

If the switch is disabled, hover over the question mark next to it to see why. After an upgrade, your site serves its own assets until the new version passes verification. CDN delivery then resumes automatically.

#### Temporarily bypass the CDN {#local}

If a script or stylesheet fails to load from the CDN, the browser tries your site automatically. To skip the CDN for a single visit, add `?local=1` to the page URL. For example, open `https://example.com/systemConfig?local=1#page` with your own domain to change providers.

## Client Settings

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

## Admin Settings

- **Login Background**: Admin login page background. Uses the same format as the client Login Background.
- **Admin Background**: Admin dashboard background. Uses the same format as the client Login Background.

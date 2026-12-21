# Frontend asset CDN

## When to enable it

If the upload page or admin panel loads slowly, a CDN can serve scripts, stylesheets, fonts and bundled images directly to visitors, reducing bandwidth use on your site. It **does not speed up file uploads or downloads** or change the links to uploaded images.

Go to **System Settings → Page Settings → Global Settings**, turn on **Frontend asset CDN**, select a **CDN provider**, save and reload. The feature is off by default. Turning it off hides the selector while keeping your preference. When disabled, your site keeps its original static asset loading and caching behavior with no extra overhead.

![Page Settings with Frontend asset CDN enabled and the provider menu open, showing jsDelivr (automatic) as the default](/images/deployment/asset-cdn-settings-en.png)

## How it works & upgrade recovery {#build-check}

### Build verification and version pinning
When you enable and save the setting, your deployment checks `frontend-dist/.sanyue-build.json` against the published `cloudflare-imgbed` package. The package version, full Git commit and SHA-256 digest of the frontend files must all match before that version is pinned, preventing a new page from loading outdated scripts. Switching providers keeps the same verified version.

### Preserving opt-in across upgrades
Your CDN preference is stored separately from the verified build pin:
- After upgrading to a new release, your opt-in stays enabled and unrelated page settings saves will not clear it;
- Before the new build is verified against the official package, visitors safely load assets from your own deployment;
- Once background verification confirms the new build matches the official release, CDN delivery resumes automatically without needing to re-enable it manually.

### Automatic fallback and `?local=1` bypass
When active, your deployment injects the CDN config into `index.html` and browsers fetch static assets directly from the CDN:
- If an asset returns `404` / `503`, stalls past the timeout, or returns an empty `200` response that fails to boot the app, the browser automatically falls back to the same-origin file;
- If same-origin assets also fail to load, the loading screen stops animating and shows an error prompt with a Retry button;
- Appending `?local=1` to any page URL (for example `https://your-domain/?local=1` or `https://your-domain/systemConfig?local=1#page`) bypasses the CDN for that request and loads native same-origin assets directly—useful when troubleshooting a blocked CDN route.

## Choosing a provider

“All” refers to JS, CSS, fonts and bundled images. This setting does not route the entry HTML, initial loading animation, API requests, user files or custom external URLs through the CDN.

| Provider | Accelerated assets | When to use it and restrictions |
| --- | --- | --- |
| jsDelivr (automatic) | All | Default route. The [terms of use](https://github.com/jsdelivr/jsdelivr/blob/master/Terms%20of%20Use.md) prohibit using it as an image hosting service. |
| jsDelivr / Fastly, Gcore, TestingCF, Quantil | All | Specific jsDelivr edge routes; pick whichever performs best for your visitors' region. |
| [JSDMirror](https://github.com/jsdmirror/JSDMirror) | All | Try this third-party mirror if jsDelivr is slow in mainland China. [Availability is not guaranteed](https://github.com/jsdmirror/JSDMirror/blob/main/SLA.md). |
| [ZStatic](https://www.zstatic.net/) | All except images<sup><a href="#zstatic-note" aria-label="Note 1: ZStatic asset restrictions">[1]</a></sup> | **An ICP filing is required. Non-compliant sites are prohibited.** |

<strong id="zstatic-note">[1]</strong> ZStatic [does not allow its npm CDN to serve images](https://www.zstatic.net/guide/tech/unpkg-supported-filetypes/). If you choose ZStatic, scripts, stylesheets and fonts load from the CDN, while the logo, backgrounds and other bundled images still load from your site.

## Troubleshooting

::: tip Is the switch disabled or unable to enable?
1. Check whether `frontend-dist/.sanyue-build.json` exists in your deployment:
   - **Cloudflare Pages (Git deployment)**: set the build command to `node .github/workflows/scripts/build-info.mjs --write-manifest` and the output directory to `frontend-dist`.
   - **Cloudflare Workers / official Docker images**: the deployment workflow already generates the build manifest automatically.
2. Make sure the deployment matches a clean official release (forks or builds with uncommitted changes will not match the official package and continue serving local assets).
3. Opening Page Settings checks the npm Registry asynchronously in the background; if your deployment temporarily cannot reach the npm Registry, reload and try again later.
4. If a selected CDN route is unreachable on your network, open `/systemConfig?local=1#page` to load local assets and switch providers or turn the feature off.
:::

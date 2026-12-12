# Frontend asset CDN

## When to enable it

If the upload page or admin panel loads slowly, a CDN can serve scripts, stylesheets, fonts and bundled images directly to visitors, reducing bandwidth use on your site. It **does not speed up file uploads or downloads** or change the links to uploaded images.

Go to **System Settings → Page Settings → Global Settings**, turn on **Frontend asset CDN**, select a **CDN provider**, save and reload. The feature is off by default. Turning it off hides the selector but keeps your preference.

![Page Settings with Frontend asset CDN enabled and the provider menu open, showing jsDelivr (automatic) as the default](/images/deployment/asset-cdn-settings-en.png)

## How it works {#build-check}

In production, saving the setting checks your deployment against the published `cloudflare-imgbed` package. The package version, full Git commit and SHA-256 digest of the frontend files must match before the site pins that version. This prevents a new page from loading outdated scripts. Switching providers keeps the same version.

Your site embeds the CDN address in `index.html`. The browser requests assets directly from the CDN. If an asset fails to load (for example, a `404`, a `503` or a network error), the browser falls back to the same file on your site without reloading the page. If that request also fails, retries stop.

::: tip Is the switch disabled?
Check `frontend-dist/.sanyue-build.json`. If the manifest is missing, the build had uncommitted changes or no matching official version is available, the site serves its own assets.

For Git deployments on Cloudflare Pages, set the build command to `node .github/workflows/scripts/build-info.mjs --write-manifest` and the output directory to `frontend-dist`. The project's Workers deployment workflow and official Docker images already include this step.
:::

## Choosing a provider

“All” refers to JS, CSS, fonts and bundled images. This setting does not route the entry HTML, initial loading animation, API requests, user files or custom external URLs through the CDN.

| Provider | Accelerated assets | When to use it and restrictions |
| --- | --- | --- |
| jsDelivr (automatic) | All | Start with this default route. The [terms of use](https://github.com/jsdelivr/jsdelivr/blob/master/Terms%20of%20Use.md) prohibit using it as an image hosting service. |
| [JSDMirror](https://github.com/jsdmirror/JSDMirror) | All | Try this third-party mirror if the default is slow in mainland China. [Availability is not guaranteed](https://github.com/jsdmirror/JSDMirror/blob/main/SLA.md). |
| [ZStatic](https://www.zstatic.net/) | All except images<sup><a href="#zstatic-note" aria-label="Note 1: ZStatic asset restrictions">[1]</a></sup> | **An ICP filing is required. Non-compliant sites are prohibited.** |
| jsDelivr / Fastly, Gcore, TestingCF, Quantil | All | For comparison and troubleshooting only. [jsDelivr advises against production use](https://github.com/jsdelivr/jsdelivr/issues/18656#issuecomment-3138941560). |

<strong id="zstatic-note">[1]</strong> ZStatic [does not allow its npm CDN to serve images](https://www.zstatic.net/guide/tech/unpkg-supported-filetypes/). If you choose ZStatic, scripts, stylesheets and fonts load from the CDN, while the logo, backgrounds and other bundled images still load from your site.

## Local development and mock CDN

These modes only work in local Pages development (`NODE_ENV=development`). `pnpm run start` sets `SANYUE_LOCAL_PAGES_DEV=1` automatically. Set either of the first two variables in `.dev.vars` in the backend root, or leave both unset for production checks. Restart after changes. When switching modes, enable the CDN again and save.

| Variable | Purpose |
| --- | --- |
| `ASSET_CDN_DEV_MODE=preview` | Pins the official version tagged `assets` when you enable and save. Use the mock CDN if local filenames differ. |
| `ASSET_CDN_DEV_BASE` | Overrides `preview` with the HTTP(S) directory containing `js/`, `css/`, etc. **Use only trusted URLs**: the browser executes scripts from this directory. The provider's image restrictions still apply. |
| `ASSET_CDN_MOCK_HOST`, `ASSET_CDN_MOCK_PORT` | Environment variables for the mock server process. Defaults: `127.0.0.1` and `9000`. Adjust `ASSET_CDN_DEV_BASE` if you change them. |

To test an unpublished build, sync its files to `frontend-dist/` in the backend. Run `pnpm run start:cdn-local` to start both services together, or use two terminals in the backend root to stop the mock CDN independently:

```bash
# Terminal 1: serve static assets from frontend-dist/
pnpm run start:cdn-mock

# Terminal 2: run the local Pages site
pnpm run start --binding "ASSET_CDN_DEV_BASE=http://127.0.0.1:9000"
```

Open `http://127.0.0.1:8080`, enable the CDN and save. Disable caching in the browser's Network panel and reload. Check that JS loads from port `9000`. Press `Ctrl+C` in terminal 1 to stop the mock CDN and reload again. The same files should now load from port `8080`.

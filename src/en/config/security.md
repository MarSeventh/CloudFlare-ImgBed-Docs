---
outline: [2, 3]
---

# Security Settings

Go to **System Settings → Security Settings** to manage sign-in, API tokens, upload checks and file access.

## Authentication Management {#auth}

- **User Authentication** sets the upload password for the web interface and API.
- **Admin Authentication** sets the username and password for the admin panel.
- **API Token Management** lets you create tokens with specific permissions and expiry dates. See the [Token Management API](/en/api/token) for programmatic access.
- **MCP Integration** shows the site's `/api/mcp` endpoint, checks endpoint connectivity, and opens the **Setup Guide** dialog with client snippets. See [MCP Integration](/en/mcp/) for full client instructions and the 15-tool permission reference.

## Upload Management

### Image Review {#image-review}

Image review applies to non-chunked uploads. Enable review and choose a service.

#### ModerateContent

Enter your [ModerateContent](https://moderatecontent.com/) API key. The service no longer offers free registration.

#### nsfwjs

Deploy the review service with Docker.

```bash
docker run -d -p 127.0.0.1:5000:5000/tcp \
  --env PORT=5000 \
  --restart=always \
  eugencepoi/nsfw_api:latest
```

Enter the service URL in **API Path**, for example `https://nsfwjs.example.com`.

### Upload IP Management {#upload-ip}

**Record Upload IP** is on by default. Turn it off and save to stop storing IP addresses and locations for new uploads. These uploads won't appear in the IP statistics under **User Management**. Existing records and IP blocks are unaffected.

#### IP Location Lookup

With IP recording on, enable **IP Location Lookup** and select **Custom API**. The site sends the uploader’s IP address to the service you configure. Turning off recording also stops these requests and keeps your lookup settings for later.

- **API Path** — Enter the service URL, for example `https://api.example.com/ip`.
- **Query Parameters** — Use `{ip}` for the uploader’s IP address. For example, a parameter named `ip` with the value `{ip}` produces `https://api.example.com/ip?ip=192.0.2.1`.
- **Response Fields** — Enter the JSON paths in the order you want to display them. Nested paths and array indexes are supported, such as `country.name` and `items[0].city`.

For example, if the API returns the following JSON, add `country.name` and `city` to display `China，Shenzhen` in file details.

```json
{
  "country": { "name": "China" },
  "city": "Shenzhen"
}
```

If the lookup fails or none of the configured fields return a value, the upload still succeeds and file details show only the IP address.

## Access Management {#access}

- Domain Filtering
  - Allowed Domains: List of domains allowed to access (leave empty to allow all domains, otherwise manually add the image hosting's own domain)
- Whitelist Mode: When enabled, only files added to the whitelist can be accessed

### Image Resizing {#image-resizing}

- **Enable**: Disabled by default. When enabled, the [Read API](/en/api/file) can process images using the `width`, `height`, and `fit` parameters
- **Allowed Sizes**: Leave empty to allow any valid dimensions, or enter comma-separated combinations such as `320xauto,autox480,1280x720`. Here, `auto` leaves that dimension unrestricted, while numeric dimensions must be from `1` to `4096`

::: warning Notice
Cloudflare Pages deployments must also enable image transformations in the Cloudflare Dashboard under **Build → Media → Images → Transformations**. URL-based image transformations do not support `pages.dev` domains; bind a custom domain managed by Cloudflare to the Pages project before using this feature.
:::

### Session Security Policy

- **Secure Mode**: When enabled, the Session Cookie will include the `Secure` attribute and only be transmitted over HTTPS connections. Make sure your site has HTTPS enabled, otherwise the browser will not send the Cookie and login will fail. Disabled by default.
- **User Session Max Age**: How long a user session remains valid after login, in days, minimum 1, default `14` days.
- **Admin Session Max Age**: How long an admin session remains valid after login, in days, minimum 1, default `14` days.

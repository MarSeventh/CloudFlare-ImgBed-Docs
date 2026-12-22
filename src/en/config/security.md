---
outline: [2, 3]
---

# Security Settings

Go to **System Settings → Security Settings** to manage sign-in, API tokens, upload checks and file access.

## Authentication Management {#auth}

- **User Authentication** sets the upload password for the web interface and API.
- **Admin Authentication** sets the username and password for the admin panel.
- **API Token Management** lets you create tokens with specific permissions and expiry dates. See the [Token Management API](/en/api/token) for programmatic access.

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

### IP Geolocation Query

Select **Custom API** to look up the uploader’s location during upload. The result is stored in the file’s `UploadAddress` field.

#### Custom API Configuration

- **Enable Query**: When enabled, uploads request the custom API according to the configuration. When disabled, `UploadAddress` is saved as `未知`.
- **API Path**: The custom API URL, for example `https://api.example.com/ip`.
- **Query Parameters**: Add request parameter names and values as a list. Parameter values support the `{ip}` placeholder, which is replaced with the actual upload IP.
  - Example: parameter name `ip`, parameter value `{ip}`; the final request becomes `https://api.example.com/ip?ip=1.2.3.4`.
- **Response Fields**: Configure JSON response field paths as a list, for example `country.name` and `city`.
  - The final display text is joined in field order, separated by `，`.
  - Dot paths and array indexes are supported, for example `location.country.name` and `items[0].city`.

#### Response Example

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

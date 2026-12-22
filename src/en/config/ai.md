---
outline: [2, 3]
---

# AI Settings

Go to **System Settings → AI Settings** to connect a model provider and set up image tagging.

## Configure the Encryption Secret {#ai-secret}

Before first use, set `AI_CONFIG_SECRET` in the deployment environment to a **random secret of at least 32 characters** to encrypt stored provider API Keys.

::: warning Keep the secret safe
Keep `AI_CONFIG_SECRET` fixed and back it up separately from the database; if it is changed or lost, saved provider API Keys cannot be decrypted. Do not commit real secrets to the repository!
:::

Deployment options:

- **Cloudflare Pages**: Add `AI_CONFIG_SECRET` as a secret under the project's **Settings → Variables and Secrets**. Configure the production or preview environment you use, then redeploy.
- **Cloudflare Workers**: Add `AI_CONFIG_SECRET` to the `WORKER_VARS` GitHub Secret with your secret in `value` and `type: "secret"`, then run deployment again. See [WORKER_VARS Format](/en/deployment/worker#worker-vars) for the format and examples.
- **Docker**: Uncomment the reserved field in `docker-compose.yml` and supply your secret.

## General Settings

| Setting | Description | Default / Range |
|---------|-------------|-----------------|
| Enable AI | Main switch for AI capabilities | Off by default |
| Provider timeout (ms) | Maximum wait for a single model call | `20000`, range `1000–20000` |
| Maximum images per batch | Maximum images per recognition request; the frontend splits larger selections into batches | `3`, range `1–3` |
| Concurrent model calls | Simultaneous model calls within each recognition request | `2`, range `1–2` |

### Providers

Click **Add provider** and complete the dialog:

- **Name**: A name to distinguish the provider.
- **Protocol**: Currently `OpenAI compatible (chat)`.
- **Base URL**: Enter the API base address, such as `https://api.example.com/v1`. The server appends `/chat/completions`. Public HTTPS addresses are required by default; credentials, query parameters, and fragments are not allowed.
- **API Key**: Enter the provider key, which is encrypted using `AI_CONFIG_SECRET` when saved. Leave this field blank while editing to preserve the existing key; select **Delete saved Key** to remove it.
- **Enable provider**: Disabled providers' models cannot be used for recognition or connection tests.

Up to 8 providers can be configured. Remove or reassign a provider's models before deleting the provider.

### Models

Click **Add model**, select a provider, and enter the **Model identifier** supplied by that provider. Available options:

| Setting | Description |
|---------|-------------|
| Supports images | Required for image tag recognition; verify that the provider actually accepts image requests for this model |
| Structured output | **Prompt constraints**: Request JSON through instructions for broader compatibility. **Native JSON object**: Enable the API's native JSON object mode, which requires provider and model support |
| Maximum output tokens | Limit response length; default `256`, range `64–2048` |

Up to 16 models can be configured. **Test connection** on a model card tests text calls only and does not prove image input is available.

## Prompt Management

Edit **Image tag recognition prompt** or restore the built-in prompt. Supported variables:

| Variable | Purpose |
|----------|---------|
| `{language}` | Tag language |
| `{maxTags}` | Maximum tags per image |
| `{preferredTags}` | Preferred tag vocabulary |

## Image Tag Recognition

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

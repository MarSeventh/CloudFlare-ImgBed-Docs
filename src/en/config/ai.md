---
outline: [2, 3]
---

# AI Settings

Go to **System Settings → AI Settings** to connect a model provider and configure image tagging, descriptions, and text recognition.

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

Enable AI and add a provider under **Providers**. Click a provider card to edit its settings and models. Use the switch in the top right corner of the card to enable or disable the provider.

### Providers

- **Provider name** identifies the provider in the model list.
- **Protocol** must match the provider’s API. Choose OpenAI Chat Completions, OpenAI Responses, or Anthropic Messages.
- **Base URL** is the API base address, such as `https://api.example.com/v1`. ImgBed appends `/chat/completions`, `/responses`, or `/messages` according to the protocol. By default, the address must be a public HTTPS URL.
- **API Key** is the key issued by your provider. Leave it blank when editing to keep the saved key. If you change the domain, URL scheme, or port, confirm whether to use the saved key at the new address.
- **Enable provider** makes its models available for image analysis and connection tests.

You can configure up to 16 providers. Removing a provider also removes its model configurations.

### Models

Fetch a provider’s model list to add several models at once, or enter model IDs manually. You can add up to 256 models across all providers.

- **Vision**: Enable this for models that accept images to make them available for image analysis.
- **Test connection**: Sends a text request only and cannot verify image support.

### Default model

Each feature can use the default model or a model you select separately. If the default model does not accept images, choose a vision model for each image feature.

### Advanced settings

These settings apply to all models across providers.

| Setting | Description | Default / Range |
|---------|-------------|-----------------|
| Maximum output tokens | Limits the length of each response | `8192`, range `64–8192` |
| Structured output | The prompt asks the model to return JSON. Choose **Native JSON** if both the provider and model support it | Use prompt |
| Provider timeout (ms) | Maximum wait for a single model call | `20000`, range `1000–20000` |
| Maximum images per batch | Maximum images per request when tagging multiple files | `3`, range `1–3` |
| Concurrent model calls | Simultaneous model calls within each recognition request | `2`, range `1–2` |

## Image Tag Recognition

Enable tagging to generate suggested tags for one or more images in **File Management**. Select the tags you want to save.

- **Tag on upload**: Automatically add tags after upload and keep existing tags. Off by default.
- **Tag language**: Choose Simplified Chinese (default) or English.
- **Tag limit**: Maximum number of tags to generate per image. Default `6`, range `1–10`.
- **Preferred tags**: Separate with English commas `,`, Chinese commas `，`, or newlines, up to 100 tags. The model considers relevant vocabulary but is not guaranteed to use it every time.

### Tagging prompt

Expand **Tagging prompt** to customize the tagging instructions. Click the reset icon next to the text box to restore the default prompt. You can use the following variables.

| Variable | Purpose |
|----------|---------|
| `{language}` | Tag language |
| `{maxTags}` | Maximum tags per image |
| `{preferredTags}` | Preferred tag vocabulary |

## Image Description

Enable descriptions and select **Generate description** in **File Details → Toolbox**. You can edit the result before saving.

- **On upload**: Generate descriptions after upload without replacing existing ones. Off by default.
- **Language**: Choose Simplified Chinese or English. Use `{language}` in a custom prompt to refer to the selected language.
- **Character limit**: Defaults to 50 characters. Choose a limit from 10 to 120. With KV, the description and all other file metadata must fit within 1 KB.

Select **Description** under **File Management → Link Format → Alt Text Preference** to use image descriptions as alt text in Markdown and HTML links. Images without a description still use the file name.

## Text Recognition

Enable text recognition and select **Extract text** in **File Details → Toolbox**. ImgBed does not save the result, so copy it before closing the dialog.

## Image and Runtime Limits

- JPEG, PNG, WebP, AVIF, and GIF images up to 20 MiB are supported. Manual recognition sends a browser-generated preview to the selected model, using the first frame for GIFs.
- If you enable automatic tagging or descriptions, ImgBed sends the original image to the selected model after upload. Recognition failures do not affect uploads.
- Automatic recognition supports ordinary, chunked, and direct uploads through R2, S3, Telegram, Discord, HuggingFace, and WebDAV. External links are excluded.
- Each request has a 25-second time limit, including the time spent reading the original image for automatic recognition. Batch tagging concurrency does not limit the number of background tasks across the site.

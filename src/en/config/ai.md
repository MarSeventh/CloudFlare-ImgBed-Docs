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

Turn on **Enable AI** and click **Add provider** under **Providers**. Click a provider card to edit its settings and models. Use the switch in the top right corner of the card to enable or disable the provider.

### Providers

- **Provider name** identifies the provider in the model list.
- **Protocol** must match the provider’s API. Choose OpenAI Chat Completions, OpenAI Responses, or Anthropic Messages.
- **Base URL** is the API base address, such as `https://api.example.com/v1`. ImgBed appends `/chat/completions`, `/responses`, or `/messages` according to the protocol. By default, the address must be a public HTTPS URL.
- **API Key** is the key issued by your provider. Leave it blank when editing to keep the saved key. If you change the domain, URL scheme, or port, confirm whether to use the saved key at the new address.
- **Enable provider** makes its models available for tagging and connection tests.

You can configure up to 16 providers. Removing a provider also removes its model configurations.

### Models

In the provider dialog, click the download icon next to **Models** to fetch the list, then search and select the models to add. You can also click **+** to enter a model ID manually. You can add up to 256 models across all providers.

Edit model IDs directly in the model list. Once a provider has four or more models, you can search by model ID above the list. Image tagging requires image input. Check the provider’s documentation before enabling **Supports images** for a model. **Test connection** sends a text request only.

Click **Save** in the dialog to save the provider and its models.

### Default model

Choose a model from an enabled provider and click **Save** on the settings page. Changing the default model affects only features set to **Use default**. Features with their own model selection keep using that model.

### Advanced settings

These settings apply to all models across providers.

| Setting | Description | Default / Range |
|---------|-------------|-----------------|
| Maximum output tokens | Limits the length of each response | `8192`, range `64–8192` |
| Structured output | The prompt asks the model to return JSON. Choose **Native JSON** if both the provider and model support it | Use prompt |
| Provider timeout (ms) | Maximum wait for a single model call | `20000`, range `1000–20000` |
| Maximum images per batch | Maximum images per recognition request; the frontend splits larger selections into batches | `3`, range `1–3` |
| Concurrent model calls | Simultaneous model calls within each recognition request | `2`, range `1–2` |

## Image Tag Recognition

- **Enable tagging**: Turn this on along with **Enable AI** to use image tagging.
- **AI model**: Select **Use default** or choose a specific model. If the default model does not support images, select one that does. Search by provider name or model ID.
- **Tag on upload**: Off by default. After a web or API upload succeeds, ImgBed sends the original image to the selected model in the background and adds the generated tags to the existing ones. Uploads finish without waiting for tagging. If recognition fails or returns no tags, existing tags stay unchanged.
- **Tag language**: Simplified Chinese or English; defaults to Simplified Chinese.
- **Tag limit**: Maximum number of tags to generate per image. Default `6`, range `1–10`.
- **Preferred tags**: Separate with English commas `,`, Chinese commas `，`, or newlines, up to 100 tags. The model considers relevant vocabulary but is not guaranteed to use it every time.

### Tagging prompt

Expand **Tagging prompt** to customize the tagging instructions. Click the reset icon next to the text box to restore the default prompt. You can use the following variables.

| Variable | Purpose |
|----------|---------|
| `{language}` | Tag language |
| `{maxTags}` | Maximum tags per image |
| `{preferredTags}` | Preferred tag vocabulary |

::: tip Image and runtime limits
JPEG, PNG, WebP, AVIF, and GIF are supported, with an original-file limit of 20 MiB. SVG and non-image files are unsupported. Manual recognition uses a browser-generated preview, taking the first decoded frame for GIF. Automatic recognition sends the original image, so format and animation support depend on the model provider.

Automatic tagging supports ordinary, chunked and direct uploads through R2, S3, Telegram, Discord, HuggingFace and WebDAV, without requiring public image links. The External channel and files over the size limit are excluded from automatic recognition.

Each recognition request has a processing deadline of at most 25 seconds. Automatic recognition shares this deadline between reading the original and calling the model. Manual recognition allows at most 3 images per batch and 2 concurrent calls; these batch limits do not cap site-wide automatic tagging concurrency. Background tasks remain subject to the deployment platform's CPU, memory and task duration limits, and completion also depends on model latency.
:::

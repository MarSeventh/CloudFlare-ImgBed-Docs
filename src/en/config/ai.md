---
outline: [2, 3]
---

# AI Settings

Go to **System Settings → AI Settings** to connect a model provider and configure image tagging, descriptions, and text recognition.

## Configure the Encryption Secret {#ai-secret}

ImgBed uses `AI_CONFIG_SECRET` to encrypt provider API keys. Set it to a random string of at least 32 characters in your deployment environment, then redeploy.

- **Cloudflare Pages**: Add a secret under **Variables and Secrets** for the target environment.
- **Cloudflare Workers**: Add the variable to [`WORKER_VARS`](/en/deployment/worker#worker-vars) with the type `secret`.
- **EdgeOne Makers**: Add `AI_CONFIG_SECRET` to the [`EDGEONE_VARS` GitHub Secret](/en/deployment/edgeone#edgeone-vars) and redeploy.
- **Docker**: Set the environment variable in `docker-compose.yml`.

::: warning Back up the secret
Store a backup separately from the database. If you change or lose the secret, ImgBed cannot decrypt saved API keys.
:::

## General Settings

- **Enable AI**: Off by default. Turning AI off preserves your settings.
- **Default model**: Each feature can use the default model or a separate model.

### Providers

You can configure up to 16 providers and 256 models in total.

- **Protocol**: Choose OpenAI Chat Completions, OpenAI Responses, or Anthropic Messages to match the provider’s API.
- **Base URL**: Enter the API base address, such as `https://api.example.com/v1`. ImgBed appends the endpoint path automatically. Use HTTP only on trusted private networks.
- **API Key**: The key issued by the provider. Leave blank to keep the saved key. Reusing it after a change to the domain, URL scheme, or port requires confirmation.
- **Model ID**: Fetch the provider’s model list or enter IDs manually.
- **Vision**: Image analysis requires a model with image input enabled from an active provider. Connection tests use text only.

### Advanced settings

All AI features share these settings.

| Setting | Description | Default / Range |
|---------|-------------|-----------------|
| Maximum output tokens | Limits the length of each response | `8192`, range `64–8192` |
| Structured output | The prompt requests JSON by default. **Native JSON** requires support from both the provider and the model | Use prompt |
| Provider timeout (ms) | Maximum wait for a single model call | `20000`, range `1000–20000` |
| Maximum images per batch | Maximum number of images the frontend sends to the server in one request | `3`, range `1–3` |
| Concurrent model calls | Maximum number of model requests the server can make at once within a batch | `2`, range `1–2` |

## Image Tag Recognition

- **Enable tagging**: Suggests tags for one or more images. Off by default.
- **Tag on upload**: Adds tags after upload without replacing existing ones. Off by default.
- **Tag language**: Simplified Chinese (default) or English.
- **Tag limit**: Up to 6 tags per image by default. Set a limit from 1 to 10.
- **Preferred tags**: Up to 100 tags for the model to prioritize, separated by commas, Chinese commas (`，`), or line breaks.
- **Tagging prompt**: Use `{language}` for the tag language, `{maxTags}` for the limit, and `{preferredTags}` for preferred tags.

## Image Description

- **Enable descriptions**: Generates short descriptions that can serve as alt text in Markdown and HTML links. Off by default.
- **On upload**: Generates descriptions only for images without one. Off by default.
- **Language**: Simplified Chinese (default) or English.
- **Character limit**: 50 by default, adjustable from 10 to 120. With KV, the description and other file metadata share 1 KB.
- **Description prompt**: Use `{language}` for the selected language.

## Text Recognition

- **Enable OCR**: Extracts text from images without saving the result. Off by default.
- **OCR prompt**: Specifies what to extract and how to format it.

## Image and Runtime Limits

- Supported formats are JPEG, PNG, WebP, AVIF, and GIF. The original image must not exceed 20 MiB.
- Manual recognition sends a preview to the model, using only the first frame of a GIF. Automatic recognition sends the original image.
- Automatic recognition supports all storage channels except external links.
- Each recognition request has a 25-second limit. For automatic recognition, this includes reading the original image.

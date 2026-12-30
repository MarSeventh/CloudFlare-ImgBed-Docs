# Features

## File Upload

- Drag in files, paste screenshots or image URLs, or upload an entire folder while preserving its structure.
- Compress images or convert them to WebP before uploading. Some storage channels support chunked uploads for large files.
- Set an [expiration date](../config/upload#file-expiry) for files you only need to share temporarily.

## Storage Channels

- Manage files across Telegram, Cloudflare R2, S3-compatible storage, Discord, Hugging Face, and WebDAV from one site.
- Choose an [upload channel](../config/upload) or distribute uploads across several channels. If an upload fails, ImgBed can retry it on another channel.

## File Management

- Switch between grid and list views. Find files by name, folder, tag, storage channel, type, or access status.
- Select multiple files to copy links, download, move, delete, edit tags, or change access permissions.
- Preview a file, rename it, edit its description, or change its expiration date from the file details view.
- Open selected folders to visitors through a [public gallery](../config/other#public-gallery) where they can browse and download files.

## AI Image Tools

- Generate tags and descriptions automatically on upload or process existing images in batches.
- Extract and copy text from images.
- Choose a model and customize prompts for each task in [AI Settings](../config/ai).

## Sharing and Image Processing

- Copy direct links, Markdown, HTML, or BBCode. Use image descriptions as alt text.
- [Resize or crop images](../api/file) through their URLs to display thumbnails and full-size images from the same original.
- Use [random images](../api/random) to rotate blog covers or site backgrounds.
- Speed up file access with CDN delivery and smart caching.

## Security and Access Control

- Set separate permissions for uploads and administration. Give each integration its own [API token](../api/token).
- Use [access settings](../config/security#access) to restrict referring domains, block individual files, or allow access only to approved files.
- Enable image moderation, review upload history, and block IP addresses.

## Site Management and Appearance

- Track file counts, storage usage, channel distribution, and upload trends. Back up and restore file records and site settings.
- [Customize your site](../config/page) with a name, logo, background, and footer. Publish announcements for visitors.
- Switch between English and Chinese or light and dark themes on desktop and mobile.

## Deployment and Integrations

- Deploy to [Cloudflare Pages](../deployment/pages), [Cloudflare Workers](../deployment/worker), or [EdgeOne Makers](../deployment/edgeone), or self-host with [Docker](../deployment/docker).
- Connect your own apps through the [HTTP API](../api/), manage files with a [WebDAV](../api/webdav) client, or upload images with [PicGo](../qa/) and other [community tools](../about/ecosystem).

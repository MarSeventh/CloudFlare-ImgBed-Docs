---
outline: [2, 3]
---

# MCP Integration

CloudFlare ImgBed provides a built-in stateless **Streamable HTTP** MCP (Model Context Protocol) endpoint across Cloudflare Pages, Cloudflare Workers, and Docker / Node.js deployments, with no separate bridge process required. AI coding assistants and MCP clients (such as Codex, Claude Code, Cursor, and Muse) can connect over HTTP to upload, browse, tag, organize, and manage hosted files.

## Endpoint and Protocol {#endpoint}

The MCP endpoint is your site URL plus `/api/mcp`:

```text
https://your.imgbed.domain/api/mcp
```

- **Transport**: Stateless Streamable HTTP (JSON-RPC 2.0 over `POST`), requiring no server-side session state. `POST` requests require `Content-Type: application/json` (otherwise `415`) with a `30 MB` body limit (otherwise `413`); `OPTIONS` returns `204`, JSON-RPC notifications return `202`, and non-`POST` methods (`GET`, `DELETE`, etc.) return `405` with `Allow: POST, OPTIONS`.
- **Protocol versions**: `2025-11-25`, `2025-06-18`, `2025-03-26`, and `2024-11-05`. `initialize` falls back to the latest supported version (`2025-11-25`) when the requested version is omitted or unsupported; requests without an `MCP-Protocol-Version` header default to `2025-03-26`, and unsupported header values return `400`. JSON-RPC batch requests are supported on `2025-03-26` and `2024-11-05` (up to 20 messages per batch).
- **Supported methods**: `initialize`, `ping`, `tools/list`, and `tools/call`.
- **Origin validation**: Requests carrying an `Origin` header must match the site origin; cross-origin browser requests receive `403`. CLI and server-side clients without an `Origin` header are allowed.

## Prepare an API Token {#auth}

Create a dedicated API Token with only the permissions your MCP client needs:

1. Open **System Settings → Security Settings → API Token Management** in the admin panel and click **+** to create a token.
2. Select only the required permissions (`upload`, `list`, `delete`, `manage`) and set an expiration policy.
3. Pass the token in your MCP client's authorization header:

```text
Authorization: Bearer <YOUR_API_TOKEN>
```

::: tip Authentication and Tool Visibility
- Entry-level authentication reuses your existing ImgBed auth configuration with "either user or admin" semantics, accepting an API Token (`Authorization: Bearer`), session cookie, or `authCode`. Leaving either user authentication or admin authentication unconfigured allows unauthenticated requests to pass entry auth for that unconfigured scope; configure both to reject all unauthenticated `/api/mcp` requests with `401`.
- `tools/list` dynamically filters tools based on the caller's actual permissions, so clients only see tools their credentials are authorized to call.
- **Test Connection** in **Security Settings → MCP Integration** uses the current browser admin session and runs `initialize` only to report connection status and protocol version; it does not test a specific API Token's permissions.
:::

## Client Setup {#clients}

You can also click **Setup Guide** under **System Settings → Security Settings → MCP Integration** to copy ready-to-use snippets for your client. After creating a token, templates keep `<YOUR_API_TOKEN>` placeholders by default until you explicitly opt in to fill the newly created token. Plaintext tokens remain in page memory only: creating another token resets the checkbox to unchecked, and leaving the page, refreshing, or deleting the token clears it.

### AI Auto-Setup {#ai-auto-setup}

Send the following prompt to an AI assistant that supports MCP setup (such as Cursor, Claude Code, Codex, or Muse) to configure it automatically:

```text
Set up the Streamable HTTP MCP server "imgbed" from https://cfbed.sanyue.de/en/mcp/:
- Endpoint: https://your.imgbed.domain/api/mcp
- Authorization header: Bearer <YOUR_API_TOKEN>
Configure it for my current client (prefer an environment variable for the token when supported, e.g. bearer_token_env_var in Codex) and verify the connection.
```

::: warning Protect your token
When you opt in to fill a real API Token in AI Auto-Setup mode and send the prompt to an AI assistant, your full API Token is included in the message. If you prefer not to share secrets in chat context, keep the placeholder and fill the token locally via an environment variable or config file.
:::

### Codex {#codex}

Export your token as an environment variable and register the server via the CLI (Codex reads the token from the environment variable rather than storing it in `config.toml`):

```bash
export IMGBED_API_TOKEN="<YOUR_API_TOKEN>"
codex mcp add imgbed --url "https://your.imgbed.domain/api/mcp" --bearer-token-env-var IMGBED_API_TOKEN
```

Or add the entry manually to `~/.codex/config.toml`:

```toml
[mcp_servers.imgbed]
url = "https://your.imgbed.domain/api/mcp"
bearer_token_env_var = "IMGBED_API_TOKEN"
```

### Claude Code {#claude-code}

Add the Streamable HTTP MCP server using the Claude Code CLI:

```bash
claude mcp add --transport http imgbed "https://your.imgbed.domain/api/mcp" --header "Authorization: Bearer <YOUR_API_TOKEN>"
```

### Generic Clients (Cursor / Muse, etc.) {#generic}

For clients that accept standard `mcpServers` JSON configuration:

```json
{
  "mcpServers": {
    "imgbed": {
      "url": "https://your.imgbed.domain/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_API_TOKEN>"
      }
    }
  }
}
```

## Permissions and Tool Mapping {#permissions}

The MCP endpoint exposes **15 tools**, mapped to API Token permissions as follows:

| Token Permission | Auth Scope | MCP Tools |
|---|---|---|
| `upload` | User | `upload_file` |
| `list` | Admin | `list_files`, `get_file_info` |
| `delete` | Admin | `delete_file`, `delete_files` |
| `manage` | Admin | `update_file_metadata`, `rename_file`, `move_file`, `get_file_tags`, `update_file_tags`, `list_tags`, `get_quota` |
| None (any valid credential) | User or Admin + underlying route rules | `list_channels`, `get_directory_tree`, `get_random_file` |

- File tools reject internal settings keys prefixed with `manage@` to prevent reading or deleting system configuration records.
- Non-admin callers (user session or `authCode`) invoking `get_directory_tree` require **Page Settings → Directory Suggestions** to be enabled; API Tokens and admin sessions are unaffected.
- `get_random_file` remains subject to your [Random Image API](/en/api/random) settings (such as enablement and allowed directories).

## Tool Reference {#tools}

| Tool | Required Permission | Description | Key Parameters (`*` required) |
|---|---|---|---|
| `upload_file` | `upload` | Upload a base64-encoded file (or data URL) or register an external URL | `fileName*`, `contentBase64`, `externalUrl`, `mimeType`, `uploadChannel`, `channelName`, `uploadFolder`, `uploadNameType`, `returnFormat`, `autoRetry`, `serverCompress`, `expiry` |
| `list_files` | `list` | List files and directories with filters and pagination | `dir`, `search`, `start`, `count`, `recursive`, `fileType`, `channel`, `channelName`, `includeTags`, `excludeTags`, `listType`, `accessStatus`, `label` |
| `get_file_info` | `list` | Get management metadata for a single file (`404` if missing or expired) | `fileId*` |
| `delete_file` | `delete` | Delete a single file | `fileId*` |
| `delete_files` | `delete` | Delete multiple files and report the result for each ID | `fileIds*` |
| `update_file_metadata` | `manage` | Update display name, MIME type, or expiry timestamp in ms (`null` removes expiry) | `fileId*`, `fileName`, `fileType`, `expiresAt` |
| `rename_file` | `manage` | Rename a file to a new file ID | `fileId*`, `newFileId*` |
| `move_file` | `manage` | Move a file into a destination directory (`""` for root) | `fileId*`, `dist*` |
| `get_file_tags` | `manage` | Get tags assigned to a single file | `fileId*` |
| `update_file_tags` | `manage` | Replace, add, or remove tags on a file (`action`: `set` / `add` / `remove`) | `fileId*`, `tags*`, `action` |
| `list_tags` | `manage` | List indexed tags with optional prefix filter and limit | `prefix`, `limit` |
| `get_quota` | `manage` | Get indexed storage usage and file counts by channel | None |
| `list_channels` | Any valid credential | List upload channel names and types | `includeDisabled` |
| `get_directory_tree` | Any valid credential | Get the indexed directory tree | None |
| `get_random_file` | Any valid credential | Get a random file URL or relative path from an allowed directory | `dir`, `content`, `orientation`, `type` (`url` / `path`) |

::: tip About `fileId` and `upload_file`
`fileId` includes its directory path without the `/file/` prefix (for example `photos/example.png`). For `upload_file`, `contentBase64` is required for storage channels (up to `20 MB` decoded), while `externalUrl` is used when `uploadChannel` is `"external"`.
:::

## Verify Connectivity {#verify}

### From the Admin Panel

Go to **System Settings → Security Settings → MCP Integration** and click **Test Connection**. When reachable, it displays the connection status and negotiated protocol version (for example `Connected · Protocol 2025-03-26`).

### Verify a Specific API Token via CLI

To verify connectivity and inspect the exact tools available to a specific API Token, send `initialize` and `tools/list` requests with `curl`:

```bash
curl -sS -X POST "https://your.imgbed.domain/api/mcp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <YOUR_API_TOKEN>" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"curl","version":"1.0.0"}}}'
```

```bash
curl -sS -X POST "https://your.imgbed.domain/api/mcp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <YOUR_API_TOKEN>" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
```

## Troubleshooting {#troubleshooting}

- **`401 Unauthorized`**: Missing credentials, or the API Token is expired, deleted, or mistyped. Verify the `Authorization: Bearer <YOUR_API_TOKEN>` header and token status.
- **`403 Forbidden origin`**: The request included an `Origin` header that does not match the ImgBed site origin. Direct cross-origin browser requests are blocked; CLI and server clients should omit cross-origin `Origin` headers.
- **`400` / `413` / `415`**: Make sure `MCP-Protocol-Version` is a supported version, batch JSON-RPC arrays are not sent under `2025-06-18` / `2025-11-25`, `Content-Type` is `application/json`, and the request body stays within `30 MB` (`20 MB` decoded for `upload_file`).
- **`503 Authentication service unavailable`**: The backend failed to read security configuration or auth storage and rejected the request fail-closed; check your KV / database bindings and service health.
- **"Current backend does not support MCP yet" or `404` / `405`**: Make sure the backend has been updated to a version with `/api/mcp` support, and that requests use `POST`.
- **Missing tools in `tools/list` or `Unauthorized` on tool calls**: The token lacks the required permission (for example `manage` for tag updates or `list` for file queries). Update the token permissions in [Security Settings](/en/config/security#auth) or create a token with the needed permissions.

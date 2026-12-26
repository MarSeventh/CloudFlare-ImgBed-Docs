---
outline: [2, 3]
---

# MCP 接入

CloudFlare ImgBed 内置无状态 **Streamable HTTP** MCP（Model Context Protocol）服务端点，支持 Cloudflare Pages、Cloudflare Workers 和 Docker / Node.js 部署，无需额外运行桥接进程。AI 助手和各类 MCP 客户端（如 Codex、Claude Code、Cursor、Muse 等）可直接通过 HTTP 接入图床，完成上传、检索、标签、目录和文件管理。

## 端点与协议 {#endpoint}

MCP 端点地址为图床域名加上 `/api/mcp`：

```text
https://your.imgbed.domain/api/mcp
```

- **传输方式**：无状态 Streamable HTTP（基于 `POST` 的 JSON-RPC 2.0），不依赖会话状态。`POST` 必须携带 `Content-Type: application/json`（否则返回 `415`），单次请求体上限为 `30 MB`（超出返回 `413`）；`OPTIONS` 返回 `204`，通知类请求返回 `202`，`GET`、`DELETE` 等非 `POST` 方法返回 `405`（附带 `Allow: POST, OPTIONS`）。
- **协议版本**：支持 `2025-11-25`、`2025-06-18`、`2025-03-26` 和 `2024-11-05`。`initialize` 未指定或传入不支持的版本时默认协商为最新受支持版本 `2025-11-25`；请求未携带 `MCP-Protocol-Version` 请求头时按 `2025-03-26` 处理，携带不支持的版本返回 `400`。批量 JSON-RPC 请求仅在 `2025-03-26` 和 `2024-11-05` 版本下可用（单批最多 20 条）。
- **支持的方法**：`initialize`、`ping`、`tools/list`、`tools/call`。
- **来源校验**：请求携带 `Origin` 请求头时必须与站点同源，跨站浏览器请求会返回 `403`；命令行和服务端客户端默认不携带 `Origin` 头，可直接访问。

## 准备 API Token {#auth}

推荐为 MCP 客户端创建专用的 API Token，按最小权限原则勾选所需权限：

1. 进入管理后台 **系统设置 → 安全设置 → API Token 管理**，点击 **+** 创建新 Token。
2. 按实际需要勾选权限（`upload`、`list`、`delete`、`manage`）并设置有效期。
3. 在 MCP 客户端中通过请求头传递认证信息：

```text
Authorization: Bearer <YOUR_API_TOKEN>
```

::: tip 鉴权与可见工具说明
- 入口鉴权复用图床现有认证体系，采用「用户端或管理端任一通过」策略，支持 API Token（`Authorization: Bearer`）、登录会话 Cookie 和 `authCode`。只要用户端认证或管理端认证中任意一方未配置，未认证请求即可通过入口鉴权并访问对应未受保护范围的工具；只有同时配置了用户端和管理端认证时，所有未携带有效凭证的 `/api/mcp` 请求才会返回 `401`。
- `tools/list` 会根据当前凭证的实际权限动态过滤工具列表，客户端只会看到当前凭证有权调用的工具。
- 管理后台 **安全设置 → MCP 接入** 中的「连通性检测」使用当前浏览器管理员会话，仅发送 `initialize` 检测连通状态与协议版本，不会检测具体 API Token 的权限范围。
:::

## 客户端配置 {#clients}

你也可以在管理后台 **系统设置 → 安全设置 → MCP 接入** 中点击 **接入指南**，直接复制对应客户端的配置模板。新建 Token 后，弹窗内默认使用 `<YOUR_API_TOKEN>` 占位符；如需填入刚创建的 Token，请手动勾选对应选项。明文 Token 仅保留在当前页面内存中，新建其他 Token 时会恢复未勾选，离开页面、刷新或删除对应 Token 后即清除。

### AI 助手自动配置 {#ai-auto-setup}

可将以下指令直接发送给支持 MCP 配置的 AI 助手（如 Cursor、Claude Code、Codex、Muse 等），由其自动完成客户端配置：

```text
Set up the Streamable HTTP MCP server "imgbed" from https://cfbed.sanyue.de/mcp/:
- Endpoint: https://your.imgbed.domain/api/mcp
- Authorization header: Bearer <YOUR_API_TOKEN>
Configure it for my current client (prefer an environment variable for the token when supported, e.g. bearer_token_env_var in Codex) and verify the connection.
```

::: warning 注意保护密钥
在 AI 自动配置模式下，如果将真实 API Token 填入指令并发送给 AI 助手，完整的 API Token 会随对话内容一并发送。如不希望在聊天上下文中暴露密钥，请保留占位符并在本地配置文件或环境变量中自行填写。
:::

### Codex {#codex}

先将 Token 写入环境变量，再通过 CLI 添加服务（Codex 会通过环境变量读取密钥，不将明文写入 `config.toml`）：

```bash
export IMGBED_API_TOKEN="<YOUR_API_TOKEN>"
codex mcp add imgbed --url "https://your.imgbed.domain/api/mcp" --bearer-token-env-var IMGBED_API_TOKEN
```

或者手动编辑 `~/.codex/config.toml`：

```toml
[mcp_servers.imgbed]
url = "https://your.imgbed.domain/api/mcp"
bearer_token_env_var = "IMGBED_API_TOKEN"
```

### Claude Code {#claude-code}

使用 Claude Code CLI 直接添加 Streamable HTTP MCP 服务：

```bash
claude mcp add --transport http imgbed "https://your.imgbed.domain/api/mcp" --header "Authorization: Bearer <YOUR_API_TOKEN>"
```

### 通用客户端（Cursor / Muse 等）{#generic}

支持标准 `mcpServers` JSON 格式的客户端可使用以下配置：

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

## 权限与工具对照 {#permissions}

MCP 端点共提供 **15 个工具**，与 API Token 权限的对应关系如下：

| Token 权限 | 认证范围 | 对应 MCP 工具 |
|---|---|---|
| `upload`（上传） | 用户端 | `upload_file` |
| `list`（列出） | 管理端 | `list_files`、`get_file_info` |
| `delete`（删除） | 管理端 | `delete_file`、`delete_files` |
| `manage`（管理） | 管理端 | `update_file_metadata`、`rename_file`、`move_file`、`get_file_tags`、`update_file_tags`、`list_tags`、`get_quota` |
| 无需特定权限（任意有效凭证） | 用户端或管理端 + 原接口校验 | `list_channels`、`get_directory_tree`、`get_random_file` |

- 文件类工具会拒绝以 `manage@` 开头的内部配置键，防止误读或误删系统设置。
- 使用非管理员凭证（用户会话或 `authCode`）调用 `get_directory_tree` 时，需要开启 **网页设置 → 目录候选项**；API Token 与管理员会话不受该开关限制。
- `get_random_file` 仍遵循 [随机图 API](/api/random) 的站点配置（如是否启用、允许目录等）。

## 工具参考 {#tools}

| 工具名称 | 所需权限 | 说明 | 主要参数（`*` 表示必填） |
|---|---|---|---|
| `upload_file` | `upload` | 上传 Base64 文件（或 Data URL）或登记外链地址 | `fileName*`、`contentBase64`、`externalUrl`、`mimeType`、`uploadChannel`、`channelName`、`uploadFolder`、`uploadNameType`、`returnFormat`、`autoRetry`、`serverCompress`、`expiry` |
| `list_files` | `list` | 分页列出文件和目录，支持多条件过滤 | `dir`、`search`、`start`、`count`、`recursive`、`fileType`、`channel`、`channelName`、`includeTags`、`excludeTags`、`listType`、`accessStatus`、`label` |
| `get_file_info` | `list` | 查询单个文件的管理元数据（不存在或已过期返回 404） | `fileId*` |
| `delete_file` | `delete` | 删除单个文件 | `fileId*` |
| `delete_files` | `delete` | 批量删除多个文件并返回逐项结果 | `fileIds*` |
| `update_file_metadata` | `manage` | 修改文件显示名称、MIME 类型或毫秒级过期时间戳（`null` 表示取消过期） | `fileId*`、`fileName`、`fileType`、`expiresAt` |
| `rename_file` | `manage` | 将文件重命名为新的文件 ID | `fileId*`、`newFileId*` |
| `move_file` | `manage` | 移动文件到目标目录（空字符串 `""` 表示根目录） | `fileId*`、`dist*` |
| `get_file_tags` | `manage` | 获取单个文件的标签列表 | `fileId*` |
| `update_file_tags` | `manage` | 替换、追加或移除单个文件的标签（`action`: `set` / `add` / `remove`） | `fileId*`、`tags*`、`action` |
| `list_tags` | `manage` | 查询已索引的标签列表，支持前缀过滤和数量限制 | `prefix`、`limit` |
| `get_quota` | `manage` | 查询按渠道统计的已索引存储用量与文件数量 | 无 |
| `list_channels` | 任意有效凭证 | 列出上传渠道名称与类型 | `includeDisabled` |
| `get_directory_tree` | 任意有效凭证 | 获取已索引的目录树结构 | 无 |
| `get_random_file` | 任意有效凭证 | 从允许的目录获取随机文件 URL 或相对路径 | `dir`、`content`、`orientation`、`type`（`url` / `path`） |

::: tip 文件 ID 与 `upload_file` 参数说明
参数中的 `fileId` 包含目录路径，不包含 `/file/` 前缀，例如 `photos/example.png`。`upload_file` 在非 `external` 渠道下必须提供 `contentBase64`（解码后单文件上限 `20 MB`），在 `uploadChannel: "external"` 时需提供 `externalUrl`。
:::

## 验证连通性 {#verify}

### 在管理后台检测

进入 **系统设置 → 安全设置 → MCP 接入**，点击 **连通性检测**。检测成功时会显示连接状态与服务端协商的协议版本（如 `已连通 · 协议版本 2025-03-26`）。

### 使用命令行验证指定 Token

如需验证某个 API Token 实际可用的工具列表，可直接发送 `initialize` 和 `tools/list` 请求：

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

## 常见问题 {#troubleshooting}

- **返回 `401 Unauthorized`**：未携带凭证，或 API Token 已过期、已删除、拼写有误。请检查 `Authorization: Bearer <YOUR_API_TOKEN>` 请求头与 Token 状态。
- **返回 `403 Forbidden origin`**：请求附带了与图床域名不一致的 `Origin` 请求头。浏览器跨站直接调用不被允许，CLI 或服务端客户端请勿附加跨站 `Origin` 头。
- **返回 `400` / `413` / `415`**：请确认 `MCP-Protocol-Version` 为受支持版本、在 `2025-06-18` / `2025-11-25` 下未发送批量数组请求、`Content-Type` 为 `application/json`，且请求体未超过 `30 MB`（`upload_file` 解码后未超过 `20 MB`）。
- **返回 `503 Authentication service unavailable`**：后端读取安全配置或认证存储暂时失败，接口按 fail-closed 策略拒绝放行；请检查数据库 / KV 绑定与运行状态。
- **提示「当前后端暂不支持 MCP」或返回 `404` / `405`**：请确认后端已更新至支持 `/api/mcp` 的版本，并确认客户端使用 `POST` 方式调用。
- **工具列表中缺少部分工具或调用返回 `Unauthorized`**：当前 Token 缺少对应权限（例如修改标签需要 `manage`，列出文件需要 `list`）。请在 [安全设置](/config/security#auth) 中编辑该 Token 的权限或新建对应权限的 Token。

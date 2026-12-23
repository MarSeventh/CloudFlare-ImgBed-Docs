# 移动 API

将单个文件、整个文件夹或多个文件移到指定目录。移动文件夹时会保留子目录结构。

## 基本信息

- **端点**：`/api/manage/move/{path}`
- **方法**：`GET`
- **认证**：管理员会话或具有 `manage` 权限的 API Token
- **响应类型**：`application/json`

## 请求参数

### 路径参数

| 参数名 | 类型 | 必需 | 说明 |
|--------|------|------|------|
| `path` | string | 是 | 文件或文件夹路径，如 `photos/a.jpg` 或 `photos/trip` |

### Query 参数

| 参数名 | 类型 | 必需 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `dist` | string | 否 | 空字符串 | 目标目录，留空或省略表示根目录 |
| `folder` | boolean | 否 | `false` | 设为 `true` 时，移动整个文件夹及其内容 |
| `cursor` | string | 否 | 无 | 继续移动文件夹时，传入上次返回的 `nextCursor` |

## 功能说明

### 单文件移动

默认按文件路径移动，文件名保持不变。例如，将 `photos/a.jpg` 移到 `archive` 后，新路径为 `archive/a.jpg`。如果目标目录已有同名文件，移动失败，两个文件都会保留。

### 文件夹移动

设置 `folder=true` 后，接口会递归移动文件夹中的所有文件。`dist` 指定目标父目录，无需重复填写文件夹名称。

例如，将 `photos/trip` 移到 `archive` 后，`photos/trip/day1/a.jpg` 的新路径为 `archive/trip/day1/a.jpg`。文件夹不能移入自身或其子目录。

### 批量移动

#### 基本信息

- **端点**：`/api/manage/batch/move`
- **方法**：`POST`
- **认证**：管理员会话或具有 `manage` 权限的 API Token
- **内容类型**：`application/json`

#### 请求体

| 参数名 | 类型 | 必需 | 说明 |
|--------|------|------|------|
| `dist` | string | 是 | 目标目录，传入 `""` 表示根目录 |
| `fileIds` | string[] | 与 `folder` 二选一 | 最多 500 个不同的文件路径。所有文件直接移到目标目录，重复路径只处理一次 |
| `folder` | string | 与 `fileIds` 二选一 | 要移动的文件夹路径，保留文件夹名称和子目录结构 |
| `paged` | boolean | 否 | 设为 `true` 时，每次请求只处理一批文件 |
| `cursor` | string | 否 | 继续移动文件夹时，传入上次返回的 `nextCursor` |

以下请求会将两个文件分别移到 `archive/a.jpg` 和 `archive/b.pdf`。

```json
{
  "fileIds": ["photos/a.jpg", "docs/b.pdf"],
  "dist": "archive"
}
```

#### 分批处理

默认由服务端连续处理并汇总结果。移动大文件夹时，建议设置 `paged: true`，每批数量由服务端根据部署环境决定。

每次请求后检查 `details` 并记录失败项。如果 `indexPending` 为 `true`，请先停止操作并重建索引。否则，当 `hasMore` 为 `true` 时，按以下方式继续：

- **文件夹**：保持源路径和 `dist` 不变，将 `nextCursor` 作为下一次请求的 `cursor`。使用 `GET` 时也可以通过 Query 参数继续处理。
- **文件列表**：保持 `dist` 不变，按原顺序提交尚未出现在 `details` 中的路径。

## 响应格式

### 单文件移动成功响应

`fileId` 和 `newFileId` 分别表示移动前后的文件路径。

```json
{
  "fileId": "photos/a.jpg",
  "newFileId": "archive/a.jpg",
  "success": true,
  "cleanupPending": false,
  "indexPending": false
}
```

### 文件夹和批量移动响应字段

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `success` | boolean | 本次请求无失败项、无后续批次且索引更新和源文件清理均成功时为 `true` |
| `processed` | object[] | 已移动的文件，每项包含 `fileId` 和 `newFileId` |
| `failed` | string[] | 移动失败的文件原路径 |
| `details` | object[] | 每个文件的处理结果，字段见下表 |
| `hasMore` | boolean | 是否还有待处理的文件 |
| `nextCursor` | string 或 null | 文件夹下一批的游标，仅移动文件夹时返回 |
| `indexPending` | boolean | 为 `true` 时，请停止后续操作并在系统维护中重建索引 |
| `cleanupPending` | boolean | 为 `true` 时，文件已移到目标目录，但存储端仍有旧副本 |

`details` 中每项的字段：

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `fileId` | string | 原文件路径 |
| `newFileId` | string | 目标文件路径 |
| `success` | boolean | 文件是否已移到目标目录 |
| `error` | string | 失败原因，如 `CONFLICT` 表示目标目录已有同名文件 |
| `retryable` | boolean | 仅在值为 `true` 时单独重试该文件，目标目录取自 `newFileId` |
| `cleanupPending` | boolean | 存储端是否仍有该文件的旧副本 |

### 批量移动部分失败响应

```json
{
  "success": false,
  "processed": [
    { "fileId": "photos/a.jpg", "newFileId": "archive/a.jpg" }
  ],
  "failed": ["docs/b.pdf"],
  "details": [
    { "fileId": "photos/a.jpg", "newFileId": "archive/a.jpg", "success": true, "cleanupPending": false },
    { "fileId": "docs/b.pdf", "newFileId": "archive/b.pdf", "success": false, "error": "CONFLICT" }
  ],
  "hasMore": false,
  "indexPending": false,
  "cleanupPending": false
}
```

### 错误响应

单文件移动时，目标目录已有同名文件会返回 HTTP `409`。

```json
{
  "success": false,
  "error": "CONFLICT"
}
```

## 示例

### 移动单个文件

```bash
curl 'https://your.domain/api/manage/move/photos/a.jpg?dist=archive' \
  --header 'Authorization: Bearer your_token'
```

### 移动文件夹

```bash
curl 'https://your.domain/api/manage/move/photos/trip?folder=true&dist=archive' \
  --header 'Authorization: Bearer your_token'
```

### 分批移动文件夹

```bash
curl 'https://your.domain/api/manage/batch/move' \
  --header 'Authorization: Bearer your_token' \
  --header 'Content-Type: application/json' \
  --data '{"folder":"photos/trip","dist":"archive","paged":true}'
```

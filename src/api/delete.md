# 删除 API

删除 API 支持删除 CloudFlare ImgBed 中的文件，包括单个文件、文件夹和批量文件删除功能。

## 基本信息

- **端点**：`/api/manage/delete/{path}`
- **方法**：`GET`
- **认证**：需要`delete`权限
- **内容类型**：`application/json`

## 请求参数

### 路径参数

| 参数名 | 类型 | 必需 | 说明 |
|--------|------|------|------|
| `path` | string | 是 | 文件或文件夹路径（如file.png或your/folder） |

### Query 参数

| 参数名 | 类型 | 必需 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `folder` | boolean | 否 | `false` | 是否为文件夹删除，`true`表示删除整个文件夹及其内容 |
| `cursor` | string | 否 | 无 | 继续删除文件夹时，传入上次返回的 `nextCursor` |
| `force` | boolean | 否 | `false` | 设为 `true` 时仅删除文件记录，需同时传入 `sourceIdentity`，不支持整目录强制删除 |
| `sourceIdentity` | string | 强制删除时必需 | 无 | 删除失败时返回的记录版本 |

## 功能说明

### 单文件删除
当 `folder` 参数为 `false` 或未提供时，删除指定的单个文件。

### 文件夹删除
设置 `folder=true` 后，接口会递归删除文件夹及其所有子目录中的文件。服务端默认连续处理并汇总结果。若 `hasMore` 为 `true`，保持路径和 `folder=true` 不变，将 `nextCursor` 作为下一次请求的 `cursor`。若 `indexPending` 为 `true`，请先停止操作并重建索引。

### 批量文件删除

使用批量删除接口可以一次删除多个文件，接口会并发处理删除请求。

#### 基本信息

- **端点**：`/api/manage/delete/batch`
- **方法**：`POST`
- **认证**：需要`delete`权限
- **内容类型**：`application/json`

#### 请求体

| 参数名 | 类型 | 必需 | 说明 |
|--------|------|------|------|
| `fileIds` | string[] | 与 `folder` 二选一 | 文件路径列表，最多 500 个文件，重复路径只处理一次 |
| `folder` | string | 与 `fileIds` 二选一 | 要删除的目录路径，包含全部子目录 |
| `paged` | boolean | 否 | 设为 `true` 时，每次请求只处理一批文件 |
| `cursor` | string | 否 | 继续删除目录时，传入上次返回的 `nextCursor` |

```json
{
  "fileIds": [
    "folder/image1.jpg",
    "folder/image2.png"
  ]
}
```

大目录建议使用 `{"folder":"photos/2026","paged":true}`。当响应中 `hasMore` 为 `true` 时，保持目录不变，带上 `cursor` 继续请求。按 `fileIds` 分批删除时，按原顺序提交尚未出现在 `details` 中的路径。

### 强制删除

无法确认存储端的文件状态时，单文件删除的错误响应或批量删除的 `details` 对应项会返回 `sourceIdentity`。强制删除仅清除图床记录，无法撤销，原文件可能仍占用存储空间。

- 单文件删除时，在原请求地址后加上 `?force=true&sourceIdentity=...`，填入返回的记录版本。
- 批量或文件夹删除失败时，将选中的记录按以下格式提交至 `POST /api/manage/delete/batch`，每次最多提交 100 条。若 `hasMore` 为 `true`，继续提交尚未出现在 `details` 中的记录。

```json
{
  "force": true,
  "records": [
    { "fileId": "folder/image1.jpg", "sourceIdentity": "..." }
  ]
}
```

## 响应格式

### 单文件删除成功响应

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `success` | boolean | 删除请求处理成功时为 `true`，目标记录不存在也视为成功 |
| `fileId` | string | 请求删除的文件 ID |
| `existed` | boolean | 删除前图床中是否存在该文件记录 |

文件记录存在且删除成功时，返回 `existed: true`；记录不存在时，返回 `existed: false`。两种情况的 HTTP 状态码均为 `200`。

```json
{
  "success": true,
  "fileId": "example/image.jpg",
  "existed": true
}
```

### 文件夹和批量删除响应字段

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `success` | boolean | 当前请求无失败项、索引变更已记录且没有后续批次时为 `true` |
| `hasMore` | boolean | 是否还有待处理的文件 |
| `nextCursor` | string | 目录下一批的游标 |
| `indexPending` | boolean | 为 `true` 时，部分变更未能记入索引，请停止后续操作并重建索引 |
| `deleted` | string[] | 处理成功的文件 ID 列表，包含记录不存在的文件 |
| `missing` | string[] | `deleted` 中删除前记录不存在的文件 ID 列表 |
| `failed` | string[] / object[] | 删除失败的文件。文件夹接口返回文件 ID 数组；批量接口返回包含 `fileId` 和 `error` 的对象数组 |
| `details` | object[] | 每个文件的处理结果，字段见下表 |

`details` 中每项的字段：

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `fileId` | string | 文件 ID |
| `success` | boolean | 该文件是否处理成功，记录不存在也视为成功 |
| `existed` | boolean | `success` 为 `true` 时，表示删除前是否存在该文件记录 |
| `error` | string | 失败原因，成功时为空字符串 |
| `code` | string | 失败原因对应的错误码，`FILE_CHANGED` 表示记录已变化，本次未删除 |
| `sourceIdentity` | string | 可强制删除时返回的记录版本 |
| `retryable` | boolean | 该文件是否可以单独重试 |

需要统计实际删除的文件记录数时，统计 `details` 中 `success` 和 `existed` 均为 `true` 的项。

### 文件夹删除成功响应

```json
{
  "success": true,
  "deleted": [
    "folder/image1.jpg",
    "folder/image2.png",
    "folder/subfolder/image3.gif"
  ],
  "failed": [],
  "missing": [],
  "details": [
    { "fileId": "folder/image1.jpg", "success": true, "existed": true, "error": "" },
    { "fileId": "folder/image2.png", "success": true, "existed": true, "error": "" },
    { "fileId": "folder/subfolder/image3.gif", "success": true, "existed": true, "error": "" }
  ]
}
```

### 批量删除成功响应

```json
{
  "success": true,
  "deleted": [
    "folder/image1.jpg",
    "folder/image2.png"
  ],
  "failed": [],
  "missing": ["folder/image2.png"],
  "details": [
    { "fileId": "folder/image1.jpg", "success": true, "existed": true, "error": "" },
    { "fileId": "folder/image2.png", "success": true, "existed": false, "error": "" }
  ]
}
```

### 批量删除部分失败响应

当部分文件删除失败时，`success` 为 `false`，`failed` 中会返回失败文件及原因。

```json
{
  "success": false,
  "deleted": ["folder/image1.jpg"],
  "failed": [
    {
      "fileId": "folder/image2.png",
      "error": "Delete file failed"
    }
  ],
  "missing": [],
  "details": [
    { "fileId": "folder/image1.jpg", "success": true, "existed": true, "error": "" },
    { "fileId": "folder/image2.png", "success": false, "existed": true, "error": "Delete file failed" }
  ]
}
```

### 错误响应

```json
{
  "success": false,
  "error": "Delete file failed"
}
```

## 示例

### 删除单个文件

```bash
curl --location --request GET 'https://your.domain/api/manage/delete/example/image.jpg' \
--header 'Authorization: Bearer your_token'
```

### 删除文件夹

```bash
curl --location --request GET 'https://your.domain/api/manage/delete/example/folder?folder=true' \
--header 'Authorization: Bearer your_token'
```

### 批量删除文件

```bash
curl --location --request POST 'https://your.domain/api/manage/delete/batch' \
--header 'Authorization: Bearer your_token' \
--header 'Content-Type: application/json' \
--data '{
  "fileIds": [
    "folder/image1.jpg",
    "folder/image2.png"
  ]
}'
```

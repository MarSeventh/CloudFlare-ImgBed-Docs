# Move API

Move a file, a folder, or multiple files to another directory. Moving a folder preserves its subdirectories.

## Basic Information

- **Endpoint**: `/api/manage/move/{path}`
- **Method**: `GET`
- **Authentication**: An admin session or an API Token with `manage` permission
- **Response Type**: `application/json`

## Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `path` | string | Yes | File or folder path, such as `photos/a.jpg` or `photos/trip` |

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `dist` | string | No | Empty string | Destination directory. Leave empty or omit to move to the root directory. |
| `folder` | boolean | No | `false` | Set to `true` to move the entire folder and its contents. |
| `cursor` | string | No | None | Pass the previous `nextCursor` to continue moving a folder. |

## Functionality

### Moving a File

By default, the API moves a single file and keeps its name. For example, moving `photos/a.jpg` to `archive` gives it the path `archive/a.jpg`. If the destination already contains a file with the same name, the move fails and both files are kept.

### Moving a Folder

Set `folder=true` to move all files in the folder recursively. Specify the destination parent directory in `dist`. The API appends the folder name automatically.

For example, moving `photos/trip` to `archive` changes the path of `photos/trip/day1/a.jpg` to `archive/trip/day1/a.jpg`. You cannot move a folder into itself or one of its subdirectories.

### Batch Move

#### Basic Information

- **Endpoint**: `/api/manage/batch/move`
- **Method**: `POST`
- **Authentication**: An admin session or an API Token with `manage` permission
- **Content Type**: `application/json`

#### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `dist` | string | Yes | Destination directory. Use `""` for the root directory. |
| `fileIds` | string[] | Either this or `folder` | Up to 500 distinct file paths. Each file moves directly into the destination directory. Duplicate paths are processed once. |
| `folder` | string | Either this or `fileIds` | Path of the folder to move. The folder keeps its name and subdirectories. |
| `paged` | boolean | No | Set to `true` to process one batch per request. |
| `cursor` | string | No | Pass the previous `nextCursor` to continue moving a folder. |

The following request moves the files to `archive/a.jpg` and `archive/b.pdf`.

```json
{
  "fileIds": ["photos/a.jpg", "docs/b.pdf"],
  "dist": "archive"
}
```

#### Processing Large Batches

By default, the server processes consecutive batches and combines the results. For large folders, set `paged: true`. The server chooses the batch size based on the deployment environment.

Check `details` after each request and keep track of failures. If `indexPending` is `true`, stop and rebuild the index. Otherwise, when `hasMore` is `true`, continue as follows:

- **Folders**: Keep the source path and `dist` unchanged. Pass `nextCursor` as the next request's `cursor`. For `GET` requests, use the `cursor` query parameter.
- **File lists**: Keep `dist` unchanged and submit the paths that have not appeared in `details`, preserving their order.

## Response Format

### Successful Single File Move

`fileId` and `newFileId` give the original and destination paths.

```json
{
  "fileId": "photos/a.jpg",
  "newFileId": "archive/a.jpg",
  "success": true,
  "cleanupPending": false,
  "indexPending": false
}
```

### Folder and Batch Move Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | `true` when this request has no failures, no batches remain, and both the index update and source cleanup succeeded. |
| `processed` | object[] | Files moved successfully. Each entry contains `fileId` and `newFileId`. |
| `failed` | string[] | Original paths of files that could not be moved. |
| `details` | object[] | Individual file results, described below. |
| `hasMore` | boolean | Whether more files remain to be processed. |
| `nextCursor` | string or null | Cursor for the next batch. Only returned for folder moves. |
| `indexPending` | boolean | If `true`, stop processing and rebuild the index in System Maintenance. |
| `cleanupPending` | boolean | If `true`, files reached the destination, but copies remain in the original storage location. |

Each entry in `details` contains the following fields:

| Field | Type | Description |
|-------|------|-------------|
| `fileId` | string | Original file path. |
| `newFileId` | string | Destination file path. |
| `success` | boolean | Whether the file reached the destination. |
| `error` | string | Reason for failure. For example, `CONFLICT` means the destination already contains a file with the same name. |
| `retryable` | boolean | Retry the file individually only when `true`. Use the parent directory of `newFileId` as the destination. |
| `cleanupPending` | boolean | Whether a copy of this file remains in the original storage location. |

### Partial Batch Move Failure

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

### Error Response

A single file move returns HTTP `409` if the destination already contains a file with the same name.

```json
{
  "success": false,
  "error": "CONFLICT"
}
```

## Examples

### Move a File

```bash
curl 'https://your.domain/api/manage/move/photos/a.jpg?dist=archive' \
  --header 'Authorization: Bearer your_token'
```

### Move a Folder

```bash
curl 'https://your.domain/api/manage/move/photos/trip?folder=true&dist=archive' \
  --header 'Authorization: Bearer your_token'
```

### Move a Folder in Batches

```bash
curl 'https://your.domain/api/manage/batch/move' \
  --header 'Authorization: Bearer your_token' \
  --header 'Content-Type: application/json' \
  --data '{"folder":"photos/trip","dist":"archive","paged":true}'
```

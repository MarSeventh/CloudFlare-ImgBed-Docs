# Delete API

The Delete API supports deleting files in CloudFlare ImgBed, including single file, folder, and batch file deletion functionality.

## Basic Information

- **Endpoint**: `/api/manage/delete/{path}`
- **Method**: `GET`
- **Authentication**: `delete` privileges required
- **Content Type**: `application/json`

## Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `path` | string | Yes | File path or folder path(e.g., `file.png` or `your/folder`) |

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `folder` | boolean | No | `false` | Whether it's a folder deletion, `true` means delete entire folder and its contents |
| `cursor` | string | No | None | Pass the previous `nextCursor` to continue deleting a folder. |
| `force` | boolean | No | `false` | Set to `true` to remove only the file record. Requires `sourceIdentity` and cannot be combined with `folder=true`. |
| `sourceIdentity` | string | For forced deletion | None | Record version returned by the failed deletion |

## Functionality

### Single File Deletion
When the `folder` parameter is `false` or not provided, deletes the specified single file.

### Folder Deletion
Set `folder=true` to delete all files in the folder and its subdirectories recursively. By default, the server processes consecutive batches and combines the results. If `hasMore` is `true`, keep the same path and `folder=true`, and pass `nextCursor` as the next request's `cursor`. If `indexPending` is `true`, stop and rebuild the index before continuing.

### Batch File Deletion

Use the batch deletion endpoint to delete multiple files in one request. Files are deleted concurrently.

#### Basic Information

- **Endpoint**: `/api/manage/delete/batch`
- **Method**: `POST`
- **Authentication**: `delete` privileges required
- **Content Type**: `application/json`

#### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `fileIds` | string[] | Either this or `folder` | Up to 500 file paths. Duplicate paths are processed once. |
| `folder` | string | Either this or `fileIds` | Directory to delete, including all subdirectories |
| `paged` | boolean | No | Set to `true` to process one batch per request |
| `cursor` | string | No | Pass the previous `nextCursor` to continue deleting a folder |

```json
{
  "fileIds": [
    "folder/image1.jpg",
    "folder/image2.png"
  ]
}
```


For large folders, use `{"folder":"photos/2026","paged":true}`. While `hasMore` is `true`, repeat the request with the same folder and the returned cursor. For a batch of file IDs, submit the paths that have not yet appeared in `details`, preserving their order.

### Force Deletion

When ImgBed cannot confirm the file's status in storage, it returns `sourceIdentity` in the single-file error response or the corresponding entry in `details`. Forced deletion permanently removes the ImgBed record. The original file may still occupy storage space.

- For a single file, append `?force=true&sourceIdentity=...` to the original URL using the returned version.
- For batch or folder failures, send the selected records to `POST /api/manage/delete/batch` as shown below. Send up to 100 records per request. If `hasMore` is `true`, resubmit only records not yet listed in `details`.

```json
{
  "force": true,
  "records": [
    { "fileId": "folder/image1.jpg", "sourceIdentity": "..." }
  ]
}
```

## Response Format

### Single File Deletion Success Response

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | `true` when the deletion request succeeds; an already absent record also counts as success |
| `fileId` | string | The file ID requested for deletion |
| `existed` | boolean | Whether the file record existed in ImgBed before deletion |

Deleting an existing record returns `existed: true`. An already absent record returns `existed: false`. Both cases return HTTP `200`.

```json
{
  "success": true,
  "fileId": "example/image.jpg",
  "existed": true
}
```

### Folder and Batch Deletion Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | `true` when this request has no failures, the index changes were recorded and no more batches remain |
| `hasMore` | boolean | Whether more files remain to be processed |
| `nextCursor` | string | Cursor for the next batch in this folder |
| `indexPending` | boolean | If `true`, some index changes could not be recorded. Stop processing and rebuild the index. |
| `deleted` | string[] | Successfully processed file IDs, including files whose records were already absent |
| `missing` | string[] | The subset of `deleted` whose records were absent before deletion |
| `failed` | string[] / object[] | Failed deletions. Folder deletion returns file IDs; batch deletion returns objects containing `fileId` and `error` |
| `details` | object[] | Per-file results, with the fields listed below |

Each item in `details` contains:

| Field | Type | Description |
|-------|------|-------------|
| `fileId` | string | File ID |
| `success` | boolean | Whether the file was processed successfully; an already absent record also counts as success |
| `existed` | boolean | When `success` is `true`, indicates whether the file record existed before deletion |
| `error` | string | Failure reason, or an empty string on success |
| `code` | string | Error code. `FILE_CHANGED` means the record changed and was kept. |
| `sourceIdentity` | string | Record version, returned when forced deletion is available |
| `retryable` | boolean | Whether this file can be retried separately |

To count records actually deleted, count the items in `details` where both `success` and `existed` are `true`.

### Folder Deletion Success Response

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

### Batch Deletion Success Response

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

### Partial Batch Deletion Failure Response

When some files cannot be deleted, `success` is `false` and `failed` contains each failed file and its reason.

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

### Error Response

```json
{
  "success": false,
  "error": "Delete file failed"
}
```

## Examples

### Delete Single File

```bash
curl --location --request GET 'https://your.domain/api/manage/delete/example/image.jpg' \
--header 'Authorization: Bearer your_token'
```

### Delete Folder

```bash
curl --location --request GET 'https://your.domain/api/manage/delete/example/folder?folder=true' \
--header 'Authorization: Bearer your_token'
```

### Batch Delete Files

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

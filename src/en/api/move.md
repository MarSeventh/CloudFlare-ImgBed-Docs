# Move API

Move files or an entire folder to another directory. Requests require an admin session or an API Token with `manage` permission.

## Move a File or Folder

Use `GET /api/manage/move/{path}` with the destination directory in `dist`. Leave `dist` empty for the root directory. Add `folder=true` to move a folder.

For example, moving `photos/trip` to `archive` changes the path of `photos/trip/day1/a.jpg` to `archive/trip/day1/a.jpg`.

```bash
curl 'https://your.domain/api/manage/move/photos/trip?folder=true&dist=archive' \
  --header 'Authorization: Bearer your_token'
```

Existing files at the destination are preserved. A folder cannot be moved into itself or its descendants.

## Batch Move

Send JSON to `POST /api/manage/batch/move`. Use `fileIds` for individual files or `folder` for a directory tree.

```json
{
  "fileIds": ["photos/a.jpg", "docs/b.pdf"],
  "dist": "archive",
  "paged": true
}
```

This moves the files to `archive/a.jpg` and `archive/b.pdf`. To keep the directory structure, use `{"folder":"photos","dist":"archive","paged":true}`.

### Processing Large Batches

For large folders, set `paged: true`. The server chooses the batch size based on the deployment. Check `details` and `failed` after each request and keep track of failures.

- For folders, while `hasMore` is `true`, keep `folder` and `dist` unchanged and pass `nextCursor` as the next request's `cursor`.
- For `fileIds`, submit up to 500 distinct paths per request. Send the paths that have not yet appeared in `details`, preserving their order.

## Results

A successful single-file move returns `fileId` and `newFileId`. Folder and batch requests return the old and new paths in `processed` and list unsuccessful files in `failed`.

| Field | Meaning |
| --- | --- |
| `success` | `true` when this request succeeded and no more batches remain |
| `details` | Source and destination paths, outcome and error for each file. Retry only files marked `retryable`. |
| `indexPending` | The index changes could not be recorded. Stop processing and rebuild the index. |
| `cleanupPending` | Files reached their destination, but copies remain in the original storage location. |

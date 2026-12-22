# 移动 API

将文件或整个文件夹移到指定目录。请求需要管理员会话或具有 `manage` 权限的 API Token。

## 移动单个文件或文件夹

使用 `GET /api/manage/move/{path}`，通过 `dist` 指定目标目录，留空表示根目录。移动文件夹时加上 `folder=true`。

例如，将 `photos/trip` 移到 `archive` 后，`photos/trip/day1/a.jpg` 的新路径为 `archive/trip/day1/a.jpg`。

```bash
curl 'https://your.domain/api/manage/move/photos/trip?folder=true&dist=archive' \
  --header 'Authorization: Bearer your_token'
```

已有同名文件会保留。文件夹不能移入自身或其子目录。

## 批量移动

向 `POST /api/manage/batch/move` 发送 JSON 请求。使用 `fileIds` 选择多个文件，或使用 `folder` 移动整个目录。

```json
{
  "fileIds": ["photos/a.jpg", "docs/b.pdf"],
  "dist": "archive",
  "paged": true
}
```

以上请求将两个文件分别移到 `archive/a.jpg` 和 `archive/b.pdf`。如需保留子目录结构，请使用 `{"folder":"photos","dist":"archive","paged":true}`。

### 分批处理

大目录建议设置 `paged: true`，由服务器根据部署平台决定每批数量。每次检查 `details` 和 `failed`，并保存失败项。

- 当 `hasMore` 为 `true` 时，目录请求保持 `folder` 和 `dist` 不变，将返回的 `nextCursor` 作为下一次的 `cursor`。
- 使用 `fileIds` 时，每次最多提交 500 个不同路径。按原顺序继续提交尚未出现在 `details` 中的文件。

## 处理结果

单文件移动成功后返回 `fileId` 和 `newFileId`。目录和批量请求通过 `processed` 返回已移动文件的新旧路径，`failed` 列出失败的文件。

| 字段 | 含义 |
| --- | --- |
| `success` | 当前请求全部成功且没有后续批次时为 `true` |
| `details` | 每个文件的路径、目标路径、处理结果和失败原因。仅重试标记为 `retryable` 的文件 |
| `indexPending` | 索引变更未能写入，请停止后续操作并重建索引 |
| `cleanupPending` | 文件已移到目标目录，但存储端仍有旧副本 |

# EdgeOne Pages 部署

EdgeOne Pages（控制台中也称 EdgeOne Makers）可以托管图床前端和后端。数据库保存文件记录和站点设置，原文件保存在您配置的[存储渠道](../config/upload)中。

## 准备数据库

新站点推荐使用 Turso。已有 Cloudflare D1 的站点也可以继续使用原库。只需配置下面一组环境变量。

| 数据库 | 服务端环境变量 | 获取方式 |
| --- | --- | --- |
| Turso / libSQL | `TURSO_DATABASE_URL`、`TURSO_AUTH_TOKEN` | 在 [Turso](https://turso.tech/) 创建数据库，复制 `libsql://` 或 HTTPS 地址，创建允许读写该库的令牌 |
| Cloudflare D1 | `CF_ACCOUNT_ID`、`CF_D1_DATABASE_ID`、`CF_API_TOKEN` | 在 Cloudflare 控制台复制账户 ID、数据库 ID，创建具有目标账户 D1 编辑权限的 API 令牌 |

在**空库**的 SQL 控制台执行仓库中的 [database/init.sql](https://github.com/MarSeventh/CloudFlare-ImgBed/blob/main/database/init.sql)。已有数据库请先备份，按[版本更新](./update)检查是否需要迁移。切换数据库不会自动复制文件记录、设置或存储凭据。

如果同时填写了两组配置，必须用 `DB_PROVIDER` 指定 `turso` 或 `d1`。远程 D1 通过 REST API 查询，受 [Cloudflare API 频率限制](https://developers.cloudflare.com/fundamentals/api/reference/limits/)约束。访问量较大的 D1 站点建议使用 [Cloudflare Workers](./worker) 的原生绑定。

## 创建项目并配置访问权限

1. 在 EdgeOne 控制台新建**直接上传**类型的项目，选择合适的加速区域，记下项目名。
2. 在项目的生产环境变量中填写上表中的数据库配置。
3. 设置 `BASIC_USER` 和 `BASIC_PASS` 保护管理端。设置 `AUTH_CODE` 可限制上传。已有站点请同时检查数据库中保存的[安全设置](../config/security)，其优先级高于环境变量。

请将密钥保存在服务端，避免使用前端环境变量前缀。数据库和存储凭据无需写进代码或 GitHub 仓库。

## 部署项目

### 使用 GitHub Actions

Fork [项目仓库](https://github.com/MarSeventh/CloudFlare-ImgBed)，在 **Settings → Secrets and variables → Actions** 中添加：

- 在 **Variables** 中设置 `EDGEONE_PROJECT_NAME`，填写刚创建的项目名。
- 在 **Secrets** 中设置 `EDGEONE_API_TOKEN`，填写可部署该项目的 EdgeOne API 令牌。

在 **Actions** 中选择 **Deploy to EdgeOne Pages**，点击 **Run workflow**，确认分支后运行。此工作流会发布到项目的生产环境。更新代码或修改环境变量后，需要手动再次运行。

### 使用本地命令行

安装 Node.js 22，在图床后端仓库根目录执行以下命令。将 `my-imgbed` 换成项目名。国际站使用 `--site global`，中国站使用 `--site china`。

```sh
npm ci --workspace=@cloudflare-imgbed/common --workspace=@cloudflare-imgbed/edgeone --omit=dev
npm run build:edgeone
cd data/edgeone
npx --yes edgeone@1.7.15 login --site global
npx --yes edgeone@1.7.15 makers link --mode link_existing --skip-env-sync --name my-imgbed
npx --yes edgeone@1.7.15 makers deploy --env production --name my-imgbed --skip-ai-gateway-sync
```

请在 `data/edgeone` 目录中部署，直接上传 `frontend-dist` 只会发布静态页面。CLI 会将项目环境变量写入本地 `.env` 和 `.edgeone/` 下的服务端函数包。请勿提交或分享这些文件。

## 验证和使用

打开 `/dashboard` 登录管理端，配置至少一个[上传渠道](../config/upload)。可以先上传一张图片，再上传大于 5 MiB 的文件，检查文件列表和原图链接。出现数据库配置错误时，请检查生产环境变量和表结构，修改环境变量后重新部署。

- 上传经过 Node.js 云函数。网页对支持分片的渠道使用 5 MiB 分片。WebDAV 存储渠道不支持分片，网页单文件上限为 5 MiB。直接调用 API 时请为表单字段预留空间，云函数请求体和响应体上限均为 [6 MB](https://pages.edgeone.ai/document/cloud-functions)。
- `/file/` 由边缘函数提供下载。平台可能将 HEAD 响应的 `Content-Length` 设为 0，可读取 `X-File-Size`，或发送 `Range: bytes=0-0` 并查看 `Content-Range` 中的总大小。
- 此部署方式不提供 Cloudflare 图片缩放或原生 R2 绑定。R2 可通过 S3 兼容接口接入。
- 到期文件会立即停止访问，每天 UTC 02:00 自动清理一批，也可以在管理端手动清理。

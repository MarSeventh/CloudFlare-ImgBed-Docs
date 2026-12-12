# 前端资源 CDN

## 什么时候开启

如果上传页或管理后台打开较慢，可以让浏览器从 CDN 加载脚本、样式、字体和内置图片，减少本站的带宽占用。此功能**只加速网页资源**，不改变用户文件的上传、下载方式或访问链接。

在 **系统设置 → 网页设置 → 全局设置** 中打开 **前端资源 CDN**，选择 **CDN 服务商**，保存后刷新页面。此功能默认关闭。关闭时隐藏服务商选项，但保留上次选择。

![网页设置中已开启前端资源 CDN，展开的服务商列表默认选中 jsDelivr（自动线路）](/images/deployment/asset-cdn-settings.png)

## 工作原理 {#build-check}

生产环境采用严格校验。开启并保存时，系统会比对当前部署与官方发布的 `cloudflare-imgbed` 资源包。只有包版本、完整 Git 提交和前端文件的 SHA-256 摘要都一致，才会锁定该版本，避免新版页面加载旧版脚本。切换服务商不会更换版本。

本站在 `index.html` 中写入 CDN 地址，浏览器直接请求资源。资源加载失败（如 `404`、`503` 或网络中断）时，浏览器会自动回退到本站的同名文件，无需刷新页面。本站也加载失败时不会反复重试。

::: tip 开关是灰色的？
请检查 `frontend-dist/.sanyue-build.json`。清单缺失、构建时有未提交的改动，或找不到匹配的官方版本时，网站仍使用本站资源。

Cloudflare Pages 通过 Git 部署时，将构建命令设为 `node .github/workflows/scripts/build-info.mjs --write-manifest`，输出目录设为 `frontend-dist`。项目的 Workers 部署工作流和官方 Docker 镜像已包含这一步。
:::

## 如何选择服务商

下表中的「全部」指 JS、CSS、字体和内置图片。入口 HTML、首屏加载动画、API、用户文件和自定义外链都不经过此 CDN。

| 服务商 | 加速资源 | 适用场景与限制 |
| --- | --- | --- |
| jsDelivr（自动线路） | 全部 | 建议先试用此默认线路。[服务条款](https://github.com/jsdelivr/jsdelivr/blob/master/Terms%20of%20Use.md)禁止将其用作图床存储。 |
| [JSDMirror](https://github.com/jsdmirror/JSDMirror) | 全部 | 国内访问自动线路较慢时可试用此第三方镜像，[不保证可用性](https://github.com/jsdmirror/JSDMirror/blob/main/SLA.md)。 |
| [ZStatic](https://www.zstatic.net/) | <span style="white-space: nowrap">图片除外<sup><a href="#zstatic-note" aria-label="注 1：ZStatic 资源限制">[1]</a></sup></span> | **禁止未备案与违规网站使用**。 |
| jsDelivr / Fastly、Gcore、TestingCF、Quantil | 全部 | 仅用于对比线路或排查故障。[官方不建议用于生产环境](https://github.com/jsdelivr/jsdelivr/issues/18656#issuecomment-3138941560)。 |

<strong id="zstatic-note">[1]</strong> ZStatic 的 npm 服务[不允许加速图片](https://www.zstatic.net/guide/tech/unpkg-supported-filetypes/)。选择 ZStatic 后，脚本、样式和字体通过 CDN 加载，Logo、背景图等内置图片仍从本站加载。

## 本地开发与模拟 CDN

两种调试模式仅在本地 Pages 开发环境（`NODE_ENV=development`）生效。`pnpm run start` 自动传入 `SANYUE_LOCAL_PAGES_DEV=1`。前两项可写入后端根目录的 `.dev.vars`，不设置时沿用生产校验。修改后重启，切换模式后重新开启并保存 CDN 设置。

| 变量 | 用途 |
| --- | --- |
| `ASSET_CDN_DEV_MODE=preview` | 开启并保存时锁定官方 `assets` 标签对应的版本。若本地文件名不同，请改用模拟 CDN。 |
| `ASSET_CDN_DEV_BASE` | 指定包含 `js/`、`css/` 等目录的 HTTP(S) 地址，优先于 `preview`。浏览器会执行其中的脚本，**只填可信地址**。服务商的图片限制仍生效。 |
| `ASSET_CDN_MOCK_HOST`、`ASSET_CDN_MOCK_PORT` | 模拟服务的进程环境变量，默认 `127.0.0.1` 和 `9000`。修改后同步调整 `ASSET_CDN_DEV_BASE`。 |

测试未发布的前端时，将构建产物同步到后端的 `frontend-dist/`。可用 `pnpm run start:cdn-local` 同时启动两项服务；要单独停掉模拟 CDN，请在后端根目录打开两个终端：

```bash
# 终端 1：模拟 CDN，提供 frontend-dist/ 中的静态资源
pnpm run start:cdn-mock

# 终端 2：本地 Pages 站点
pnpm run start --binding "ASSET_CDN_DEV_BASE=http://127.0.0.1:9000"
```

打开 `http://127.0.0.1:8080`，开启并保存设置。在浏览器的「网络」面板禁用缓存，刷新后确认 JS 从 `9000` 端口加载。在终端 1 按 `Ctrl+C` 停掉模拟 CDN，再刷新，应看到同名文件从 `8080` 端口加载成功。

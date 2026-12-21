# 前端资源 CDN

## 什么时候开启

如果上传页或管理后台打开较慢，可以让浏览器从 CDN 加载脚本、样式、字体和内置图片，减少本站的带宽占用。此功能**只加速网页资源**，不改变用户文件的上传、下载方式或访问链接。

在 **系统设置 → 网页设置 → 全局设置** 中打开 **前端资源 CDN**，选择 **CDN 服务商**，保存后刷新页面。此功能默认关闭。关闭时隐藏服务商选项，但保留上次选择。未开启时网站保持原有静态加载与缓存行为，不增加额外开销。

![网页设置中已开启前端资源 CDN，展开的服务商列表默认选中 jsDelivr（自动线路）](/images/deployment/asset-cdn-settings.png)

## 工作原理与升级恢复 {#build-check}

### 构建校验与版本锁定
开启并保存时，系统会比对当前部署的 `frontend-dist/.sanyue-build.json` 与官方发布的 `cloudflare-imgbed` 资源包。只有包版本、完整 Git 提交和前端文件的 SHA-256 摘要都一致，才会锁定该版本，避免新版页面加载旧版脚本。切换服务商不会更换已验证版本。

### 升级保留与自动恢复
用户是否开启 CDN 与当前构建的校验结果分开保存：
- 升级到新版本后，网站会**保留你的开启意愿**，期间修改站点标题等其他设置也不会清除；
- 在新版本通过官方校验前，页面会先安全地使用本站资源；
- 后台异步校验确认新版本与官方发布包匹配后，会自动恢复 CDN 加速，无需每次更新后手动重开。

### 自动回退与 `?local=1` 应急跳过
开启 CDN 后，本站在 `index.html` 中写入 CDN 配置，由浏览器直连 CDN 请求静态资源：
- 资源返回 `404` / `503`、请求超时挂起，或返回 `200` 空内容导致应用未启动时，浏览器会自动回退到本站同名文件；
- 若本站资源也加载失败，加载页会显示错误提示并提供「重试」按钮，不会一直停在加载动画；
- 访问任意页面时加上查询参数 `?local=1`（例如 `https://你的域名/?local=1` 或 `https://你的域名/systemConfig?local=1#page`），本次访问会直接跳过 CDN，强制使用本站静态资源，方便在网络异常时快速进入后台调整线路。

## 如何选择服务商

下表中的「全部」指 JS、CSS、字体和内置图片。入口 HTML、首屏加载动画、API、用户文件和自定义外链都不经过此 CDN。

| 服务商 | 加速资源 | 适用场景与限制 |
| --- | --- | --- |
| jsDelivr（自动线路） | 全部 | 默认线路。[服务条款](https://github.com/jsdelivr/jsdelivr/blob/master/Terms%20of%20Use.md)禁止将其用作图床存储。 |
| jsDelivr / Fastly、Gcore、TestingCF、Quantil | 全部 | jsDelivr 指定接入线路，可根据所在地区网络质量切换选用。 |
| [JSDMirror](https://github.com/jsdmirror/JSDMirror) | 全部 | 国内访问 jsDelivr 较慢时可试用此第三方镜像，[不保证可用性](https://github.com/jsdmirror/JSDMirror/blob/main/SLA.md)。 |
| [ZStatic](https://www.zstatic.net/) | <span style="white-space: nowrap">图片除外<sup><a href="#zstatic-note" aria-label="注 1：ZStatic 资源限制">[1]</a></sup></span> | **禁止未备案与违规网站使用**。 |

<strong id="zstatic-note">[1]</strong> ZStatic 的 npm 服务[不允许加速图片](https://www.zstatic.net/guide/tech/unpkg-supported-filetypes/)。选择 ZStatic 后，脚本、样式和字体通过 CDN 加载，Logo、背景图等内置图片仍从本站加载。

## 常见问题排查

::: tip 开关是灰色的 / 无法开启？
1. 检查部署产物中是否存在 `frontend-dist/.sanyue-build.json`。
   - **Cloudflare Pages（Git 部署）**：请将构建命令设为 `node .github/workflows/scripts/build-info.mjs --write-manifest`，输出目录设为 `frontend-dist`。
   - **Cloudflare Workers / 官方 Docker 镜像**：官方部署流程已自动生成构建清单。
2. 确认当前部署来自官方已发布的干净提交（二开或存在未提交改动时不会匹配官方包，站点将自动使用本站资源）。
3. 打开网页设置页时会后台异步检查 npm Registry；若当前部署环境暂时无法访问 npm Registry，请稍后刷新重试。
4. 若某条 CDN 线路在当前网络下访问受阻，可先用 `/systemConfig?local=1#page` 访问后台切换其他服务商或关闭开关。
:::

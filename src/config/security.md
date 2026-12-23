---
outline: [2, 3]
---

# 安全设置

在管理后台进入 **系统设置 → 安全设置**，管理登录认证、API Token、上传审查和文件访问权限。

## 认证管理 {#auth}

- **用户端认证**：设置网页上传和 API 认证使用的上传密码。
- **管理端认证**：设置登录管理后台的用户名和密码。
- **API Token 管理**：为不同应用创建 Token，分别设置权限和有效期。通过接口管理 Token 请参阅 [Token 管理 API](/api/token)。
- **MCP 接入**：查看本站 `/api/mcp` 端点地址、检测接口连通性，并在「接入指南」弹窗中复制客户端配置。完整客户端接入步骤与 15 个工具权限对照请参阅 [MCP 接入](/mcp/)。

## 上传管理

### 图像审查 {#image-review}

图像审查仅适用于非分块上传。开启审查后，选择以下一种审查服务。

#### ModerateContent

填写 [ModerateContent](https://moderatecontent.com/) 提供的 API Key。该服务目前已不支持免费注册。

#### nsfwjs

使用 Docker 部署审查服务。

```bash
docker run -d -p 127.0.0.1:5000:5000/tcp \
  --env PORT=5000 \
  --restart=always \
  eugencepoi/nsfw_api:latest
```

在 **API 路径** 中填入审查服务地址，例如 `https://nsfwjs.example.com`。

### 上传 IP 管理 {#upload-ip}

**记录上传 IP** 默认开启。关闭并保存后，新上传的文件不再保存 IP 和归属地，也不计入 **用户管理** 中的 IP 上传统计。已有记录和 IP 封禁不受影响。

#### IP 归属地查询

开启 **记录上传 IP** 后，可打开 **IP 归属地查询**，选择 **自定义 API**。图床会将上传者的 IP 发送到你配置的服务。关闭 IP 记录后，图床会停止查询并保留查询配置。

- **API 路径**：填写查询服务的地址，例如 `https://api.example.com/ip`。
- **查询参数**：用 `{ip}` 代表上传者的 IP。例如，参数名填写 `ip`、值填写 `{ip}`，请求地址为 `https://api.example.com/ip?ip=192.0.2.1`。
- **响应字段**：按显示顺序填写 JSON 字段路径，支持多层字段和数组下标，例如 `country.name`、`items[0].city`。

例如，查询服务返回以下内容时，依次添加 `country.name` 和 `city`，文件详情中的归属地就会显示为 `中国，深圳`。

```json
{
  "country": { "name": "中国" },
  "city": "深圳"
}
```

查询失败或没有读到指定字段时，文件仍可正常上传，详情中只显示上传 IP。

## 访问管理 {#access}

- 域名过滤
  - 放行域名：允许访问的域名列表（留空放行所有域名，否则需要手动添加图床自身域名）
- 白名单模式：启用后仅允许加入白名单的文件被访问

### 图片尺寸处理 {#image-resizing}

- **是否开启**：默认关闭。开启后，[读取 API](/api/file) 可通过 `width`、`height` 和 `fit` 参数处理图片尺寸
- **允许尺寸**：留空时允许任意合法尺寸；也可填写 `320xauto,autox480,1280x720` 等以英文逗号分隔的组合。`auto` 表示不限制对应的一边，数值范围为 `1`–`4096`

::: warning 注意
Cloudflare Pages 部署还需在 Cloudflare 控制台进入 **构建 → 媒体 → Images → 转换**，开启图片转换功能。URL 图片转换不支持 `pages.dev` 域名，请为 Pages 项目绑定已接入 Cloudflare 的自定义域名后使用。
:::

### 会话安全策略

- **Secure 模式**：开启后，Session Cookie 将附带 `Secure` 属性，仅通过 HTTPS 连接传输。请确保您的站点已启用 HTTPS，否则浏览器将无法发送 Cookie，导致登录失效。默认关闭。
- **用户端会话有效期**：用户端登录后 Session 的有效时长，单位为天，最小值为 1，默认 `14` 天。
- **管理员端会话有效期**：管理员端登录后 Session 的有效时长，单位为天，最小值为 1，默认 `14` 天。

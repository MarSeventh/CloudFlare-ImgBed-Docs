<!-- #region fork -->
1. 访问 [CloudFlare ImgBed 项目](https://github.com/MarSeventh/CloudFlare-ImgBed)
2. 点击右上角的 **Fork** 按钮
3. 选择您的 GitHub 账户，点击 **Create fork**
<!-- #endregion fork -->

<!-- #region github-secrets -->
在 Fork 仓库中进入 **Settings → Secrets and variables → Actions → Secrets**，点击 **New repository secret**，按下表逐项添加所需的 Secret。
<!-- #endregion github-secrets -->

<!-- #region actions-update -->
首次部署后，向 Fork 的 `main` 分支推送代码会自动触发部署。若要每天同步上游更新，请[启用 Upstream Sync](./update#auto-update)。如果部署后修改了 GitHub Secrets，请手动运行对应的部署工作流。
<!-- #endregion actions-update -->

<!-- #region cloud-upload -->
部署完成后，前往[上传设置](/config/upload)添加存储渠道，再上传一个文件确认配置生效。
<!-- #endregion cloud-upload -->

<!-- #region local-upload -->
内置 R2 渠道默认将文件保存在本地。如需接入其他存储服务，请前往[上传设置](/config/upload)添加渠道。
<!-- #endregion local-upload -->

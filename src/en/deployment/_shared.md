<!-- #region fork -->
1. Visit [CloudFlare ImgBed](https://github.com/MarSeventh/CloudFlare-ImgBed)
2. Click **Fork** in the upper right corner
3. Select your GitHub account and click **Create fork**
<!-- #endregion fork -->

<!-- #region github-secrets -->
In your fork, go to **Settings → Secrets and variables → Actions → Secrets**. Click **New repository secret** for each secret listed below.
<!-- #endregion github-secrets -->

<!-- #region cloud-upload -->
After deployment, go to [Upload Settings](/en/config/upload) to add a storage channel, then upload a file to check that it works.
<!-- #endregion cloud-upload -->

<!-- #region local-upload -->
The built-in R2 channel stores files locally. To connect an external storage service, go to [Upload Settings](/en/config/upload).
<!-- #endregion local-upload -->

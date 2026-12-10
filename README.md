<p align="center"><img src="icon.svg" alt="HakoBot" width="72" /></p>

<h1 align="center">HakoBot</h1>

<p align="center">
  面向 Amazon 跨境电商的个人 Windows 桌面工作台。<br />
  A personal Windows desktop workbench for Amazon cross-border sellers.
</p>

<p align="center">
  <a href="https://captaintian888.github.io/HakoBot-releases/">介绍页 / Website</a> ·
  <a href="https://github.com/CaptainTian888/HakoBot-releases/releases/latest">下载 / Download</a> ·
  <a href="docs/manual.md">使用手册</a> / <a href="docs/manual.en.md">User manual</a>
</p>

本仓库只放 HakoBot 的介绍页、Windows 安装包和更新清单，不放源码。应用内的“检查更新”从这里的 Releases 读取 `latest.yml`。

This repository holds only HakoBot's website, Windows installers and update manifests, not source code. The app's "Check for updates" reads `latest.yml` from the Releases here.

## 安装 / Install

1. 从 [Releases](https://github.com/CaptainTian888/HakoBot-releases/releases/latest) 下载 `hakobot-windows-setup.exe`，用发布说明里的 SHA-256 核对。
   Download `hakobot-windows-setup.exe` and check it against the SHA-256 in the release notes:

   ```powershell
   certutil -hashfile hakobot-windows-setup.exe SHA256
   ```

2. 运行安装器。安装包目前未签名，SmartScreen 拦截时点“更多信息”→“仍要运行”。
   Run the installer. It is unsigned for now; in SmartScreen choose "More info" → "Run anyway".

Windows 10/11 x64，按用户安装，不需要管理员。 / Windows 10/11 x64, per-user install, no administrator needed.

## 许可 / License

MIT.

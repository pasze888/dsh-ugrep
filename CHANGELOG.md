# 变更日志

本文件格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### Added

- 支持在 Linux 的 DSH Bash 中用 ugrep 执行 grep 命令，不修改系统全局 PATH。
- 新增对 Windows Git Bash 和 `win_bash` 的实验性支持，尚待 Windows 实机验证。

### Fixed

- 修复 Linux 上递归搜索漏掉隐藏文件和目录的问题。
- 修复 Linux 上 `-Z` 误启用模糊搜索的问题，现在按 GNU grep 的约定用 NUL 分隔文件名。

# 开发与贡献

本项目是 DSH Host 插件，使用 JavaScript ESM 和 Node.js 内置模块，无构建步骤。使用与目标 DSH 版本兼容的 Node.js。用户安装和会话验证见 [README](README.md)。

## 修改前先确认执行路径

[插件入口](index.js) 在 Cordis effect 中包装服务方法。卸载时只恢复自己仍持有的包装；若另一个插件后来又包装了该方法，旧包装应停止注入并继续转发。

### Linux

`shell.resolve()` 先生成原始执行规格。只有 Bash 服务收到 `request.dshEnv.DSH_SHELL === "1"` 时，插件才考虑前置 `bin`。优先使用请求已有的 PATH，找不到可执行的 `/usr/bin/ugrep` 时返回原规格。

### Windows（实验性）

`win_bash` 不走 Linux 的 `shell.resolve()`。因此 Windows 包装 `subprocess.spawn()`，由 [windows.js](windows.js) 识别两种请求：

- Git Bash：`bash` 或 `bash.exe`，参数以 `-c` 开头，且 `DSH_SHELL=1`。
- `@linxin666/dsh-win-bash`：参考 0.4.45 的 [MinGit 启动方式](https://github.com/zhu1090093659/dsh-web/blob/HEAD/packages/dsh-win-bash/src/shell.ts)，匹配 `--norc --noprofile -s`、`MSYSTEM=MSYS` 和 `dsh-win-bash-` 临时目录前缀。

检查 PATH 时保留键名大小写，用分号分隔。仅当绝对目录中存在 `ugrep.exe` 时前置 `win-bin`。不要改写原始 argv 或替换 MinGit 的 Bash。上游调整启动参数后，应先核对新版本源码和实际请求，不要放宽到所有子进程。

### 为什么用 `exec -a grep`

[Linux 代理](bin/grep) 和 [Windows 代理](win-bin/grep) 通过 `argv[0]` 请求原生 grep 兼容模式。`ugrep -G` 只选择基本正则，不能恢复隐藏文件搜索；再加 `--hidden` 也不能纠正 `-Z` 的模糊匹配语义。修改代理时同时检查版本标记、隐藏文件和 NUL 字节。

## 测试

从仓库根目录执行。Linux 测试需要本机装有 DSH、GNU grep 和 ugrep。如果用 npm 全局安装 DSH，可直接运行：

```bash
node test.mjs "$(npm root -g)/@deepseek-ai/dsh"
node test-windows.mjs
```

其他安装方式请将第一个命令的参数替换为包含 `node_modules/@deepseek-ai` 的 DSH 安装目录。Linux 测试加载实际 Cordis 和本地执行器，解析请求后由 Node 启动 Bash，不经过 DSH 沙箱。Windows 测试在非 Windows 平台只验证请求选择、PATH 合并和回退；`SKIP` 表示未运行原生测试。

在 Windows 上安装 ugrep，将实际的 Git Bash 或 MinGit 可执行文件路径传给测试：

```powershell
node test-windows.mjs "C:\Program Files\Git\bin\bash.exe"
```

该测试对传入的 Bash 模拟两种启动方式，不会启动完整的 DSH。修改集成逻辑后，还需在目标 DSH 新会话中按 README 验证启用和停用，记录 DSH、Shell、ugrep 版本及未覆盖的环境。

## 提交

为修复补充能复现问题的测试。递归结果不依赖遍历顺序，文件名分隔符按实际字节检查。提交信息采用 Conventional Commits，例如 `fix: preserve PATH when ugrep is missing`。用户可见的变化写入 [变更日志](CHANGELOG.md) 的 `Unreleased`。

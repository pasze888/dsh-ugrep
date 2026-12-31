# DSH ugrep

让 DeepSeek Harness（DSH）里的 Bash 命令用 [ugrep](https://github.com/Genivia/ugrep) 执行 `grep`。AI 仍然可以写 `grep -rn TODO .`，无需修改提示词、系统里的 grep 或全局 PATH。

插件只在目标 Bash 进程的 PATH 前面加一个目录。Bash 在这里找到名为 `grep` 的代理，由它启动 ugrep 的 grep 兼容模式。管道和继承该 PATH 的子进程也会使用代理。

## 平台支持

| 环境 | 状态 |
| --- | --- |
| Linux · DSH Bash | 已验证，使用 ugrep 7.8.5 |
| Windows · Git Bash、`@linxin666/dsh-win-bash` 的 `win_bash` | 实验性，尚未在 Windows 实机验证 |
| `fl_bash`、PowerShell、CMD、WSL | 不支持 |
| macOS | 未验证 |

## 安装

1. 请按 [ugrep 官网](https://ugrep.com/) 的说明安装 ugrep。**Linux** 需要 `/bin/bash` 和可执行的 `/usr/bin/ugrep`，可用 `/usr/bin/ugrep --version` 检查。**Windows** 需要将 `ugrep.exe` 所在的可信目录加入 DSH 能继承的 PATH，用 `where.exe ugrep.exe` 检查后重启 DSH。
2. 将插件克隆到只有可信用户能修改的目录。这个目录中的代理会执行搜索命令，请不要放在不可信项目中。

   ```sh
   git clone https://github.com/pasze888/dsh-ugrep.git
   ```

3. 在 DSH 的「插件 → 添加插件」中选择克隆得到的 `dsh-ugrep` 目录，启用插件并新建会话。无需运行 `npm install`。

## 验证

请让 AI **通过 DSH 的 Bash 或 `win_bash` 工具**运行以下命令：

```bash
command -v grep
grep --version
```

第一行应指向插件的 `bin/grep`（Linux）或 `win-bin/grep`（Windows），版本信息应包含 `ugrep` 和 `(grep compat)`。如果没有兼容模式标记，不要假定 `-Z` 会输出 NUL。

如果仍然调用系统 grep，请检查 DSH 是否能找到 ugrep、沙箱是否允许读取和执行代理，以及是否已新建会话。Linux 上若复制时丢失执行权限，在插件目录运行 `chmod +x bin/grep`。

## 使用边界

- 插件不改变 DSH 内置的 `grep` 工具。绝对路径、重置 PATH 的脚本或同名 Shell 函数可能绕过代理。Linux 上需要 GNU grep 时可显式调用 `/usr/bin/grep`。
- 子进程和构建脚本也可能用到 ugrep。Linux 上已验证递归搜索会进入隐藏目录（包括 `.git`），`-Z` 使用 NUL 分隔文件名。输出顺序、路径格式、二进制文件提示和部分正则匹配仍可能与 GNU grep 不同。
- 启动目标 Bash 时未检测到 ugrep，插件会保留原有 PATH。DSH 或第三方 Bash 插件升级后，请重新验证。

## 停用或卸载

在 DSH 插件管理中禁用或卸载插件。已启动的进程会保留旧环境，尤其是持久化的 `win_bash`；请新建会话后再验证。

[开发与贡献](CONTRIBUTING.md) · [变更日志](CHANGELOG.md) · [MIT 许可证](LICENSE)

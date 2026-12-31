# DSH ugrep（Linux / Windows 实验支持）

## Windows

安装 Windows 版 `ugrep.exe` 到 DSH 宿主 PATH 中的可信目录，再重启 DSH 并新建会话。只修改新启动的目标 Bash 进程，不改宿主环境或命令文本。已运行的持久 Bash 不会自动更新。

- Git Bash：支持 DSH 通过 `bash -c` 启动并携带 `DSH_SHELL=1` 的请求。
- `@linxin666/dsh-win-bash`：按 0.4.45 的 MinGit 启动参数及私有临时目录标记匹配 `win_bash`。通过包装 `subprocess.spawn` 前置 `win-bin`，不替换其验证过的 Bash 程序。上游启动约定变更或外层沙箱改写 argv 时可能不匹配。
- `fl_bash` 使用内置 grep，当前不自动替换。PowerShell、CMD、WSL 和独立终端也不是适配目标。

Windows 实机尚待验证。用 `node test-windows.mjs "C:\Program Files\Git\bin\bash.exe"` 检查 Git Bash，也可以传入 MinGit 的 bash.exe。在 DSH 目标工具中确认 `command -v grep` 指向 win-bin，`grep --version` 显示 `(grep compat)`。若不符，勿假定 `-Z` 兼容。

## Linux

在 DSH 的「插件 → 添加插件」中选择本目录。仅安装可信副本，勿让其他用户或不可信项目修改代理目录。需要可执行的 `/usr/bin/ugrep` 和 `bin/grep`。复制后若权限丢失，在插件目录运行 `chmod +x bin/grep`。

在新会话中通过 Bash 工具运行 `command -v grep; grep --version`，预期路径位于本插件 bin 目录且版本为 ugrep。禁用插件后，新请求恢复原搜索路径，已启动的进程保留原环境。

插件临时包装当前 Bash 服务的 resolve 方法，对携带 DSH_SHELL=1 的请求前置 PATH，不改命令、全局环境或沙箱策略。这不是稳定的环境扩展 API，升级 DSH 后请重新测试。缺少可执行的 /usr/bin/ugrep 时不注入。子进程和构建脚本也会继承 PATH，绝对路径、重置 PATH 或已有的同名函数可绕过代理。内置 grep 工具不在处理范围内。

代理通过 `/bin/bash` 的 `exec -a grep` 启用 ugrep 原生 grep 兼容模式。已在 ugrep 7.8.5 验证默认基本正则、递归搜索隐藏文件和目录（包括 `.git`）以及 `-Z` 使用 NUL 分隔文件名。输出格式、顺序和部分正则行为仍可能与 GNU grep 不同。需要原版时用 /usr/bin/grep。只在已验证 PATH 能传递且沙箱能读取并执行代理的环境启用。

开发测试：`node test.mjs <DSH 安装目录的绝对路径>`。测试加载实际 Cordis 和本地执行器，解析请求后由 Node 启动 Bash，不经过 DSH 沙箱。

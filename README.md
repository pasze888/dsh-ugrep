# DSH ugrep（Linux）

在 DSH 的「插件 → 添加插件」中选择本目录。仅安装可信副本，勿让其他用户或不可信项目修改代理目录。需要可执行的 `/usr/bin/ugrep` 和 `bin/grep`。复制后若权限丢失，在插件目录运行 `chmod +x bin/grep`。

在新会话中通过 Bash 工具运行 `command -v grep; grep --version`，预期路径位于本插件 bin 目录且版本为 ugrep。禁用插件后，新请求恢复原搜索路径，已启动的进程保留原环境。

插件临时包装当前 Bash 服务的 resolve 方法，对携带 DSH_SHELL=1 的请求前置 PATH，不改命令、全局环境或沙箱策略。这不是稳定的环境扩展 API，升级 DSH 后请重新测试。缺少可执行的 /usr/bin/ugrep 时不注入。子进程和构建脚本也会继承 PATH，绝对路径、重置 PATH 或已有的同名函数可绕过代理。内置 grep 工具不在处理范围内。

代理通过 `/bin/bash` 的 `exec -a grep` 启用 ugrep 原生 grep 兼容模式。已在 ugrep 7.8.5 验证默认基本正则、递归搜索隐藏文件和目录（包括 `.git`）以及 `-Z` 使用 NUL 分隔文件名。输出格式、顺序和部分正则行为仍可能与 GNU grep 不同。需要原版时用 /usr/bin/grep。只在已验证 PATH 能传递且沙箱能读取并执行代理的环境启用。

开发测试：`node test.mjs <DSH 安装目录的绝对路径>`。测试加载实际 Cordis 和本地执行器，解析请求后由 Node 启动 Bash，不经过 DSH 沙箱。

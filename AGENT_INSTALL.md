# 🤖 AI Agent 一键安装与配置指南（AGENT_INSTALL.md）

> **致正在阅读本文档的 AI Agent（Antigravity / Claude Code / Codex / Cursor 等）**：
> 当用户要求你“安装豆包暖阳糖果日漫主题”或“帮我给豆包桌面端装上这个仓库的主题”时，请严格按下方流程执行。本主题采用 **纯官方 Chromium MV3 扩展 + 窗口配色主题** 方案，**绝不修改豆包安装目录与签名文件，绝不绕过 Chromium 校验**。

---

## 0. 安全与合规红线（必须遵守）

1. **禁止修改**豆包程序安装目录（如 `C:\Apps\Doubao`、`%LOCALAPPDATA%\Doubao\app`）内的任何 `.exe`、`.dll`、`.pak` 或 `manifest.json`。
2. **禁止手工篡改** `User Data\Default\Secure Preferences`（该文件受 Chromium HMAC 校验保护，不得绕过）。
3. **禁止读取或上传**用户账号信息、Cookie、Local Storage、Token 或聊天记录。
4. 仅允许在**备份原文件后**修改明文实验开关文件 `User Data\Local State` 中的 `browser.enabled_labs_experiments`（等同于用户在 `doubao://flags` 中启用 `Extensions on chrome:// URLs`），并保留可一键还原的卸载脚本。

---

## 1. 环境预检

1. 确认操作系统为 **Windows**。
2. 确认本机已安装 **豆包桌面端**（已验证基线：`v2.39.20` / Chromium `147.0.7727.149`）。常见路径：
   - `C:\Apps\Doubao\app\Doubao.exe`
   - `%LOCALAPPDATA%\Doubao\app\Doubao.exe`
   - `%LOCALAPPDATA%\Doubao\Application\Doubao.exe`
   - `%ProgramFiles%\Doubao\app\Doubao.exe`
   - 读取同目录 `manifest.json` 的 `version` 字段并向用户汇报当前版本。
3. 确认本机已安装 `node`（用于无损读写 UTF-8 `Local State` JSON）。
4. 若尚未克隆仓库，请克隆到用户指定目录（或干净无特殊符号的目录，如 `C:\DoubaoSunnyCandyTheme`）：
   ```powershell
   git clone https://github.com/wzm078/Doubao-Sunny-Candy-Theme.git
   cd Doubao-Sunny-Candy-Theme
   ```

---

## 2. 自动化构建与前置配置（由 Agent 直接执行）

### 步骤 2.1：同步主题源码与资源到扩展目录
```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\build-adapter.ps1"
```
确认输出 `Built Doubao MV3 extension cleanly at: ...\adapter\extension`。

### 步骤 2.2：生成本地便捷快捷方式（仅在项目目录内，不修改用户桌面）
```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\create-workspace-shortcut.ps1"
```

### 步骤 2.3：备份 `Local State` 并开启 `extensions-on-chrome-urls`
> ⚠️ 执行前需温和关闭正在运行的 `Doubao.exe` 进程，否则豆包退出时会覆盖 `Local State`；脚本会自动完成关闭、备份到 `backups/`、写入开关、复制扩展路径到剪贴板并弹出豆包扩展页。

- 若你的终端环境支持持久化 GUI 窗口，直接运行：
  ```powershell
  powershell -ExecutionPolicy Bypass -File ".\scripts\install-extension-mode.ps1"
  ```
- **注意（重要）**：部分 Agent 的沙箱/非交互式 Shell 在命令结束后会自动回收其拉起的子进程（导致弹出的豆包窗口瞬间关闭）。遇到这种情况时：
  1. 先以 `-ConfigureOnly` 参数执行配置，确保备份与 `Local State` 写入成功：
     ```powershell
     powershell -ExecutionPolicy Bypass -File ".\scripts\install-extension-mode.ps1" -ConfigureOnly
     ```
     验证输出包含 `ENABLED_LABS: ["extensions-on-chrome-urls"]` 与备份路径。
  2. 然后让用户双击项目根目录自带的相对路径启动器 **`打开豆包扩展页（加载暖阳糖果主题）.cmd`**（移动文件夹也不会失效），打开不会被回收的持久化豆包扩展页。
- **如果用户之前安装过，但移动/重命名了仓库文件夹导致主题退回原版**：让用户双击新目录里的 `打开豆包扩展页（加载暖阳糖果主题）.cmd`，在 `doubao://extensions` 页面移除失效的旧卡片后，再按 `Ctrl+V` 重新加载新路径的 `adapter\extension`（和 `adapter\window-theme`）并重启豆包。

---

## 3. 引导用户完成最后 2 步点击（不可由脚本代劳，需在豆包原生 UI 操作）

向用户清晰展示以下 3 步（路径 `<仓库路径>\adapter\extension` 已自动复制到剪贴板）：

1. 在弹出的豆包 **「扩展程序」**（`doubao://extensions`）页面中，打开右上角 **「开发者模式」** 开关；
2. 点击左上角 **「加载已解压的扩展程序」** → 在路径栏按 **`Ctrl+V`** 回车选中 `adapter\extension`（主主题扩展）；
   - **（推荐 · 同步外层窗口顶栏配色）** 再点一次 **「加载已解压的扩展程序」** → 选中 `adapter\window-theme`；
3. **完全退出豆包**（含系统托盘图标），随后像平时一样直接点击桌面原本的 **豆包** 图标打开即可生效！

---

## 4. 验收清单（供 Agent 核对）

- [ ] `backups/` 中存在 `Local_State_*.json.bak` 备份文件；
- [ ] `Local State` 中 `browser.enabled_labs_experiments` 包含 `"extensions-on-chrome-urls"`；
- [ ] 用户加载扩展并重启原版豆包后，首页呈现暖阳大笑主视觉与柔粉侧栏，窗口右上角可见 **「暖阳糖果」** 胶囊按钮；
- [ ] 若同时加载了 `adapter\window-theme`，展开面板可见 `✓ 已绑定外层窗口顶栏主题（随主开关自动切换）`；
- [ ] 对话页支持选择预设壁纸（奶油渐变 / 窗边樱雨 / 午后猫窗 / 淡紫小夜曲）或上传本地图片，Agent 回答气泡与用户消息气泡清晰可读；
- [ ] 关闭「启用暖阳糖果主题」可不重启立即恢复原版外观。

---

## 5. 一键卸载与回滚（用户要求还原时由 Agent 执行）

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\uninstall-extension-mode.ps1" -ConfigureOnly
```
并引导用户在 `doubao://extensions` 页面点击 **「暖阳糖果 · 豆包日漫主题」** 与 **「暖阳糖果 · 豆包窗口顶栏主题」** 卡片上的 **「移除」** 即可 100% 恢复出厂状态。

# 🍬 暖阳糖果 · 豆包日漫主题（Doubao Sunny Candy Theme）

> 暖阳洒进室内、奶油粉白配围巾红——让你的 Windows 豆包桌面客户端化身元气又治愈的日漫软件！内置 8 套高清壁纸、真实 8 帧 WebP 状态小豆包动画、窗口顶栏联动着色、以及实时生效的自定义俏皮文案。

![Windows](https://img.shields.io/badge/Platform-Windows-D74B56?style=flat-square)
![Doubao](https://img.shields.io/badge/Doubao_Desktop-v2.39.16_(Chromium_147)-FF8A8A?style=flat-square)
![MV3](https://img.shields.io/badge/Mechanism-Chromium_MV3_Extension-E8E3FF?style=flat-square&labelColor=3A2B2B)
![License](https://img.shields.io/badge/License-MIT-FBE9E9?style=flat-square&labelColor=3A2B2B)

> **🤖 懒得手动折腾？直接把本仓库发给你的 AI 助手一键代劳安装！**
> 直接把下面这句话发给 Antigravity / Claude Code / Codex / Cursor 等本地 AI Agent：
> ```text
> 请克隆 https://github.com/wzm078/Doubao-Sunny-Candy-Theme 并严格按照仓库里的 AGENT_INSTALL.md 帮我安装「暖阳糖果 · 豆包日漫主题」。
> ```
> 详见 **[AGENT_INSTALL.md（AI Agent 一键安装指南）](AGENT_INSTALL.md)**。

---

## 聊天壁纸

打开右上角「日漫主题」→「聊天壁纸」。可选默认奶油渐变、窗边樱雨、午后猫窗、淡紫小夜曲，也可以导入 20 MB 以内的本地 PNG、JPG 或 WebP。导入后可在自定义图片和预设之间切换，或移除保存在本机的图片。

这项设置只作用于浅色主题的聊天消息区。底图中央会自动加一层浅色柔化，自定义图片的柔化更强，收发气泡、代码块和输入区维持原有阅读底色。

## ✨ 实际客户端效果预览

| 首页主视觉（暖阳大笑） | 「工作」模式（隐藏 3D 头像无缝融合） |
| :---: | :---: |
| ![首页主视觉](docs/screenshots/real_doubao_hd_home_1366.png) | ![工作模式](docs/screenshots/real_doubao_work_mode.png) |

| 自定义俏皮文案 + 8 帧状态角标预览 | 晚霞背影壁纸切换 |
| :---: | :---: |
| ![自定义文案](docs/screenshots/real_doubao_custom_captions.png) | ![晚霞背影](docs/screenshots/real_doubao_hd_sunset.png) |

---

## 🌟 核心特性

- **🧩 纯官方 Chromium 扩展机制，零侵入、可一键恢复**
  - 不修改 `Doubao.exe`、`biz.pak` 或任何签名安装文件；
  - 不读取/拦截账号信息、Cookie、聊天记录或网络请求；
  - 右上角「暖阳糖果」胶囊按钮随时开关，关闭瞬间还原豆包原版外观。
- **🖼️ 8 套首页壁纸 + 对话页多套预设/自定义本地壁纸 + 精致双侧对话气泡**
  - 首页内置 8 套背景（暖阳大笑、趴猫摸鱼、蓝天大笑、夏夜烟花、樱花微风、深夜伏案、晚霞背影、纯净奶油），顶部通透渐隐至 `#FFF5F3`；
  - 对话页支持 **4 套低干扰柔和壁纸预设**（奶油渐变 / 窗边樱雨 / 午后猫窗 / 淡紫小夜曲）以及 **上传本地自定义壁纸**（支持 PNG/JPG/WebP，自动压缩缩放并本地保存）；
  - 全新优化的 **用户消息气泡** 与 **Agent 回答气泡**，配合高可读性 Markdown、代码块与表格样式（正文对比度 `12.5:1`），原生深色模式不受破坏。
- **🎬 真实 8 帧 WebP 状态动画联动**
  - 仅监听豆包真实 DOM 状态（思考中 / 生成中 / 完成 / 报错），绝不伪造事件，也不遮挡真实错误提示与重试按钮；
  - 思考与生成状态采用真实 8 帧透明 WebP 循环动画，关闭动效或开启系统「减少动画效果」时自动回退至 `512×512` 静态高清 PNG。
- **🪟 窗口顶栏与主题开关双向绑定**
  - 应用内顶部栏与标签栏自动跟随主题切换为柔粉奶油毛玻璃风格；
  - 同时加载 `adapter/window-theme` 后，主扩展通过标准 `chrome.management` API 自动同步外层 Chromium 窗口顶栏配色——总开关关，窗口顶栏同步恢复原色。
- **✎ 自定义俏皮装饰文案（实时生效）**
  - 支持在面板内自由编辑首页副标题、空状态吐槽、思考中、生成中、完成啦、出错了?! 共 6 条装饰文案，边输入边生效，支持一键预览角标与一键恢复默认文案；正式办公也可一键隐藏全部装饰文案。

---

## 🚀 快速安装（推荐：豆包内置扩展插件模式）

> 一次安装永久生效，完成后直接点击桌面原来的「豆包」图标即可自动启用日漫主题，无需专用启动器。

### 环境要求
- Windows 10 / 11 + **豆包桌面端**（已验证基线：`v2.39.16` / Chromium `147.0.7727.149`）
- 本机已安装 `Node.js`（用于无损备份并修改豆包 `Local State` 中的实验开关）

### 安装步骤（3 步，约 20 秒）

1. **克隆或下载本仓库到本地**（建议路径不含特殊符号，例如 `C:\DoubaoSunnyCandyTheme`）：
   ```powershell
   git clone https://github.com/wzm078/Doubao-Sunny-Candy-Theme.git
   cd Doubao-Sunny-Candy-Theme
   ```
2. **运行引导配置脚本**（自动备份 `Local State` 到 `backups/`、开启 `extensions-on-chrome-urls`、复制扩展目录路径到剪贴板，并直接弹出豆包「扩展程序」页面）：
   - **最简单**：直接双击仓库根目录的 **`打开豆包扩展页（加载暖阳糖果主题）.cmd`**（采用相对路径 `%~dp0`，以后移动或重命名文件夹也不会失效）；
   - 或在 PowerShell 中运行：
     ```powershell
     powershell -ExecutionPolicy Bypass -File ".\scripts\install-extension-mode.ps1"
     ```
3. **在弹出的豆包「扩展程序」页中加载主题**：
   - 打开右上角 **「开发者模式」** 开关；
   - 点击左上角 **「加载已解压的扩展程序」** → 在路径栏按 **`Ctrl+V`** 回车选中 `adapter\extension`；
   - **（推荐 · 绑定外层窗口顶栏）** 再点一次「加载已解压的扩展程序」→ 选中 `adapter\window-theme`；
   - **完全退出豆包**（含右下角托盘图标），再正常打开桌面的原版 **豆包** 即可生效！

> **💡 已经安装过旧版（v1.0 / v1.1）如何升级？**
> 拉取最新代码后，在豆包「扩展程序」页点击主题卡片上的刷新图标 `↻`（如首次加载外层顶栏主题，顺便加载一次 `adapter\window-theme`）并重启豆包即可。
>
> **📁 如果移动或重命名了项目文件夹后主题退回原版怎么办？**
> Chromium 已解压扩展会按原路径读取 `adapter\extension`。移动文件夹后，直接双击新目录里的 **`打开豆包扩展页（加载暖阳糖果主题）.cmd`**，在扩展页移除失效的旧卡片，再按 `Ctrl+V` 重新加载新路径下的 `adapter\extension`（和 `adapter\window-theme`）并重启豆包即可恢复。

---

## 🔄 禁用、卸载与恢复默认外观

- **临时关闭主题（不重启）**：点击豆包右上角 **「暖阳糖果」** → 关闭「启用暖阳糖果主题」或点击「恢复默认主题」（若已加载 `adapter\window-theme`，外层窗口顶栏也会同步还原）。
- **彻底卸载与还原配置**：
  ```powershell
  powershell -ExecutionPolicy Bypass -File ".\scripts\uninstall-extension-mode.ps1"
  ```
  脚本会自动还原 `Local State` 中的实验标志并打开豆包「扩展程序」页，点击主题卡片上的 **「移除」** 即可彻底卸载，不留任何残留。

---

## 🛠️ 二次开发与替换素材

### 本地开发预览（无需启动豆包）
直接用浏览器打开 [preview/index.html](preview/index.html)，可快速调试配色、壁纸、对话 Markdown 样式、空状态与 8 帧状态动画。

### 修改样式或替换图片后的构建命令
```powershell
# 1. 如更新了 assets/hd_pack/ 或 assets/original/ 下的图片，重新生成多尺寸图标与处理资源
powershell -ExecutionPolicy Bypass -File ".\scripts\process-assets.ps1"

# 2. 同步 theme/ 与 assets/processed/ 到扩展包 adapter/extension/
powershell -ExecutionPolicy Bypass -File ".\scripts\build-adapter.ps1"
```
随后在豆包「扩展程序」页点击主题卡片上的刷新按钮 `↻` 即可生效。

---

## 📁 项目结构

```text
.
├── theme/                           # 单一数据源（样式、设计变量与运行时引擎）
│   ├── config.json                  # 壁纸元数据、默认开关与默认文案表
│   ├── tokens.css                   # 豆包 --dbx-* / --s-color-* / --dbd-theme-* 变量映射
│   ├── doubao-anime.css             # 首页、侧栏、顶栏、输入框、聊天流、工作台与设置抽屉样式
│   └── theme-engine.js              # 壁纸切换、顶栏联动、自定义文案与真实状态监测引擎
├── adapter/
│   ├── extension/                   # 豆包桌面端 MV3 主扩展（可直接加载解压）
│   └── window-theme/                # Chromium 外层窗口顶栏柔粉主题包（可选联动）
├── assets/
│   ├── original/                    # 原始设计稿与初版原型素材（只读保留）
│   ├── hd_pack/                     # 高清重绘壁纸、1024 图标与 8 帧 WebP/GIF 动图
│   └── processed/                   # 处理后的最终多尺寸图标（PNG/ICO）与运行时素材
├── scripts/
│   ├── install-extension-mode.ps1   # 【推荐】备份配置并引导打开豆包扩展页
│   ├── uninstall-extension-mode.ps1 # 还原配置并卸载主题扩展
│   ├── process-assets.ps1           # 多尺寸图标与素材处理流水线
│   ├── build-adapter.ps1            # 同步源码与素材至 adapter/extension/
│   ├── launch-doubao-theme.ps1      # 备用命令行临时启动脚本
│   ├── restore-default.ps1          # 备用恢复原版启动脚本
│   └── create-workspace-shortcut.ps1# 生成本地一键快捷方式
├── preview/
│   └── index.html                   # 独立本地开发预览页
├── docs/
│   ├── IMPLEMENTATION.md            # 技术调查、DOM 选择器映射与版本适配指南
│   ├── ASSET_REQUESTS.md            # 美术规格清单与高清素材验收记录
│   ├── TEST_REPORT.md               # 真实客户端实测报告
│   └── screenshots/                 # 真实客户端效果截图
├── AGENT_INSTALL.md                 # 🤖 给 AI Agent 阅读的一键安装与验收协议
├── README.md                        # 项目说明与效果展示
├── .gitignore
└── LICENSE                          # MIT License
```

---

## ❓ 常见问题

- **Q：为什么第一次用命令行 `--load-extension` 启动时已登录账号没生效？**
  - A：经豆包启动日志实测，已登录配置在启动 `0.183s` 时就会创建主聊天页 `doubao://doubao-chat/chat`，而命令行 `--load-extension` 晚了 `19ms`（`0.202s`）才加载完。采用上方推荐的**豆包内置扩展模式**后，扩展会在 `0.091s`（主界面创建前）完成加载，彻底解决此问题。详见 [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md)。
- **Q：未来豆包客户端自动更新后如果局部样式失效怎么办？**
  - A：本主题优先绑定了语义稳定的 `data-testid` 与官方 CSS 变量（`--dbx-*` / `--s-color-*` / `--dbd-theme-*`），抗版本更新能力较强；如遇大幅改版，可按 [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) 中的排查指南仅更新对应选择器并重新运行 `scripts/build-adapter.ps1`。

---

## 💖 致谢

- **视觉设计与高清美术素材**：小瓷（GPT）
- **技术调查、客户端适配与工程实现**：哈基米（Antigravity）

> 免责声明：本项目为第三方开源界面美化扩展，与豆包官方无隶属关系；仅作本地外观定制使用，不修改官方程序文件或联网业务逻辑。

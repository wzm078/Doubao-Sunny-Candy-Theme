# 技术调查与客户端适配说明（IMPLEMENTATION.md）

## 1. 本地客户端实测环境与版本基线

| 项目 | 实测信息 |
| --- | --- |
| 操作系统 | Windows (x64) |
| 客户端安装路径 | `C:\Apps\Doubao\app\Doubao.exe`（启动器 `C:\Apps\Doubao\Doubao.exe`） |
| 豆包客户端版本 | `2.39.20`（`lark_version: 8.11.0`，`channel: 1001`，`release`，2026-12-15 复测通过；初版基线 `2.39.16` / `lark_version: 8.10.0`） |
| 底层内核 | Chromium `147.0.7727.149`（自定义桌面壳 `saman` / `samantha`） |
| 核心页面 Origin | `chrome://doubao-chat/chat`（CDP 侧映射为 `doubao://doubao-chat/chat`）、`chrome://doubao-launcher/*`，并兼容网页端 `https://www.doubao.com/*` |
| 本地前端资源包 | `C:\Apps\Doubao\app\local_webcontents\biz\biz.pak`（Chromium DataPack v5，内含 10,334 条 gzip 压缩前端资源；`app\manifest.json` 含官方签名校验） |
| 内置外观机制调查 | 查明内置 `s2-framework-appearance` 仅提供有限纯色主题预设（`pink/red/purple/...`），**不支持**自定义插画壁纸、自定义 CSS 或角色状态皮肤 |

## 2. 适配方案选型与安全边界

按照 `AGENTS.md` 第 5 节的优先级与安全红线，我们评估了四种候选路径：

| 方案 | 结论 | 原因 |
| --- | --- | --- |
| 1. 客户端官方自定义主题 / CSS 接口 | 不可用 | `2.39.16` / `2.39.20` 仅有内置纯色配色开关，无用户自定义 CSS/壁纸入口 |
| 2. **标准 Chromium MV3 扩展 + 窗口边框主题**（`--load-extension` + `--extensions-on-chrome-urls`） | **已采用并实测通过** | **零修改** `C:\Apps\Doubao` 安装目录、不触碰签名二进制与 `biz.pak`、不读写账号/Cookie/聊天数据；仅匹配 `chrome://doubao-chat/*`、`chrome://doubao-launcher/*` 与 `https://www.doubao.com/*`；随时可一键关闭或重启原版恢复 |
| 3. 修改 `biz.pak` 或重写程序文件 | 拒绝 | 违反不修改正式安装与签名资源的边界，且每次客户端自动更新都会被覆盖 |
| 4. 独立仿制网页替代客户端 | 拒绝 | `preview/index.html` 仅作为开发辅助预览，不得冒充实际客户端适配 |

### 权限最小化与隐私保障
- `adapter/extension/manifest.json` 仅申请 `storage` 权限（用于保存壁纸、文案开关等外观偏好），不申请 `cookies`、`webRequest`、`tabs` 历史读取或 `<all_urls>` 权限。
- 不拦截或修改任何网络请求、登录态、模型路由或 AI 回复正文。
- 幽默文案全部位于独立装饰层（`pointer-events: none`），可随时在右上角「日漫主题」胶囊面板中一键关闭。

## 3. 真实客户端 DOM 与 CSS Token 适配细节

通过只读解析 `biz.pak` 并在隔离配置中实测 `chrome://doubao-chat/chat` 真实 DOM，主题同时覆盖了豆包 `2.39.16` / `2.39.20` 的三套官方 CSS 变量体系（**严格限定在浅色模式** `:root[data-anime-theme="on"]:not([data-theme="dark"]):not([data-dbd-color-mode="dark"])`，保留原生深色模式正常可用）：

1. **桌面壳变量 (`--dbx-*`)**：控制页面底色（`--dbx-bg-body-web`）、侧栏底色（`--dbx-bg-base-web`）、浮层卡片（`--dbx-bg-float`）、分割线（`--dbx-line-*`）与文字层级（`--dbx-text-*`）。
2. **Samantha 组件库变量 (`--s-color-*`)**：控制所有按钮、悬停、按压、输入框、弹窗、工作台、项目卡片与设置页的统一主题色。
3. **内置外观层变量 (`--dbd-theme-*`)**：控制消息气泡、主操作按钮、链接高亮与弱强调底色。

### 已验证的稳定语义选择器（`data-testid`）
避免依赖易变的 CSS Module 哈希后缀，所有核心区域优先绑定语义稳定的 `data-testid`：

| UI 区域 | 实测稳定选择器 | 适配内容 |
| --- | --- | --- |
| 左侧边栏 | `[data-testid="chat_route_layout_leftside_nav"]`、`[data-testid="flow_chat_sidebar"]` | 淡粉渐变底色 `#FBE9E9`、边框 `#E8D8DB`、柔粉悬停/选中态 |
| 左上角品牌 | `[data-testid="workspace-switch-chip"]` | 注入清理去边后的日漫豆包圆角方形头像 |
| 新建主按钮 | `[data-testid="create_office_task_button"]`、`[data-testid="to_login_button"]` | 围巾红 `#D74B56` 胶囊按钮 + 白色高对比度文字（4.52:1） |
| 首页主视觉 | `[data-testid="flow_chat_guidance_page"]` | 去除顶部 56px 不透明白条、去除问候语右侧白色遮罩、全幅铺展主插画并自然渐隐至 `#FFF5F3`；工作模式下隐藏覆盖人脸的官方 3D 头像 |
| 对话/工作切换 | `[data-testid="conversation-mode-switch"]` | 奶油粉白底座 + 围巾红高亮滑块与白色选中文字 |
| 为你推荐 | `[data-testid="office-sug-preview-direct"] button` | 奶油白圆角胶囊，悬停柔粉描边与轻浮阴影 |
| 底部输入区 | `[data-testid="chat_input"]`、`[data-testid="chat_input_send_button"]` | `20px` 圆角奶油卡片、`#FF8A8A` 聚焦光环、围巾红发送按钮、淡紫 `#E8E3FF` 激活技能徽章 |
| 对话正文 | `[data-testid="message-list"]`、`[data-testid="send_message"]`、`[data-testid="receive_message"]` | 低干扰奶油底色 `#FFF8F6`，柔粉用户气泡 `#FDE5E7`，高可读性 Markdown/代码块/表格 |
| 工作台/项目/设置 | `[data-testid="WORKBENCH"]`、`[data-testid="project-list-page-grid"]`、`[data-testid="settings_modal"]` | 全局设计变量统一着色，保留真实进度条、按钮与确认交互 |
| 真实状态监测 | `message_thinking` / `chat_input_local_break_button` / `message_loading` / `message-error-fallback` / `ai-error-boundary-content` | 仅监听真实 DOM 状态，绝不伪造加载或报错事件；原始错误提示与重试按钮完整保留 |

## 4. 项目结构与可维护性

- **单一数据源**：所有样式与逻辑位于 `theme/`，清理后的素材位于 `assets/processed/`，`assets/original/` 保持原样只读。
- **可重复构建**：修改 `theme/` 或更新小瓷的新素材后，运行 `scripts/process-assets.ps1` 与 `scripts/build-adapter.ps1` 即可重新同步到 `adapter/extension/`。
- **版本升级应对指南**：若未来豆包更新后某个区域样式失效：
  1. 检查 `C:\Apps\Doubao\app\manifest.json` 确认新版本号；
  2. 打开豆包后按 `F12` 或用临时配置启动 `--remote-debugging-port` 核对对应 `data-testid` 是否改名；
  3. 仅需更新 `theme/doubao-anime.css` 或 `theme/theme-engine.js` 中对应选择器并重新运行 `scripts/build-adapter.ps1`。

## 5. 启动竞态调查与「内置扩展模式」说明（v1.1 更新）

- **19ms 启动竞态定位**：实测用户已登录配置（`Default`）启动日志 `saman_2026.1209.0.log` 发现：
  - `00.091s`：已安装的常规扩展完成加载；
  - `00.183s`：`chat_view.cc`（`AddChatPage`）创建并加载 `doubao://doubao-chat/chat`（自定义 `WebView`，不在 `chrome.tabs` 列表内）；
  - `00.202s`：命令行 `--load-extension` 才完成加载（晚了 19ms，导致已登录配置首屏错过注入）。
- **已验证解法（内置扩展模式）**：
  1. 在 `User Data\Local State` 的 `browser.enabled_labs_experiments` 中启用 `"extensions-on-chrome-urls"`（已通过 `scripts/install-extension-mode.ps1` 自动备份至 `backups/` 并配置，实测零 CLI 参数即可生效）；
  2. 通过 `Doubao.exe --new-window "doubao://extensions"` 直接弹出原生中文扩展管理页，加载 `adapter/extension` 为常规解包扩展（`location=4`），使其在 `00.091s` 即完成加载，无需再依赖专用启动脚本；
  3. 出于安全边界（不篡改 Chromium `Secure Preferences` 的 HMAC 校验），加载解包扩展的最后一步交由用户在豆包原生「扩展程序」页手动点击完成。

## 6. 已知限制

1. **原生标题栏图标**：在不修改 `C:\Apps\Doubao\icon.ico` 或签名可执行文件的前提下，任务栏/窗口原生标题栏左侧小图标仍由 `Doubao.exe` 内嵌资源决定；工作区快捷方式已使用基于小瓷 `app_1024.png` 重新生成的 `assets/processed/icons/doubao.ico`，窗口标题栏配色可通过加载 `adapter/window-theme` 同步为柔粉色系。
2. **壁纸分辨率说明**：小瓷交付的 7 张重绘壁纸源尺寸为 `1672×941`（Lanczos 放大至 `2560×1440` / `1920×1080`），视觉效果已大幅提升，按规范仍如实注明非原生 2560×1440 源图；状态立绘、图标、糖果装饰与 8 帧 WebP/GIF 动图均为高分辨率原生缩样。

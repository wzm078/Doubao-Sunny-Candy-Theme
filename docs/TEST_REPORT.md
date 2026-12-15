# 实测与验收报告（TEST_REPORT.md）

- **测试日期**：2026-12-09（初版基线） / 2026-12-15（`v2.39.20` 复测）
- **被测客户端**：Windows 豆包桌面端 `v2.39.20`（`lark_version: 8.11.0`，Chromium `147.0.7727.149`，安装路径 `C:\Apps\Doubao\app\Doubao.exe`；初版基线 `v2.39.16`）
- **测试方式**：在隔离测试配置目录中加载本工作区构建的真实 MV3 扩展（`adapter/extension`）与窗口主题（`adapter/window-theme`），不触碰用户真实账号、Cookie、历史对话或任何联网付费任务。

---

## 1. 真实客户端已测项目汇总

| 测试项 | 类别 | 结果 | 实测现象与截图证据 |
| --- | --- | --- | --- |
| 真实客户端扩展加载与样式注入 | 实际客户端 | **通过** | `chrome://doubao-chat/chat` 成功加载 `tokens.css`、`doubao-anime.css`、`theme-engine.js`，零修改安装文件 |
| 首页主视觉与原稿一致性（`1366×768 @ 100%`） | 实际客户端 | **通过** | 顶部 56px 白条已透明融合、问候语右侧白色遮罩已清除，主插画平滑渐隐至 `#FFF5F3`；截图：[real_doubao_home_1366.png](screenshots/real_doubao_home_1366.png) |
| 「对话 / 工作」模式切换 | 实际客户端 | **通过** | 切至「工作」后围巾红滑块平滑切换，标题更新为「豆包工作，让 AI 帮你干活」，官方 3D 头像已隐藏不遮挡日漫主视觉；截图：[real_doubao_work_mode.png](screenshots/real_doubao_work_mode.png) |
| 1920×1080 @ 125% DPI（CSS 1536×864） | 实际客户端 | **通过** | 侧栏、主视觉、推荐位与输入区比例均衡，文字清晰无裁切；截图：[real_doubao_home_1920_125dpi.png](screenshots/real_doubao_home_1920_125dpi.png) |
| 2560×1440 @ 150% DPI（CSS 1707×960） | 实际客户端 | **通过** | 「为你推荐」4 条推荐胶囊、主视觉渐隐与底部输入区全部正常显示，无错位；截图：[real_doubao_home_2560_150dpi.png](screenshots/real_doubao_home_2560_150dpi.png) |
| 紧凑小窗 `820×620 @ 100%` | 实际客户端 | **通过** | 右上角「日漫主题」胶囊与原生 `...` / `+` 按钮无重叠，输入框高度正常可交互；截图：[real_doubao_compact_820.png](screenshots/real_doubao_compact_820.png) |
| 输入框打字与发送按钮激活 | 实际客户端 | **通过** | 在真实 ProseMirror 编辑器中输入「测试输入正常喵」，聚焦粉红光环与围巾红发送按钮正常点亮（未触发实际联网发送） |
| 主题设置抽屉与实时壁纸切换 | 实际客户端 | **通过** | 点击右上角「日漫主题」展开抽屉，切换「趴猫摸鱼」壁纸即时生效；截图：[real_doubao_panel_open.png](screenshots/real_doubao_panel_open.png)、[real_doubao_wp_sleep.png](screenshots/real_doubao_wp_sleep.png) |
| 一键禁用主题 / 恢复原版外观 | 实际客户端 | **通过** | 点击「恢复默认主题」即时移除所有主题样式并还原原生白底黑字外观；截图：[real_doubao_reverted.png](screenshots/real_doubao_reverted.png) |
| 图标与贴纸素材去边清理 | 素材处理 | **通过** | `app_16..512.png`、`doubao.ico` 已去除素材板残余灰边；`decorations/candy.png` 底边杂色已清除 |

---

## 2. 未测项目与诚实说明（不虚报通过）

以下场景因涉及登录真实个人账号、真实联网推理/工作流执行或系统级多显示器硬件环境，**本次未在真实账号态下实测**，状态明确标为 **未实测（已通过 `biz.pak` DOM 核对 + 本地开发预览验证样式）**：

| 项目 | 当前状态 | 说明 |
| --- | --- | --- |
| 登录后长对话流（真实 Markdown、代码块、表格渲染） | **仅源码核对 + 预览验证** | 已依据 `biz.pak` 真实 `data-testid="message-list"` / `send_message` / `receive_message` 编写低干扰奶油底色与气泡样式，并在 `preview/index.html` 验证可读性；请用户在登录态打开任意历史对话复核 |
| 真实联网思考中 / 生成中 / 完成后 / 报错瞬态联动 | **仅源码核对 + 预览验证** | `theme-engine.js` 严格监听 `biz.pak` 核实过的真实 DOM 节点（`message_thinking`、`chat_input_local_break_button`、`message_loading`、`message-error-fallback`），未伪造事件；可在实际提问与断网测试时触发观察 |
| 已登录侧边栏项目列表 / 历史记录滚动 / 任务取消交互 | **仅源码核对** | 已适配 `conversation-list-v2-item`、`project-list-page-card` 与 `WORKBENCH` 变量，未注入任何拦截滚动或点击的遮挡层 |
| 豆包原生深色模式切换实测 | **仅源码与作用域保护验证** | 所有浅色主题覆盖均严格限定在 `:not([data-theme="dark"]):not([data-dbd-color-mode="dark"])`，深色模式仅保留柔和围巾红强调色 |
| 真实物理窗口最小化 / 最大化 / 拖拽与多屏 DPI 动态切换 | **未实测** | 需用户在真实桌面交互中拖动窗口确认（未修改窗口原生标题栏拖动与最小化/最大化/关闭逻辑） |

---

## 3. v1.1 高清素材升级与扩展模式实测补充（2026-12-09）

| 新增测试项 | 结果 | 实测结论与截图证据 |
| --- | --- | --- |
| 小瓷 `doubao_theme_assets.zip` 17 项素材全量接入 | **通过** | 8 套壁纸（新增 `sunset.png` 晚霞背影）、`app_1024.png` 多尺寸图标、`512×512` 高清状态图与真实 8 帧 `anim_thinking.webp` / `anim_working.webp` 全部接入；截图：[real_doubao_hd_home_1366.png](screenshots/real_doubao_hd_home_1366.png)、[real_doubao_hd_panel.png](screenshots/real_doubao_hd_panel.png)、[real_doubao_hd_sunset.png](screenshots/real_doubao_hd_sunset.png) |
| 排查已登录配置 `--load-extension` 失效原因 | **已定位并制定方案** | 从 `saman_2026.1209.0.log` 精确捕获 19ms 竞态：已安装常规扩展在 `00.091s` 加载，主界面 `AddChatPage` 在 `00.183s` 加载，命令行 `--load-extension` 晚至 `00.202s` 才加载 |
| `Local State` 写入 `extensions-on-chrome-urls`（零 CLI 参数验证） | **通过** | 在隔离配置下不传任何 `--extensions-on-chrome-urls` 命令行参数，仅靠 `Local State` 的 `browser.enabled_labs_experiments` 即成功向 `chrome://doubao-chat/chat` 注入主题；已备份并配置用户本机 `Local State` 至 `backups/` |
| `Doubao.exe --new-window "doubao://extensions"` 直达扩展管理页 | **通过** | 可直接弹出原生中文「扩展程序」页并显示右上角「开发者模式」开关；截图：[doubao_extensions_page.png](screenshots/doubao_extensions_page.png) |
| 真实登录态下通过「加载已解压的扩展程序」加载后的最终验证 | **待用户完成 3 步点击后复核** | 因 Chromium 保护 `Secure Preferences` 签名校验，按规范不篡改该文件，需用户在弹出的 `doubao://extensions` 页手动点击加载（路径已自动复制到剪贴板） |

### 诚实素材说明
- 小瓷本次重绘的 7 张壁纸源尺寸为 `1672×941`，经 Lanczos 放大至 `2560×1440` / `1920×1080`（清晰的插画重绘版本，严格意义仍注记为重绘+插值放大）；状态立绘、图标、糖果装饰与两套 8 帧 WebP/GIF 动图均为高分辨率原生缩样。

---

## 4. Doubao v2.39.20 兼容性复测（2026-12-15）

- **被测版本**：`v2.39.20`（`lark_version: 8.11.0`，`channel: 1001`，Chromium `147.0.7727.149`）
- **测试方式**：使用全新隔离 `--user-data-dir` 配合 CDP（`1366×768`，系统 DPI 150%），预写入 `Local State` 的 `extensions-on-chrome-urls`（不传 `--extensions-on-chrome-urls` 命令行参数），同时加载 `adapter/extension` 与 `adapter/window-theme` 验证；不触碰用户真实账号或触发实际联网发送。

| 复测项 | 结果 | 实测现象 |
| --- | --- | --- |
| `Local State` 启用 `extensions-on-chrome-urls`（零 CLI 参数） | **通过** | `chrome://doubao-chat/chat` 成功自动注入 `tokens.css`、`doubao-anime.css` 与 `theme-engine.js`，`body` 底色生效为 `rgb(255, 245, 243)`，扩展侧零控制台/日志报错 |
| 首页主视觉、顶部透明融合与「为你推荐」可见性 | **通过** | `h-header-height` 顶栏透明（`rgba(0, 0, 0, 0)`），`welcome` 副标题保持 `position: absolute` 脱离文档流，4 条「为你推荐」胶囊（`office-sug-preview-direct`）完整可见、无遮挡或裁切 |
| 「对话 / 工作」切换与 3D 头像隐藏 | **通过** | 点击切换至「工作」后围巾红高亮滑块准确跟随，标题切换为「豆包工作，让 AI 帮你干活」，官方 3D 头像（`doubaowork_logo`）保持隐藏 |
| 设置抽屉、外层窗口顶栏绑定与壁纸实时切换 | **通过** | 右上角「暖阳糖果」按钮与原生顶栏按钮无重叠；展开抽屉显示「✓ 已绑定外层窗口顶栏主题（随主开关自动切换）」，切换 `sunset` 晚霞壁纸即时生效 |
| 本地输入聚焦与发送按钮激活 | **通过** | 向 `[data-testid="chat_input"]` 的 ProseMirror 编辑器输入本地测试文本后，聚焦粉红光环与围巾红发送按钮正常激活（未发送联网请求） |
| 一键恢复原版外观 | **通过** | 点击「恢复默认主题」后 `data-anime-theme` 切为 `"off"`，`body` 立即恢复原版白底 `rgb(255, 255, 255)` |

- **未在 `v2.39.20` 登录态复测的项目**（同第 2 节边界说明）：已登录长对话流 Markdown/表格渲染、真实联网思考/生成状态切换、物理窗口拖拽与多屏动态 DPI 切换。另本次在访客会话异常回退场景中实际观察到了 `[data-testid="message_box_failed_icon"]` 触发的「出错了?! / 坏了，脑袋短路了。」状态角标正常弹出且不遮挡原始提示。

<#
.SYNOPSIS
  Configures Doubao Desktop to allow our local MV3 anime theme extension on
  chrome://doubao-chat/* (equivalent to enabling "Extensions on chrome:// URLs"
  in doubao://flags), backs up Local State into workspace backups/, copies the
  extension path to clipboard, and opens doubao://extensions directly.
.PARAMETER ConfigureOnly
  Only back up & update Local State without launching Doubao UI.
#>
param(
  [switch]$ConfigureOnly,
  [string]$DoubaoExe = ""
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$extDir = Join-Path $root "adapter\extension"
$winThemeDir = Join-Path $root "adapter\window-theme"
$backupDir = Join-Path $root "backups"
$localStatePath = Join-Path $env:LOCALAPPDATA "Doubao\User Data\Local State"

if (-not $DoubaoExe) {
  $candidates = @(
    "C:\Apps\Doubao\app\Doubao.exe",
    "$env:LOCALAPPDATA\Doubao\app\Doubao.exe",
    "$env:LOCALAPPDATA\Doubao\Application\Doubao.exe",
    "$env:ProgramFiles\Doubao\app\Doubao.exe",
    "${env:ProgramFiles(x86)}\Doubao\app\Doubao.exe"
  )
  foreach ($c in $candidates) {
    if (Test-Path $c) { $DoubaoExe = $c; break }
  }
}

if (-not $DoubaoExe -or -not (Test-Path $DoubaoExe)) {
  Write-Error "未自动找到豆包桌面端程序（Doubao.exe）。请通过 -DoubaoExe 参数指定路径。"
  exit 1
}

# 1. Ensure extension package is built with latest assets
if (-not (Test-Path (Join-Path $extDir "assets\backgrounds\welcome.png"))) {
  & (Join-Path $PSScriptRoot "build-adapter.ps1") -Root $root
}

# 1.5 If legacy .lnk shortcuts exist in workspace (e.g. after moving folder), refresh them to current path
$legacyLnk = Join-Path $root "打开豆包扩展页（加载暖阳糖果主题）.lnk"
$shortcutBuilder = Join-Path $PSScriptRoot "create-workspace-shortcut.ps1"
if ((Test-Path $legacyLnk) -and (Test-Path $shortcutBuilder)) {
  try { & $shortcutBuilder | Out-Null } catch {}
}

# 2. Close running Doubao before editing Local State so Chromium does not overwrite it on exit
$running = @(Get-Process -Name "Doubao" -ErrorAction SilentlyContinue)
if ($running.Count -gt 0) {
  Write-Host ("正在温和关闭当前运行的 {0} 个豆包进程，以确保配置生效..." -f $running.Count) -ForegroundColor Yellow
  foreach ($p in $running) { try { $p.CloseMainWindow() | Out-Null } catch {} }
  Start-Sleep -Milliseconds 1200
  Stop-Process -Name "Doubao" -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 800
}

# 3. Backup Local State into workspace backups/ and enable extensions-on-chrome-urls
if (Test-Path $localStatePath) {
  New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
  $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
  $bakPath = Join-Path $backupDir ("Local_State_{0}.json.bak" -f $stamp)
  Copy-Item -Path $localStatePath -Destination $bakPath -Force
  Write-Host "已备份豆包 Local State 至工作区：$bakPath" -ForegroundColor Cyan

  # Use Node.js for clean lossless UTF-8 JSON editing (PowerShell ConvertTo-Json can mangle deep trees)
  $env:DOUBAO_LOCAL_STATE = $localStatePath
  $nodeScript = @'
const fs = require('fs');
const p = process.env.DOUBAO_LOCAL_STATE;
const data = JSON.parse(fs.readFileSync(p, 'utf8'));
if (!data.browser || typeof data.browser !== 'object') data.browser = {};
if (!Array.isArray(data.browser.enabled_labs_experiments)) data.browser.enabled_labs_experiments = [];
if (!data.browser.enabled_labs_experiments.includes('extensions-on-chrome-urls')) {
  data.browser.enabled_labs_experiments.push('extensions-on-chrome-urls');
}
fs.writeFileSync(p, JSON.stringify(data), 'utf8');
console.log('ENABLED_LABS:', JSON.stringify(data.browser.enabled_labs_experiments));
'@
  $nodeExe = (Get-Command node -ErrorAction SilentlyContinue).Source
  if (-not $nodeExe) {
    Write-Error "未找到 node，无法安全编辑 Local State。"
    exit 1
  }
  $nodeScript | & $nodeExe
  if ($LASTEXITCODE -ne 0) { throw "Node.js 更新 Local State 失败" }
} else {
  Write-Warning "未找到 Local State（$localStatePath），请先至少启动一次原版豆包。"
}

# 4. Copy extension path to clipboard for effortless Ctrl+V in folder picker
try {
  Set-Clipboard -Value $extDir
  Write-Host "已自动复制扩展目录路径到剪贴板：$extDir" -ForegroundColor Green
} catch {}

if (-not $ConfigureOnly) {
  Write-Host "正在直接打开豆包「扩展程序」管理页面..." -ForegroundColor Green
  Write-Host "主主题扩展目录（已复制到剪贴板）：$extDir" -ForegroundColor Cyan
  Write-Host "外层窗口顶栏主题目录（可选推荐）：$winThemeDir" -ForegroundColor Cyan
  Write-Host "接下来只需 3 步：" -ForegroundColor Cyan
  Write-Host "  1. 打开右上角「开发者模式」开关（若移动过本文件夹，请先点「移除」旧的失效卡片）"
  Write-Host "  2. 点击左上角「加载已解压的扩展程序」，在路径栏按 Ctrl+V 回车选中 adapter\extension（可选再加载 adapter\window-theme）"
  Write-Host "  3. 完全退出豆包后，直接双击桌面原版豆包图标打开即可看到完整日漫主题！"
  Start-Process -FilePath $DoubaoExe -ArgumentList @("--new-window", "doubao://extensions") -WorkingDirectory (Split-Path -Parent $DoubaoExe)
}

<#
.SYNOPSIS
  Launches Windows Doubao Desktop with the "暖阳糖果 · 豆包日漫主题" (Doubao Sunny Candy Theme) enabled.
  - Zero modification to C:\Apps\Doubao program files or signed binaries.
  - Zero modification to user account data, cookies, or chat history.
  - Fully reversible: close and open regular Doubao (or run restore-default.ps1).
.PARAMETER RestartExisting
  Gracefully closes any currently running Doubao.exe (e.g. background tray instance)
  so Chromium accepts the --load-extension flags on startup. Default: $true.
.PARAMETER DoubaoExe
  Optional override path to Doubao's Chromium app binary.
#>
param(
  [bool]$RestartExisting = $true,
  [string]$DoubaoExe = ""
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$extDir = Join-Path $root "adapter\extension"
$winThemeDir = Join-Path $root "adapter\window-theme"

# 1. Auto-locate Doubao Desktop binary
if (-not $DoubaoExe) {
  $candidates = @(
    "C:\Apps\Doubao\app\Doubao.exe",
    "$env:LOCALAPPDATA\Doubao\Application\Doubao.exe",
    "$env:ProgramFiles\Doubao\app\Doubao.exe",
    "${env:ProgramFiles(x86)}\Doubao\app\Doubao.exe"
  )
  foreach ($c in $candidates) {
    if (Test-Path $c) { $DoubaoExe = $c; break }
  }
}

if (-not $DoubaoExe -or -not (Test-Path $DoubaoExe)) {
  Write-Error "未找到豆包桌面端程序（Doubao.exe）。请通过 -DoubaoExe 参数指定安装路径，例如：-DoubaoExe 'C:\Apps\Doubao\app\Doubao.exe'"
  exit 1
}

# 2. Report detected Doubao version
$appDir = Split-Path -Parent $DoubaoExe
$manifestPath = Join-Path $appDir "manifest.json"
if (Test-Path $manifestPath) {
  try {
    $appInfo = Get-Content $manifestPath -Raw | ConvertFrom-Json
    Write-Host ("检测到豆包桌面端版本: {0} (已验证基线: 2.39.16)" -f $appInfo.version) -ForegroundColor Cyan
  } catch {}
}

# 3. Ensure extension assets are built & synced
if (-not (Test-Path (Join-Path $extDir "theme\doubao-anime.css")) -or -not (Test-Path (Join-Path $extDir "assets\backgrounds\welcome.png"))) {
  Write-Host "正在同步主题扩展资源..." -ForegroundColor Yellow
  & (Join-Path $PSScriptRoot "build-adapter.ps1") -Root $root
}

# 4. Handle existing running Doubao instance (Chromium ignores --load-extension if attaching to an existing process)
$existing = @(Get-Process -Name "Doubao" -ErrorAction SilentlyContinue)
if ($existing.Count -gt 0) {
  if ($RestartExisting) {
    Write-Host ("检测到已有 {0} 个豆包后台进程正在运行，正在温和关闭以加载日漫主题扩展..." -f $existing.Count) -ForegroundColor Yellow
    foreach ($p in $existing) {
      try { $p.CloseMainWindow() | Out-Null } catch {}
    }
    Start-Sleep -Milliseconds 1200
    $stillRunning = @(Get-Process -Name "Doubao" -ErrorAction SilentlyContinue)
    if ($stillRunning.Count -gt 0) {
      Stop-Process -Name "Doubao" -Force -ErrorAction SilentlyContinue
      Start-Sleep -Milliseconds 900
    }
  } else {
    Write-Warning "豆包当前已在运行中。由于 Chromium 单实例机制，未重启进程时 --load-extension 不会生效。请先完全退出托盘中的豆包，或使用默认参数运行本脚本。"
    exit 2
  }
}

# 5. Launch real Doubao Desktop with our local MV3 extension + Chromium window theme
$loadExtArg = "--load-extension=`"$extDir,$winThemeDir`""
$argsList = @(
  $loadExtArg,
  "--extensions-on-chrome-urls"
)

Write-Host "正在启动豆包桌面端（暖阳糖果 · 日漫主题）..." -ForegroundColor Green
Start-Process -FilePath $DoubaoExe -ArgumentList $argsList -WorkingDirectory $appDir
Write-Host "已启动！可在窗口右上角点击「暖阳糖果」随时切换壁纸、自定义文案或一键恢复原版外观。" -ForegroundColor Green

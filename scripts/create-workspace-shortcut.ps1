<#
.SYNOPSIS
  Creates convenient .lnk shortcuts inside the workspace (never modifies Desktop
  unless the user explicitly passes -InstallToDesktop).
#>
param(
  [switch]$InstallToDesktop
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$iconPath = Join-Path $root "assets\processed\icons\doubao.ico"
$installScript = Join-Path $root "scripts\install-extension-mode.ps1"
$uninstallScript = Join-Path $root "scripts\uninstall-extension-mode.ps1"
$launchScript = Join-Path $root "scripts\launch-doubao-theme.ps1"
$restoreScript = Join-Path $root "scripts\restore-default.ps1"

$wsh = New-Object -ComObject WScript.Shell

function New-ShortcutFile {
  param([string]$LnkPath, [string]$ScriptPath, [string]$Desc, [string]$Icon)
  $sc = $wsh.CreateShortcut($LnkPath)
  $sc.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
  $sc.Arguments = "-WindowStyle Hidden -ExecutionPolicy Bypass -File `"$ScriptPath`""
  $sc.WorkingDirectory = $root
  $sc.Description = $Desc
  if ($Icon -and (Test-Path $Icon)) {
    $sc.IconLocation = "$Icon,0"
  }
  $sc.Save()
}

$wsInstallLnk = Join-Path $root "打开豆包扩展页（加载暖阳糖果主题）.lnk"
$wsLaunchLnk  = Join-Path $root "启动豆包（暖阳糖果主题）.lnk"
$wsRestoreLnk = Join-Path $root "恢复豆包原版外观.lnk"

New-ShortcutFile -LnkPath $wsInstallLnk -ScriptPath $installScript -Desc "复制主题扩展路径并直接打开豆包「扩展程序」页面（一次加载永久生效）" -Icon $iconPath
New-ShortcutFile -LnkPath $wsLaunchLnk  -ScriptPath $launchScript  -Desc "使用命令行扩展模式临时启动暖阳糖果 · 豆包日漫主题" -Icon $iconPath
New-ShortcutFile -LnkPath $wsRestoreLnk -ScriptPath $restoreScript -Desc "恢复豆包默认外观" -Icon "C:\Apps\Doubao\icon.ico"

Write-Host "已在工作区生成快捷方式：" -ForegroundColor Green
Write-Host "  - $wsInstallLnk"
Write-Host "  - $wsLaunchLnk"
Write-Host "  - $wsRestoreLnk"

if ($InstallToDesktop) {
  $desktopLnk = Join-Path ([Environment]::GetFolderPath("Desktop")) "豆包（暖阳糖果主题）.lnk"
  New-ShortcutFile -LnkPath $desktopLnk -ScriptPath $launchScript -Desc "启动豆包桌面端（暖阳糖果 · 日漫主题）" -Icon $iconPath
  Write-Host "已在桌面创建独立快捷方式（保留原版桌面快捷方式不变）：$desktopLnk" -ForegroundColor Cyan
}

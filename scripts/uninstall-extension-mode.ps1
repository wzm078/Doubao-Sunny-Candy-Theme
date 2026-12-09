<#
.SYNOPSIS
  Reverts the extensions-on-chrome-urls flag in Doubao's Local State (creating a backup first)
  and opens doubao://extensions so you can remove the theme extension cleanly.
#>
param(
  [switch]$ConfigureOnly,
  [string]$DoubaoExe = ""
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$backupDir = Join-Path $root "backups"
$localStatePath = Join-Path $env:LOCALAPPDATA "Doubao\User Data\Local State"

if (-not $DoubaoExe) {
  foreach ($c in @("C:\Apps\Doubao\app\Doubao.exe", "$env:LOCALAPPDATA\Doubao\app\Doubao.exe", "$env:ProgramFiles\Doubao\app\Doubao.exe")) {
    if (Test-Path $c) { $DoubaoExe = $c; break }
  }
}

$running = @(Get-Process -Name "Doubao" -ErrorAction SilentlyContinue)
if ($running.Count -gt 0) {
  foreach ($p in $running) { try { $p.CloseMainWindow() | Out-Null } catch {} }
  Start-Sleep -Milliseconds 1200
  Stop-Process -Name "Doubao" -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 800
}

if (Test-Path $localStatePath) {
  New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
  $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
  Copy-Item -Path $localStatePath -Destination (Join-Path $backupDir ("Local_State_before_uninstall_{0}.json.bak" -f $stamp)) -Force

  $env:DOUBAO_LOCAL_STATE = $localStatePath
  $nodeScript = @'
const fs = require('fs');
const p = process.env.DOUBAO_LOCAL_STATE;
const data = JSON.parse(fs.readFileSync(p, 'utf8'));
if (data.browser && Array.isArray(data.browser.enabled_labs_experiments)) {
  data.browser.enabled_labs_experiments = data.browser.enabled_labs_experiments.filter(x => x !== 'extensions-on-chrome-urls');
  if (data.browser.enabled_labs_experiments.length === 0) delete data.browser.enabled_labs_experiments;
}
fs.writeFileSync(p, JSON.stringify(data), 'utf8');
console.log('REVERTED_LABS:', JSON.stringify(data.browser && data.browser.enabled_labs_experiments));
'@
  $nodeExe = (Get-Command node -ErrorAction SilentlyContinue).Source
  if ($nodeExe) {
    $nodeScript | & $nodeExe
  }
}

Write-Host "已恢复豆包 Local State 实验标志为默认状态。" -ForegroundColor Green
if (-not $ConfigureOnly -and (Test-Path $doubaoExe)) {
  Write-Host "正在打开豆包扩展页，点击「暖阳糖果 · 豆包日漫主题」卡片上的「移除」即可彻底卸载。" -ForegroundColor Cyan
  Start-Process -FilePath $doubaoExe -ArgumentList @("--new-window", "doubao://extensions") -WorkingDirectory (Split-Path -Parent $doubaoExe)
}

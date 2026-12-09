<#
.SYNOPSIS
  Syncs theme/ and assets/processed/ into adapter/extension/ so the MV3 extension
  always stays 100% consistent with the single source of truth.
#>
param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$extDir = Join-Path $Root "adapter\extension"
$themeSrc = Join-Path $Root "theme"
$assetSrc = Join-Path $Root "assets\processed"

if (-not (Test-Path $assetSrc)) {
  Write-Host "assets/processed not found, running process-assets.ps1 first..."
  & (Join-Path $PSScriptRoot "process-assets.ps1") -Root $Root
}

$extTheme = Join-Path $extDir "theme"
$extAssets = Join-Path $extDir "assets"

if (Test-Path $extTheme) { Remove-Item -Recurse -Force $extTheme }
if (Test-Path $extAssets) { Remove-Item -Recurse -Force $extAssets }

New-Item -ItemType Directory -Force -Path $extTheme, $extAssets | Out-Null

Copy-Item -Path (Join-Path $themeSrc "*") -Destination $extTheme -Recurse -Force
Copy-Item -Path (Join-Path $assetSrc "*") -Destination $extAssets -Recurse -Force

Write-Host "Built Doubao MV3 extension cleanly at: $extDir"

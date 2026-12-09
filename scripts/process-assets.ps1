<#
.SYNOPSIS
  Reproducible asset processor for Doubao Anime Theme.
  Reads untouched baseline files from assets/original/ and prefers upgraded HD assets
  from assets/hd_pack/ when present, writing final outputs to assets/processed/.
#>
param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

$origDir = Join-Path $Root "assets\original"
$hdDir   = Join-Path $Root "assets\hd_pack"
$procDir = Join-Path $Root "assets\processed"

foreach ($sub in @("backgrounds", "decorations", "icons", "states", "ui")) {
  New-Item -ItemType Directory -Force -Path (Join-Path $procDir $sub) | Out-Null
}

function Build-MultiResIconsFrom1024 {
  param([string]$SrcPath, [string]$OutDir)

  $src = [System.Drawing.Bitmap]::FromFile($SrcPath)
  try {
    Copy-Item $SrcPath -Destination (Join-Path $OutDir "app_1024.png") -Force
    $sizes = @(16, 24, 32, 48, 64, 128, 256, 512)
    $icoFrames = @{}
    foreach ($s in $sizes) {
      $bmp = New-Object System.Drawing.Bitmap($s, $s, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $g.Clear([System.Drawing.Color]::Transparent)
      $g.DrawImage($src, 0, 0, $s, $s)
      $g.Dispose()
      $bmp.Save((Join-Path $OutDir ("app_{0}.png" -f $s)), [System.Drawing.Imaging.ImageFormat]::Png)
      if ($s -in @(16, 24, 32, 48, 64, 128, 256)) {
        $ms = New-Object System.IO.MemoryStream
        $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
        $icoFrames[$s] = $ms.ToArray()
        $ms.Dispose()
      }
      $bmp.Dispose()
    }

    # Build multi-resolution PNG-in-ICO
    $icoSizes = @(16, 24, 32, 48, 64, 128, 256)
    $icoPath = Join-Path $OutDir "doubao.ico"
    $fs = [System.IO.File]::Open($icoPath, [System.IO.FileMode]::Create)
    $bw = New-Object System.IO.BinaryWriter($fs)
    $bw.Write([UInt16]0)
    $bw.Write([UInt16]1)
    $bw.Write([UInt16]$icoSizes.Count)
    $offset = 6 + (16 * $icoSizes.Count)
    foreach ($s in $icoSizes) {
      $bytes = $icoFrames[$s]
      $dim = if ($s -eq 256) { [byte]0 } else { [byte]$s }
      $bw.Write($dim); $bw.Write($dim); $bw.Write([byte]0); $bw.Write([byte]0)
      $bw.Write([UInt16]1); $bw.Write([UInt16]32)
      $bw.Write([UInt32]$bytes.Length); $bw.Write([UInt32]$offset)
      $offset += $bytes.Length
    }
    foreach ($s in $icoSizes) { $bw.Write($icoFrames[$s]) }
    $bw.Close()
    $fs.Close()
  } finally {
    $src.Dispose()
  }
}

Write-Host "[1/4] Generating crisp multi-size icons and doubao.ico..."
$hdIcon = Join-Path $hdDir "icons\app_1024.png"
if (Test-Path $hdIcon) {
  Build-MultiResIconsFrom1024 -SrcPath $hdIcon -OutDir (Join-Path $procDir "icons")
} else {
  Build-MultiResIconsFrom1024 -SrcPath (Join-Path $origDir "icons\app_512.png") -OutDir (Join-Path $procDir "icons")
}

Write-Host "[2/4] Copying SVG icons..."
Get-ChildItem -Path (Join-Path $origDir "icons") -Filter "*.svg" | ForEach-Object {
  Copy-Item $_.FullName -Destination (Join-Path $procDir "icons\$($_.Name)") -Force
}

Write-Host "[3/4] Copying states, real 8-frame WebP/GIF animations, and decorations (HD preferred)..."
Get-ChildItem -Path (Join-Path $origDir "states") -Filter "*.png" | ForEach-Object {
  Copy-Item $_.FullName -Destination (Join-Path $procDir "states\$($_.Name)") -Force
}
if (Test-Path (Join-Path $hdDir "states")) {
  Get-ChildItem -Path (Join-Path $hdDir "states") -File | Where-Object { $_.Extension -in ".png", ".webp", ".gif" } | ForEach-Object {
    Copy-Item $_.FullName -Destination (Join-Path $procDir "states\$($_.Name)") -Force
  }
}
Get-ChildItem -Path (Join-Path $origDir "decorations") -Filter "*.png" | ForEach-Object {
  Copy-Item $_.FullName -Destination (Join-Path $procDir "decorations\$($_.Name)") -Force
}
if (Test-Path (Join-Path $hdDir "decorations")) {
  Get-ChildItem -Path (Join-Path $hdDir "decorations") -Filter "*.png" | ForEach-Object {
    Copy-Item $_.FullName -Destination (Join-Path $procDir "decorations\$($_.Name)") -Force
  }
}

Write-Host "[4/4] Copying backgrounds & UI banner (HD pack preferred)..."
Get-ChildItem -Path (Join-Path $origDir "backgrounds") -File | Where-Object { $_.Extension -in ".png", ".webp" } | ForEach-Object {
  Copy-Item $_.FullName -Destination (Join-Path $procDir "backgrounds\$($_.Name)") -Force
}
if (Test-Path (Join-Path $hdDir "backgrounds")) {
  Get-ChildItem -Path (Join-Path $hdDir "backgrounds") -Filter "*.png" | ForEach-Object {
    Copy-Item $_.FullName -Destination (Join-Path $procDir "backgrounds\$($_.Name)") -Force
  }
}
Copy-Item (Join-Path $origDir "ui\banner.png") -Destination (Join-Path $procDir "ui\banner.png") -Force

Write-Host "Done! Processed HD assets written to $procDir"

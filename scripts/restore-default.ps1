<#
.SYNOPSIS
  Disables the anime theme and relaunches standard default Doubao Desktop.
  Zero user data is touched.
#>
param(
  [string]$DoubaoExe = "C:\Apps\Doubao\Doubao.exe"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host "正在关闭带主题扩展的豆包进程..." -ForegroundColor Yellow
$existing = @(Get-Process -Name "Doubao" -ErrorAction SilentlyContinue)
foreach ($p in $existing) {
  try { $p.CloseMainWindow() | Out-Null } catch {}
}
Start-Sleep -Milliseconds 1000
Stop-Process -Name "Doubao" -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 800

if (Test-Path $DoubaoExe) {
  Write-Host "正在恢复并启动原版豆包桌面端..." -ForegroundColor Green
  Start-Process -FilePath $DoubaoExe
  Write-Host "已恢复为豆包默认外观！" -ForegroundColor Green
} else {
  Write-Host "已关闭主题进程。请从桌面或开始菜单重新打开原版豆包即可恢复默认外观。" -ForegroundColor Green
}

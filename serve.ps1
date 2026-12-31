param([int]$Port = 8088)

$ErrorActionPreference = 'SilentlyContinue'
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# 获取本机局域网 IPv4 地址
$LanIps = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
  Where-Object { $_.AddressFamily -eq 'InterNetwork' -and $_.IPAddressToString -notlike '127.*' -and $_.IPAddressToString -notlike '169.254.*' } |
  Select-Object -ExpandProperty IPAddressToString

$MimeMap = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.png'  = 'image/png'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
}

$Listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $Port)
try {
  $Listener.Start()
} catch {
  Write-Host "端口 $Port 被占用，请关闭占用程序或修改端口后重试。" -ForegroundColor Red
  Read-Host "按回车键退出"
  exit 1
}

Clear-Host
Write-Host "=========================================================" -ForegroundColor Yellow
Write-Host "   甄嬛传：紫禁雅合 · 手机同 Wi-Fi 畅玩服务已启动" -ForegroundColor Green
Write-Host "=========================================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "请确保手机与电脑连接在【同一个 Wi-Fi】下，然后在手机浏览器输入：" -ForegroundColor Cyan
if ($LanIps) {
  foreach ($ip in $LanIps) {
    Write-Host "   >>>  http://${ip}:${Port}/  <<<" -ForegroundColor White
  }
} else {
  Write-Host "   >>>  http://localhost:${Port}/  <<<" -ForegroundColor White
}
Write-Host ""
Write-Host "小贴士：" -ForegroundColor Yellow
Write-Host "  1. iPhone Safari 打开后，点底部【分享 -> 添加到主屏幕】即可全屏像 APP 一样玩！"
Write-Host "  2. 若手机打不开，请在 Windows 防火墙弹窗里点击【允许访问】。"
Write-Host "  3. 游玩期间请保持本窗口开启；关闭窗口即停止服务。"
Write-Host ""

try {
  while ($true) {
    $Client = $Listener.AcceptTcpClient()
    $Client.ReceiveTimeout = 5000
    $Stream = $Client.GetStream()
    try {
      $Reader = New-Object System.IO.StreamReader($Stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $RequestLine = $Reader.ReadLine()
      if ([string]::IsNullOrEmpty($RequestLine)) {
        $Client.Close()
        continue
      }
      # 读完剩余请求头
      while ($true) {
        $line = $Reader.ReadLine()
        if ([string]::IsNullOrEmpty($line)) { break }
      }

      $Parts = $RequestLine.Split(' ')
      $RawPath = if ($Parts.Length -ge 2) { $Parts[1] } else { '/' }
      $CleanPath = ($RawPath.Split('?')[0]).TrimStart('/')
      if ([string]::IsNullOrEmpty($CleanPath)) { $CleanPath = 'index.html' }
      $CleanPath = [System.Uri]::UnescapeDataString($CleanPath) -replace '/', '\'

      # 防止目录穿越
      $FullPath = [System.IO.Path]::GetFullPath((Join-Path $RootDir $CleanPath))
      if ($FullPath.StartsWith($RootDir, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path $FullPath -PathType Leaf)) {
        $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
        $Ext = [System.IO.Path]::GetExtension($FullPath).ToLower()
        $ContentType = if ($MimeMap.ContainsKey($Ext)) { $MimeMap[$Ext] } else { 'application/octet-stream' }
        $Header = "HTTP/1.1 200 OK`r`nContent-Type: $ContentType`r`nContent-Length: $($Bytes.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
        $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
        $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
        $Stream.Write($Bytes, 0, $Bytes.Length)
      } else {
        $BodyBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
        $Header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($BodyBytes.Length)`r`nConnection: close`r`n`r`n"
        $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
        $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
        $Stream.Write($BodyBytes, 0, $BodyBytes.Length)
      }
      $Stream.Flush()
    } catch {
      # 忽略单个客户端断开异常
    } finally {
      $Client.Close()
    }
  }
} finally {
  $Listener.Stop()
}

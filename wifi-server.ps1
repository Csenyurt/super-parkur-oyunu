# Süper Parkur Dünyası - Yönetici İzni Gerektirmeyen Ev Wi-Fi Oyun Sunucusu
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8080

$ips = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
  Where-Object { $_.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and $_.IPAddressToString -notlike "127.*" } |
  Select-Object -ExpandProperty IPAddressToString

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   SUPER PARKUR DUNYASI - ANDROID TABLET SUNUCUSU HAZIR!  " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Android tabletinizde Chrome tarayicisini acip su adresi yazin:" -ForegroundColor Green
foreach ($ip in $ips) {
  Write-Host ("   http://{0}:{1}" -f $ip, $port) -ForegroundColor White
}
Write-Host ""
Write-Host ("Bu bilgisayarda denemek icin: http://localhost:{0}" -f $port) -ForegroundColor Gray
Write-Host "Kapatmak icin bu pencereyi kapatabilir veya Ctrl+C basabilirsiniz." -ForegroundColor Gray
Write-Host ""

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $port)
$listener.Start()

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $requestLine = $reader.ReadLine()
      while ($true) {
        $line = $reader.ReadLine()
        if ([string]::IsNullOrEmpty($line)) { break }
      }

      if ($requestLine) {
        $parts = $requestLine.Split(" ")
        $rawPath = if ($parts.Length -ge 2) { $parts[1].Split("?")[0] } else { "/" }
        if ($rawPath -eq "/") { $rawPath = "/index.html" }
        $safeRel = $rawPath.TrimStart("/").Replace("/", [System.IO.Path]::DirectorySeparatorChar)
        $fullPath = [System.IO.Path]::GetFullPath((Join-Path $root $safeRel))

        if ($fullPath.StartsWith($root) -and (Test-Path $fullPath -PathType Leaf)) {
          $bytes = [System.IO.File]::ReadAllBytes($fullPath)
          $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
          $mime = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
          $header = "HTTP/1.1 200 OK`r`nContent-Type: $mime`r`nContent-Length: $($bytes.Length)`r`nConnection: close`r`n`r`n"
          $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
          $stream.Write($headerBytes, 0, $headerBytes.Length)
          $stream.Write($bytes, 0, $bytes.Length)
        } else {
          $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Bulunamadi")
          $header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($msg.Length)`r`nConnection: close`r`n`r`n"
          $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
          $stream.Write($headerBytes, 0, $headerBytes.Length)
          $stream.Write($msg, 0, $msg.Length)
        }
      }
    } catch {
    } finally {
      $client.Close()
    }
  }
} finally {
  $listener.Stop()
}

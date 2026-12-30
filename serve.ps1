# ESPADIM — servidor local de desenvolvimento
# Uso: powershell -ExecutionPolicy Bypass -File .\serve.ps1 [porta]
param([int]$Port = 8090)

$root = $PSScriptRoot
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$Port/")
$listener.Start()

$mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.ico'  = 'image/x-icon'
}

Write-Host "ESPADIM rodando em http://127.0.0.1:$Port/  (Ctrl+C para encerrar)"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
    if ($rel -eq '/') { $rel = '/index.html' }
    $file = Join-Path $root ($rel -replace '/', '\')

    if ($file.StartsWith($root) -and (Test-Path $file -PathType Leaf)) {
      $bytes = [IO.File]::ReadAllBytes($file)
      $ext = [IO.Path]::GetExtension($file).ToLower()
      $ctx.Response.ContentType = $mime[$ext]
      if (-not $ctx.Response.ContentType) { $ctx.Response.ContentType = 'application/octet-stream' }
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      $ctx.Response.Close()
    } elseif ($ctx.Request.HttpMethod -eq 'HEAD' -and $rel -like '/assets/*') {
      # Sonda de assets (ex.: figura do hero): responde 204 quando não existe,
      # evitando erro 404 no console. Se o arquivo existir, cai no ramo acima.
      $ctx.Response.StatusCode = 204
      $ctx.Response.Close()
    } else {
      $ctx.Response.StatusCode = 404
      $ctx.Response.Close()
    }
  }
} finally {
  $listener.Stop()
}

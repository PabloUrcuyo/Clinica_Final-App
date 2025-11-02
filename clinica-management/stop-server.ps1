# Script para detener el servidor de la clínica
# stop-server.ps1

Write-Host "Deteniendo servidor de la clínica..." -ForegroundColor Yellow

# Buscar procesos de Node.js que estén ejecutando server.js
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -like "*server.js*" -or 
    $_.ProcessName -eq "node"
}

if ($nodeProcesses) {
    Write-Host "Encontrados $($nodeProcesses.Count) proceso(s) de Node.js" -ForegroundColor Yellow
    
    foreach ($process in $nodeProcesses) {
        try {
            Write-Host "Deteniendo proceso ID: $($process.Id)" -ForegroundColor Yellow
            Stop-Process -Id $process.Id -Force
            Write-Host "✓ Proceso $($process.Id) detenido" -ForegroundColor Green
        } catch {
            Write-Host "⚠ No se pudo detener el proceso $($process.Id): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    # Verificar que el servidor se haya detenido
    Start-Sleep -Seconds 1
    try {
        Invoke-WebRequest -Uri "http://localhost:3000/" -UseBasicParsing -TimeoutSec 2 | Out-Null
        Write-Host "⚠ El servidor aún responde en el puerto 3000" -ForegroundColor Yellow
    } catch {
        Write-Host "✓ Servidor detenido correctamente" -ForegroundColor Green
    }
} else {
    Write-Host "No se encontraron procesos de Node.js en ejecución" -ForegroundColor Yellow
}
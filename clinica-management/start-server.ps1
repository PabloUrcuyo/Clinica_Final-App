# Script para iniciar el servidor de la clínica
# start-server.ps1

$projectRoot = "C:\Users\Samuel\OneDrive\Documentos\Escritorio\clinica-management-fase1\clinica-management"
$backendPath = "$projectRoot\backend"

Write-Host "Iniciando servidor de la clínica..." -ForegroundColor Green
Write-Host "Directorio del proyecto: $projectRoot" -ForegroundColor Yellow
Write-Host "Directorio del backend: $backendPath" -ForegroundColor Yellow

# Verificar que el directorio existe
if (-not (Test-Path $backendPath)) {
    Write-Host "Error: El directorio del backend no existe: $backendPath" -ForegroundColor Red
    exit 1
}

# Verificar que server.js existe
if (-not (Test-Path "$backendPath\server.js")) {
    Write-Host "Error: No se encuentra server.js en: $backendPath" -ForegroundColor Red
    exit 1
}

# Verificar que las dependencias están instaladas
if (-not (Test-Path "$backendPath\node_modules")) {
    Write-Host "Instalando dependencias..." -ForegroundColor Yellow
    Set-Location $backendPath
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error al instalar dependencias" -ForegroundColor Red
        exit 1
    }
}

Write-Host "Iniciando servidor..." -ForegroundColor Green
Start-Process -FilePath "node" -ArgumentList "server.js" -WorkingDirectory $backendPath -NoNewWindow -PassThru

# Esperar un momento y verificar que el servidor esté funcionando
Start-Sleep -Seconds 2

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Servidor iniciado correctamente en http://localhost:3000" -ForegroundColor Green
        Write-Host "✓ Health check: OK" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠ El servidor se está iniciando... Puede tardar unos segundos más." -ForegroundColor Yellow
    Write-Host "Intente acceder a http://localhost:3000 en unos momentos." -ForegroundColor Yellow
}
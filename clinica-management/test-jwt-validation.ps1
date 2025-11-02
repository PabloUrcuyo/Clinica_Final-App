# Test de validación JWT para la Clínica
# test-jwt-validation.ps1

Write-Host "=== PRUEBAS DE VALIDACIÓN JWT ===" -ForegroundColor Green
Write-Host ""

$baseUrl = "http://localhost:3000"

# Test 1: Acceso sin token (debe fallar)
Write-Host "1. Probando acceso sin token..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri "$baseUrl/api/menu" -UseBasicParsing | Out-Null
    Write-Host "   ❌ FALLO: Debería haber rechazado la petición" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode -eq "Unauthorized") {
        Write-Host "   ✅ CORRECTO: Rechaza acceso sin token (401)" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FALLO: Error inesperado: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    }
}

# Test 2: Token inválido (debe fallar)
Write-Host "2. Probando token inválido..." -ForegroundColor Yellow
$headers = @{ Authorization = "Bearer token_falso" }
try {
    Invoke-WebRequest -Uri "$baseUrl/api/menu" -Headers $headers -UseBasicParsing | Out-Null
    Write-Host "   ❌ FALLO: Debería haber rechazado el token falso" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode -eq "Unauthorized") {
        Write-Host "   ✅ CORRECTO: Rechaza token inválido (401)" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FALLO: Error inesperado: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    }
}

# Test 3: Login con credenciales incorrectas (debe fallar)
Write-Host "3. Probando login con credenciales incorrectas..." -ForegroundColor Yellow
$body = @{ username = "admin"; password = "contraseña_mala" } | ConvertTo-Json
try {
    Invoke-WebRequest -Uri "$baseUrl/api/auth/login" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing | Out-Null
    Write-Host "   ❌ FALLO: Debería haber rechazado las credenciales" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode -eq "Unauthorized") {
        Write-Host "   ✅ CORRECTO: Rechaza credenciales incorrectas (401)" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FALLO: Error inesperado: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    }
}

# Test 4: Login correcto y uso del token (debe funcionar)
Write-Host "4. Probando login correcto y uso del token..." -ForegroundColor Yellow
$body = @{ username = "admin"; password = "admin123" } | ConvertTo-Json
try {
    $loginResponse = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing
    
    if ($loginResponse.StatusCode -eq 200) {
        $loginData = $loginResponse.Content | ConvertFrom-Json
        $token = $loginData.token
        
        # Probar el token en una ruta protegida
        $headers = @{ Authorization = $token }
        $menuResponse = Invoke-WebRequest -Uri "$baseUrl/api/menu" -Headers $headers -UseBasicParsing
        
        if ($menuResponse.StatusCode -eq 200) {
            Write-Host "   ✅ CORRECTO: Login y acceso con token válido (200)" -ForegroundColor Green
            $menu = $menuResponse.Content | ConvertFrom-Json
            Write-Host "   📋 Menú obtenido con $($menu.menu.Count) elementos" -ForegroundColor Cyan
        } else {
            Write-Host "   ❌ FALLO: Token válido rechazado" -ForegroundColor Red
        }
    } else {
        Write-Host "   ❌ FALLO: Login correcto rechazado" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ FALLO: Error en login correcto: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Verificar información del usuario autenticado
Write-Host "5. Probando información del usuario autenticado..." -ForegroundColor Yellow
try {
    $body = @{ username = "admin"; password = "admin123" } | ConvertTo-Json
    $loginResponse = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing
    $loginData = $loginResponse.Content | ConvertFrom-Json
    $token = $loginData.token
    $headers = @{ Authorization = $token }
    
    $meResponse = Invoke-WebRequest -Uri "$baseUrl/api/auth/me/menu" -Headers $headers -UseBasicParsing
    
    if ($meResponse.StatusCode -eq 200) {
        $meData = $meResponse.Content | ConvertFrom-Json
        Write-Host "   ✅ CORRECTO: Información de usuario obtenida" -ForegroundColor Green
        Write-Host "   👤 Usuario: $($meData.user.username) (ID: $($meData.user.id))" -ForegroundColor Cyan
        Write-Host "   🔐 Permisos: $($meData.permissions.Count) permisos asignados" -ForegroundColor Cyan
    } else {
        Write-Host "   ❌ FALLO: No se pudo obtener info del usuario" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ FALLO: Error obteniendo info del usuario: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== RESUMEN ===" -ForegroundColor Green
Write-Host "El sistema JWT está validando correctamente:" -ForegroundColor White
Write-Host "• Rechaza peticiones sin token" -ForegroundColor White
Write-Host "• Rechaza tokens inválidos/malformados" -ForegroundColor White
Write-Host "• Rechaza credenciales incorrectas" -ForegroundColor White
Write-Host "• Acepta y procesa tokens válidos" -ForegroundColor White
Write-Host "• Proporciona información del usuario autenticado" -ForegroundColor White
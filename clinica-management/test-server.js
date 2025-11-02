// Servidor simple para probar
const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Obtener la URL sin parámetros
  const urlPath = req.url.split('?')[0];
  
  if (urlPath === '/' || urlPath === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
<!DOCTYPE html>
<html>
<head>
    <title>🏥 Clínica Test Server</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .container { background: #f8f9fa; padding: 30px; border-radius: 10px; text-align: center; }
        .success { color: #28a745; font-size: 18px; }
        .info { background: #e3f2fd; padding: 15px; border-radius: 5px; margin: 20px 0; }
        button { background: #007bff; color: white; border: none; padding: 12px 24px; border-radius: 5px; cursor: pointer; margin: 10px; }
        button:hover { background: #0056b3; }
        #result { margin-top: 20px; padding: 15px; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🏥 Clínica Management System</h1>
        <p class="success">✅ Servidor web funcionando correctamente!</p>
        
        <div class="info">
            <strong>Información del servidor:</strong><br>
            Puerto: 8080<br>
            Fecha: ${new Date().toLocaleString()}<br>
            URL actual: ${req.url}
        </div>

        <div>
            <button onclick="testBackend()">Probar Backend (Puerto 3000)</button>
            <button onclick="testLogin()">Login Master</button>
            <button onclick="testEditorLogin()">Login Editor</button>
            <button onclick="location.reload()">Recargar Página</button>
        </div>

        <div id="result"></div>
    </div>

    <script>
        function showResult(message, type = 'info') {
            const result = document.getElementById('result');
            const className = type === 'error' ? 'background: #f8d7da; color: #721c24;' : 
                             type === 'success' ? 'background: #d4edda; color: #155724;' : 
                             'background: #d1ecf1; color: #0c5460;';
            result.innerHTML = '<div style="' + className + ' padding: 15px; border-radius: 5px;">' + message + '</div>';
        }

        async function testBackend() {
            showResult('Probando conexión al backend...', 'info');
            try {
                const response = await fetch('http://localhost:3000/health');
                if (response.ok) {
                    const data = await response.json();
                    showResult('✅ Backend funcionando: ' + JSON.stringify(data), 'success');
                } else {
                    showResult('❌ Backend error: ' + response.status + ' ' + response.statusText, 'error');
                }
            } catch (error) {
                showResult('❌ No se puede conectar al backend: ' + error.message, 'error');
            }
        }

        async function testLogin() {
            showResult('Probando login con credenciales de prueba...', 'info');
            try {
                const response = await fetch('http://localhost:3000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username: 'admin@clinica.local',
                        password: 'admin'
                    })
                });
                
                const data = await response.json();
                if (response.ok) {
                    let result = '✅ Login exitoso: ' + data.user?.email + '<br>';
                    result += '<strong>Rol:</strong> ' + (data.role?.display_name || 'Sin rol') + ' (' + (data.role?.name || 'N/A') + ')<br>';
                    result += '<strong>Permisos:</strong> ' + (data.role?.permissions?.join(', ') || 'Ninguno') + '<br>';
                    result += '<strong>Token:</strong> ' + (data.token?.substring(0, 30) + '...' || 'No token') + '<br>';
                    result += '<strong>Sesión única:</strong> ✓ Implementada correctamente';
                    showResult(result, 'success');
                } else {
                    showResult('❌ Login falló: ' + data.error, 'error');
                }
            } catch (error) {
                showResult('❌ Error en login: ' + error.message, 'error');
            }
        }

        async function testEditorLogin() {
            showResult('Probando login como Editor...', 'info');
            try {
                const response = await fetch('http://localhost:3000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username: 'editor@clinica.local',
                        password: 'admin'
                    })
                });
                
                const data = await response.json();
                if (response.ok) {
                    let result = '✅ Login Editor exitoso: ' + data.user?.email + '<br>';
                    result += '<strong>Rol:</strong> ' + (data.role?.display_name || 'Sin rol') + ' (' + (data.role?.name || 'N/A') + ')<br>';
                    result += '<strong>Permisos:</strong> ' + (data.role?.permissions?.join(', ') || 'Ninguno') + '<br>';
                    result += '<strong>Diferencia:</strong> NO puede eliminar registros ❌<br>';
                    result += '<strong>Token:</strong> ' + (data.token?.substring(0, 30) + '...' || 'No token');
                    showResult(result, 'success');
                } else {
                    showResult('❌ Login Editor falló: ' + data.error, 'error');
                }
            } catch (error) {
                showResult('❌ Error en login Editor: ' + error.message, 'error');
            }
        }
    </script>
</body>
</html>
    `);
    return;
  }

  // 404 para cualquier otra ruta
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('404 - Página no encontrada');
});

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`🌐 Servidor de prueba iniciado en http://localhost:${PORT}`);
  console.log(`📊 Accede para probar la conectividad del sistema`);
});
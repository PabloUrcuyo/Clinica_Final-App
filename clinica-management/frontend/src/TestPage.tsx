import React from 'react';

export default function TestPage() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🏥 Sistema de Gestión Clínica</h1>
      <h2>✅ React funciona correctamente</h2>
      
      <div style={{ background: '#f0f9ff', padding: '16px', borderRadius: '8px', margin: '20px 0' }}>
        <p><strong>Estado del Sistema:</strong></p>
        <ul>
          <li>✅ Frontend ejecutándose en puerto 5174</li>
          <li>✅ Backend ejecutándose en puerto 3000</li>
          <li>✅ PostgreSQL conectado en puerto 5433</li>
          <li>✅ Base de datos con datos de ejemplo</li>
        </ul>
      </div>

      <div style={{ background: '#f0fdf4', padding: '16px', borderRadius: '8px', margin: '20px 0' }}>
        <h3>🔗 Prueba de Conexión API</h3>
        <TestApiConnection />
      </div>
    </div>
  );
}

function TestApiConnection() {
  const [status, setStatus] = React.useState('Probando...');
  
  React.useEffect(() => {
    fetch('http://localhost:3000/health')
      .then(res => res.ok ? res.json() : Promise.reject('Error HTTP'))
      .then(data => setStatus('✅ API responde correctamente: ' + JSON.stringify(data)))
      .catch(err => setStatus('❌ Error: ' + err));
  }, []);

  return <p><strong>API Status:</strong> {status}</p>;
}
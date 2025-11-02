import React from "react";

function SimpleTest() {
  return (
    <div style={{ 
      padding: '20px', 
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f0f0f0',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: 'blue' }}>🎉 ¡El Frontend Está Funcionando!</h1>
      <p>Si puedes ver este mensaje, significa que Vite y React están corriendo correctamente.</p>
      <div style={{ 
        background: 'white', 
        padding: '15px', 
        borderRadius: '8px',
        marginTop: '20px'
      }}>
        <h2>Estado del Sistema:</h2>
        <ul>
          <li>✅ Vite: Funcionando</li>
          <li>✅ React: Funcionando</li>
          <li>✅ TypeScript: Funcionando</li>
        </ul>
      </div>
      <button 
        onClick={() => alert('¡El JavaScript también funciona!')}
        style={{
          background: 'blue',
          color: 'white',
          padding: '10px 20px',
          border: 'none',
          borderRadius: '5px',
          marginTop: '20px',
          cursor: 'pointer'
        }}
      >
        Probar JavaScript
      </button>
    </div>
  );
}

export default SimpleTest;
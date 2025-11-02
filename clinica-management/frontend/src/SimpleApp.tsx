import React from "react";

export default function SimpleApp() {
  return (
    <div>
      <h1>🎯 TEST SIMPLE</h1>
      <h2>Si ves esto, React funciona!</h2>
      <p>Hora actual: {new Date().toLocaleTimeString()}</p>
      <div style={{background: "#e8f5e9", padding: "20px", margin: "20px 0"}}>
        ✅ Componente React renderizando correctamente
      </div>
    </div>
  );
}
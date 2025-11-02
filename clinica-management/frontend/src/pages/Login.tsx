// frontend/src/pages/Login.tsx
import { useState } from "react";
import { login } from "../services/api";
import { auth } from "../store/auth";

const predefinedUsers = [
  { email: "admin@clinica.local", password: "admin123", role: "Master", description: "Administrador con todos los permisos" },
  { email: "editor@clinica.local", password: "admin", role: "Editor", description: "Editor con permisos limitados" }
];

export default function Login() {
  const [username, setU] = useState("admin@clinica.local");
  const [password, setP] = useState("admin123");
  const [msg, setMsg] = useState("");

  function selectUser(user: typeof predefinedUsers[0]) {
    setU(user.email);
    setP(user.password);
    setMsg("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const response = await login(username, password);
      auth.setToken(response.token);
      auth.setUser(response.userInfo);
      setMsg(`¡Listo! Logueado como ${response.userInfo.role} con permisos: ${response.userInfo.permissions?.join(', ')}`);
    } catch (err: any) {
      setMsg(err.message || "Error");
    }
  }

  return (
    <div className="p-6 max-w-md mx-auto mt-8 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Login - Sistema Clínico</h1>
      
      {/* Usuarios Predefinidos */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Usuarios de prueba:</h3>
        <div className="space-y-2">
          {predefinedUsers.map((user, index) => (
            <button
              key={index}
              type="button"
              onClick={() => selectUser(user)}
              className="w-full text-left p-3 border rounded-md hover:bg-blue-50 hover:border-blue-300 transition-colors"
            >
              <div className="font-medium text-sm text-blue-600">{user.email}</div>
              <div className="text-xs text-gray-500">{user.role} - {user.description}</div>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input 
            value={username} 
            onChange={e=>setU(e.target.value)} 
            placeholder="usuario@clinica.local"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
          <input 
            value={password} 
            onChange={e=>setP(e.target.value)} 
            placeholder="contraseña" 
            type="password"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        
        <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors">
          Iniciar Sesión
        </button>
      </form>
      
      {msg && (
        <div className={`mt-4 p-3 rounded-md ${msg.includes('Error') || msg.includes('error') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
          <pre className="text-sm whitespace-pre-wrap">{msg}</pre>
        </div>
      )}
    </div>
  );
}

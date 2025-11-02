// src/App.tsx
import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { http } from "./api/client";
import { logout } from "./services/api";
import { websocketService } from "./services/websocket";
import { auth } from "./store/auth";

type MenuItem = { label: string; path: string };

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// Componente de Login hermoso
function LoginPage() {
  const [credentials, setCredentials] = useState({ username: "admin@clinica.local", password: "admin123" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const predefinedUsers = [
    { 
      email: "admin@clinica.local", 
      password: "admin123", 
      role: "Master", 
      description: "Administrador con todos los permisos",
      icon: "👑"
    },
    { 
      email: "editor@clinica.local", 
      password: "admin", 
      role: "Editor", 
      description: "Editor con permisos limitados",
      icon: "✏️"
    }
  ];

  const selectUser = (user: typeof predefinedUsers[0]) => {
    setCredentials({ username: user.email, password: user.password });
    setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const response = await http.post<{ token: string; user: any }>("/api/auth/login", credentials);
      localStorage.setItem("token", response.token);
      
      // Actualizar el store de auth con token y usuario
      auth.setToken(response.token);
      auth.setUser(response.user);
      
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Error de autenticación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo y título */}
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl text-white">🏥</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Clínica Management</h1>
          <p className="text-gray-600">Accede a tu cuenta para continuar</p>
        </div>

        {/* Usuarios Predefinidos */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Usuarios de Prueba</h3>
          <div className="space-y-3">
            {predefinedUsers.map((user, index) => (
              <button
                key={index}
                type="button"
                onClick={() => selectUser(user)}
                className="w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <div className="flex items-center">
                  <span className="text-2xl mr-3">{user.icon}</span>
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-blue-600">{user.email}</span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600">{user.role}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{user.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">👆 Haz clic en cualquier usuario para seleccionarlo automáticamente</p>
          </div>
        </div>

        {/* Formulario de login */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usuario
              </label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ingresa tu usuario"
                value={credentials.username}
                onChange={(e) => setCredentials({...credentials, username: e.target.value})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ingresa tu contraseña"
                value={credentials.password}
                onChange={(e) => setCredentials({...credentials, password: e.target.value})}
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Home({ onLoadMenu, hasToken }: { onLoadMenu: () => void; hasToken: boolean }) {
  const [val, setVal] = useState("");
  
  const saveToken = () => {
    const t = val.trim();
    if (!t) {
      alert("Por favor ingresa un token válido");
      return;
    }
    console.log("💾 Guardando token:", t.substring(0, 20) + "...");
    localStorage.setItem("token", t.startsWith("Bearer ") ? t : `Bearer ${t}`);
    
    // Recarga la página para que detecte el nuevo token
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };
  
  return (
    <section style={{ background: "#f8fafc", padding: "24px", borderRadius: "8px", margin: "20px 0" }}>
      <h2 style={{ color: "#1e40af", marginBottom: "16px" }}>🏠 Página de Inicio</h2>
      {!hasToken ? (
        <>
          <p style={{ marginBottom: "16px" }}>
            <strong>🔑 Para acceder al sistema, pega tu token JWT:</strong>
          </p>
          <div style={{ display: "flex", gap: 8, marginBottom: "12px" }}>
            <input 
              style={{ 
                width: 500, 
                padding: "12px", 
                border: "2px solid #e2e8f0", 
                borderRadius: "6px",
                fontSize: "14px"
              }} 
              placeholder="Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." 
              value={val} 
              onChange={(e) => setVal(e.target.value)} 
            />
            <button 
              onClick={saveToken}
              style={{
                padding: "12px 24px",
                background: "#10b981",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              💾 Guardar Token
            </button>
          </div>
          <div style={{ background: "#fef3c7", padding: "12px", borderRadius: "6px", fontSize: "14px" }}>
            💡 <strong>Tip:</strong> Usa las credenciales <code>admin</code> / <code>admin123</code> en la API para obtener el token
          </div>
        </>
      ) : (
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#16a34a", fontSize: "18px", marginBottom: "16px" }}>
            ✅ <strong>¡Token guardado correctamente!</strong>
          </p>
          <button 
            onClick={onLoadMenu}
            style={{
              padding: "12px 24px",
              background: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "16px"
            }}
          >
            🚀 Cargar Menú del Sistema
          </button>
        </div>
      )}
    </section>
  );
}

// Layout principal con sidebar
function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout(); // Usa la función del API service
    navigate("/login");
  };

  const menuItems = [
    { icon: "📊", label: "Dashboard", path: "/dashboard" },
    { icon: "👥", label: "Pacientes", path: "/pacientes" },
    { icon: "💊", label: "Medicamentos", path: "/medicamentos" },
    { icon: "🏠", label: "Habitaciones", path: "/habitaciones" },
    { icon: "👨‍⚕️", label: "Empleados", path: "/empleados" },
    { icon: "📋", label: "Historiales", path: "/historiales" }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <div className="flex items-center">
            <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">🏥</span>
            </div>
            <div className="ml-3">
              <h1 className="text-lg font-semibold text-gray-900">Clínica</h1>
              <p className="text-sm text-gray-500">Management</p>
            </div>
          </div>
        </div>

        <nav className="mt-6">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full text-left px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 flex items-center"
            >
              <span className="mr-3">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-64 p-6">
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 flex items-center justify-center"
          >
            <span className="mr-2">🚪</span>
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4">
            <h2 className="text-xl font-semibold text-gray-800">Sistema de Gestión de Clínica</h2>
          </div>
        </header>
        
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

// Dashboard principal
function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [patients, medicines, employees, rooms] = await Promise.all([
          http.get("/api/patients"),
          http.get("/api/medicines"),
          http.get("/api/employees"),
          http.get("/api/rooms")
        ]);
        
        setStats({
          patients: Array.isArray(patients) ? patients.length : 0,
          medicines: Array.isArray(medicines) ? medicines.length : 0,
          employees: Array.isArray(employees) ? employees.length : 0,
          rooms: Array.isArray(rooms) ? rooms.length : 0
        });
      } catch (error) {
        console.error("Error loading stats:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="text-lg text-gray-600">Cargando estadísticas...</div>
    </div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <span className="text-2xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pacientes</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.patients || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <span className="text-2xl">💊</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Medicamentos</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.medicines || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <span className="text-2xl">👨‍⚕️</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Empleados</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.employees || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <span className="text-2xl">🏠</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Habitaciones</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.rooms || 0}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors">
            <div className="text-center">
              <span className="text-3xl block mb-2">➕</span>
              <span className="text-sm font-medium text-gray-700">Nuevo Paciente</span>
            </div>
          </button>
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors">
            <div className="text-center">
              <span className="text-3xl block mb-2">📋</span>
              <span className="text-sm font-medium text-gray-700">Nueva Consulta</span>
            </div>
          </button>
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors">
            <div className="text-center">
              <span className="text-3xl block mb-2">📊</span>
              <span className="text-sm font-medium text-gray-700">Ver Reportes</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

// Vista de Pacientes
function PacientesView() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<any>(null);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const data = await http.get<any[]>("/api/patients");
      setPatients(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading patients:", error);
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleDelete = async (id: number) => {
    if (confirm("¿Estás seguro de eliminar este paciente?")) {
      try {
        await http.del(`/api/patients/${id}`);
        loadPatients();
      } catch (error) {
        alert("Error al eliminar paciente");
      }
    }
  };

  const handleEdit = (patient: any) => {
    setEditingPatient(patient);
    setShowForm(true);
  };

  const handleFormSubmit = async (formData: any) => {
    try {
      if (editingPatient) {
        await http.put(`/api/patients/${editingPatient.id}`, formData);
      } else {
        await http.post("/api/patients", formData);
      }
      setShowForm(false);
      setEditingPatient(null);
      loadPatients();
    } catch (error) {
      alert("Error al guardar paciente");
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="text-lg text-gray-600">Cargando pacientes...</div>
    </div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestión de Pacientes</h1>
        <button
          onClick={() => {setShowForm(true); setEditingPatient(null);}}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <span className="mr-2">➕</span>
          Nuevo Paciente
        </button>
      </div>

      {showForm && (
        <PatientForm
          patient={editingPatient}
          onSubmit={handleFormSubmit}
          onCancel={() => {setShowForm(false); setEditingPatient(null);}}
        />
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                DPI
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre Completo
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fecha de Nacimiento
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Teléfono
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {patients.map((patient) => (
              <tr key={patient.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {patient.dpi}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {patient.first_name} {patient.last_name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(patient.birth_date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {patient.phone}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleEdit(patient)}
                    className="text-blue-600 hover:text-blue-900 mr-4"
                  >
                    ✏️ Editar
                  </button>
                  <button
                    onClick={() => handleDelete(patient.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    🗑️ Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {patients.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">No hay pacientes registrados</div>
            <p className="text-gray-400 mt-2">Agrega el primer paciente para comenzar</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Formulario de Paciente
function PatientForm({ patient, onSubmit, onCancel }: {
  patient?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    dpi: patient?.dpi || "",
    first_name: patient?.first_name || "",
    last_name: patient?.last_name || "",
    birth_date: patient?.birth_date ? patient.birth_date.split('T')[0] : "",
    phone: patient?.phone || "",
    address: patient?.address || ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {patient ? "Editar Paciente" : "Nuevo Paciente"}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">DPI</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.dpi}
              onChange={(e) => setFormData({...formData, dpi: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombres</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.first_name}
              onChange={(e) => setFormData({...formData, first_name: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Apellidos</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.last_name}
              onChange={(e) => setFormData({...formData, last_name: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Nacimiento</label>
            <input
              type="date"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.birth_date}
              onChange={(e) => setFormData({...formData, birth_date: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {patient ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Vista de Medicamentos
function MedicamentosView() {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<any>(null);
  const [showLots, setShowLots] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<any>(null);
  const [lots, setLots] = useState<any[]>([]);
  const [showLotForm, setShowLotForm] = useState(false);
  const [editingLot, setEditingLot] = useState<any>(null);
  const [authUser, setAuthUser] = useState(auth.user);
  
  // Forzar actualización del estado de auth cuando sea necesario
  useEffect(() => {
    setAuthUser(auth.user);
    
    // Escuchar cambios en el localStorage para actualizar el usuario
    const handleStorageChange = () => {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      setAuthUser(user);
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
  
  // Verificar si el usuario es el admin principal
  const isAdmin = authUser?.username === 'admin@clinica.local' || authUser?.email === 'admin@clinica.local';
  console.log('MedicamentosView - authUser:', authUser);
  console.log('MedicamentosView - isAdmin:', isAdmin);

  const loadMedicines = async () => {
    try {
      setLoading(true);
      const data = await http.get<any[]>("/api/medicines");
      setMedicines(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading medicines:", error);
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedicines();
    
    // Conectar WebSocket
    websocketService.connect();
    
    // Listeners para actualizaciones en tiempo real
    const handleMedicineCreated = (medicine: any) => {
      setMedicines(prev => [medicine, ...prev]);
    };
    
    const handleMedicineUpdated = (updatedMedicine: any) => {
      setMedicines(prev => prev.map(med => 
        med.id === updatedMedicine.id ? updatedMedicine : med
      ));
    };
    
    const handleMedicineDeleted = (data: { id: number }) => {
      setMedicines(prev => prev.filter(med => med.id !== data.id));
    };
    
    websocketService.on('medicine-created', handleMedicineCreated);
    websocketService.on('medicine-updated', handleMedicineUpdated);
    websocketService.on('medicine-deleted', handleMedicineDeleted);
    
    return () => {
      websocketService.off('medicine-created', handleMedicineCreated);
      websocketService.off('medicine-updated', handleMedicineUpdated);
      websocketService.off('medicine-deleted', handleMedicineDeleted);
    };
  }, []);

  const handleDelete = async (id: number) => {
    if (confirm("¿Estás seguro de eliminar este medicamento?")) {
      try {
        await http.del(`/api/medicines/${id}`);
        loadMedicines();
      } catch (error) {
        alert("Error al eliminar medicamento");
      }
    }
  };

  const handleEdit = (medicine: any) => {
    setEditingMedicine(medicine);
    setShowForm(true);
  };

  const handleFormSubmit = async (formData: any) => {
    try {
      if (editingMedicine) {
        await http.put(`/api/medicines/${editingMedicine.id}`, formData);
      } else {
        await http.post("/api/medicines", formData);
      }
      setShowForm(false);
      setEditingMedicine(null);
      loadMedicines();
    } catch (error) {
      alert("Error al guardar medicamento");
    }
  };

  // Funciones para manejo de lotes
  const loadLots = async (medicineId: number) => {
    try {
      const data = await http.get<any[]>(`/api/medicines/${medicineId}/lots`);
      setLots(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading lots:", error);
      setLots([]);
    }
  };

  const handleShowLots = (medicine: any) => {
    setSelectedMedicine(medicine);
    setShowLots(true);
    loadLots(medicine.id);
  };

  const handleLotFormSubmit = async (formData: any) => {
    try {
      if (editingLot) {
        await http.put(`/api/lots/${editingLot.id}`, formData);
      } else {
        await http.post("/api/lots", { ...formData, medicine_id: selectedMedicine.id });
      }
      setShowLotForm(false);
      setEditingLot(null);
      loadLots(selectedMedicine.id);
      loadMedicines(); // Actualizar medicina para reflejar cambios en stock
    } catch (error) {
      alert(error.message || "Error al guardar lote");
    }
  };

  const handleEditLot = (lot: any) => {
    setEditingLot(lot);
    setShowLotForm(true);
  };

  const handleDeleteLot = async (lotId: number) => {
    if (confirm("¿Estás seguro de eliminar este lote?")) {
      try {
        await http.del(`/api/lots/${lotId}`);
        loadLots(selectedMedicine.id);
        loadMedicines(); // Actualizar medicina para reflejar cambios en stock
      } catch (error) {
        alert("Error al eliminar lote");
      }
    }
  };

  const filteredMedicines = medicines.filter(medicine =>
    medicine.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="text-lg text-gray-600">Cargando medicamentos...</div>
    </div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventario de Medicamentos</h1>
        <button 
          onClick={() => {setShowForm(true); setEditingMedicine(null);}}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
        >
          <span className="mr-2">➕</span>
          Nuevo Medicamento
        </button>
      </div>

      {/* Barra de búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar medicamentos..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400">🔍</span>
          </div>
        </div>
      </div>

      {showForm && (
        <MedicineForm
          medicine={editingMedicine}
          isAdmin={isAdmin}
          onSubmit={handleFormSubmit}
          onCancel={() => {setShowForm(false); setEditingMedicine(null);}}
        />
      )}

      {/* Grid de medicamentos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMedicines.map((medicine) => (
          <div key={medicine.id} className="bg-white rounded-lg shadow border border-gray-200 p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{medicine.name}</h3>
                <p className="text-sm text-gray-600">{medicine.description}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                (medicine.total_stock || 0) > 50 ? 'bg-green-100 text-green-800' :
                (medicine.total_stock || 0) > 20 ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {(medicine.total_stock || 0) > 50 ? 'En Stock' :
                 (medicine.total_stock || 0) > 20 ? 'Stock Bajo' :
                 'Stock Crítico'}
              </span>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Stock:</span>
                <span className="font-medium">{medicine.total_stock || 0} unidades</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Precio Promedio:</span>
                <span className="font-medium">Q{parseFloat(medicine.average_price || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Lotes:</span>
                <span className="font-medium">{medicine.lot_count || 0}</span>
              </div>
              {medicine.brand && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Marca:</span>
                  <span className="font-medium">{medicine.brand}</span>
                </div>
              )}
            </div>
            
            <div className="flex space-x-2">
              <button 
                onClick={() => handleEdit(medicine)}
                className="flex-1 bg-blue-600 text-white py-2 px-3 rounded text-sm hover:bg-blue-700"
              >
                ✏️ Editar
              </button>
              <button 
                onClick={() => handleDelete(medicine.id)}
                className="flex-1 bg-red-600 text-white py-2 px-3 rounded text-sm hover:bg-red-700"
              >
                �️ Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredMedicines.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">
            {searchTerm ? "No se encontraron medicamentos" : "No hay medicamentos registrados"}
          </div>
          <p className="text-gray-400 mt-2">
            {searchTerm ? "Intenta con otros términos de búsqueda" : "Agrega el primer medicamento para comenzar"}
          </p>
        </div>
      )}

      {/* Resumen de inventario */}
      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen de Inventario</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{medicines.length}</div>
            <div className="text-sm text-gray-600">Total Medicamentos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {medicines.filter(m => (m.total_stock || 0) > 50).length}
            </div>
            <div className="text-sm text-gray-600">En Stock</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {medicines.filter(m => (m.total_stock || 0) <= 50 && (m.total_stock || 0) > 20).length}
            </div>
            <div className="text-sm text-gray-600">Stock Bajo</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {medicines.filter(m => (m.total_stock || 0) <= 20).length}
            </div>
            <div className="text-sm text-gray-600">Stock Crítico</div>
          </div>
        </div>
      </div>
      
      {/* Modal de Gestión de Lotes */}
      {showLots && selectedMedicine && (
        <LotsModal
          medicine={selectedMedicine}
          lots={lots}
          onClose={() => {setShowLots(false); setSelectedMedicine(null);}}
          onAddLot={() => {setEditingLot(null); setShowLotForm(true);}}
          onEditLot={handleEditLot}
          onDeleteLot={handleDeleteLot}
          isMaster={isAdmin}
        />
      )}

      {/* Formulario de Lotes */}
      {showLotForm && (
        <LotForm
          lot={editingLot}
          medicine={selectedMedicine}
          onSubmit={handleLotFormSubmit}
          onCancel={() => {setShowLotForm(false); setEditingLot(null);}}
        />
      )}
    </div>
  );
}

// Modal de Lotes
function LotsModal({ medicine, lots, onClose, onAddLot, onEditLot, onDeleteLot, isMaster }: {
  medicine: any;
  lots: any[];
  onClose: () => void;
  onAddLot: () => void;
  onEditLot: (lot: any) => void;
  onDeleteLot: (lotId: number) => void;
  isMaster: boolean;
}) {
  const getTotalStock = () => lots.reduce((sum, lot) => sum + (lot.stock || 0), 0);
  const getAveragePrice = () => {
    const totalValue = lots.reduce((sum, lot) => sum + (lot.stock || 0) * (lot.price || 0), 0);
    const totalStock = getTotalStock();
    return totalStock > 0 ? totalValue / totalStock : 0;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Lotes de: {medicine.name}
            </h3>
            <p className="text-sm text-gray-600">{medicine.description}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{lots.length}</div>
            <div className="text-sm text-gray-600">Total Lotes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{getTotalStock()}</div>
            <div className="text-sm text-gray-600">Stock Total</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">Q{getAveragePrice().toFixed(2)}</div>
            <div className="text-sm text-gray-600">Precio Promedio</div>
          </div>
        </div>

        {/* Botón Agregar Lote */}
        {isMaster && (
          <div className="mb-4">
            <button
              onClick={onAddLot}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
            >
              <span className="mr-2">➕</span>
              Nuevo Lote
            </button>
          </div>
        )}

        {/* Lista de Lotes */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Código de Lote
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Precio
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha Vencimiento
                </th>
                {isMaster && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {lots.map((lot) => {
                const isExpired = new Date(lot.expires_on) < new Date();
                const isExpiringSoon = new Date(lot.expires_on) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
                
                return (
                  <tr key={lot.id} className={`hover:bg-gray-50 ${isExpired ? 'bg-red-50' : isExpiringSoon ? 'bg-yellow-50' : ''}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {lot.lot_code}
                      {isExpired && <span className="ml-2 text-red-600">⚠️ Vencido</span>}
                      {!isExpired && isExpiringSoon && <span className="ml-2 text-yellow-600">⏰ Por vencer</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {lot.stock} unidades
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      Q{parseFloat(lot.price || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(lot.expires_on).toLocaleDateString()}
                    </td>
                    {isMaster && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => onEditLot(lot)}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => onDeleteLot(lot.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          🗑️ Eliminar
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {lots.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg">No hay lotes registrados</div>
              <p className="text-gray-400 mt-2">
                {isMaster ? "Agrega el primer lote para este medicamento" : "Contacta a un administrador para agregar lotes"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Formulario de Lotes
function LotForm({ lot, medicine, onSubmit, onCancel }: {
  lot?: any;
  medicine: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    lot_code: lot?.lot_code || "",
    stock: lot?.stock || "",
    price: lot?.price || "",
    expires_on: lot?.expires_on ? lot.expires_on.split('T')[0] : ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      stock: parseInt(formData.stock) || 0,
      price: parseFloat(formData.price) || 0
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {lot ? "Editar Lote" : "Nuevo Lote"}
        </h3>
        
        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Medicamento:</strong> {medicine.name}
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Código de Lote</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.lot_code}
              onChange={(e) => setFormData({...formData, lot_code: e.target.value})}
              placeholder="Ej: LOT001, BATCH2024-A"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
              <input
                type="number"
                required
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: e.target.value})}
                placeholder="0"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Precio (Q)</label>
              <input
                type="number"
                step="0.01"
                required
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                placeholder="0.00"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Vencimiento</label>
            <input
              type="date"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.expires_on}
              onChange={(e) => setFormData({...formData, expires_on: e.target.value})}
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              {lot ? "Actualizar Lote" : "Crear Lote"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Formulario de Medicamento
function MedicineForm({ medicine, isAdmin, onSubmit, onCancel }: {
  medicine?: any;
  isAdmin: boolean;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  console.log('MedicineForm - isAdmin:', isAdmin);
  console.log('MedicineForm - medicine:', medicine);
  
  const [formData, setFormData] = useState({
    name: medicine?.name || "",
    description: medicine?.description || "",
    brand: medicine?.brand || "",
    // Solo para admin - usar datos del lote más reciente
    stock: medicine?.latest_stock || "",
    price: medicine?.latest_price || "",
    lot_number: medicine?.latest_lot_number || "",
    expiry_date: medicine?.latest_expiry_date || ""
  });

  // Actualizar formData cuando cambie el medicamento
  useEffect(() => {
    if (medicine) {
      setFormData({
        name: medicine.name || "",
        description: medicine.description || "",
        brand: medicine.brand || "",
        stock: medicine.latest_stock || "",
        price: medicine.latest_price || "",
        lot_number: medicine.latest_lot_number || "",
        expiry_date: medicine.latest_expiry_date || ""
      });
    }
  }, [medicine]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {medicine ? "Editar Medicamento" : "Nuevo Medicamento"}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Marca</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.brand}
              onChange={(e) => setFormData({...formData, brand: e.target.value})}
            />
          </div>

          {/* Campos solo para Admin */}
          {isAdmin && (
            <>
              <div className="border-t pt-4 mt-4">
                <h4 className="text-md font-semibold text-red-600 mb-3">⚠️ Campos de Administrador</h4>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stock Inicial</label>
                <input
                  type="number"
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Cantidad en inventario"
                  value={formData.stock}
                  onChange={(e) => setFormData({...formData, stock: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Precio (Q)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Precio unitario"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Número de Lote</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="LOT-2024-001"
                  value={formData.lot_number}
                  onChange={(e) => setFormData({...formData, lot_number: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Vencimiento</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.expiry_date}
                  onChange={(e) => setFormData({...formData, expiry_date: e.target.value})}
                />
              </div>
            </>
          )}
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              {medicine ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Vista de Habitaciones
function HabitacionesView() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRooms = async () => {
    try {
      setLoading(true);
      const data = await http.get<any[]>("/api/rooms");
      setRooms(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading rooms:", error);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
    
    // Conectar WebSocket
    websocketService.connect();
    
    // Listeners para actualizaciones en tiempo real
    const handleRoomCreated = (room: any) => {
      setRooms(prev => [...prev, room]);
    };
    
    const handleRoomUpdated = (updatedRoom: any) => {
      setRooms(prev => prev.map(room => 
        room.id === updatedRoom.id ? updatedRoom : room
      ));
    };
    
    const handleRoomStatusChanged = (updatedRoom: any) => {
      setRooms(prev => prev.map(room => 
        room.id === updatedRoom.id ? { ...room, status: updatedRoom.status } : room
      ));
    };
    
    const handleRoomDeleted = (data: { id: number }) => {
      setRooms(prev => prev.filter(room => room.id !== data.id));
    };
    
    websocketService.on('room-created', handleRoomCreated);
    websocketService.on('room-updated', handleRoomUpdated);
    websocketService.on('room-status-changed', handleRoomStatusChanged);
    websocketService.on('room-deleted', handleRoomDeleted);
    
    // Mantener actualización cada 30 segundos como respaldo
    const interval = setInterval(loadRooms, 30000);
    
    return () => {
      websocketService.off('room-created', handleRoomCreated);
      websocketService.off('room-updated', handleRoomUpdated);
      websocketService.off('room-status-changed', handleRoomStatusChanged);
      websocketService.off('room-deleted', handleRoomDeleted);
      clearInterval(interval);
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'available': case 'disponible': return 'bg-green-100 text-green-800';
      case 'occupied': case 'ocupada': return 'bg-red-100 text-red-800';
      case 'maintenance': case 'mantenimiento': return 'bg-yellow-100 text-yellow-800';
      case 'cleaning': case 'limpieza': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'available': return 'Disponible';
      case 'occupied': return 'Ocupada';
      case 'maintenance': return 'Mantenimiento';
      case 'cleaning': return 'Limpieza';
      default: return status || 'Desconocido';
    }
  };

  const changeRoomStatus = async (roomId: number, currentStatus: string) => {
    const statusOptions = [
      { value: 'available', label: 'Disponible' },
      { value: 'occupied', label: 'Ocupada' },
      { value: 'cleaning', label: 'En Limpieza' },
      { value: 'maintenance', label: 'Mantenimiento' }
    ];

    const newStatus = prompt(
      `Estado actual: ${getStatusText(currentStatus)}\n\nSelecciona nuevo estado:\n` +
      statusOptions.map((opt, i) => `${i + 1}. ${opt.label}`).join('\n'),
      '1'
    );

    if (!newStatus) return;

    const statusIndex = parseInt(newStatus) - 1;
    if (statusIndex < 0 || statusIndex >= statusOptions.length) {
      alert('Opción inválida');
      return;
    }

    try {
      await http.put(`/api/rooms/${roomId}/status`, { 
        status: statusOptions[statusIndex].value 
      });
      
      // Actualizar inmediatamente
      loadRooms();
      
      alert(`Estado cambiado a: ${statusOptions[statusIndex].label}`);
    } catch (error) {
      console.error('Error changing room status:', error);
      alert('Error al cambiar el estado de la habitación');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="text-lg text-gray-600">Cargando habitaciones...</div>
    </div>;
  }

  const availableRooms = rooms.filter(room => room.status?.toLowerCase() === 'available').length;
  const occupiedRooms = rooms.filter(room => room.status?.toLowerCase() === 'occupied').length;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestión de Habitaciones</h1>
        <div className="flex items-center space-x-2">
          <div className="text-sm text-gray-500">Actualizado: {new Date().toLocaleTimeString()}</div>
          <button 
            onClick={loadRooms}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
          >
            🔄 Actualizar
          </button>
        </div>
      </div>

      {/* Resumen de estados */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{availableRooms}</div>
            <div className="text-sm text-gray-600">Disponibles</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{occupiedRooms}</div>
            <div className="text-sm text-gray-600">Ocupadas</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{rooms.length}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {rooms.length > 0 ? Math.round((availableRooms / rooms.length) * 100) : 0}%
            </div>
            <div className="text-sm text-gray-600">Disponibilidad</div>
          </div>
        </div>
      </div>

      {/* Grid de habitaciones */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {rooms.map((room) => (
          <div key={room.id} className="bg-white rounded-lg shadow border border-gray-200 p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Habitación {room.number || room.id}
                </h3>
                <p className="text-sm text-gray-600">{room.type || 'Tipo no especificado'}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(room.status)}`}>
                {getStatusText(room.status)}
              </span>
            </div>
            
            {room.patient_name && (
              <div className="mb-3 p-2 bg-gray-50 rounded">
                <p className="text-sm font-medium text-gray-700">Paciente:</p>
                <p className="text-sm text-gray-900">{room.patient_name}</p>
              </div>
            )}
            
            <div className="space-y-1 text-sm text-gray-600">
              {room.capacity && (
                <div className="flex justify-between">
                  <span>Capacidad:</span>
                  <span>{room.capacity} personas</span>
                </div>
              )}
              {room.floor && (
                <div className="flex justify-between">
                  <span>Piso:</span>
                  <span>{room.floor}</span>
                </div>
              )}
            </div>
            
            <div className="mt-4 flex space-x-2">
              <button className="flex-1 bg-blue-600 text-white py-1 px-2 rounded text-sm hover:bg-blue-700">
                Ver Detalles
              </button>
              <button 
                className="flex-1 bg-gray-600 text-white py-1 px-2 rounded text-sm hover:bg-gray-700"
                onClick={() => changeRoomStatus(room.id, room.status)}
              >
                Cambiar Estado
              </button>
            </div>
          </div>
        ))}
      </div>

      {rooms.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">No hay habitaciones registradas</div>
        </div>
      )}
    </div>
  );
}

// Vista de Empleados
function EmpleadosView() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const data = await http.get<any[]>("/api/employees");
      setEmployees(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading employees:", error);
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleDelete = async (id: number) => {
    if (confirm("¿Estás seguro de eliminar este empleado?")) {
      try {
        await http.del(`/api/employees/${id}`);
        loadEmployees();
      } catch (error) {
        alert("Error al eliminar empleado");
      }
    }
  };

  const handleEdit = (employee: any) => {
    setEditingEmployee(employee);
    setShowForm(true);
  };

  const handleFormSubmit = async (formData: any) => {
    try {
      if (editingEmployee) {
        await http.put(`/api/employees/${editingEmployee.id}`, formData);
      } else {
        await http.post("/api/employees", formData);
      }
      setShowForm(false);
      setEditingEmployee(null);
      loadEmployees();
    } catch (error) {
      alert("Error al guardar empleado");
    }
  };

  const getRoleColor = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'doctor': case 'médico': return 'bg-blue-100 text-blue-800';
      case 'nurse': case 'enfermera': case 'enfermero': return 'bg-green-100 text-green-800';
      case 'admin': case 'administrador': return 'bg-purple-100 text-purple-800';
      case 'receptionist': case 'recepcionista': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="text-lg text-gray-600">Cargando empleados...</div>
    </div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestión de Empleados</h1>
        <button 
          onClick={() => {setShowForm(true); setEditingEmployee(null);}}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center"
        >
          <span className="mr-2">👨‍⚕️</span>
          Nuevo Empleado
        </button>
      </div>

      {showForm && (
        <EmployeeForm
          employee={editingEmployee}
          onSubmit={handleFormSubmit}
          onCancel={() => {setShowForm(false); setEditingEmployee(null);}}
        />
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Empleado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rol
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contacto
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sucursal
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {employees.map((employee) => (
              <tr key={employee.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-700">
                        {employee.first_name?.[0]}{employee.last_name?.[0]}
                      </span>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {employee.first_name} {employee.last_name}
                      </div>
                      <div className="text-sm text-gray-500">{employee.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(employee.role)}`}>
                    {employee.role || 'No asignado'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {employee.phone || 'No disponible'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {employee.branch_name || 'Principal'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button 
                    onClick={() => handleEdit(employee)}
                    className="text-blue-600 hover:text-blue-900 mr-4"
                  >
                    ✏️ Editar
                  </button>
                  <button 
                    onClick={() => handleDelete(employee.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    🗑️ Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {employees.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">No hay empleados registrados</div>
          </div>
        )}
      </div>
    </div>
  );
}

// Vista de Historiales
function HistorialesView() {
  const [histories, setHistories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingHistory, setEditingHistory] = useState<any>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<any>(null);

  const loadHistories = async () => {
    try {
      setLoading(true);
      const data = await http.get<any[]>("/api/histories");
      setHistories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading histories:", error);
      setHistories([]);
    } finally {
      setLoading(false);
    }
  };

  const loadPatients = async () => {
    try {
      const data = await http.get<any[]>("/api/patients");
      setPatients(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading patients:", error);
    }
  };

  useEffect(() => {
    loadHistories();
    loadPatients();
  }, []);

  const handleFormSubmit = async (formData: any) => {
    try {
      if (editingHistory) {
        await http.put(`/api/histories/${editingHistory.id}`, formData);
      } else {
        await http.post("/api/histories", formData);
      }
      setShowForm(false);
      setEditingHistory(null);
      loadHistories();
    } catch (error) {
      alert("Error al guardar historial médico");
    }
  };

  const handleEdit = (history: any) => {
    setEditingHistory(history);
    setShowForm(true);
  };

  const handleShowDetails = (history: any) => {
    setSelectedHistory(history);
    setShowDetails(true);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="text-lg text-gray-600">Cargando historiales...</div>
    </div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Historiales Médicos</h1>
        <button 
          onClick={() => {setShowForm(true); setEditingHistory(null);}}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
        >
          <span className="mr-2">📋</span>
          Nueva Consulta
        </button>
      </div>

      {showForm && (
        <HistoryForm
          history={editingHistory}
          patients={patients}
          onSubmit={handleFormSubmit}
          onCancel={() => {setShowForm(false); setEditingHistory(null);}}
        />
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Paciente
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fecha
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Diagnóstico
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Médico
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {histories.map((history) => (
              <tr key={history.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {history.patient_name || `Paciente ID: ${history.patient_id}`}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(history.visit_date || history.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {history.diagnosis || 'Sin diagnóstico'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {history.doctor_name || history.employee_name || 'No asignado'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button 
                    onClick={() => handleShowDetails(history)}
                    className="text-blue-600 hover:text-blue-900 mr-4"
                  >
                    👁️ Ver
                  </button>
                  <button 
                    onClick={() => handleEdit(history)}
                    className="text-green-600 hover:text-green-900"
                  >
                    ✏️ Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {histories.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">No hay historiales registrados</div>
            <p className="text-gray-400 mt-2">Los historiales de consultas aparecerán aquí</p>
          </div>
        )}
      </div>

      {/* Modal de Detalles del Historial */}
      {showDetails && selectedHistory && (
        <HistoryDetailsModal
          history={selectedHistory}
          onClose={() => {setShowDetails(false); setSelectedHistory(null);}}
        />
      )}
    </div>
  );
}

// Formulario de Empleado
function EmployeeForm({ employee, onSubmit, onCancel }: {
  employee?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    first_name: employee?.first_name || "",
    last_name: employee?.last_name || "",
    email: employee?.email || "",
    phone: employee?.phone || "",
    role: employee?.role || "",
    branch_id: employee?.branch_id || "1",
    hire_date: employee?.hire_date ? employee.hire_date.split('T')[0] : "",
    salary: employee?.salary || ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      salary: parseFloat(formData.salary) || 0
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {employee ? "Editar Empleado" : "Nuevo Empleado"}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombres</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.first_name}
                onChange={(e) => setFormData({...formData, first_name: e.target.value})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Apellidos</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.last_name}
                onChange={(e) => setFormData({...formData, last_name: e.target.value})}
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
            <select
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
            >
              <option value="">Seleccionar rol</option>
              <option value="doctor">Doctor</option>
              <option value="nurse">Enfermera</option>
              <option value="admin">Administrador</option>
              <option value="receptionist">Recepcionista</option>
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Contratación</label>
              <input
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.hire_date}
                onChange={(e) => setFormData({...formData, hire_date: e.target.value})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Salario</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.salary}
                onChange={(e) => setFormData({...formData, salary: e.target.value})}
              />
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
            >
              {employee ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Modal de Detalles del Historial
function HistoryDetailsModal({ history, onClose }: {
  history: any;
  onClose: () => void;
}) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-t-xl">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">📋 Detalle de Consulta Médica</h2>
              <p className="text-blue-100">
                Paciente: <span className="font-semibold">{history.patient_name}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-blue-700 rounded-full p-2 transition-colors"
            >
              ❌
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Información General */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                🏥 Información de la Consulta
              </h3>
              <div className="space-y-2">
                <p><span className="font-medium text-gray-600">Fecha:</span> {formatDate(history.created_at)}</p>
                <p><span className="font-medium text-gray-600">Doctor/Médico:</span> {history.doctor_name || history.employee_name || 'No asignado'}</p>
                <p><span className="font-medium text-gray-600">Tipo de Consulta:</span> {history.consultation_type || 'General'}</p>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                👤 Información del Paciente
              </h3>
              <div className="space-y-2">
                <p><span className="font-medium text-gray-600">Nombre:</span> {history.patient_name}</p>
                <p><span className="font-medium text-gray-600">ID Paciente:</span> #{history.patient_id}</p>
              </div>
            </div>
          </div>

          {/* Síntomas */}
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-red-800 mb-3 flex items-center">
              🤒 Síntomas Reportados
            </h3>
            <p className="text-gray-700 leading-relaxed">
              {history.symptoms || 'No se reportaron síntomas específicos'}
            </p>
          </div>

          {/* Diagnóstico */}
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center">
              🔍 Diagnóstico
            </h3>
            <p className="text-gray-700 leading-relaxed">
              {history.diagnosis || 'No se ha establecido un diagnóstico definitivo'}
            </p>
          </div>

          {/* Tratamiento */}
          <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center">
              💊 Tratamiento Prescrito
            </h3>
            <p className="text-gray-700 leading-relaxed">
              {history.treatment || 'No se ha prescrito tratamiento específico'}
            </p>
          </div>

          {/* Notas Adicionales */}
          {history.notes && (
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-yellow-800 mb-3 flex items-center">
                📝 Notas Adicionales
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {history.notes}
              </p>
            </div>
          )}

          {/* Medicamentos */}
          {history.medicines && history.medicines.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-purple-800 mb-3 flex items-center">
                💉 Medicamentos Relacionados
              </h3>
              <div className="grid gap-2">
                {history.medicines.map((medicine: any, index: number) => (
                  <div key={index} className="bg-white p-3 rounded border">
                    <p className="font-medium">{medicine.name}</p>
                    <p className="text-sm text-gray-600">Lote: {medicine.lot_number}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-xl">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Cerrar Detalle
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


// Formulario de Historial Médico
function HistoryForm({ history, patients, onSubmit, onCancel }: {
  history?: any;
  patients: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    patient_id: history?.patient_id || "",
    diagnosis: history?.diagnosis || "",
    treatment: history?.treatment || "",
    notes: history?.notes || "",
    visit_date: history?.visit_date ? history.visit_date.split('T')[0] : new Date().toISOString().split('T')[0],
    symptoms: history?.symptoms || "",
    medications: history?.medications || ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      patient_id: parseInt(formData.patient_id)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {history ? "Editar Consulta Médica" : "Nueva Consulta Médica"}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Paciente</label>
              <select
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.patient_id}
                onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
              >
                <option value="">Seleccionar paciente</option>
                {patients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.first_name} {patient.last_name} - {patient.dpi}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Consulta</label>
              <input
                type="date"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.visit_date}
                onChange={(e) => setFormData({...formData, visit_date: e.target.value})}
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Síntomas</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Describa los síntomas presentados..."
              value={formData.symptoms}
              onChange={(e) => setFormData({...formData, symptoms: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Diagnóstico</label>
            <textarea
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Diagnóstico médico..."
              value={formData.diagnosis}
              onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tratamiento</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Tratamiento recomendado..."
              value={formData.treatment}
              onChange={(e) => setFormData({...formData, treatment: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Medicamentos</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
              placeholder="Medicamentos prescritos..."
              value={formData.medications}
              onChange={(e) => setFormData({...formData, medications: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notas Adicionales</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Observaciones y notas adicionales..."
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              {history ? "Actualizar Consulta" : "Registrar Consulta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const isLoginPage = location.pathname === "/login";
  
  // Escuchar cambios en localStorage para sincronizar sesiones entre pestañas
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "auth-event") {
        if (e.newValue === "logout" || e.newValue === "session-expired") {
          // Si otra pestaña cerró sesión o la sesión expiró, redirigir al login
          navigate("/login");
        } else if (e.newValue && e.newValue !== "logout") {
          // Si otra pestaña inició sesión, recargar si estamos en login
          if (location.pathname === "/login") {
            navigate("/dashboard");
          }
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [navigate, location.pathname]);
  
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/*" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/pacientes" element={<PacientesView />} />
              <Route path="/medicamentos" element={<MedicamentosView />} />
              <Route path="/habitaciones" element={<HabitacionesView />} />
              <Route path="/empleados" element={<EmpleadosView />} />
              <Route path="/historiales" element={<HistorialesView />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </DashboardLayout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

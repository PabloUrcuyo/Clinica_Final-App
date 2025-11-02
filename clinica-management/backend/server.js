import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import app from './src/app.js';
import { pool, testConnection } from './src/config/database.js';

const PORT = process.env.PORT || 3000;

// Crear servidor HTTP y WebSocket
const server = createServer(app);
const io = new SocketServer(server, {
  cors: {
    origin: ["http://localhost:5174", "http://localhost:3000"],
    methods: ["GET", "POST"]
  }
});

// Hacer io accesible globalmente para los controladores
global.io = io;

// Probar conexión a la base de datos antes de iniciar el servidor
const startServer = async () => {
  const dbConnected = await testConnection();
  
  if (!dbConnected) {
    console.error('❌ No se pudo conectar a la base de datos. Servidor no iniciado.');
    process.exit(1);
  }

  // Configurar eventos de WebSocket
  io.on('connection', (socket) => {
    console.log('👤 Usuario conectado:', socket.id);
    
    socket.on('join-room', (room) => {
      socket.join(room);
      console.log(`👤 Usuario ${socket.id} se unió a la sala: ${room}`);
    });
    
    socket.on('disconnect', () => {
      console.log('👋 Usuario desconectado:', socket.id);
    });
  });

  server.listen(PORT, () => {
    console.log('🚀 API listening on port', PORT);
    console.log('🔗 WebSocket server ready');
    console.log('🏥 Sistema de Gestión Clínica iniciado correctamente');
  });
};

startServer();

// cierre limpio
process.on('SIGINT', async () => {
  await pool.end().catch(()=>{});
  process.exit(0);
});

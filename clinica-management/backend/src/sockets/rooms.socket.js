export default function initRoomSocket(io){
  const nsp = io.of('/ws/rooms');
  nsp.on('connection', (socket)=>{
    socket.on('room:update', (payload)=>{
      // Re-transmitir a todos los clientes conectados
      nsp.emit('room:update', payload);
    });
  });
}

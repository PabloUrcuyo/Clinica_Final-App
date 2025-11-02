import { Rooms } from '../models/room.model.js';
export const RoomsController = {
  async list(req,res){ 
    res.json(await Rooms.all()); 
  },
  
  async create(req,res){ 
    const room = await Rooms.create(req.body);
    
    // Emitir evento de tiempo real
    if (global.io) {
      global.io.emit('room-created', room);
    }
    
    res.status(201).json(room); 
  },
  
  async update(req,res){ 
    const room = await Rooms.update(Number(req.params.id), req.body);
    
    // Emitir evento de tiempo real
    if (global.io) {
      global.io.emit('room-updated', room);
    }
    
    res.json(room); 
  },
  
  async setStatus(req,res){ 
    const room = await Rooms.setStatus(Number(req.params.id), req.body.status);
    
    // Emitir evento de tiempo real para cambio de estado
    if (global.io) {
      global.io.emit('room-status-changed', room);
    }
    
    res.json(room); 
  },
  
  async remove(req,res){ 
    const id = Number(req.params.id);
    await Rooms.remove(id); 
    
    // Emitir evento de tiempo real
    if (global.io) {
      global.io.emit('room-deleted', { id });
    }
    
    res.status(204).end(); 
  },
};

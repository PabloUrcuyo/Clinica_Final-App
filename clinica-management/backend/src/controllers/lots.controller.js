import { Lots } from '../models/lot.model.js';

export const LotsController = {
  async list(req, res) {
    try {
      const lots = await Lots.all();
      res.json(lots);
    } catch (error) {
      console.error('Error listing lots:', error);
      res.status(500).json({ error: 'Error al obtener lotes' });
    }
  },

  async create(req, res) {
    try {
      // Verificar que es el usuario admin específico
      if (req.user.email !== 'admin@clinica.local') {
        return res.status(403).json({ error: 'Solo el administrador principal puede crear lotes' });
      }

      const newLot = await Lots.create(req.body);
      
      // Emitir evento WebSocket
      if (global.io) {
        global.io.emit('lot-created', newLot);
      }
      
      res.status(201).json(newLot);
    } catch (error) {
      console.error('Error creating lot:', error);
      if (error.code === '23505') {
        res.status(409).json({ error: 'El código de lote ya existe' });
      } else {
        res.status(500).json({ error: 'Error al crear lote' });
      }
    }
  },

  async update(req, res) {
    try {
      // Verificar que es el usuario admin específico
      if (req.user.email !== 'admin@clinica.local') {
        return res.status(403).json({ error: 'Solo el administrador principal puede actualizar lotes' });
      }

      const updatedLot = await Lots.update(Number(req.params.id), req.body);
      
      // Emitir evento WebSocket
      if (global.io) {
        global.io.emit('lot-updated', updatedLot);
      }
      
      res.json(updatedLot);
    } catch (error) {
      console.error('Error updating lot:', error);
      if (error.code === '23505') {
        res.status(409).json({ error: 'El código de lote ya existe' });
      } else {
        res.status(500).json({ error: 'Error al actualizar lote' });
      }
    }
  },

  async remove(req, res) {
    try {
      // Verificar que es el usuario admin específico
      if (req.user.email !== 'admin@clinica.local') {
        return res.status(403).json({ error: 'Solo el administrador principal puede eliminar lotes' });
      }

      await Lots.remove(Number(req.params.id));
      
      // Emitir evento WebSocket
      if (global.io) {
        global.io.emit('lot-deleted', { id: Number(req.params.id) });
      }
      
      res.status(204).end();
    } catch (error) {
      console.error('Error removing lot:', error);
      res.status(500).json({ error: 'Error al eliminar lote' });
    }
  },

  async getByMedicine(req, res) {
    try {
      const lots = await Lots.getByMedicine(Number(req.params.medicineId));
      res.json(lots);
    } catch (error) {
      console.error('Error getting lots by medicine:', error);
      res.status(500).json({ error: 'Error al obtener lotes del medicamento' });
    }
  }
};

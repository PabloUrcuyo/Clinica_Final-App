import { Medicines } from '../models/medicine.model.js';
import { pool } from '../config/database.js';

export const MedicinesController = {
  async list(req,res){ 
    res.json(await Medicines.all()); 
  },
  
  async create(req,res){ 
    const { stock, price, lot_number, expiry_date, ...medicineData } = req.body;
    
    // Crear el medicamento
    const medicine = await Medicines.create(medicineData);
    
    // Si hay datos de lote y el usuario es admin, crear el lote
    if (req.user.email === 'admin@clinica.local' && (stock || price || lot_number || expiry_date)) {
      await pool.query(
        'INSERT INTO lots(medicine_id, stock, price, lot_code, expires_on) VALUES ($1, $2, $3, $4, $5)',
        [
          medicine.id,
          stock || 0,
          price || 0,
          lot_number || `LOT-${Date.now()}`,
          expiry_date || new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0]
        ]
      );
    }
    
    // Emitir evento de tiempo real
    if (global.io) {
      global.io.emit('medicine-created', medicine);
    }
    
    res.status(201).json(medicine); 
  },
  
  async update(req,res){ 
    const { stock, price, lot_number, expiry_date, ...medicineData } = req.body;
    const medicineId = Number(req.params.id);
    
    // Actualizar el medicamento
    const medicine = await Medicines.update(medicineId, medicineData);
    
    // Si hay datos de lote y el usuario es admin, actualizar o crear lote
    if (req.user.email === 'admin@clinica.local' && (stock || price || lot_number || expiry_date)) {
      // Buscar si ya existe un lote para este medicamento
      const existingLots = await pool.query('SELECT * FROM lots WHERE medicine_id = $1 ORDER BY id DESC LIMIT 1', [medicineId]);
      
      if (existingLots.rows.length > 0) {
        // Actualizar el lote existente
        const lotId = existingLots.rows[0].id;
        await pool.query(
          'UPDATE lots SET stock = $1, price = $2, lot_code = $3, expires_on = $4 WHERE id = $5',
          [
            stock !== undefined ? stock : existingLots.rows[0].stock,
            price !== undefined ? price : existingLots.rows[0].price,
            lot_number || existingLots.rows[0].lot_code,
            expiry_date || existingLots.rows[0].expires_on,
            lotId
          ]
        );
      } else {
        // Crear un nuevo lote
        await pool.query(
          'INSERT INTO lots(medicine_id, stock, price, lot_code, expires_on) VALUES ($1, $2, $3, $4, $5)',
          [
            medicineId,
            stock || 0,
            price || 0,
            lot_number || `LOT-${Date.now()}`,
            expiry_date || new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0]
          ]
        );
      }
    }
    
    // Emitir evento de tiempo real
    if (global.io) {
      global.io.emit('medicine-updated', medicine);
    }
    
    res.json(medicine); 
  },
  
  async remove(req,res){ 
    const id = Number(req.params.id);
    await Medicines.remove(id); 
    
    // Emitir evento de tiempo real
    if (global.io) {
      global.io.emit('medicine-deleted', { id });
    }
    
    res.status(204).end(); 
  },
};

import { pool } from '../config/database.js';
export const Movements = {
  async all(){ return (await pool.query('SELECT * FROM inventory_movements ORDER BY id DESC')).rows; },
  async create(d){ const { rows } = await pool.query('INSERT INTO inventory_movements(lot_id,quantity,type,reason,branch_id) VALUES ($1,$2,$3,$4,$5) RETURNING *',[d.lot_id,d.quantity,d.type,d.reason,d.branch_id]); return rows[0]; }
};

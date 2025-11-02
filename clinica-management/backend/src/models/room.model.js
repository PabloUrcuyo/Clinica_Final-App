import { pool } from '../config/database.js';
export const Rooms = {
  async all(){ return (await pool.query('SELECT * FROM rooms ORDER BY id ASC')).rows; },
  async create(d){ const { rows } = await pool.query('INSERT INTO rooms(code,status,branch_id) VALUES ($1,$2,$3) RETURNING *',[d.code,d.status||'libre',d.branch_id]); return rows[0]; },
  async update(id,d){ const { rows } = await pool.query('UPDATE rooms SET code=$2,status=$3,branch_id=$4 WHERE id=$1 RETURNING *',[id,d.code,d.status,d.branch_id]); return rows[0]; },
  async setStatus(id,status){ const { rows } = await pool.query('UPDATE rooms SET status=$2 WHERE id=$1 RETURNING *',[id,status]); return rows[0]; },
  async remove(id){ await pool.query('DELETE FROM rooms WHERE id=$1',[id]); }
};

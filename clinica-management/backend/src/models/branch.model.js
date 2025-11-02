import { pool } from '../config/database.js';
export const Branches = {
  async all(){ return (await pool.query('SELECT * FROM branches ORDER BY id ASC')).rows; },
  async create(d){ const { rows } = await pool.query('INSERT INTO branches(name,address) VALUES ($1,$2) RETURNING *',[d.name,d.address]); return rows[0]; },
  async update(id,d){ const { rows } = await pool.query('UPDATE branches SET name=$2,address=$3 WHERE id=$1 RETURNING *',[id,d.name,d.address]); return rows[0]; },
  async remove(id){ await pool.query('DELETE FROM branches WHERE id=$1',[id]); }
};

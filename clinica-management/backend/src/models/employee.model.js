import { pool } from '../config/database.js';
export const Employees = {
  async all(){ return (await pool.query('SELECT * FROM employees ORDER BY id DESC')).rows; },
  async create(d){ const { rows } = await pool.query('INSERT INTO employees(first_name,last_name,role_title,specialty,branch_id) VALUES ($1,$2,$3,$4,$5) RETURNING *',[d.first_name,d.last_name,d.role_title,d.specialty,d.branch_id]); return rows[0]; },
  async update(id,d){ const { rows } = await pool.query('UPDATE employees SET first_name=$2,last_name=$3,role_title=$4,specialty=$5,branch_id=$6 WHERE id=$1 RETURNING *',[id,d.first_name,d.last_name,d.role_title,d.specialty,d.branch_id]); return rows[0]; },
  async remove(id){ await pool.query('DELETE FROM employees WHERE id=$1',[id]); }
};

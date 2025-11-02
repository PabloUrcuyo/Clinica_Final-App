import { pool } from '../config/database.js';
export const Histories = {
  async all(){ 
    const query = `
      SELECT h.*, 
             p.first_name || ' ' || p.last_name as patient_name,
             e.first_name || ' ' || e.last_name as doctor_name
      FROM histories h 
      LEFT JOIN patients p ON h.patient_id = p.id 
      LEFT JOIN employees e ON h.doctor_id = e.id 
      ORDER BY h.created_at DESC
    `;
    return (await pool.query(query)).rows; 
  },
  async create(d){ 
    const { rows } = await pool.query(
      'INSERT INTO histories(patient_id, doctor_id, notes) VALUES ($1, $2, $3) RETURNING *',
      [d.patient_id, d.doctor_id || 1, d.notes || '']
    ); 
    return rows[0]; 
  },
  async update(id, d){
    const { rows } = await pool.query(
      'UPDATE histories SET patient_id = $1, doctor_id = $2, notes = $3 WHERE id = $4 RETURNING *',
      [d.patient_id, d.doctor_id || 1, d.notes || '', id]
    );
    return rows[0];
  }
};

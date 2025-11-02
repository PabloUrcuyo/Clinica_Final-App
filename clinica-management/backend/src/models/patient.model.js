import { pool } from '../config/database.js';
export const Patients = {
  async all(){ return (await pool.query('SELECT * FROM patients ORDER BY id DESC')).rows; },
  async create(data){
    const { rows } = await pool.query(
      'INSERT INTO patients(dpi,first_name,last_name,birth_date,phone,address) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [data.dpi, data.first_name, data.last_name, data.birth_date, data.phone, data.address]
    ); return rows[0];
  },
  async update(id,data){
    const { rows } = await pool.query(
      'UPDATE patients SET dpi=$2, first_name=$3, last_name=$4, birth_date=$5, phone=$6, address=$7 WHERE id=$1 RETURNING *',
      [id,data.dpi,data.first_name,data.last_name,data.birth_date,data.phone,data.address]
    ); return rows[0];
  },
  async remove(id){ await pool.query('DELETE FROM patients WHERE id=$1',[id]); }
};

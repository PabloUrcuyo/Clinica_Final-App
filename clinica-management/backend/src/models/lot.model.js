import { pool } from '../config/database.js';
export const Lots = {
  async all(){ 
    const query = `
      SELECT l.*, m.name as medicine_name, m.brand as medicine_brand
      FROM lots l
      LEFT JOIN medicines m ON l.medicine_id = m.id
      ORDER BY l.expires_on ASC
    `;
    return (await pool.query(query)).rows; 
  },
  
  async getByMedicine(medicineId) {
    const query = `
      SELECT l.*, m.name as medicine_name, m.brand as medicine_brand
      FROM lots l
      LEFT JOIN medicines m ON l.medicine_id = m.id
      WHERE l.medicine_id = $1
      ORDER BY l.expires_on ASC
    `;
    return (await pool.query(query, [medicineId])).rows;
  },
  
  async create(d){ 
    const { rows } = await pool.query('INSERT INTO lots(medicine_id,lot_code,expires_on,stock,price) VALUES ($1,$2,$3,$4,$5) RETURNING *',[d.medicine_id,d.lot_code,d.expires_on,d.stock||0,d.price||0]); 
    return rows[0]; 
  },
  
  async update(id,d){ 
    const { rows } = await pool.query('UPDATE lots SET medicine_id=$2,lot_code=$3,expires_on=$4,stock=$5,price=$6 WHERE id=$1 RETURNING *',[id,d.medicine_id,d.lot_code,d.expires_on,d.stock,d.price]); 
    return rows[0]; 
  },
  
  async remove(id){ 
    await pool.query('DELETE FROM lots WHERE id=$1',[id]); 
  }
};

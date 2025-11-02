import { pool } from '../config/database.js';
export const Medicines = {
  async all(){ 
    const query = `
      SELECT m.*, 
             COALESCE(SUM(l.stock), 0) as total_stock,
             COALESCE(AVG(l.price), 0) as average_price,
             COUNT(l.id) as lot_count,
             -- Datos del lote más reciente para edición
             latest_lot.stock as latest_stock,
             latest_lot.price as latest_price,
             latest_lot.lot_code as latest_lot_number,
             latest_lot.expires_on as latest_expiry_date
      FROM medicines m 
      LEFT JOIN lots l ON m.id = l.medicine_id 
      LEFT JOIN (
        SELECT DISTINCT ON (medicine_id) 
               medicine_id, stock, price, lot_code, expires_on
        FROM lots 
        ORDER BY medicine_id, id DESC
      ) latest_lot ON m.id = latest_lot.medicine_id
      GROUP BY m.id, m.name, m.brand, m.description, 
               latest_lot.stock, latest_lot.price, 
               latest_lot.lot_code, latest_lot.expires_on
      ORDER BY m.id DESC
    `;
    return (await pool.query(query)).rows; 
  },
  async create(d){ 
    const { rows } = await pool.query(
      'INSERT INTO medicines(name,brand,description) VALUES ($1,$2,$3) RETURNING *',
      [d.name, d.brand, d.description]
    ); 
    return rows[0]; 
  },
  async update(id,d){ 
    const { rows } = await pool.query(
      'UPDATE medicines SET name=$2,brand=$3,description=$4 WHERE id=$1 RETURNING *',
      [id, d.name, d.brand, d.description]
    ); 
    return rows[0]; 
  },
  async remove(id){ 
    await pool.query('DELETE FROM lots WHERE medicine_id=$1', [id]);
    await pool.query('DELETE FROM medicines WHERE id=$1', [id]); 
  }
};

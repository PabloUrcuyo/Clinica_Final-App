import { pool } from '../config/database.js';
export const Users = {
  async create({ email, password_hash, full_name }) {
    const { rows } = await pool.query(
      'INSERT INTO users(email,password_hash,full_name) VALUES ($1,$2,$3) RETURNING *',
      [email, password_hash, full_name]
    );
    return rows[0];
  }
};

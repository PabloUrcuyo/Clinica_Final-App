import { pool } from '../config/database.js';
import bcrypt from 'bcryptjs';
import { signToken } from '../config/jwt.js';

export async function login(email, password) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
  if (rows.length === 0) throw new Error('Credenciales inválidas');
  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) throw new Error('Credenciales inválidas');
  const roles = await pool.query(`
    SELECT r.name FROM roles r JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=$1
  `, [user.id]);
  return {
    token: signToken({ id: user.id, email: user.email, roles: roles.rows.map(r=>r.name) }),
  };
}

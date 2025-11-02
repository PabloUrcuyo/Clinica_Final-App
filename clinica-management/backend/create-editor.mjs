// Script para crear usuario editor con contraseña correcta
import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool } = pg;

const pool = new Pool({
  host: '127.0.0.1',
  port: 5433,
  user: 'postgres',
  password: '5488',
  database: 'clinica'
});

async function createEditorUser() {
  try {
    // Eliminar usuario editor si existe
    await pool.query('DELETE FROM users WHERE email = $1', ['editor@clinica.local']);
    
    // Generar hash de la contraseña
    const passwordHash = bcrypt.hashSync('password', 10);
    console.log('Hash generado:', passwordHash);
    console.log('Longitud del hash:', passwordHash.length);
    
    // Insertar nuevo usuario editor
    const result = await pool.query(
      'INSERT INTO users (email, password_hash, full_name, role_id) VALUES ($1, $2, $3, $4) RETURNING id, email',
      ['editor@clinica.local', passwordHash, 'Editor de Prueba', 2]
    );
    
    console.log('Usuario creado:', result.rows[0]);
    
    // Verificar el usuario
    const verification = await pool.query(
      'SELECT email, full_name, role_id, length(password_hash) as hash_length FROM users WHERE email = $1',
      ['editor@clinica.local']
    );
    
    console.log('Verificación:', verification.rows[0]);
    
    // Probar la contraseña
    const user = await pool.query('SELECT password_hash FROM users WHERE email = $1', ['editor@clinica.local']);
    const isValid = bcrypt.compareSync('password', user.rows[0].password_hash);
    console.log('Contraseña válida:', isValid);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    pool.end();
  }
}

createEditorUser();
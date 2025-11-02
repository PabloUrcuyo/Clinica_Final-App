// backend/src/controllers/auth.controller.js
import { query } from '../config/database.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// POST /api/auth/login
export async function login(req, res) {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    // users está en el esquema "public"; buscar por email con rol
    const ures = await query(
      `SELECT u.id, u.email, u.password_hash, u.full_name, 
              r.name as role_name, r.display_name, r.permissions
         FROM users u
         LEFT JOIN app_roles r ON u.role_id = r.id
        WHERE u.email = $1
        LIMIT 1`,
      [username]
    );
    const user = ures.rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const ok = await bcrypt.compare(password, user.password_hash || '');
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generar un session token único
    const sessionToken = crypto.randomBytes(32).toString('hex');
    
    // Obtener información del navegador/IP para sesión única por navegador
    const userAgent = req.headers['user-agent'] || '';
    const ipAddress = req.ip || req.connection.remoteAddress || '';
    const browserFingerprint = crypto.createHash('md5')
      .update(userAgent + ipAddress)
      .digest('hex');

    // Invalidar sesiones de OTROS navegadores (mantener del mismo navegador)
    await query('DELETE FROM user_sessions WHERE user_id = $1 AND browser_fingerprint != $2', [user.id, browserFingerprint]);

    // Crear nueva sesión en la BD con información del navegador
    await query(
      `INSERT INTO user_sessions (user_id, session_token, browser_fingerprint, user_agent, ip_address) 
       VALUES ($1, $2, $3, $4, $5)`,
      [user.id, sessionToken, browserFingerprint, userAgent, ipAddress]
    );

    // Usar permisos del rol del usuario
    const userPermissions = user.permissions || ['read'];
    const permissions = userPermissions.map(perm => {
      switch(perm) {
        case 'create': return ['pacientes:create', 'inventario:create', 'empleados:create', 'habitaciones:create', 'historias:create'];
        case 'read': return ['view:all', 'pacientes:read', 'inventario:read', 'empleados:read', 'habitaciones:read', 'historias:read'];
        case 'update': return ['pacientes:update', 'inventario:update', 'empleados:update', 'habitaciones:update', 'historias:update'];
        case 'delete': return ['pacientes:delete', 'inventario:delete', 'empleados:delete', 'habitaciones:delete', 'historias:delete'];
        case 'manage_users': return ['users:crud'];
        default: return [];
      }
    }).flat();

    const token = jwt.sign(
      { 
        sub: user.id, 
        email: user.email, 
        role: user.role_name || 'editor',
        perms: permissions,
        sessionToken: sessionToken  // Incluir session token en JWT
      },
      process.env.JWT_SECRET || 'changeme',
      { expiresIn: process.env.JWT_EXPIRES || '1d' }
    );

    return res.json({
      token: `Bearer ${token}`,
      user: { 
        id: user.id, 
        username: user.email,
        email: user.email, 
        full_name: user.full_name,
        role: user.role_name || 'editor'
      },
      permissions: userPermissions, // Permisos simples como ['create', 'read', 'update']
      role: user.role_name || 'editor'
    });
  } catch (e) {
    console.error('login error:', e);
    return res.status(500).json({ error: 'Server error' });
  }
}

// POST /api/auth/logout
export async function logout(req, res) {
  try {
    const userId = req.user?.sub;
    if (userId) {
      // Eliminar sesión de la base de datos
      await query('DELETE FROM user_sessions WHERE user_id = $1', [userId]);
    }
    return res.json({ message: 'Logout successful' });
  } catch (e) {
    console.error('logout error:', e);
    return res.status(500).json({ error: 'Server error' });
  }
}

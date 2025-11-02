import { pool } from '../config/database.js';

export const requirePermission = (permCode) => async (req, res, next) => {
  try {
    const { id } = req.user || {};
    if (!id) return res.status(403).json({ error: 'No autorizado' });
    const { rows } = await pool.query(`
      SELECT 1 FROM role_permissions rp
      JOIN user_roles ur ON ur.role_id = rp.role_id
      JOIN permissions p ON p.id = rp.permission_id
      WHERE ur.user_id = $1 AND (p.code = $2 OR p.code = 'view:all') LIMIT 1
    `, [id, permCode]);
    if (rows.length === 0) return res.status(403).json({ error: 'Permiso insuficiente' });
    next();
  } catch (e) {
    res.status(500).json({ error: 'Error de permisos' });
  }
};

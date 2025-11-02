import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';
import { JWT_SECRET } from '../config/jwt.js';

export default async function auth(req, res, next) {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader) return res.status(401).json({ error: 'Token requerido' });

  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    
    // Validar que la sesión aún existe en la base de datos
    if (payload.sessionToken) {
      const sessionResult = await query(
        'SELECT id FROM user_sessions WHERE user_id = $1 AND session_token = $2',
        [payload.sub, payload.sessionToken]
      );
      
      if (sessionResult.rows.length === 0) {
        return res.status(401).json({ error: 'Sesión invalidada' });
      }
    }
    
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.js';
import { query } from '../config/database.js';

export const requireAuth = async (req, res, next) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Verificar si la sesión sigue activa en la base de datos
    if (decoded.sessionToken) {
      const sessionResult = await query(
        'SELECT id FROM user_sessions WHERE user_id = $1 AND session_token = $2',
        [decoded.sub, decoded.sessionToken]
      );
      
      if (sessionResult.rows.length === 0) {
        return res.status(401).json({ error: 'Sesión expirada o inválida' });
      }

      // Actualizar last_activity
      await query(
        'UPDATE user_sessions SET last_activity = NOW() WHERE user_id = $1 AND session_token = $2',
        [decoded.sub, decoded.sessionToken]
      );
    }

    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Token inválido' });
  }
};

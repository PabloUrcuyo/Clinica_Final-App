// backend/src/config/jwt.js
export const JWT_SECRET  = (process.env.JWT_SECRET  || 'changeme').trim();
export const JWT_EXPIRES = (process.env.JWT_EXPIRES || '8h').trim();

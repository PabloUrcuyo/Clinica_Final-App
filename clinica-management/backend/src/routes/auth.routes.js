// backend/src/routes/auth.routes.js
import { Router } from 'express';
import auth from '../middlewares/auth.middleware.js';
import { login, logout } from '../controllers/auth.controller.js';

const r = Router();

// pública
r.post('/login', login);

// protegidas
r.post('/logout', auth, logout);

// devuelve info del usuario y permisos del token
r.get('/me/menu', auth, (req, res) => {
  const { sub, username, perms = [] } = req.user || {};
  res.json({ user: { id: sub, username }, permissions: perms });
});

export default r;

// backend/src/app.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';
import apiRoutes from './routes/api.routes.js';
import { query } from './config/database.js';
import auth from './middlewares/auth.middleware.js';

const app = express();

// CORS (solo dev): acepta http://localhost:<cualquiera>
app.use(cors({
  origin: [/^http:\/\/localhost:\d+$/],
  credentials: true
}));

// Body parser
app.use(express.json());

// ---- Fuerza charset UTF-8 para JSON (arreglo PowerShell/acentos) ----
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});
// ---------------------------------------------------------------------

// Health checks PÚBLICOS
app.get('/', (_req, res) => res.json({ ok: true, name: 'clinica-management api' }));
app.get('/health', (_req, res) => res.json({ ok: true, status: 'Sistema funcionando correctamente', timestamp: new Date().toISOString() }));
app.get('/health/db', async (_req, res) => {
  try {
    const r = await query('select current_user, current_database(), current_schema()');
    res.json({ ok: true, db: r.rows[0] });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Rutas
app.use('/api/auth', authRoutes);     // públicas (login)
app.use('/api', auth, apiRoutes);     // protegidas con JWT

export default app;

// backend/src/routes/api.routes.js
import { Router } from 'express';
import { query } from '../config/database.js';
import { PatientsController } from '../controllers/patients.controller.js';
import { MedicinesController } from '../controllers/medicines.controller.js';
import { EmployeesController } from '../controllers/employees.controller.js';
import { RoomsController } from '../controllers/rooms.controller.js';
import { HistoriesController } from '../controllers/histories.controller.js';
import { LotsController } from '../controllers/lots.controller.js';

const r = Router();

/**
 * (Opcional) Middleware local para validar permisos
 *   úsalo como: r.get('/ruta', requirePerm('inventory.read'), handler)
 */
function requirePerm(perm) {
  return (req, res, next) => {
    const perms = (req.user && req.user.perms) || [];
    if (!perms.includes(perm)) {
      return res.status(403).json({ error: 'Permiso denegado', required: perm });
    }
    next();
  };
}

/**
 * GET /api/menu
 * Devuelve un menú dinámico según los permisos del token.
 */
r.get('/menu', (req, res) => {
  const perms = (req.user && req.user.perms) || [];

  const canPatients   = perms.includes('pacientes:crud') || perms.includes('view:all');
  const canInventory  = perms.includes('inventario:crud') || perms.includes('view:all');
  const canRooms      = perms.includes('habitaciones:crud') || perms.includes('view:all');
  const canHistory    = perms.includes('historias:crud') || perms.includes('view:all');
  const isAdmin       = perms.includes('empleados:crud') || perms.includes('view:all');

  const menu = [
    { label: 'Dashboard', path: '/dashboard' },
    canPatients  ? { label: 'Pacientes',   path: '/pacientes' }  : null,
    canInventory ? { label: 'Medicamentos',path: '/medicamentos' } : null,
    canRooms     ? { label: 'Habitaciones',path: '/habitaciones' } : null,
    canHistory   ? { label: 'Historial',   path: '/historial' } : null,
    isAdmin      ? { label: 'Empleados',   path: '/empleados' } : null,
  ].filter(Boolean);

  res.json({ menu, perms });
});

// CRUD Routes for Patients
r.get('/patients', PatientsController.list);
r.post('/patients', PatientsController.create);
r.put('/patients/:id', PatientsController.update);
r.delete('/patients/:id', PatientsController.remove);

// CRUD Routes for Medicines
r.get('/medicines', MedicinesController.list);
r.post('/medicines', MedicinesController.create);
r.put('/medicines/:id', MedicinesController.update);
r.delete('/medicines/:id', MedicinesController.remove);

// CRUD Routes for Employees
r.get('/employees', EmployeesController.list);
r.post('/employees', EmployeesController.create);
r.put('/employees/:id', EmployeesController.update);
r.delete('/employees/:id', EmployeesController.remove);

// CRUD Routes for Rooms
r.get('/rooms', RoomsController.list);
r.post('/rooms', RoomsController.create);
r.put('/rooms/:id', RoomsController.update);
r.put('/rooms/:id/status', RoomsController.setStatus);
r.delete('/rooms/:id', RoomsController.remove);

// CRUD Routes for Histories
r.get('/histories', HistoriesController.list);
r.post('/histories', HistoriesController.create);
r.put('/histories/:id', HistoriesController.update);

// CRUD Routes for Lots
r.get('/lots', LotsController.list);
r.get('/medicines/:medicineId/lots', LotsController.getByMedicine);
r.post('/lots', LotsController.create);
r.put('/lots/:id', LotsController.update);
r.delete('/lots/:id', LotsController.remove);

export default r;

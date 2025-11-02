import { pool } from '../config/database.js';

const MENU_DEFS = [
  { code: 'pacientes:crud', item: { key:'pacientes', label:'Pacientes', path:'/pacientes' } },
  { code: 'inventario:crud', item: { key:'inventario', label:'Inventario', path:'/inventario' } },
  { code: 'empleados:crud', item: { key:'empleados', label:'Empleados', path:'/empleados' } },
  { code: 'habitaciones:crud', item: { key:'habitaciones', label:'Habitaciones', path:'/habitaciones' } },
  { code: 'historias:crud', item: { key:'historias', label:'Historias Clínicas', path:'/historias' } },
];

export const MenuController = {
  async getMenu(req,res){
    const userId = req.user?.id;
    const { rows } = await pool.query(`
      SELECT DISTINCT p.code FROM permissions p
      JOIN role_permissions rp ON rp.permission_id=p.id
      JOIN user_roles ur ON ur.role_id=rp.role_id
      WHERE ur.user_id=$1
    `, [userId]);
    const codes = new Set(rows.map(r=>r.code).concat(['view:all']));
    const items = MENU_DEFS.filter(d => codes.has('view:all') || codes.has(d.code)).map(d => d.item);
    res.json({ items });
  }
};

// Genera menu basado en permisos del usuario; aquí ejemplo simple
export async function getMenuForUser(req, res) {
  const userId = req.user?.sub;
  // recuperar permisos desde BD y construir menú
  // ejemplo: si tiene permission 'patients:read' agrega item pacientes
  // devuelve array de items { key, label, path }
  res.json([
    { key: 'home', label: 'Inicio', path: '/' },
    { key: 'patients', label: 'Pacientes', path: '/patients' }
  ]);
}

# Modelo E/R (resumen)

Entidades principales:
- Usuario (User), Rol (Role), Permiso (Permission) con tablas puente `user_roles` y `role_permissions`.
- Paciente, Empleado (con especialidad), Sucursal (Branch).
- Habitación (Room) y asignaciones Paciente-Habitación.
- Medicina (Medicine), Lote (Lot), Movimiento de Inventario (InventoryMovement).
- Historia Clínica (History), Diagnóstico (Diagnosis), Examen (Exam).

Relaciones clave:
- `User` n..m `Role`; `Role` n..m `Permission`.
- `Medicine` 1..n `Lot`; `Lot` 1..n `InventoryMovement`.
- `Patient` 1..n `History`; `History` 1..n `Exam` y `Diagnosis`.
- `Room` 1..n `PatientRoom` (asignaciones).
- `Branch` 1..n `Room`, `Employee`, `InventoryMovement`.

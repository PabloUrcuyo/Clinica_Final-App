SET search_path TO clinic, public;

-- DDL mínimo para Fase 1
CREATE TABLE IF NOT EXISTS clinic.roles (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS clinic.permissions (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  description TEXT
);
CREATE TABLE IF NOT EXISTS clinic.users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT,
  username TEXT UNIQUE
);
CREATE TABLE IF NOT EXISTS clinic.user_roles (
  user_id INT REFERENCES clinic.users(id) ON DELETE CASCADE,
  role_id INT REFERENCES clinic.roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);
CREATE TABLE IF NOT EXISTS clinic.role_permissions (
  role_id INT REFERENCES clinic.roles(id) ON DELETE CASCADE,
  permission_id INT REFERENCES clinic.permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS clinic.branches (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT
);

CREATE TABLE IF NOT EXISTS clinic.patients (
  id SERIAL PRIMARY KEY,
  dpi TEXT UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  birth_date DATE,
  phone TEXT,
  address TEXT
);

CREATE TABLE IF NOT EXISTS clinic.employees (
  id SERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  role_title TEXT,
  specialty TEXT,
  branch_id INT REFERENCES clinic.branches(id)
);

CREATE TABLE IF NOT EXISTS clinic.rooms (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'libre', -- libre, ocupada, limpieza
  branch_id INT REFERENCES clinic.branches(id)
);

CREATE TABLE IF NOT EXISTS clinic.patient_rooms (
  id SERIAL PRIMARY KEY,
  patient_id INT REFERENCES clinic.patients(id),
  room_id INT REFERENCES clinic.rooms(id),
  checkin TIMESTAMP NOT NULL DEFAULT now(),
  checkout TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clinic.medicines (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT,
  description TEXT
);

CREATE TABLE IF NOT EXISTS clinic.lots (
  id SERIAL PRIMARY KEY,
  medicine_id INT REFERENCES clinic.medicines(id),
  lot_code TEXT NOT NULL,
  expires_on DATE NOT NULL,
  stock INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS clinic.inventory_movements (
  id SERIAL PRIMARY KEY,
  lot_id INT REFERENCES clinic.lots(id),
  quantity INT NOT NULL,
  type TEXT NOT NULL, -- entrada | salida
  reason TEXT,
  branch_id INT REFERENCES clinic.branches(id),
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clinic.histories (
  id SERIAL PRIMARY KEY,
  patient_id INT REFERENCES clinic.patients(id),
  doctor_id INT REFERENCES clinic.employees(id),
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clinic.diagnoses (
  id SERIAL PRIMARY KEY,
  history_id INT REFERENCES clinic.histories(id),
  label TEXT NOT NULL,
  details TEXT
);

CREATE TABLE IF NOT EXISTS clinic.exams (
  id SERIAL PRIMARY KEY,
  history_id INT REFERENCES clinic.histories(id),
  exam_type TEXT NOT NULL,
  result TEXT,
  taken_at DATE
);

-- Seeds
INSERT INTO clinic.roles (name) VALUES ('administrador') ON CONFLICT DO NOTHING;
INSERT INTO clinic.roles (name) VALUES ('medico') ON CONFLICT DO NOTHING;
INSERT INTO clinic.roles (name) VALUES ('enfermera') ON CONFLICT DO NOTHING;
INSERT INTO clinic.roles (name) VALUES ('recepcionista') ON CONFLICT DO NOTHING;

INSERT INTO clinic.permissions (code, description) VALUES
  ('view:all', 'Acceso total'),
  ('pacientes:crud', 'CRUD de pacientes'),
  ('inventario:crud', 'CRUD de inventario'),
  ('empleados:crud', 'CRUD de empleados'),
  ('habitaciones:crud', 'CRUD de habitaciones'),
  ('historias:crud', 'CRUD de historias')
ON CONFLICT DO NOTHING;

-- admin user: password hash para 'admin123'  
INSERT INTO clinic.users (email, password_hash, full_name, username)
VALUES ('admin@clinica.local', '$2b$10$K1YXbG8PYqzYhQF0pXzuoOo3kZF8.mRLGFK.GFK8dYF8.mRLGFK', 'Administrador', 'admin')
ON CONFLICT (email) DO UPDATE SET 
  username = EXCLUDED.username,
  full_name = EXCLUDED.full_name;

-- Asigna admin a rol administrador
INSERT INTO clinic.user_roles (user_id, role_id)
SELECT u.id, r.id FROM clinic.users u, clinic.roles r
WHERE u.email='admin@clinica.local' AND r.name='administrador'
ON CONFLICT DO NOTHING;

-- Otorga permisos completos al rol administrador
INSERT INTO clinic.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM clinic.roles r, clinic.permissions p
WHERE r.name='administrador'
ON CONFLICT DO NOTHING;

INSERT INTO clinic.branches (name, address) VALUES ('Central', 'Antigua Guatemala') ON CONFLICT DO NOTHING;
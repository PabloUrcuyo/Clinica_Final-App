SET search_path TO public;

-- DDL mínimo para Fase 1
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS permissions (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  description TEXT
);
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT
);
CREATE TABLE IF NOT EXISTS user_roles (
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  role_id INT REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INT REFERENCES roles(id) ON DELETE CASCADE,
  permission_id INT REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS branches (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT
);

CREATE TABLE IF NOT EXISTS patients (
  id SERIAL PRIMARY KEY,
  dpi TEXT UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  birth_date DATE,
  phone TEXT,
  address TEXT
);

CREATE TABLE IF NOT EXISTS employees (
  id SERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  role_title TEXT,
  specialty TEXT,
  branch_id INT REFERENCES branches(id)
);

CREATE TABLE IF NOT EXISTS rooms (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'libre', -- libre, ocupada, limpieza
  branch_id INT REFERENCES branches(id)
);

CREATE TABLE IF NOT EXISTS patient_rooms (
  id SERIAL PRIMARY KEY,
  patient_id INT REFERENCES patients(id),
  room_id INT REFERENCES rooms(id),
  checkin TIMESTAMP NOT NULL DEFAULT now(),
  checkout TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medicines (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT,
  description TEXT
);

CREATE TABLE IF NOT EXISTS lots (
  id SERIAL PRIMARY KEY,
  medicine_id INT REFERENCES medicines(id),
  lot_code TEXT NOT NULL,
  expires_on DATE NOT NULL,
  stock INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS inventory_movements (
  id SERIAL PRIMARY KEY,
  lot_id INT REFERENCES lots(id),
  quantity INT NOT NULL,
  type TEXT NOT NULL, -- entrada | salida
  reason TEXT,
  branch_id INT REFERENCES branches(id),
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS histories (
  id SERIAL PRIMARY KEY,
  patient_id INT REFERENCES patients(id),
  doctor_id INT REFERENCES employees(id),
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS diagnoses (
  id SERIAL PRIMARY KEY,
  history_id INT REFERENCES histories(id),
  label TEXT NOT NULL,
  details TEXT
);

CREATE TABLE IF NOT EXISTS exams (
  id SERIAL PRIMARY KEY,
  history_id INT REFERENCES histories(id),
  exam_type TEXT NOT NULL,
  result TEXT,
  taken_at DATE
);

-- Agregar columna faltante username a la tabla users
ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

-- Seeds
INSERT INTO roles (name) VALUES ('administrador') ON CONFLICT DO NOTHING;
INSERT INTO roles (name) VALUES ('medico') ON CONFLICT DO NOTHING;
INSERT INTO roles (name) VALUES ('enfermera') ON CONFLICT DO NOTHING;
INSERT INTO roles (name) VALUES ('recepcionista') ON CONFLICT DO NOTHING;

INSERT INTO permissions (code, description) VALUES
  ('view:all', 'Acceso total'),
  ('pacientes:crud', 'CRUD de pacientes'),
  ('inventario:crud', 'CRUD de inventario'),
  ('empleados:crud', 'CRUD de empleados'),
  ('habitaciones:crud', 'CRUD de habitaciones'),
  ('historias:crud', 'CRUD de historias')
ON CONFLICT DO NOTHING;

-- admin user: password hash para 'admin123'
INSERT INTO users (email, password_hash, full_name, username)
VALUES ('admin@clinica.local', '$2b$10$K1YXbG8PYqzYhQF0pXzuoOo3kZF8.mRLGFK.GFK8dYF8.mRLGFK', 'Administrador', 'admin')
ON CONFLICT (email) DO UPDATE SET 
  username = EXCLUDED.username,
  full_name = EXCLUDED.full_name;

-- Asigna admin a rol administrador
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r
WHERE u.email='admin@clinica.local' AND r.name='administrador'
ON CONFLICT DO NOTHING;

-- Otorga permisos completos al rol administrador
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name='administrador'
ON CONFLICT DO NOTHING;

INSERT INTO branches (name, address) VALUES ('Central', 'Antigua Guatemala') ON CONFLICT DO NOTHING;
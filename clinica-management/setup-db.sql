-- Configuración completa de la base de datos
CREATE USER clinic WITH PASSWORD 'clinicpw';
CREATE DATABASE clinica OWNER clinic;
GRANT ALL PRIVILEGES ON DATABASE clinica TO clinic;

\c clinica

-- Crear schema
CREATE SCHEMA IF NOT EXISTS clinic;
SET search_path TO clinic, public;

-- DDL completo para Fase 1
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
  address TEXT,
  email TEXT,
  emergency_contact TEXT,
  blood_type TEXT,
  allergies TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS employees (
  id SERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  role TEXT NOT NULL,
  branch_id INT REFERENCES branches(id),
  hire_date DATE,
  salary DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rooms (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'disponible',
  branch_id INT REFERENCES branches(id),
  room_type TEXT DEFAULT 'general',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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
  description TEXT,
  price DECIMAL(10,2),
  stock INT DEFAULT 0,
  minimum_stock INT DEFAULT 5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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
  type TEXT NOT NULL,
  reason TEXT,
  branch_id INT REFERENCES branches(id),
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS histories (
  id SERIAL PRIMARY KEY,
  patient_id INT REFERENCES patients(id),
  doctor_id INT REFERENCES employees(id),
  diagnosis TEXT,
  treatment TEXT,
  symptoms TEXT,
  medications TEXT,
  notes TEXT,
  visit_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

-- Dar permisos al usuario clinic en el schema
ALTER SCHEMA clinic OWNER TO clinic;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA clinic TO clinic;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA clinic TO clinic;

-- Datos iniciales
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

-- Usuario admin: admin@clinica.com / admin123
INSERT INTO users (email, password_hash, full_name)
VALUES ('admin@clinica.com', '$2b$10$7XYZ0F0r8N6vF0r8N6vFOw6p0r4J6oQvK8E3iZxgqVJ2ZC2vFhJe', 'Administrador Sistema')
ON CONFLICT DO NOTHING;

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r
WHERE u.email='admin@clinica.com' AND r.name='administrador'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name='administrador'
ON CONFLICT DO NOTHING;

INSERT INTO branches (name, address) VALUES ('Clínica Central', 'Zona 1, Guatemala') ON CONFLICT DO NOTHING;

-- Datos de ejemplo para pacientes
INSERT INTO patients (dpi, first_name, last_name, birth_date, phone, address, email, blood_type) VALUES
('1234567890101', 'Juan', 'Pérez', '1985-03-15', '5555-1234', 'Zona 10, Guatemala', 'juan.perez@email.com', 'O+'),
('2345678901012', 'María', 'González', '1990-07-22', '5555-5678', 'Zona 14, Guatemala', 'maria.gonzalez@email.com', 'A+'),
('3456789012123', 'Carlos', 'López', '1978-11-08', '5555-9012', 'Mixco, Guatemala', 'carlos.lopez@email.com', 'B+')
ON CONFLICT DO NOTHING;

-- Datos de ejemplo para empleados
INSERT INTO employees (first_name, last_name, email, phone, role, branch_id, hire_date, salary) VALUES
('Dr. Ana', 'Martínez', 'ana.martinez@clinica.com', '5555-1111', 'doctor', 1, '2020-01-15', 15000.00),
('Enfermera Rosa', 'Hernández', 'rosa.hernandez@clinica.com', '5555-2222', 'nurse', 1, '2021-03-10', 8000.00),
('Pedro', 'Morales', 'pedro.morales@clinica.com', '5555-3333', 'admin', 1, '2019-06-01', 12000.00)
ON CONFLICT DO NOTHING;

-- Datos de ejemplo para habitaciones
INSERT INTO rooms (code, status, branch_id, room_type) VALUES
('101', 'disponible', 1, 'general'),
('102', 'ocupada', 1, 'general'),
('103', 'limpieza', 1, 'general'),
('201', 'disponible', 1, 'privada'),
('202', 'disponible', 1, 'privada'),
('301', 'disponible', 1, 'UCI')
ON CONFLICT DO NOTHING;

-- Datos de ejemplo para medicamentos
INSERT INTO medicines (name, brand, description, price, stock, minimum_stock) VALUES
('Paracetamol', 'Tylenol', 'Analgésico y antipirético', 25.50, 100, 20),
('Ibuprofeno', 'Advil', 'Antiinflamatorio no esteroideo', 35.75, 75, 15),
('Amoxicilina', 'Amoxil', 'Antibiótico de amplio espectro', 85.00, 50, 10),
('Omeprazol', 'Prilosec', 'Inhibidor de la bomba de protones', 45.25, 60, 12),
('Metformina', 'Glucophage', 'Antidiabético oral', 55.80, 80, 18)
ON CONFLICT DO NOTHING;

-- Datos de ejemplo para historiales médicos
INSERT INTO histories (patient_id, doctor_id, diagnosis, treatment, symptoms, medications, visit_date, notes) VALUES
(1, 1, 'Gripe común', 'Reposo y medicación sintomática', 'Fiebre, dolor de cabeza, congestión nasal', 'Paracetamol 500mg cada 8 horas', '2024-10-20', 'Paciente en buen estado general'),
(2, 1, 'Hipertensión arterial', 'Control dietético y medicación', 'Dolor de cabeza matutino, mareos', 'Enalapril 10mg diario', '2024-10-18', 'Seguimiento mensual requerido'),
(3, 1, 'Gastritis aguda', 'Dieta blanda y medicación', 'Dolor epigástrico, náuseas', 'Omeprazol 20mg en ayunas', '2024-10-15', 'Evitar alimentos irritantes')
ON CONFLICT DO NOTHING;
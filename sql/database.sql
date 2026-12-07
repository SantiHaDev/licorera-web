-- Proyecto: Frescos del Día
-- Motor: PostgreSQL
-- Base de datos: tienda_perecederos

-- 1. Crear tabla de productos

CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    lote VARCHAR(30) NOT NULL,
    precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    stock INTEGER NOT NULL CHECK (stock >= 0),
    fecha_ingreso DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_vencimiento DATE NOT NULL,
    imagen_url VARCHAR(255) DEFAULT
        'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400'
);

-- 2. Crear tabla de administradores

CREATE TABLE usuarios_admin (
    id SERIAL PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

-- 3. Insertar productos de prueba

INSERT INTO productos (
    nombre,
    categoria,
    lote,
    precio,
    stock,
    fecha_vencimiento
) VALUES
(
    'Leche Entera Pasteurizada',
    'Lácteos',
    'LT-2026-01',
    4200,
    35,
    CURRENT_DATE + 12
),
(
    'Queso Campesino Fresco',
    'Lácteos',
    'LT-2026-02',
    11500,
    8,
    CURRENT_DATE + 2
),
(
    'Pechuga de Pollo Orgánica',
    'Carnes',
    'CR-2026-88',
    18900,
    15,
    CURRENT_DATE + 5
),
(
    'Fresas Seleccionadas',
    'Frutas y Verduras',
    'FV-2026-10',
    6800,
    20,
    CURRENT_DATE + 3
),
(
    'Yogurt Griego Natural',
    'Lácteos',
    'LT-2025-99',
    8500,
    5,
    CURRENT_DATE - 2
);

-- 4. Registrar administrador
-- Generar previamente el hash mediante PHP.
-- Reemplazar HASH_GENERADO y ejecutar la siguiente
-- sentencia sin los comentarios:

-- INSERT INTO usuarios_admin (usuario, password_hash)
-- VALUES ('admin', 'HASH_GENERADO');
-- Proyecto: Licorera
-- Motor: PostgreSQL
-- Base de datos: licorera

-- 1. Crear tabla de productos

CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(500) NOT NULL DEFAULT '',
    categoria VARCHAR(50) NOT NULL,
    lote VARCHAR(30) NOT NULL,
    precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    stock INTEGER NOT NULL CHECK (stock >= 0),
    fecha_ingreso DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_vencimiento DATE, -- Opcional: solo cuando el producto lo requiera
    imagen_url VARCHAR(255) DEFAULT
        'recursos/img/botella-placeholder.svg'
);

-- 2. Crear tabla de administradores

CREATE TABLE usuarios_admin (
    id SERIAL PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

-- 3. Crear tablas de pedidos (carrito de compras)

CREATE TABLE pedidos (
    id SERIAL PRIMARY KEY,
    comprador VARCHAR(80) NOT NULL,
    metodo_pago VARCHAR(30) NOT NULL,
    total NUMERIC(12,2) NOT NULL CHECK (total >= 0),
    fecha TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE detalle_pedido (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id INTEGER REFERENCES productos(id) ON DELETE SET NULL,
    producto_nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    lote VARCHAR(30) NOT NULL,
    precio_unitario NUMERIC(10,2) NOT NULL CHECK (precio_unitario >= 0),
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0)
);

-- El inventario inicia vacío para que se registren las referencias reales
-- desde el panel administrativo de la licorera.

-- 4. Registrar administrador
-- Generar previamente el hash mediante PHP.
-- Reemplazar HASH_GENERADO y ejecutar la siguiente sentencia sin comentarios:

-- INSERT INTO usuarios_admin (usuario, password_hash)
-- VALUES ('admin', 'HASH_GENERADO');

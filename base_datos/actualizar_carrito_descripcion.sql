-- Ejecutar una sola vez si la base de datos ya existía.
-- 1. Agrega la descripción de cada producto.
ALTER TABLE productos ADD COLUMN IF NOT EXISTS descripcion VARCHAR(500) NOT NULL DEFAULT '';

-- 2. Reemplaza la tabla de compras de un solo producto por pedidos con varios productos.
DROP TABLE IF EXISTS ventas;

CREATE TABLE IF NOT EXISTS pedidos (
    id SERIAL PRIMARY KEY,
    comprador VARCHAR(80) NOT NULL,
    metodo_pago VARCHAR(30) NOT NULL,
    total NUMERIC(12,2) NOT NULL CHECK (total >= 0),
    fecha TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS detalle_pedido (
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

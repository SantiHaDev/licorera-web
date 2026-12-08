
BEGIN;

-- Crear tabla de clientes.
CREATE TABLE IF NOT EXISTS usuarios_cliente (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    fecha_registro TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Relacionar los pedidos con los clientes.
ALTER TABLE pedidos
ADD COLUMN IF NOT EXISTS cliente_id INTEGER
REFERENCES usuarios_cliente(id) ON DELETE SET NULL;

-- Facilitar la búsqueda de pedidos por cliente.
CREATE INDEX IF NOT EXISTS idx_pedidos_cliente
ON pedidos(cliente_id);

COMMIT;

<?php
// DAO: registra el pedido y su detalle, y descuenta el stock de cada producto.
class PedidoDAO {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Lanza RuntimeException con código 404 (no existe) o 409 (sin existencias).
    
public function registrar($pedido, $clienteId) {
    $this->pdo->beginTransaction();

    try {
        $stmt = $this->pdo->prepare(
            'INSERT INTO pedidos
                (comprador, metodo_pago, total, cliente_id)
            VALUES
                (:comprador, :metodo_pago, 0, :cliente_id)
            RETURNING id, fecha'
        );

        $stmt->execute([
            'comprador' => $pedido->comprador,
            'metodo_pago' => $pedido->metodo_pago,
            'cliente_id' => $clienteId
        ]);

        $registro = $stmt->fetch();
;

            $lineas = [];
            $total = 0;

            foreach ($pedido->items as $productoId => $cantidad) {
                // Descuenta solo si hay existencias suficientes (evita vender de más).
                $stmt = $this->pdo->prepare('UPDATE productos SET stock = stock - :cantidad
                                            WHERE id = :id AND stock >= :cantidad
                                            RETURNING nombre, categoria, lote, precio');
                $stmt->execute(['cantidad' => $cantidad, 'id' => $productoId]);
                $producto = $stmt->fetch();

                if (!$producto) {
                    $this->pdo->rollBack();
                    $existe = $this->pdo->prepare('SELECT nombre, stock FROM productos WHERE id = :id');
                    $existe->execute(['id' => $productoId]);
                    $actual = $existe->fetch();
                    if (!$actual) {
                        throw new RuntimeException('Un producto del carrito ya no está disponible', 404);
                    }
                    throw new RuntimeException("No hay existencias suficientes de {$actual['nombre']}. Disponibles: {$actual['stock']}", 409);
                }

                $subtotal = round((float)$producto['precio'] * $cantidad, 2);
                $total += $subtotal;
                $stmt = $this->pdo->prepare('INSERT INTO detalle_pedido (pedido_id, producto_id, producto_nombre, categoria, lote, precio_unitario, cantidad, subtotal)
                                            VALUES (:pedido_id, :producto_id, :nombre, :categoria, :lote, :precio, :cantidad, :subtotal)');
                $stmt->execute([
                    'pedido_id' => $registro['id'], 'producto_id' => $productoId, 'nombre' => $producto['nombre'],
                    'categoria' => $producto['categoria'], 'lote' => $producto['lote'], 'precio' => $producto['precio'],
                    'cantidad' => $cantidad, 'subtotal' => $subtotal
                ]);
                $lineas[] = [
                    'producto' => $producto['nombre'], 'categoria' => $producto['categoria'], 'lote' => $producto['lote'],
                    'precio_unitario' => $producto['precio'], 'cantidad' => $cantidad, 'subtotal' => $subtotal
                ];
            }

            $stmt = $this->pdo->prepare('UPDATE pedidos SET total = :total WHERE id = :id');
            $stmt->execute(['total' => $total, 'id' => $registro['id']]);
            $this->pdo->commit();
        } catch (PDOException $e) {
            if ($this->pdo->inTransaction()) $this->pdo->rollBack();
            throw $e;
        }

        return [
            'numero' => 'REC-' . str_pad((string)$registro['id'], 6, '0', STR_PAD_LEFT),
            'fecha' => $registro['fecha'],
            'comprador' => $pedido->comprador,
            'metodo_pago' => $pedido->metodo_pago,
            'items' => $lineas,
            'total' => $total
        ];
    }


// Consulta el historial de pedidos.
public function listar() {
    $sql = 'SELECT p.id, p.comprador, p.metodo_pago,
                p.total, p.fecha,
                COALESCE(SUM(d.cantidad), 0) AS unidades
            FROM pedidos p
            LEFT JOIN detalle_pedido d ON d.pedido_id = p.id
            GROUP BY p.id, p.comprador, p.metodo_pago,
                    p.total, p.fecha
            ORDER BY p.fecha DESC, p.id DESC';

    return $this->pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC);
}

// Consulta los productos de un pedido específico.
public function obtenerDetalle($id) {
    $sql = 'SELECT producto_nombre, categoria, lote,
                precio_unitario, cantidad, subtotal
            FROM detalle_pedido
            WHERE pedido_id = :id
            ORDER BY id';

    $stmt = $this->pdo->prepare($sql);
    $stmt->execute(['id' => $id]);

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

}

<?php
// Punto de entrada de /api/pedidos.php: el pedido del carrito es público y solo usa POST.
header('Content-Type: application/json; charset=UTF-8');
require_once __DIR__ . '/sesion.php';
require_once __DIR__ . '/../app/cargar.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    responder(405, ['error' => 'Método no permitido']);
}

require_once __DIR__ . '/conexion.php';
$controlador = new PedidoControlador(new PedidoDAO($pdo));

try {
    $controlador->crear();
} catch (InvalidArgumentException $e) {
    responder(400, ['error' => $e->getMessage()]);
} catch (PDOException $e) {
    error_log($e->getMessage());
    responder(500, ['error' => 'No se pudo registrar el pedido']);
}

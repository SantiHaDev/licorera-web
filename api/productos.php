<?php
// Punto de entrada de /api/productos.php: solo decide qué método del controlador usar.
header('Content-Type: application/json; charset=UTF-8');
require_once __DIR__ . '/sesion.php';
require_once __DIR__ . '/../app/cargar.php';
$metodo = $_SERVER['REQUEST_METHOD'];

if (in_array($metodo, ['POST', 'PUT', 'DELETE'], true)) {
    exigirCsrf();
}
$modoAdmin = ($_GET['admin'] ?? '') === '1';
if ($metodo === 'GET' && $modoAdmin) {
    exigirAdmin();
}

require_once __DIR__ . '/conexion.php';
$controlador = new ProductoControlador(new ProductoDAO($pdo));

try {
    switch ($metodo) {
        case 'GET':
            if (isset($_GET['id'])) {
                $controlador->detalle($_GET['id']);
            }
            $controlador->listar();

        case 'POST':
            $controlador->crear();

        case 'PUT':
            $controlador->actualizar();

        case 'DELETE':
            $controlador->eliminar();

        default:
            header('Allow: GET, POST, PUT, DELETE');
            responder(405, ['error' => 'Método no permitido']);
    }
} catch (InvalidArgumentException $e) {
    responder(400, ['error' => $e->getMessage()]);
} catch (PDOException $e) {
    error_log($e->getMessage());
    responder(500, ['error' => 'Error al procesar los productos']);
}

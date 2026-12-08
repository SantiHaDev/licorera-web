
<?php
header('Content-Type: application/json; charset=UTF-8');

$metodo = $_SERVER['REQUEST_METHOD'];

// Las compras utilizan la sesión del cliente.
if ($metodo === 'POST') {
    session_name('LICORERA_CLIENTE');
}

require_once __DIR__ . '/sesion.php';
require_once __DIR__ . '/../app/cargar.php';

if (!in_array($metodo, ['GET', 'POST'], true)) {
    header('Allow: GET, POST');
    responder(405, ['error' => 'Método no permitido']);
}

$clienteId = null;
$nombreCliente = null;

if ($metodo === 'GET') {
    exigirAdmin();
} else {
    if (!isset($_SESSION['cliente_id'])) {
        responder(401, [
            'error' => 'Debes iniciar sesión para comprar'
        ]);
    }

    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

    if (!isset($_SESSION['cliente_csrf']) ||
        !hash_equals($_SESSION['cliente_csrf'], $token)) {

        responder(403, [
            'error' => 'Solicitud no autorizada'
        ]);
    }

    $clienteId = $_SESSION['cliente_id'];
    $nombreCliente = $_SESSION['cliente_nombre'];
}

session_write_close();

require_once __DIR__ . '/conexion.php';

$controlador = new PedidoControlador(new PedidoDAO($pdo));

try {
    if ($metodo === 'GET') {
        if (isset($_GET['id'])) {
            $controlador->detalle($_GET['id']);
        }

        $controlador->listar();
    } else {
        $controlador->crear($clienteId, $nombreCliente);
    }

} catch (InvalidArgumentException $e) {
    responder(400, ['error' => $e->getMessage()]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    responder(500, [
        'error' => 'No se pudo procesar el pedido'
    ]);
}

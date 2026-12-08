
<?php

header('Content-Type: application/json; charset=UTF-8');

// Sesión independiente del administrador.
session_name('LICORERA_CLIENTE');

require_once __DIR__ . '/sesion.php';
require_once __DIR__ . '/../app/cargar.php';

$controlador = new ClienteControlador();
$metodo = $_SERVER['REQUEST_METHOD'];

try {
    switch ($metodo) {

        case 'GET':
            $controlador->estado();
            break;

        case 'POST':
            $accion = $_GET['accion'] ?? '';

            if (!in_array($accion, ['registro', 'login'], true)) {
                responder(400, [
                    'error' => 'Acción no válida'
                ]);
            }

            require_once __DIR__ . '/conexion.php';

            $dao = new ClienteDAO($pdo);

            if ($accion === 'registro') {
                $controlador->registrar($dao);
            } else {
                $controlador->iniciarSesion($dao);
            }

            break;

        case 'DELETE':
            $controlador->cerrarSesion();
            break;

        default:
            header('Allow: GET, POST, DELETE');

            responder(405, [
                'error' => 'Método no permitido'
            ]);
    }

} catch (InvalidArgumentException $e) {
    responder(400, [
        'error' => $e->getMessage()
    ]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    responder(500, [
        'error' => 'Error al procesar la solicitud'
    ]);
}

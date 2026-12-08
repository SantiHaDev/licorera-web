<?php
// Punto de entrada de /api/auth.php: solo decide qué método del controlador usar.
header('Content-Type: application/json; charset=UTF-8');
require_once __DIR__ . '/sesion.php';
require_once __DIR__ . '/../app/cargar.php';
$controlador = new AuthControlador();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        $controlador->estado();

    case 'POST':
        require_once __DIR__ . '/conexion.php';
        try {
            $controlador->iniciarSesion(new AdministradorDAO($pdo));
        } catch (PDOException $e) {
            error_log($e->getMessage());
            responder(500, ['error' => 'Error al iniciar sesión']);
        }

    case 'DELETE':
        $controlador->cerrarSesion();

    default:
        header('Allow: GET, POST, DELETE');
        responder(405, ['error' => 'Método no permitido']);
}

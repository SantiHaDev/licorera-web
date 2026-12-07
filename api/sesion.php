<?php
// Configuración compartida de las sesiones.
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    'httponly' => true,
    'samesite' => 'Lax'
]);
session_start();
header('Cache-Control: no-store');

function responder($codigo, $datos) {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

function exigirAdmin() {
    if (!isset($_SESSION['admin_id'])) {
        responder(403, ['error' => 'Acceso no autorizado']);
    }
}

function exigirCsrf() {
    exigirAdmin();
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!isset($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $token)) {
        responder(403, ['error' => 'Solicitud no autorizada: token CSRF inválido']);
    }
}

function leerJson() {
    $tipo = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($tipo !== 'application/json') {
        responder(415, ['error' => 'Se requiere application/json']);
    }
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos) || json_last_error() !== JSON_ERROR_NONE) {
        responder(400, ['error' => 'JSON no válido']);
    }
    return $datos;
}

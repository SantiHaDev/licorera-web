<?php
header('Content-Type: application/json; charset=UTF-8');
require_once __DIR__ . '/sesion.php';

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        $autenticado = isset($_SESSION['admin_id']);
        if ($autenticado && !isset($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        responder(200, [
            'autenticado' => $autenticado,
            'csrf_token' => $autenticado ? $_SESSION['csrf_token'] : null
        ]);

    case 'POST':
        $datos = leerJson();
        $usuario = $datos['usuario'] ?? '';
        $password = $datos['password'] ?? '';
        if (!is_string($usuario) || !is_string($password) || trim($usuario) === '' || $password === '') {
            responder(400, ['error' => 'Completa todos los campos']);
        }
        require_once __DIR__ . '/conexion.php';
        try {
            $stmt = $pdo->prepare('SELECT id, usuario, password_hash FROM usuarios_admin WHERE usuario = :usuario');
            $stmt->execute(['usuario' => trim($usuario)]);
            $admin = $stmt->fetch();
            if (!$admin || !password_verify($password, $admin['password_hash'])) {
                responder(401, ['autenticado' => false, 'error' => 'Usuario o contraseña incorrectos']);
            }
            session_regenerate_id(true);
            $_SESSION = [
                'admin_id' => $admin['id'],
                'usuario' => $admin['usuario'],
                'csrf_token' => bin2hex(random_bytes(32))
            ];
            responder(200, ['autenticado' => true, 'mensaje' => 'Inicio de sesión exitoso']);
        } catch (PDOException $e) {
            error_log($e->getMessage());
            responder(500, ['error' => 'Error al iniciar sesión']);
        }

    case 'DELETE':
        exigirCsrf();
        $_SESSION = [];
        $cookie = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 3600,
            'path' => $cookie['path'],
            'domain' => $cookie['domain'],
            'secure' => $cookie['secure'],
            'httponly' => $cookie['httponly'],
            'samesite' => $cookie['samesite']
        ]);
        session_destroy();
        responder(200, ['mensaje' => 'Sesión cerrada correctamente']);

    default:
        header('Allow: GET, POST, DELETE');
        responder(405, ['error' => 'Método no permitido']);
}

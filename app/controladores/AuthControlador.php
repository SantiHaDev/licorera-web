<?php
// Controlador: estado de la sesión, inicio y cierre de sesión del administrador.
class AuthControlador {
    public function estado() {
        $autenticado = isset($_SESSION['admin_id']);
        if ($autenticado && !isset($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        responder(200, [
            'autenticado' => $autenticado,
            'csrf_token' => $autenticado ? $_SESSION['csrf_token'] : null
        ]);
    }

    public function iniciarSesion($dao) {
        $datos = leerJson();
        $usuario = $datos['usuario'] ?? '';
        $password = $datos['password'] ?? '';
        if (!is_string($usuario) || !is_string($password) || trim($usuario) === '' || $password === '') {
            responder(400, ['error' => 'Completa todos los campos']);
        }
        $admin = $dao->buscarPorUsuario(trim($usuario));
        if (!$admin || !$admin->passwordCorrecta($password)) {
            responder(401, ['autenticado' => false, 'error' => 'Usuario o contraseña incorrectos']);
        }
        session_regenerate_id(true);
        $_SESSION = [
            'admin_id' => $admin->id,
            'usuario' => $admin->usuario,
            'csrf_token' => bin2hex(random_bytes(32))
        ];
        responder(200, ['autenticado' => true, 'mensaje' => 'Inicio de sesión exitoso']);
    }

    public function cerrarSesion() {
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
    }
}

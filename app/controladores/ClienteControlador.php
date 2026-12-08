
<?php
// Controlador de autenticación de clientes.

class ClienteControlador {

    public function estado() {
        $autenticado = isset($_SESSION['cliente_id']);

        responder(200, [
            'autenticado' => $autenticado,
            'id' => $_SESSION['cliente_id'] ?? null,
            'nombre' => $_SESSION['cliente_nombre'] ?? null,
            'correo' => $_SESSION['cliente_correo'] ?? null,
            'csrf_token' => $_SESSION['cliente_csrf'] ?? null
        ]);
    }

    public function registrar($dao) {
        $datos = Cliente::validarRegistro(leerJson());

        try {
            $id = $dao->registrar($datos);
        } catch (PDOException $e) {
            if ($e->getCode() === '23505') {
                responder(409, [
                    'error' => 'El correo ya está registrado'
                ]);
            }

            throw $e;
        }

        $this->guardarSesion(
            $id,
            $datos['nombre'],
            $datos['correo']
        );

        responder(201, [
            'autenticado' => true,
            'mensaje' => 'Registro exitoso'
        ]);
    }

    public function iniciarSesion($dao) {
        $datos = leerJson();

        $correo = $datos['correo'] ?? '';
        $password = $datos['password'] ?? '';

        if (!is_string($correo) ||
            !is_string($password) ||
            trim($correo) === '' ||
            strlen($password) < 8 ||
            strlen($password) > 72 ||
            strpos($password, "\0") !== false) {

            responder(400, [
                'error' => 'Credenciales no válidas'
            ]);
        }

        $cliente = $dao->buscarPorCorreo($correo);

        if (!$cliente ||
            !$cliente->passwordCorrecta($password)) {

            responder(401, [
                'error' => 'Correo o contraseña incorrectos'
            ]);
        }

        $this->guardarSesion(
            $cliente->id,
            $cliente->nombre,
            $cliente->correo
        );

        responder(200, [
            'autenticado' => true,
            'mensaje' => 'Inicio de sesión exitoso'
        ]);
    }

    private function guardarSesion($id, $nombre, $correo) {
        session_regenerate_id(true);

        $_SESSION = [
            'cliente_id' => $id,
            'cliente_nombre' => $nombre,
            'cliente_correo' => $correo,
            'cliente_csrf' => bin2hex(random_bytes(32))
        ];
    }

    public function cerrarSesion() {
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

        if (!isset($_SESSION['cliente_id'],
                   $_SESSION['cliente_csrf']) ||
            !hash_equals($_SESSION['cliente_csrf'], $token)) {

            responder(403, [
                'error' => 'Solicitud no autorizada'
            ]);
        }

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

        responder(200, [
            'mensaje' => 'Sesión cerrada correctamente'
        ]);
    }
}

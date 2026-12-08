
<?php

// Obtener la ruta solicitada.
$ruta = parse_url(
    $_SERVER['REQUEST_URI'] ?? '/',
    PHP_URL_PATH
) ?: '/';

// Redirigir a la página principal.
if ($ruta === '/') {
    header('Location: /index.html');
    exit;
}

// Páginas permitidas.
$paginas = [
    '/index.html',
    '/producto.html',
    '/carrito.html',
    '/login.html',
    '/admin.html',
    '/cliente.html'
];

// Endpoints permitidos.
$api = [
    '/api/auth.php',
    '/api/productos.php',
    '/api/pedidos.php',
    '/api/cliente.php'
];

// Proteger el panel administrativo.
if ($ruta === '/admin.html') {
    require_once __DIR__ . '/api/sesion.php';

    if (!isset($_SESSION['admin_id'])) {
        header('Location: /login.html');
        exit;
    }

    session_write_close();
}

// Permitir páginas y endpoints autorizados.
if (
    in_array($ruta, $paginas, true) ||
    in_array($ruta, $api, true)
) {
    return false;
}

// Permitir archivos CSS, JavaScript e imágenes.
if (preg_match(
    '~^/recursos/(?:css/[\w.-]+\.css|js/[\w.-]+\.js|img/[\w.-]+\.(?:jpg|jpeg|png|webp|svg|gif))$~i',
    $ruta
)) {
    if (is_file(__DIR__ . $ruta)) {
        return false;
    }
}

// Bloquear archivos internos.
http_response_code(404);
header('Content-Type: text/plain; charset=UTF-8');

echo 'Recurso no encontrado';

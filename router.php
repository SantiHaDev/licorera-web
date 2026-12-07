<?php
// Router para el servidor de desarrollo de PHP. No sustituye a un servidor de producción.
$ruta = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($ruta === '/') {
    return false;
}
if ($ruta === '/admin.html') {
    require_once __DIR__ . '/api/sesion.php';
    if (!isset($_SESSION['admin_id'])) {
        header('Location: /login.html');
        exit;
    }
    session_write_close();
    return false;
}
$permitidos = [
    '/index.html', '/login.html', '/css/estilos.css', '/css/admin.css', '/css/login.css',
    '/js/tienda.js', '/js/admin.js', '/js/login.js', '/api/auth.php', '/api/productos.php'
];
if (in_array($ruta, $permitidos, true)) {
    return false;
}
http_response_code(404);
echo 'Recurso no encontrado';

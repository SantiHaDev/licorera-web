<?php
// Router del servidor PHP integrado. Funciona en la raíz o dentro de una subcarpeta.
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$raiz = realpath(__DIR__);
$documentRoot = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
$base = '';

// Calcula la carpeta pública donde está el proyecto, sin depender de SCRIPT_NAME,
// porque el servidor PHP cambia ese valor según el recurso solicitado.
if ($raiz !== false && $documentRoot !== false &&
    str_starts_with($raiz, $documentRoot . DIRECTORY_SEPARATOR)) {
    $relativo = substr($raiz, strlen($documentRoot) + 1);
    $base = '/' . str_replace(DIRECTORY_SEPARATOR, '/', $relativo);
}

$ruta = $uri;
if ($base !== '' && str_starts_with($uri, $base . '/')) {
    $ruta = substr($uri, strlen($base));
}
$ruta = '/' . ltrim(rawurldecode($ruta), '/');

if ($ruta === '/admin.html') {
    require_once __DIR__ . '/api/sesion.php';
    if (!isset($_SESSION['admin_id'])) {
        header('Location: ' . $base . '/login.html');
        exit;
    }
    session_write_close();
    return false;
}

// Entrega solamente archivos reales ubicados dentro de la carpeta del proyecto.
$archivo = realpath(__DIR__ . DIRECTORY_SEPARATOR . ltrim($ruta, '/'));
if ($archivo !== false && $raiz !== false && is_file($archivo) &&
    str_starts_with($archivo, $raiz . DIRECTORY_SEPARATOR)) {
    return false;
}

http_response_code(404);
header('Content-Type: text/plain; charset=UTF-8');
echo 'Recurso no encontrado';

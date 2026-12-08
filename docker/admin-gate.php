
<?php

require_once __DIR__ . '/api/sesion.php';

if (!isset($_SESSION['admin_id'])) {
    header('Location: /login.html');
    exit;
}

session_write_close();

header('Content-Type: text/html; charset=UTF-8');

readfile('/var/www/private/admin.html');

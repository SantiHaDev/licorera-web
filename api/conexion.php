<?php

$host = 'localhost';
$port = '2026';
$dbname = 'licorera';
$user = 'postgres';
$dbPassword = getenv('LICORERA_DB_PASSWORD');

try {

    if ($dbPassword === false || $dbPassword === '') {
        throw new RuntimeException(
            'Falta configurar LICORERA_DB_PASSWORD'
        );
    }

    $pdo = new PDO(
        "pgsql:host=$host;port=$port;dbname=$dbname",
        $user,
        $dbPassword,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );

} catch (PDOException | RuntimeException $e) {

    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        'error' => 'Error de conexión a la base de datos'
    ]);

    exit;
}
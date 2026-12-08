
<?php

// Configuración mediante variables de entorno.
// Los valores predeterminados corresponden al desarrollo local.

$host = getenv('LICORERA_DB_HOST') ?: 'localhost';
$port = getenv('LICORERA_DB_PORT') ?: '2026';
$dbname = getenv('LICORERA_DB_NAME') ?: 'licorera';
$user = getenv('LICORERA_DB_USER') ?: 'postgres';
$dbPassword = getenv('LICORERA_DB_PASSWORD');
$sslmode = getenv('LICORERA_DB_SSLMODE') ?: 'prefer';

try {

    if ($dbPassword === false || $dbPassword === '') {
        throw new RuntimeException(
            'Falta configurar LICORERA_DB_PASSWORD'
        );
    }

    $pdo = new PDO(
        "pgsql:host=$host;port=$port;dbname=$dbname;sslmode=$sslmode",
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

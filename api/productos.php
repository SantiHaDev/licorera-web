<?php
header('Content-Type: application/json; charset=UTF-8');
require_once __DIR__ . '/sesion.php';
$metodo = $_SERVER['REQUEST_METHOD'];

if (in_array($metodo, ['POST', 'PUT', 'DELETE'], true)) {
    exigirCsrf();
}
$modoAdmin = ($_GET['admin'] ?? '') === '1';
if ($metodo === 'GET' && $modoAdmin) {
    exigirAdmin();
}

// Validar datos de acuerdo con las columnas de PostgreSQL y el formulario.
function textoValido($valor, $maximo) {
    return is_string($valor) && trim($valor) !== '' &&
        !str_contains($valor, "\0") && preg_match('//u', $valor) &&
        preg_match_all('/./us', trim($valor)) <= $maximo;
}

function validarId($valor) {
    $id = filter_var($valor, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 2147483647]]);
    if (is_bool($valor) || $id === false) {
        responder(400, ['error' => 'El identificador no es válido']);
    }
    return $id;
}

function validarProducto($datos) {
    $nombre = $datos['nombre'] ?? '';
    $categoria = $datos['categoria'] ?? '';
    $lote = $datos['lote'] ?? '';
    $precio = $datos['precio'] ?? null;
    $stock = $datos['stock'] ?? null;
    $fecha = $datos['fecha_vencimiento'] ?? '';
    $imagen = $datos['imagen_url'] ?? '';
    $categorias = ['Lácteos', 'Cárnicos', 'Frutas y Verduras', 'Panadería'];
    if (!textoValido($nombre, 100) || !textoValido($lote, 30) || !in_array($categoria, $categorias, true)) {
        responder(400, ['error' => 'Nombre, lote o categoría no válidos']);
    }
    if ((!is_int($precio) && !is_float($precio) && !is_string($precio)) ||
        !preg_match('/^\d{1,8}(?:\.\d{1,2})?$/D', (string)$precio)) {
        responder(400, ['error' => 'El precio debe ser positivo o cero, con máximo dos decimales']);
    }
    $stockValidado = filter_var($stock, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 2147483647]]);
    if (is_bool($stock) || $stockValidado === false) {
        responder(400, ['error' => 'El stock debe ser un entero no negativo']);
    }
    if (!is_string($fecha) || !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $fecha, $partes) ||
        !checkdate((int)$partes[2], (int)$partes[3], (int)$partes[1])) {
        responder(400, ['error' => 'La fecha de vencimiento no es válida']);
    }
    if (!is_string($imagen)) {
        responder(400, ['error' => 'La URL de la imagen no es válida']);
    }
    $imagen = trim($imagen);
    if ($imagen !== '' && (strlen($imagen) > 255 || !filter_var($imagen, FILTER_VALIDATE_URL) ||
        !in_array(strtolower(parse_url($imagen, PHP_URL_SCHEME) ?? ''), ['http', 'https'], true))) {
        responder(400, ['error' => 'La URL de la imagen no es válida']);
    }
    return [
        'nombre' => trim($nombre), 'categoria' => $categoria, 'lote' => trim($lote),
        'precio' => $precio, 'stock' => $stockValidado, 'fecha_vencimiento' => $fecha,
        'imagen_url' => $imagen
    ];
}

require_once __DIR__ . '/conexion.php';

try {
    switch ($metodo) {
        case 'GET':
            $sql = 'SELECT *, (fecha_vencimiento - CURRENT_DATE) AS dias_para_vencer FROM productos';
            if (!$modoAdmin) {
                $sql .= ' WHERE fecha_vencimiento >= CURRENT_DATE';
            }
            $sql .= ' ORDER BY id ASC';
            $stmt = $pdo->prepare($sql);
            $stmt->execute();
            responder(200, $stmt->fetchAll());

        case 'POST':
            $producto = validarProducto(leerJson());
            if ($producto['imagen_url'] === '') {
                $producto['imagen_url'] = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400';
            }
            $sql = 'INSERT INTO productos (nombre, categoria, lote, precio, stock, fecha_vencimiento, imagen_url)
                    VALUES (:nombre, :categoria, :lote, :precio, :stock, :fecha_vencimiento, :imagen_url) RETURNING id';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($producto);
            responder(201, ['mensaje' => 'Producto creado correctamente', 'id' => $stmt->fetchColumn()]);

        case 'PUT':
            $datos = leerJson();
            $producto = validarProducto($datos);
            $producto['id'] = validarId($datos['id'] ?? null);
            $sql = "UPDATE productos SET nombre = :nombre, categoria = :categoria, lote = :lote,
                    precio = :precio, stock = :stock, fecha_vencimiento = :fecha_vencimiento,
                    imagen_url = COALESCE(NULLIF(:imagen_url, ''), imagen_url) WHERE id = :id";
            $stmt = $pdo->prepare($sql);
            $stmt->execute($producto);
            if ($stmt->rowCount() === 0) responder(404, ['error' => 'Producto no encontrado']);
            responder(200, ['mensaje' => 'Producto actualizado correctamente']);

        case 'DELETE':
            $datos = leerJson();
            $id = validarId($datos['id'] ?? null);
            $stmt = $pdo->prepare('DELETE FROM productos WHERE id = :id');
            $stmt->execute(['id' => $id]);
            if ($stmt->rowCount() === 0) responder(404, ['error' => 'Producto no encontrado']);
            responder(200, ['mensaje' => 'Producto eliminado correctamente']);

        default:
            header('Allow: GET, POST, PUT, DELETE');
            responder(405, ['error' => 'Método no permitido']);
    }
} catch (PDOException $e) {
    error_log($e->getMessage());
    responder(500, ['error' => 'Error al procesar los productos']);
}

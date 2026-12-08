<?php
// Modelo: representa un producto y valida sus datos antes de llegar a la base de datos.
class Producto {
    const CATEGORIAS = ['Aguardiente', 'Ron', 'Whisky', 'Vodka', 'Tequila', 'Ginebra', 'Vinos', 'Cervezas', 'Aperitivos', 'Otros'];

    public $nombre;
    public $descripcion;
    public $categoria;
    public $lote;
    public $precio;
    public $stock;
    public $fecha_vencimiento;
    public $imagen_url;

    public function __construct($datos) {
        $nombre = $datos['nombre'] ?? '';
        $descripcion = $datos['descripcion'] ?? '';
        $categoria = $datos['categoria'] ?? '';
        $lote = $datos['lote'] ?? '';
        $precio = $datos['precio'] ?? null;
        $stock = $datos['stock'] ?? null;
        $fecha = $datos['fecha_vencimiento'] ?? null;
        if ($fecha === '') { $fecha = null; }
        $imagen = $datos['imagen_url'] ?? '';

        if (!self::textoValido($nombre, 100) || !self::textoValido($lote, 30) || !in_array($categoria, self::CATEGORIAS, true)) {
            throw new InvalidArgumentException('Nombre, lote o categoría no válidos');
        }
        if ((!is_int($precio) && !is_float($precio) && !is_string($precio)) ||
            !preg_match('/^\d{1,8}(?:\.\d{1,2})?$/D', (string)$precio)) {
            throw new InvalidArgumentException('El precio debe ser positivo o cero, con máximo dos decimales');
        }
        $stockValidado = filter_var($stock, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 2147483647]]);
        if (is_bool($stock) || $stockValidado === false) {
            throw new InvalidArgumentException('El stock debe ser un entero no negativo');
        }
        if (!is_string($descripcion) || str_contains($descripcion, "\0") || !preg_match('//u', $descripcion) ||
            preg_match_all('/./us', trim($descripcion)) > 500) {
            throw new InvalidArgumentException('La descripción no puede superar los 500 caracteres');
        }
        if ($fecha !== null && (!is_string($fecha) || !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $fecha, $partes) ||
            !checkdate((int)$partes[2], (int)$partes[3], (int)$partes[1]))) {
            throw new InvalidArgumentException('La fecha de vencimiento no es válida');
        }
        if (!is_string($imagen)) {
            throw new InvalidArgumentException('La URL de la imagen no es válida');
        }
        
$imagen = trim($imagen);

$esLocal = preg_match(
    '~^recursos/img/[\w.-]+\.(jpg|jpeg|png|webp|svg|gif)$~iD',
    $imagen
);

$esExterna = filter_var($imagen, FILTER_VALIDATE_URL) &&
    in_array(
        strtolower(parse_url($imagen, PHP_URL_SCHEME) ?? ''),
        ['http', 'https'],
        true
    );

if ($imagen !== '' && (
    strlen($imagen) > 255 || (!$esLocal && !$esExterna)
)) {
    throw new InvalidArgumentException('La ruta de la imagen no es válida');
}


        $this->nombre = trim($nombre);
        $this->descripcion = trim($descripcion);
        $this->categoria = $categoria;
        $this->lote = trim($lote);
        $this->precio = $precio;
        $this->stock = $stockValidado;
        $this->fecha_vencimiento = $fecha;
        $this->imagen_url = $imagen;
    }

    // Datos listos para las consultas preparadas del DAO.
    public function aArray() {
        return [
            'nombre' => $this->nombre, 'descripcion' => $this->descripcion, 'categoria' => $this->categoria, 'lote' => $this->lote,
            'precio' => $this->precio, 'stock' => $this->stock, 'fecha_vencimiento' => $this->fecha_vencimiento,
            'imagen_url' => $this->imagen_url
        ];
    }

    public static function validarId($valor) {
        $id = filter_var($valor, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 2147483647]]);
        if (is_bool($valor) || $id === false) {
            throw new InvalidArgumentException('El identificador no es válido');
        }
        return $id;
    }

    private static function textoValido($valor, $maximo) {
        return is_string($valor) && trim($valor) !== '' &&
            !str_contains($valor, "\0") && preg_match('//u', $valor) &&
            preg_match_all('/./us', trim($valor)) <= $maximo;
    }
}

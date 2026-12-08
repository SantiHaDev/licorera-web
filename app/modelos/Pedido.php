<?php
// Modelo: representa un pedido del carrito (varios productos de un mismo comprador).
class Pedido {
    const METODOS_PAGO = ['Efectivo', 'Tarjeta', 'Transferencia'];

    public $comprador;
    public $metodo_pago;
    public $items = [];

    public function __construct($datos) {
        $comprador = $datos['comprador'] ?? '';
        $metodo = $datos['metodo_pago'] ?? '';
        $items = $datos['items'] ?? null;

        if (!is_string($comprador) || trim($comprador) === '' || preg_match_all('/./us', trim($comprador)) > 80 || !preg_match('//u', $comprador)) {
            throw new InvalidArgumentException('Escribe el nombre del comprador (máximo 80 caracteres)');
        }
        if (!in_array($metodo, self::METODOS_PAGO, true)) {
            throw new InvalidArgumentException('Selecciona un método de pago válido');
        }
        if (($datos['mayor_edad'] ?? false) !== true) {
            throw new InvalidArgumentException('Debes confirmar que eres mayor de edad');
        }
        if (!is_array($items) || count($items) === 0 || count($items) > 50) {
            throw new InvalidArgumentException('El carrito está vacío');
        }

        foreach ($items as $item) {
            $productoId = filter_var($item['producto_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
            $cantidad = filter_var($item['cantidad'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 999]]);
            if (!is_array($item) || is_bool($item['producto_id'] ?? null) || $productoId === false) {
                throw new InvalidArgumentException('Un producto del carrito no es válido');
            }
            if (is_bool($item['cantidad'] ?? null) || $cantidad === false) {
                throw new InvalidArgumentException('La cantidad debe ser un número entero mayor a cero');
            }
            // Si un producto llega repetido, se suman las cantidades.
            $this->items[$productoId] = ($this->items[$productoId] ?? 0) + $cantidad;
        }
        ksort($this->items);

        $this->comprador = trim($comprador);
        $this->metodo_pago = $metodo;
    }
}

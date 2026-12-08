<?php
// Controlador: procesa el pedido del carrito y responde
// con los datos del recibo.

class PedidoControlador {
    private $dao;

    public function __construct($dao) {
        $this->dao = $dao;
    }

    public function crear($clienteId, $nombreCliente) {
    $datos = leerJson();
    $datos['comprador'] = $nombreCliente;

    $pedido = new Pedido($datos);

        try {
            responder(201, $this->dao->registrar($pedido, $clienteId));

        } catch (PDOException $e) {
            // Delega los errores de base de datos a la API.
            throw $e;

        } catch (RuntimeException $e) {
            $codigo = $e->getCode();

            if (in_array($codigo, [404, 409], true)) {
                responder($codigo, [
                    'error' => $e->getMessage()
                ]);
            }

            error_log($e->getMessage());

            responder(500, [
                'error' => 'No se pudo registrar el pedido'
            ]);
        }
    }


// Devuelve el historial de pedidos.
public function listar() {
    responder(200, $this->dao->listar());
}

// Devuelve el detalle de un pedido.
public function detalle($id) {
    $id = filter_var($id, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1]
    ]);

    if ($id === false) {
        responder(400, ['error' => 'ID de pedido no válido']);
    }

    $detalle = $this->dao->obtenerDetalle($id);

    if (empty($detalle)) {
        responder(404, ['error' => 'Pedido no encontrado']);
    }

    responder(200, $detalle);
}

}

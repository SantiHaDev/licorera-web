<?php
// Controlador: procesa el pedido del carrito y responde con los datos del recibo.
class PedidoControlador {
    private $dao;

    public function __construct($dao) {
        $this->dao = $dao;
    }

    public function crear() {
        $pedido = new Pedido(leerJson());

        try {
            responder(201, $this->dao->registrar($pedido));
        } catch (RuntimeException $e) {
            responder($e->getCode(), ['error' => $e->getMessage()]);
        }
    }
}

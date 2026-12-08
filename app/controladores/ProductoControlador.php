<?php
// Controlador: recibe la petición, usa el modelo para validar y el DAO para guardar.
class ProductoControlador {
    private $dao;

    public function __construct($dao) {
        $this->dao = $dao;
    }

    public function listar() {
        responder(200, $this->dao->listar());
    }

    public function detalle($valor) {
        $producto = $this->dao->buscar(Producto::validarId($valor));
        if (!$producto) responder(404, ['error' => 'Producto no encontrado']);
        responder(200, $producto);
    }

    public function crear() {
        $producto = new Producto(leerJson());
        $id = $this->dao->crear($producto);
        responder(201, ['mensaje' => 'Producto creado correctamente', 'id' => $id]);
    }

    public function actualizar() {
        $datos = leerJson();
        $producto = new Producto($datos);
        $id = Producto::validarId($datos['id'] ?? null);
        if (!$this->dao->actualizar($id, $producto)) responder(404, ['error' => 'Producto no encontrado']);
        responder(200, ['mensaje' => 'Producto actualizado correctamente']);
    }

    public function eliminar() {
        $datos = leerJson();
        $id = Producto::validarId($datos['id'] ?? null);
        if (!$this->dao->eliminar($id)) responder(404, ['error' => 'Producto no encontrado']);
        responder(200, ['mensaje' => 'Producto eliminado correctamente']);
    }
}

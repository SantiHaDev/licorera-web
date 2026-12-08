<?php
// DAO: único lugar donde se escriben las consultas SQL de la tabla productos.
class ProductoDAO {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function listar() {
        $stmt = $this->pdo->prepare('SELECT * FROM productos ORDER BY id ASC');
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function buscar($id) {
        $stmt = $this->pdo->prepare('SELECT * FROM productos WHERE id = :id');
        $stmt->execute(['id' => $id]);
        return $stmt->fetch();
    }

    public function crear($producto) {
        $datos = $producto->aArray();
        if ($datos['imagen_url'] === '') {
            $datos['imagen_url'] = 'recursos/img/botella-placeholder.svg';
        }
        $sql = 'INSERT INTO productos (nombre, descripcion, categoria, lote, precio, stock, fecha_vencimiento, imagen_url)
                VALUES (:nombre, :descripcion, :categoria, :lote, :precio, :stock, :fecha_vencimiento, :imagen_url) RETURNING id';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($datos);
        return $stmt->fetchColumn();
    }

    public function actualizar($id, $producto) {
        $datos = $producto->aArray();
        $datos['id'] = $id;
        $sql = "UPDATE productos SET nombre = :nombre, descripcion = :descripcion, categoria = :categoria, lote = :lote,
                precio = :precio, stock = :stock, fecha_vencimiento = :fecha_vencimiento,
                imagen_url = COALESCE(NULLIF(:imagen_url, ''), imagen_url) WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($datos);
        return $stmt->rowCount() > 0;
    }

    public function eliminar($id) {
        $stmt = $this->pdo->prepare('DELETE FROM productos WHERE id = :id');
        $stmt->execute(['id' => $id]);
        return $stmt->rowCount() > 0;
    }
}

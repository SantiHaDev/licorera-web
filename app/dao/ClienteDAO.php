
<?php
// DAO: acceso a los datos de los clientes.

class ClienteDAO {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function buscarPorCorreo($correo) {
        $sql = 'SELECT id, nombre, correo, password_hash
                FROM usuarios_cliente
                WHERE correo = :correo';

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            'correo' => strtolower(trim($correo))
        ]);

        $fila = $stmt->fetch(PDO::FETCH_ASSOC);

        return $fila ? new Cliente($fila) : null;
    }

    public function registrar($datos) {
        $sql = 'INSERT INTO usuarios_cliente
                    (nombre, correo, password_hash)
                VALUES
                    (:nombre, :correo, :password_hash)
                RETURNING id';

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            'nombre' => $datos['nombre'],
            'correo' => $datos['correo'],
            'password_hash' => $datos['password_hash']
        ]);

        return (int) $stmt->fetchColumn();
    }
}

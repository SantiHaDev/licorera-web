<?php
// DAO: consultas de la tabla usuarios_admin.
class AdministradorDAO {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function buscarPorUsuario($usuario) {
        $stmt = $this->pdo->prepare('SELECT id, usuario, password_hash FROM usuarios_admin WHERE usuario = :usuario');
        $stmt->execute(['usuario' => $usuario]);
        $fila = $stmt->fetch();
        return $fila ? new Administrador($fila) : null;
    }
}

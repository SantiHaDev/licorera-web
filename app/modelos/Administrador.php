<?php
// Modelo: administrador que puede entrar al panel de inventario.
class Administrador {
    public $id;
    public $usuario;
    public $password_hash;

    public function __construct($fila) {
        $this->id = $fila['id'];
        $this->usuario = $fila['usuario'];
        $this->password_hash = $fila['password_hash'];
    }

    public function passwordCorrecta($password) {
        return password_verify($password, $this->password_hash);
    }
}

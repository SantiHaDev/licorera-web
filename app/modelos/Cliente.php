
<?php
// Modelo: representa a un cliente de la tienda.

class Cliente {
    public $id;
    public $nombre;
    public $correo;
    private $password_hash;

    public function __construct($fila) {
        $this->id = $fila['id'];
        $this->nombre = $fila['nombre'];
        $this->correo = $fila['correo'];
        $this->password_hash = $fila['password_hash'];
    }

    public function passwordCorrecta($password) {
        return password_verify($password, $this->password_hash);
    }

    public static function validarRegistro($datos) {
        $nombre = $datos['nombre'] ?? '';
        $correo = $datos['correo'] ?? '';
        $password = $datos['password'] ?? '';

        if (!is_string($nombre) ||
            !preg_match('/^.{1,80}$/us', trim($nombre))) {
            throw new InvalidArgumentException(
                'Introduce un nombre válido'
            );
        }

        if (!is_string($correo) ||
            !filter_var(trim($correo), FILTER_VALIDATE_EMAIL) ||
            strlen(trim($correo)) > 150) {
            throw new InvalidArgumentException(
                'Introduce un correo válido'
            );
        }

        if (!is_string($password) ||
            strlen($password) < 8 ||
            strlen($password) > 72 ||
            strpos($password, "\0") !== false) {
            throw new InvalidArgumentException(
                'La contraseña debe tener entre 8 y 72 bytes'
            );
        }

        return [
            'nombre' => trim($nombre),
            'correo' => strtolower(trim($correo)),
            'password_hash' => password_hash(
                $password,
                PASSWORD_DEFAULT
            )
        ];
    }
}

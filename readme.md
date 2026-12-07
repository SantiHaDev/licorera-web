# Frescos del Día

Sistema web cliente-servidor para la gestión y comercialización de productos perecederos.

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- PHP 8.2
- PostgreSQL
- PDO
- API REST
- JSON

## Requisitos

- PHP con las extensiones PDO y pdo_pgsql habilitadas.
- PostgreSQL.
- Navegador web.

## Configuración de la base de datos

1. Crear una base de datos llamada `tienda_perecederos`.
2. Ejecutar el archivo `sql/database.sql` en la nueva base de datos.
3. Generar el hash de la contraseña del administrador mediante PHP:

```powershell
C:\xampp\php\php.exe -r "echo password_hash(trim(fgets(STDIN)), PASSWORD_DEFAULT), PHP_EOL;"
```

4. Introducir la contraseña deseada y copiar el hash generado.
5. Registrar el administrador mediante la siguiente sentencia SQL:

```sql
INSERT INTO usuarios_admin (usuario, password_hash)
VALUES ('admin', 'HASH_GENERADO');
```

6. Revisar los parámetros de conexión en `api/conexion.php`:

   - Host: localhost
   - Puerto: 2026
   - Base de datos: tienda_perecederos
   - Usuario: postgres

Ajustar estos parámetros según la instalación local de PostgreSQL.

## Ejecutar el proyecto

Abrir PowerShell en la carpeta raíz del proyecto.

Configurar la contraseña de PostgreSQL:

```powershell
$clave = Read-Host "Contraseña de PostgreSQL" -AsSecureString
$env:FRESCOS_DB_PASSWORD = [System.Net.NetworkCredential]::new("", $clave).Password
```

Iniciar el servidor:

```powershell
C:\xampp\php\php.exe -S localhost:8000 router.php
```

## Acceso al sistema

- Tienda pública: http://localhost:8000/index.html
- Inicio de sesión: http://localhost:8000/login.html
- Panel administrativo: http://localhost:8000/admin.html

## Funcionalidades

### Cliente

- Consulta de productos vigentes.
- Búsqueda por nombre.
- Filtrado por categorías.
- Visualización de productos próximos a vencer.

### Administrador

- Inicio y cierre de sesión.
- Consulta del inventario completo.
- Registro de productos.
- Edición de productos.
- Eliminación de productos.
- Gestión de fechas de vencimiento.
- Imágenes personalizadas.

### Seguridad

- Contraseñas almacenadas mediante hash.
- Autenticación mediante sesiones PHP.
- Consultas preparadas mediante PDO.
- Validación de datos desde el servidor.
- Protección CSRF y XSS.
- Control de acceso al panel administrativo.

## Contexto académico

Programa: Ingeniería Informática.

Institución: Politécnico Colombiano Jaime Isaza Cadavid.

Proyecto académico de arquitectura cliente-servidor.
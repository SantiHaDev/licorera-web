# Licorera

Sistema web cliente-servidor para consultar un catálogo y administrar el inventario de una licorera. La interfaz está dirigida a personas mayores de edad. Permite comprar un producto y generar su recibo; no incluye carrito ni pagos en línea.

## Estructura del proyecto

```text
Licorera/
├── index.html                Catálogo con filtros
├── producto.html             Detalle de un producto
├── carrito.html              Carrito y simulación de compra
├── login.html
├── admin.html
├── router.php
├── api/                      Puntos de entrada (rutas) de la API
│   ├── auth.php
│   ├── conexion.php
│   ├── productos.php
│   ├── pedidos.php
│   └── sesion.php
├── app/                      Backend MVC + DAO
│   ├── cargar.php
│   ├── modelos/              Modelo: Producto, Pedido, Administrador (datos y validaciones)
│   ├── dao/                  DAO: ProductoDAO, PedidoDAO, AdministradorDAO (todo el SQL)
│   └── controladores/        Controlador: ProductoControlador, PedidoControlador, AuthControlador
├── recursos/
│   ├── css/
│   │   ├── estilos.css
│   │   ├── admin.css
│   │   └── login.css
│   ├── js/
│   │   ├── comun.js
│   │   ├── tienda.js
│   │   ├── producto.js
│   │   ├── carrito.js
│   │   ├── admin.js
│   │   └── login.js
│   └── img/
│       └── botella-placeholder.svg
└── base_datos/
    ├── database.sql
    ├── actualizar_fecha_vencimiento.sql
    └── actualizar_carrito_descripcion.sql
```

## Tecnologías

- HTML5 y CSS3 para las pantallas.
- JavaScript para búsqueda, filtros y acciones de la interfaz.
- PHP para la API y las sesiones.
- PostgreSQL para guardar productos y administradores.

## Arquitectura del backend (MVC + DAO)

- **Vista:** las páginas `index.html`, `login.html` y `admin.html` con su CSS y JavaScript. Reciben y envían JSON.
- **Controlador** (`app/controladores/`): recibe la petición, usa el modelo para validar y el DAO para guardar, y responde en JSON.
- **Modelo** (`app/modelos/`): define cada entidad y valida sus datos.
- **DAO** (`app/dao/`): única capa que habla con PostgreSQL mediante consultas preparadas con PDO.
- **`api/*.php`:** puntos de entrada delgados; mantienen las mismas URLs que usa el frontend.

## Requisitos

- PHP con las extensiones `PDO` y `pdo_pgsql` habilitadas.
- PostgreSQL.
- Navegador web actualizado.

## Configurar la base de datos

1. Crear una base de datos llamada `licorera`.
2. Ejecutar `base_datos/database.sql` en esa base de datos.
3. Si ya tenías creada la base de datos con la versión anterior, ejecutar una sola vez `base_datos/actualizar_fecha_vencimiento.sql` (vencimiento opcional) y `base_datos/actualizar_carrito_descripcion.sql` (descripción de productos y tablas de pedidos; reemplaza la tabla `ventas` de la versión anterior).

4. Generar un hash para la contraseña del administrador con PHP:

```powershell
C:\xampp\php\php.exe -r "echo password_hash(trim(fgets(STDIN)), PASSWORD_DEFAULT), PHP_EOL;"
```

5. Copiar el hash y registrar el usuario administrador:

```sql
INSERT INTO usuarios_admin (usuario, password_hash)
VALUES ('admin', 'HASH_GENERADO');
```

6. Configurar la contraseña de PostgreSQL en PowerShell:

```powershell
$clave = Read-Host "Contraseña de PostgreSQL" -AsSecureString
$env:LICORERA_DB_PASSWORD = [System.Net.NetworkCredential]::new("", $clave).Password
```

7. Revisar en `api/conexion.php` el host, puerto y usuario de PostgreSQL. El puerto está configurado inicialmente en `2026`.

## Ejecutar el proyecto

Abrir PowerShell en la carpeta principal y ejecutar:

```powershell
C:\xampp\php\php.exe -S localhost:8000 router.php
```

Direcciones locales:

- Catálogo: http://localhost:8000/index.html
- Acceso administrativo: http://localhost:8000/login.html
- Panel de inventario: http://localhost:8000/admin.html

## Funciones actuales

### Catálogo

- Consulta de referencias guardadas en PostgreSQL.
- Búsqueda por nombre.
- Filtro automático por las categorías existentes.
- Indicador de existencias según la cantidad registrada.
- Detalle de producto (`producto.html?id=`) con imagen, precio, descripción y especificaciones.
- Carrito de compras guardado en el navegador, con cantidades y total.
- Simulación de compra (sin cobro real) que descuenta el stock en el servidor y genera un recibo imprimible.
- El catálogo se actualiza solo cada 20 segundos.

### Administración

- Inicio y cierre de sesión.
- Registro, edición y eliminación de referencias.
- Gestión de categorías, precios, existencias, códigos, descripciones e imágenes.

## Pendiente de adaptación funcional

La fecha de vencimiento es opcional y solo se registra cuando aplica al producto. No es obligatoria para guardar una referencia.

El archivo SQL crea el inventario vacío; no inserta productos de alimentos de demostración. La interfaz incluye un aviso de uso exclusivo para mayores de edad.

## Seguridad existente

- Contraseñas almacenadas mediante hash.
- Sesiones PHP para el acceso administrativo.
- Consultas preparadas con PDO.
- Validación de datos en el servidor.
- Protección CSRF en operaciones que modifican datos.


## Actualización del inventario

Al registrar, editar o eliminar un producto, el panel vuelve a consultar la API y actualiza la tabla y los indicadores sin recargar toda la página.

## Importante al abrir el proyecto

Extrae el ZIP completo y abre la carpeta `Licorera` como carpeta raíz del proyecto. Para usar PHP, abre una terminal dentro de esa carpeta y ejecuta `php -S localhost:8000 router.php`. Los archivos CSS y JavaScript están dentro de `recursos/`; no abras una copia aislada de los archivos HTML.


## Endpoints de la API

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `api/productos.php` | Público | Lista todos los productos |
| GET | `api/productos.php?id=N` | Público | Detalle de un producto (404 si no existe) |
| POST | `api/productos.php` | Admin + CSRF | Crea un producto |
| PUT | `api/productos.php` | Admin + CSRF | Actualiza un producto |
| DELETE | `api/productos.php` | Admin + CSRF | Elimina un producto |
| POST | `api/pedidos.php` | Público | Registra el pedido del carrito y devuelve el recibo |
| GET / POST / DELETE | `api/auth.php` | — | Estado de sesión, inicio y cierre de sesión |

Ejemplo de petición a `POST api/pedidos.php`:

```json
{
  "comprador": "Camila Rojas",
  "metodo_pago": "Tarjeta",
  "mayor_edad": true,
  "items": [ { "producto_id": 1, "cantidad": 2 }, { "producto_id": 2, "cantidad": 1 } ]
}
```

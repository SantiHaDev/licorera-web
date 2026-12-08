# Licorera Web

Aplicación web cliente-servidor desarrollada como proyecto final de Taller II de Ingeniería Informática. Permite consultar un catálogo, gestionar un carrito de compras, registrar pedidos simulados y administrar el inventario desde un panel privado.

**Aplicación publicada:** [licorera-web.onrender.com](https://licorera-web.onrender.com/)

> Proyecto académico. Los pagos son simulados: no se procesan cobros reales. La aplicación está dirigida a personas mayores de edad.

## Funcionalidades

### Cliente

- Catálogo con búsqueda por nombre, filtros por categoría y detalle de producto.
- Registro de cuenta, inicio y cierre de sesión.
- Carrito almacenado en el navegador mediante `localStorage`.
- Compra simulada asociada a la cuenta autenticada, con validación de existencias y confirmación de mayoría de edad.
- Recibo imprimible o exportable a PDF mediante el navegador.

### Administrador

- Acceso privado con sesión independiente de la sesión del cliente.
- CRUD de productos: crear, consultar, actualizar y eliminar.
- Gestión de imágenes, descripciones, categorías, referencias, precios, stock y fechas de vencimiento opcionales.
- Dashboard con total de referencias, unidades disponibles y productos agotados.
- Alertas visuales: agotado (0 unidades), pocas unidades (1 a 5) y disponible (más de 5).
- Actualización periódica del inventario y del catálogo con intervalos configurados de 5 segundos; los navegadores pueden retrasarlos en segundo plano.
- Historial de pedidos con consulta de los detalles y botón de actualización.

## Tecnologías

| Capa | Tecnología |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript, Fetch API |
| Backend | PHP 8.2, sesiones PHP, JSON |
| Persistencia | PostgreSQL, PDO (`pdo_pgsql`) |
| Arquitectura | Cliente-servidor, MVC y DAO |
| Control de versiones | Git y GitHub |
| Despliegue | Docker, Apache, Render y Neon |

## Arquitectura

```mermaid
flowchart TD
    V["Vista: HTML, CSS y JavaScript"] <-->|"HTTP / JSON"| A["API: api/*.php"]
    A --> C["Controladores: app/controladores"]
    C --> M["Modelos: app/modelos"]
    C --> D["DAO: app/dao"]
    D <-->|"PDO / SQL"| B[(PostgreSQL)]
```

- **Vista:** presenta los datos y envía peticiones HTTP mediante JavaScript.
- **Controlador:** coordina las solicitudes, utiliza modelos y DAO y devuelve respuestas JSON.
- **Modelo:** representa las entidades y valida los datos.
- **DAO:** concentra las consultas, escrituras y transacciones con PostgreSQL. La conexión PDO se configura en `api/conexion.php`.
- **API:** selecciona las operaciones según el método HTTP y aplica controles de acceso.

Al registrar un pedido, el DAO calcula el total con los precios almacenados en la base de datos, descuenta las existencias mediante una actualización condicionada al stock disponible y guarda el pedido y su detalle dentro de una transacción.

## Estructura del proyecto

```text
licorera-web/
├── api/
│   ├── auth.php                 # Autenticación administrativa
│   ├── cliente.php              # Autenticación de clientes
│   ├── productos.php            # API de productos
│   ├── pedidos.php              # Registro y consulta de pedidos
│   ├── conexion.php             # Conexión PDO
│   └── sesion.php               # Sesiones y funciones HTTP/JSON
├── app/
│   ├── cargar.php
│   ├── controladores/           # Auth, Cliente, Pedido y Producto
│   ├── modelos/                 # Administrador, Cliente, Pedido y Producto
│   └── dao/                     # Acceso a datos de las cuatro entidades
├── base_datos/
│   ├── database.sql
│   ├── actualizar_clientes.sql
│   ├── actualizar_fecha_vencimiento.sql
│   └── actualizar_carrito_descripcion.sql
├── recursos/
│   ├── css/                     # Estilos de las páginas
│   ├── js/                      # Lógica del cliente
│   └── img/                     # Imágenes locales
├── docker/
│   ├── apache.conf
│   └── admin-gate.php
├── css/                         # Archivos de la versión inicial (legado)
├── js/                          # Archivos de la versión inicial (legado)
├── sql/                         # Esquema inicial (legado)
├── index.html
├── producto.html
├── carrito.html
├── cliente.html
├── login.html
├── admin.html
├── router.php                   # Enrutador para desarrollo local
├── Dockerfile
├── .gitignore
└── readme.md
```

Las carpetas activas de recursos y SQL son `recursos/` y `base_datos/`. Las carpetas de legado no se utilizan en el contenedor de producción.

## Modelo de datos

```mermaid
erDiagram
    usuarios_cliente o|--o{ pedidos : realiza
    pedidos ||--o{ detalle_pedido : contiene
    productos o|--o{ detalle_pedido : referencia
    usuarios_admin {
        integer id PK
        varchar usuario UK
        varchar password_hash
    }
    usuarios_cliente {
        integer id PK
        varchar nombre
        varchar correo UK
        varchar password_hash
    }
    productos {
        integer id PK
        varchar nombre
        numeric precio
        integer stock
    }
    pedidos {
        integer id PK
        integer cliente_id FK
        numeric total
        timestamp fecha
    }
    detalle_pedido {
        integer id PK
        integer pedido_id FK
        integer producto_id FK
        integer cantidad
        numeric subtotal
    }
```

El diagrama resume las cinco tablas. Las claves `cliente_id` y `producto_id` admiten nulos para conservar registros históricos. Los detalles de los pedidos conservan el nombre, categoría, referencia y precio del producto al momento de la compra. El esquema completo está en los scripts SQL.

## Instalación y ejecución local

### Requisitos

- Git y acceso autorizado al repositorio.
- PHP 8.2 con PDO y `pdo_pgsql` habilitados (por ejemplo, XAMPP en Windows).
- PostgreSQL y un cliente SQL como pgAdmin.
- Navegador moderno.

### 1. Clonar el repositorio

```powershell
git clone https://github.com/SantiHaDev/licorera-web.git
cd licorera-web
```

### 2. Preparar PostgreSQL

Crea una base de datos vacía llamada `licorera` y ejecuta los siguientes archivos en su Query Tool, en orden:

1. [`base_datos/database.sql`](base_datos/database.sql)
2. [`base_datos/actualizar_clientes.sql`](base_datos/actualizar_clientes.sql)

Los otros scripts son migraciones para versiones anteriores; no se requieren en una instalación nueva. El script inicial no crea usuarios ni productos de demostración.

### 3. Configurar variables de entorno

| Variable | Valor local predeterminado | Ejemplo de producción |
| --- | --- | --- |
| `LICORERA_DB_HOST` | `localhost` | Host de Neon |
| `LICORERA_DB_PORT` | `2026` | `5432` |
| `LICORERA_DB_NAME` | `licorera` | `neondb` |
| `LICORERA_DB_USER` | `postgres` | Rol de Neon |
| `LICORERA_DB_PASSWORD` | Obligatoria, sin valor predeterminado | Contraseña del rol de Neon |
| `LICORERA_DB_SSLMODE` | `prefer` | `require` |

En PowerShell, configura los parámetros de tu instalación. Si tu servidor local utiliza el puerto estándar, reemplaza `2026` por `5432`.

```powershell
$env:LICORERA_DB_HOST = 'localhost'
$env:LICORERA_DB_PORT = '2026'
$env:LICORERA_DB_NAME = 'licorera'
$env:LICORERA_DB_USER = 'postgres'
$env:LICORERA_DB_SSLMODE = 'prefer'
$clave = Read-Host 'Contraseña de PostgreSQL' -AsSecureString
$env:LICORERA_DB_PASSWORD = [System.Net.NetworkCredential]::new('', $clave).Password
```

La aplicación lee variables de entorno con `getenv()`; no carga automáticamente un archivo `.env`. No guardes credenciales en GitHub.

### 4. Crear el administrador

Genera el hash de una contraseña propia mediante PHP:

```powershell
$claveAdmin = Read-Host 'Contraseña del administrador' -AsSecureString
$env:ADMIN_TEMP_PASSWORD = [System.Net.NetworkCredential]::new('', $claveAdmin).Password
C:\xampp\php\php.exe -r "echo password_hash(getenv('ADMIN_TEMP_PASSWORD'), PASSWORD_DEFAULT), PHP_EOL;"
Remove-Item Env:ADMIN_TEMP_PASSWORD
```

En pgAdmin, sustituye `HASH_GENERADO` por el hash obtenido y ejecuta:

```sql
INSERT INTO usuarios_admin (usuario, password_hash)
VALUES ('admin', 'HASH_GENERADO');
```

El usuario cliente se puede crear desde la interfaz web. Las credenciales de demostración se entregan por separado.

### 5. Iniciar el servidor

En la misma terminal donde configuraste las variables de entorno, desde la raíz del proyecto:

```powershell
C:\xampp\php\php.exe -S localhost:8000 router.php
```

Si PHP está en el PATH, puedes utilizar `php -S localhost:8000 router.php`. No abras los archivos HTML directamente desde el explorador de archivos.

| Página | Dirección local |
| --- | --- |
| Catálogo | http://localhost:8000/index.html |
| Cuenta de cliente | http://localhost:8000/cliente.html |
| Carrito | http://localhost:8000/carrito.html |
| Acceso administrativo | http://localhost:8000/login.html |
| Panel administrativo | http://localhost:8000/admin.html |

## API HTTP

Las operaciones que reciben un cuerpo utilizan `Content-Type: application/json`. Las operaciones protegidas que modifican datos requieren el encabezado `X-CSRF-Token` correspondiente a la sesión.

| Método | Endpoint | Acceso | Operación |
| --- | --- | --- | --- |
| GET | `/api/productos.php` | Público | Listar productos |
| GET | `/api/productos.php?id=N` | Público | Detalle de producto |
| GET | `/api/productos.php?admin=1` | Admin | Listar inventario |
| POST | `/api/productos.php` | Admin + CSRF | Crear producto |
| PUT | `/api/productos.php` | Admin + CSRF | Actualizar producto (ID en JSON) |
| DELETE | `/api/productos.php` | Admin + CSRF | Eliminar producto (ID en JSON) |
| GET | `/api/auth.php` | Público | Estado de sesión administrativa |
| POST | `/api/auth.php` | Público | Iniciar sesión administrativa |
| DELETE | `/api/auth.php` | Admin + CSRF | Cerrar sesión administrativa |
| GET | `/api/cliente.php` | Público | Estado de sesión del cliente |
| POST | `/api/cliente.php?accion=registro` | Público | Registrar cliente |
| POST | `/api/cliente.php?accion=login` | Público | Iniciar sesión del cliente |
| DELETE | `/api/cliente.php` | Cliente + CSRF | Cerrar sesión del cliente |
| GET | `/api/pedidos.php` | Admin | Historial de pedidos |
| GET | `/api/pedidos.php?id=N` | Admin | Detalles de un pedido |
| POST | `/api/pedidos.php` | Cliente + CSRF | Registrar pedido simulado |

Los controladores devuelven códigos HTTP acordes con el resultado: 200, 201, 400, 401, 403, 404, 405, 409, 415 o 500, según la operación.

## Despliegue en la nube

La aplicación se ejecuta en Render mediante el `Dockerfile` de la raíz. PostgreSQL se aloja en Neon.

1. Crear una base de datos en Neon y ejecutar los dos scripts de instalación indicados anteriormente.
2. Crear un Web Service en Render, conectar el repositorio y seleccionar la rama `main` y el runtime Docker.
3. Usar `./Dockerfile` como ruta del Dockerfile, con el directorio raíz sin modificar.
4. Configurar las seis variables de entorno con los valores reales de Neon; usar puerto `5432` y SSL `require`.
5. Desplegar. El contenedor instala `pdo_pgsql`, ejecuta Apache en el puerto `10000` y copia únicamente los archivos necesarios de la aplicación.
6. Crear el administrador en Neon mediante el procedimiento de hash y registrar los datos de demostración desde la interfaz.
7. Verificar el catálogo, autenticación, inventario, pedidos y restricciones de acceso desde la URL pública.

Apache sustituye al enrutador de desarrollo en producción. `docker/apache.conf` limita el acceso a archivos internos y `docker/admin-gate.php` comprueba la sesión antes de servir el panel administrativo.

**URL de producción:** https://licorera-web.onrender.com/

## Seguridad y alcance

- Contraseñas almacenadas mediante `password_hash()` y verificadas con `password_verify()`.
- Consultas preparadas con PDO y validación de entradas en el servidor.
- Sesiones independientes para clientes y administradores, con regeneración del identificador al autenticar.
- Protección CSRF para las operaciones correspondientes.
- Cálculo del total y validación de stock en el backend.
- La aplicación es una demostración académica, no una plataforma de comercio real ni una certificación de seguridad para producción comercial.

## Documentación

La entrega académica se complementa con el Manual del Programador y el Manual de Usuario. El primero describe la arquitectura, el modelo de datos, la API y el despliegue; el segundo explica las operaciones de ambos perfiles.

Las credenciales de prueba deben compartirse con el docente por un medio privado, nunca mediante este README ni mediante archivos de configuración incluidos en Git.

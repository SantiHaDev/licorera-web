
const API_CLIENTE = './api/cliente.php';

const formulario = document.getElementById('form-login');
const grupoNombre = document.getElementById('grupo-nombre');
const nombre = document.getElementById('nombre');
const correo = document.getElementById('correo');
const password = document.getElementById('password');
const mensaje = document.getElementById('mensaje-error');
const btnLogin = document.getElementById('btn-login');
const btnCambiar = document.getElementById('btn-cambiar-modo');
const btnCerrar = document.getElementById('btn-cerrar-sesion');
const cuentaActiva = document.getElementById('cuenta-activa');
const titulo = document.getElementById('titulo-cliente');

let modo = 'login';
let tokenCliente = '';

// Comunicación con la API mediante JSON.
async function solicitarCliente(url = API_CLIENTE, opciones = {}) {
    const respuesta = await fetch(url, opciones);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.error || 'Error en la solicitud');
    }

    return datos;
}

// Alternar entre registro e inicio de sesión.
function cambiarModo() {
    modo = modo === 'login' ? 'registro' : 'login';

    const registro = modo === 'registro';

    grupoNombre.hidden = !registro;
    nombre.required = registro;
    nombre.disabled = !registro;

    password.autocomplete = registro
        ? 'new-password'
        : 'current-password';

    titulo.textContent = registro
        ? 'Crear cuenta'
        : 'Iniciar sesión';

    btnLogin.textContent = titulo.textContent;

    btnCambiar.textContent = registro
        ? '¿Ya tienes cuenta? Inicia sesión'
        : '¿No tienes cuenta? Regístrate';

    mensaje.textContent = '';
}

// Consultar la sesión actual.
async function cargarSesionCliente() {
    const datos = await solicitarCliente();

    formulario.hidden = datos.autenticado;
    cuentaActiva.hidden = !datos.autenticado;

    tokenCliente = datos.csrf_token || '';

    if (datos.autenticado) {
        titulo.textContent = 'Mi cuenta';

        document.getElementById('saludo-cliente')
            .textContent = 'Hola, ' + datos.nombre;

        document.getElementById('correo-cliente')
            .textContent = datos.correo;
    } else {
        titulo.textContent = modo === 'registro'
            ? 'Crear cuenta'
            : 'Iniciar sesión';
    }
}

// Registrar o autenticar al cliente.
formulario.addEventListener('submit', async evento => {
    evento.preventDefault();

    mensaje.textContent = '';
    btnLogin.disabled = true;
    btnCambiar.disabled = true;

    const datos = {
        correo: correo.value.trim(),
        password: password.value
    };

    if (modo === 'registro') {
        datos.nombre = nombre.value.trim();
    }

    try {
        await solicitarCliente(
            API_CLIENTE + '?accion=' + modo,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(datos)
            }
        );

        formulario.reset();
        await cargarSesionCliente();

    } catch (error) {
        mensaje.textContent = error.message;
    } finally {
        btnLogin.disabled = false;
        btnCambiar.disabled = false;
    }
});

// Cerrar sesión del cliente.
btnCerrar.addEventListener('click', async () => {
    btnCerrar.disabled = true;
    mensaje.textContent = '';

    try {
        await solicitarCliente(API_CLIENTE, {
            method: 'DELETE',
            headers: {
                'X-CSRF-Token': tokenCliente
            }
        });

        if (modo === 'registro') {
            cambiarModo();
        }

        await cargarSesionCliente();

    } catch (error) {
        mensaje.textContent = error.message;
    } finally {
        btnCerrar.disabled = false;
    }
});

btnCambiar.addEventListener('click', cambiarModo);

document.addEventListener('DOMContentLoaded', async () => {
    nombre.disabled = true;

    try {
        await cargarSesionCliente();
        btnLogin.disabled = false;
    } catch (error) {
        mensaje.textContent = error.message;
    }
});

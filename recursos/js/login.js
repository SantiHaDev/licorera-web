// El acceso es únicamente para administradores ya registrados en el sistema.
(async function comprobarSesionAdmin() {
    try {
        const respuesta = await fetch('./api/auth.php', { cache: 'no-store' });
        const datos = await respuesta.json();

        if (respuesta.ok && datos.autenticado) {
            window.location.replace('./admin.html');
        }
    } catch (error) {
        console.error('No se pudo comprobar la sesión administrativa.', error);
    }
})();

const formulario = document.getElementById('form-login');
const mensajeError = document.getElementById('mensaje-error');
const botonLogin = document.getElementById('btn-login');

formulario.addEventListener('submit', async (event) => {

    event.preventDefault();

    const usuario = document.getElementById('usuario').value.trim();
    const password = document.getElementById('password').value;

    mensajeError.textContent = '';
    botonLogin.disabled = true;
    botonLogin.textContent = 'Validando administrador...';

    try {

        const respuesta = await fetch('./api/auth.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                usuario: usuario,
                password: password
            })
        });

        const datos = await respuesta.json();

        if (respuesta.ok && datos.autenticado) {
            window.location.href = './admin.html';
        } else {
            mensajeError.textContent =
                datos.error || 'No se pudo validar el acceso administrativo';
        }

    } catch (error) {

        console.error(error);

        mensajeError.textContent =
            'Error de comunicación con el servidor';

    }
});
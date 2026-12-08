// Funciones compartidas por el catálogo, el detalle de producto y el carrito.

// Escapa los textos que vienen de la base de datos antes de mostrarlos en HTML.
function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}


function imagenSegura(valor) {
    const defecto = 'recursos/img/botella-placeholder.svg';

    if (typeof valor !== 'string') {
        return defecto;
    }

    if (/^recursos\/img\/[\w.-]+\.(jpg|jpeg|png|webp|svg|gif)$/i.test(valor)) {
        return valor;
    }

    try {
        const url = new URL(valor);

        if (['http:', 'https:'].includes(url.protocol)) {
            return url.href;
        }
    } catch (error) {
        return defecto;
    }

    return defecto;
}


function formatoMoneda(valor) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(Number(valor) || 0);
}

// ---------- Carrito (se guarda en el navegador) ----------
const CLAVE_CARRITO = 'licorera_carrito';

function leerCarrito() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        return [];
    }
}

function guardarCarrito(carrito) {
    try {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    } catch (error) {
        console.error('No se pudo guardar el carrito.', error);
    }
    actualizarContadorCarrito();
}

// Suma la cantidad al producto sin superar las existencias. Devuelve la cantidad que quedó en el carrito.
function agregarAlCarrito(id, cantidad, stock) {
    const carrito = leerCarrito();
    const linea = carrito.find(item => item.id === id);
    const nueva = Math.min((linea ? linea.cantidad : 0) + cantidad, Number(stock) || 0);

    if (linea) {
        linea.cantidad = nueva;
    } else {
        carrito.push({ id: id, cantidad: nueva });
    }

    guardarCarrito(carrito);
    return nueva;
}

function actualizarContadorCarrito() {
    const unidades = leerCarrito().reduce((total, item) => total + (Number(item.cantidad) || 0), 0);

    document.querySelectorAll('.contador-carrito').forEach(contador => {
        contador.textContent = unidades;
    });
}

document.addEventListener('DOMContentLoaded', () => {
    actualizarContadorCarrito();

    const anio = document.getElementById('anio-actual');
    if (anio) anio.textContent = new Date().getFullYear();
});


// Sustituye las imágenes que no se pudieron cargar.
document.addEventListener('error', evento => {
    const imagen = evento.target;
    const defecto = 'recursos/img/botella-placeholder.svg';

    if (
        imagen instanceof HTMLImageElement &&
        imagen.getAttribute('src') !== defecto
    ) {
        imagen.src = defecto;
    }
}, true);


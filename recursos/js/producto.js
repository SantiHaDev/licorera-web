// Detalle de producto: consulta un solo producto en la API y lo muestra.
const contenedorDetalle = document.getElementById('detalle-producto');

function mostrarErrorDetalle(mensaje) {
    contenedorDetalle.innerHTML = `
        <div class="estado-vacio">
            <h2>${escaparHTML(mensaje)}</h2>
            <p><a class="enlace-texto" href="./index.html#catalogo">Volver al catálogo</a></p>
        </div>
    `;
}

function formatoFecha(valor) {
    const fecha = new Date(`${valor}T00:00:00`);
    return isNaN(fecha) ? valor : new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(fecha);
}

function renderizarDetalle(producto) {
    const stock = Number(producto.stock) || 0;
    const estado = obtenerEstadoStock(stock);
    const descripcion = String(producto.descripcion || '').trim();

    document.title = `${producto.nombre} | Licorera`;

    contenedorDetalle.innerHTML = `
        <article class="detalle-producto">
            <figure class="detalle-imagen">
                <img src="${escaparHTML(imagenSegura(producto.imagen_url))}" alt="${escaparHTML(producto.nombre)}"
                    onerror="this.onerror=null; this.src='recursos/img/botella-placeholder.svg';">
            </figure>

            <div class="detalle-info">
                <span class="categoria-label">${escaparHTML(producto.categoria)}</span>
                <h1 class="titulo-pagina">${escaparHTML(producto.nombre)}</h1>
                <p class="detalle-precio">${escaparHTML(formatoMoneda(producto.precio))}</p>
                <span class="badge ${estado.clase}">${estado.texto}</span>

                <p class="detalle-descripcion">${descripcion !== '' ? escaparHTML(descripcion) : 'Este producto aún no tiene una descripción registrada.'}</p>

                <dl class="detalle-datos">
                    <div><dt>Categoría</dt><dd>${escaparHTML(producto.categoria)}</dd></div>
                    <div><dt>Referencia</dt><dd>${escaparHTML(producto.lote)}</dd></div>
                    <div><dt>Existencias</dt><dd>${stock} und.</dd></div>
                    <div><dt>Ingreso al inventario</dt><dd>${escaparHTML(formatoFecha(producto.fecha_ingreso))}</dd></div>
                    ${producto.fecha_vencimiento ? `<div><dt>Vencimiento</dt><dd>${escaparHTML(formatoFecha(producto.fecha_vencimiento))}</dd></div>` : ''}
                </dl>

                <form class="detalle-compra" id="form-agregar">
                    <label for="detalle-cantidad">Cantidad</label>
                    <input type="number" id="detalle-cantidad" min="1" max="${stock}" value="1" ${stock <= 0 ? 'disabled' : ''}>
                    <button type="submit" class="boton-dorado" ${stock <= 0 ? 'disabled' : ''}>${stock <= 0 ? 'No disponible' : 'Agregar al carrito'}</button>
                </form>
                <p class="detalle-aviso" id="detalle-aviso" role="status"></p>
            </div>
        </article>
    `;

    document.getElementById('form-agregar').addEventListener('submit', evento => {
        evento.preventDefault();
        const cantidad = Math.max(parseInt(document.getElementById('detalle-cantidad').value, 10) || 1, 1);
        const enCarrito = agregarAlCarrito(Number(producto.id), cantidad, stock);
        document.getElementById('detalle-aviso').innerHTML = `Agregado. Tienes ${enCarrito} und. en el carrito. <a class="enlace-texto" href="./carrito.html">Ir al carrito</a>`;
    });
}

function obtenerEstadoStock(stock) {
    if (stock <= 0) {
        return { clase: 'badge-agotado', texto: 'No disponible' };
    }

    if (stock <= 5) {
        return { clase: 'badge-pocas', texto: 'Existencias limitadas' };
    }

    return { clase: 'badge-disponible', texto: 'En inventario' };
}

async function cargarDetalle() {
    const id = Number(new URLSearchParams(window.location.search).get('id'));

    if (!Number.isInteger(id) || id < 1) {
        mostrarErrorDetalle('El producto no es válido');
        return;
    }

    try {
        const respuesta = await fetch(`api/productos.php?id=${id}`, { cache: 'no-store' });

        if (respuesta.status === 404) {
            mostrarErrorDetalle('Este producto ya no está disponible');
            return;
        }
        if (!respuesta.ok) {
            throw new Error('Error al consultar el producto');
        }

        renderizarDetalle(await respuesta.json());
    } catch (error) {
        console.error(error);
        mostrarErrorDetalle('No se pudo cargar el producto');
    }
}

document.addEventListener('DOMContentLoaded', cargarDetalle);

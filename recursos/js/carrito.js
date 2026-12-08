// Carrito de compras: muestra los productos guardados, calcula el total y envía el pedido.
const contenedorLineas = document.getElementById('carrito-lineas');
const contenidoCarrito = document.getElementById('carrito-contenido');
const seccionRecibo = document.getElementById('recibo-seccion');
const formPedido = document.getElementById('form-pedido');
const errorPedido = document.getElementById('pedido-error');
let lineas = [];

// Une lo guardado en el carrito con los datos actuales de la base de datos.
async function cargarCarrito() {
    try {
        const respuesta = await fetch('api/productos.php', { cache: 'no-store' });

        if (!respuesta.ok) {
            throw new Error('Error al consultar el inventario');
        }

        const productos = await respuesta.json();
        lineas = [];

        leerCarrito().forEach(item => {
            const producto = productos.find(p => Number(p.id) === Number(item.id));
            const stock = producto ? Number(producto.stock) || 0 : 0;

            if (producto && stock > 0) {
                lineas.push({ producto: producto, cantidad: Math.min(Number(item.cantidad) || 1, stock) });
            }
        });

        guardarCarrito(lineas.map(linea => ({ id: Number(linea.producto.id), cantidad: linea.cantidad })));
        renderizarCarrito();
    } catch (error) {
        console.error(error);
        contenedorLineas.textContent = 'No se pudo cargar el carrito. Verifica la conexión con el servidor.';
    }
}

function totalCarrito() {
    return lineas.reduce((total, linea) => total + Number(linea.producto.precio) * linea.cantidad, 0);
}

function renderizarCarrito() {
    document.getElementById('carrito-total').textContent = formatoMoneda(totalCarrito());
    document.getElementById('pedido-enviar').disabled = lineas.length === 0;

    if (lineas.length === 0) {
        contenedorLineas.innerHTML = `
            <div class="estado-vacio">
                <h2>Tu carrito está vacío</h2>
                <p>Explora el catálogo y agrega los productos que quieras comprar.</p>
                <p><a class="enlace-texto" href="./index.html#catalogo">Ir al catálogo</a></p>
            </div>
        `;
        return;
    }

    contenedorLineas.innerHTML = '';

    lineas.forEach(linea => {
        const producto = linea.producto;
        const stock = Number(producto.stock) || 0;
        const articulo = document.createElement('article');
        articulo.className = 'linea-carrito';

        articulo.innerHTML = `
            
        <a class="linea-imagen" href="producto.html?id=${Number(producto.id)}">
            <img src="${escaparHTML(imagenSegura(producto.imagen_url))}" 
            alt="${escaparHTML(producto.nombre)}">
        </a>

            <div class="linea-info">
                <span class="categoria-label">${escaparHTML(producto.categoria)}</span>
                <h3><a href="producto.html?id=${Number(producto.id)}">${escaparHTML(producto.nombre)}</a></h3>
                <p>${escaparHTML(formatoMoneda(producto.precio))} c/u · ${stock} disponibles</p>
            </div>
            <div class="linea-cantidad" role="group" aria-label="Cantidad de ${escaparHTML(producto.nombre)}">
                <button type="button" data-accion="restar" data-id="${Number(producto.id)}" aria-label="Quitar una unidad">−</button>
                <span>${linea.cantidad}</span>
                <button type="button" data-accion="sumar" data-id="${Number(producto.id)}" aria-label="Agregar una unidad" ${linea.cantidad >= stock ? 'disabled' : ''}>+</button>
            </div>
            <strong class="linea-subtotal">${escaparHTML(formatoMoneda(Number(producto.precio) * linea.cantidad))}</strong>
            <button type="button" class="linea-quitar" data-accion="quitar" data-id="${Number(producto.id)}" aria-label="Quitar ${escaparHTML(producto.nombre)} del carrito">×</button>
        `;

        contenedorLineas.appendChild(articulo);
    });
}

contenedorLineas.addEventListener('click', evento => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;

    const id = Number(boton.dataset.id);
    const linea = lineas.find(item => Number(item.producto.id) === id);
    if (!linea) return;

    const stock = Number(linea.producto.stock) || 0;

    if (boton.dataset.accion === 'sumar') linea.cantidad = Math.min(linea.cantidad + 1, stock);
    if (boton.dataset.accion === 'restar') linea.cantidad -= 1;
    if (boton.dataset.accion === 'quitar') linea.cantidad = 0;

    lineas = lineas.filter(item => item.cantidad > 0);
    guardarCarrito(lineas.map(item => ({ id: Number(item.producto.id), cantidad: item.cantidad })));
    renderizarCarrito();
});

// ---------- Finalizar compra y recibo ----------
function mostrarRecibo(recibo) {
    const fecha = new Date(String(recibo.fecha).replace(' ', 'T'));
    const fechaTexto = isNaN(fecha) ? '' : new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeStyle: 'short' }).format(fecha);

    const filas = recibo.items.map(item => `
        <tr>
            <td><strong>${escaparHTML(item.producto)}</strong><small>${escaparHTML(item.categoria)} · ${escaparHTML(formatoMoneda(item.precio_unitario))} c/u</small></td>
            <td>${Number(item.cantidad)}</td>
            <td>${escaparHTML(formatoMoneda(item.subtotal))}</td>
        </tr>
    `).join('');

    seccionRecibo.innerHTML = `
        <div class="recibo recibo-pagina">
            <div class="recibo-marca">
                <span class="marca-simbolo" aria-hidden="true">L</span>
                <div><strong>LICORERA</strong><small>CATÁLOGO &amp; SELECCIÓN</small></div>
            </div>
            <div class="recibo-titulo">
                <span class="sobre-titulo">RECIBO DE COMPRA</span>
                <h2 id="titulo-recibo">${escaparHTML(recibo.numero)}</h2>
                <p>${escaparHTML(fechaTexto)}</p>
            </div>
            <dl class="recibo-datos">
                <div><dt>Comprador</dt><dd>${escaparHTML(recibo.comprador)}</dd></div>
                <div><dt>Método de pago</dt><dd>${escaparHTML(recibo.metodo_pago)}</dd></div>
            </dl>
            <table class="recibo-tabla">
                <thead><tr><th scope="col">Producto</th><th scope="col">Cant.</th><th scope="col">Valor</th></tr></thead>
                <tbody>${filas}</tbody>
            </table>
            <div class="recibo-total"><span>TOTAL</span><strong>${escaparHTML(formatoMoneda(recibo.total))}</strong></div>
            <p class="recibo-nota">Compra simulada: no se realizó ningún cobro real. Consume con responsabilidad; venta exclusiva a mayores de edad.</p>
        </div>
        <div class="recibo-acciones no-imprimir">
            <button type="button" class="boton-dorado" id="recibo-imprimir">Imprimir o guardar PDF</button>
            <a class="boton-secundario" href="./index.html#catalogo">Seguir comprando</a>
        </div>
    `;

    contenidoCarrito.hidden = true;
    document.querySelector('.encabezado-seccion').hidden = true;
    seccionRecibo.hidden = false;
    document.getElementById('recibo-imprimir').addEventListener('click', () => window.print());
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

formPedido.addEventListener('submit', async evento => {
    evento.preventDefault();
    errorPedido.textContent = '';

    const boton = document.getElementById('pedido-enviar');
    boton.disabled = true;

    
try {
    const cliente = await consultarSesionCompra();

    if (!cliente.autenticado) {
        errorPedido.textContent =
            'Debes iniciar sesión antes de finalizar la compra';
        return;
    }

    const respuesta = await fetch('api/pedidos.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': cliente.csrf_token
        },
            body: JSON.stringify({
                comprador: document.getElementById('pedido-comprador').value,
                metodo_pago: document.getElementById('pedido-pago').value,
                mayor_edad: document.getElementById('pedido-edad').checked,
                items: lineas.map(linea => ({ producto_id: Number(linea.producto.id), cantidad: linea.cantidad }))
            })
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            errorPedido.textContent = datos.error || 'No se pudo registrar el pedido';
            if (respuesta.status === 409 || respuesta.status === 404) cargarCarrito();
            return;
        }

        guardarCarrito([]);
        mostrarRecibo(datos);
    } catch (error) {
        console.error(error);
        errorPedido.textContent = 'No se pudo conectar con el servidor';
    } finally {
        boton.disabled = lineas.length === 0;
    }
});

document.addEventListener('DOMContentLoaded', cargarCarrito);


// Consultar la cuenta del cliente.
async function consultarSesionCompra() {
    const respuesta = await fetch('api/cliente.php', {
        cache: 'no-store'
    });

    if (!respuesta.ok) {
        throw new Error('No se pudo consultar la sesión');
    }

    const cliente = await respuesta.json();

    document.getElementById('pedido-comprador').value =
        cliente.autenticado ? cliente.nombre : '';

    return cliente;
}

document.addEventListener('DOMContentLoaded', () => {
    consultarSesionCompra().catch(error => {
        errorPedido.textContent = error.message;
    });
});


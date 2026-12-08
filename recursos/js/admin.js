// Panel administrativo: API PHP / PostgreSQL.
let inventario = [];
let csrfToken = '';
let temporizadorMensaje = null;

const tablaAdmin = document.getElementById('tabla-admin');
const formProducto = document.getElementById('form-producto');
const tituloForm = document.getElementById('titulo-form');
const btnCancelar = document.getElementById('btn-cancelar');
const btnGuardar = document.getElementById('btn-guardar');
const mensajeAdmin = document.getElementById('mensaje-admin');

const formatoMoneda = (valor) => new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', minimumFractionDigits: 0
}).format(Number(valor) || 0);

async function verificarSesion() {
    try {
        const respuesta = await fetch('./api/auth.php', { cache: 'no-store' });
        const datos = await respuesta.json();
        if (!respuesta.ok || !datos.autenticado || !datos.csrf_token) {
            window.location.replace('./login.html');
            return false;
        }
        csrfToken = datos.csrf_token;
        return true;
    } catch (error) {
        console.error(error);
        mostrarMensaje('No se pudo comprobar la sesión. Revisa la conexión con el servidor.', true);
        return false;
    }
}

async function solicitud(url, metodo = 'GET', cuerpo) {
    const opciones = { method: metodo, cache: 'no-store' };
    if (metodo !== 'GET') {
        opciones.headers = { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken };
        if (cuerpo !== undefined) opciones.body = JSON.stringify(cuerpo);
    }
    const respuesta = await fetch(url, opciones);
    let datos;
    try { datos = await respuesta.json(); }
    catch { throw new Error('El servidor devolvió una respuesta que no se pudo leer.'); }
    if (respuesta.status === 401 || respuesta.status === 403) {
        window.location.replace('./login.html');
        throw new Error('La sesión terminó. Inicia sesión nuevamente.');
    }
    if (!respuesta.ok) throw new Error(datos.error || 'No se pudo completar la solicitud.');
    return datos;
}

function mostrarMensaje(texto, esError = false) {
    if (!mensajeAdmin) return;
    clearTimeout(temporizadorMensaje);
    mensajeAdmin.textContent = texto;
    mensajeAdmin.classList.toggle('error', esError);
    mensajeAdmin.classList.add('visible');
    temporizadorMensaje = setTimeout(() => mensajeAdmin.classList.remove('visible'), 5000);
}

function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[caracter]);
}

function imagenSegura(valor) {
    const defecto = './recursos/img/botella-placeholder.svg';
    if (typeof valor === 'string' && valor.startsWith('recursos/img/')) return './' + valor;
    try {
        const url = new URL(valor);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : defecto;
    } catch { return defecto; }
}

function actualizarResumen() {
    const unidades = inventario.reduce((total, producto) => total + (Number(producto.stock) || 0), 0);
    const agotados = inventario.filter(producto => (Number(producto.stock) || 0) <= 0).length;
    document.getElementById('total-referencias').textContent = inventario.length;
    document.getElementById('total-unidades').textContent = unidades.toLocaleString('es-CO');
    document.getElementById('total-agotados').textContent = agotados;
}

async function cargarInventario() {
    const datos = await solicitud('./api/productos.php?admin=1');
    inventario = datos.map(producto => ({ ...producto, id: Number(producto.id) }));
    actualizarResumen();
    renderizarTabla();
}

function renderizarTabla() {
    tablaAdmin.innerHTML = '';
    if (inventario.length === 0) {
        tablaAdmin.innerHTML = '<tr><td colspan="7" class="tabla-cargando">Todavía no hay productos registrados. Agrega la primera referencia desde el formulario.</td></tr>';
        return;
    }

    const inventarioOrdenado = [...inventario].sort((a, b) => {
        const categoria = String(a.categoria || '').localeCompare(String(b.categoria || ''), 'es');
        return categoria !== 0 ? categoria : String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es');
    });

    inventarioOrdenado.forEach(producto => {
        const cantidad = Number(producto.stock) || 0;
        let badge;
        if (cantidad <= 0) badge = '<span class="badge badge-agotado">Agotado</span>';
        else if (cantidad <= 5) badge = '<span class="badge badge-pocas">Pocas unidades</span>';
        else badge = '<span class="badge badge-disponible">Disponible</span>';

        const fila = document.createElement('tr');
        const imagen = escaparHTML(imagenSegura(producto.imagen_url));
        const vencimiento = producto.fecha_vencimiento
            ? new Date(producto.fecha_vencimiento + 'T00:00:00').toLocaleDateString('es-CO')
            : 'No aplica';

        fila.innerHTML = `
            <td><div class="producto-celda"><img src="${imagen}" class="img-miniatura" alt=""><strong>${escaparHTML(producto.nombre)}</strong></div></td>
            <td>${escaparHTML(producto.categoria)}<br><small>Ref.: ${escaparHTML(producto.lote)}</small></td>
            <td class="precio-tabla">${escaparHTML(formatoMoneda(producto.precio))}</td>
            <td><strong>${cantidad.toLocaleString('es-CO')}</strong></td>
            <td>${escaparHTML(vencimiento)}</td>
            <td>${badge}</td>
            <td>
                <button class="btn btn-accion btn-editar" type="button" aria-label="Editar ${escaparHTML(producto.nombre)}" data-accion="editar" data-id="${producto.id}">✎</button>
                <button class="btn btn-accion btn-eliminar" type="button" aria-label="Eliminar ${escaparHTML(producto.nombre)}" data-accion="eliminar" data-id="${producto.id}">×</button>
            </td>`;
        const imagenElemento = fila.querySelector('img');
        imagenElemento.addEventListener('error', () => { imagenElemento.src = './recursos/img/botella-placeholder.svg'; });
        tablaAdmin.appendChild(fila);
    });
}

function resetearFormulario() {
    formProducto.reset();
    document.getElementById('producto-id').value = '';
    tituloForm.textContent = 'Registrar producto';
    btnGuardar.innerHTML = 'Guardar producto <span aria-hidden="true">→</span>';
    btnCancelar.hidden = true;
}

function prepararEdicion(id) {
    const producto = inventario.find(item => item.id === Number(id));
    if (!producto) return;
    document.getElementById('producto-id').value = producto.id;
    document.getElementById('nombre').value = producto.nombre || '';
    document.getElementById('descripcion').value = producto.descripcion || '';
    document.getElementById('categoria').value = producto.categoria || 'Otros';
    document.getElementById('lote').value = producto.lote || '';
    document.getElementById('precio').value = producto.precio || 0;
    document.getElementById('stock').value = producto.stock || 0;
    document.getElementById('fecha_vencimiento').value = producto.fecha_vencimiento || '';
    document.getElementById('imagen_url').value = producto.imagen_url || '';
    tituloForm.textContent = 'Editar producto';
    btnGuardar.innerHTML = 'Actualizar producto <span aria-hidden="true">✓</span>';
    btnCancelar.hidden = false;
    document.querySelector('.formulario-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('nombre').focus({ preventScroll: true });
}

async function eliminarProducto(id) {
    const producto = inventario.find(item => item.id === Number(id));
    if (!producto) return;
    if (!confirm(`¿Eliminar el producto "${producto.nombre}" (referencia: ${producto.lote})?`)) return;
    try {
        await solicitud('./api/productos.php', 'DELETE', { id: Number(id) });
        if (Number(document.getElementById('producto-id').value) === Number(id)) resetearFormulario();
        await cargarInventario();
        mostrarMensaje('Producto eliminado. El inventario ya está actualizado.');
    } catch (error) {
        console.error(error);
        mostrarMensaje(error.message, true);
    }
}

formProducto.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const id = document.getElementById('producto-id').value;
    const esEdicion = id !== '';
    const producto = {
        nombre: document.getElementById('nombre').value.trim(),
        descripcion: document.getElementById('descripcion').value.trim(),
        categoria: document.getElementById('categoria').value,
        lote: document.getElementById('lote').value.trim(),
        precio: document.getElementById('precio').value,
        stock: Number(document.getElementById('stock').value),
        fecha_vencimiento: document.getElementById('fecha_vencimiento').value || null,
        imagen_url: document.getElementById('imagen_url').value.trim()
    };
    if (esEdicion) producto.id = Number(id);

    btnGuardar.disabled = true;
    btnGuardar.textContent = esEdicion ? 'Actualizando...' : 'Guardando...';
    try {
        await solicitud('./api/productos.php', esEdicion ? 'PUT' : 'POST', producto);
        // Después de guardar, se vuelve a consultar PostgreSQL y se pinta la tabla sin recargar la página.
        await cargarInventario();
        resetearFormulario();
        mostrarMensaje(esEdicion
            ? 'Producto actualizado correctamente. La tabla de inventario ya muestra los nuevos datos.'
            : 'Producto registrado correctamente. El inventario ya está actualizado.');
    } catch (error) {
        console.error(error);
        mostrarMensaje(error.message, true);
    } finally {
        btnGuardar.disabled = false;
        if (!document.getElementById('producto-id').value) {
            btnGuardar.innerHTML = 'Guardar producto <span aria-hidden="true">→</span>';
        }
    }
});

btnCancelar.addEventListener('click', resetearFormulario);
tablaAdmin.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;
    const id = Number(boton.dataset.id);
    if (boton.dataset.accion === 'editar') prepararEdicion(id);
    if (boton.dataset.accion === 'eliminar') eliminarProducto(id);
});

document.getElementById('btn-cerrar-sesion').addEventListener('click', async () => {
    try {
        await solicitud('./api/auth.php', 'DELETE');
        window.location.replace('./login.html');
    } catch (error) {
        console.error(error);
        mostrarMensaje(error.message, true);
    }
});


document.addEventListener('DOMContentLoaded', async () => {
    if (!await verificarSesion()) return;

    cargarPedidos();

    try {
        await cargarInventario();
    } catch (error) {
        console.error(error);
        mostrarMensaje('No se pudo cargar el inventario: ' + error.message, true);
        tablaAdmin.innerHTML = '<tr><td colspan="7" class="tabla-cargando">No se pudo cargar el inventario. Revisa la conexión con la base de datos.</td></tr>';
    }
});





// Actualización automática del inventario.
let actualizandoInventario = false;

async function actualizarInventarioAutomatico() {
    if (actualizandoInventario || !csrfToken || btnGuardar.disabled) {
        return;
    }

    actualizandoInventario = true;

    try {
        await cargarInventario();
    } catch (error) {
        console.error('Error al actualizar inventario:', error);
    } finally {
        actualizandoInventario = false;
    }
}

// Actualizar cada 5 segundos.
setInterval(actualizarInventarioAutomatico, 5000);

// Actualizar al regresar a la ventana.
window.addEventListener('focus', actualizarInventarioAutomatico);

document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        actualizarInventarioAutomatico();
    }
});


// Consultar el inventario cada 5 segundos.
setInterval(actualizarInventarioAutomatico, 5000);

// Actualizar al regresar a la pestaña.
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        actualizarInventarioAutomatico();
    }
});


// Gestión administrativa de pedidos.
const tablaPedidos = document.getElementById('tabla-pedidos');
const tablaDetalle = document.getElementById('tabla-detalle-pedido');
const panelDetalle = document.getElementById('panel-detalle-pedido');

async function cargarPedidos() {
    try {
        const pedidos = await solicitud('./api/pedidos.php');

        if (pedidos.length === 0) {
            tablaPedidos.innerHTML = `
                <tr>
                    <td colspan="7" class="tabla-cargando">
                        No hay pedidos registrados.
                    </td>
                </tr>`;
            return;
        }

        tablaPedidos.innerHTML = pedidos.map(pedido => `
            <tr>
                <td>#${Number(pedido.id)}</td>
                <td>${escaparHTML(pedido.comprador)}</td>
                <td>${escaparHTML(String(pedido.fecha).slice(0, 19))}</td>
                <td>${escaparHTML(pedido.metodo_pago)}</td>
                <td>${Number(pedido.unidades)}</td>
                <td class="precio-tabla">
                    ${formatoMoneda(pedido.total)}
                </td>
                <td>
                    <button type="button" class="btn btn-editar"
                            data-pedido="${Number(pedido.id)}">
                        Ver detalle
                    </button>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error(error);

        tablaPedidos.innerHTML = `
            <tr>
                <td colspan="7" class="tabla-cargando">
                    No se pudieron cargar los pedidos.
                </td>
            </tr>`;
    }
}

async function cargarDetallePedido(id) {
    try {
        const detalle = await solicitud(
            './api/pedidos.php?id=' + encodeURIComponent(id)
        );

        document.getElementById('titulo-detalle-pedido')
            .textContent = 'Detalle del pedido #' + id;

        tablaDetalle.innerHTML = detalle.map(producto => `
            <tr>
                <td>${escaparHTML(producto.producto_nombre)}</td>
                <td>${escaparHTML(producto.categoria)}</td>
                <td>${escaparHTML(producto.lote)}</td>
                <td>${formatoMoneda(producto.precio_unitario)}</td>
                <td>${Number(producto.cantidad)}</td>
                <td class="precio-tabla">
                    ${formatoMoneda(producto.subtotal)}
                </td>
            </tr>
        `).join('');

        panelDetalle.hidden = false;

        panelDetalle.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}

tablaPedidos.addEventListener('click', evento => {
    const boton = evento.target.closest('button[data-pedido]');

    if (boton) {
        cargarDetallePedido(Number(boton.dataset.pedido));
    }
});

document.getElementById('btn-actualizar-pedidos')
    .addEventListener('click', cargarPedidos);

document.getElementById('btn-cerrar-detalle')
    .addEventListener('click', () => {
        panelDetalle.hidden = true;
    });


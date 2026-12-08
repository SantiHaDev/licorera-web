// Catálogo público: consulta los productos guardados en PostgreSQL.
let productos = [];

// Referencias a los elementos de la página.
const contenedorCatalogo = document.getElementById('catalogo-cliente');
const inputBuscador = document.getElementById('buscador');
const selectCategoria = document.getElementById('filtro-categoria');
const totalProductos = document.getElementById('total-productos');

async function cargarProductos() {
    try {
        const respuesta = await fetch('api/productos.php', { cache: 'no-store' });

        if (!respuesta.ok) {
            throw new Error('Error al consultar el inventario');
        }

        productos = await respuesta.json();
        cargarCategorias();
        filtrarCatalogo();
    } catch (error) {
        console.error(error);
        contenedorCatalogo.textContent = 'No se pudo cargar el catálogo. Verifica la conexión con el servidor.';
        totalProductos.textContent = 'Catálogo no disponible';
    }
}

// Carga en el filtro las categorías que realmente existen en el inventario.
function cargarCategorias() {
    const categorias = [];

    productos.forEach(producto => {
        const categoria = String(producto.categoria || '').trim();

        if (categoria !== '' && !categorias.includes(categoria)) {
            categorias.push(categoria);
        }
    });

    categorias.sort();
    const categoriaActual = selectCategoria.value;
    selectCategoria.innerHTML = '<option value="Todas">Todas las categorías</option>';

    categorias.forEach(categoria => {
        const opcion = document.createElement('option');
        opcion.value = categoria;
        opcion.textContent = categoria;
        selectCategoria.appendChild(opcion);
    });

    if (categorias.includes(categoriaActual)) {
        selectCategoria.value = categoriaActual;
    }
}

function obtenerEstadoStock(stock) {
    const cantidad = Number(stock) || 0;

    if (cantidad <= 0) {
        return { clase: 'badge-agotado', texto: 'No disponible' };
    }

    if (cantidad <= 5) {
        return { clase: 'badge-pocas', texto: 'Existencias limitadas' };
    }

    return { clase: 'badge-disponible', texto: 'En inventario' };
}

function renderizarProductos(listaProductos) {
    contenedorCatalogo.innerHTML = '';
    totalProductos.textContent = `${listaProductos.length} referencia(s)`;

    if (listaProductos.length === 0) {
        contenedorCatalogo.innerHTML = `
            <div class="estado-vacio">
                <h2>No encontramos referencias</h2>
                <p>Prueba con otra búsqueda o selecciona una categoría diferente.</p>
            </div>
        `;
        return;
    }

    listaProductos.forEach(producto => {
        const estado = obtenerEstadoStock(producto.stock);
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tarjeta-producto';

        tarjeta.innerHTML = `
            <div class="badge-contenedor">
                <span class="badge ${estado.clase}">${estado.texto}</span>
            </div>
            <a class="tarjeta-img-contenedor" href="producto.html?id=${Number(producto.id)}" aria-label="Ver detalle de ${escaparHTML(producto.nombre)}">
                <img
                    src="${escaparHTML(imagenSegura(producto.imagen_url))}"
                    alt="${escaparHTML(producto.nombre)}"
                    loading="lazy"
                    onerror="this.onerror=null; this.src='recursos/img/botella-placeholder.svg';"
                >
            </a>
            <div class="tarjeta-cuerpo">
                <div>
                    <span class="categoria-label">${escaparHTML(producto.categoria)}</span>
                    <h3 class="tarjeta-titulo"><a href="producto.html?id=${Number(producto.id)}">${escaparHTML(producto.nombre)}</a></h3>
                    <p class="tarjeta-detalles">Referencia de inventario: ${escaparHTML(producto.lote)}</p>
                </div>
                <div class="precio-contenedor">
                    <span class="precio">${escaparHTML(formatoMoneda(producto.precio))}</span>
                    <span class="stock">${Number(producto.stock) || 0} und.</span>
                </div>
                <button type="button" class="boton-comprar" data-id="${Number(producto.id)}" ${(Number(producto.stock) || 0) <= 0 ? 'disabled' : ''}>
                    ${(Number(producto.stock) || 0) <= 0 ? 'No disponible' : 'Agregar al carrito'}
                </button>
            </div>
        `;

        contenedorCatalogo.appendChild(tarjeta);
    });
}

function filtrarCatalogo() {
    const textoBusqueda = inputBuscador.value.toLowerCase().trim();
    const categoriaSeleccionada = selectCategoria.value;

    const productosFiltrados = productos.filter(producto => {
        const nombre = String(producto.nombre || '').toLowerCase();
        const categoria = String(producto.categoria || '');
        const coincideNombre = nombre.includes(textoBusqueda);
        const coincideCategoria = categoriaSeleccionada === 'Todas' || categoria === categoriaSeleccionada;

        return coincideNombre && coincideCategoria;
    });

    renderizarProductos(productosFiltrados);
}

// Agrega el producto al carrito desde la tarjeta del catálogo.
contenedorCatalogo.addEventListener('click', evento => {
    const boton = evento.target.closest('.boton-comprar');
    if (!boton || boton.disabled) return;

    const id = Number(boton.dataset.id);
    const producto = productos.find(item => Number(item.id) === id);
    if (!producto) return;

    const cantidad = agregarAlCarrito(id, 1, producto.stock);
    boton.textContent = `En el carrito (${cantidad})`;
});

inputBuscador.addEventListener('input', filtrarCatalogo);
selectCategoria.addEventListener('change', filtrarCatalogo);
document.addEventListener('DOMContentLoaded', cargarProductos);

// El catálogo se actualiza solo: cada 20 segundos y al volver a la pestaña.
setInterval(cargarProductos, 20000);
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) cargarProductos();
});

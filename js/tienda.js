// Catálogo público: datos de PostgreSQL.
let productos = [];

async function cargarProductos() {
    try {
        const respuesta = await fetch('api/productos.php', { cache: 'no-store' });
        if (!respuesta.ok) throw new Error('Error al consultar los productos');
        productos = await respuesta.json();
        filtrarCatalogo();
    } catch (error) {
        console.error(error);
        contenedorCatalogo.textContent = 'No se pudieron cargar los productos.';
    }
}

// Escapar texto y atributos para evitar XSS en las plantillas HTML.
function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[caracter]);
}

function imagenSegura(valor) {
    const defecto = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400';
    try {
        const url = new URL(valor);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : defecto;
    } catch {
        return defecto;
    }
}

// Referencias al DOM
const contenedorCatalogo = document.getElementById('catalogo-cliente');
const inputBuscador = document.getElementById('buscador');
const selectCategoria = document.getElementById('filtro-categoria');

/**
 * Función que formatea números a moneda local (COP)
 */
const formatoMoneda = (valor) => {
    return new Intl.NumberFormat('es-CO', { 
        style: 'currency', 
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(valor);
};

/**
 * Función encargada de dibujar las tarjetas en el HTML
 */
function renderizarProductos(productos) {
    // Limpiar el contenedor antes de dibujar
    contenedorCatalogo.innerHTML = '';

    // Validación si no hay productos (Ej: filtro de búsqueda sin resultados)
    if (productos.length === 0) {
        contenedorCatalogo.innerHTML = `
            <div class="estado-vacio">
                <h2>😕 No encontramos productos</h2>
                <p>Intenta con otros términos de búsqueda o selecciona otra categoría.</p>
            </div>
        `;
        return;
    }

    // Recorrer el arreglo de productos y crear el HTML dinámico
    productos.forEach(p => {
        // Lógica de Negocio: Etiquetas visuales según frescura
        let badgeClase = 'badge-fresco';
        let textoEstado = `Fresco (${p.dias_para_vencer} días)`;

        // Si le quedan 3 o menos días, mostramos alerta
        if (p.dias_para_vencer <= 3) {
            badgeClase = 'badge-alerta';
            textoEstado = `¡Consumo rápido! (${p.dias_para_vencer} días)`;
        }

        // Crear el elemento artículo
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tarjeta-producto';

        // Estructura interna de la tarjeta
        tarjeta.innerHTML = `
            <div class="badge-contenedor">
                <span class="badge ${badgeClase}">${escaparHTML(textoEstado)}</span>
            </div>
            <div class="tarjeta-img-contenedor">
                <img src="${escaparHTML(imagenSegura(p.imagen_url))}" alt="${escaparHTML(p.nombre)}" loading="lazy">
            </div>
            <div class="tarjeta-cuerpo">
                <div>
                    <span class="categoria-label">${escaparHTML(p.categoria)}</span>
                    <h3 class="tarjeta-titulo">${escaparHTML(p.nombre)}</h3>
                    <div class="tarjeta-detalles">
                        Lote: <strong>${escaparHTML(p.lote)}</strong><br>
                        Vence: ${escaparHTML(p.fecha_vencimiento)}
                    </div>
                </div>
                <div class="precio-contenedor">
                    <span class="precio">${escaparHTML(formatoMoneda(p.precio))}</span>
                    <span class="stock">${escaparHTML(p.stock)} und.</span>
                </div>
            </div>
        `;

        // Añadir al DOM
        contenedorCatalogo.appendChild(tarjeta);
    });
}

/**
 * Función que lee los valores de los inputs y filtra el array original
 */
function filtrarCatalogo() {
    // Convertir la búsqueda a minúsculas para comparar fácilmente
    const textoBusqueda = inputBuscador.value.toLowerCase().trim();
    const categoriaSeleccionada = selectCategoria.value;

    const productosFiltrados = productos.filter(p => {
        const coincideNombre = p.nombre.toLowerCase().includes(textoBusqueda);
        const coincideCategoria = (categoriaSeleccionada === 'Todas') || (p.categoria === categoriaSeleccionada);

        // Ambas condiciones deben cumplirse para que el producto pase el filtro
        return coincideNombre && coincideCategoria;
    });

    // Enviar a renderizar solo los filtrados
    renderizarProductos(productosFiltrados);
}

// =================================================================
// EVENTOS DE ESCUCHA (LISTENERS)
// =================================================================

// Escuchar cada vez que se teclea en el buscador
inputBuscador.addEventListener('input', filtrarCatalogo);

// Escuchar cada vez que cambia el select de categorías
selectCategoria.addEventListener('change', filtrarCatalogo);

// Cargar productos vigentes desde el servidor.
document.addEventListener('DOMContentLoaded', cargarProductos);


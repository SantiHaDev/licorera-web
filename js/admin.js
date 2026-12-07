// Panel administrativo: API PHP / PostgreSQL.
let inventario = [];
let csrfToken = '';

async function verificarSesion() {
    try {
        const respuesta = await fetch('api/auth.php', { cache: 'no-store' });
        const datos = await respuesta.json();
        if (!respuesta.ok || !datos.autenticado || !datos.csrf_token) {
            window.location.replace('login.html');
            return false;
        }
        csrfToken = datos.csrf_token;
        return true;
    } catch (error) {
        console.error(error);
        window.location.replace('login.html');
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
    if (respuesta.status === 403) {
        window.location.replace('login.html');
        throw new Error('Sesión no autorizada. Inicia sesión nuevamente.');
    }
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.error || 'Error en la solicitud');
    return datos;
}

async function cargarInventario() {
    try {
        const datos = await solicitud('api/productos.php?admin=1');
        inventario = datos.map(p => ({ ...p, id: Number(p.id) }));
        renderizarTabla();
    } catch (error) {
        console.error(error);
        alert('No se pudo cargar el inventario: ' + error.message);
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
const tablaAdmin = document.getElementById('tabla-admin');
const formProducto = document.getElementById('form-producto');
const tituloForm = document.getElementById('titulo-form');
const btnCancelar = document.getElementById('btn-cancelar');

// Función para calcular los días de diferencia de forma segura
function calcularDiasRestantes(fechaVencimientoStr) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const fechaVenc = new Date(fechaVencimientoStr + 'T00:00:00'); // Evitar desfase horario
    fechaVenc.setHours(0, 0, 0, 0);

    const diferenciaMs = fechaVenc.getTime() - hoy.getTime();
    return Math.ceil(diferenciaMs / (1000 * 60 * 60 * 24));
}

// Formateador de moneda
const formatoMoneda = (valor) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(valor);

// 2. READ (Leer y Renderizar Tabla)
function renderizarTabla() {
    tablaAdmin.innerHTML = '';

    if (inventario.length === 0) {
        tablaAdmin.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem;">No hay productos registrados en el inventario.</td></tr>`;
        return;
    }

    // Ordenar por fecha de vencimiento (los más próximos arriba)
    const inventarioOrdenado = [...inventario].sort((a, b) => new Date(a.fecha_vencimiento) - new Date(b.fecha_vencimiento));

    inventarioOrdenado.forEach(p => {
        const dias = Number(p.dias_para_vencer);

        // Lógica de Badges (Estados)
        let badge = '';
        if (p.stock <= 0) {
            badge = `<span class="badge badge-agotado">Agotado</span>`;
        } else if (dias < 0) {
            badge = `<span class="badge badge-vencido">Vencido (${Math.abs(dias)}d)</span>`;
        } else if (dias <= 3) {
            badge = `<span class="badge badge-alerta">Por vencer (${dias}d)</span>`;
        } else {
            badge = `<span class="badge badge-fresco">Vigente (${dias}d)</span>`;
        }

        // Imagen por defecto si no hay url
        const imgUrl = imagenSegura(p.imagen_url);

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="display:flex; align-items:center;">
                    <img src="${escaparHTML(imgUrl)}" class="img-miniatura" alt="${escaparHTML(p.nombre)}">
                    <strong>${escaparHTML(p.nombre)}</strong>
                </div>
            </td>
            <td>${escaparHTML(p.categoria)}<br><small style="color:#666;">Lote: ${escaparHTML(p.lote)}</small></td>
            <td style="font-weight:600; color:var(--verde-primario);">${escaparHTML(formatoMoneda(p.precio))}</td>
            <td>${p.stock > 0 ? Number(p.stock) : '<strong style="color:var(--peligro)">0</strong>'}</td>
            <td>${escaparHTML(p.fecha_vencimiento)}</td>
            <td>${badge}</td>
            <td>
                <button class="btn btn-accion btn-editar" onclick="prepararEdicion(${Number(p.id)})">✏️</button>
                <button class="btn btn-accion btn-peligro" onclick="eliminarProducto(${Number(p.id)})">🗑️</button>
            </td>
        `;
        tablaAdmin.appendChild(tr);
    });
}

// 3. CREATE / UPDATE (Guardar formulario)
formProducto.addEventListener('submit', async (e) => {
    e.preventDefault();
    const idField = document.getElementById('producto-id').value;
    const productoNuevo = {
        nombre: document.getElementById('nombre').value,
        categoria: document.getElementById('categoria').value,
        lote: document.getElementById('lote').value,
        precio: document.getElementById('precio').value,
        stock: Number(document.getElementById('stock').value),
        fecha_vencimiento: document.getElementById('fecha_vencimiento').value,
        imagen_url: document.getElementById('imagen_url').value
    };
    if (idField) productoNuevo.id = Number(idField);
    const btnGuardar = document.getElementById('btn-guardar');
    btnGuardar.disabled = true;
    try {
        await solicitud('api/productos.php', idField ? 'PUT' : 'POST', productoNuevo);
        resetearFormulario();
        await cargarInventario();
    } catch (error) {
        console.error(error);
        alert(error.message);
    } finally {
        btnGuardar.disabled = false;
    }
});

// 4. Preparar formulario para UPDATE
window.prepararEdicion = (id) => {
    const producto = inventario.find(p => p.id === Number(id));
    if (!producto) return;

    document.getElementById('producto-id').value = producto.id;
    document.getElementById('nombre').value = producto.nombre;
    document.getElementById('categoria').value = producto.categoria;
    document.getElementById('lote').value = producto.lote;
    document.getElementById('precio').value = producto.precio;
    document.getElementById('stock').value = producto.stock;
    document.getElementById('fecha_vencimiento').value = producto.fecha_vencimiento;
    document.getElementById('imagen_url').value = producto.imagen_url || '';

    tituloForm.textContent = `✏️ Editando: ${producto.nombre}`;
    btnCancelar.style.display = 'block';

    // Hacer scroll hacia arriba en móvil
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 5. DELETE (Eliminar producto)
window.eliminarProducto = async (id) => {
    const producto = inventario.find(p => p.id === Number(id));
    if (!producto) return;
    if (!confirm(`⚠️ ¿Estás seguro de que deseas eliminar permanentemente el producto:\n"${producto.nombre}" (Lote: ${producto.lote})?`)) return;
    try {
        await solicitud('api/productos.php', 'DELETE', { id: Number(id) });
        if (document.getElementById('producto-id').value == id) resetearFormulario();
        await cargarInventario();
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
};

// Limpiar el formulario
function resetearFormulario() {
    formProducto.reset();
    document.getElementById('producto-id').value = '';
    tituloForm.textContent = '➕ Registrar Producto';
    btnCancelar.style.display = 'none';
}

btnCancelar.addEventListener('click', resetearFormulario);

// Verificar la sesión antes de cargar el inventario.
document.addEventListener('DOMContentLoaded', async () => {
    if (await verificarSesion()) await cargarInventario();
});

const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');
btnCerrarSesion.addEventListener('click', async () => {
    try {
        await solicitud('api/auth.php', 'DELETE');
        window.location.replace('login.html');
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});


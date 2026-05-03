const BASE = 'https://localhost:7094/api';

const auth = {
  guardar(token) { localStorage.setItem('tm_token', token); },
  token() { return localStorage.getItem('tm_token'); },
  cerrar() {
    localStorage.removeItem('tm_token');
    localStorage.removeItem('tm_usuario');
  },
  activo() { return !!this.token(); },
  guardarUsuario(u) { localStorage.setItem('tm_usuario', JSON.stringify(u)); },
  usuario() {
    try { return JSON.parse(localStorage.getItem('tm_usuario')); }
    catch { return null; }
  }
};

// fetch wrapper con manejo de auth y errores
async function pedido(metodo, ruta, cuerpo) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth.token()) headers['Authorization'] = `Bearer ${auth.token()}`;

  const resp = await fetch(BASE + ruta, {
    method: metodo,
    headers,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined
  });

  if (resp.status === 401) {
    auth.cerrar();
    window.location.href = '/pages/login.html';
    return;
  }

  if (!resp.ok) {
    let msg = 'Error en la solicitud';
    try {
      const d = await resp.json();
      msg = d.Mensaje || d.message || msg;
    } catch {}
    throw new Error(msg);
  }

  if (resp.status === 204) return null;
  return resp.json();
}

const tutores = {
  listar: () => pedido('GET', '/ControladorTutor'),
  buscar(filtros) {
    const params = new URLSearchParams();
    Object.entries(filtros).forEach(([k, v]) => {
      if (v !== '' && v != null) params.append(k, v);
    });
    return pedido('GET', '/ControladorTutor/buscar?' + params.toString());
  },
  obtener: (id) => pedido('GET', `/ControladorTutor/${id}`),
  crear: (datos) => pedido('POST', '/ControladorTutor', datos),
  actualizar: (id, datos) => pedido('PUT', `/ControladorTutor/${id}`, datos),
  cambiarEstado: (id) => pedido('PATCH', `/ControladorTutor/${id}/cambiar-estado`)
};

const ofertas = {
  listar: () => pedido('GET', '/ControladorOferta'),
  obtener: (id) => pedido('GET', `/ControladorOferta/${id}`),
  crear: (datos) => pedido('POST', '/ControladorOferta', datos),
  actualizar: (id, datos) => pedido('PUT', `/ControladorOferta/${id}`, datos),
  cambiarEstado: (id) => pedido('PATCH', `/ControladorOferta/${id}/cambiar-estado`)
};

const reservas = {
  obtener: (id) => pedido('GET', `/ControladorReserva/${id}`),
  misReservas: () => pedido('GET', '/ControladorReserva/mis-reservas'),
  crear: (datos) => pedido('POST', '/ControladorReserva', datos),
  aceptar: (id) => pedido('PATCH', `/ControladorReserva/${id}/aceptar`),
  rechazar: (id) => pedido('PATCH', `/ControladorReserva/${id}/rechazar`),
  completar: (id) => pedido('PATCH', `/ControladorReserva/${id}/completar`),
  cancelar: (id) => pedido('PATCH', `/ControladorReserva/${id}/cancelar`)
};

const disponibilidad = {
  porTutor: (idTutor) => pedido('GET', `/ControladorDisponibilidad/tutor/${idTutor}`),
  crear: (datos) => pedido('POST', '/ControladorDisponibilidad', datos),
  eliminar: (id) => pedido('DELETE', `/ControladorDisponibilidad/${id}`)
};

const chat = {
  mensajes: (idReserva) => pedido('GET', `/ControladorChat/${idReserva}`),
  enviar: (datos) => pedido('POST', '/ControladorChat', datos)
};

const resenas = {
  porTutor: (idTutor) => pedido('GET', `/ControladorResena/tutor/${idTutor}`),
  crear: (datos) => pedido('POST', '/ControladorResena', datos),
  reportar: (id) => pedido('PATCH', `/ControladorResena/${id}/reportar`)
};

// helpers de UI
function mostrarAlerta(el, msg, tipo = 'error') {
  const clases = { error: 'alerta-error', ok: 'alerta-ok', info: 'alerta-info' };
  el.className = `alerta ${clases[tipo] || 'alerta-error'}`;
  el.textContent = msg;
  el.classList.remove('oculto');
}

function inicialNombre(email) {
  return email ? email[0].toUpperCase() : '?';
}

function formatearFecha(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-CO', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

function formatearMoneda(val) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(val);
}

function estrellas(n) {
  return Array.from({ length: 5 }, (_, i) =>
    `<span class="estrella">${i < n ? '★' : '☆'}</span>`
  ).join('');
}

function actualizarNav() {
  const nav = document.getElementById('nav-auth');
  if (!nav) return;

  if (auth.activo()) {
    nav.innerHTML = `
      <a href="/pages/reservas.html" class="btn btn-secundario">Mis reservas</a>
      <a href="/pages/panel.html" class="btn btn-secundario">Panel</a>
      <button onclick="cerrarSesion()" class="btn btn-primario">Salir</button>
    `;
  } else {
    nav.innerHTML = `
      <a href="/pages/login.html" class="btn btn-secundario">Iniciar sesión</a>
      <a href="/pages/registro.html" class="btn btn-primario">Registrarse</a>
    `;
  }
}

function cerrarSesion() {
  auth.cerrar();
  window.location.href = '/index.html';
}

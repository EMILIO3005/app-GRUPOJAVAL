const formTrabajador = document.querySelector('#form-trabajador');
const tablaTrabajadores = document.querySelector('#tabla-trabajadores');
const mensajeTrabajadores = document.querySelector('#mensaje-trabajadores');
const dialogTrabajador = document.querySelector('#dialog-trabajador');
const pageSizeSelect = document.querySelector('#page-size');
const pageInfo = document.querySelector('#page-info');
const previousPageButton = document.querySelector('#pagina-anterior');
const nextPageButton = document.querySelector('#pagina-siguiente');
let trabajadores = [];
let paginaActual = 1;

async function pedir(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : {}
  });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(`El servidor devolvió una respuesta inesperada (${response.status}).`);
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'No se pudo completar la solicitud.');
  return data;
}

function mostrarMensaje(texto, error = false) {
  mensajeTrabajadores.textContent = texto;
  mensajeTrabajadores.classList.toggle('success', !error);
  mensajeTrabajadores.hidden = false;
}

function celda(texto) {
  const td = document.createElement('td');
  td.textContent = texto;
  return td;
}

function renderizarTrabajadores() {
  const pageSize = Number(pageSizeSelect.value);
  const totalPages = Math.ceil(trabajadores.length / pageSize);
  paginaActual = Math.min(paginaActual, Math.max(totalPages, 1));
  const start = (paginaActual - 1) * pageSize;
  const visibles = trabajadores.slice(start, start + pageSize);
  const rows = visibles.map((trabajador) => {
    const row = document.createElement('tr');
    row.append(
      celda(`${trabajador.nombres} ${trabajador.apellidos}`),
      celda(`${trabajador.tipoDoc} ${trabajador.numdoc}`),
      celda(trabajador.genero === 'femenino' ? 'Femenino' : 'Masculino'),
      celda(String(trabajador.fechanac).split('T')[0]),
      celda(trabajador.tipoContrato === 'tercero' ? 'Tercero' : 'Directo')
    );

    const actions = document.createElement('td');
    actions.className = 'worker-actions';
    for (const [action, label, style] of [
      ['editar', 'Editar', 'btn-outline-primary'],
      ['eliminar', 'Eliminar', 'btn-outline-danger']
    ]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `btn btn-sm ${style}`;
      button.dataset.action = action;
      button.dataset.id = trabajador.id;
      button.textContent = label;
      actions.append(button);
    }
    row.append(actions);
    return row;
  });

  if (!rows.length) {
    const row = document.createElement('tr');
    const td = celda('No hay trabajadores registrados.');
    td.className = 'empty-table-cell';
    td.colSpan = 6;
    row.append(td);
    rows.push(row);
  }
  tablaTrabajadores.replaceChildren(...rows);
  pageInfo.textContent = trabajadores.length
    ? `Mostrando ${start + 1}–${Math.min(start + pageSize, trabajadores.length)} de ${trabajadores.length}`
    : '0 trabajadores';
  previousPageButton.disabled = paginaActual <= 1;
  nextPageButton.disabled = paginaActual >= totalPages;
}

async function cargarTrabajadores() {
  try {
    trabajadores = await pedir('/api/personas');
    renderizarTrabajadores();
  } catch (error) {
    mostrarMensaje(error.message, true);
    pageInfo.textContent = 'No disponible';
    previousPageButton.disabled = true;
    nextPageButton.disabled = true;
    const row = document.createElement('tr');
    const td = celda('No se pudieron cargar los trabajadores.');
    td.className = 'empty-table-cell';
    td.colSpan = 6;
    row.append(td);
    tablaTrabajadores.replaceChildren(row);
  }
}

function abrirFormulario(trabajador = null) {
  formTrabajador.reset();
  formTrabajador.elements.id.value = trabajador?.id || '';
  document.querySelector('#dialog-title').textContent = trabajador ? 'Editar trabajador' : 'Nuevo trabajador';
  if (trabajador) {
    for (const field of ['nombres', 'apellidos', 'tipoDoc', 'numdoc', 'genero', 'fechanac', 'tipoContrato']) {
      formTrabajador.elements[field].value = field === 'fechanac'
        ? String(trabajador[field]).split('T')[0]
        : trabajador[field];
    }
  } else {
    paginaActual = 1;
  }
  dialogTrabajador.showModal();
}

document.querySelector('#nuevo-trabajador').addEventListener('click', () => abrirFormulario());
document.querySelector('#cancelar-trabajador').addEventListener('click', () => {
  formTrabajador.reset();
  dialogTrabajador.close();
});
document.querySelector('#cerrar-dialogo').addEventListener('click', () => dialogTrabajador.close());
pageSizeSelect.addEventListener('change', () => {
  paginaActual = 1;
  renderizarTrabajadores();
});
previousPageButton.addEventListener('click', () => {
  paginaActual -= 1;
  renderizarTrabajadores();
});
nextPageButton.addEventListener('click', () => {
  paginaActual += 1;
  renderizarTrabajadores();
});

tablaTrabajadores.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const trabajador = trabajadores.find((item) => String(item.id) === button.dataset.id);
  if (!trabajador) return;

  if (button.dataset.action === 'editar') return abrirFormulario(trabajador);
  if (!confirm(`¿Eliminar a ${trabajador.nombres} ${trabajador.apellidos}?`)) return;

  try {
    const response = await pedir(`/api/personas/${trabajador.id}`, { method: 'DELETE' });
    mostrarMensaje(response.mensaje);
    await cargarTrabajadores();
  } catch (error) {
    mostrarMensaje(error.message, true);
  }
});

formTrabajador.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = Object.fromEntries(new FormData(formTrabajador));
  const id = formData.id;
  delete formData.id;

  try {
    const response = await pedir(id ? `/api/personas/${id}` : '/api/personas', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(formData)
    });
    dialogTrabajador.close();
    formTrabajador.reset();
    mostrarMensaje(response.mensaje);
    await cargarTrabajadores();
  } catch (error) {
    mostrarMensaje(error.message, true);
  }
});

cargarTrabajadores();

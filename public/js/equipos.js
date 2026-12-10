const selectComicio = document.querySelector('#select-comicio');
const formComicio = document.querySelector('#form-comicio');
const listaEquipos = document.querySelector('#lista-equipos');
const mensajeEquipos = document.querySelector('#mensaje-equipos');

async function consultar(url) {
  const response = await fetch(url);
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(`El servidor devolvió una respuesta inesperada (${response.status}).`);
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'No se pudo completar la consulta.');
  return data;
}

function mostrarMensaje(texto, error = false) {
  mensajeEquipos.textContent = texto;
  mensajeEquipos.classList.toggle('error-message', error);
}

function crearEquipo(candidato) {
  const card = document.createElement('article');
  card.className = 'team-card';

  const heading = document.createElement('h2');
  heading.textContent = `${candidato.nombres} ${candidato.apellidos}`;
  const slogan = document.createElement('p');
  slogan.className = 'team-slogan';
  slogan.textContent = candidato.slogan;
  const divider = document.createElement('hr');
  const title = document.createElement('h3');
  title.textContent = 'Propuestas';
  const proposals = document.createElement('ul');
  proposals.className = 'proposal-list';

  if (candidato.propuestas.length) {
    candidato.propuestas.forEach((propuesta) => {
      const item = document.createElement('li');
      item.textContent = propuesta;
      proposals.append(item);
    });
  } else {
    const item = document.createElement('li');
    item.className = 'muted-proposal';
    item.textContent = 'Sin propuestas registradas';
    proposals.append(item);
  }

  card.append(heading, slogan, divider, title, proposals);
  return card;
}

async function cargarComicios() {
  try {
    const comicios = await consultar('/api/equipos/procesos');
    selectComicio.replaceChildren(new Option(
      comicios.length ? 'Selecciona un comicio' : 'No hay comicios disponibles',
      ''
    ));
    comicios.forEach((comicio) => {
      selectComicio.add(new Option(`${comicio.objetivo} · ${comicio.periodo}`, comicio.id));
    });
    document.querySelector('#mostrar-equipos').disabled = comicios.length === 0;
  } catch (error) {
    selectComicio.replaceChildren(new Option('No se pudieron cargar los comicios', ''));
    mostrarMensaje(error.message, true);
  }
}

formComicio.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!selectComicio.value) return;
  listaEquipos.replaceChildren();
  mostrarMensaje('Cargando equipos...');

  try {
    const comicio = await consultar(`/api/equipos/procesos/${selectComicio.value}`);
    if (!comicio.candidatos.length) {
      mostrarMensaje('Este comicio aún no tiene equipos registrados.');
      return;
    }
    listaEquipos.replaceChildren(...comicio.candidatos.map(crearEquipo));
    mostrarMensaje(`${comicio.objetivo} · ${comicio.periodo}`);
  } catch (error) {
    mostrarMensaje(error.message, true);
  }
});

cargarComicios();

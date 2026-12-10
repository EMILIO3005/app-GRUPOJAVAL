const formDni = document.querySelector('#form-dni');
const inputDni = document.querySelector('#dni');
const mensajeSufragio = document.querySelector('#mensaje-sufragio');
const resultadoSufragio = document.querySelector('#resultado-sufragio');

function formatearHorario(comicio) {
  const [anio, mes, dia] = String(comicio.fecha_eleccion).slice(0, 10).split('-');
  const fecha = `${dia}-${mes}-${anio}`;
  const inicio = String(comicio.hora_inicio).slice(0, 5);
  const fin = String(comicio.hora_fin).slice(0, 5);
  return `${fecha} · ${inicio} - ${fin}`;
}

function crearComicio(comicio, dni) {
  const section = document.createElement('section');
  section.className = 'suffrage-process';
  const heading = document.createElement('h2');
  heading.textContent = `${comicio.objetivo} · ${comicio.periodo}`;
  const horario = document.createElement('p');
  horario.className = 'process-schedule';
  horario.textContent = formatearHorario(comicio);
  section.append(heading, horario);

  if (comicio.yaVoto) {
    const status = document.createElement('p');
    status.className = 'vote-status';
    status.textContent = 'Ya registraste un voto en este comicio. No puedes cambiarlo.';
    section.append(status);
  }

  if (!comicio.candidatos.length) {
    const empty = document.createElement('p');
    empty.className = 'page-subtitle';
    empty.textContent = 'Este comicio aún no tiene candidaturas registradas.';
    section.append(empty);
    return section;
  }

  const cards = document.createElement('div');
  cards.className = 'teams-grid';
  comicio.candidatos.forEach((candidato) => {
    const card = document.createElement('article');
    card.className = 'team-card';
    const name = document.createElement('h3');
    name.textContent = `${candidato.nombres} ${candidato.apellidos}`;
    const slogan = document.createElement('p');
    slogan.className = 'team-slogan';
    slogan.textContent = candidato.slogan;
    card.append(name, slogan);

    if (!comicio.yaVoto) {
      const button = document.createElement('button');
      button.className = 'btn btn-outline-primary vote-button';
      button.type = 'button';
      button.textContent = 'Votar por esta candidatura';
      button.addEventListener('click', () => registrarVoto(comicio, candidato, dni, button));
      card.append(button);
    }

    cards.append(card);
  });
  section.append(cards);
  return section;
}

async function buscarDni(dni) {
  try {
    const response = await fetch(`/api/sufragio/${encodeURIComponent(dni)}`);
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error(`El servidor devolvió una respuesta inesperada (${response.status}).`);
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'No se pudo completar la consulta.');

    const name = document.createElement('h2');
    name.className = 'voter-name';
    name.textContent = `${data.persona.nombres} ${data.persona.apellidos}`;
    resultadoSufragio.append(name);

    if (!data.comicios.length) {
      mensajeSufragio.textContent = 'No hay comicios activos disponibles para esta consulta.';
    } else {
      mensajeSufragio.textContent = 'Comicios activos. Confirma con cuidado: cada voto es definitivo.';
      resultadoSufragio.append(...data.comicios.map((comicio) => crearComicio(comicio, dni)));
    }
    resultadoSufragio.hidden = false;
  } catch (error) {
    mensajeSufragio.textContent = error.message;
    mensajeSufragio.classList.add('error-message');
  }
}

function reiniciarInterfaz(mensaje) {
  formDni.reset();
  resultadoSufragio.replaceChildren();
  resultadoSufragio.hidden = true;
  mensajeSufragio.textContent = mensaje;
  mensajeSufragio.classList.remove('error-message');
  inputDni.focus();
}

async function registrarVoto(comicio, candidato, dni, button) {
  const nombreCandidato = `${candidato.nombres} ${candidato.apellidos}`;
  const confirmar = window.confirm(
    `¿Confirmas tu voto por ${nombreCandidato}? El voto quedará asociado a tu DNI y no podrás cambiarlo.`
  );
  if (!confirmar) return;

  const section = button.closest('.suffrage-process');
  const buttons = [...section.querySelectorAll('.vote-button')];
  buttons.forEach((item) => {
    item.disabled = true;
  });
  button.textContent = 'Registrando voto...';
  mensajeSufragio.classList.remove('error-message');
  mensajeSufragio.textContent = 'Registrando el voto...';

  try {
    const response = await fetch('/api/sufragio/votos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dni,
        procesoId: comicio.id,
        candidatoId: candidato.id
      })
    });
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error(`El servidor devolvió una respuesta inesperada (${response.status}).`);
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'No se pudo registrar el voto.');

    reiniciarInterfaz(`${data.mensaje} La pantalla está lista para la siguiente persona.`);
  } catch (error) {
    buttons.forEach((item) => {
      item.disabled = false;
      item.textContent = 'Votar por esta candidatura';
    });
    mensajeSufragio.textContent = error.message;
    mensajeSufragio.classList.add('error-message');
  }
}

formDni.addEventListener('submit', async (event) => {
  event.preventDefault();
  resultadoSufragio.replaceChildren();
  resultadoSufragio.hidden = true;
  mensajeSufragio.textContent = 'Buscando...';
  mensajeSufragio.classList.remove('error-message');
  await buscarDni(inputDni.value.trim());
});

if (!window.Chart) {
  throw new Error('No se pudo cargar Chart.js.');
}

const selectorProcesos = document.querySelector('#select-procesos');
const tablaResultados = document.querySelector('#tabla-resultados');
const mensajeDashboard = document.querySelector('#dashboard-message');
const notaResultados = document.querySelector('#nota-resultados');

function crearGrafico(id, colores) {
  return new Chart(document.querySelector(id), {
    type: 'pie',
    data: {
      labels: [],
      datasets: [{ data: [], backgroundColor: colores, borderColor: '#ffffff', borderWidth: 2 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'right' } }
    }
  });
}

const graficoVotos = crearGrafico('#chart-votos', ['#7061e8', '#42b9a5', '#f1a45e', '#70a5ea']);
const graficoParticipacion = crearGrafico('#chart-participacion', ['#42b9a5', '#e9eaf0']);

async function consultar(url) {
  const response = await fetch(url);
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(`El servidor devolvió una respuesta inesperada (${response.status}).`);
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'No se pudo cargar el resumen.');
  return data;
}

function mostrarError(error) {
  mensajeDashboard.textContent = error.message;
  mensajeDashboard.classList.add('error-message');
  mensajeDashboard.hidden = false;
}

function ocultarError() {
  mensajeDashboard.textContent = '';
  mensajeDashboard.classList.remove('error-message');
  mensajeDashboard.hidden = true;
}

function actualizarGrafico(grafico, labels, valores, mensajeVacio, tieneDatos, etiquetaAccesible) {
  const canvas = grafico.canvas;
  const mensaje = canvas.parentElement.querySelector('.chart-empty');
  grafico.data.labels = labels;
  grafico.data.datasets[0].data = valores;
  canvas.setAttribute('aria-label', etiquetaAccesible);
  canvas.hidden = !tieneDatos;
  mensaje.hidden = tieneDatos;
  mensaje.textContent = mensajeVacio;
  grafico.update();
  if (tieneDatos) grafico.resize();
}

function actualizarTabla(candidatos) {
  tablaResultados.replaceChildren();
  if (!candidatos.length) {
    const fila = document.createElement('tr');
    const celda = document.createElement('td');
    celda.className = 'empty-table-cell';
    celda.colSpan = 3;
    celda.textContent = 'Este comicio no tiene candidaturas.';
    fila.append(celda);
    tablaResultados.append(fila);
    return;
  }

  candidatos.forEach((candidato) => {
    const fila = document.createElement('tr');
    const nombre = document.createElement('td');
    const votos = document.createElement('td');
    const porcentaje = document.createElement('td');
    nombre.textContent = `${candidato.nombres} ${candidato.apellidos}`;
    votos.className = 'numeric';
    votos.textContent = String(candidato.votos);
    porcentaje.className = 'numeric';
    porcentaje.textContent = `${candidato.porcentaje}%`;
    fila.append(nombre, votos, porcentaje);
    tablaResultados.append(fila);
  });
}

function actualizarIndicadores(datos) {
  document.querySelector('#total-votos').textContent = String(datos.totalVotos);
  document.querySelector('#porcentaje-participacion').textContent = `${datos.participacion}%`;
  document.querySelector('#total-candidatos').textContent = String(datos.totalCandidatos);
}

function actualizarGraficos(datos) {
  const hayVotos = datos.totalVotos > 0;
  const candidatos = datos.candidatos;
  actualizarGrafico(
    graficoVotos,
    candidatos.map((candidato) => `${candidato.nombres} ${candidato.apellidos}`),
    candidatos.map((candidato) => candidato.votos),
    'Aún no hay votos registrados.',
    hayVotos,
    hayVotos
      ? 'Gráfico de votos por candidato, con resultados disponibles.'
      : 'Gráfico de votos por candidato, sin votos registrados.'
  );

  const votosPendientes = Math.max(datos.personasHabilitadas - datos.totalVotos, 0);
  const hayPadron = datos.personasHabilitadas > 0;
  actualizarGrafico(
    graficoParticipacion,
    ['Votaron', 'Pendientes'],
    [datos.totalVotos, votosPendientes],
    'No hay personas habilitadas en el padrón.',
    hayPadron,
    hayPadron
      ? 'Gráfico de participación del padrón.'
      : 'Gráfico de participación, sin personas habilitadas.'
  );
}

async function cargarResultados(procesoId) {
  if (!procesoId) return;
  ocultarError();

  try {
    const datos = await consultar(`/api/resultados/procesos/${encodeURIComponent(procesoId)}`);
    actualizarIndicadores(datos);
    actualizarTabla(datos.candidatos);
    actualizarGraficos(datos);
    notaResultados.textContent = datos.totalVotos
      ? 'Resultados calculados a partir de los votos registrados.'
      : 'Los resultados aparecerán cuando haya votos disponibles.';
  } catch (error) {
    mostrarError(error);
  }
}

async function cargarProcesos() {
  try {
    const procesos = await consultar('/api/resultados/procesos');
    selectorProcesos.replaceChildren();

    if (!procesos.length) {
      selectorProcesos.add(new Option('No hay comicios disponibles', ''));
      selectorProcesos.disabled = true;
      return;
    }

    procesos.forEach((proceso) => {
      const estado = proceso.activo ? ' · Activo' : '';
      selectorProcesos.add(new Option(
        `${proceso.objetivo} · ${proceso.periodo}${estado}`,
        String(proceso.id)
      ));
    });
    selectorProcesos.disabled = false;
    selectorProcesos.value = String(procesos[0].id);
    await cargarResultados(selectorProcesos.value);
  } catch (error) {
    selectorProcesos.replaceChildren(new Option('No se pudieron cargar los comicios', ''));
    selectorProcesos.disabled = true;
    mostrarError(error);
  }
}

selectorProcesos.addEventListener('change', () => cargarResultados(selectorProcesos.value));
cargarProcesos();

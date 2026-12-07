const resultados = document.querySelector('#tabla-resultados');

document.querySelector('#total-votos').textContent = '—';
document.querySelector('#porcentaje-participacion').textContent = '—';
document.querySelector('#total-candidatos').textContent = '—';

const emptyRow = document.createElement('tr');
const emptyCell = document.createElement('td');
emptyCell.className = 'empty-table-cell';
emptyCell.colSpan = 3;
emptyCell.textContent = 'Aún no hay resultados para mostrar';
emptyRow.append(emptyCell);
resultados.append(emptyRow);

function mostrarGraficoVacio(chartId, legendId, label) {
  const chart = document.querySelector(chartId);
  chart.setAttribute('aria-label', `Gráfico de ${label} sin datos`);

  const center = document.createElement('span');
  center.className = 'pie-center';
  center.append(document.createTextNode('—'));

  const caption = document.createElement('span');
  caption.textContent = 'sin datos';
  center.append(caption);
  chart.append(center);

  const emptyLegend = document.createElement('li');
  emptyLegend.className = 'empty-legend';
  emptyLegend.textContent = 'Sin datos disponibles';
  document.querySelector(legendId).append(emptyLegend);
}

mostrarGraficoVacio('#chart-votos', '#legend-votos', 'votos por candidato');
mostrarGraficoVacio('#chart-participacion', '#legend-participacion', 'participación');

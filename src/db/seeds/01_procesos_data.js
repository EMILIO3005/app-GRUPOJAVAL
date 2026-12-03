/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('votos').del();
  await knex('propuestas').del();
  await knex('candidatos').del();
  await knex('personas').del();
  await knex('procesos').del();
  await knex('procesos').insert([
    { id: 1, objetivo: 'Elección del Comité de Seguridad y Salud en el Trabajo (CSST)', periodo: '2026-II', fecha_eleccion: '2025-11-15', hora_inicio: '08:00:00', hora_fin: '12:00:00' },
    { id: 2, objetivo: 'Elección del Comité de Deporte ', periodo: '2025-II', fecha_eleccion: '2026-11-15', hora_inicio: '08:00:00', hora_fin: '11:00:00' },
    { id: 3, objetivo: 'Elección del Comité de Bienestar Social y Cultura', periodo: '2026-II', fecha_eleccion: '2026-12-03', hora_inicio: '08:00:00', hora_fin: '10:00:00' }
  ]);
};

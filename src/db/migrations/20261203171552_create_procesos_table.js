/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable("procesos", (t) => {
    t.increments('id').primary()
    t.string('objetivo', 100).notNullable()
    t.string('periodo', 50).notNullable()
    t.date('fecha_eleccion').notNullable()
    t.time('hora_inicio').notNullable()
    t.time('hora_fin').notNullable()
    t.timestamps(true, true)

  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTableIfExists("procesos");
};

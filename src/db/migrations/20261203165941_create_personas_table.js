/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable("personas", (t) => {
    t.increments('id').primary();
    t.string('tipoDoc', 100).notNullable().defaultTo('DNI');
    t.string('numdoc', 50).notNullable().unique();
    t.string('apellidos', 100).notNullable();
    t.string('nombres', 100).notNullable();
    t.enum('genero', ['masculino', 'femenino']).notNullable();
    t.date('fechanac').notNullable();
    t.enum('tipoContrato', ['directo', 'tercero']).notNullable().defaultTo('directo');
    t.timestamps(true, true);
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTable("personas");
};

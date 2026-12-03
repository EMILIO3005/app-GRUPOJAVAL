/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable("propuestas", (t) => {
    t.increments('id').primary();
    t.integer('candidato_id').unsigned().notNullable().references('id').inTable('candidatos').onDelete('CASCADE');
    t.text('descripcion').notNullable();
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTableIfExists("propuestas");
};

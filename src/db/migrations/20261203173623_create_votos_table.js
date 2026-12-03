/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable("votos", (t) => {
    t.increments('id').primary();
    t.integer('proceso_id').unsigned().notNullable().references('id').inTable('procesos').onDelete('CASCADE');
    t.integer('persona_id').unsigned().notNullable().references('id').inTable('personas').onDelete('CASCADE');
    t.integer('candidato_id').unsigned().notNullable().references('id').inTable('candidatos').onDelete('CASCADE');
    t.timestamp('fecha_voto').defaultTo(knex.fn.now());
    t.unique(['proceso_id', 'persona_id']);
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTableIfExists("votos");
};

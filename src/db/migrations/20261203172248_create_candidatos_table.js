/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable("candidatos", (t) => {
    t.increments('id').primary()
    t.integer('persona_id').unsigned().notNullable().references('id').inTable('personas').onDelete('CASCADE')
    t.integer('proceso_id').unsigned().notNullable().references('id').inTable('procesos').onDelete('CASCADE')
    t.string('slogan', 250).notNullable()
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTableIfExists("candidatos");
};

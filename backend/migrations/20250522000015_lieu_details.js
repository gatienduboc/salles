export async function up(knex) {
  await knex.schema.alterTable('lieux', (t) => {
    t.integer('capacite_assis').unsigned().nullable();
    t.integer('capacite_debout').unsigned().nullable();
    t.integer('surface_m2').unsigned().nullable();
    t.string('email', 255).nullable();
    t.string('site_web', 500).nullable();
    t.json('details').nullable();
  });

  await knex.schema.alterTable('photos', (t) => {
    t.string('category', 40).nullable();
  });
}

export async function down(knex) {
  await knex.schema.alterTable('photos', (t) => {
    t.dropColumn('category');
  });
  await knex.schema.alterTable('lieux', (t) => {
    t.dropColumn('details');
    t.dropColumn('site_web');
    t.dropColumn('email');
    t.dropColumn('surface_m2');
    t.dropColumn('capacite_debout');
    t.dropColumn('capacite_assis');
  });
}

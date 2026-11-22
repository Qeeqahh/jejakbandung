/// <reference path="../pb_data/types.d.ts" />
// Ganti nama field places.permata_tersembunyi -> hidden_gem tanpa kehilangan data.
// Pemasangan baru sudah memakai nama hidden_gem sejak migrasi awal, jadi di sana tidak ada yang diubah.
migrate((app) => {
  const places = app.findCollectionByNameOrId("places");
  const f = places.fields.getByName("permata_tersembunyi");
  if (!f) return;
  f.name = "hidden_gem";
  app.save(places);
}, (app) => {
  const places = app.findCollectionByNameOrId("places");
  const f = places.fields.getByName("hidden_gem");
  if (!f) return;
  f.name = "permata_tersembunyi";
  app.save(places);
});

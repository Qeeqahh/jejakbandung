/// <reference path="../pb_data/types.d.ts" />
// Nama pengulas disalin ke ulasan oleh hook agar bisa ditampilkan tanpa membuka data pengguna lain.
migrate((app) => {
  const collection = app.findCollectionByNameOrId("reviews");
  collection.fields.add(new TextField({ name: "nama_pengulas", max: 80 }));
  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("reviews");
  collection.fields.removeByName("nama_pengulas");
  return app.save(collection);
});

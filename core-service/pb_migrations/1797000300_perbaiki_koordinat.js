/// <reference path="../pb_data/types.d.ts" />
// Memperbaiki koordinat seed awal yang meleset dari lokasi sebenarnya. Koordinat seed awal adalah
// perkiraan tanpa sumber; titik pin peta dan rute Google Maps (yang memakai koordinat) jadi salah tempat.
// Sumber baru: OpenStreetMap lewat Nominatim (diakses 9 Desember 2026). Selisih dihitung dari koordinat lama.
// Tempat lain dicek dengan cara yang sama dan selisihnya di bawah 200 m (gedung, taman, dan jalan yang luas),
// jadi tidak diubah.
const FIX = {
  // OSM way 153282402, Jl. Cihampelas No. 160. Lama meleset sekitar 330 m ke selatan.
  "Cihampelas Walk": { lat: -6.89382, lng: 107.60557, old: [-6.8968, 107.6058] },
  // OSM "Saung Angklung Udjo", Jl. Padasuka. Lama meleset sekitar 290 m ke timur.
  "Saung Angklung Udjo": { lat: -6.89827, lng: 107.6553, old: [-6.8981, 107.6579] },
  // OSM "Batagor Kingsley", Jl. Veteran No. 25. Lama meleset sekitar 1,1 km dari Jl. Veteran.
  "Batagor Kingsley": { lat: -6.9191, lng: 107.61537, old: [-6.914, 107.607] },
  // OSM "Kartika Sari Kebon Kawung", Jl. H. Akbar No. 4 (toko utama). Lama meleset sekitar 200 m.
  "Kartika Sari": { lat: -6.91166, lng: 107.59979, old: [-6.912, 107.598] },
};

function apply(app, pick) {
  const lib = require(`${__hooks}/lib.js`);
  for (const [nama, f] of Object.entries(FIX)) {
    const [lat, lng] = pick(f);
    if (!lib.inBandung(lat, lng)) throw new Error(`Koordinat ${nama} di luar Kota Bandung`);
    app.findRecordsByFilter("places", "nama = {:n}", "", 0, 0, { n: nama }).forEach((r) => {
      r.set("lat", lat);
      r.set("lng", lng);
      app.save(r);
    });
  }
}

migrate(
  (app) => apply(app, (f) => [f.lat, f.lng]),
  (app) => apply(app, (f) => f.old),
);

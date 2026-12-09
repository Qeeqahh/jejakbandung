/// <reference path="../pb_data/types.d.ts" />
// Kebun Binatang Bandung dikeluarkan dari katalog: tidak beroperasi sejak pertengahan 2025 (sengketa
// pengelolaan; izin lembaga konservasi dicabut dan lokasi disegel Februari 2026). Ulasan dan check-in
// tempat ini ikut terhapus lewat cascade. Bila sudah buka kembali, tambahkan lagi lewat dashboard.
const NAMA = "Kebun Binatang Bandung";

migrate((app) => {
  app.findRecordsByFilter("places", "nama = {:n}", "", 0, 0, { n: NAMA }).forEach((r) => app.delete(r));
}, (app) => {
  // down: tempatnya dibuat lagi dari data seed (tanpa ulasan contoh).
  if (app.findRecordsByFilter("places", "nama = {:n}", "", 1, 0, { n: NAMA }).length) return;
  const rec = new Record(app.findCollectionByNameOrId("places"));
  const data = {
    nama: NAMA, tipe: "aktivitas", kategori: "alam", area: "Tamansari", alamat: "Tamansari, Kota Bandung",
    lat: -6.8903, lng: 107.6087, biaya_min: 40000, biaya_max: 70000, durasi_menit: 180, jam_buka: "Pagi-sore",
    ramah_anak: true, ramah_lansia: false, ramah_turis: false, transport_umum: true,
    akses_transport: "Angkot Kalapa-Dago melintas dekat Jl. Tamansari",
    deskripsi: "Kebun binatang kota yang cocok untuk keluarga dengan anak kecil.",
    skor_rating: 0, jumlah_ulasan: 0, hidden_gem: false,
  };
  Object.keys(data).forEach((k) => rec.set(k, data[k]));
  app.save(rec);
});

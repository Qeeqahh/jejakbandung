/// <reference path="../pb_data/types.d.ts" />
// Menambah Kampus ITB Ganesha ke kategori sejarah (penyamaan data dengan titik cerita LokaCerita di kawasan kampus).
// Sumber (diakses 9 Desember 2026):
// - Koordinat: en.wikipedia "Bandung Institute of Technology" (-6.890903, 107.610378).
// - Alamat dan luas kampus: itb.ac.id/visitor ("Jalan Ganesa No. 10", kampus berusia 100 tahun).
// - Angkot ke gerbang utama: itb.ac.id/transportation (Kebon Kalapa – Dago turun di Jl. Ganesha).
// - Aula Barat dan Aula Timur karya Henri Maclaine Pont, cagar budaya Kota Bandung: itb.ac.id/news/61802 (2024).
// - Foto: Wikimedia Commons, kredit dan lisensi dicatat di field foto_kredit dan foto_sumber.
// Nilai yang ditandai PERKIRAAN tidak berasal dari sumber dan perlu dicek ulang:
// - biaya 0: tidak ada tiket masuk yang tercatat di situs ITB;
// - jam: ITB tidak mencantumkan jam kunjungan umum, jadi teksnya mengarahkan ke Information Center ITB
//   (teks ini sengaja tidak memuat jam, sehingga rencana tidak membatasi jam kunjungannya).
// Rating di bawah adalah DATA UJI, bukan ulasan asli (sama seperti tempat tambahan di migrasi 1796000000).
// Aman dijalankan ulang: tidak menambah bila nama sudah ada.

const ITB = {
  nama: "Kampus ITB Ganesha",
  tipe: "aktivitas",
  kategori: "sejarah",
  area: "Lebak Siliwangi",
  alamat: "Jl. Ganesa No. 10, Kota Bandung",
  lat: -6.890903,
  lng: 107.610378,
  biaya_min: 0, // PERKIRAAN
  biaya_max: 0, // PERKIRAAN
  durasi_menit: 60,
  jam_buka: "Kawasan kampus; cek Information Center ITB", // PERKIRAAN, lihat catatan di atas
  ramah_anak: true,
  ramah_lansia: true,
  ramah_turis: true,
  transport_umum: true,
  akses_transport: "Jl. Ganesa No. 10; angkot Kebon Kalapa – Dago turun di Jl. Ganesha, jalan kaki ke gerbang utama",
  deskripsi: "Kampus utama ITB sejak 1920, saat masih bernama Technische Hoogeschool te Bandoeng. " +
    "Aula Barat dan Aula Timur karya Henri Maclaine Pont memadukan atap tradisional Nusantara dan berstatus cagar budaya Kota Bandung.",
  foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/A2613-ITB-Aula_barat.jpg/960px-A2613-ITB-Aula_barat.jpg",
  foto_kredit: "A2613, CC BY-SA 4.0, via Wikimedia Commons",
  foto_sumber: "https://commons.wikimedia.org/wiki/File:A2613-ITB-Aula_barat.jpg",
};

// DATA UJI. Komentar memakai pola yang sama dengan migrasi tempat tambahan.
const RATINGS = [5, 4, 4, 5, 4]; // rata-rata 4,4: di bawah batas Hidden Gem (4,5), karena ITB bukan tempat tersembunyi
const COMMENTS = {
  5: [
    ["Bangunan bersejarahnya terawat, enak untuk jalan santai.", "Keluarga dan teman", 0, "Datang pagi supaya tidak ramai."],
    ["Arsitektur Aula Barat dan Aula Timur menarik untuk difoto.", "Wisatawan asing", 0, "Hormati kegiatan kuliah, jangan berisik."],
  ],
  4: [
    ["Menarik, tapi parkir terbatas saat hari kuliah.", "Teman", 0, "Lebih mudah naik angkot atau jalan kaki."],
  ],
};

migrate((app) => {
  const lib = require(`${__hooks}/lib.js`);
  if (!lib.inBandung(ITB.lat, ITB.lng)) throw new Error("Koordinat ITB di luar Kota Bandung");
  if (app.findRecordsByFilter("places", "nama = {:n}", "", 1, 0, { n: ITB.nama }).length) return;

  const rec = new Record(app.findCollectionByNameOrId("places"));
  for (const [k, v] of Object.entries(ITB)) rec.set(k, v);
  rec.set("skor_rating", 0);
  rec.set("jumlah_ulasan", 0);
  rec.set("hidden_gem", false);
  app.save(rec);

  const reviewsCol = app.findCollectionByNameOrId("reviews");
  const reviewers = app.findRecordsByFilter("users", "email ~ 'pengulas%@jejakbandung.id'", "email", 0, 0);
  RATINGS.forEach((rating, i) => {
    const u = reviewers[i % reviewers.length];
    if (!u) return;
    const c = COMMENTS[rating][i % COMMENTS[rating].length];
    const rv = new Record(reviewsCol);
    rv.set("place", rec.id);
    rv.set("user", u.id);
    rv.set("nama_pengulas", u.getString("name"));
    rv.set("rating", rating);
    rv.set("komentar", c[0]);
    rv.set("cocok_untuk", c[1]);
    rv.set("biaya", c[2]);
    rv.set("tips", c[3]);
    rv.set("terverifikasi", i % 2 === 0);
    app.save(rv);
  });

  lib.recomputePlace(app, rec.id);
}, (app) => {
  // down: hapus ITB (ulasannya ikut terhapus lewat cascade).
  app.findRecordsByFilter("places", "nama = {:n}", "", 0, 0, { n: ITB.nama }).forEach((r) => app.delete(r));
});

/// <reference path="../pb_data/types.d.ts" />
// 1) Merapikan kategori agar kode sama dengan artinya:
//    kafe-foto -> kuliner, workshop-budaya -> seni-budaya (places.kategori dan users.minat).
// 2) Menambah tempat di Kota Bandung. Koordinat, harga, dan jam diambil dari sumber yang dicatat
//    di samping tiap tempat (diakses Desember 2026). Nilai yang ditandai "perkiraan" tidak berasal
//    dari sumber dan perlu dicek ulang. Rating di bawah adalah DATA UJI, bukan ulasan asli.
// Migrasi ini aman dijalankan di database yang sudah berisi data: data lama diubah kategorinya,
// tempat yang namanya sudah ada tidak ditambah dua kali.

const RENAME = { "kafe-foto": "kuliner", "workshop-budaya": "seni-budaya" };
const NEW_VALUES = ["alam", "sejarah", "kuliner", "seni-budaya", "hiburan", "makanan", "kerajinan", "fesyen"];
const OLD_VALUES = ["alam", "sejarah", "kafe-foto", "workshop-budaya", "hiburan", "makanan", "kerajinan", "fesyen"];

// [nama, tipe, kategori, area, lat, lng, biaya_min, biaya_max, durasi, jam, anak, lansia, turis, transport, akses, dayaTahan, deskripsi, fotoSeed, ratings]
const PLACES = [
  // Koordinat: Wikipedia "Sri Baduga Museum". Tiket dan jam: telkomsel.com (13 Okt 2025).
  ["Museum Sri Baduga", "aktivitas", "sejarah", "Tegallega", -6.937808, 107.603578, 5000, 10000, 90,
    "Selasa-Minggu 08.00-16.00, Senin tutup", true, true, true, true, "Trans Metro Bandung koridor 4 (halte Tegallega)", null,
    "Museum negeri Jawa Barat dengan koleksi budaya Sunda, etnografi, arkeologi, dan sejarah daerah.", "sri-baduga", [5, 4, 5, 4, 5, 4]],
  // Koordinat: direktoripariwisata.id/unit/2431. Gratis dan jam: id.wikipedia "Museum Pos Indonesia".
  ["Museum Pos Indonesia", "aktivitas", "sejarah", "Citarum", -6.9023, 107.62, 0, 0, 60,
    "Senin-Jumat 09.00-16.00 (cek jadwal resmi)", true, true, true, true, "Kawasan Gedung Sate, Jl. Cilaki No. 73", null,
    "Museum sejarah layanan pos dan koleksi prangko; masuk gratis dengan mengisi buku tamu.", "museum-pos", [5, 4, 4, 5, 4]],
  // Koordinat: direktoripariwisata.id/unit/7379. Gratis dan jam: detik.com (7 rekomendasi museum di Bandung).
  ["Museum Mandala Wangsit Siliwangi", "aktivitas", "sejarah", "Braga", -6.9175, 107.6113, 0, 0, 60,
    "Sen-Kam 08.00-13.00, Jum 08.00-10.00, Sab 08.00-12.00", true, true, true, true, "Jl. Lembong No. 38, dekat Jl. Braga", null,
    "Museum sejarah perjuangan Divisi Siliwangi; masuk gratis atau donasi sukarela.", "mandala-wangsit", [5, 5, 4, 5]],
  // Koordinat: direktoripariwisata.id/unit/7391. Gratis: detik.com (28 Des 2023).
  ["Monumen Perjuangan Rakyat Jawa Barat", "aktivitas", "sejarah", "Lebak Gede", -6.8934, 107.6186, 0, 0, 60,
    "Taman setiap hari; museum cek jadwal resmi", true, true, true, true, "Jl. Dipatiukur No. 48, seberang Gedung Sate", null,
    "Monumen dan museum diorama perjuangan rakyat Jawa Barat, dikelilingi taman terbuka gratis.", "monju", [5, 4, 5, 4, 4, 5, 4]],
  // Koordinat: direktoripariwisata.id/unit/3560. Tiket dan jam: detik.com dan orami.co.id (2024).
  ["Museum Barli", "aktivitas", "seni-budaya", "Sukarasa", -6.8782, 107.5875, 20000, 20000, 75,
    "Senin-Sabtu 10.00-17.00", true, true, true, false, "Jl. Prof. Dr. Sutami No. 91", null,
    "Museum seni rupa berisi karya Barli Sasmitawinata dan seniman Bandung lainnya.", "museum-barli", [5, 4, 5]],
  // Koordinat: direktoripariwisata.id/unit/7386. Gratis dan 24 jam: detik.com (28 Sep 2026). Rafting: whatsnewindonesia.com.
  ["Teras Cikapundung BBWS", "aktivitas", "alam", "Hegarmanah", -6.8844, 107.6068, 0, 10000, 60,
    "24 jam", true, true, true, true, "Jl. Siliwangi; rafting opsional Rp5.000-10.000", null,
    "Taman di tepi Sungai Cikapundung dengan amfiteater dan air mancur; masuk gratis.", "teras-cikapundung", [4, 4, 3, 4, 5]],
  // Koordinat: OpenStreetMap way 185442864 (via mapcarta). Gratis dan jam: detik.com (28 Sep 2026).
  ["Hutan Kota Babakan Siliwangi", "aktivitas", "alam", "Lebak Siliwangi", -6.8861, 107.6102, 0, 0, 60,
    "08.30-17.00", true, true, true, true, "Jl. Tamansari No. 90", null,
    "Hutan kota dengan jalur forest walk kayu sekitar 2 km; masuk gratis.", "babakan-siliwangi", [5, 5, 4, 5, 5, 4, 5]],
  // Koordinat, gratis, dan 24 jam: direktoripariwisata.id/unit/7393.
  ["Taman Pustaka Bunga", "aktivitas", "alam", "Citarum", -6.9033, 107.6225, 0, 0, 45,
    "24 jam", true, true, true, true, "Jl. Citarum, bersebelahan dengan Taman Lansia", null,
    "Taman bunga kota dengan ratusan jenis tanaman; gratis.", "pustaka-bunga", [4, 5, 4]],
  // Koordinat, gratis, dan 24 jam: direktoripariwisata.id/unit/7425.
  ["Taman Vanda", "aktivitas", "alam", "Babakan Ciamis", -6.914, 107.61, 0, 0, 30,
    "24 jam", true, true, true, true, "Jl. Merdeka No. 9, dekat Bank Indonesia", null,
    "Taman tematik di pusat kota; gratis.", "taman-vanda", [4, 4, 5, 4]],
  // Koordinat, gratis, dan 24 jam: direktoripariwisata.id/unit/7424.
  ["Taman Super Hero", "aktivitas", "alam", "Cihapit", -6.911, 107.6305, 0, 0, 45,
    "24 jam", true, true, true, true, "Jl. Bengawan, Cihapit", null,
    "Taman bermain anak bertema pahlawan super; gratis.", "taman-superhero", [4, 4, 4]],
  // Koordinat: diturunkan dari OSM (23 Paskal -6.91533, 107.59427; food market 220 m ke barat laut), ketelitian sekitar 50 m.
  // Jam buka: trip.com dan airbnb. Biaya: PERKIRAAN sekali makan, bukan dari sumber.
  ["Paskal Food Market", "aktivitas", "kuliner", "Pasirkaliki", -6.9139, 107.5929, 25000, 100000, 90,
    "Mulai 11.00 hingga malam (cek jadwal resmi)", true, true, true, true, "Kawasan Paskal Hyper Square, Jl. Pasirkaliki No. 25-27", null,
    "Pusat kuliner terbuka dengan puluhan tenant makanan lokal dan internasional.", "paskal-food-market", [4, 5, 4, 4, 5, 4, 4, 5]],
  // Koordinat: direktoripariwisata.id/pdf/3571. Biaya dan jam: PERKIRAAN, harga berbeda tiap toko.
  ["Sentra Sepatu Cibaduyut", "oleh-oleh", "fesyen", "Cibaduyut", -6.955072, 107.593525, 50000, 500000, 90,
    "Siang hari (cek tiap toko)", false, true, true, true, "Jl. Cibaduyut, Bojongloa Kidul", null,
    "Sentra sepatu dan produk kulit buatan perajin lokal yang berdiri sejak 1920-an.", "cibaduyut", [4, 4, 5, 4]],
];

const COMMENTS = {
  5: [
    ["Sangat layak dikunjungi, suasananya enak dan terawat.", "Keluarga dan teman", 50000, "Datang pagi supaya tidak ramai."],
    ["Pengalaman yang menyenangkan, harga terjangkau.", "Pasangan", 30000, "Bawa uang tunai kecil."],
    ["Tempatnya bagus dan petugasnya ramah, pasti kembali lagi.", "Wisatawan asing", 60000, "Siapkan waktu lebih banyak."],
  ],
  4: [
    ["Bagus, tapi cukup ramai saat akhir pekan.", "Keluarga", 45000, "Hindari hari Sabtu siang."],
    ["Menarik dan murah, fasilitas masih bisa ditingkatkan.", "Teman", 35000, "Pakai alas kaki nyaman."],
  ],
  3: [
    ["Cukup oke, tetapi area padat saat jam ramai.", "Keluarga", 70000, "Datang saat hari kerja."],
  ],
};

function setSelectValues(app, collectionName, fieldName, values) {
  const col = app.findCollectionByNameOrId(collectionName);
  const f = col.fields.getByName(fieldName);
  if (!f) return;
  f.values = values;
  app.save(col);
}

// Ganti nilai kategori dan minat di data yang sudah ada. map: {lama: baru}
function remapData(app, map) {
  for (const [from, to] of Object.entries(map)) {
    app.findRecordsByFilter("places", "kategori = {:k}", "", 0, 0, { k: from }).forEach((r) => {
      r.set("kategori", to);
      app.save(r);
    });
  }
  app.findRecordsByFilter("users", "minat != ''", "", 0, 0).forEach((u) => {
    const cur = u.get("minat") || [];
    const next = [];
    for (const m of cur) {
      const v = map[m] || m;
      if (!next.includes(v)) next.push(v);
    }
    if (JSON.stringify(next) !== JSON.stringify(cur)) {
      u.set("minat", next);
      app.save(u);
    }
  });
}

const union = (a, b) => a.concat(b.filter((x) => !a.includes(x)));
const invert = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [v, k]));

migrate((app) => {
  const lib = require(`${__hooks}/lib.js`);

  // 1) Kategori: izinkan nilai lama dan baru, pindahkan data, lalu buang nilai lama.
  setSelectValues(app, "places", "kategori", union(OLD_VALUES, NEW_VALUES));
  setSelectValues(app, "users", "minat", union(OLD_VALUES, NEW_VALUES));
  remapData(app, RENAME);
  setSelectValues(app, "places", "kategori", NEW_VALUES);
  setSelectValues(app, "users", "minat", NEW_VALUES);

  // 2) Tempat baru beserta ulasan uji dari akun pengulas contoh.
  const placesCol = app.findCollectionByNameOrId("places");
  const reviewsCol = app.findCollectionByNameOrId("reviews");
  const reviewers = app.findRecordsByFilter("users", "email ~ 'pengulas%@jejakbandung.id'", "email", 0, 0);

  for (const p of PLACES) {
    if (!lib.inBandung(p[4], p[5])) throw new Error(`Koordinat ${p[0]} di luar Kota Bandung`);
    const exists = app.findRecordsByFilter("places", "nama = {:n}", "", 1, 0, { n: p[0] });
    if (exists.length) continue;

    const rec = new Record(placesCol);
    rec.set("nama", p[0]);
    rec.set("tipe", p[1]);
    rec.set("kategori", p[2]);
    rec.set("area", p[3]);
    rec.set("alamat", `${p[14].split(";")[0]}, Kota Bandung`);
    rec.set("lat", p[4]);
    rec.set("lng", p[5]);
    rec.set("biaya_min", p[6]);
    rec.set("biaya_max", p[7]);
    rec.set("durasi_menit", p[8]);
    rec.set("jam_buka", p[9]);
    rec.set("ramah_anak", p[10]);
    rec.set("ramah_lansia", p[11]);
    rec.set("ramah_turis", p[12]);
    rec.set("transport_umum", p[13]);
    rec.set("akses_transport", p[14]);
    if (p[15] !== null) rec.set("daya_tahan_hari", p[15]);
    rec.set("deskripsi", p[16]);
    rec.set("foto", `https://picsum.photos/seed/jb-${p[17]}/800/500`);
    rec.set("skor_rating", 0);
    rec.set("jumlah_ulasan", 0);
    rec.set("hidden_gem", false);
    app.save(rec);

    p[18].forEach((rating, i) => {
      const u = reviewers[i % reviewers.length];
      if (!u) return;
      const pool = COMMENTS[rating];
      const c = pool[i % pool.length];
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
  }
}, (app) => {
  // down: hapus tempat tambahan (ulasannya ikut terhapus lewat cascade) dan kembalikan kategori lama.
  for (const p of PLACES) {
    app.findRecordsByFilter("places", "nama = {:n}", "", 0, 0, { n: p[0] }).forEach((r) => app.delete(r));
  }
  setSelectValues(app, "places", "kategori", union(NEW_VALUES, OLD_VALUES));
  setSelectValues(app, "users", "minat", union(NEW_VALUES, OLD_VALUES));
  remapData(app, invert(RENAME));
  setSelectValues(app, "places", "kategori", OLD_VALUES);
  setSelectValues(app, "users", "minat", OLD_VALUES);
});

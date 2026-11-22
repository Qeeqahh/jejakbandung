/// <reference path="../pb_data/types.d.ts" />
// Data contoh (DATA UJI, bukan data pribadi asli). Koordinat, harga, dan jam buka bersifat
// perkiraan untuk demo; periksa ulang sebelum dipakai di luar tugas ini.
migrate((app) => {
  const lib = require(`${__hooks}/lib.js`);

  const PHOTO = (s) => `https://picsum.photos/seed/jb-${s}/800/500`;

  // [nama, tipe, kategori, area, lat, lng, biaya_min, biaya_max, durasi, jam, anak, lansia, turis, transport, akses, dayaTahan, deskripsi, fotoSeed, ratings]
  const PLACES = [
    ["Gedung Sate", "aktivitas", "sejarah", "Citarum", -6.9025, 107.6191, 0, 10000, 90, "Pagi-sore (cek jadwal resmi)", true, true, true, true, "Angkot dan bus kota dekat Jl. Diponegoro", null,
      "Ikon arsitektur kolonial Bandung, cocok untuk foto dan belajar sejarah singkat.", "gedung-sate", [5, 5, 4, 5, 4, 5, 4, 5, 5, 4, 5]],
    ["Museum Geologi", "aktivitas", "sejarah", "Cilaki", -6.9007, 107.6214, 2000, 10000, 90, "Pagi-sore (cek jadwal resmi)", true, true, true, true, "Dekat halte bus kota di Jl. Diponegoro", null,
      "Koleksi fosil, batuan, dan sejarah bumi; tiket murah dan nyaman untuk keluarga.", "museum-geologi", [5, 5, 4]],
    ["Museum Konferensi Asia Afrika", "aktivitas", "sejarah", "Braga", -6.9211, 107.6098, 0, 10000, 75, "Pagi-sore (cek jadwal resmi)", true, true, true, true, "Dekat Jl. Asia Afrika, banyak angkot dan bus", null,
      "Museum sejarah diplomasi Konferensi Asia Afrika 1955 di pusat kota.", "museum-kaa", [5, 5]],
    ["Saung Angklung Udjo", "aktivitas", "workshop-budaya", "Padasuka", -6.8981, 107.6579, 80000, 150000, 150, "Sore (pertunjukan terjadwal)", true, true, true, false, "Disarankan taksi online atau kendaraan pribadi", null,
      "Pertunjukan dan workshop angklung interaktif untuk wisatawan domestik dan asing.", "angklung-udjo", [5, 5, 4, 5, 5, 5, 4, 5, 5, 5]],
    ["Kebun Binatang Bandung", "aktivitas", "alam", "Tamansari", -6.8903, 107.6087, 40000, 70000, 180, "Pagi-sore", true, false, false, true, "Angkot Kalapa-Dago melintas dekat Jl. Tamansari", null,
      "Kebun binatang kota yang cocok untuk keluarga dengan anak kecil.", "kebun-binatang", [4, 3, 4, 4, 5, 3, 4, 4, 3, 4]],
    ["Alun-Alun Bandung", "aktivitas", "alam", "Asia Afrika", -6.9219, 107.6069, 0, 0, 60, "24 jam", true, true, true, true, "Pusat kota, dilalui banyak rute angkot dan bus", null,
      "Ruang terbuka hijau di pusat kota, gratis, dekat Masjid Raya dan Jl. Asia Afrika.", "alun-alun", [4, 4, 5, 4, 4, 5]],
    ["Jalan Braga", "aktivitas", "kafe-foto", "Braga", -6.9175, 107.6092, 0, 100000, 120, "Siang-malam", false, true, true, true, "Jalan kaki dari Jl. Asia Afrika", null,
      "Kawasan kafe, bangunan lawas, dan spot foto yang ramai sore hingga malam.", "jalan-braga", [5, 4, 5, 5, 4, 5, 5, 4, 5, 5, 4, 5]],
    ["Trans Studio Bandung", "aktivitas", "hiburan", "Gatot Subroto", -6.9254, 107.636, 250000, 350000, 300, "Siang-malam", true, false, false, false, "Disarankan kendaraan pribadi atau taksi online", null,
      "Taman hiburan dalam ruangan, cocok untuk cuaca hujan.", "trans-studio", [4, 4, 3, 4]],
    ["Cihampelas Walk", "aktivitas", "hiburan", "Cihampelas", -6.8968, 107.6058, 0, 150000, 150, "Siang-malam", true, true, true, true, "Angkot Ciroyom-Dago melintas Jl. Cihampelas", null,
      "Pusat belanja terbuka dengan banyak tempat makan dan area bermain anak.", "cihampelas-walk", [4, 4, 3]],
    ["Pasar Baru Trade Center", "oleh-oleh", "fesyen", "Pasar Baru", -6.9188, 107.6052, 20000, 300000, 90, "Pagi-sore", false, true, true, true, "Dekat Alun-Alun dan Jl. Otto Iskandardinata", null,
      "Pusat tekstil dan fesyen murah, cocok untuk oleh-oleh pakaian dan kain.", "pasar-baru", [4, 4, 5, 4, 3, 4]],
    ["Kartika Sari", "oleh-oleh", "makanan", "Pasir Kaliki", -6.9120, 107.5980, 20000, 100000, 30, "Pagi-malam", true, true, true, true, "Dekat jalur angkot kota", 7,
      "Toko oleh-oleh kue dan makanan khas Bandung untuk dibawa pulang.", "kartika-sari", [5, 5, 5, 4, 5]],
    ["Brownies Kukus Amanda", "oleh-oleh", "makanan", "Setiabudi", -6.8751, 107.5936, 30000, 80000, 30, "Pagi-malam", true, true, true, false, "Dekat Jl. Setiabudi, kendaraan online mudah", 5,
      "Brownies kukus khas Bandung yang populer sebagai oleh-oleh.", "brownies-amanda", [5, 5, 4, 5]],
    ["Batagor Kingsley", "oleh-oleh", "makanan", "Veteran", -6.9140, 107.6070, 15000, 60000, 45, "Siang-malam", true, true, true, true, "Dekat Jl. Veteran, angkot kota tersedia", 3,
      "Batagor khas Bandung, ada kemasan kering untuk dibawa pulang.", "batagor-kingsley", [4, 5, 4, 5, 4, 4, 5, 4, 4, 4, 5, 4]],
    ["Sentra Jeans Cihampelas", "oleh-oleh", "fesyen", "Cihampelas", -6.8940, 107.6040, 80000, 400000, 90, "Siang-malam", false, true, true, true, "Angkot Ciroyom-Dago melintas Jl. Cihampelas", null,
      "Deretan toko jeans dan kaos di Jl. Cihampelas untuk oleh-oleh fesyen.", "jeans-cihampelas", [4, 4, 5]],
  ];

  const COMMENTS = {
    5: [
      ["Sangat layak dikunjungi, suasananya enak dan terawat.", "Keluarga dan teman", 50000, "Datang pagi supaya tidak ramai."],
      ["Pengalaman yang menyenangkan, harga masuk terjangkau.", "Pasangan", 30000, "Bawa uang tunai kecil."],
      ["Tempatnya bagus dan staf ramah, pasti kembali lagi.", "Wisatawan asing", 60000, "Siapkan waktu lebih banyak."],
    ],
    4: [
      ["Bagus, tapi cukup ramai saat akhir pekan.", "Keluarga", 45000, "Hindari hari Sabtu siang."],
      ["Menarik dan murah, fasilitas masih bisa ditingkatkan.", "Teman", 35000, "Pakai alas kaki nyaman."],
    ],
    3: [
      ["Cukup oke, tetapi antrean panjang dan area padat.", "Keluarga", 70000, "Datang saat hari kerja."],
    ],
  };

  const placesCol = app.findCollectionByNameOrId("places");
  const reviewsCol = app.findCollectionByNameOrId("reviews");
  const usersCol = app.findCollectionByNameOrId("users");

  // Pengguna contoh: satu akun demo (kata sandi diketahui) + 12 pengulas (kata sandi acak, tidak bisa login)
  const mkUser = (email, name, pass) => {
    const u = new Record(usersCol);
    u.set("email", email);
    u.set("name", name);
    u.set("emailVisibility", false);
    u.set("verified", true);
    u.setPassword(pass);
    app.save(u);
    return u;
  };
  mkUser("demo@jejakbandung.id", "Akun Demo", "Demo12345");
  const reviewers = [];
  for (let i = 1; i <= 12; i++) {
    const n = String(i).padStart(2, "0");
    reviewers.push(mkUser(`pengulas${n}@jejakbandung.id`, `Pengulas ${n}`, $security.randomString(24)));
  }

  for (const p of PLACES) {
    const rec = new Record(placesCol);
    rec.set("nama", p[0]);
    rec.set("tipe", p[1]);
    rec.set("kategori", p[2]);
    rec.set("area", p[3]);
    rec.set("alamat", `${p[3]}, Kota Bandung`);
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
    rec.set("foto", PHOTO(p[17]));
    rec.set("skor_rating", 0);
    rec.set("jumlah_ulasan", 0);
    rec.set("hidden_gem", false);
    app.save(rec);

    p[18].forEach((rating, i) => {
      const pool = COMMENTS[rating];
      const c = pool[i % pool.length];
      const rv = new Record(reviewsCol);
      rv.set("place", rec.id);
      rv.set("user", reviewers[i].id);
      rv.set("nama_pengulas", reviewers[i].getString("name"));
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
  // down: hapus data contoh
  for (const name of ["reviews", "places"]) {
    const recs = app.findRecordsByFilter(name, "id != ''", "", 0, 0);
    recs.forEach((r) => app.delete(r));
  }
  const users = app.findRecordsByFilter(
    "users",
    "email = 'demo@jejakbandung.id' || email ~ 'pengulas%@jejakbandung.id'",
    "",
    0,
    0
  );
  users.forEach((u) => app.delete(u));
});

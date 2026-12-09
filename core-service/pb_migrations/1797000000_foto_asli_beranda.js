/// <reference path="../pb_data/types.d.ts" />
// Foto tempat: foto acak picsum.photos diganti.
// - Tempat yang tampil di Beranda (Terpopuler = paling banyak diulas, dan Hidden Gem) memakai foto asli berlisensi bebas dari
//   Wikimedia Commons, dengan kredit pembuat dan lisensi (field foto_kredit) serta halaman sumber (foto_sumber).
// - Tempat lain dikosongkan; aplikasi menampilkan ikon kategori.
// Foto ditautkan dari server Wikimedia (tidak disalin ke STB).
const FOTO = {
  "Alun-Alun Bandung": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Alun_-_Alun_Bandung_Masjid_Raya_Bandung.jpg/960px-Alun_-_Alun_Bandung_Masjid_Raya_Bandung.jpg",
    kredit: "Nuroni, CC BY-SA 4.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Alun_-_Alun_Bandung_Masjid_Raya_Bandung.jpg",
  },
  "Gedung Sate": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Gedung_Sate_Oktober_2024_-_Rahmatdenas_%28cropped%29.jpg/960px-Gedung_Sate_Oktober_2024_-_Rahmatdenas_%28cropped%29.jpg",
    kredit: "Rahmatdenas, CC BY-SA 4.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Gedung_Sate_Oktober_2024_-_Rahmatdenas_(cropped).jpg",
  },
  "Jalan Braga": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Buildings_at_Braga_Street.jpg/960px-Buildings_at_Braga_Street.jpg",
    kredit: "Jagawana (id.wikipedia), CC BY-SA 3.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Buildings_at_Braga_Street.jpg",
  },
  "Saung Angklung Udjo": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Saung_Angklung_Udjo.JPG/960px-Saung_Angklung_Udjo.JPG",
    kredit: "Midori, CC BY 3.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Saung_Angklung_Udjo.JPG",
  },
  "Hutan Kota Babakan Siliwangi": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Babakan_Siliwangi_1.jpg/960px-Babakan_Siliwangi_1.jpg",
    kredit: "Pijri Paijar, CC BY-SA 4.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Babakan_Siliwangi_1.jpg",
  },
  "Museum Geologi": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Bandung%2C_Museum_Geologi.jpg/960px-Bandung%2C_Museum_Geologi.jpg",
    kredit: "KemejaAmir8876, CC BY-SA 4.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Bandung,_Museum_Geologi.jpg",
  },
  "Museum Konferensi Asia Afrika": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Merdeka_building_in_asia_afrika.jpg/960px-Merdeka_building_in_asia_afrika.jpg",
    kredit: "Baqotun0023, CC BY 4.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Merdeka_building_in_asia_afrika.jpg",
  },
  "Museum Sri Baduga": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Museum_Sri_Baduga_-_facade_bangunan.jpg/960px-Museum_Sri_Baduga_-_facade_bangunan.jpg",
    kredit: "Rahmaziz, CC BY-SA 4.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Museum_Sri_Baduga_-_facade_bangunan.jpg",
  },
  "Museum Mandala Wangsit Siliwangi": {
    foto: "https://upload.wikimedia.org/wikipedia/commons/d/d0/Museum_Mandala_Wangsit_Siliwangi.JPG",
    kredit: "TiraSadiyah, CC BY-SA 3.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Museum_Mandala_Wangsit_Siliwangi.JPG",
  },
  "Monumen Perjuangan Rakyat Jawa Barat": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Monumen_Perjuangan_Rakyat_Jawa_Barat_01.jpg/960px-Monumen_Perjuangan_Rakyat_Jawa_Barat_01.jpg",
    kredit: "RiskiAndikaS, CC BY-SA 4.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Monumen_Perjuangan_Rakyat_Jawa_Barat_01.jpg",
  },
  "Museum Barli": {
    foto: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Tampak_Depan_Museum_Barli_2023-03-18.jpg/960px-Tampak_Depan_Museum_Barli_2023-03-18.jpg",
    kredit: "Utari Akhir Gusti, CC BY-SA 4.0, via Wikimedia Commons",
    sumber: "https://commons.wikimedia.org/wiki/File:Tampak_Depan_Museum_Barli_2023-03-18.jpg",
  },
};

// Seed foto lama, hanya untuk down.
const SEED = {
  "Gedung Sate": "gedung-sate",
  "Museum Geologi": "museum-geologi",
  "Museum Konferensi Asia Afrika": "museum-kaa",
  "Saung Angklung Udjo": "angklung-udjo",
  "Kebun Binatang Bandung": "kebun-binatang",
  "Alun-Alun Bandung": "alun-alun",
  "Jalan Braga": "jalan-braga",
  "Trans Studio Bandung": "trans-studio",
  "Cihampelas Walk": "cihampelas-walk",
  "Pasar Baru Trade Center": "pasar-baru",
  "Kartika Sari": "kartika-sari",
  "Brownies Kukus Amanda": "brownies-amanda",
  "Batagor Kingsley": "batagor-kingsley",
  "Sentra Jeans Cihampelas": "jeans-cihampelas",
  "Museum Sri Baduga": "sri-baduga",
  "Museum Pos Indonesia": "museum-pos",
  "Museum Mandala Wangsit Siliwangi": "mandala-wangsit",
  "Monumen Perjuangan Rakyat Jawa Barat": "monju",
  "Museum Barli": "museum-barli",
  "Teras Cikapundung BBWS": "teras-cikapundung",
  "Hutan Kota Babakan Siliwangi": "babakan-siliwangi",
  "Taman Pustaka Bunga": "pustaka-bunga",
  "Taman Vanda": "taman-vanda",
  "Taman Super Hero": "taman-superhero",
  "Paskal Food Market": "paskal-food-market",
  "Sentra Sepatu Cibaduyut": "cibaduyut"
};

migrate((app) => {
  const col = app.findCollectionByNameOrId("places");
  col.fields.add(new TextField({ name: "foto_kredit", max: 200 }));
  col.fields.add(new TextField({ name: "foto_sumber", max: 300 }));
  app.save(col);

  for (const r of app.findRecordsByFilter("places", "id != ''", "", 0, 0)) {
    const foto = r.getString("foto");
    const f = FOTO[r.getString("nama")];
    if (f) {
      r.set("foto", f.foto);
      r.set("foto_kredit", f.kredit);
      r.set("foto_sumber", f.sumber);
    } else if (!foto || foto.startsWith("https://picsum.photos/")) {
      r.set("foto", "");
    } else {
      continue; // foto yang diisi admin lewat dashboard dibiarkan
    }
    app.save(r);
  }
}, (app) => {
  for (const r of app.findRecordsByFilter("places", "id != ''", "", 0, 0)) {
    const s = SEED[r.getString("nama")];
    if (s) {
      r.set("foto", `https://picsum.photos/seed/jb-${s}/800/500`);
      app.save(r);
    }
  }
  const col = app.findCollectionByNameOrId("places");
  col.fields.removeByName("foto_kredit");
  col.fields.removeByName("foto_sumber");
  app.save(col);
});

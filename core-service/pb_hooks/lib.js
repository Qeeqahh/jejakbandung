// Logika domain JejakBandung (dipakai oleh hook PocketBase dan diuji dengan Node).
// Core subdomain: "Peringkat & Ulasan" (skor, Terverifikasi, Hidden Gem).

// Shared kernel: Batas Wilayah Kota Bandung (kotak pembatas, perkiraan).
const BANDUNG = { minLat: -6.98, maxLat: -6.8, minLng: 107.53, maxLng: 107.74 };

// Parameter peringkat
const HALF_LIFE_DAYS = 180; // bobot ulasan separuh setiap 180 hari (kebaruan)
const PRIOR_MEAN = 3.5; // rata-rata awal agar tempat dengan 1 ulasan tidak langsung teratas
const PRIOR_WEIGHT = 3; // seberapa kuat rata-rata awal (jumlah ulasan "semu")
const GEM_MIN_AVG = 4.5; // Hidden Gem: rating berbobot minimal
const GEM_MAX_REVIEWS = 10; // ...dan jumlah ulasan di bawah batas ini
const CHECKIN_RADIUS_M = 200; // jarak maksimum check-in dari titik tempat
const CHECKIN_VALID_DAYS = 7; // check-in dianggap berlaku untuk ulasan selama 7 hari

function round2(x) {
  return Math.round(x * 100) / 100;
}

function inBandung(lat, lng) {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    lat >= BANDUNG.minLat &&
    lat <= BANDUNG.maxLat &&
    lng >= BANDUNG.minLng &&
    lng <= BANDUNG.maxLng
  );
}

// Jarak dua koordinat dalam meter (rumus haversine)
function haversineM(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// rows: [{ rating: 1..5, createdMs: epoch ms }]
function computeStats(rows, nowMs) {
  let wSum = 0;
  let wrSum = 0;
  for (const r of rows) {
    const ageDays = Math.max(0, (nowMs - r.createdMs) / 86400000);
    const w = Math.pow(0.5, ageDays / HALF_LIFE_DAYS);
    wSum += w;
    wrSum += w * r.rating;
  }
  const n = rows.length;
  const avg = wSum > 0 ? wrSum / wSum : 0;
  const skor = n === 0 ? 0 : (wrSum + PRIOR_WEIGHT * PRIOR_MEAN) / (wSum + PRIOR_WEIGHT);
  const gem = n > 0 && n < GEM_MAX_REVIEWS && avg >= GEM_MIN_AVG;
  return {
    skor_rating: round2(skor),
    jumlah_ulasan: n,
    hidden_gem: gem,
    rata_berbobot: round2(avg),
  };
}

function parseMs(s) {
  const t = new Date(String(s).replace(" ", "T")).getTime();
  return isNaN(t) ? Date.now() : t;
}

// Hitung ulang statistik sebuah tempat dari seluruh ulasannya.
// Dipanggil setelah ulasan dibuat, diubah, atau dihapus (peristiwa UlasanDitambahkan).
function recomputePlace(app, placeId) {
  let place;
  try {
    place = app.findRecordById("places", placeId);
  } catch (_) {
    return; // tempat sudah dihapus (cascade)
  }
  const recs = app.findRecordsByFilter("reviews", "place = {:p}", "-created", 0, 0, { p: placeId });
  const rows = recs.map((r) => ({
    rating: r.getInt("rating"),
    createdMs: parseMs(r.getString("created")),
  }));
  const st = computeStats(rows, Date.now());
  place.set("skor_rating", st.skor_rating);
  place.set("jumlah_ulasan", st.jumlah_ulasan);
  place.set("hidden_gem", st.hidden_gem);
  app.save(place);
}

module.exports = {
  BANDUNG,
  HALF_LIFE_DAYS,
  PRIOR_MEAN,
  PRIOR_WEIGHT,
  GEM_MIN_AVG,
  GEM_MAX_REVIEWS,
  CHECKIN_RADIUS_M,
  CHECKIN_VALID_DAYS,
  inBandung,
  haversineM,
  computeStats,
  recomputePlace,
  parseMs,
};

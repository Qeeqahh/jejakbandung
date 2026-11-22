// Uji unit logika domain (peringkat, hidden gem, jarak, batas wilayah). Jalankan: node tests/lib.test.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const lib = createRequire(import.meta.url)("../core-service/pb_hooks/lib.js");
const DAY = 86400000;
const now = Date.now();
let n = 0;
const t = (name, fn) => { fn(); n++; console.log("PASS ", name); };

t("tanpa ulasan: skor 0, bukan hidden gem", () => {
  const s = lib.computeStats([], now);
  assert.equal(s.skor_rating, 0); assert.equal(s.jumlah_ulasan, 0); assert.equal(s.hidden_gem, false);
});
t("1 ulasan bintang 5 tidak langsung mengalahkan banyak ulasan bagus", () => {
  const one = lib.computeStats([{ rating: 5, createdMs: now }], now);
  const many = lib.computeStats(Array.from({ length: 20 }, () => ({ rating: 5, createdMs: now })), now);
  assert.ok(one.skor_rating < many.skor_rating);
});
t("ulasan baru lebih berbobot dari ulasan lama", () => {
  const recentGood = lib.computeStats([{ rating: 5, createdMs: now }, { rating: 1, createdMs: now - 720 * DAY }], now);
  const oldGood = lib.computeStats([{ rating: 1, createdMs: now }, { rating: 5, createdMs: now - 720 * DAY }], now);
  assert.ok(recentGood.rata_berbobot > oldGood.rata_berbobot);
});
t("hidden gem: rating tinggi dan ulasan < 10", () => {
  const few = lib.computeStats(Array.from({ length: 3 }, () => ({ rating: 5, createdMs: now })), now);
  const many = lib.computeStats(Array.from({ length: 10 }, () => ({ rating: 5, createdMs: now })), now);
  const low = lib.computeStats(Array.from({ length: 3 }, () => ({ rating: 3, createdMs: now })), now);
  assert.equal(few.hidden_gem, true);
  assert.equal(many.hidden_gem, false);
  assert.equal(low.hidden_gem, false);
});
t("haversine: Gedung Sate ke Alun-Alun sekitar 2 km", () => {
  const d = lib.haversineM(-6.9025, 107.6191, -6.9219, 107.6069);
  assert.ok(d > 2000 && d < 3000, String(d));
  assert.equal(Math.round(lib.haversineM(-6.9, 107.6, -6.9, 107.6)), 0);
});
t("batas wilayah Kota Bandung", () => {
  assert.equal(lib.inBandung(-6.9175, 107.6092), true);
  assert.equal(lib.inBandung(-6.8, 107.9), false); // arah Lembang/Subang
  assert.equal(lib.inBandung(-6.2, 106.8), false); // Jakarta
});
console.log(`\n${n} uji lulus`);

// Uji asap end-to-end lewat gateway. Jalankan (Node 18+):
//   BASE_URL=http://192.168.1.103:8080/api API_KEY=<key-partner> node tests/smoke.mjs
// Membuat satu akun uji baru setiap dijalankan.
const BASE = (process.env.BASE_URL || "http://127.0.0.1/api").replace(/\/$/, "");
const KEY = process.env.API_KEY || "";

let pass = 0;
let fail = 0;
function check(name, ok, extra = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  -> " + extra : ""}`);
  ok ? pass++ : fail++;
}
async function call(method, path, { body, token, key } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (key) headers["X-API-Key"] = key;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch (_) {}
  return { status: res.status, data };
}

function places_dummy_id() { return "aaaaaaaaaaaaaaa"; }
const stamp = Date.now();
const email = `uji${stamp}@jejakbandung.id`;
const password = "Uji12345!";

// 1. Gateway dan akses
let r = await call("GET", "/health");
check("GET /health 200", r.status === 200 && r.data?.gateway === "ok");

r = await call("GET", "/places");
check("GET /places tanpa kredensial -> 401", r.status === 401);

r = await call("GET", "/places", { key: "salah" });
check("GET /places dengan API key salah -> 401", r.status === 401);

if (KEY) {
  r = await call("GET", "/places?perPage=3", { key: KEY });
  check("GET /places dengan API key partner -> 200", r.status === 200 && r.data?.items?.length > 0);
}

// 1b. Token palsu tidak boleh menggantikan API key (gateway memeriksa keaslian JWT ke core)
r = await call("GET", "/places", { token: "x" });
check("GET /places dengan Bearer palsu -> 401", r.status === 401, `status ${r.status}`);

r = await call("GET", "/reviews", { token: "x" });
check("GET /reviews dengan Bearer palsu -> 401", r.status === 401, `status ${r.status}`);

// Berbentuk JWT (tiga bagian base64) tetapi tanda tangannya palsu
const fakeJwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFhYWFhYWFhYWFhYWFhYSIsInR5cGUiOiJhdXRoIn0.tanda-tangan-palsu";
r = await call("GET", "/places", { token: fakeJwt });
check("GET /places dengan JWT bertanda tangan palsu -> 401", r.status === 401, `status ${r.status}`);

// 2. Akun
r = await call("POST", "/auth/register", { body: { email, password, passwordConfirm: password, name: "Akun Uji" } });
check("POST /auth/register 200", r.status === 200, `status ${r.status}`);

r = await call("POST", "/auth/login", { body: { identity: email, password } });
const token = r.data?.token;
const uid = r.data?.record?.id;
check("POST /auth/login mengembalikan token", r.status === 200 && !!token);

r = await call("POST", "/auth/login", { body: { identity: email, password: "salah-banget" } });
check("Login password salah -> 400", r.status === 400);

// 2b. Profil: ubah minat sendiri
r = await call("PATCH", `/users/${uid}`, { token, body: { minat: ["alam", "sejarah"] } });
check("PATCH /users/{id} mengubah minat sendiri", r.status === 200 && r.data.minat?.length === 2, `status ${r.status}`);
r = await call("PATCH", `/users/${places_dummy_id()}`, { token, body: { minat: ["alam"] } });
check("Tidak boleh mengubah profil orang lain", r.status === 404 || r.status === 403, `status ${r.status}`);
r = await call("PATCH", `/users/${uid}`, { key: KEY || "x", body: { minat: ["alam"] } });
check("Ubah profil tanpa JWT -> 401", r.status === 401);

if (KEY) {
  r = await call("GET", "/checkins", { key: KEY });
  check("Riwayat check-in dengan API key saja -> 401 (butuh JWT)", r.status === 401, `status ${r.status}`);
}

// 3. Katalog dan pencarian
r = await call("GET", "/places?perPage=50&sort=-skor_rating,-jumlah_ulasan", { token });
check("Terpopuler: urut skor menurun", r.status === 200 && r.data.items[0].skor_rating >= r.data.items[1].skor_rating);
const places = r.data?.items || [];

r = await call("GET", "/places?filter=" + encodeURIComponent("(hidden_gem=true)"), { token });
check("Hidden Gem hanya jumlah_ulasan < 10", r.status === 200 && r.data.items.length > 0 && r.data.items.every((p) => p.jumlah_ulasan < 10));

r = await call("GET", "/places?filter=" + encodeURIComponent("(tipe='aktivitas' && ramah_anak=true && biaya_max<=100000)"), { token });
check("Filter aktivitas ramah anak + budget", r.status === 200 && r.data.items.every((p) => p.ramah_anak && p.biaya_max <= 100000));

r = await call("GET", "/places?filter=" + encodeURIComponent("(nama~'braga')"), { token });
check("Pencarian teks bebas (nama)", r.status === 200 && r.data.items.length >= 1);

// 4. Aturan akses data
const target = places.find((p) => p.nama === "Museum Konferensi Asia Afrika") || places[0];
r = await call("POST", "/places", { token, body: { nama: "Tempat Palsu", tipe: "aktivitas", kategori: "alam", lat: -6.9, lng: 107.6 } });
check("Pengguna biasa tidak boleh membuat tempat", r.status === 403 || r.status === 400 || r.status === 404, `status ${r.status}`);

// 5. Check-in
r = await call("POST", "/checkins", { token, body: { place: target.id, lat: -6.8, lng: 107.9 } });
check("Check-in di luar Kota Bandung ditolak", r.status === 400);

r = await call("POST", "/checkins", { token, body: { place: target.id, lat: target.lat + 0.02, lng: target.lng + 0.02 } });
check("Check-in terlalu jauh dari tempat ditolak", r.status === 400);

// 6. Ulasan tanpa check-in -> belum terverifikasi
const before = target;
r = await call("POST", "/reviews", { token, body: { place: target.id, rating: 5, komentar: "Ulasan uji pertama", cocok_untuk: "Keluarga", biaya: 10000, tips: "Datang pagi" } });
check("Ulasan tanpa check-in tersimpan, belum Terverifikasi", r.status === 200 && r.data.terverifikasi === false, `status ${r.status}`);
const reviewId = r.data?.id;
check("Pemilik ulasan diisi server dari token", r.data?.user === uid);
check("Nama pengulas disalin dari profil", r.data?.nama_pengulas === "Akun Uji", String(r.data?.nama_pengulas));

r = await call("POST", "/reviews", { token, body: { place: target.id, rating: 4, komentar: "Ulasan kedua" } });
check("Satu pengguna hanya satu ulasan per tempat", r.status === 400);

r = await call("GET", `/places/${target.id}`, { token });
check("Statistik tempat diperbarui setelah ulasan", r.status === 200 && r.data.jumlah_ulasan === before.jumlah_ulasan + 1, `jumlah ${before.jumlah_ulasan} -> ${r.data?.jumlah_ulasan}, skor ${before.skor_rating} -> ${r.data?.skor_rating}`);

// 7. Check-in valid -> ulasan baru terverifikasi
const other = places.find((p) => p.id !== target.id && p.tipe === "aktivitas");
r = await call("POST", "/checkins", { token, body: { place: other.id, lat: other.lat, lng: other.lng } });
check("Check-in di lokasi tempat berhasil", r.status === 200 && r.data.jarak_m <= 200, `jarak ${r.data?.jarak_m} m`);

r = await call("POST", "/reviews", { token, body: { place: other.id, rating: 5, komentar: "Ulasan setelah check-in", terverifikasi: true } });
check("Klien tidak boleh mengisi terverifikasi sendiri", r.status === 400 || r.status === 403, `status ${r.status}`);

r = await call("POST", "/reviews", { token, body: { place: other.id, rating: 5, komentar: "Ulasan setelah check-in" } });
check("Ulasan setelah check-in mendapat badge Terverifikasi", r.status === 200 && r.data.terverifikasi === true);

// 8. Validasi
r = await call("POST", "/reviews", { token, body: { place: places[3].id, rating: 9, komentar: "rating tidak valid" } });
check("Rating di luar 1-5 ditolak", r.status === 400);

// 9. Pembersihan ulasan uji dan cek statistik kembali
if (reviewId) {
  r = await call("DELETE", `/reviews/${reviewId}`, { token });
  check("Hapus ulasan sendiri -> 204", r.status === 204);
  r = await call("GET", `/places/${target.id}`, { token });
  check("Statistik kembali setelah ulasan dihapus", r.data?.jumlah_ulasan === before.jumlah_ulasan);
}

console.log(`\nHasil: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

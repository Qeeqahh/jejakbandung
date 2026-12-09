# JejakBandung: Microservice Tempat Wisata dan Oleh-oleh Kota Bandung

Tugas Besar TST × PWAM (II3160 Teknologi Sistem Terintegrasi, II3140 Pengembangan Aplikasi Web & Mobile), tema **Tourism**.

Kelompok `jejakbandung`:
Indanna Halwah Raqiqah Masyhur (18224014), Rafeyfa Dea Putri Ramadhani (18224044).

| | |
|---|---|
| URL layanan | `https://jejakbandung.stei.site/api` (kelas K02) |
| Repositori | github.com/Qeeqahh/jejakbandung |
| Dokumentasi API | Swagger UI: `https://jejakbandung.stei.site/api/docs` (dari `docs/openapi.yaml`), koleksi Postman di `postman/` |

## 1. Ringkasan

JejakBandung membantu wisatawan menemukan aktivitas dan oleh-oleh di Kota Bandung, membaca ulasan terstruktur yang tepercaya, dan (pada Tugas 3) menyusun itinerary otomatis. Repositori ini berisi **core-service** yang berjalan di STB: Katalog Tempat, Ulasan & Peringkat, dan check-in GPS, dengan autentikasi dan otorisasi.

Cakupan wilayah dibatasi pada **Kota Bandung**. Koordinat tempat dan check-in di luar batas kota ditolak oleh server.

## 2. Arsitektur

```
Aplikasi mobile / kelompok lain
        |  HTTPS
        v
 Cloudflare Tunnel  (jejakbandung.stei.site, tanpa membuka port)
        |
        v
+----------------------------- STB (Docker) -----------------------------+
|  tunnel (cloudflared) --> gateway (Nginx) --> core-service (PocketBase) |
|                           - rate limit          - Katalog Tempat        |
|                           - X-API-Key / JWT     - Ulasan & Peringkat    |
|                           - hanya rute terdaftar- Check-in GPS          |
|                                                 - Autentikasi (users)   |
|                                                 - SQLite (volume)       |
+-------------------------------------------------------------------------+
```

| Kontainer | Peran | Batas |
|---|---|---|
| `core-service` | PocketBase + hook domain + migrasi skema dan data contoh | 256 MB, 0.5 CPU |
| `gateway` | Nginx: rate limit, cek API key atau JWT, routing | 64 MB, 0.25 CPU |
| `tunnel` | Cloudflare Tunnel ke `gateway:80` | 64 MB, 0.25 CPU |

Semua kontainer memakai `restart: unless-stopped`. Rahasia (password admin, API key, token tunnel) hanya di `.env` dan tidak masuk repositori. Dashboard PocketBase hanya terbuka di LAN (`:8091`) dan tidak dilewatkan gateway atau tunnel.

### Pemetaan ke model domain (Tugas 1)

| Bounded context / subdomain | Implementasi |
|---|---|
| Katalog Tempat (supporting) | koleksi `places` |
| Pencarian & Beranda (supporting) | parameter `filter` dan `sort` pada `GET /places` (Terpopuler, Hidden Gem, filter kebutuhan) |
| Peringkat & Ulasan (core) | koleksi `reviews`, hook skor berbobot, badge Terverifikasi, Hidden Gem |
| Check-in (core) | koleksi `checkins`, validasi jarak dan batas wilayah |
| Autentikasi Pengguna (generic) | koleksi `users` (JWT) |
| Itinerary Otomatis (core) | Tugas 3, di layanan integrasi di luar STB |

### Logika domain (core)

- **Skor rating** `skor_rating`: rata-rata berbobot kebaruan (ulasan separuh bobot tiap 180 hari), lalu digabung dengan rata-rata awal 3.5 berbobot 3 ulasan agar satu ulasan bintang 5 tidak langsung menjadi teratas.
- **Hidden Gem**: rata-rata berbobot ≥ 4.5 dan `jumlah_ulasan` < 10.
- **Terverifikasi**: ulasan mendapat `terverifikasi = true` bila pengulas check-in di tempat itu dalam 7 hari terakhir. Nilai ini ditentukan server; klien tidak bisa mengisinya.
- **Check-in**: koordinat harus di Kota Bandung dan dalam radius 200 m dari titik tempat (haversine).
- **Peristiwa UlasanDitambahkan**: setelah ulasan dibuat, diubah, atau dihapus, statistik tempat (`skor_rating`, `jumlah_ulasan`, `hidden_gem`) dihitung ulang.
- Satu pengguna hanya boleh satu ulasan per tempat.

Kode: `core-service/pb_hooks/lib.js` (logika murni, diuji dengan Node) dan `core-service/pb_hooks/jejakbandung.pb.js` (hook).

### Kategori tempat

Satu tempat punya satu kategori, yaitu **alasan utama orang datang**. Sifat seperti "spot foto", "gratis", atau "ramah anak" bukan kategori; sifat disimpan di field boolean dan biaya.

| Tipe | Kode | Masuk sini kalau… |
|---|---|---|
| aktivitas | `sejarah` | ingin melihat bangunan atau museum bersejarah |
| aktivitas | `alam` | ingin ruang terbuka, hijau, taman kota |
| aktivitas | `seni-budaya` | menonton pertunjukan, melihat karya seni, ikut workshop |
| aktivitas | `hiburan` | wahana atau rekreasi berbayar, mal |
| aktivitas | `kuliner` | makan atau nongkrong di tempat |
| oleh-oleh | `makanan` | makanan untuk dibawa pulang |
| oleh-oleh | `fesyen` | pakaian, kain, sepatu, batik |
| oleh-oleh | `kerajinan` | barang buatan tangan selain pakaian |

Kode `kafe-foto` dan `workshop-budaya` diganti `kuliner` dan `seni-budaya` lewat migrasi `1796000000` agar kode sama dengan artinya.

**Foto tempat.** Foto acak dari picsum.photos diganti lewat migrasi `1797000000`. Sebelas tempat yang tampil di Beranda (ditambah Kampus ITB Ganesha lewat migrasi `1797000200`) (Terpopuler, yaitu paling banyak diulas, dan Hidden Gem) memakai foto asli berlisensi bebas dari Wikimedia Commons. Pembuat dan lisensinya disimpan di `foto_kredit`, halaman sumbernya di `foto_sumber`, dan keduanya ditampilkan di halaman Detail aplikasi. Foto ditautkan dari server Wikimedia, tidak disalin ke STB. Tempat lain `foto`-nya kosong, dan aplikasi menampilkan ikon kategori.

## 3. Daftar endpoint

Base URL: `https://jejakbandung.stei.site/api`. Kontrak lengkap di `docs/openapi.yaml`, dan bisa dicoba langsung lewat Swagger UI di `https://jejakbandung.stei.site/api/docs` (tombol **Authorize** untuk mengisi `X-API-Key` atau token JWT).

| Metode | Path | Auth | Keterangan |
|---|---|---|---|
| GET | `/health` | tidak ada | Cek gateway |
| GET | `/health/core` | tidak ada | Cek core-service |
| GET | `/docs` | tidak ada | Dokumentasi interaktif (Swagger UI) |
| GET | `/openapi.yaml` | tidak ada | Kontrak OpenAPI 3.0.3 |
| POST | `/auth/register` | tidak ada | Daftar (`email`, `password`, `passwordConfirm`, `name`) |
| POST | `/auth/login` | tidak ada | Login, mengembalikan `token` (JWT) |
| POST | `/auth/refresh` | JWT | Perpanjang token |
| PATCH | `/users/{id}` | JWT (akun sendiri) | Ubah profil, mis. `minat` untuk daftar Cocok Untukmu |
| GET | `/places` | API key atau JWT | Daftar tempat dengan `filter`, `sort`, `page`, `perPage` |
| GET | `/places/{id}` | API key atau JWT | Detail tempat |
| GET | `/reviews` | API key atau JWT | Daftar ulasan, mis. `?filter=(place="ID")&expand=user` |
| POST | `/reviews` | JWT | Tulis ulasan |
| PATCH/DELETE | `/reviews/{id}` | JWT (pemilik) | Ubah/hapus ulasan sendiri |
| POST | `/checkins` | JWT | Check-in GPS |
| GET | `/checkins` | JWT | Riwayat check-in sendiri |

Penulisan data tempat (POST/PATCH/DELETE `/places`) hanya untuk superuser dan tidak dibuka lewat API publik.

### Otorisasi

- **Pengguna aplikasi**: `Authorization: Bearer <token>` dari `/auth/login`.
- **Kelompok lain** (server ke server): header `X-API-Key: <key>`, satu key per kelompok. Key dapat dicabut dengan menghapusnya dari `PARTNER_API_KEYS`.
- Gateway memeriksa **keaslian** JWT sebelum meneruskan permintaan: lewat subrequest internal `auth_request` ke `POST /api/collections/users/auth-refresh` di core-service. Token palsu atau kedaluwarsa dijawab `401`, jadi header `Bearer` sembarang tidak bisa menggantikan API key.
- `/checkins` dan `/users/{id}` hanya menerima JWT valid; API key partner tidak cukup karena datanya milik pengguna login.
- Tanpa kredensial yang valid, rute terlindungi menjawab `401`. Batas pemanggilan 10 permintaan/detik per klien (burst 20), lebih dari itu `429`.

## 4. Cara mendapat akses (untuk kelompok lain)

1. Buka GitHub Issue di repositori ini dengan judul "Minta API key" dan sebutkan nama kelompok, atau hubungi kami lewat kanal kelas.
2. Kami mengirim API key khusus kelompokmu dan satu akun uji: `demo@jejakbandung.id` (data uji).
3. Baca dan coba endpoint di `https://jejakbandung.stei.site/api/docs`, atau pakai koleksi Postman di `postman/` dan `api.http`.
4. Laporkan bug lewat GitHub Issue.

Kesepakatan integrasi (endpoint yang dipakai, format data, batas pemanggilan, kontak) kami catat di README kedua kelompok.

## 5. Contoh request

```bash
BASE=https://jejakbandung.stei.site/api
KEY=<api-key-kelompokmu>

# Cek gateway
curl $BASE/health

# Terpopuler (API key)
curl -H "X-API-Key: $KEY" "$BASE/places?perPage=5&sort=-skor_rating,-jumlah_ulasan"

# Hidden Gem
curl -H "X-API-Key: $KEY" "$BASE/places?filter=(hidden_gem=true)"

# Aktivitas ramah anak dengan budget maksimal 100000
curl -H "X-API-Key: $KEY" -G "$BASE/places" \
  --data-urlencode "filter=(tipe='aktivitas' && ramah_anak=true && biaya_max<=100000)"

# Login lalu check-in dan ulasan (JWT)
TOKEN=$(curl -s -X POST $BASE/auth/login -H 'Content-Type: application/json' \
  -d '{"identity":"demo@jejakbandung.id","password":"Demo12345"}' | jq -r .token)

curl -X POST $BASE/checkins -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"place":"<id-tempat>","lat":-6.9025,"lng":107.6191}'

curl -X POST $BASE/reviews -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"place":"<id-tempat>","rating":5,"komentar":"Bagus sekali","cocok_untuk":"Keluarga","biaya":20000,"tips":"Datang pagi"}'
```

Contoh respons `GET /places?perPage=1` (dipersingkat):

```json
{ "page": 1, "perPage": 1, "totalItems": 26, "totalPages": 26,
  "items": [ { "id": "abc123def456ghi", "nama": "Saung Angklung Udjo", "tipe": "aktivitas",
    "kategori": "seni-budaya", "lat": -6.89827, "lng": 107.6553, "skor_rating": 4.5,
    "jumlah_ulasan": 10, "hidden_gem": false } ] }
```

## 6. Menjalankan dan men-deploy di STB

Prasyarat: Docker dan Docker Compose di STB. Hanya kontainer microservice yang boleh berjalan di STB.

```bash
# di laptop: kirim proyek ke STB
scp -r jejakbandung root@<ip-stb>:/root/

# di STB
cd /root/jejakbandung
cp .env.example .env && nano .env     # isi PB_ADMIN_*, PARTNER_API_KEYS
docker compose up -d --build
docker compose ps
docker stats --no-stream
curl http://localhost:8080/api/health
```

Saat pertama dijalankan, core-service otomatis membuat skema, data contoh Kota Bandung (26 tempat dan ulasan contoh; Kebun Binatang Bandung dikeluarkan lewat migrasi `1797000100` karena tidak beroperasi sejak 2025; Kampus ITB Ganesha ditambahkan lewat `1797000200`; koordinat empat tempat seed awal diperbaiki dari OpenStreetMap lewat `1797000300`), serta akun `demo@jejakbandung.id`.

### Memperbarui STB setelah ada migrasi baru

Berkas migrasi dimasukkan ke image, jadi wajib `--build`. Migrasi yang sudah pernah jalan tidak diulang; data lama di volume `core_data` tetap aman.

```bash
docker compose cp core-service:/pb_data ./backup-$(date +%F)   # backup dulu
docker compose up -d --build core-service
docker compose logs --tail=30 core-service                     # harus ada "Server started", tanpa error
```

PocketBase tidak mencetak nama migrasi yang dijalankan, jadi hasilnya dicek dari data. Contoh untuk migrasi `1797000000` dan `1797000100` (hasil yang benar: `"totalItems":25`, `0`, `11`):

```bash
docker compose exec core-service wget -qO- "http://127.0.0.1:8090/api/collections/places/records?perPage=100&fields=nama,foto_kredit" > /tmp/places.json
grep -o '"totalItems":[0-9]*' /tmp/places.json; grep -c "Kebun Binatang" /tmp/places.json; grep -o '"foto_kredit":"[^"]' /tmp/places.json | wc -l
```

Untuk migrasi `1797000200` (ITB) dan `1797000300` (koordinat), hasil yang benar: `"totalItems":26`, `1`, dan `1`:

```bash
docker compose exec core-service wget -qO- "http://127.0.0.1:8090/api/collections/places/records?perPage=100&fields=nama,lat" > /tmp/places.json
grep -o '"totalItems":[0-9]*' /tmp/places.json; grep -c "Kampus ITB Ganesha" /tmp/places.json; grep -c '"lat":-6.89382' /tmp/places.json
```

### Cloudflare Tunnel (akses publik)

Tunnel `k02-jejakbandung` berjalan sebagai layanan `cloudflared` (systemd) di STB, bukan sebagai kontainer. Rute publik `jejakbandung.stei.site/api` diteruskan ke gateway di `localhost:80`, jadi tidak ada port yang dibuka di router.

Layanan `tunnel` di `docker-compose.yml` tetap disediakan sebagai alternatif (profil `tunnel`): isi `TUNNEL_TOKEN` di `.env`, lalu jalankan `docker compose --profile tunnel up -d`.

Cek dari mana saja: `curl https://jejakbandung.stei.site/api/health`.

### Operasional

```bash
docker compose logs -f gateway        # log gateway
docker compose exec core-service sh   # shell core-service
# backup database
docker compose cp core-service:/pb_data ./backup-$(date +%F)
```

Jika berkas `.sh` terbawa akhiran baris Windows (CRLF) dan gateway gagal start: `sed -i 's/\r$//' gateway/gateway-init.sh`.

## 7. Struktur repositori

```
docker-compose.yml        core-service, gateway, tunnel (mem_limit/cpus/restart)
.env.example              contoh variabel (rahasia ada di .env, tidak di-commit)
core-service/
  Dockerfile, entrypoint.sh
  pb_migrations/          skema (users, places, reviews, checkins) + data contoh
  pb_hooks/               logika domain (lib.js) dan hook
gateway/                  nginx.conf, gateway-init.sh
docs/openapi.yaml         kontrak API
postman/                  koleksi dan 3 environment (LAN, Cloudflare, lokal)
api.http                  REST Client VS Code
tests/                    lib.test.mjs (unit), smoke.mjs (end-to-end)
```

## 8. Pengujian

```bash
node tests/lib.test.mjs                                   # 6 uji unit logika domain
BASE_URL=http://<host>/api API_KEY=<key> node tests/smoke.mjs   # 32 uji end-to-end
```

Cakupan uji end-to-end: akses (tanpa kredensial, key salah, key partner, JWT, Bearer palsu, JWT bertanda tangan palsu, check-in dengan API key saja), registrasi dan login, Terpopuler, Hidden Gem, filter dan pencarian teks, larangan membuat tempat oleh pengguna biasa, check-in di luar Bandung dan terlalu jauh, ulasan (pemilik dari token, satu ulasan per tempat, rating 1 sampai 5), pembaruan statistik, badge Terverifikasi, dan penghapusan ulasan.

## 9. Catatan dan batasan

- Seluruh data tempat, harga, jam buka, dan koordinat bersifat **data contoh/perkiraan** untuk demo. Periksa ulang sebelum dipakai di luar tugas ini; perbaiki lewat dashboard PocketBase (`http://<ip-stb>:8091/_/`) bila titik koordinat meleset.
- Tidak ada data pribadi asli; akun dan ulasan contoh hanya untuk uji.
- Integrasi dengan kelompok lain dan Itinerary Otomatis (algoritma + OSRM) 
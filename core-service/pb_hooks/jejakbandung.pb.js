/// <reference path="../pb_data/types.d.ts" />
// Hook domain JejakBandung. Setiap callback memuat lib.js sendiri (konteks JS PocketBase terisolasi).

// ---- Check-in: harus di Kota Bandung dan dekat titik tempat -----------------------
onRecordCreateRequest((e) => {
  const lib = require(`${__hooks}/lib.js`);
  if (!e.auth) throw new UnauthorizedError("Login diperlukan untuk check-in.");

  const lat = e.record.getFloat("lat");
  const lng = e.record.getFloat("lng");
  if (!lib.inBandung(lat, lng)) {
    throw new BadRequestError("Posisi di luar Kota Bandung. Layanan ini hanya mencakup Kota Bandung.");
  }

  let place;
  try {
    place = $app.findRecordById("places", e.record.getString("place"));
  } catch (_) {
    throw new BadRequestError("Tempat tidak ditemukan.");
  }

  const jarak = lib.haversineM(lat, lng, place.getFloat("lat"), place.getFloat("lng"));
  if (jarak > lib.CHECKIN_RADIUS_M) {
    throw new BadRequestError(
      `Terlalu jauh dari lokasi (${Math.round(jarak)} m). Check-in hanya dalam radius ${lib.CHECKIN_RADIUS_M} m.`
    );
  }

  e.record.set("user", e.auth.id);
  e.record.set("jarak_m", Math.round(jarak));
  e.next();
}, "checkins");

// ---- Ulasan: pemilik = pengguna login; badge Terverifikasi dari check-in ----------
onRecordCreateRequest((e) => {
  const lib = require(`${__hooks}/lib.js`);
  if (!e.auth) throw new UnauthorizedError("Login diperlukan untuk menulis ulasan.");

  const uid = e.auth.id;
  const pid = e.record.getString("place");
  e.record.set("user", uid);
  e.record.set("nama_pengulas", (e.auth.getString("name") || "Pengguna").slice(0, 80));

  let verified = false;
  try {
    const since = new Date(Date.now() - lib.CHECKIN_VALID_DAYS * 86400000)
      .toISOString()
      .replace("T", " ");
    $app.findFirstRecordByFilter(
      "checkins",
      "user = {:u} && place = {:p} && created >= {:s}",
      { u: uid, p: pid, s: since }
    );
    verified = true;
  } catch (_) {
    verified = false;
  }
  e.record.set("terverifikasi", verified);
  e.next();
}, "reviews");

// ---- Peristiwa UlasanDitambahkan/Diubah/Dihapus -> Katalog Tempat diperbarui ------
onRecordAfterCreateSuccess((e) => {
  const lib = require(`${__hooks}/lib.js`);
  lib.recomputePlace($app, e.record.getString("place"));
  e.next();
}, "reviews");

onRecordAfterUpdateSuccess((e) => {
  const lib = require(`${__hooks}/lib.js`);
  lib.recomputePlace($app, e.record.getString("place"));
  e.next();
}, "reviews");

onRecordAfterDeleteSuccess((e) => {
  const lib = require(`${__hooks}/lib.js`);
  lib.recomputePlace($app, e.record.getString("place"));
  e.next();
}, "reviews");

// ---- Titik koordinat tempat harus berada di Kota Bandung (shared kernel) ----------
onRecordCreateRequest((e) => {
  const lib = require(`${__hooks}/lib.js`);
  if (!lib.inBandung(e.record.getFloat("lat"), e.record.getFloat("lng"))) {
    throw new BadRequestError("Koordinat tempat harus berada di Kota Bandung.");
  }
  e.next();
}, "places");

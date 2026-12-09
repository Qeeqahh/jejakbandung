// Merapikan data TransitKu agar terbaca orang awam. Hanya memformat field yang dikirim TransitKu;
// tidak menambah informasi yang tidak ada di data (mis. jenis bus ditulis dari field `mode` apa adanya).

const WALK_M_PER_MIN = 80; // kecepatan jalan kaki santai, sekitar 4,8 km/jam

// Perkiraan menit jalan kaki ke halte, paling sedikit 1 menit. null bila jarak tidak diketahui.
export function walkMinutes(meters) {
  const m = Number(meters);
  if (meters == null || !Number.isFinite(m) || m < 0) return null;
  return Math.max(1, Math.round(m / WALK_M_PER_MIN));
}

// "Metro Jabar Trans FD-1: Simpang Soetta Kircon – Pasar Baru ABC" -> "Simpang Soetta Kircon – Pasar Baru ABC".
// Bila nama tidak memakai pola "...: rute", nama dikembalikan apa adanya.
export function corridorRoute(corridor) {
  const name = corridor && typeof corridor.name === 'string' ? corridor.name.trim() : '';
  if (!name) return '';
  const i = name.indexOf(':');
  return i >= 0 && name.slice(i + 1).trim() ? name.slice(i + 1).trim() : name;
}

// "04:30 - 20:00 WIB" -> "04.30–20.00" (format jam Indonesia). Format lain dikembalikan apa adanya.
export function formatJamOperasi(s) {
  const raw = typeof s === 'string' ? s.trim() : '';
  const m = raw.match(/^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
  if (!m) return raw;
  const p = (h) => String(h).padStart(2, '0');
  return `${p(m[1])}.${m[2]}–${p(m[3])}.${m[4]}`;
}

// "Museum Pos Indonesia" -> "Halte Museum Pos Indonesia"; nama yang sudah diawali "Halte" tidak diulang.
export function halteName(name) {
  const n = typeof name === 'string' ? name.trim() : '';
  if (!n) return 'Halte';
  return /^halte\b/i.test(n) ? n : `Halte ${n}`;
}

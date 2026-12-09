import { corridorRoute, formatJamOperasi, halteName, walkMinutes } from '../src/utils/transit';

test('menit jalan kaki ke halte: 80 m per menit, minimal 1 menit, null bila jarak tidak ada', () => {
  expect(walkMinutes(300)).toBe(4);
  expect(walkMinutes(20)).toBe(1);
  expect(walkMinutes(null)).toBeNull();
  expect(walkMinutes('x')).toBeNull();
});

test('rute koridor diambil dari nama koridor TransitKu', () => {
  expect(corridorRoute({ name: 'Metro Jabar Trans FD-1: Simpang Soetta Kircon – Pasar Baru ABC' }))
    .toBe('Simpang Soetta Kircon – Pasar Baru ABC');
  expect(corridorRoute({ name: 'Koridor Tanpa Titik Dua' })).toBe('Koridor Tanpa Titik Dua');
  expect(corridorRoute(null)).toBe('');
});

test('jam operasi memakai format jam Indonesia, format lain apa adanya', () => {
  expect(formatJamOperasi('04:30 - 20:00 WIB')).toBe('04.30–20.00');
  expect(formatJamOperasi('5:00-21:30')).toBe('05.00–21.30');
  expect(formatJamOperasi('24 jam')).toBe('24 jam');
});

test('nama halte tidak mengulang kata Halte', () => {
  expect(halteName('Museum Pos Indonesia')).toBe('Halte Museum Pos Indonesia');
  expect(halteName('Halte Uji')).toBe('Halte Uji');
  expect(halteName('')).toBe('Halte');
});

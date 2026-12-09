// Uji layar untuk fitur integrasi (Tugas 3): seksi mitra di Detail Tempat dan Rencana Perjalanan.
import React from 'react';
import { Linking, Share } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { fireEvent, render, waitFor, within } from '@testing-library/react-native';
import { LearningSpotsSection, TransitSection } from '../src/components/PartnerSections';
import PlanScreen from '../src/screens/PlanScreen';
import PartnerService from '../src/services/PartnerService';
import ApiService from '../src/services/ApiService';

jest.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ user: { minat: ['sejarah'] } }) }));

const PLACE = { id: 'p1', nama: 'Museum Konferensi Asia Afrika', lat: -6.9211, lng: 107.6098 };

afterEach(() => jest.restoreAllMocks());

describe('LearningSpotsSection', () => {
  test('menampilkan titik belajar LokaCerita terdekat', async () => {
    jest.spyOn(PartnerService, 'getNearbyLearningSpots').mockResolvedValue({
      source: 'live', items: [{ id: 'gedung-merdeka', name: 'Gedung Merdeka', address: 'Jl. Asia Afrika No. 65', distanceM: 60 }],
    });
    const { findByText, queryByTestId } = await render(<LearningSpotsSection place={PLACE} />);
    expect(await findByText('Gedung Merdeka')).toBeTruthy();
    expect(queryByTestId('lokacerita-source')).toBeNull();
  });

  test('kartu cerita: cerita tempat ini di atas, deskripsi, fakta menarik dengan sumber, dan sisa cerita', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const spot = (id, distanceM, o = {}) => ({
      id, name: id, category: 'history', radiusM: 250, distanceM, description: `Deskripsi ${id}.`, funFact: '', funFactSourceUrl: '', ...o,
    });
    jest.spyOn(PartnerService, 'getNearbyLearningSpots').mockResolvedValue({
      source: 'live',
      items: [
        spot('mkaa', 40, { funFact: 'Diresmikan 1980.', funFactSourceUrl: 'https://www.mkaa.kemlu.go.id/halaman/x' }),
        spot('merdeka', 300, { category: 'culture' }),
        spot('km0', 400), spot('lain', 900),
      ],
    });
    const r = await render(<LearningSpotsSection place={PLACE} />);
    expect(await r.findByTestId('story-here-mkaa')).toBeTruthy();
    expect(r.queryByTestId('story-here-merdeka')).toBeNull();
    expect(r.getByText('Deskripsi mkaa.')).toBeTruthy();
    expect(r.getByText('Sejarah')).toBeTruthy(); // jarak tidak ditulis untuk cerita tempat ini
    expect(r.getByText('Budaya · 300 m')).toBeTruthy();
    expect(within(r.getByTestId('story-fact-mkaa')).getByText('Diresmikan 1980.')).toBeTruthy();
    expect(r.queryByTestId('story-fact-merdeka')).toBeNull();
    await fireEvent.press(r.getByTestId('story-source-mkaa'));
    expect(openURL).toHaveBeenCalledWith('https://www.mkaa.kemlu.go.id/halaman/x');
    expect(r.getByTestId('story-source-mkaa').props.children.join('')).toBe('Sumber: mkaa.kemlu.go.id');
    expect(r.getAllByText(/dalam 250 m dari titik ini/).length).toBe(3); // maksimal 3 kartu
    expect(r.getByTestId('lokacerita-more').props.children.join('')).toBe('1 cerita lain juga ada dalam 1 km.');
  });

  test('data contoh diberi label saat LokaCerita mati', async () => {
    jest.spyOn(PartnerService, 'getNearbyLearningSpots').mockResolvedValue({
      source: 'mock', items: [{ id: 'km-0', name: 'Titik Nol Kilometer', address: 'Jl. Asia Afrika', distanceM: 150 }],
    });
    const { findByTestId, getByText } = await render(<LearningSpotsSection place={PLACE} />);
    expect(await findByTestId('lokacerita-source')).toBeTruthy();
    expect(getByText(/data contoh, bukan data langsung/)).toBeTruthy();
    expect(getByText('Titik Nol Kilometer')).toBeTruthy();
  });

  test('galat LokaCerita menampilkan pesan dan tombol coba lagi tanpa crash', async () => {
    const spy = jest.spyOn(PartnerService, 'getNearbyLearningSpots')
      .mockRejectedValueOnce(new Error('Akses ke LokaCerita ditolak.'))
      .mockResolvedValueOnce({ source: 'live', items: [] });
    const { findByTestId, getByText } = await render(<LearningSpotsSection place={PLACE} />);
    expect(await findByTestId('lokacerita-error')).toBeTruthy();
    await fireEvent.press(getByText('Coba lagi'));
    expect(await findByTestId('lokacerita-empty')).toBeTruthy();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});

describe('TransitSection', () => {
  test('menampilkan halte, tarif, dan bus berikutnya dengan kepadatan', async () => {
    jest.spyOn(PartnerService, 'getTransitInfo').mockResolvedValue({
      source: 'live',
      stops: [{ id: 's1', name: 'Museum Pos Indonesia', corridor: { code: 'FD-1' }, toward: 'Pasar Baru ABC', distance_m: 119 }],
      arrivals: [{ vehicle_id: 'v1', plate_number: 'D 1982 AE', eta_min: 6, crowd_status: 'RED', load_factor: 84 }],
      corridor: {
        code: 'FD-1', name: 'Metro Jabar Trans FD-1: Simpang Soetta Kircon – Pasar Baru ABC', mode: 'Bus Kota',
        fare: 4900, operating_hours: '04:30 - 20:00 WIB',
      },
    });
    const { findByText, getByText, getByTestId } = await render(<TransitSection place={PLACE} />);
    expect(await findByText('Halte Museum Pos Indonesia')).toBeTruthy();
    expect(getByText('±1 menit jalan (119 m)')).toBeTruthy();
    expect(getByTestId('transit-route').props.children).toBe('FD-1: Simpang Soetta Kircon – Pasar Baru ABC');
    expect(getByText('Arah Pasar Baru ABC · Bus Kota · Tarif Rp 4.900 · beroperasi 04.30–20.00')).toBeTruthy();
    expect(getByText(/±6 menit/)).toBeTruthy();
    expect(getByText(/Penuh \(84%\)/)).toBeTruthy();
  });

  test('tanpa halte dalam radius menampilkan kondisi kosong', async () => {
    jest.spyOn(PartnerService, 'getTransitInfo').mockResolvedValue({ source: 'live', stops: [], arrivals: [], corridor: null });
    const { findByTestId } = await render(<TransitSection place={PLACE} />);
    expect(await findByTestId('transitku-empty')).toBeTruthy();
  });
});

describe('PlanScreen', () => {
  const places = [
    { id: 'kaa', nama: 'Museum Konferensi Asia Afrika', tipe: 'aktivitas', kategori: 'sejarah', lat: -6.9211, lng: 107.6098, biaya_min: 0, biaya_max: 10000, durasi_menit: 75, skor_rating: 4.6, jumlah_ulasan: 2 },
    { id: 'braga', nama: 'Jalan Braga', tipe: 'aktivitas', kategori: 'kuliner', lat: -6.9175, lng: 107.6092, biaya_min: 0, biaya_max: 100000, durasi_menit: 120, skor_rating: 4.5, jumlah_ulasan: 12 },
  ];

  test('menyusun rencana dari API sendiri + OSRM + LokaCerita + TransitKu', async () => {
    jest.spyOn(ApiService, 'getPlaces').mockResolvedValue({ items: places });
    jest.spyOn(PartnerService, 'getTravelMatrix').mockResolvedValue({ source: 'osrm', minutes: [[0, 10, 12], [10, 0, 8], [12, 8, 0]] });
    jest.spyOn(PartnerService, 'getLearningSpots').mockResolvedValue({
      source: 'live', items: [{ id: 'gedung-merdeka', name: 'Gedung Merdeka', lat: -6.92114, lng: 107.60922 }],
    });
    jest.spyOn(PartnerService, 'getNearbyStops').mockResolvedValue({
      source: 'mock', items: [{ id: 's1', name: 'Halte terdekat (contoh)', corridor: { code: 'FD-1' }, distance_m: 120 }],
    });
    const { getByTestId, findByTestId, getByText, getAllByText } = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(getByTestId('btn-susun'));
    expect(await findByTestId('plan-result')).toBeTruthy();
    expect(getByText('Museum Konferensi Asia Afrika')).toBeTruthy();
    expect(getByText(/Cerita di dekatnya: Gedung Merdeka/)).toBeTruthy();
    expect(getAllByText(/^Bus /).length).toBeGreaterThan(0);
    expect(getByTestId('plan-transit-source')).toBeTruthy();
    expect(getByTestId('travel-source').props.children).toMatch(/OSRM/);
  });

  test('semua layanan mitra gagal: rencana tetap tersusun dari katalog sendiri', async () => {
    jest.spyOn(ApiService, 'getPlaces').mockResolvedValue({ items: places });
    jest.spyOn(PartnerService, 'getTravelMatrix').mockResolvedValue({ source: 'estimate', minutes: [[0, 10, 12], [10, 0, 8], [12, 8, 0]] });
    jest.spyOn(PartnerService, 'getLearningSpots').mockRejectedValue(new Error('down'));
    jest.spyOn(PartnerService, 'getNearbyStops').mockRejectedValue(new Error('down'));
    const { getByTestId, findByTestId, getByText } = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(getByTestId('btn-susun'));
    expect(await findByTestId('plan-result')).toBeTruthy();
    expect(getByText('Jalan Braga')).toBeTruthy();
    expect(getByText(/Sebagian info halte TransitKu/)).toBeTruthy();
    expect(getByTestId('travel-source').props.children).toMatch(/perkiraan/);
  });

  test('katalog JejakBandung gagal dimuat: tampil galat dengan coba lagi', async () => {
    jest.spyOn(ApiService, 'getPlaces').mockRejectedValue(new Error('Tidak dapat terhubung ke server.'));
    const { getByTestId } = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(getByTestId('btn-susun'));
    await waitFor(() => expect(getByTestId('error-view')).toBeTruthy());
  });

  // Mitra dibuat "live tanpa data" agar uji fokus ke fitur rencana.
  const mockServices = () => {
    const getPlaces = jest.spyOn(ApiService, 'getPlaces').mockResolvedValue({ items: places });
    jest.spyOn(PartnerService, 'getTravelMatrix').mockResolvedValue({ source: 'osrm', minutes: [[0, 10, 12], [10, 0, 8], [12, 8, 0]] });
    jest.spyOn(PartnerService, 'getLearningSpots').mockResolvedValue({ source: 'live', items: [] });
    jest.spyOn(PartnerService, 'getNearbyStops').mockResolvedValue({ source: 'live', items: [] });
    jest.spyOn(PartnerService, 'getCorridors').mockResolvedValue({ source: 'live', byId: {} });
    return { getPlaces };
  };

  test('hapus tempat: rencana disusun ulang di HP tanpa memuat ulang, dan bisa dikembalikan', async () => {
    const { getPlaces } = mockServices();
    const { getByTestId, findByTestId, queryByTestId } = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(getByTestId('btn-susun'));
    expect(await findByTestId('stop-kaa')).toBeTruthy();
    await fireEvent.press(getByTestId('remove-kaa'));
    expect(queryByTestId('loading-view')).toBeNull(); // tidak ada spinner
    expect(await findByTestId('stop-braga')).toBeTruthy();
    expect(getPlaces).toHaveBeenCalledTimes(1); // katalog tidak diambil ulang
    expect(PartnerService.getTravelMatrix).toHaveBeenCalledTimes(1); // OSRM tidak diminta ulang
    expect(queryByTestId('stop-kaa')).toBeNull();
    expect(getByTestId('excluded-info')).toBeTruthy();
    await fireEvent.press(getByTestId('btn-reset-excluded'));
    expect(await findByTestId('stop-kaa')).toBeTruthy();
    expect(queryByTestId('excluded-info')).toBeNull();
    expect(getPlaces).toHaveBeenCalledTimes(1);
  });

  test('halte di rencana menampilkan tarif koridor TransitKu', async () => {
    mockServices();
    const FD1 = { id: 'fd1', code: 'FD-1' };
    PartnerService.getNearbyStops.mockResolvedValue({
      source: 'live', items: [{ name: 'Halte Uji', corridor: FD1, toward: 'Pasar Baru ABC', distance_m: 300 }],
    });
    PartnerService.getCorridors.mockResolvedValue({ source: 'live', byId: { fd1: { ...FD1, fare: 4900 } } });
    const r = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(r.getByTestId('btn-susun'));
    expect(await r.findByTestId('stop-kaa')).toBeTruthy();
    expect(r.getByTestId('bus-kaa').props.children.join('')).toBe('Bus FD-1 arah Pasar Baru ABC');
    // "Halte Uji" tidak menjadi "Halte Halte Uji"; 300 m ≈ 4 menit jalan.
    expect(r.getAllByText('Halte Uji, ±4 menit jalan · Rp 4.900 sekali naik').length).toBeGreaterThan(0);
  });

  test('koridor TransitKu gagal: halte tetap tampil tanpa tarif', async () => {
    mockServices();
    PartnerService.getNearbyStops.mockResolvedValue({ source: 'live', items: [{ name: 'Halte Uji', corridor: { id: 'fd1', code: 'FD-1' }, distance_m: 300 }] });
    PartnerService.getCorridors.mockRejectedValue(new Error('gagal'));
    const r = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(r.getByTestId('btn-susun'));
    expect(await r.findByTestId('stop-kaa')).toBeTruthy();
    expect(r.getAllByText(/^Halte Uji, ±4 menit jalan$/).length).toBeGreaterThan(0);
    expect(r.queryByText(/sekali naik/)).toBeNull();
  });

  test('lokasi saya: posisi terkini gagal, posisi terakhir dipakai sebagai titik awal', async () => {
    mockServices();
    const Location = require('expo-location');
    Location.getCurrentPositionAsync.mockRejectedValueOnce(new Error('timeout'));
    Location.getLastKnownPositionAsync.mockResolvedValueOnce({ coords: { latitude: -6.8915, longitude: 107.6107 } });
    const r = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(r.getByTestId('btn-susun'));
    expect(await r.findByTestId('stop-kaa')).toBeTruthy();
    expect(r.getByText(/menit dari Lokasi saya/)).toBeTruthy();
    expect(r.queryByText(/pusat kota/)).toBeNull();
  });

  test('lokasi saya: GPS mati diberi tahu dengan jelas', async () => {
    mockServices();
    const Location = require('expo-location');
    Location.hasServicesEnabledAsync.mockResolvedValueOnce(false);
    const r = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(r.getByTestId('btn-susun'));
    expect(await r.findByText(/GPS\) di HP sedang mati/)).toBeTruthy();
  });

  test('pilihan diubah setelah disusun: muncul ajakan susun ulang', async () => {
    mockServices();
    const r = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(r.getByTestId('btn-susun'));
    expect(await r.findByTestId('stop-kaa')).toBeTruthy();
    expect(r.queryByTestId('plan-stale')).toBeNull();
    await fireEvent.press(r.getByTestId('days-2'));
    expect(r.getByTestId('plan-stale')).toBeTruthy();
    await fireEvent.press(r.getByTestId('days-1'));
    expect(r.queryByTestId('plan-stale')).toBeNull();
  });

  test('tempo santai: paling banyak 4 tempat per hari; nama kosong memakai nama bawaan', async () => {
    const many = Array.from({ length: 8 }, (_, i) => ({
      id: `t${i}`, nama: `Tempat ${i}`, tipe: 'aktivitas', kategori: 'sejarah', lat: -6.92, lng: 107.61,
      biaya_min: 0, biaya_max: 0, durasi_menit: 30, skor_rating: 4, jumlah_ulasan: 5,
    }));
    jest.spyOn(ApiService, 'getPlaces').mockResolvedValue({ items: many });
    jest.spyOn(PartnerService, 'getTravelMatrix').mockResolvedValue({ source: 'estimate', minutes: [] });
    jest.spyOn(PartnerService, 'getLearningSpots').mockResolvedValue({ source: 'live', items: [] });
    jest.spyOn(PartnerService, 'getNearbyStops').mockResolvedValue({ source: 'live', items: [] });
    jest.spyOn(PartnerService, 'getCorridors').mockResolvedValue({ source: 'live', byId: {} });
    const r = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(r.getByTestId('btn-susun'));
    await r.findByTestId('plan-result');
    expect(r.getAllByTestId(/^stop-/).length).toBe(4);
    await fireEvent.press(r.getByTestId('btn-save'));
    expect((await r.findByTestId('save-msg')).props.children).toMatch(/"Rencana 1 hari, \d+\/\d+\/\d{4}" disimpan/);
  });

  test('garis jejak: tiap tempat punya ruas tempuh, kop hari meringkas, alasan tidak mengulang waktu tempuh', async () => {
    mockServices();
    const r = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(r.getByTestId('btn-susun'));
    expect(await r.findByTestId('stop-kaa')).toBeTruthy();
    const flat = (n) => [].concat(n.props.children).join('');
    expect(flat(r.getByTestId('day-summary-1'))).toMatch(/^\d+ tempat, selesai \d{2}\.\d{2}$/);
    const legs = r.getAllByTestId(/^leg-/);
    expect(legs.length).toBe(r.getAllByTestId(/^stop-/).length);
    expect(r.getByText(/menit dari Lokasi saya/)).toBeTruthy(); // ruas pertama dari titik awal (selalu posisi pengguna)
    expect(r.queryByText(/menit dari (titik awal|tempat sebelumnya)/)).toBeNull();
  });

  test('ramah anak: hanya tempat bertanda ramah anak yang masuk rencana, biaya diberi keterangan', async () => {
    jest.spyOn(ApiService, 'getPlaces').mockResolvedValue({
      items: [{ ...places[0], ramah_anak: true }, { ...places[1], ramah_anak: false }],
    });
    jest.spyOn(PartnerService, 'getTravelMatrix').mockResolvedValue({ source: 'osrm', minutes: [[0, 10, 12], [10, 0, 8], [12, 8, 0]] });
    jest.spyOn(PartnerService, 'getLearningSpots').mockResolvedValue({ source: 'live', items: [] });
    jest.spyOn(PartnerService, 'getNearbyStops').mockResolvedValue({ source: 'live', items: [] });
    const { getByTestId, findByTestId, queryByTestId } = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(getByTestId('plan-ramah-anak'));
    await fireEvent.press(getByTestId('btn-susun'));
    expect(await findByTestId('stop-kaa')).toBeTruthy();
    expect(queryByTestId('stop-braga')).toBeNull();
    expect(getByTestId('plan-ramah-view').props.children.join('')).toMatch(/ramah anak/);
    expect(getByTestId('plan-cost-note').props.children).toMatch(/belum termasuk transport/);
  });

  test('jumlah orang dan catatan tampil di hasil dan ikut dibagikan dengan tautan Google Maps', async () => {
    mockServices();
    const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
    const { getByTestId, findByTestId } = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(getByTestId('orang-3'));
    await fireEvent.press(getByTestId('btn-susun'));
    expect(await findByTestId('plan-group-total')).toBeTruthy();
    // Kolom catatan ada di bagian Simpan dan bagikan, setelah rencana tersusun.
    expect(getByTestId('plan-note').props.placeholder).toMatch(/kumpul di gerbang ITB/);
    await fireEvent.changeText(getByTestId('plan-note'), 'kumpul di gerbang ITB 08.30');
    await fireEvent.press(getByTestId('btn-share'));
    const msg = shareSpy.mock.calls[0][0].message;
    expect(msg).toMatch(/Rombongan: 3 orang/);
    expect(msg).toMatch(/Catatan: kumpul di gerbang ITB 08\.30/);
    expect(msg).toMatch(/Rute Google Maps: https:\/\/www\.google\.com\/maps\/dir\//);
  });

  test('simpan rencana lalu buka lagi dari HP tanpa memanggil API', async () => {
    const { getPlaces } = mockServices();
    const { getByTestId, findByTestId, unmount } = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    await fireEvent.press(getByTestId('btn-susun'));
    await findByTestId('plan-result');
    await fireEvent.changeText(getByTestId('plan-name'), '  Liburan   keluarga ');
    await fireEvent.press(getByTestId('btn-save'));
    expect((await findByTestId('save-msg')).props.children).toMatch(/"Liburan keluarga" disimpan/);
    const [key, raw] = SecureStore.setItemAsync.mock.calls[SecureStore.setItemAsync.mock.calls.length - 1];
    expect(key).toBe('jb_saved_plan');
    await unmount();

    // Layar dibuka lagi: rencana tersimpan dibaca dari SecureStore.
    SecureStore.getItemAsync.mockResolvedValueOnce(raw);
    const calls = getPlaces.mock.calls.length;
    const screen = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    expect((await screen.findByTestId('saved-plan-name')).props.children).toBe('Liburan keluarga');
    const openBtn = await screen.findByTestId('btn-open-saved');
    await fireEvent.press(openBtn);
    expect(screen.getByTestId('plan-result')).toBeTruthy();
    expect(screen.getByTestId('stop-kaa')).toBeTruthy();
    expect(screen.getByTestId('travel-source').props.children).toMatch(/Rencana tersimpan/);
    expect(screen.queryByTestId('remove-kaa')).toBeNull();
    expect(getPlaces.mock.calls.length).toBe(calls);
  });

  test('rencana tersimpan bisa dihapus', async () => {
    mockServices();
    const saved = {
      v: 1, savedAt: '2026-12-10T08:00:00.000Z',
      params: { days: 1, budget: null, minat: [], startMode: 'center', orang: 1, catatan: '', excluded: [] },
      start: { id: 'start', lat: -6.9219, lng: 107.6069, label: 'Pusat kota' },
      plan: { totalCost: 0, days: [{ day: 1, endMin: 600, cost: 0, stops: [] }] },
    };
    SecureStore.getItemAsync.mockResolvedValueOnce(JSON.stringify(saved));
    const { findByTestId, getByTestId, queryByTestId } = await render(<PlanScreen navigation={{ navigate: jest.fn() }} />);
    expect(await findByTestId('saved-plan')).toBeTruthy();
    await fireEvent.press(getByTestId('btn-delete-saved'));
    await waitFor(() => expect(queryByTestId('saved-plan')).toBeNull());
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('jb_saved_plan');
  });
});

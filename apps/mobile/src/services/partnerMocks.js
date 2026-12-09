// Data contoh layanan mitra. Dipakai HANYA bila layanan mitra tidak terjangkau dan cache kosong,
// dan selalu ditandai "data contoh" di layar. Bentuknya mengikuti kontrak API masing-masing mitra:
// - LokaCerita: respons GET /api/v1/locations?city=bandung (diperbarui 9 Des 2026: deskripsi, fakta menarik, sumber; semua lokasi kini punya fakta menarik)
// - TransitKu: contoh di openapi.yaml TransitKu v1.1.0 (/stops/nearby, /stops/{id}/arrivals, /corridors)

export const MOCK_LOKACERITA_LOCATIONS = {
  items: [
    {
      id: 'gedung-merdeka', cityId: 'bandung', nameId: 'Gedung Merdeka', nameEn: 'Merdeka Building',
      descriptionId: 'Dahulu dikenal sebagai Gedung Concordia, bangunan di Jalan Asia Afrika ini kini menyimpan dokumentasi pertemuan bersejarah melalui museum di dalamnya.',
      funFactId: 'Pada masa pendudukan Jepang, bangunan utama pernah bernama Dai Toa Kaikan dan digunakan sebagai pusat kebudayaan.',
      funFactSourceUrl: 'https://mkaa.kemlu.go.id/halaman/Gedung-Merdeka',
      address: 'Jl. Asia Afrika No. 65, Bandung', category: 'history', latitude: -6.92114, longitude: 107.60922, radiusM: 250,
    },
    {
      id: 'museum-konferensi-asia-afrika', cityId: 'bandung', nameId: 'Museum Konferensi Asia Afrika', nameEn: 'Museum of the Asian-African Conference',
      descriptionId: 'Museum di kompleks Gedung Merdeka yang mendokumentasikan Konferensi Asia Afrika dan pertemuan para delegasinya.',
      funFactId: 'Museum ini diresmikan pada 1980, bertepatan dengan peringatan 25 tahun Konferensi Asia Afrika.',
      funFactSourceUrl: 'https://mkaa.kemlu.go.id/halaman/Gedung-Merdeka',
      address: 'Jl. Asia Afrika No. 65, Bandung', category: 'history', latitude: -6.92107, longitude: 107.60956, radiusM: 250,
    },
    {
      id: 'km-0', cityId: 'bandung', nameId: 'Titik Nol Kilometer', nameEn: 'Kilometer Zero',
      descriptionId: 'Tugu kecil di Jalan Asia Afrika ini mengingatkan pengunjung bagaimana jaringan jalan awal abad ke-19 ikut membentuk perkembangan Bandung.',
      funFactId: 'Di dekat tugu nol kilometer ada monumen mesin penggilas jalan uap yang dikenal sebagai stoomwals.',
      funFactSourceUrl: 'https://www.jpnn.com/news/titik-nol-kilometer-bandung-ada-kisah-kekejaman-di-sana?page=2',
      address: 'Jl. Asia Afrika, Bandung', category: 'history', latitude: -6.921381534111622, longitude: 107.61117211799434, radiusM: 250,
    },
  ],
};

const FD1 = { id: '23b37ly29uu4c1x', code: 'FD-1', name: 'Metro Jabar Trans FD-1: Simpang Soetta Kircon – Pasar Baru ABC' };

// Halte contoh dibuat di dekat titik yang diminta agar tetap masuk akal untuk tempat mana pun.
export function mockNearbyStops(lat, lng) {
  return {
    lat, lng, radius_m: 800,
    items: [
      { id: 'mock-stop-1', name: 'Halte terdekat (contoh)', corridor: FD1, toward: 'Pasar Baru ABC', sequence: 12,
        latitude: lat + 0.001, longitude: lng + 0.0005, zone_tag: 'tourism', distance_m: 120 },
      { id: 'mock-stop-2', name: 'Halte seberang (contoh)', corridor: FD1, toward: 'Simpang Soetta Kiaracondong 2', sequence: 37,
        latitude: lat + 0.0012, longitude: lng + 0.0007, zone_tag: 'tourism', distance_m: 150 },
    ],
  };
}

export function mockArrivals(stop) {
  return {
    stop,
    items: [
      { vehicle_id: 'mock-bus-1', plate_number: 'D 1982 AE', eta_min: 6, stops_away: 5, estimate: true, crowd_status: 'RED', load_factor: 84 },
      { vehicle_id: 'mock-bus-2', plate_number: 'D 7570 LA', eta_min: 14, stops_away: 11, estimate: true, crowd_status: 'GREEN', load_factor: 42 },
    ],
  };
}

export const MOCK_CORRIDORS = {
  page: 1, perPage: 50, totalItems: 1, totalPages: 1,
  items: [{ ...FD1, mode: 'Bus Kota', fare: 4900, operating_hours: '04:30 - 20:00 WIB', student_friendly: true, color: '#22b473' }],
};

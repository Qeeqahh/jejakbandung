import React from 'react';
import { render, within } from '@testing-library/react-native';
import PlaceDetailScreen from '../src/screens/PlaceDetailScreen';
import ApiService from '../src/services/ApiService';
import PartnerService from '../src/services/PartnerService';

// useFocusEffect butuh NavigationContainer; di uji cukup dijalankan sekali saat mount.
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb) => require('react').useEffect(cb, []),
}));

const place = { id: 'p1', nama: 'Gedung Uji', tipe: 'aktivitas', kategori: 'sejarah', biaya_min: 0, biaya_max: 0, lat: -6.9, lng: 107.6 };

describe('PlaceDetailScreen', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(ApiService, 'getPlace').mockResolvedValue(place);
    jest.spyOn(PartnerService, 'getTransitInfo').mockResolvedValue({ stops: [], arrivals: [], corridor: null, source: 'live' });
    jest.spyOn(PartnerService, 'getNearbyLearningSpots').mockResolvedValue({ items: [], source: 'live' });
  });

  test('ulasan kosong memakai EmptyView dengan ajakan check-in', async () => {
    jest.spyOn(ApiService, 'getReviews').mockResolvedValue({ items: [] });
    const r = await render(<PlaceDetailScreen route={{ params: { place } }} navigation={{ navigate: jest.fn(), goBack: jest.fn() }} />);
    const empty = await r.findByTestId('empty-view');
    expect(within(empty).getByText('Belum ada ulasan')).toBeTruthy();
    expect(within(empty).getByText(/Check-in di lokasi/)).toBeTruthy();
  });

  test('ulasan gagal dimuat memakai ErrorView', async () => {
    jest.spyOn(ApiService, 'getReviews').mockRejectedValue(new Error('Tidak dapat terhubung ke server.'));
    const r = await render(<PlaceDetailScreen route={{ params: { place } }} navigation={{ navigate: jest.fn(), goBack: jest.fn() }} />);
    expect(await r.findByTestId('error-view')).toBeTruthy();
    expect(r.queryByTestId('empty-view')).toBeNull();
  });
});

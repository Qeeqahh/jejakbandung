import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, within } from '@testing-library/react-native';
import HomeScreen from '../src/screens/HomeScreen';
import PlaceCard from '../src/components/PlaceCard';
import ApiService from '../src/services/ApiService';
import { colors } from '../src/theme';

// Objek user dibuat sekali, seperti AuthContext asli (referensi tetap antar-render).
const mockAuth = { user: { minat: ['sejarah'] } };
jest.mock('../src/context/AuthContext', () => ({ useAuth: () => mockAuth }));

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(ApiService, 'getPopular').mockResolvedValue({ items: [] });
    jest.spyOn(ApiService, 'getHiddenGems').mockResolvedValue({ items: [] });
    jest.spyOn(ApiService, 'getForYou').mockResolvedValue({ items: [] });
  });

  test('daftar kosong menjelaskan alasannya per tab', async () => {
    const nav = { navigate: jest.fn() };
    const r = await render(<HomeScreen navigation={nav} />);
    expect(within(await r.findByTestId('empty-view')).getByText(/Belum ada tempat yang diulas/)).toBeTruthy();

    await fireEvent.press(r.getByTestId('seg-gems'));
    expect(within(await r.findByTestId('empty-view')).getByText(/jarang diulas/)).toBeTruthy();

    await fireEvent.press(r.getByTestId('seg-foryou'));
    const empty = await r.findByTestId('empty-view');
    expect(within(empty).getByText(/cocok dengan minatmu/)).toBeTruthy();
    await fireEvent.press(within(empty).getByText('Ubah minat'));
    expect(nav.navigate).toHaveBeenCalledWith('Profil');
  });
});

test('label Hidden Gem di kartu memakai tinta, bukan hijau', async () => {
  const r = await render(<PlaceCard place={{ id: 'g', nama: 'Gem', kategori: 'alam', hidden_gem: true, jumlah_ulasan: 3, skor_rating: 4.8 }} />);
  const style = StyleSheet.flatten(r.getByText('Hidden Gem').props.style);
  expect(style.color).toBe(colors.ink);
});

test('kartu utama: deskripsi singkat tampil; tanpa foto bidang ikonnya pendek', async () => {
  const base = { id: 'f', nama: 'Jalan Uji', kategori: 'sejarah', jumlah_ulasan: 5, skor_rating: 4.5 };
  let r = await render(<PlaceCard variant="feature" place={{ ...base, deskripsi: 'Jalan bersejarah.', foto: 'https://x/y.jpg' }} />);
  expect(r.getByTestId('feature-desc').props.children).toBe('Jalan bersejarah.');
  expect(r.getByTestId('feature-desc').props.numberOfLines).toBe(2);
  r = await render(<PlaceCard variant="feature" place={base} />);
  expect(r.queryByTestId('feature-desc')).toBeNull();
  const photo = r.toJSON().children[0]; // bidang foto/ikon
  expect(StyleSheet.flatten(photo.props.style).aspectRatio).toBe(3);
});

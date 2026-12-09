import React from 'react';
import { fireEvent, render, within } from '@testing-library/react-native';
import ProfileScreen from '../src/screens/ProfileScreen';
import ApiService from '../src/services/ApiService';

const mockAuth = { user: { name: 'Uji', email: 'uji@jejakbandung.id', minat: ['sejarah', 'makanan'] }, logout: jest.fn(), updateUser: jest.fn() };
jest.mock('../src/context/AuthContext', () => ({ useAuth: () => mockAuth }));
jest.mock('@react-navigation/native', () => {
  const { useEffect } = jest.requireActual('react');
  return { useFocusEffect: (cb) => useEffect(cb, [cb]) };
});

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    mockAuth.updateUser.mockReset().mockResolvedValue();
    jest.spyOn(ApiService, 'getCheckins').mockResolvedValue({ items: [] });
  });

  test('minat dikelompokkan seperti tab di Cari: aktivitas dan oleh-oleh', async () => {
    const r = await render(<ProfileScreen />);
    const akt = within(await r.findByTestId('minat-group-aktivitas'));
    const oleh = within(r.getByTestId('minat-group-oleh'));
    expect(akt.getByText('Aktivitas Seru')).toBeTruthy();
    expect(akt.getByText('Kuliner & kafe')).toBeTruthy();
    expect(akt.queryByText('Makanan')).toBeNull();
    expect(oleh.getByText('Oleh-oleh')).toBeTruthy();
    expect(oleh.getByText('Makanan')).toBeTruthy();
    expect(oleh.getByText('Fesyen')).toBeTruthy();
    expect(oleh.queryByText('Kuliner & kafe')).toBeNull();
  });

  test('memilih minat dari dua kelompok lalu menyimpannya sekaligus', async () => {
    const r = await render(<ProfileScreen />);
    await fireEvent.press(await r.findByTestId('minat-alam'));
    await fireEvent.press(r.getByTestId('minat-makanan')); // batal pilih
    await fireEvent.press(r.getByTestId('minat-fesyen'));
    await fireEvent.press(r.getByTestId('btn-save-minat'));
    expect(mockAuth.updateUser).toHaveBeenCalledWith({ minat: ['sejarah', 'alam', 'fesyen'] });
  });
});

import { platformStorage } from '@/services/storage/platformStorage';

const mockGetItemAsync = jest.fn();
const mockSetItemAsync = jest.fn();
const mockDeleteItemAsync = jest.fn();

jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1,
  getItemAsync: (...a: unknown[]) => mockGetItemAsync(...a),
  setItemAsync: (...a: unknown[]) => mockSetItemAsync(...a),
  deleteItemAsync: (...a: unknown[]) => mockDeleteItemAsync(...a),
}));

jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));

const rn = jest.requireMock('react-native') as { Platform: { OS: 'ios' | 'android' | 'web' } };

describe('platformStorage', () => {
  beforeEach(() => {
    mockGetItemAsync.mockReset();
    mockSetItemAsync.mockReset();
    mockDeleteItemAsync.mockReset();
  });

  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('uses expo-secure-store on native and never touches localStorage', async () => {
    rn.Platform.OS = 'ios';
    mockGetItemAsync.mockResolvedValue('1');

    expect(await platformStorage.getItem('k')).toBe('1');
    await platformStorage.setItem('k', 'v', { whenUnlockedThisDeviceOnly: true });
    await platformStorage.removeItem('k');

    expect(mockGetItemAsync).toHaveBeenCalledWith('k');
    expect(mockSetItemAsync).toHaveBeenCalledWith('k', 'v', { keychainAccessible: 1 });
    expect(mockDeleteItemAsync).toHaveBeenCalledWith('k');
  });

  it('uses localStorage on web and never calls expo-secure-store', async () => {
    rn.Platform.OS = 'web';
    const store = new Map<string, string>();
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => { store.set(k, v); },
        removeItem: (k: string) => { store.delete(k); },
      },
    };

    await platformStorage.setItem('bio', '1');
    expect(await platformStorage.getItem('bio')).toBe('1');
    await platformStorage.removeItem('bio');
    expect(await platformStorage.getItem('bio')).toBeNull();

    expect(mockGetItemAsync).not.toHaveBeenCalled();
    expect(mockSetItemAsync).not.toHaveBeenCalled();
    expect(mockDeleteItemAsync).not.toHaveBeenCalled();
  });

  it('handles missing window safely on web SSR', async () => {
    rn.Platform.OS = 'web';
    delete (globalThis as { window?: unknown }).window;

    expect(await platformStorage.getItem('bio')).toBeNull();
    await expect(platformStorage.setItem('bio', '1')).resolves.toBeUndefined();
    await expect(platformStorage.removeItem('bio')).resolves.toBeUndefined();
    expect(mockGetItemAsync).not.toHaveBeenCalled();
  });
});

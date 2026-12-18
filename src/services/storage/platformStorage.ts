import { Platform } from 'react-native';

export interface SetItemOptions {
  /** Restricts Keychain item accessibility on iOS to when the device is unlocked. */
  whenUnlockedThisDeviceOnly?: boolean;
}

const getWebStorage = (): Storage | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
};

const loadSecureStore = () => import('expo-secure-store');

/**
 * Cross-platform key-value storage: uses `localStorage` on web (guarded for SSR)
 * and dynamically loads `expo-secure-store` on iOS/Android so SecureStore never executes on web.
 */
export const platformStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      try {
        return getWebStorage()?.getItem(key) ?? null;
      } catch {
        return null;
      }
    }
    const SecureStore = await loadSecureStore();
    return SecureStore.getItemAsync(key);
  },

  async setItem(key: string, value: string, options?: SetItemOptions): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        getWebStorage()?.setItem(key, value);
      } catch {
        /* ignore storage quota or privacy-mode errors */
      }
      return;
    }
    const SecureStore = await loadSecureStore();
    await SecureStore.setItemAsync(
      key,
      value,
      options?.whenUnlockedThisDeviceOnly
        ? { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }
        : undefined,
    );
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        getWebStorage()?.removeItem(key);
      } catch {
        /* ignore privacy-mode errors */
      }
      return;
    }
    const SecureStore = await loadSecureStore();
    await SecureStore.deleteItemAsync(key);
  },
};

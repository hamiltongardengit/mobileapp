import type { SessionStorage, StoredSession } from '@/services/auth/sessionManager';
import { platformStorage } from './platformStorage';

const KEY = 'hg.session.v2';

/** Tokens live in the OS keychain / keystore on native, and localStorage on web. */
export const secureSessionStorage: SessionStorage = {
  async load() {
    const raw = await platformStorage.getItem(KEY);
    if (!raw) return null;
    try {
      const v = JSON.parse(raw) as StoredSession;
      return v.accessToken ? v : null;
    } catch {
      return null;
    }
  },
  async save(s: StoredSession) {
    await platformStorage.setItem(KEY, JSON.stringify(s), { whenUnlockedThisDeviceOnly: true });
  },
  async clear() {
    await platformStorage.removeItem(KEY);
  },
};

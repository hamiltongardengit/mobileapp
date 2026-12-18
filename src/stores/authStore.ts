import { create } from 'zustand';
import { session } from '@/services/api/instance';
import { authApi } from '@/services/api';
import { queryClient } from '@/services/queryClient';
import { AppError } from '@/services/api/errors';
import { platformStorage } from '@/services/storage/platformStorage';

const BIOMETRIC_KEY = 'hg.biometric.enabled';

interface AuthState {
  status: 'booting' | 'signedOut' | 'signedIn';
  mustChangePassword: boolean;
  locked: boolean;
  biometricEnabled: boolean;
  bootstrap: () => Promise<void>;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<{ kind: 'session' } | { kind: 'otp'; userId: string }>;
  verifyOtp: (userId: string, otp: string, rememberMe?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  setLocked: (v: boolean) => void;
  setBiometric: (v: boolean) => Promise<void>;
  clearMustChange: () => void;
}

export const useAuth = create<AuthState>((set, get) => ({
  status: 'booting',
  mustChangePassword: false,
  locked: false,
  biometricEnabled: false,

  async bootstrap() {
    session.subscribeExpired(() => { void get().signOut(); });
    const [restored, bio] = await Promise.all([session.restore(), platformStorage.getItem(BIOMETRIC_KEY)]);
    const biometricEnabled = bio === '1';
    if (!restored) {
      set({ status: 'signedOut', biometricEnabled, locked: false });
      return;
    }

    // Verify stored token with HamiltonServer-v2 when reachable; keep offline access on network errors.
    try {
      const me = await authApi.getMe();
      set({
        status: 'signedIn',
        biometricEnabled,
        locked: biometricEnabled,
        mustChangePassword: !!me.user?.mustChangePassword,
      });
    } catch (e) {
      if (e instanceof AppError && (e.kind === 'auth' || e.kind === 'notFound')) {
        await session.clear();
        set({ status: 'signedOut', biometricEnabled, locked: false, mustChangePassword: false });
      } else {
        set({ status: 'signedIn', biometricEnabled, locked: biometricEnabled });
      }
    }
  },

  async signIn(email, password, rememberMe = true) {
    const outcome = await authApi.login(email, password, rememberMe);
    if (outcome.kind === 'otp') {
      return outcome;
    }
    queryClient.clear();
    set({ status: 'signedIn', mustChangePassword: outcome.mustChangePassword, locked: false });
    return { kind: 'session' };
  },

  async verifyOtp(userId, otp, rememberMe = true) {
    const r = await authApi.verifyOtp(userId, otp, rememberMe);
    queryClient.clear();
    set({ status: 'signedIn', mustChangePassword: !!r.user?.mustChangePassword, locked: false });
  },

  async signOut() {
    await authApi.logout();
    queryClient.clear();
    set({ status: 'signedOut', locked: false, mustChangePassword: false });
  },

  setLocked: (locked) => set({ locked }),
  async setBiometric(v) {
    if (v) await platformStorage.setItem(BIOMETRIC_KEY, '1');
    else await platformStorage.removeItem(BIOMETRIC_KEY);
    set({ biometricEnabled: v });
  },
  clearMustChange: () => set({ mustChangePassword: false }),
}));

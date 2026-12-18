import { create } from 'zustand';
import { platformStorage } from '@/services/storage/platformStorage';
import { setLocale } from '@/i18n';

export type AppearanceMode = 'light' | 'dark' | 'system';
export type AppLanguage = 'en' | 'hi';

export interface NotificationPrefs {
  bookingUpdates: boolean;
  conciergeMessages: boolean;
  travelReminders: boolean;
}

const PREFS_KEY = 'hg.preferences.v1';

interface PreferencesState {
  loaded: boolean;
  appearance: AppearanceMode;
  language: AppLanguage;
  notifications: NotificationPrefs;
  loadPreferences: () => Promise<void>;
  setAppearance: (appearance: AppearanceMode) => Promise<void>;
  setLanguage: (language: AppLanguage) => Promise<void>;
  setNotificationPref: (key: keyof NotificationPrefs, value: boolean) => Promise<void>;
}

const defaults = {
  appearance: 'system' as AppearanceMode,
  language: 'en' as AppLanguage,
  notifications: {
    bookingUpdates: true,
    conciergeMessages: true,
    travelReminders: true,
  },
};

async function persist(state: { appearance: AppearanceMode; language: AppLanguage; notifications: NotificationPrefs }) {
  await platformStorage.setItem(PREFS_KEY, JSON.stringify(state));
}

export const usePreferences = create<PreferencesState>((set, get) => ({
  loaded: false,
  ...defaults,

  async loadPreferences() {
    try {
      const raw = await platformStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<typeof defaults>;
        const appearance = parsed.appearance ?? defaults.appearance;
        const language = parsed.language ?? defaults.language;
        const notifications = { ...defaults.notifications, ...(parsed.notifications ?? {}) };
        setLocale(language);
        set({ loaded: true, appearance, language, notifications });
        return;
      }
    } catch {
      /* ignore corrupt local preferences */
    }
    set({ loaded: true });
  },

  async setAppearance(appearance) {
    set({ appearance });
    const s = get();
    await persist({ appearance, language: s.language, notifications: s.notifications });
  },

  async setLanguage(language) {
    setLocale(language);
    set({ language });
    const s = get();
    await persist({ appearance: s.appearance, language, notifications: s.notifications });
  },

  async setNotificationPref(key, value) {
    const next = { ...get().notifications, [key]: value };
    set({ notifications: next });
    const s = get();
    await persist({ appearance: s.appearance, language: s.language, notifications: next });
  },
}));

import { Platform, useColorScheme } from 'react-native';
import { palettes, Palette } from './palettes';
import { usePreferences } from '@/stores/preferencesStore';

export * from './tokens';
export * from './palettes';

/** Follows device appearance by default; remembers explicit Light/Dark choice. */
export const useIsDark = (): boolean => {
  const appearance = usePreferences((s) => s.appearance);
  const system = useColorScheme();
  if (appearance === 'dark') return true;
  if (appearance === 'light') return false;
  return system === 'dark';
};

export const useTheme = (): Palette => (useIsDark() ? palettes.dark : palettes.light);

/** Light, clean card elevation without heavy shadows. */
export const elevation = {
  card: Platform.select({
    ios: { shadowColor: '#101820', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
    default: { elevation: 1 },
  }) as object,
  raised: Platform.select({
    ios: { shadowColor: '#101820', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
    default: { elevation: 2 },
  }) as object,
};

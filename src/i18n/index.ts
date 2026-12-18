/**
 * Minimal string table. Components call t('key') instead of hardcoding copy.
 */
const en = {
  'app.name': 'Hamilton Garden',
  'welcome.tagline': 'Discover memorable destinations and plan your next holiday with Hamilton Garden.',
  'welcome.signIn': 'Member Login',
  'welcome.explore': 'Explore Destinations',
  'login.title': 'Welcome back',
  'login.email': 'Email',
  'login.password': 'Password',
  'login.submit': 'Sign In',
  'login.forgot': 'Forgot password?',
  'common.retry': 'Try again',
  'common.offline': "You're offline. Showing what was last loaded.",
  'tabs.home': 'Home',
  'tabs.explore': 'Explore',
  'tabs.bookings': 'My Trips',
  'tabs.alerts': 'Concierge',
  'tabs.profile': 'Account',
} as const;
export type StringKey = keyof typeof en;
const dictionaries: Record<string, Partial<Record<StringKey, string>>> = { en };
let locale = 'en';
export const setLocale = (l: string) => { locale = dictionaries[l] ? l : 'en'; };
export const t = (key: StringKey): string => dictionaries[locale]?.[key] ?? en[key];

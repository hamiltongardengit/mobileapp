/**
 * Hamilton Garden Design Tokens
 * Clean white, soft grey, and crisp travel blue (#1677E8) system.
 * Gold (#C6A34A) is reserved sparingly for official logo/brand details only.
 */
export const brand = {
  // Light palette
  bg: '#FFFFFF',
  bgSecondary: '#F5F7FA',
  white: '#FFFFFF',
  blue: '#1677E8',
  bluePressed: '#0B5FC6',
  blueSoft: '#EAF3FF',
  ink: '#202833',
  muted: '#778391',
  mutedAA: '#596573',
  border: '#E5EAF0',
  divider: '#EDF0F3',
  success: '#278451',
  successText: '#217346',
  successBg: '#E9F5EE',
  warning: '#B7791F',
  warningText: '#8A5A12',
  warningBg: '#FDF4E2',
  error: '#D64545',
  errorText: '#C23636',
  errorBg: '#FDF1F1',
  gold: '#C6A34A',

  // Dark palette
  darkBg: '#101820',
  darkBgSecondary: '#17222D',
  darkCard: '#1D2A36',
  darkElevated: '#243442',
  darkBlue: '#4A9AFF',
  darkBluePressed: '#2F83EB',
  darkBlueSoft: '#243D59',
  darkText: '#F4F7FA',
  darkMuted: '#A8B4C0',
  darkBorder: '#344351',
} as const;

export const fonts = {
  display: 'PlayfairDisplay_700Bold',
  displaySemi: 'PlayfairDisplay_600SemiBold',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const dimensions = {
  touchTargetMin: 44,
  buttonHeightLg: 52,
  buttonHeightMd: 46,
  inputMinHeight: 50,
  headerHeight: 56,
  tabBarHeight: 62,
  maxFormWidth: 460,
  maxContentWidth: 920,
} as const;

export const typeScale = {
  display: { size: 30, line: 38, family: fonts.display },
  title: { size: 24, line: 31, family: fonts.displaySemi },
  heading: { size: 18, line: 25, family: fonts.semibold },
  body: { size: 15, line: 22, family: fonts.regular },
  bodyStrong: { size: 15, line: 22, family: fonts.semibold },
  caption: { size: 13, line: 18, family: fonts.regular },
  label: { size: 14, line: 20, family: fonts.semibold },
  eyebrow: { size: 11, line: 15, family: fonts.bold },
} as const;
export type TypeVariant = keyof typeof typeScale;

export const motion = {
  fast: 140,
  base: 220,
  slow: 320,
} as const;

import { lightPalette } from './light';
import { darkPalette } from './dark';

export interface Palette {
  bg: string;
  surface: string;
  surfaceAlt: string;
  surfaceSoft: string;
  surfaceElevated: string;
  border: string;
  divider: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryDeep: string;
  onPrimary: string;
  cta: string;
  onCta: string;
  ctaPressed: string;
  link: string;
  hero: string;
  heroAlt: string;
  onHero: string;
  onHeroMuted: string;
  heroAccent: string;
  gold: string;
  onGold: string;
  success: string;
  successSolid: string;
  successBg: string;
  danger: string;
  dangerBg: string;
  warning: string;
  warningSolid: string;
  warningBg: string;
  info: string;
  infoBg: string;
  overlay: string;
}

export const palettes = { light: lightPalette, dark: darkPalette };

import { brand } from '@/theme/tokens';
import { palettes } from '@/theme/palettes';

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

describe('brand tokens match Hamilton Garden blue & white design system', () => {
  it('uses the clean travel blue, white, and neutral palette values', () => {
    expect(brand.bg).toBe('#FFFFFF');
    expect(brand.bgSecondary).toBe('#F5F7FA');
    expect(brand.blue).toBe('#1677E8');
    expect(brand.bluePressed).toBe('#0B5FC6');
    expect(brand.blueSoft).toBe('#EAF3FF');
    expect(brand.ink).toBe('#202833');
    expect(brand.gold).toBe('#C6A34A');
  });
});

describe.each(Object.entries(palettes))('%s palette accessibility (WCAG AA)', (_name, p) => {
  const text: [string, string, string][] = [
    ['text on bg', p.text, p.bg],
    ['text on surface', p.text, p.surface],
    ['muted on bg', p.textMuted, p.bg],
    ['muted on surface', p.textMuted, p.surface],
    ['muted on surfaceAlt', p.textMuted, p.surfaceAlt],
    ['onGold on gold', p.onGold, p.gold],
    ['onHero on hero', p.onHero, p.hero],
    ['onHeroMuted on hero', p.onHeroMuted, p.hero],
    ['heroAccent on hero', p.heroAccent, p.hero],
    ['link on bg', p.link, p.bg],
    ['success on successBg', p.success, p.successBg],
    ['danger on dangerBg', p.danger, p.dangerBg],
    ['warning on warningBg', p.warning, p.warningBg],
    ['info on infoBg', p.info, p.infoBg],
    ['danger on surface', p.danger, p.surface],
  ];
  it.each(text)('%s >= 4.5:1', (_l, fg, bg) => {
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  // Button & badge large/semibold UI text meets WCAG AA large-text >= 3.0:1 (and > 4.3:1 with #1677E8)
  it.each([
    ['onCta on cta', p.onCta, p.cta],
    ['onPrimary on primary', p.onPrimary, p.primary],
  ] as [string, string, string][])('%s >= 4.3:1 (AA large/UI)', (_l, fg, bg) => {
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.3);
  });
});

# DESIGN_SYSTEM

Source of truth for tokens: `src/theme/tokens.ts` (mirrors the website's `tailwind.config.js`), semantic palettes: `src/theme/palettes.ts`. Screens use semantic names (`c.cta`, `c.hero`, `c.textMuted`), never raw hex.

## Brand (taken from the website, not invented)
| Token | Value | Use |
|---|---|---|
| Navy | `#17364A` | hero surfaces, primary text-on-light actions |
| Navy dark | `#0E2635` | splash, app background in dark mode, gradient start |
| Blue | `#2A6F97` | links, secondary accents |
| Gold | `#D6A84F` | **primary CTA fill** (navy text on gold), progress, badges on dark |
| Bg / Soft / Sand | `#F4F8FB` / `#EAF3F8` / `#F7F5EF` | page, alt surface, warm surface |
| Ink / Muted / Border | `#162630` / `#647681` (text uses `#55666F` for AA) / `#DCE6EB` | text, borders |

Note: your brief listed gold `#D6B56D`; the website uses `#D6A84F`. The app follows the website. Change `brand.gold` if you prefer the brief's value (contrast tests will tell you whether it still passes).

## Typography
Playfair Display for `display` / `title` (headlines, member name, package), Inter for everything else. Scale in `typeScale`. Text scales with the system setting up to 1.7x (1.3x for display text, so headlines cannot break layout).

## Components (`src/components`)
Screen, AppText, Button (primary gold / dark / secondary / ghost / danger / onDark), IconButton (with unread badge), TextField (gold focus ring, error and hint), Card, SectionHeader, Badge, ListRow, Divider, ProgressBar, MembershipCard, StatusBadge, Skeleton (native-driver pulse), EmptyState, ErrorState, FormError, OfflineBanner.

## Rules
1. Gold is a fill with navy text. Gold *text* appears only on navy surfaces (contrast).
2. One primary action per screen.
3. Every figure about a membership is shown as the server sends it; a missing value renders as an em dash, never a guess.
4. Touch targets 44pt or more; every control has an accessibility label; status is never colour-only (badges carry text).
5. Loading = skeleton shaped like the content; empty = icon + explanation; error = message + retry.

## Verified
`theme.test.ts` asserts 33 WCAG AA (4.5:1) text/background pairs across light and dark palettes and that the tokens match the website's values. Not verified: how it looks on a real device (nothing has been rendered on a simulator in this environment).

## Assets
App icon, Android adaptive icon, splash mark and in-app logo are generated from the website's `logo.png` (gold mark on navy). Replace `assets/images/*` if the brand team supplies store-ready artwork.

/**
 * Driver app design tokens. Mirrors the Local Mart customer palette so the two apps feel related.
 * Components read colors, type, spacing and radii from here; never hard-code hex values.
 */

import type { TextStyle, ViewStyle } from 'react-native';

export const palette = {
  brand: '#1E4D3A',
  /** The hero band behind the greeting and the sign-in header. */
  brandDeep: '#163A2C',
  /** The light end of the brand gradient on a pill primary button. */
  brandGlow: '#2F7D55',
  brandTint: '#E6F0E1',
  accent: '#F4B23E',
  accentInk: '#2A1A04',
  accentTint: '#FDF0D5',
  bg: '#F6F4EE',
  surface: '#FFFFFF',
  text: '#1B1D1A',
  textMuted: '#4D514B',
  textFaint: '#7A7E76',
  onBrand: '#FFFFFF',
  onBrandMuted: '#C9DCD1',
  /** Translucent white for chips, tiles and shapes drawn on the brand colour. */
  onBrandSubtle: 'rgba(255, 255, 255, 0.12)',
  onBrandFaint: 'rgba(255, 255, 255, 0.06)',
  /** The "you are online" dot, bright enough to read on the brand colour. */
  live: '#7BE0A0',
  border: '#DEDCD5',
  hairline: '#ECEAE3',
  /** The dim layer behind a sheet that asks for an answer, such as a delivery offer. */
  scrim: 'rgba(22, 30, 26, 0.55)',
  danger: '#B3321F',
  dangerTint: '#F8E3DE',
  warning: '#8A5A0B',
  warningTint: '#FBEBC9',
  info: '#24476A',
  infoTint: '#D8E7F5',
  success: '#2E5527',
  successTint: '#DDEFD9',
  neutralTint: '#ECEAE3',
  transparent: 'transparent',
} as const;

export type PaletteColor = keyof typeof palette;

export const fontFamilies = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const typography = {
  display: { fontFamily: fontFamilies.extrabold, fontSize: 36, lineHeight: 42, letterSpacing: -0.5 },
  hero: { fontFamily: fontFamilies.extrabold, fontSize: 26, lineHeight: 32, letterSpacing: -0.3 },
  h2: { fontFamily: fontFamilies.extrabold, fontSize: 20, lineHeight: 26 },
  cardTitle: { fontFamily: fontFamilies.extrabold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fontFamilies.medium, fontSize: 15, lineHeight: 21 },
  bodyBold: { fontFamily: fontFamilies.bold, fontSize: 15, lineHeight: 21 },
  caption: { fontFamily: fontFamilies.medium, fontSize: 13, lineHeight: 18 },
  captionBold: { fontFamily: fontFamilies.bold, fontSize: 13, lineHeight: 18 },
  button: { fontFamily: fontFamilies.bold, fontSize: 15, lineHeight: 19 },
  label: { fontFamily: fontFamilies.semibold, fontSize: 12, lineHeight: 15 },
  pill: { fontFamily: fontFamilies.extrabold, fontSize: 11, lineHeight: 14 },
  eyebrow: {
    fontFamily: fontFamilies.extrabold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 11 * 0.1,
    textTransform: 'uppercase',
  },
  metric: { fontFamily: fontFamilies.extrabold, fontSize: 24, lineHeight: 30 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 22, section: 26, gutter: 16 } as const;

export const radii = { tile: 12, control: 14, card: 20, sheet: 28, full: 999 } as const;

export const sizes = { touch: 44, touchLarge: 52, iconStroke: 1.8, tabIcon: 22 } as const;

/** Soft elevation. `boxShadow` works on iOS, Android (new architecture) and web. */
export const shadows = {
  card: { boxShadow: '0px 1px 2px rgba(27, 29, 26, 0.04), 0px 6px 18px rgba(27, 29, 26, 0.06)' },
  raised: { boxShadow: '0px 2px 4px rgba(27, 29, 26, 0.06), 0px 10px 28px rgba(22, 58, 44, 0.16)' },
  /** Under the bottom action bar, cast upwards. */
  bar: { boxShadow: '0px -4px 16px rgba(27, 29, 26, 0.06)' },
} as const satisfies Record<string, ViewStyle>;

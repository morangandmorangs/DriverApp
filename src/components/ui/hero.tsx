import type { ReactNode } from 'react';
import { Image, type ImageSourcePropType, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, radii, space } from '@/constants/tokens';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

/**
 * The brand-coloured band at the top of Home and the sign-in screens. It draws under the status bar, so
 * the screen using it hides its navigation header. `overlap` adds room at the bottom for a sheet pulled up
 * over its edge; `art` is a transparent picture drawn at the right, with its foot just above that sheet.
 */
export function Hero({ children, overlap = 0, art }: { children: ReactNode; overlap?: number; art?: ImageSourcePropType }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.hero, { paddingTop: insets.top + space.lg, paddingBottom: space.xl + overlap }]}>
      {/* Two soft rings, for depth. */}
      <View style={[styles.ring, styles.ringLarge]} />
      <View style={[styles.ring, styles.ringSmall]} />
      {/* Transparent artwork on the right, behind the content. Decorative, so hidden from screen readers. */}
      {art ? <Image source={art} style={styles.art} resizeMode="contain" accessible={false} /> : null}
      {children}
    </View>
  );
}

/** A figure on the hero band: icon, value, and what it counts. */
export function HeroStat({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={18} color="onBrandMuted" />
      <AppText variant="cardTitle" color="onBrand" numberOfLines={1}>
        {value}
      </AppText>
      <AppText variant="label" color="onBrandMuted" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: palette.brandDeep,
    paddingHorizontal: space.gutter,
    paddingBottom: space.xl,
    gap: space.lg,
    borderBottomLeftRadius: radii.sheet,
    borderBottomRightRadius: radii.sheet,
    overflow: 'hidden',
  },
  ring: { position: 'absolute', borderRadius: radii.full, backgroundColor: palette.onBrandFaint },
  art: { position: 'absolute', right: -space.md, bottom: radii.sheet - space.sm, width: 200, height: 133 },
  ringLarge: { width: 260, height: 260, top: -90, right: -80 },
  ringSmall: { width: 140, height: 140, bottom: -60, left: -40 },
  stat: {
    flex: 1,
    minWidth: 0,
    gap: 2,
    padding: space.md,
    borderRadius: radii.control,
    backgroundColor: palette.onBrandSubtle,
  },
});

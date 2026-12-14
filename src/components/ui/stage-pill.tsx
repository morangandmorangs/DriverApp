import { StyleSheet, View } from 'react-native';

import { palette, radii, space, type PaletteColor } from '@/constants/tokens';
import type { DeliveryStage } from '@/data/types';

import { AppText } from './app-text';

/** Every stage carries a text label, so colour is never the only signal. */
const stageStyle: Record<DeliveryStage, { label: string; bg: PaletteColor; fg: PaletteColor }> = {
  offered: { label: 'New offer', bg: 'accentTint', fg: 'accentInk' },
  available: { label: 'Available', bg: 'warningTint', fg: 'warning' },
  accepted: { label: 'Go to shop', bg: 'infoTint', fg: 'info' },
  picked_up: { label: 'On the way', bg: 'successTint', fg: 'success' },
  delivered: { label: 'Delivered', bg: 'neutralTint', fg: 'textMuted' },
};

export function StagePill({ stage }: { stage: DeliveryStage }) {
  const s = stageStyle[stage];
  return (
    <View style={[styles.pill, { backgroundColor: palette[s.bg] }]}>
      <View style={[styles.dot, { backgroundColor: palette[s.fg] }]} />
      <AppText variant="pill" color={s.fg}>
        {s.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: space.xs,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: radii.full },
});

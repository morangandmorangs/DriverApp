import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { palette, radii, space } from '@/constants/tokens';
import type { DeliveryStage } from '@/data/types';

const steps = [
  { label: 'Accepted', reachedAt: 1 },
  { label: 'Picked up', reachedAt: 2 },
  { label: 'Delivered', reachedAt: 3 },
];

const stageIndex: Record<DeliveryStage, number> = { offered: 0, available: 0, accepted: 1, picked_up: 2, delivered: 3 };

/** Accepted → picked up → delivered, with each reached step ticked and its label in words. */
export function DeliveryProgress({ stage }: { stage: DeliveryStage }) {
  const at = stageIndex[stage];
  return (
    <View style={styles.row} accessibilityLabel={`Progress: ${steps.filter((s) => at >= s.reachedAt).length} of 3 steps done`}>
      {steps.map((step, i) => {
        const reached = at >= step.reachedAt;
        const current = at + 1 === step.reachedAt;
        return (
          <View key={step.label} style={styles.step}>
            <View style={styles.track}>
              {i > 0 ? <View style={[styles.line, at >= step.reachedAt && styles.lineDone]} /> : <View style={styles.spacer} />}
              <View style={[styles.dot, reached && styles.dotDone, current && styles.dotCurrent]}>
                {reached ? <Icon name="check" size={14} color="onBrand" strokeWidth={2.6} /> : null}
              </View>
              {i < steps.length - 1 ? (
                <View style={[styles.line, at >= steps[i + 1].reachedAt && styles.lineDone]} />
              ) : (
                <View style={styles.spacer} />
              )}
            </View>
            <AppText variant="label" color={reached || current ? 'text' : 'textFaint'}>
              {step.label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const DOT = 24;

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center', gap: space.sm },
  track: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  line: { flex: 1, height: 3, borderRadius: 2, backgroundColor: palette.border },
  lineDone: { backgroundColor: palette.brand },
  spacer: { flex: 1 },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: palette.brand, borderColor: palette.brand },
  dotCurrent: { borderColor: palette.brand },
});

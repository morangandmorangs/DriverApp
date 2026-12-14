import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { palette, radii, shadows, space } from '@/constants/tokens';
import { formatMoney } from '@/config/app-config';
import { advanceDelivery, rejectDelivery } from '@/data/driver-api';
import type { Delivery } from '@/data/types';
import { useDashboard } from '@/hooks/use-driver';

/** Seconds left until an ISO time, counting down once a second; 0 once it has passed. */
function useSecondsLeft(until?: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const tick = () => setNow(Date.now());
    // The first tick comes at once, so a new offer never shows a count taken from an old clock reading.
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [until]);
  return until ? Math.max(0, Math.ceil((new Date(until).getTime() - now) / 1000)) : 0;
}

function Offer({ delivery }: { delivery: Delivery }) {
  const secondsLeft = useSecondsLeft(delivery.offerExpiresAt);
  const [busy, setBusy] = useState<'accept' | 'reject' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const items = delivery.items.length;

  async function answer(kind: 'accept' | 'reject') {
    setBusy(kind);
    setError(null);
    try {
      if (kind === 'accept') {
        await advanceDelivery(delivery.id);
        router.push({ pathname: '/job/[id]', params: { id: delivery.id } });
      } else {
        await rejectDelivery(delivery.id);
      }
    } catch (e) {
      // Usually "this offer has expired" or "another driver took it": the refreshed list drops the offer.
      setError(e instanceof Error ? e.message : 'Try again.');
      setBusy(null);
    }
  }

  return (
    <View style={styles.sheet} accessibilityViewIsModal>
      <View style={styles.header}>
        <AppText variant="eyebrow" color="textMuted">
          NEW DELIVERY
        </AppText>
        <View style={styles.timer} accessibilityLabel={`${secondsLeft} seconds left to answer`}>
          <Icon name="clock" size={16} color="warning" />
          <AppText variant="bodyBold" color="warning">
            {secondsLeft}s
          </AppText>
        </View>
      </View>

      <AppText variant="metric">{formatMoney(delivery.payoutMinor)}</AppText>

      <View style={styles.lines}>
        <View style={styles.line}>
          <Icon name="store" size={18} color="brand" />
          <AppText variant="bodyBold" style={styles.lineText}>
            {delivery.shopName}
            {delivery.shopArea ? `, ${delivery.shopArea}` : ''}
          </AppText>
        </View>
        <View style={styles.line}>
          <Icon name="navigation" size={18} color="brand" />
          <AppText variant="body" color="textMuted" style={styles.lineText}>
            {delivery.address}
          </AppText>
        </View>
        <View style={styles.line}>
          <Icon name="package" size={18} color="textMuted" />
          <AppText variant="caption" color="textMuted" style={styles.lineText}>
            {items} {items === 1 ? 'item' : 'items'}
            {delivery.distanceKm != null ? ` · ${delivery.distanceKm} km` : ''}
            {delivery.trip ? ` · about ${delivery.trip.etaMinutes} min` : ''}
          </AppText>
        </View>
      </View>

      {error ? (
        <AppText variant="caption" color="danger" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}

      <View style={styles.buttons}>
        <View style={styles.button}>
          <Button label="Reject" variant="secondary" size="lg" onPress={() => void answer('reject')} loading={busy === 'reject'} disabled={busy !== null || secondsLeft === 0} />
        </View>
        <View style={styles.button}>
          <Button label="Accept" variant="accent" size="lg" onPress={() => void answer('accept')} loading={busy === 'accept'} disabled={busy !== null || secondsLeft === 0} />
        </View>
      </View>
    </View>
  );
}

/**
 * A delivery offered to this driver alone, over everything else, until they answer or the time runs out
 * (the backend then offers it to the next nearest driver). Shown only while online and not already
 * carrying a delivery.
 */
export function OfferSheet() {
  const { online, active, offer } = useDashboard();
  const secondsLeft = useSecondsLeft(offer?.offerExpiresAt);
  const visible = Boolean(online && !active && offer && secondsLeft > 0);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={() => {}}>
      <View style={styles.scrim}>{offer ? <Offer key={offer.id} delivery={offer} /> : null}</View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: 'flex-end', backgroundColor: palette.scrim },
  sheet: {
    gap: space.md,
    padding: space.lg,
    paddingBottom: space.xl,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    backgroundColor: palette.surface,
    ...shadows.raised,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radii.full,
    backgroundColor: palette.warningTint,
  },
  lines: { gap: space.sm },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  lineText: { flex: 1 },
  buttons: { flexDirection: 'row', gap: space.md },
  button: { flex: 1 },
});

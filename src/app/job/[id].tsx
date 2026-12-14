import { Stack, useLocalSearchParams } from 'expo-router';
import { Image, Linking, StyleSheet, View } from 'react-native';

import { hasAction, JobActions } from '@/components/jobs/job-actions';
import { DeliveryProgress } from '@/components/jobs/progress';
import { Route } from '@/components/jobs/route';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { StagePill } from '@/components/ui/stage-pill';
import { formatMoney } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import { useDriver } from '@/hooks/use-driver';
import { timeAgo } from '@/utils/time';

/** "2 × Peeled garlic, 1 kg" → quantity and the rest; anything else is shown whole. */
function splitItem(item: string) {
  const m = /^(\d+)\s*×\s*(.+)$/.exec(item);
  return m ? { qty: m[1], name: m[2] } : { qty: null, name: item };
}

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { deliveries } = useDriver();
  const d = deliveries.find((x) => x.id === id);

  if (!d) {
    return (
      <Screen>
        <EmptyState icon="package" title="Delivery not found" body="It may have gone to another driver. Go back to the list." />
      </Screen>
    );
  }

  // Directions go to the next stop only: the shop until the order is collected, then the door.
  const toShop = d.stage === 'offered' || d.stage === 'available' || d.stage === 'accepted';
  const nextUrl = toShop ? d.navigation?.toShop : d.stage === 'picked_up' ? d.navigation?.toCustomer : undefined;
  const next = nextUrl ? { url: nextUrl, label: toShop ? 'Navigate to the shop' : 'Navigate to the customer' } : null;

  const when =
    d.stage === 'delivered' && d.deliveredAt
      ? `Delivered ${timeAgo(d.deliveredAt).toLowerCase()}`
      : d.readyAt
        ? `Ready ${timeAgo(d.readyAt).toLowerCase()}`
        : null;

  return (
    <Screen footer={hasAction(d.stage) ? <JobActions delivery={d} size="lg" /> : undefined}>
      <Stack.Screen options={{ title: `Delivery ${d.number}` }} />

      <Card>
        <View style={styles.summaryTop}>
          <StagePill stage={d.stage} />
          {when ? (
            <View style={styles.when}>
              <Icon name="clock" size={14} color="textMuted" />
              <AppText variant="label" color="textMuted">
                {when}
              </AppText>
            </View>
          ) : null}
        </View>
        <View>
          <AppText variant="eyebrow" color="textMuted">
            You earn
          </AppText>
          <AppText variant="display" color="brand">
            {formatMoney(d.payoutMinor)}
          </AppText>
          {d.distanceKm != null ? (
            <AppText variant="caption" color="textMuted">
              {d.distanceKm} km{d.trip && d.stage !== 'delivered' ? ` · about ${d.trip.etaMinutes} min to the customer's door` : ''}
            </AppText>
          ) : null}
        </View>
        {d.stage !== 'available' && d.stage !== 'offered' ? (
          <View style={styles.progress}>
            <DeliveryProgress stage={d.stage} />
          </View>
        ) : null}
      </Card>

      <Card>
        <AppText variant="cardTitle">Route</AppText>
        <Route delivery={d} />
        {d.shopPhotoUrl && toShop ? (
          <View style={styles.shopPhoto}>
            <Image source={{ uri: d.shopPhotoUrl }} style={styles.photo} resizeMode="cover" accessibilityLabel={`${d.shopName}, from the front`} />
            <AppText variant="caption" color="textMuted">
              Look for this shop front.
            </AppText>
          </View>
        ) : null}
        {next ? <Button label={next.label} variant="secondary" icon="navigation" onPress={() => void Linking.openURL(next.url)} /> : null}
        {d.stage === 'picked_up' && !next ? (
          <AppText variant="caption" color="textMuted">
            The customer hasn&apos;t pinned their door on the map. Use the address above.
          </AppText>
        ) : null}
      </Card>

      <Card>
        <AppText variant="cardTitle">
          Items to hand over · {d.items.length}
        </AppText>
        {d.items.map((item) => {
          const { qty, name } = splitItem(item);
          return (
            <View key={item} style={styles.item}>
              <View style={styles.qty}>
                <AppText variant="captionBold" color="brand">
                  {qty ? `${qty}×` : '•'}
                </AppText>
              </View>
              <AppText variant="body" style={styles.fill}>
                {name}
              </AppText>
            </View>
          );
        })}
      </Card>

      {d.note ? (
        <View style={styles.note}>
          <Icon name="note" size={18} color="warning" />
          <View style={styles.fill}>
            <AppText variant="captionBold" color="warning">
              Note from the customer
            </AppText>
            <AppText variant="body">{d.note}</AppText>
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  summaryTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  when: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  progress: { paddingTop: space.md, borderTopWidth: 1, borderTopColor: palette.hairline },
  shopPhoto: { gap: space.xs },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radii.control, backgroundColor: palette.neutralTint },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  qty: {
    minWidth: 36,
    height: 30,
    paddingHorizontal: space.sm,
    borderRadius: radii.tile,
    backgroundColor: palette.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.lg,
    borderRadius: radii.card,
    backgroundColor: palette.warningTint,
  },
});

import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { Icon, type IconName } from '@/components/ui/icon';
import { StagePill } from '@/components/ui/stage-pill';
import { formatMoney } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import type { Delivery } from '@/data/types';
import { timeAgo } from '@/utils/time';

import { JobActions } from './job-actions';
import { Route } from './route';

function Meta({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={14} color="textMuted" />
      <AppText variant="label" color="textMuted">
        {text}
      </AppText>
    </View>
  );
}

/** One delivery in a list: number, stage and payout, the route, then the next move. */
export function JobCard({ delivery }: { delivery: Delivery }) {
  const count = delivery.items.length;
  return (
    <Card>
      <Link href={{ pathname: '/job/[id]', params: { id: delivery.id } }} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityHint="Opens the delivery"
          className="active:opacity-80"
          style={styles.body}>
          <View style={styles.head}>
            <View style={styles.title}>
              <AppText variant="cardTitle">{delivery.number}</AppText>
              <StagePill stage={delivery.stage} />
            </View>
            <View style={styles.pay}>
              <AppText variant="cardTitle" color="brand">
                {formatMoney(delivery.payoutMinor)}
              </AppText>
              <Icon name="chevron-right" size={18} color="textFaint" />
            </View>
          </View>

          <Route delivery={delivery} compact />

          <View style={styles.metaRow}>
            <Meta icon="package" text={`${count} ${count === 1 ? 'item' : 'items'}`} />
            {delivery.distanceKm != null ? <Meta icon="navigation" text={`${delivery.distanceKm} km`} /> : null}
            {delivery.trip && delivery.stage !== 'delivered' ? <Meta icon="clock" text={`About ${delivery.trip.etaMinutes} min`} /> : null}
            {delivery.stage === 'available' || delivery.stage === 'offered' ? (
              <Meta icon="clock" text={`Ready ${timeAgo(delivery.readyAt).toLowerCase()}`} />
            ) : null}
            {delivery.stage === 'delivered' && delivery.deliveredAt ? (
              <Meta icon="check-circle" text={`Delivered ${timeAgo(delivery.deliveredAt).toLowerCase()}`} />
            ) : null}
          </View>
        </Pressable>
      </Link>
      <JobActions delivery={delivery} />
    </Card>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  title: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  pay: { flexDirection: 'row', alignItems: 'center', gap: space.xxs },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radii.full,
    backgroundColor: palette.bg,
  },
});

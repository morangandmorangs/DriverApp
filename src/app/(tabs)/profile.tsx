import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { errorMessage } from '@/api/errors';
import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { IconBadge } from '@/components/ui/icon-badge';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { formatMoney } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import { signOut, useSession } from '@/data/session';
import { confirmDeleteAccount } from '@/lib/delete-account';
import { sendTestAlert } from '@/lib/push';
import { useDashboard } from '@/hooks/use-driver';
import { timeAgo } from '@/utils/time';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="metric">{value}</AppText>
      <AppText variant="label" color="textMuted">
        {label}
      </AppText>
    </View>
  );
}

export default function ProfileScreen() {
  const { done, earnedMinor } = useDashboard();
  const { name, email } = useSession();
  const [testing, setTesting] = useState(false);

  async function testAlerts() {
    setTesting(true);
    try {
      Alert.alert('Test alert', await sendTestAlert());
    } catch (e) {
      Alert.alert('Test alert', errorMessage(e, 'Could not send a test alert. Try again.'));
    } finally {
      setTesting(false);
    }
  }
  return (
    <Screen>
      <Card style={styles.profile}>
        <Avatar name={name ?? 'Driver'} size={72} />
        <View style={styles.center}>
          <AppText variant="h2">{name}</AppText>
          <AppText variant="caption" color="textMuted">
            {email}
          </AppText>
        </View>
        <View style={styles.approved}>
          <Icon name="shield" size={14} color="success" />
          <AppText variant="pill" color="success">
            Approved driver
          </AppText>
        </View>
        <View style={styles.stats}>
          <Stat label="Deliveries" value={String(done.length)} />
          <View style={styles.statDivider} />
          <Stat label="Total earned" value={formatMoney(earnedMinor)} />
        </View>
      </Card>

      <Link href="/wallet" asChild>
        <Pressable accessibilityRole="link" className="active:opacity-70">
          <Card style={styles.walletRow}>
            <IconBadge name="wallet" tone="brand" size={44} />
            <View style={styles.fill}>
              <AppText variant="bodyBold">Wallet</AppText>
              <AppText variant="caption" color="textMuted">
                Earnings are held 48 hours after delivery, then paid to your bank.
              </AppText>
            </View>
            <Icon name="chevron-right" size={20} color="textMuted" />
          </Card>
        </Pressable>
      </Link>

      <Card style={styles.walletRow}>
        <IconBadge name="bell" tone="brand" size={44} />
        <View style={styles.fill}>
          <AppText variant="bodyBold">Test alerts</AppText>
          <AppText variant="caption" color="textMuted">
            Check that new delivery offers will ring this phone.
          </AppText>
        </View>
        <Button label="Send" variant="secondary" loading={testing} onPress={() => void testAlerts()} />
      </Card>

      <SectionHeader title="Earnings" />
      <Card style={styles.list}>
        {done.length === 0 ? (
          <AppText variant="body" color="textMuted" style={styles.emptyLine}>
            Completed deliveries will show here.
          </AppText>
        ) : (
          done.map((d, i) => (
            <View key={d.id} style={[styles.row, i > 0 && styles.divided]}>
              <IconBadge name="banknote" tone="success" size={36} round />
              <View style={styles.fill}>
                <AppText variant="bodyBold" numberOfLines={1}>
                  {d.customerName}
                </AppText>
                <AppText variant="caption" color="textMuted">
                  {d.number} · {timeAgo(d.deliveredAt)}
                </AppText>
              </View>
              <AppText variant="bodyBold">{formatMoney(d.payoutMinor)}</AppText>
            </View>
          ))
        )}
        <View style={[styles.row, styles.total]}>
          <AppText variant="bodyBold" style={styles.fill}>
            Total
          </AppText>
          <AppText variant="cardTitle" color="brand">
            {formatMoney(earnedMinor)}
          </AppText>
        </View>
      </Card>
      <Button label="Sign out" variant="danger" icon="logout" onPress={() => void signOut()} />
      <Button label="Delete account" variant="ghost" onPress={confirmDeleteAccount} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  walletRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  profile: { alignItems: 'center', paddingTop: space.xl },
  center: { alignItems: 'center', gap: 2 },
  approved: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radii.full,
    backgroundColor: palette.successTint,
  },
  stats: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    marginTop: space.xs,
    paddingTop: space.lg,
    borderTopWidth: 1,
    borderTopColor: palette.hairline,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statDivider: { width: 1, backgroundColor: palette.hairline },
  list: { paddingVertical: space.xs, gap: 0 },
  emptyLine: { paddingVertical: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  divided: { borderTopWidth: 1, borderTopColor: palette.hairline },
  total: { borderTopWidth: 1, borderTopColor: palette.border },
});

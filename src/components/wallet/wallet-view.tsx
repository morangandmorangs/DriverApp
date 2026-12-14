import { useQuery } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';

import { walletQuery, type WalletEntry } from '@/api/wallet';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { IconBadge } from '@/components/ui/icon-badge';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { formatMoney } from '@/config/app-config';
import { palette, space } from '@/constants/tokens';
import { timeAgo } from '@/utils/time';

/** "in 5 h" / "in 2 days" until a held earning is released. */
function releaseIn(iso: string, now = Date.now()) {
  const hours = Math.max(0, Math.ceil((new Date(iso).getTime() - now) / 3_600_000));
  if (hours < 1) return 'any moment';
  if (hours < 48) return `in ${hours} h`;
  return `in ${Math.ceil(hours / 24)} days`;
}

function statusLine(entry: WalletEntry) {
  switch (entry.status) {
    case 'held':
      return `Released ${releaseIn(entry.releaseAt)}`;
    case 'available':
      return 'Released, to be paid to your bank';
    case 'paid':
      return `Paid to your bank${entry.payoutRef ? ` · ref ${entry.payoutRef}` : ''}`;
    default:
      return 'Reversed';
  }
}

/** The wallet: money from delivered orders is held for a while, then paid to the bank, never sent at delivery. */
export function WalletView() {
  const { data: wallet, isPending, isError } = useQuery({ ...walletQuery, refetchInterval: 30_000 });

  if (isPending) {
    return (
      <Screen>
        <EmptyState icon="clock" title="Loading your wallet" body="One moment." />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen>
        <EmptyState icon="warning" tone="danger" title="Couldn't load your wallet" body="Check your connection. It will try again shortly." />
      </Screen>
    );
  }

  return (
    <Screen>
      <Card>
        <AppText variant="label" color="textMuted">
          Available for transfer
        </AppText>
        <AppText variant="display" color="brand">
          {formatMoney(wallet.availableMinor)}
        </AppText>
        <AppText variant="caption" color="textMuted">
          Paid to your bank account by Local Mart.
        </AppText>
        <View style={styles.split}>
          <View style={styles.fill}>
            <AppText variant="label" color="textMuted">
              Held
            </AppText>
            <AppText variant="metric">{formatMoney(wallet.heldMinor)}</AppText>
          </View>
          <View style={styles.fill}>
            <AppText variant="label" color="textMuted">
              Paid so far
            </AppText>
            <AppText variant="metric">{formatMoney(wallet.paidMinor)}</AppText>
          </View>
        </View>
      </Card>

      <Card style={styles.note}>
        <IconBadge name="clock" tone="brand" size={36} round />
        <AppText variant="caption" color="textMuted" style={styles.fill}>
          Earnings are held for {wallet.holdHours} hours after delivery, then become available and are paid to your bank.
          {wallet.nextReleaseAt ? ` Next release ${releaseIn(wallet.nextReleaseAt)}.` : ''}
        </AppText>
      </Card>

      <SectionHeader title="Earnings" />
      {wallet.entries.length === 0 ? (
        <EmptyState icon="banknote" title="No earnings yet" body="Money from delivered orders will show here." />
      ) : (
        <Card>
          {wallet.entries.map((e, i) => (
            <View key={e.id} style={[styles.row, i > 0 && styles.divided]}>
              <IconBadge name="banknote" tone={e.status === 'paid' ? 'success' : e.status === 'reversed' ? 'neutral' : 'brand'} size={36} round />
              <View style={styles.fill}>
                <AppText variant="bodyBold" numberOfLines={1}>
                  Order #{e.orderNumber}
                </AppText>
                <AppText variant="caption" color="textMuted" numberOfLines={2}>
                  {statusLine(e)} · {timeAgo(e.createdAt)}
                </AppText>
              </View>
              <AppText variant="bodyBold">{formatMoney(e.amountMinor)}</AppText>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  split: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  note: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  divided: { borderTopWidth: 1, borderTopColor: palette.border },
});

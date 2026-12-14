import { useState } from 'react';
import { Alert, Platform, View } from 'react-native';

import { Button } from '@/components/ui/button';
import type { IconName } from '@/components/ui/icon';
import { advanceDelivery, rejectDelivery } from '@/data/driver-api';
import type { Delivery, DeliveryStage } from '@/data/types';

const actions: Partial<Record<DeliveryStage, { label: string; icon: IconName }>> = {
  offered: { label: 'Accept delivery', icon: 'arrow-right' },
  available: { label: 'Accept delivery', icon: 'arrow-right' },
  accepted: { label: 'Picked up from shop', icon: 'package' },
  picked_up: { label: 'Mark delivered', icon: 'check-circle' },
};

/** Whether the driver has a move to make on this delivery (a finished one has none). */
export const hasAction = (stage: DeliveryStage) => actions[stage] !== undefined;

export function JobActions({ delivery, size = 'md' }: { delivery: Delivery; size?: 'md' | 'lg' }) {
  const [busy, setBusy] = useState(false);
  const action = actions[delivery.stage];
  if (!action) return null;

  async function run() {
    setBusy(true);
    try {
      await advanceDelivery(delivery.id);
    } catch (e) {
      Alert.alert('Could not update', e instanceof Error ? e.message : 'Try again.');
    } finally {
      setBusy(false);
    }
  }

  // A delivery can be turned down until it is collected.
  const canReject = delivery.stage === 'offered' || delivery.stage === 'available' || delivery.stage === 'accepted';

  async function reject() {
    setBusy(true);
    try {
      await rejectDelivery(delivery.id);
    } catch (e) {
      Alert.alert('Could not reject', e instanceof Error ? e.message : 'Try again.');
    } finally {
      setBusy(false);
    }
  }

  function confirmReject() {
    // Turning down a delivery you already accepted hands it to someone else: ask first.
    if (delivery.stage !== 'accepted') return void reject();
    const title = 'Give this delivery up?';
    const body = 'It goes to another driver and you won\'t see it again.';
    if (Platform.OS === 'web') {
      if (window.confirm(`${title}\n\n${body}`)) void reject();
      return;
    }
    Alert.alert(title, body, [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Give up', style: 'destructive', onPress: () => void reject() },
    ]);
  }

  const accept = (
    <Button
      label={action.label}
      icon={action.icon}
      variant={delivery.stage === 'offered' || delivery.stage === 'available' ? 'accent' : 'primary'}
      size={size}
      onPress={run}
      loading={busy}
    />
  );
  if (!canReject) return accept;

  return (
    <View style={{ gap: 8 }}>
      {accept}
      <Button
        label={delivery.stage === 'accepted' ? "Can't deliver this" : 'Reject'}
        variant="ghost"
        size={size}
        onPress={confirmReject}
        disabled={busy}
      />
    </View>
  );
}

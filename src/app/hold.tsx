import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { DocumentsForm } from '@/components/documents-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { IconName } from '@/components/ui/icon';
import { IconBadge, type Tone } from '@/components/ui/icon-badge';
import { Screen } from '@/components/ui/screen';
import { palette, radii, space } from '@/constants/tokens';
import { refreshProfile, signOut, useSession } from '@/data/session';
import { confirmDeleteAccount } from '@/lib/delete-account';

const copy: Record<string, { title: string; body: string; icon: IconName; tone: Tone }> = {
  'pending-documents': {
    title: 'Documents needed',
    body: 'Your account is created. Local Mart needs your documents (ID and licence) before you can start delivering.',
    icon: 'package',
    tone: 'accent',
  },
  'under-review': {
    title: 'Under review',
    body: 'We have your documents and are checking them. Tap Check my status to see if you are approved.',
    icon: 'hourglass',
    tone: 'info',
  },
  rejected: {
    title: 'Not approved yet',
    body: 'We could not approve your account as submitted. See the note below, then submit again.',
    icon: 'x-circle',
    tone: 'danger',
  },
  suspended: {
    title: 'Account suspended',
    body: 'Your account is suspended. Contact Local Mart support.',
    icon: 'warning',
    tone: 'danger',
  },
};

export default function HoldScreen() {
  const { profileStatus, reviewNote, name } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const needsDocuments = profileStatus === 'pending-documents' || profileStatus === 'rejected';
  const text = copy[profileStatus ?? ''] ?? copy['pending-documents'];

  async function check() {
    setBusy(true);
    setError(null);
    try {
      await refreshProfile();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not check your status.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Card>
        <IconBadge name={text.icon} tone={text.tone} size={52} />
        <View style={styles.text}>
          <AppText variant="eyebrow" color="textMuted">
            {name}
          </AppText>
          <AppText variant="h2">{text.title}</AppText>
          <AppText variant="body" color="textMuted">
            {text.body}
          </AppText>
        </View>
        {reviewNote ? (
          <View style={styles.note}>
            <AppText variant="captionBold" color="warning">
              Note from Local Mart
            </AppText>
            <AppText variant="body">{reviewNote}</AppText>
          </View>
        ) : null}
      </Card>
      {error ? (
        <AppText variant="caption" color="danger">
          {error}
        </AppText>
      ) : null}
      {needsDocuments ? <DocumentsForm /> : null}
      <Button label="Check my status" variant={needsDocuments ? 'secondary' : 'primary'} onPress={check} loading={busy} />
      <Button label="Sign out" variant="secondary" onPress={() => void signOut()} disabled={busy} />
      <Button label="Delete account" variant="ghost" onPress={confirmDeleteAccount} disabled={busy} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { gap: space.xs },
  note: { gap: 2, padding: space.md, borderRadius: radii.control, backgroundColor: palette.warningTint },
});

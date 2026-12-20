import { Alert, Platform } from 'react-native';

import { deleteAccount } from '@/data/session';

const TITLE = 'Delete your account?';
const BODY = 'Your driver account and sign-in are deleted for good. Past deliveries are kept for our records. This cannot be undone.';

const notify = (message: string) => (Platform.OS === 'web' ? window.alert(message) : Alert.alert('Could not delete', message));

async function run() {
  try {
    await deleteAccount();
  } catch (e) {
    notify(e instanceof Error && e.message ? e.message : 'Could not delete your account. Try again.');
  }
}

/** Asks first, then deletes. Alert.alert is a no-op on web, so the browser's own dialog is used there. */
export function confirmDeleteAccount() {
  if (Platform.OS === 'web') {
    if (window.confirm(`${TITLE}\n\n${BODY}`)) void run();
    return;
  }
  Alert.alert(TITLE, BODY, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => void run() },
  ]);
}

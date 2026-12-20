import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { apiRequest, type Envelope } from '@/api/client';
import { palette } from '@/constants/tokens';

/**
 * Push alerts for a driver's delivery offers. The backend sends them straight through Firebase Cloud
 * Messaging (not Expo's push service), so the token is the device's own FCM token.
 *
 * - Android only: on iOS the device token is an APNs token, which FCM won't take without extra setup.
 * - It needs a development build with the app's `google-services.json`; Expo Go on Android has no remote
 *   push, and the web build has none either. In those cases registering quietly does nothing, and the
 *   app still finds offers through its poll.
 */

/** The channel the backend names in each push (`android.notification.channelId`). */
const CHANNEL_ID = 'orders';

// expo-notifications has no web support: its calls throw there, so every one below is skipped on web.
const supported = Platform.OS !== 'web';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      // An offer that arrives while the app is open still shows as a banner; the offer card comes from the poll.
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Asks for permission and returns this device's FCM token, or null when push isn't available here. */
async function deviceToken(): Promise<string | null> {
  if (Platform.OS !== 'android') return null;
  try {
    // The channel must exist before the permission prompt and the token (Android 13+).
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Delivery offers',
      // eslint-disable-next-line import/namespace -- an enum the lint rule can't see; the types are fine
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: palette.brand,
    });
    let { granted } = await Notifications.getPermissionsAsync();
    if (!granted) ({ granted } = await Notifications.requestPermissionsAsync());
    if (!granted) return null;
    const token = await Notifications.getDevicePushTokenAsync();
    return typeof token.data === 'string' ? token.data : null;
  } catch {
    return null;
  }
}

/** This phone's current token, kept so sign-out can unregister exactly this device. */
let registeredToken: string | null = null;

async function sendToken(token: string) {
  registeredToken = token;
  try {
    await apiRequest('/notifications/token', { method: 'POST', body: { token, platform: Platform.OS } });
  } catch {
    // Alerts are an extra: the app still polls, so a failed registration is retried next launch.
  }
}

/**
 * Removes this phone from the signed-in account's alerts. Call it BEFORE the session is cleared (it needs the
 * sign-in), on every sign-out, so the next person on this phone, and the old account, never get each other's
 * alerts. The backend checks the token belongs to this account, so this can only switch off its own device.
 * A failure is ignored: the backend also moves the token to whoever signs in next on this phone.
 */
export async function unregisterDevice() {
  const token = registeredToken;
  registeredToken = null;
  if (!token) return;
  try {
    await apiRequest('/notifications/token', { method: 'DELETE', body: { token } });
  } catch {
    // Offline at sign-out: the next sign-in on this phone takes the token over.
  }
}

/** What the backend's test alert did (`POST /notifications/test`). */
interface TestAlertResult {
  devices: number;
  sent: number;
  failed: number;
  errors: string[];
}

/**
 * Registers this phone again and asks the backend to send it a test alert, then says in words what happened,
 * so a new build can be checked on a real phone. Throws only when the server can't be reached or answers
 * an error (Firebase not set up there); show that with `errorMessage`.
 */
export async function sendTestAlert(): Promise<string> {
  if (Platform.OS !== 'android') return 'Alerts work only in the Android app.';
  const token = await deviceToken();
  if (!token) {
    const { granted } = await Notifications.getPermissionsAsync().catch(() => ({ granted: false }));
    return granted
      ? "This phone couldn't get an alert address from Firebase. Check the app's google-services.json and Firebase project."
      : "Notifications are off for this app. Turn them on in your phone's Settings, then try again.";
  }
  registeredToken = token;
  await apiRequest('/notifications/token', { method: 'POST', body: { token, platform: Platform.OS } });
  const { data } = await apiRequest<Envelope<TestAlertResult>>('/notifications/test', { method: 'POST' });
  if (data.sent > 0) return 'Sent. A "Test alert" notification should appear within a few seconds.';
  if (data.devices === 0) return "This phone isn't registered for alerts yet. Try again.";
  return `Firebase refused the alert (${data.errors.join(', ') || 'no reason given'}). Check that the server and the app use the same Firebase project.`;
}

/** Opens the delivery a tapped alert is about. */
function open(data: Record<string, unknown> | undefined) {
  const orderId = typeof data?.orderId === 'string' ? data.orderId : null;
  if (orderId) router.push({ pathname: '/job/[id]', params: { id: orderId } });
}

/**
 * Registers this device for alerts while signed in and approved, keeps the token fresh when Firebase rolls
 * it, and opens the delivery when an alert is tapped. Call once, from the signed-in layout.
 */
export function usePushRegistration() {
  useEffect(() => {
    if (!supported) return;
    let cancelled = false;
    void deviceToken().then((token) => {
      if (token && !cancelled) void sendToken(token);
    });
    const rolled = Notifications.addPushTokenListener((token) => {
      if (typeof token.data === 'string') void sendToken(token.data);
    });
    const tapped = Notifications.addNotificationResponseReceivedListener((response) => {
      open(response.notification.request.content.data);
    });
    // The alert that launched the app from closed.
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response && !cancelled) open(response.notification.request.content.data);
    });
    return () => {
      cancelled = true;
      rolled.remove();
      tapped.remove();
    };
  }, []);
}

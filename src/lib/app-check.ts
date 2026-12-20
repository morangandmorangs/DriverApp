/**
 * Firebase App Check: proves to Firebase that a request comes from this app on a genuine device, so it can
 * be enforced on Auth in the Firebase console. Android uses Play Integrity, iOS App Attest (falling back to
 * DeviceCheck). Development builds use the debug provider: the first run logs "App Check debug token: …"
 * (Logcat / Xcode console), which you add in the Firebase console under App Check > Manage debug tokens, or
 * set it once as `EXPO_PUBLIC_APP_CHECK_DEBUG_TOKEN` in `.env` so every dev device uses the same one.
 *
 * Play Integrity only passes for an install from Google Play (internal testing counts) signed with the key
 * whose SHA-256 is registered on this Android app in Firebase. A sideloaded `preview` APK fails it.
 *
 * Native only; the web build doesn't use it. Callers must already know the Firebase native module exists.
 */
let started = false;

export function startAppCheck(): void {
  if (started) return;
  started = true;
  // A build made before App Check was added has no native module for it. Sign-in must still work there
  // (Firebase only refuses it once App Check is enforced), so a failure here is logged, not thrown.
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getApp } = require('@react-native-firebase/app') as typeof import('@react-native-firebase/app');
    const { initializeAppCheck, ReactNativeFirebaseAppCheckProvider } =
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('@react-native-firebase/app-check') as typeof import('@react-native-firebase/app-check');

    const debugToken = process.env.EXPO_PUBLIC_APP_CHECK_DEBUG_TOKEN || undefined;
    const provider = new ReactNativeFirebaseAppCheckProvider();
    provider.configure({
      android: { provider: __DEV__ ? 'debug' : 'playIntegrity', debugToken },
      apple: { provider: __DEV__ ? 'debug' : 'appAttestWithDeviceCheckFallback', debugToken },
    });
    initializeAppCheck(getApp(), { provider, isTokenAutoRefreshEnabled: true });
  } catch (error) {
    console.warn('App Check did not start', error);
  }
}

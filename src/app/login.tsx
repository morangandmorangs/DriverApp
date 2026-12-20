import { router } from 'expo-router';
import { useState } from 'react';
import { View, StyleSheet } from 'react-native';

import { AuthShell } from '@/components/auth-shell';
import { PhoneOtpFlow } from '@/components/phone-otp-flow';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { DemoNotice } from '@/components/ui/demo-notice';
import { Divider } from '@/components/ui/divider';
import { TextField } from '@/components/ui/text-field';
import { appConfig } from '@/config/app-config';
import { space } from '@/constants/tokens';
import { googleConfigured, useGoogleSignIn } from '@/data/google-auth';
import { signIn, signInWithGoogle, signInWithPhone } from '@/data/session';
import { phoneOtpAvailable } from '@/lib/phone-auth';
import { phoneDigits, phoneError } from '@/lib/validation';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const google = useGoogleSignIn();
  const phoneOk = /^[6-9]\d{9}$/.test(phone.trim());

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      // The root layout swaps to the app (or the review screen) once the session changes.
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Welcome back 👋" subtitle="Sign in to see deliveries near you and track your earnings.">
      <DemoNotice>Any email and password signs you in. Deliveries are samples, not real orders.</DemoNotice>
      {appConfig.useMockData ? (
        <>
          <Button
            pill
            label="Continue with demo data"
            icon="arrow-right"
            variant="accent"
            size="lg"
            onPress={() => void run(() => signIn('driver@demo.localmart', 'demo'))}
            loading={busy}
          />
          <Divider label="or sign in with email" />
        </>
      ) : null}

      <View style={styles.form}>
        <TextField pill label="Email address" icon="mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
        <TextField pill label="Password" icon="lock" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" placeholder="Enter your password" />
        {error ? (
          <AppText variant="caption" color="danger" accessibilityRole="alert">
            {error}
          </AppText>
        ) : null}
        <Button
          pill
          label="Sign in"
          icon="arrow-right"
          size="lg"
          onPress={() => void run(() => signIn(email.trim(), password))}
          loading={busy}
          disabled={email.trim() === '' || password === ''}
        />
      </View>

      {phoneOtpAvailable ? (
        <>
          <Divider label="or use your phone" />
          <View style={styles.form}>
            <TextField pill label="Phone number" icon="phone" value={phone} onChangeText={(t) => setPhone(phoneDigits(t))} error={phoneError(phone)} keyboardType="phone-pad" maxLength={10} autoComplete="tel" prefix="+91" placeholder="10 digit mobile number" />
            <PhoneOtpFlow phone={phoneOk ? phone.trim() : null} label="Send OTP" disabled={busy} onToken={(idToken) => signInWithPhone(idToken)} />
          </View>
        </>
      ) : null}
      {googleConfigured ? (
        <Button
          pill
          label="Continue with Google"
          variant="secondary"
          disabled={busy || !google.ready}
          onPress={() =>
            void run(async () => {
              const idToken = await google.getFirebaseIdToken();
              if (!idToken) throw new Error('Google sign-in was cancelled.');
              await signInWithGoogle(idToken);
            })
          }
        />
      ) : null}

      <Divider label="New to Local Mart?" />
      <Button pill label="Create a driver account" variant="outline" leadingIcon="user" size="lg" disabled={busy} onPress={() => router.push('/signup')} />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
});

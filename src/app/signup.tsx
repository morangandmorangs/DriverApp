import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthShell } from '@/components/auth-shell';
import { PhoneOtpFlow } from '@/components/phone-otp-flow';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { Icon } from '@/components/ui/icon';
import { TextField } from '@/components/ui/text-field';
import { palette, radii, space } from '@/constants/tokens';
import { googleConfigured, useGoogleSignIn } from '@/data/google-auth';
import { register, signInWithGoogle, signInWithPhone } from '@/data/session';

const PHONE = /^[6-9]\d{9}$/;
const EMAIL = /^\S+@\S+\.\S+$/;

const passwordRules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One number', test: (p: string) => /\d/.test(p) },
  { label: 'One letter', test: (p: string) => /[A-Za-z]/.test(p) },
];

/** Step 1 of 2. Step 2 (documents) is shown on the account screen once the session exists. */
export default function SignupScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const google = useGoogleSignIn();

  const phoneOk = PHONE.test(phone.trim());
  const passwordOk = passwordRules.every((r) => r.test(password));
  const emailReady = name.trim() !== '' && phoneOk && EMAIL.test(email.trim()) && passwordOk;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Create your driver account" subtitle="Join LocalMart and start earning with deliveries.">
      <View style={styles.form}>
        <TextField pill label="Full name" icon="user" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" placeholder="Enter your full name" />
        <TextField pill label="Email" icon="mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
        <TextField pill label="Phone number" icon="phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} autoComplete="tel" prefix="+91" placeholder="10 digit mobile number" />
        <TextField pill label="Create password" icon="lock" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" placeholder="Create a password" />

        <View style={styles.rules} accessibilityLabel="Password rules">
          {passwordRules.map((r) => {
            const met = r.test(password);
            return (
              <View key={r.label} style={styles.rule}>
                <Icon name="check-circle" size={14} color={met ? 'brand' : 'textFaint'} />
                <AppText variant="label" color={met ? 'brand' : 'textMuted'}>
                  {r.label}
                </AppText>
              </View>
            );
          })}
        </View>

        {error ? (
          <AppText variant="caption" color="danger" accessibilityRole="alert">
            {error}
          </AppText>
        ) : null}

        <Button
          pill
          label="Create driver account"
          icon="arrow-right"
          size="lg"
          loading={busy}
          disabled={!emailReady}
          onPress={() => void run(() => register({ name: name.trim(), email: email.trim(), password, phoneNumber: phone.trim() }))}
        />
      </View>

      <PhoneOtpFlow
        phone={phoneOk ? phone.trim() : null}
        label="Sign up with a text-message code (fill in the details above)"
        disabled={busy || !phoneOk || name.trim() === ''}
        onToken={(idToken) => signInWithPhone(idToken, name.trim())}
      />
      {googleConfigured ? (
        <Button
          pill
          label="Sign up with Google (enter your phone above)"
          variant="secondary"
          disabled={busy || !google.ready || !phoneOk}
          onPress={() =>
            void run(async () => {
              const idToken = await google.getFirebaseIdToken();
              if (!idToken) throw new Error('Google sign-in was cancelled.');
              await signInWithGoogle(idToken, phone.trim());
            })
          }
        />
      ) : null}

      <Divider label="Already have an account?" />
      <Button pill label="Sign in to your account" variant="outline" leadingIcon="login" size="lg" disabled={busy} onPress={() => router.back()} />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  rules: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: space.md,
    rowGap: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.control,
    backgroundColor: palette.brandTint,
  },
  rule: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});

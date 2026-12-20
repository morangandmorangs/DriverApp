import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthShell } from '@/components/auth-shell';
import { formatWait, RESEND_AFTER_MS } from '@/components/phone-otp-flow';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { Icon } from '@/components/ui/icon';
import { TextField } from '@/components/ui/text-field';
import { appConfig } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import { googleConfigured, useGoogleSignIn } from '@/data/google-auth';
import { register, signInWithGoogle } from '@/data/session';
import { useNow } from '@/hooks/use-now';
import { otpErrorMessage, phoneOtpAvailable, sendOtp, type OtpChallenge } from '@/lib/phone-auth';
import { emailError, nameError, phoneDigits, phoneError } from '@/lib/validation';

const PHONE = /^[6-9]\d{9}$/;
const EMAIL = /^\S+@\S+\.\S+$/;

const passwordRules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One number', test: (p: string) => /\d/.test(p) },
  { label: 'One letter', test: (p: string) => /[A-Za-z]/.test(p) },
];

/** Firebase rejects with an `auth/...` code; those get the OTP wording, anything else its own message. */
const signupErrorMessage = (e: unknown) =>
  typeof e === 'object' && e !== null && 'code' in e && String((e as { code: unknown }).code).startsWith('auth/')
    ? otpErrorMessage(e)
    : e instanceof Error && e.message
      ? e.message
      : 'Something went wrong. Try again.';

/**
 * Step 1 of 2. Step 2 (documents) is shown on the account screen once the session exists.
 *
 * "Create driver account" first texts a code to the phone number, and the account is created only once that
 * code is entered, so its number is verified. Without phone OTP (mock data, or a web build without Firebase)
 * it creates the account straight away.
 */
export default function SignupScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [code, setCode] = useState('');
  const [sentAt, setSentAt] = useState(0);
  const [resent, setResent] = useState(false);
  const now = useNow(1000);
  const google = useGoogleSignIn();

  const needsCode = phoneOtpAvailable && !appConfig.useMockData;
  const resendIn = Math.max(0, Math.ceil((sentAt + RESEND_AFTER_MS - now) / 1000));
  const phoneOk = PHONE.test(phone.trim());
  const passwordOk = passwordRules.every((r) => r.test(password));
  const emailReady = name.trim() !== '' && nameError(name) === null && phoneOk && EMAIL.test(email.trim()) && passwordOk;
  const details = () => ({ name: name.trim(), email: email.trim(), password, phoneNumber: phone.trim() });

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      // On success the root layout swaps screens once the session exists; only a code send lands here.
      setBusy(false);
    } catch (e) {
      setError(signupErrorMessage(e));
      setBusy(false);
    }
  }

  const sendCode = () =>
    run(async () => {
      const resending = challenge !== null;
      setResent(false);
      setChallenge(await sendOtp(phone.trim()));
      setCode('');
      setSentAt(Date.now());
      setResent(resending);
    });

  const create = () => (needsCode ? sendCode() : run(() => register(details())));

  const verifyAndCreate = () =>
    run(async () => {
      if (!challenge) return;
      await register({ ...details(), phoneIdToken: await challenge.confirm(code) });
    });

  return (
    <AuthShell title="Create your driver account" subtitle="Join LocalMart and start earning with deliveries.">
      {challenge ? (
        <View style={styles.form}>
          <AppText variant="cardTitle" accessibilityRole="header">
            SMS verification
          </AppText>
          <AppText variant="body" color="textMuted">
            {resent ? `We sent a new OTP to +91 ${phone}. Use the latest one.` : `Enter the 6-digit OTP sent to +91 ${phone}.`}
          </AppText>
          <TextField
            pill
            label="One-time password (OTP)"
            icon="lock"
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            autoComplete="sms-otp"
            maxLength={6}
            placeholder="6-digit OTP"
          />

          {error ? (
            <AppText variant="caption" color="danger" accessibilityRole="alert">
              {error}
            </AppText>
          ) : null}

          <Button
            pill
            label="Verify and create account"
            icon="arrow-right"
            size="lg"
            loading={busy}
            disabled={code.length !== 6}
            onPress={() => void verifyAndCreate()}
          />
          <Button
            label={resendIn > 0 ? `Resend OTP in ${formatWait(resendIn)}` : 'Resend OTP'}
            variant="ghost"
            disabled={busy || resendIn > 0}
            onPress={() => void sendCode()}
          />
          <Button
            label="Change my details"
            variant="secondary"
            disabled={busy}
            onPress={() => {
              setChallenge(null);
              setError(null);
              setResent(false);
            }}
          />
        </View>
      ) : (
        <>
          <View style={styles.form}>
            <TextField pill label="Full name" icon="user" value={name} onChangeText={setName} error={nameError(name)} maxLength={80} autoCapitalize="words" autoComplete="name" placeholder="Enter your full name" />
            <TextField pill label="Email" icon="mail" value={email} onChangeText={setEmail} error={emailError(email)} keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
            <TextField pill label="Phone number" icon="phone" value={phone} onChangeText={(t) => setPhone(phoneDigits(t))} error={phoneError(phone)} keyboardType="phone-pad" maxLength={10} autoComplete="tel" prefix="+91" placeholder="10 digit mobile number" />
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
              onPress={() => void create()}
            />
            {needsCode ? (
              <AppText variant="caption" color="textMuted">
                We will send a one-time password (OTP) to your phone to confirm the number. Message and data rates may apply.
              </AppText>
            ) : null}
          </View>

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
        </>
      )}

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

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { space } from '@/constants/tokens';
import { useNow } from '@/hooks/use-now';
import { otpErrorMessage, phoneOtpAvailable, sendOtp, type OtpChallenge } from '@/lib/phone-auth';

/** How long after a code is sent before another can be asked for (Firebase also limits how often it texts). */
export const RESEND_AFTER_MS = 30_000;

/** 27 → "0:27". */
export const formatWait = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * Text-message code sign-in for a number the caller already collected. Sends the code, asks for it, then
 * hands the Firebase ID token to `onToken`, which talks to the backend. Hidden when OTP is not set up.
 */
export function PhoneOtpFlow({
  phone,
  label,
  disabled = false,
  onToken,
}: {
  /** 10-digit number, already validated by the caller. Null keeps the button off. */
  phone: string | null;
  label: string;
  disabled?: boolean;
  onToken: (idToken: string) => Promise<void>;
}) {
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentAt, setSentAt] = useState(0);
  const [resent, setResent] = useState(false);
  const now = useNow(1000);
  const resendIn = Math.max(0, Math.ceil((sentAt + RESEND_AFTER_MS - now) / 1000));

  if (!phoneOtpAvailable) return null;

  async function send() {
    if (!phone) return;
    const resending = challenge !== null;
    setBusy(true);
    setError(null);
    setResent(false);
    try {
      setChallenge(await sendOtp(phone));
      setCode('');
      setSentAt(Date.now());
      setResent(resending);
    } catch (e) {
      setError(otpErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (!challenge) return;
    setBusy(true);
    setError(null);
    try {
      await onToken(await challenge.confirm(code));
      // The root layout swaps screens once the session changes, so there is nothing to reset on success.
    } catch (e) {
      const firebase = typeof e === 'object' && e !== null && 'code' in e && String((e as { code: unknown }).code).startsWith('auth/');
      setError(firebase ? otpErrorMessage(e) : e instanceof Error ? e.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      {challenge ? (
        <>
          <AppText variant="cardTitle" accessibilityRole="header">
            SMS verification
          </AppText>
          <AppText variant="caption" color="textMuted">
            {resent ? `We sent a new OTP to ${phone}. Use the latest one.` : `Enter the 6-digit OTP sent to ${phone}.`}
          </AppText>
          <TextField
            label="One-time password (OTP)"
            value={code}
            onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            autoComplete="sms-otp"
            maxLength={6}
          />
          <Button label="Verify and continue" loading={busy} disabled={disabled || code.trim().length !== 6} onPress={() => void verify()} />
          <Button
            label={resendIn > 0 ? `Resend OTP in ${formatWait(resendIn)}` : 'Resend OTP'}
            variant="ghost"
            disabled={busy || resendIn > 0}
            onPress={() => void send()}
          />
          <Button label="Use a different number" variant="secondary" disabled={busy} onPress={() => { setChallenge(null); setError(null); setResent(false); }} />
        </>
      ) : (
        <Button label={label} variant="secondary" loading={busy} disabled={disabled || phone === null} onPress={() => void send()} />
      )}
      {error ? (
        <AppText variant="caption" color="danger" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
});

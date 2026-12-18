import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { FormError, FormSuccess, Screen, AppText, Button, Card, TextField } from '@/components/ui';
import { authApi, AppError } from '@/services/api';
import { paths } from '@/navigation/paths';
import { spacing } from '@/theme';

export default function ForgotPassword() {
  const router = useRouter();
  const [mode, setMode] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentMsg, setSentMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const validReset = token.trim().length > 4 && password.length >= 8 && password === confirmPassword;

  const send = async () => {
    setBusy(true);
    setError(null);
    setSentMsg(null);
    try {
      await authApi.forgotPassword(email);
      setSentMsg('If an account exists for that email, a password reset link & token has been sent.');
    } catch (e) {
      setError(e instanceof AppError ? e.message : 'Could not send the reset email.');
    } finally {
      setBusy(false);
    }
  };

  const submitReset = async () => {
    setBusy(true);
    setError(null);
    setSentMsg(null);
    try {
      await authApi.resetPassword({ token: token.trim(), password, confirmPassword });
      setSentMsg('Your password has been reset. You can now sign in.');
    } catch (e) {
      setError(e instanceof AppError ? e.message : 'Could not reset your password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen constrain>
      <View style={{ gap: 4 }}>
        <AppText variant="eyebrow">Account recovery</AppText>
        <AppText variant="title" accessibilityRole="header">Reset password</AppText>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button title="Send reset email" variant={mode === 'request' ? 'primary' : 'secondary'} size="md" style={{ flex: 1 }} onPress={() => { setMode('request'); setError(null); }} />
        <Button title="Have a token?" variant={mode === 'reset' ? 'primary' : 'secondary'} size="md" style={{ flex: 1 }} onPress={() => { setMode('reset'); setError(null); }} />
      </View>

      {mode === 'request' ? (
        <Card style={{ gap: spacing.md }}>
          <AppText muted>Enter the email on your membership and we will send you a reset link.</AppText>
          <TextField label="Email" placeholder="member@example.com" autoCapitalize="none" keyboardType="email-address" autoComplete="email" value={email} onChangeText={setEmail} />
          <FormError message={error} />
          <FormSuccess message={sentMsg} />
          <Button title="Send reset link" onPress={send} loading={busy} disabled={!validEmail} />
        </Card>
      ) : (
        <Card style={{ gap: spacing.md }}>
          <AppText muted>Paste the reset token from your email and choose a new password (8+ characters).</AppText>
          <TextField label="Reset token" autoCapitalize="none" value={token} onChangeText={setToken} />
          <TextField label="New password" secureTextEntry value={password} onChangeText={setPassword} />
          <TextField label="Confirm password" secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword}
            error={password && confirmPassword && password !== confirmPassword ? 'Passwords do not match' : undefined} />
          <FormError message={error} />
          <FormSuccess message={sentMsg} />
          <Button title="Reset password" onPress={submitReset} loading={busy} disabled={!validReset} />
          {sentMsg ? <Button title="Go to sign in" variant="success" onPress={() => router.replace(paths.login)} /> : null}
        </Card>
      )}
    </Screen>
  );
}

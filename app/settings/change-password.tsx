import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { FormError, Screen, AppText, Button, Card, TextField } from '@/components/ui';
import { authApi, AppError } from '@/services/api';
import { paths } from '@/navigation/paths';
import { useAuth } from '@/stores/authStore';
import { queryClient } from '@/services/queryClient';
import { spacing } from '@/theme';

export default function ChangePassword() {
  const router = useRouter();
  const mustChange = useAuth((s) => s.mustChangePassword);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const problem = next.length > 0 && next.length < 8 ? 'Use at least 8 characters' : next && confirm && next !== confirm ? 'Passwords do not match' : null;
  const ready = !!current && next.length >= 8 && next === confirm;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await authApi.changePassword({ currentPassword: current, newPassword: next, confirmPassword: confirm });
      queryClient.clear();
      useAuth.setState({ status: 'signedOut', mustChangePassword: false });
      router.replace(paths.login);
    } catch (e) {
      setError(e instanceof AppError ? e.message : 'Could not change your password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      {mustChange ? (
        <Card tone="warning">
          <AppText variant="caption">You are using a temporary password. Choose a new password to continue.</AppText>
        </Card>
      ) : null}
      <Card style={{ gap: spacing.md }}>
        <TextField
          label="Current password"
          secureTextEntry={!show}
          value={current}
          onChangeText={setCurrent}
          autoComplete="current-password"
          rightIcon={show ? 'eye-off-outline' : 'eye-outline'}
          onRightIconPress={() => setShow((v) => !v)}
        />
        <TextField
          label="New password"
          secureTextEntry={!show}
          value={next}
          onChangeText={setNext}
          autoComplete="new-password"
          error={problem && next.length < 8 ? problem : undefined}
        />
        <TextField
          label="Confirm new password"
          secureTextEntry={!show}
          value={confirm}
          onChangeText={setConfirm}
          autoComplete="new-password"
          error={problem && next.length >= 8 ? problem : undefined}
        />
        <AppText variant="caption" muted>For your security you will be signed out and asked to sign in again with your new password.</AppText>
        <FormError message={error} />
        <Button title="Change password" onPress={submit} loading={busy} disabled={!ready} />
      </Card>
    </Screen>
  );
}

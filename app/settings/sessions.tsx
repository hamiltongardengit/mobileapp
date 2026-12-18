import React, { useState } from 'react';
import { View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Screen, AppText, Badge, Card, Button, ErrorState, FormError, FormSuccess, Skeleton, TextField } from '@/components/ui';
import { useMe } from '@/hooks/queries';
import { authApi, AppError } from '@/services/api';
import { qk } from '@/services/api/queryKeys';
import { spacing } from '@/theme';

export default function AccountSecurity() {
  const qc = useQueryClient();
  const q = useMe();
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const requestVerify = async () => {
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      await authApi.requestEmailVerification();
      setMsg('Verification email / code sent. Enter the OTP below if provided.');
    } catch (e) {
      setErr(e instanceof AppError ? e.message : 'Could not send verification email.');
    } finally {
      setBusy(false);
    }
  };

  const confirmVerify = async () => {
    if (!otp.trim()) return;
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      await authApi.confirmEmailVerification({ email: q.data?.user?.email, otp: otp.trim() });
      setOtp('');
      setMsg('Email verified successfully.');
      void qc.invalidateQueries({ queryKey: qk.me() });
      void qc.invalidateQueries({ queryKey: qk.profile() });
    } catch (e) {
      setErr(e instanceof AppError ? e.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const user = q.data?.user;

  return (
    <Screen onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      {q.isLoading ? (
        <Skeleton height={120} />
      ) : q.isError || !user ? (
        <ErrorState message="Could not load account security details." onRetry={() => void q.refetch()} />
      ) : (
        <>
          <Card style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <AppText variant="heading">Current session</AppText>
              <Badge label="Authenticated" tone="success" />
            </View>
            <AppText variant="caption" muted>Signed in as {user.email}</AppText>
            {user.lastLoginAt ? (
              <AppText variant="caption" muted>Last login: {new Date(String(user.lastLoginAt)).toLocaleString()}</AppText>
            ) : null}
          </Card>

          <Card style={{ gap: spacing.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <AppText variant="heading">Email verification</AppText>
              <Badge label={user.isEmailVerified ? 'Verified' : 'Unverified'} tone={user.isEmailVerified ? 'success' : 'warning'} />
            </View>
            {!user.isEmailVerified ? (
              <>
                <AppText variant="caption" muted>Verify your email address to keep account recovery and booking alerts active.</AppText>
                <Button title="Send verification code" variant="secondary" size="md" onPress={requestVerify} loading={busy} />
                <TextField label="Verification OTP" keyboardType="number-pad" value={otp} onChangeText={setOtp} placeholder="Enter verification code" />
                <Button title="Verify email" onPress={confirmVerify} loading={busy} disabled={!otp.trim()} />
              </>
            ) : (
              <AppText variant="caption" muted>Your email address is verified.</AppText>
            )}
            <FormError message={err} />
            <FormSuccess message={msg} />
          </Card>
        </>
      )}
    </Screen>
  );
}

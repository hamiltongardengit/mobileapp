import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { FormError, FormSuccess, Screen, AppText, Button, PrimaryButton, TextField } from '@/components/ui';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/stores/authStore';
import { authApi, AppError } from '@/services/api';
import { useTheme, spacing } from '@/theme';
import { paths } from '@/navigation/paths';
import { t } from '@/i18n';

const schema = z.object({
  email: z.string().trim().min(3, 'Enter your email').email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});
type Form = z.infer<typeof schema>;

export default function Login() {
  const router = useRouter();
  const c = useTheme();
  const signIn = useAuth((s) => s.signIn);
  const verifyOtp = useAuth((s) => s.verifyOtp);

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [otpUserId, setOtpUserId] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);

  const { control, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async (v) => {
    setError(null);
    setInfoMsg(null);
    try {
      const result = await signIn(v.email, v.password, rememberMe);
      if (result.kind === 'otp') {
        setOtpUserId(result.userId);
        setInfoMsg('Enter the verification code sent to your registered email.');
        return;
      }
      router.replace(paths.root);
    } catch (e) {
      setError(e instanceof AppError ? e.message : 'Sign in failed. Please try again.');
    }
  });

  const handleVerifyOtp = async () => {
    if (!otpUserId || !otpCode.trim()) return;
    setOtpBusy(true);
    setError(null);
    try {
      await verifyOtp(otpUserId, otpCode.trim(), rememberMe);
      router.replace(paths.root);
    } catch (e) {
      setError(e instanceof AppError ? e.message : 'Verification failed. Check the code and try again.');
    } finally {
      setOtpBusy(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpUserId) return;
    setError(null);
    setInfoMsg(null);
    try {
      await authApi.resendOtp({ userId: otpUserId, email: getValues('email') });
      setInfoMsg('A fresh verification code has been sent to your email.');
    } catch (e) {
      setError(e instanceof AppError ? e.message : 'Could not resend code.');
    }
  };

  return (
    <Screen constrain>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.xs }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: c.surfaceAlt, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="arrow-back" size={20} color={c.text} />
        </Pressable>
        <BrandLogo variant="badge" size={44} />
        <View style={{ width: 44 }} />
      </View>

      <View style={{ gap: spacing.xs, marginTop: spacing.sm }}>
        <AppText variant="display" accessibilityRole="header">{otpUserId ? 'Verify Code' : 'Welcome Back'}</AppText>
        <AppText muted>
          {otpUserId ? 'Complete verification to open your member account.' : 'Sign in to continue your travel experience.'}
        </AppText>
      </View>

      {otpUserId ? (
        <View style={{ gap: spacing.md }}>
          <FormSuccess message={infoMsg} />
          <TextField
            label="Verification code"
            keyboardType="number-pad"
            maxLength={8}
            placeholder="Enter verification code"
            value={otpCode}
            onChangeText={setOtpCode}
          />
          <FormError message={error} />
          <PrimaryButton title="Verify & Sign In" onPress={handleVerifyOtp} loading={otpBusy} disabled={!otpCode.trim()} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Button title="Resend code" variant="ghost" size="md" onPress={handleResendOtp} />
            <Button title="Back" variant="ghost" size="md" onPress={() => { setOtpUserId(null); setOtpCode(''); setError(null); }} />
          </View>
        </View>
      ) : (
        <View style={{ gap: spacing.md }}>
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <TextField
                label={t('login.email')}
                placeholder="member@example.com"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="username"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <TextField
                label={t('login.password')}
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                autoComplete="current-password"
                textContentType="password"
                rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                rightIconLabel={showPassword ? 'Hide password' : 'Show password'}
                onRightIconPress={() => setShowPassword((v) => !v)}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.password?.message}
                onSubmitEditing={() => void submit()}
              />
            )}
          />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: rememberMe }}
              onPress={() => setRememberMe((v) => !v)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: 40 }}
            >
              <Ionicons name={rememberMe ? 'checkbox' : 'square-outline'} size={20} color={rememberMe ? c.primary : c.textMuted} />
              <AppText variant="caption" color={c.text}>Keep me signed in</AppText>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(paths.forgotPassword)}
              style={{ minHeight: 40, justifyContent: 'center' }}
            >
              <AppText variant="caption" color={c.primary}>{t('login.forgot')}</AppText>
            </Pressable>
          </View>

          <FormError message={error} />
          <PrimaryButton title={t('login.submit')} icon="arrow-forward-outline" onPress={() => void submit()} loading={isSubmitting} />
        </View>
      )}

      <View style={{ alignItems: 'center', gap: spacing.xs, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: c.divider }}>
        <AppText variant="caption" muted>New to Hamilton Garden?</AppText>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.md }}>
          <Button title="Explore Destinations" variant="ghost" size="md" onPress={() => router.push(paths.guest)} />
          <Button title="Membership Enquiry" variant="ghost" size="md" onPress={() => router.push(paths.enquiry)} />
        </View>
      </View>
    </Screen>
  );
}

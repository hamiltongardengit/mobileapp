import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import {
  AppSwitch,
  AppText,
  Button,
  Card,
  ConfirmationDialog,
  Divider,
  Screen,
  SecondaryButton,
  SettingsRow,
} from '@/components/ui';
import { useAuth } from '@/stores/authStore';
import { AppearanceMode, usePreferences } from '@/stores/preferencesStore';
import { authenticate, biometricsAvailable } from '@/features/auth/biometrics';
import { registerForPush, unregisterPush, PushResult } from '@/features/push/registerPush';
import { paths } from '@/navigation/paths';
import { useTheme, spacing } from '@/theme';

const PUSH_MSG: Record<PushResult, string> = {
  registered: 'Device notification permissions are enabled.',
  denied: 'Notifications are blocked in your device settings.',
  unsupported: 'Push notifications require a physical mobile device.',
  unconfigured: 'Notifications are not configured for this build yet.',
};

export default function Settings() {
  const router = useRouter();
  const c = useTheme();
  const { biometricEnabled, setBiometric, signOut, status } = useAuth();
  const { appearance, setAppearance, notifications, setNotificationPref } = usePreferences();

  const [pushMsg, setPushMsg] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const toggleBiometric = async (on: boolean) => {
    if (on) {
      if (!(await biometricsAvailable())) {
        Alert.alert('Not available', 'Set up Face ID, fingerprint or a screen lock on this device first.');
        return;
      }
      if (!(await authenticate('Confirm to enable app lock'))) return;
    }
    await setBiometric(on);
  };

  const enablePush = async () => {
    try {
      setPushMsg(PUSH_MSG[await registerForPush(true)]);
    } catch {
      setPushMsg('Could not check notification permissions.');
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await unregisterPush();
      await signOut();
    } finally {
      setSigningOut(false);
      setConfirmOpen(false);
    }
  };

  const appVersion = Constants.expoConfig?.version ?? '0.1.0';

  const modes: { key: AppearanceMode; label: string }[] = [
    { key: 'system', label: 'System' },
    { key: 'light', label: 'Light' },
    { key: 'dark', label: 'Dark' },
  ];

  return (
    <Screen constrain>
      <AppText variant="eyebrow" muted>Appearance</AppText>
      <Card style={{ gap: spacing.sm }}>
        <AppText variant="bodyStrong">Theme</AppText>
        <AppText variant="caption" muted>Follows your device appearance automatically unless you choose Light or Dark.</AppText>
        <View style={{ flexDirection: 'row', gap: spacing.xs, alignItems: 'stretch' }}>
          {modes.map((m) => (
            <Button
              key={m.key}
              title={m.label}
              size="md"
              variant={appearance === m.key ? 'primary' : 'secondary'}
              style={{ flex: 1, paddingHorizontal: spacing.sm }}
              onPress={() => void setAppearance(m.key)}
            />
          ))}
        </View>
      </Card>

      <AppText variant="eyebrow" muted>Language</AppText>
      <Card style={{ gap: spacing.xs }}>
        <SettingsRow icon="language-outline" title="Language" subtitle="English (default)" />
        <AppText variant="caption" muted>Additional languages require verified hospitality translations before activation.</AppText>
      </Card>

      <AppText variant="eyebrow" muted>Notification Preferences</AppText>
      <Card style={{ paddingVertical: spacing.xs, gap: spacing.xs }}>
        <SettingsRow
          icon="briefcase-outline"
          title="Booking updates"
          subtitle="Workflow & MRD status changes"
          right={<AppSwitch label="Booking updates" value={notifications.bookingUpdates} onValueChange={(v) => void setNotificationPref('bookingUpdates', v)} />}
        />
        <Divider />
        <SettingsRow
          icon="chatbubbles-outline"
          title="Concierge messages"
          subtitle="Replies from our Member Relations Desk"
          right={<AppSwitch label="Concierge messages" value={notifications.conciergeMessages} onValueChange={(v) => void setNotificationPref('conciergeMessages', v)} />}
        />
        <Divider />
        <SettingsRow
          icon="calendar-outline"
          title="Travel reminders"
          subtitle="Pre-trip checklists & updates"
          right={<AppSwitch label="Travel reminders" value={notifications.travelReminders} onValueChange={(v) => void setNotificationPref('travelReminders', v)} />}
        />
        <Divider />
        <View style={{ paddingVertical: spacing.xs, gap: spacing.xs }}>
          <SecondaryButton title="Check device notification permission" size="md" icon="notifications-outline" onPress={() => void enablePush()} />
          {pushMsg ? <AppText variant="caption" muted>{pushMsg}</AppText> : null}
        </View>
      </Card>

      {status === 'signedIn' ? (
        <>
          <AppText variant="eyebrow" muted>Security & Privacy</AppText>
          <Card style={{ paddingVertical: spacing.xs }}>
            <SettingsRow
              icon="finger-print-outline"
              title="Biometric app lock"
              subtitle="Face ID, fingerprint or passcode"
              right={<AppSwitch label="Biometric app lock" value={biometricEnabled} onValueChange={(v) => void toggleBiometric(v)} />}
            />
            <Divider />
            <SettingsRow icon="shield-checkmark-outline" title="Account security & verification" onPress={() => router.push(paths.sessions)} />
            <Divider />
            <SettingsRow icon="key-outline" title="Change password" onPress={() => router.push(paths.changePassword)} />
          </Card>
        </>
      ) : null}

      <AppText variant="eyebrow" muted>Help & About</AppText>
      <Card style={{ paddingVertical: spacing.xs }}>
        <SettingsRow icon="sparkles-outline" title="Help & AI Concierge" onPress={() => router.push(paths.conciergeAi)} />
        <Divider />
        <SettingsRow icon="mail-outline" title="Contact Hamilton Garden" onPress={() => router.push(paths.enquiry)} />
        <Divider />
        <SettingsRow icon="information-circle-outline" title="App version" subtitle={`v${appVersion}`} />
      </Card>

      {status === 'signedIn' ? (
        <Button title="Sign Out" variant="danger" icon="log-out-outline" onPress={() => setConfirmOpen(true)} />
      ) : null}

      <ConfirmationDialog
        visible={confirmOpen}
        title="Sign out"
        message="Sign out of your Hamilton Garden account on this device?"
        confirmLabel="Sign Out"
        destructive
        loading={signingOut}
        onConfirm={() => void handleSignOut()}
        onCancel={() => setConfirmOpen(false)}
      />
    </Screen>
  );
}

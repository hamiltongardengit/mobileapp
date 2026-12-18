import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  AppText,
  Button,
  Card,
  ConfirmationDialog,
  Divider,
  ErrorState,
  SettingsRow,
  SkeletonLoader,
} from '@/components/ui';
import { ProfileHeader } from '@/components/ProfileHeader';
import { useProfile } from '@/hooks/queries';
import { useAuth } from '@/stores/authStore';
import { useDiscovery } from '@/stores/wishlistStore';
import { unregisterPush } from '@/features/push/registerPush';
import { paths } from '@/navigation/paths';
import { spacing } from '@/theme';

export default function Profile() {
  const router = useRouter();
  const q = useProfile();
  const signOut = useAuth((s) => s.signOut);
  const wishlistCount = useDiscovery((s) => s.wishlist.length);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const u = q.data;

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

  return (
    <Screen constrain onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <View style={{ gap: 2 }}>
        <AppText variant="eyebrow">Account Hub</AppText>
        <AppText variant="title" accessibilityRole="header">Account</AppText>
      </View>

      {q.isLoading ? (
        <SkeletonLoader height={124} />
      ) : q.isError || !u ? (
        <ErrorState message="Could not load your profile." onRetry={() => void q.refetch()} />
      ) : (
        <ProfileHeader user={u} onEditPress={() => router.push(paths.editProfile)} />
      )}

      <AppText variant="eyebrow" muted>My Account</AppText>
      <Card style={{ paddingVertical: spacing.xs }}>
        <SettingsRow icon="person-outline" title="Edit personal details" subtitle="Name, phone, city & address" onPress={() => router.push(paths.editProfile)} />
      </Card>

      <AppText variant="eyebrow" muted>My Membership</AppText>
      <Card style={{ paddingVertical: spacing.xs }}>
        <SettingsRow icon="time-outline" title="Usage history & ledger" subtitle="Annual nights used and balances" onPress={() => router.push(paths.usage)} />
        <Divider />
        <SettingsRow icon="ribbon-outline" title="Membership benefits & enquiry" subtitle="Learn about plans or upgrades" onPress={() => router.push(paths.enquiry)} />
      </Card>

      <AppText variant="eyebrow" muted>My Travel</AppText>
      <Card style={{ paddingVertical: spacing.xs }}>
        <SettingsRow icon="briefcase-outline" title="My Trips" subtitle="Upcoming, pending & past stays" onPress={() => router.push(paths.tabs.bookings)} />
        <Divider />
        <SettingsRow icon="heart-outline" title="Saved wishlist" subtitle={`${wishlistCount} saved on this device`} onPress={() => router.push(paths.tabs.explore)} />
        <Divider />
        <SettingsRow icon="bed-outline" title="Request a new stay" subtitle="Start the guided trip planner" onPress={() => router.push(paths.bookingNew())} />
      </Card>

      <AppText variant="eyebrow" muted>Financial</AppText>
      <Card style={{ paddingVertical: spacing.xs }}>
        <SettingsRow icon="receipt-outline" title="Invoices, payments & receipts" subtitle="View billing history and PDFs" onPress={() => router.push(paths.billing)} />
      </Card>

      <AppText variant="eyebrow" muted>Documents</AppText>
      <Card style={{ paddingVertical: spacing.xs }}>
        <SettingsRow icon="folder-open-outline" title="KYC, agreements & documents" subtitle="Upload IDs and open signed agreements" onPress={() => router.push(paths.documents)} />
      </Card>

      <AppText variant="eyebrow" muted>Assistance</AppText>
      <Card style={{ paddingVertical: spacing.xs }}>
        <SettingsRow icon="chatbubbles-outline" title="Concierge desk" subtitle="Human MRD support threads" onPress={() => router.push(paths.tabs.alerts)} />
        <Divider />
        <SettingsRow icon="sparkles-outline" title="AI Concierge & Help" subtitle="Instant answers & guidance" onPress={() => router.push(paths.conciergeAi)} />
      </Card>

      <AppText variant="eyebrow" muted>Settings & Security</AppText>
      <Card style={{ paddingVertical: spacing.xs }}>
        <SettingsRow icon="settings-outline" title="App Settings" subtitle="Appearance, notifications & language" onPress={() => router.push(paths.settings)} />
        <Divider />
        <SettingsRow icon="shield-checkmark-outline" title="Security & verification" subtitle="Email verification & session details" onPress={() => router.push(paths.sessions)} />
        <Divider />
        <SettingsRow icon="key-outline" title="Change password" onPress={() => router.push(paths.changePassword)} />
      </Card>

      <Button title="Sign Out" variant="danger" icon="log-out-outline" onPress={() => setConfirmOpen(true)} />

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

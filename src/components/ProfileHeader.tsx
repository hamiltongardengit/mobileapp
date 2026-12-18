import React from 'react';
import { View } from 'react-native';
import { AppText, Badge, Button, Card } from './ui';
import type { User } from '@/schemas/api';
import { useTheme, spacing } from '@/theme';

function kycTone(status?: string): 'success' | 'warning' | 'danger' | 'neutral' {
  const s = (status || '').toUpperCase();
  if (s === 'VERIFIED') return 'success';
  if (s === 'PENDING') return 'warning';
  if (s === 'REJECTED') return 'danger';
  return 'neutral';
}

export function ProfileHeader({
  user,
  onEditPress,
}: {
  user: User;
  onEditPress?: () => void;
}) {
  const c = useTheme();
  const fullName = [user.firstname, user.lastname].filter(Boolean).join(' ') || 'Member';
  const initials = [user.firstname, user.lastname].filter(Boolean).map((n) => n![0]!.toUpperCase()).join('') || '•';

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <View
          accessibilityElementsHidden
          style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}
        >
          <AppText variant="heading" color={c.onPrimary}>{initials}</AppText>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="heading" color={c.text}>{fullName}</AppText>
          {user.email ? <AppText variant="caption" muted>{user.email}</AppText> : null}
          {user.contactNumber ? <AppText variant="caption" muted>{user.contactNumber}</AppText> : null}
          {user.membershipNumber ? (
            <AppText variant="caption" color={c.primary}>Member no. {String(user.membershipNumber)}</AppText>
          ) : null}
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        <Badge label={`KYC: ${user.kycStatus || 'NOT_SUBMITTED'}`} tone={kycTone(user.kycStatus)} />
        <Badge label={user.isEmailVerified ? 'Email verified' : 'Email unverified'} tone={user.isEmailVerified ? 'success' : 'warning'} />
        {user.membershipTier ? <Badge label={user.membershipTier} tone="info" /> : null}
        {user.status ? <Badge label={user.status} tone={user.status === 'Active' ? 'success' : 'danger'} /> : null}
      </View>

      {onEditPress ? (
        <Button title="Edit profile details" variant="secondary" size="md" icon="create-outline" onPress={onEditPress} />
      ) : null}
    </Card>
  );
}

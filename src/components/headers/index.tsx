import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, IconButton } from '../ui';
import { BrandLogo } from '../BrandLogo';
import { useTheme, spacing, radius, dimensions } from '@/theme';

export function AppHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  const c = useTheme();
  return (
    <View style={{ minHeight: dimensions.headerHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 }}>
        {onBack ? (
          <IconButton icon="arrow-back" label="Go back" onPress={onBack} />
        ) : (
          <BrandLogo variant="badge" size={40} />
        )}
        <View style={{ flex: 1 }}>
          {subtitle ? <AppText variant="eyebrow">{subtitle}</AppText> : null}
          <AppText variant="title" color={c.text} numberOfLines={1} accessibilityRole="header">{title}</AppText>
        </View>
      </View>
      {right}
    </View>
  );
}

export function MemberHeader({
  greeting,
  memberName,
  initials,
  unreadCount = 0,
  onNotificationsPress,
  onProfilePress,
}: {
  greeting: string;
  memberName: string;
  initials: string;
  unreadCount?: number;
  onNotificationsPress: () => void;
  onProfilePress: () => void;
}) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
      <Pressable onPress={onProfilePress} accessibilityRole="button" accessibilityLabel="Open profile" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 }}>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.surfaceSoft, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
          <AppText variant="label" color={c.primary}>{initials}</AppText>
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="caption" muted>{greeting}</AppText>
          <AppText variant="heading" color={c.text} numberOfLines={1}>{memberName}</AppText>
        </View>
      </Pressable>
      <IconButton icon="notifications-outline" label="Notifications" badge={unreadCount} onPress={onNotificationsPress} />
    </View>
  );
}

export function PublicHeader({
  subtitle = 'Discover Curated Stays',
  onHelpPress,
  onLoginPress,
  onMenuPress,
}: {
  subtitle?: string;
  onHelpPress?: () => void;
  onLoginPress: () => void;
  onMenuPress?: () => void;
}) {
  const c = useTheme();
  return (
    <View style={{ minHeight: dimensions.headerHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <BrandLogo variant="lockup" size={36} showTagline />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexShrink: 0 }}>
        {onHelpPress && !onMenuPress ? <IconButton icon="help-circle-outline" label={subtitle} onPress={onHelpPress} /> : null}
        <Pressable
          accessibilityRole="button"
          onPress={onLoginPress}
          style={({ pressed }) => ({
            paddingHorizontal: 12,
            minHeight: 40,
            justifyContent: 'center',
            borderRadius: radius.md,
            backgroundColor: pressed ? c.ctaPressed : c.primary,
          })}
        >
          <AppText variant="label" color={c.onPrimary} style={{ fontSize: 13 }}>Member Login</AppText>
        </Pressable>
        {onMenuPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open menu"
            onPress={onMenuPress}
            style={{ width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}
          >
            <Ionicons name="menu-outline" size={21} color={c.text} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

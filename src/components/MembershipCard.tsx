import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Badge, ProgressBar } from './ui/index';
import { BrandLogo } from './BrandLogo';
import type { Policy } from '@/schemas/api';
import { useTheme, radius, spacing, elevation } from '@/theme';

const dash = (v: unknown) => (v === undefined || v === null || v === '' ? '—' : String(v));
const fmtDate = (v: unknown) => {
  if (!v) return '—';
  const d = new Date(String(v));
  return isNaN(d.getTime()) ? '—' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * Digital Membership Card (clean slate navy surface + subtle champagne border & blue bar).
 * Every figure comes strictly from HamiltonServer-v2; missing values render as `—`.
 */
export function MembershipCard({
  policy,
  memberName,
  onDetailsPress,
}: {
  policy: Policy;
  memberName?: string;
  onDetailsPress?: () => void;
}) {
  const c = useTheme();
  const allowed = policy.totalDaysAllowed;
  const used = policy.totalDaysUsed;
  const remaining = policy.remainingNights;
  const stats: [string, unknown][] = [['Allowed', allowed], ['Used', used], ['Available', remaining]];

  return (
    <View
      style={[
        {
          borderRadius: radius.xl,
          backgroundColor: c.hero,
          borderWidth: 1,
          borderColor: c.gold,
          padding: spacing.xl,
          gap: spacing.md,
        },
        elevation.raised,
      ]}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 }}>
          <BrandLogo variant="bare" size={34} />
          <View style={{ flex: 1 }}>
            <AppText variant="eyebrow" color={c.heroAccent}>Hamilton Garden Membership</AppText>
            <AppText variant="title" color={c.onHero} numberOfLines={1}>{dash(policy.packageName)}</AppText>
          </View>
        </View>
        {typeof policy.eligible === 'boolean' ? (
          <Badge label={policy.eligible ? 'Active' : 'Inactive'} tone={policy.eligible ? 'success' : 'danger'} />
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: spacing.md }}>
        <View accessible accessibilityLabel={`Member ${memberName ?? ''}, number ${dash(policy.membershipNumber)}`}>
          {memberName ? <AppText variant="label" color={c.onHero}>{memberName}</AppText> : null}
          <AppText variant="caption" color={c.onHeroMuted}>
            No. {dash(policy.membershipNumber)} · Valid until {fmtDate(policy.membershipExpiryDate)}
          </AppText>
        </View>
      </View>

      {typeof allowed === 'number' && typeof used === 'number' && allowed > 0 ? (
        <ProgressBar
          value={used}
          max={allowed}
          label={`${used} of ${allowed} nights used`}
          barColor={c.gold}
          trackColor="rgba(255,255,255,0.18)"
        />
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center' }} accessible accessibilityLabel={`Nights allowed ${dash(allowed)}, used ${dash(used)}, available ${dash(remaining)}`}>
        {stats.map(([label, v]) => (
          <View key={label} style={{ flex: 1 }}>
            <AppText variant="title" color={c.onHero}>{dash(v)}</AppText>
            <AppText variant="caption" color={c.onHeroMuted}>{label} nights</AppText>
          </View>
        ))}
      </View>

      {onDetailsPress ? (
        <Pressable
          accessibilityRole="button"
          onPress={onDetailsPress}
          style={{ alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.12)' }}
        >
          <AppText variant="caption" color={c.heroAccent}>View membership details →</AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

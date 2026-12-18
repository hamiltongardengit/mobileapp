import React from 'react';
import { View } from 'react-native';
import { Screen, AppText, Badge, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { useUsageHistory } from '@/hooks/queries';
import { useTheme, spacing } from '@/theme';

const fmt = (d: unknown) => {
  if (!d) return '—';
  const dt = new Date(String(d));
  return isNaN(dt.getTime()) ? '—' : dt.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

function usageTone(statusLabel?: string, isReversed?: boolean): 'success' | 'danger' | 'warning' | 'info' | 'neutral' {
  if (isReversed) return 'danger';
  const s = (statusLabel || '').toLowerCase();
  if (s.includes('credit')) return 'success';
  if (s.includes('debit')) return 'warning';
  if (s.includes('edited')) return 'info';
  if (s.includes('completed')) return 'success';
  return 'neutral';
}

export default function UsageLedger() {
  const c = useTheme();
  const q = useUsageHistory();
  const data = q.data;
  const usages = data?.usages ?? [];

  return (
    <Screen onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      {q.isLoading ? (
        <><Skeleton height={110} /><Skeleton height={110} /></>
      ) : q.isError || !data ? (
        <ErrorState message="Could not load stay usage ledger." onRetry={() => void q.refetch()} />
      ) : (
        <>
          <Card tone="info" style={{ gap: spacing.sm }}>
            <AppText variant="eyebrow">Entitlement Summary</AppText>
            <AppText variant="heading" color={c.primary}>{data.latestMembership || 'Holiday Membership'}</AppText>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
              <View>
                <AppText variant="title" color={c.primary}>{data.totalDaysAllowed ?? '—'}</AppText>
                <AppText variant="caption" muted>Allowed</AppText>
              </View>
              <View>
                <AppText variant="title" color={c.danger}>{data.totalDaysUsed ?? '—'}</AppText>
                <AppText variant="caption" muted>Used</AppText>
              </View>
              <View>
                <AppText variant="title" color={c.success}>{data.daysLeft ?? '—'}</AppText>
                <AppText variant="caption" muted>Remaining</AppText>
              </View>
            </View>
          </Card>

          {usages.length === 0 ? (
            <EmptyState icon="time-outline" title="No stays recorded yet" body="Completed stays and quota adjustments will appear here." />
          ) : (
            usages.map((u) => {
              const isCredit = (u.statusLabel || '').toLowerCase().includes('credit');
              const tone = usageTone(u.statusLabel, u.isReversed);
              return (
                <Card key={u._id} style={{ gap: spacing.xs }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodyStrong" color={c.primary}>{u.resortName || 'Vacation Stay'}</AppText>
                      {u.city ? <AppText variant="caption" muted>{u.city}</AppText> : null}
                    </View>
                    <Badge label={u.statusLabel || 'Completed'} tone={tone} />
                  </View>

                  {u.bookingReference ? (
                    <AppText variant="caption" color={c.link}>Ref: {u.bookingReference}</AppText>
                  ) : null}

                  {u.startDate || u.endDate ? (
                    <AppText variant="caption">{fmt(u.startDate)} → {fmt(u.endDate)}</AppText>
                  ) : null}

                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <AppText variant="label" color={isCredit || u.isReversed ? c.success : c.danger}>
                      {u.entryType === 'adjustment'
                        ? (u.allocationDelta ? `Allocation ${u.allocationDelta > 0 ? '+' : ''}${u.allocationDelta} nights` : `Adjustment ${u.adjustmentDelta ?? 0} nights`)
                        : `${u.isReversed ? 'Reversed' : `-${u.daysUsed ?? 0} nights`}`}
                    </AppText>
                    <AppText variant="caption" muted>
                      Balance: {u.newBalance ?? u.daysLeft ?? '—'} nights
                    </AppText>
                  </View>

                  {u.notes ? <AppText variant="caption" muted>{u.notes}</AppText> : null}
                </Card>
              );
            })
          )}
        </>
      )}
    </Screen>
  );
}

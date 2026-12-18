import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, AppText, EmptyState, ErrorState, PrimaryButton, SecondaryButton, SkeletonLoader } from '@/components/ui';
import { BookingCard } from '@/components/BookingCards';
import { useMyBookings } from '@/hooks/queries';
import { adaptBookingStatus } from '@/features/bookings/statusAdapter';
import { paths } from '@/navigation/paths';
import { useTheme, radius, spacing } from '@/theme';

type TripTab = 'upcoming' | 'pending' | 'completed' | 'cancelled';

export default function MyTrips() {
  const router = useRouter();
  const c = useTheme();
  const q = useMyBookings();
  const [tab, setTab] = useState<TripTab>('upcoming');

  const items = useMemo(() => q.data ?? [], [q.data]);

  const counts = useMemo(() => {
    let upcoming = 0;
    let pending = 0;
    let completed = 0;
    let cancelled = 0;
    for (const b of items) {
      const s = adaptBookingStatus(b).status;
      if (s === 'confirmed' || s === 'approved') upcoming++;
      else if (s === 'submitted' || s === 'inReview' || s === 'unknown') pending++;
      else if (s === 'completed') completed++;
      else if (s === 'cancelled' || s === 'rejected') cancelled++;
    }
    return { upcoming, pending, completed, cancelled };
  }, [items]);

  const filtered = useMemo(
    () =>
      items.filter((b) => {
        const s = adaptBookingStatus(b).status;
        if (tab === 'upcoming') return s === 'confirmed' || s === 'approved';
        if (tab === 'pending') return s === 'submitted' || s === 'inReview' || s === 'unknown';
        if (tab === 'completed') return s === 'completed';
        return s === 'cancelled' || s === 'rejected';
      }),
    [items, tab],
  );

  const tabs: { key: TripTab; label: string }[] = [
    { key: 'upcoming', label: `Upcoming (${counts.upcoming})` },
    { key: 'pending', label: `Pending (${counts.pending})` },
    { key: 'completed', label: `Completed (${counts.completed})` },
    { key: 'cancelled', label: `Cancelled (${counts.cancelled})` },
  ];

  return (
    <Screen onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: spacing.sm }}>
        <View style={{ gap: 2 }}>
          <AppText variant="eyebrow">Travel Management</AppText>
          <AppText variant="title" accessibilityRole="header">My Trips</AppText>
        </View>
        <SecondaryButton title="Usage Ledger" size="md" icon="time-outline" onPress={() => router.push(paths.usage)} />
      </View>

      <PrimaryButton title="Request a Stay" icon="add" onPress={() => router.push(paths.bookingNew())} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
        {tabs.map((t) => {
          const on = tab === t.key;
          return (
            <Pressable
              key={t.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => setTab(t.key)}
              style={{
                paddingHorizontal: 14,
                minHeight: 40,
                justifyContent: 'center',
                borderRadius: radius.md,
                backgroundColor: on ? c.primary : c.surface,
                borderWidth: 1,
                borderColor: on ? c.primary : c.border,
              }}
            >
              <AppText variant="caption" color={on ? c.onPrimary : c.text}>{t.label}</AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      {q.isLoading ? (
        <><SkeletonLoader height={130} /><SkeletonLoader height={130} /></>
      ) : q.isError ? (
        <ErrorState message="Could not load your trips." onRetry={() => void q.refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="briefcase-outline"
          title={`No ${tab} trips`}
          body={
            tab === 'upcoming'
              ? 'Confirmed trips appear here once approved and confirmed by our Member Relations Desk.'
              : tab === 'pending'
                ? 'Submit a stay request to begin planning your next holiday.'
                : 'No records in this category yet.'
          }
          actionLabel={tab === 'upcoming' || tab === 'pending' ? 'Explore Destinations' : undefined}
          onAction={tab === 'upcoming' || tab === 'pending' ? () => router.push(paths.tabs.explore) : undefined}
        />
      ) : (
        filtered.map((b) => (
          <BookingCard key={b._id} booking={b} onPress={() => router.push(paths.tripDetail(b._id))} />
        ))
      )}
    </Screen>
  );
}

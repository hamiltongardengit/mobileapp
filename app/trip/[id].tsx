import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText, Badge, Card, Divider, ErrorState, Loading, PrimaryButton, Screen, SecondaryButton } from '@/components/ui';
import { BookingStatusBadge, BookingTimeline } from '@/components/BookingCards';
import { useConversations, useMyBookings } from '@/hooks/queries';
import { adaptBookingStatus } from '@/features/bookings/statusAdapter';
import { paths } from '@/navigation/paths';
import { spacing } from '@/theme';

export default function TripDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const bookingsQ = useMyBookings();
  const convQ = useConversations();

  if (bookingsQ.isLoading) return <Loading />;
  if (bookingsQ.isError) return <ErrorState message="Could not load trip details." onRetry={() => void bookingsQ.refetch()} />;

  const booking = (bookingsQ.data ?? []).find((b) => b._id === String(id));
  if (!booking) return <ErrorState message="This booking request could not be found." onRetry={() => void bookingsQ.refetch()} />;

  const adapted = adaptBookingStatus(booking);
  const linkedConv = (convQ.data ?? []).find(
    (c) => booking.queryReference && c.bookingReference === booking.queryReference,
  );

  return (
    <Screen>
      <Card style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="eyebrow">{booking.queryReference || 'Booking Request'}</AppText>
            <AppText variant="title" accessibilityRole="header">{booking.destination || 'Stay Request'}</AppText>
          </View>
          <BookingStatusBadge status={adapted.status} raw={adapted.raw} />
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {booking.queryType ? <Badge label={booking.queryType} tone="info" /> : null}
          {booking.includeFlight ? <Badge label="Flight included" tone="primary" /> : null}
          {booking.mealPreferences?.mealsRequired ? <Badge label="Meals requested" tone="success" /> : null}
        </View>

        <Divider />

        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption" muted>Check-in</AppText>
            <AppText variant="bodyStrong">{booking.checkInDate || '—'}</AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="caption" muted>Check-out</AppText>
            <AppText variant="bodyStrong">{booking.checkOutDate || '—'}</AppText>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption" muted>Guests</AppText>
            <AppText variant="bodyStrong">{booking.guests || '—'}</AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="caption" muted>Rooms / Nights</AppText>
            <AppText variant="bodyStrong">
              {booking.rooms ? `${booking.rooms} room${booking.rooms > 1 ? 's' : ''}` : '—'}
              {booking.nights ? ` · ${booking.nights} night${booking.nights > 1 ? 's' : ''}` : ''}
            </AppText>
          </View>
        </View>
      </Card>

      <Card style={{ gap: spacing.md }}>
        <AppText variant="heading">Workflow timeline</AppText>
        <BookingTimeline booking={booking} />
      </Card>

      {booking.adminRemarks || booking.approvalNotes ? (
        <Card tone="alt" style={{ gap: spacing.xs }}>
          <AppText variant="eyebrow" muted>MRD & Concierge Notes</AppText>
          <AppText>{booking.adminRemarks || booking.approvalNotes}</AppText>
        </Card>
      ) : null}

      <View style={{ gap: spacing.sm }}>
        <PrimaryButton
          title={linkedConv ? 'Open Booking Concierge Chat' : 'Message Concierge'}
          icon="chatbubbles-outline"
          onPress={() => router.push(linkedConv ? paths.conciergeThread(linkedConv._id) : paths.tabs.alerts)}
        />
        <SecondaryButton title="Travel Wallet & Documents" icon="folder-open-outline" onPress={() => router.push(paths.documents)} />
        <SecondaryButton title="Invoices & Payments" icon="receipt-outline" onPress={() => router.push(paths.billing)} />
      </View>
    </Screen>
  );
}

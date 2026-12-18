import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Badge, Card } from './ui';
import { StatusBadge } from './ui/StatusBadge';
import { adaptBookingStatus } from '@/features/bookings/statusAdapter';
import type { Booking } from '@/schemas/api';
import { useTheme, radius, spacing } from '@/theme';

const WORKFLOW_STEPS = [
  'Submitted',
  'Pending MRD Review',
  'Availability Check',
  'Approved',
  'Confirmed',
  'Completed',
] as const;

export const BookingStatusBadge = StatusBadge;

export function BookingCard({
  booking,
  onPress,
}: {
  booking: Booking;
  onPress?: () => void;
}) {
  const c = useTheme();
  const s = adaptBookingStatus(booking);
  const when = booking.checkInDate
    ? `${booking.checkInDate} → ${booking.checkOutDate ?? '—'}${booking.nights ? ` · ${booking.nights} night${booking.nights > 1 ? 's' : ''}` : ''}`
    : null;

  const content = (
    <Card style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="heading" color={c.text}>{booking.destination ?? 'Stay request'}</AppText>
          {booking.queryReference ? <AppText variant="caption" color={c.primary}>{booking.queryReference}</AppText> : null}
        </View>
        <StatusBadge status={s.status} raw={s.raw} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {booking.queryType ? <Badge label={booking.queryType} tone="info" /> : null}
        {booking.includeFlight ? <Badge label="Flight included" tone="primary" /> : null}
        {booking.mealPreferences?.mealsRequired ? <Badge label="Meals requested" tone="neutral" /> : null}
        {booking.requiresMrdReview ? <Badge label="MRD review" tone="warning" /> : null}
      </View>

      {when ? <AppText>{when}</AppText> : null}
      <AppText variant="caption" muted>
        {[booking.guests, booking.rooms ? `${booking.rooms} room${booking.rooms > 1 ? 's' : ''}` : null].filter(Boolean).join(' · ')}
      </AppText>

      {booking.adminRemarks || booking.approvalNotes ? (
        <View style={{ marginTop: spacing.xs, padding: spacing.sm, borderRadius: radius.sm, backgroundColor: c.surfaceAlt, gap: 2 }}>
          <AppText variant="eyebrow" muted>Concierge update</AppText>
          <AppText variant="caption">{booking.adminRemarks || booking.approvalNotes}</AppText>
        </View>
      ) : null}

      {onPress ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 2 }}>
          <AppText variant="caption" color={c.primary}>View details</AppText>
          <Ionicons name="chevron-forward" size={14} color={c.primary} />
        </View>
      ) : null}
    </Card>
  );

  return onPress ? <Pressable accessibilityRole="button" onPress={onPress}>{content}</Pressable> : content;
}

/** Displays the 8-state backend workflow timeline honestly without inventing transitions. */
export function BookingTimeline({ booking }: { booking: Booking }) {
  const c = useTheme();
  const adapted = adaptBookingStatus(booking);
  const terminalNegative = adapted.status === 'rejected' || adapted.status === 'cancelled';

  const history = Array.isArray(booking.workflowHistory) ? booking.workflowHistory : [];

  if (history.length > 0) {
    return (
      <View style={{ gap: spacing.sm }}>
        {history.map((h, i) => {
          const isLast = i === history.length - 1;
          const isNeg = h.to === 'Rejected' || h.to === 'Cancelled';
          const dotColor = isNeg ? c.danger : isLast ? c.success : c.primary;
          return (
            <View key={`${h.to}-${i}`} style={{ flexDirection: 'row', gap: spacing.md }}>
              <View style={{ alignItems: 'center', width: 20 }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: dotColor, marginTop: 4 }} />
                {!isLast ? <View style={{ width: 2, flex: 1, backgroundColor: c.border, marginTop: 4 }} /> : null}
              </View>
              <View style={{ flex: 1, paddingBottom: isLast ? 0 : spacing.sm, gap: 2 }}>
                <AppText variant="label" color={isNeg ? c.danger : c.text}>{h.to}</AppText>
                {h.at ? <AppText variant="caption" muted>{new Date(String(h.at)).toLocaleString()}</AppText> : null}
                {h.reason ? <AppText variant="caption">{h.reason}</AppText> : null}
              </View>
            </View>
          );
        })}
      </View>
    );
  }

  const currentIdx = WORKFLOW_STEPS.findIndex((st) => st.toLowerCase() === (adapted.raw || '').toLowerCase());
  return (
    <View style={{ gap: spacing.sm }}>
      {WORKFLOW_STEPS.map((step, i) => {
        const done = !terminalNegative && currentIdx >= i;
        const isCurrent = !terminalNegative && currentIdx === i;
        return (
          <View key={step} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Ionicons
              name={done ? 'checkmark-circle' : 'ellipse-outline'}
              size={18}
              color={done ? (isCurrent ? c.primary : c.success) : c.border}
            />
            <AppText variant={isCurrent ? 'label' : 'caption'} color={done ? c.text : c.textMuted}>{step}</AppText>
          </View>
        );
      })}
      {terminalNegative ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Ionicons name="close-circle" size={18} color={c.danger} />
          <AppText variant="label" color={c.danger}>{adapted.raw || 'Closed'}</AppText>
        </View>
      ) : null}
    </View>
  );
}

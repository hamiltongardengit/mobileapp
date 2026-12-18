import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Card, EmptyState, NotificationItem, Screen, SecondaryButton, SkeletonLoader } from '@/components/ui';
import { useConversations, useMyBookings } from '@/hooks/queries';
import { adaptBookingStatus } from '@/features/bookings/statusAdapter';
import { paths } from '@/navigation/paths';
import { spacing } from '@/theme';

export default function Notifications() {
  const router = useRouter();
  const convQ = useConversations();
  const bookingsQ = useMyBookings();

  const refreshing = convQ.isRefetching || bookingsQ.isRefetching;
  const refresh = () => {
    void convQ.refetch();
    void bookingsQ.refetch();
  };

  const items = useMemo(() => {
    const out: { id: string; title: string; message: string; time?: string; unread: boolean; icon: 'chatbubbles-outline' | 'briefcase-outline'; onPress: () => void }[] = [];

    for (const c of convQ.data ?? []) {
      const unread = (c.unreadCountCustomer ?? 0) > 0;
      out.push({
        id: `conv-${c._id}`,
        title: c.subject || 'Concierge Update',
        message: c.lastMessageText || 'Open thread to view concierge messages.',
        time: c.lastMessageAt ? new Date(String(c.lastMessageAt)).toLocaleString() : undefined,
        unread,
        icon: 'chatbubbles-outline',
        onPress: () => router.push(paths.conciergeThread(c._id)),
      });
    }

    for (const b of bookingsQ.data ?? []) {
      const s = adaptBookingStatus(b);
      out.push({
        id: `bkg-${b._id}`,
        title: `${b.destination || 'Booking Request'} · ${s.raw || s.status}`,
        message: b.adminRemarks || b.approvalNotes || `Reference ${b.queryReference || 'Pending'}`,
        time: b.createdAt ? new Date(b.createdAt).toLocaleDateString() : undefined,
        unread: s.status === 'confirmed' || s.status === 'approved',
        icon: 'briefcase-outline',
        onPress: () => router.push(paths.tripDetail(b._id)),
      });
    }

    return out;
  }, [bookingsQ.data, convQ.data, router]);

  return (
    <Screen onRefresh={refresh} refreshing={refreshing}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ gap: 2 }}>
          <AppText variant="eyebrow">Inbox</AppText>
          <AppText variant="title" accessibilityRole="header">Updates & Alerts</AppText>
        </View>
        <SecondaryButton title="Preferences" size="md" icon="settings-outline" onPress={() => router.push(paths.settings)} />
      </View>

      {convQ.isLoading && bookingsQ.isLoading ? (
        <><SkeletonLoader height={86} /><SkeletonLoader height={86} /></>
      ) : items.length === 0 ? (
        <EmptyState
          icon="notifications-outline"
          title="You are all caught up"
          body="Booking workflow updates and concierge replies will appear here."
        />
      ) : (
        <View style={{ gap: spacing.sm }}>
          {items.map((item) => (
            <NotificationItem
              key={item.id}
              title={item.title}
              message={item.message}
              time={item.time}
              unread={item.unread}
              icon={item.icon}
              onPress={item.onPress}
            />
          ))}
        </View>
      )}

      <Card tone="alt">
        <AppText variant="caption" muted>
          Updates shown here reflect live booking requests and concierge threads from HamiltonServer-v2. Dedicated server-persisted push notification feeds require an additive member notification endpoint.
        </AppText>
      </Card>
    </Screen>
  );
}

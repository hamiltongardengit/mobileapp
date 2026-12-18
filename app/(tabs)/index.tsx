import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  Screen,
  AppText,
  Card,
  Badge,
  ErrorState,
  PrimaryButton,
  SearchBar,
  SectionHeader,
  SettingsRow,
  SkeletonLoader,
} from '@/components/ui';
import { MemberHeader } from '@/components/headers';
import { MembershipCard } from '@/components/MembershipCard';
import { BookingCard } from '@/components/BookingCards';
import { DestinationCard } from '@/components/DestinationCards';
import { useConversations, useDestinations, useMyBookings, usePolicy, useProfile } from '@/hooks/queries';
import { useDiscovery } from '@/stores/wishlistStore';
import { adaptBookingStatus } from '@/features/bookings/statusAdapter';
import { paths } from '@/navigation/paths';
import { useTheme, radius, spacing, elevation } from '@/theme';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const router = useRouter();
  const c = useTheme();
  const profile = useProfile();
  const policy = usePolicy();
  const bookings = useMyBookings();
  const conversations = useConversations();
  const destinationsQ = useDestinations({ keyword: '', category: '' });
  const { recentlyViewed, wishlist, toggleWishlist } = useDiscovery();
  const [searchText, setSearchText] = useState('');

  const unread = (conversations.data ?? []).reduce((sum, item) => sum + (item.unreadCountCustomer ?? 0), 0);
  const refreshing = profile.isRefetching || policy.isRefetching || bookings.isRefetching;
  const refresh = () => {
    void profile.refetch();
    void policy.refetch();
    void bookings.refetch();
    void conversations.refetch();
  };

  const allBookings = useMemo(() => bookings.data ?? [], [bookings.data]);
  // Strictly separate confirmed upcoming trips from pending stay requests
  const confirmedTrips = useMemo(
    () =>
      allBookings.filter((b) => {
        const st = adaptBookingStatus(b).status;
        return st === 'confirmed' || st === 'approved';
      }),
    [allBookings],
  );
  const pendingRequests = useMemo(
    () =>
      allBookings.filter((b) => {
        const st = adaptBookingStatus(b).status;
        return st === 'submitted' || st === 'inReview';
      }),
    [allBookings],
  );

  const recommended = useMemo(() => (destinationsQ.data?.pages[0]?.destinations ?? []).slice(0, 4), [destinationsQ.data]);
  const featuredBanner = recommended.find((d) => d.images?.some((i) => i.url));
  const bannerUri = featuredBanner?.images?.find((i) => i.url)?.url;

  const firstName = profile.data?.firstname || 'Member';
  const fullName = [profile.data?.firstname, profile.data?.lastname].filter(Boolean).join(' ');
  const initials =
    [profile.data?.firstname, profile.data?.lastname].filter(Boolean).map((n) => n![0]!.toUpperCase()).join('') || 'HG';
  const kycStatus = profile.data?.kycStatus;

  const quickActions = [
    { icon: 'compass-outline' as const, label: 'Explore', onPress: () => router.push(paths.tabs.explore) },
    { icon: 'bed-outline' as const, label: 'Request a Stay', onPress: () => router.push(paths.bookingNew()), disabled: policy.data?.eligible === false },
    { icon: 'briefcase-outline' as const, label: 'My Trips', onPress: () => router.push(paths.tabs.bookings) },
    { icon: 'card-outline' as const, label: 'Membership', onPress: () => router.push(paths.usage) },
    { icon: 'chatbubbles-outline' as const, label: 'Concierge', onPress: () => router.push(paths.tabs.alerts) },
    { icon: 'receipt-outline' as const, label: 'Invoices', onPress: () => router.push(paths.billing) },
  ];

  return (
    <Screen onRefresh={refresh} refreshing={refreshing}>
      <MemberHeader
        greeting={getGreeting()}
        memberName={firstName}
        initials={initials}
        unreadCount={unread}
        onNotificationsPress={() => router.push(paths.notifications)}
        onProfilePress={() => router.push(paths.tabs.profile)}
      />

      {/* Travel Search */}
      <View style={{ gap: spacing.sm }}>
        <AppText variant="title" color={c.text}>Plan your next escape</AppText>
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Where would you like to stay?"
          onSubmitEditing={() => router.push(paths.tabs.explore)}
        />
      </View>

      {/* Featured Travel Banner (solid card, no gradient overlays) */}
      <View style={[{ borderRadius: radius.lg, overflow: 'hidden', backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }, elevation.card]}>
        {bannerUri ? (
          <Image source={{ uri: bannerUri }} style={{ width: '100%', height: 168 }} contentFit="cover" transition={250} accessibilityIgnoresInvertColors />
        ) : null}
        <View style={{ padding: spacing.lg, gap: spacing.sm }}>
          <AppText variant="heading" color={c.text}>Make your next holiday memorable</AppText>
          <AppText variant="caption" muted>Discover resorts and submit a tailored stay request with your membership nights.</AppText>
          <PrimaryButton title="Explore Destinations" icon="compass-outline" size="md" onPress={() => router.push(paths.tabs.explore)} />
        </View>
      </View>

      {/* Digital Membership Card */}
      {policy.isLoading ? (
        <SkeletonLoader height={210} radiusSize={radius.xl} />
      ) : policy.isError || !policy.data ? (
        <Card><ErrorState message="Could not load your membership summary." onRetry={() => void policy.refetch()} /></Card>
      ) : (
        <MembershipCard
          policy={policy.data}
          memberName={fullName || undefined}
          onDetailsPress={() => router.push(paths.usage)}
        />
      )}

      {/* Pending KYC Reminder */}
      {kycStatus && kycStatus !== 'VERIFIED' ? (
        <Card tone={kycStatus === 'REJECTED' ? 'danger' : 'warning'} style={{ gap: spacing.xs }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <AppText variant="label" color={kycStatus === 'REJECTED' ? c.danger : c.warning}>
              {kycStatus === 'PENDING' ? 'KYC review in progress' : 'Complete your KYC verification'}
            </AppText>
            <Badge label={kycStatus} tone={kycStatus === 'REJECTED' ? 'danger' : 'warning'} />
          </View>
          <AppText variant="caption" muted>Keep your identity documents verified in your Travel Wallet.</AppText>
          <Pressable onPress={() => router.push(paths.documents)} hitSlop={8}>
            <AppText variant="label" color={c.primary}>Open Documents →</AppText>
          </Pressable>
        </Card>
      ) : null}

      {/* Quick Actions Grid */}
      <View style={{ gap: spacing.sm }}>
        <SectionHeader title="Quick actions" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {quickActions.map((qa) => (
            <Pressable
              key={qa.label}
              accessibilityRole="button"
              accessibilityState={{ disabled: !!qa.disabled }}
              disabled={qa.disabled}
              onPress={qa.onPress}
              style={({ pressed }) => [
                {
                  width: '31.5%',
                  paddingVertical: spacing.md,
                  paddingHorizontal: spacing.sm,
                  borderRadius: radius.lg,
                  backgroundColor: pressed ? c.surfaceAlt : c.surface,
                  borderWidth: 1,
                  borderColor: c.border,
                  alignItems: 'center',
                  gap: spacing.xs,
                  opacity: qa.disabled ? 0.5 : 1,
                },
                elevation.card,
              ]}
            >
              <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: c.surfaceSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={qa.icon} size={20} color={c.primary} />
              </View>
              <AppText variant="caption" color={c.text} style={{ textAlign: 'center', fontSize: 12 }}>{qa.label}</AppText>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Upcoming Confirmed Trips */}
      <View style={{ gap: spacing.sm }}>
        <SectionHeader
          title="Upcoming trips"
          subtitle="Confirmed reservations only"
          action={confirmedTrips.length ? 'All trips' : undefined}
          onAction={() => router.push(paths.tabs.bookings)}
        />
        {bookings.isLoading ? (
          <SkeletonLoader height={110} />
        ) : confirmedTrips.length === 0 ? (
          <Card tone="alt">
            <AppText variant="caption" muted>No confirmed upcoming trips yet. Pending requests are tracked separately below.</AppText>
          </Card>
        ) : (
          confirmedTrips.slice(0, 2).map((b) => (
            <BookingCard key={b._id} booking={b} onPress={() => router.push(paths.tripDetail(b._id))} />
          ))
        )}
      </View>

      {/* Pending Booking Requests */}
      {pendingRequests.length > 0 ? (
        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Active booking requests"
            subtitle="Being reviewed by our Member Relations Desk"
            action="View all"
            onAction={() => router.push(paths.tabs.bookings)}
          />
          {pendingRequests.slice(0, 2).map((b) => (
            <BookingCard key={b._id} booking={b} onPress={() => router.push(paths.tripDetail(b._id))} />
          ))}
        </View>
      ) : null}

      {/* Recently Explored */}
      {recentlyViewed.length > 0 ? (
        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Recently explored" action="Explore" onAction={() => router.push(paths.tabs.explore)} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
            {recentlyViewed.slice(0, 5).map((d) => (
              <View key={d._id} style={{ width: 220 }}>
                <DestinationCard
                  destination={d}
                  compact
                  wishlisted={wishlist.some((w) => w._id === d._id)}
                  onToggleWishlist={() => void toggleWishlist(d)}
                  onPress={() => router.push(paths.destination(d._id))}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Recommended Destinations */}
      {recommended.length > 0 ? (
        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Recommended destinations" action="See all" onAction={() => router.push(paths.tabs.explore)} />
          {recommended.slice(0, 2).map((d) => (
            <DestinationCard
              key={d._id}
              destination={d}
              wishlisted={wishlist.some((w) => w._id === d._id)}
              onToggleWishlist={() => void toggleWishlist(d)}
              onPress={() => router.push(paths.destination(d._id))}
            />
          ))}
        </View>
      ) : null}

      {/* Travel Assistance */}
      <Card style={{ paddingVertical: spacing.xs }}>
        <SettingsRow
          icon="sparkles-outline"
          title="Travel assistance & AI Concierge"
          subtitle="Ask policy questions or message MRD directly"
          onPress={() => router.push(paths.conciergeAi)}
        />
      </Card>
    </Screen>
  );
}

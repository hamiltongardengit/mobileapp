import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppText,
  Badge,
  BottomSheet,
  Card,
  Divider,
  EmptyState,
  ErrorState,
  PrimaryButton,
  SearchBar,
  SecondaryButton,
  SectionHeader,
  SettingsRow,
  SkeletonLoader,
} from '@/components/ui';
import { PublicHeader } from '@/components/headers';
import { DestinationCard, FeaturedDestinationCard, InterestCategoryCard } from '@/components/DestinationCards';
import { useDestinations } from '@/hooks/queries';
import { useDiscovery } from '@/stores/wishlistStore';
import { paths } from '@/navigation/paths';
import { useTheme, spacing, radius } from '@/theme';

const INTERESTS = [
  { key: 'beach', label: 'Beach', subtitle: 'Coastal retreats', icon: 'sunny-outline' as const, term: 'Beach' },
  { key: 'mountains', label: 'Mountains', subtitle: 'Hills & peaks', icon: 'trail-sign-outline' as const, term: 'Hill' },
  { key: 'nature', label: 'Nature', subtitle: 'Lakes & forests', icon: 'leaf-outline' as const, term: 'Nature' },
  { key: 'family', label: 'Family', subtitle: 'All-age stays', icon: 'people-outline' as const, term: 'Family' },
  { key: 'adventure', label: 'Adventure', subtitle: 'Outdoor escapes', icon: 'compass-outline' as const, term: 'Adventure' },
  { key: 'city', label: 'City escapes', subtitle: 'Urban stays', icon: 'business-outline' as const, term: 'City' },
];

/** Public travel discovery home: browsable without login, using live destination data. */
export default function Guest() {
  const router = useRouter();
  const c = useTheme();
  const { wishlist, toggleWishlist } = useDiscovery();

  const [keyword, setKeyword] = useState('');
  const [debounced, setDebounced] = useState('');
  const [category, setCategory] = useState<'All' | 'Domestic' | 'International'>('All');
  const [interest, setInterest] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  React.useEffect(() => {
    const h = setTimeout(() => setDebounced(keyword.trim()), 350);
    return () => clearTimeout(h);
  }, [keyword]);

  const effectiveKeyword = useMemo(() => {
    if (debounced) return debounced;
    const hit = INTERESTS.find((i) => i.key === interest);
    return hit?.term ?? '';
  }, [debounced, interest]);

  const q = useDestinations({
    keyword: effectiveKeyword,
    category: category === 'All' ? '' : category,
  });

  const destinations = useMemo(() => q.data?.pages.flatMap((p) => p.destinations) ?? [], [q.data]);
  const featured = destinations[0];
  const popular = destinations.slice(1, 6);
  const recommended = destinations.slice(popular.length > 0 ? 1 : 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'left', 'right']}>
      <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: c.border, backgroundColor: c.bg }}>
        <PublicHeader
          onHelpPress={() => router.push(paths.enquiry)}
          onLoginPress={() => router.push(paths.login)}
          onMenuPress={() => setMenuOpen(true)}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: spacing.lg,
          gap: spacing.xl,
          paddingBottom: spacing.xxxl,
          width: '100%',
          maxWidth: 720,
          alignSelf: 'center',
        }}
      >
        {/* Hero Search */}
        <View style={{ gap: spacing.md }}>
          <View style={{ gap: 4 }}>
            <AppText variant="eyebrow">Explore Destinations</AppText>
            <AppText variant="display" color={c.text} accessibilityRole="header">
              Where would you like to go?
            </AppText>
          </View>
          <SearchBar
            value={keyword}
            onChangeText={setKeyword}
            placeholder="Search destinations, resorts..."
            onFilterPress={() => setFilterOpen(true)}
          />
        </View>

        {/* Explore by Interest */}
        <View style={{ gap: spacing.md }}>
          <SectionHeader title="Explore by interest" subtitle="Select a travel mood to filter resorts" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
            {INTERESTS.map((item) => (
              <InterestCategoryCard
                key={item.key}
                title={item.label}
                subtitle={item.subtitle}
                icon={item.icon}
                selected={interest === item.key}
                onPress={() => setInterest((cur) => (cur === item.key ? '' : item.key))}
              />
            ))}
          </ScrollView>
        </View>

        {/* Featured Destinations */}
        {q.isLoading ? (
          <View style={{ gap: spacing.md }}>
            <SkeletonLoader height={260} radiusSize={radius.xl} />
            <SkeletonLoader height={220} radiusSize={radius.lg} />
          </View>
        ) : q.isError ? (
          <ErrorState message="Could not load destinations right now." onRetry={() => void q.refetch()} />
        ) : destinations.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title="No matching destinations"
            body="Try clearing your search or choosing a different travel interest."
            actionLabel="Reset filters"
            onAction={() => { setKeyword(''); setInterest(''); setCategory('All'); }}
          />
        ) : (
          <>
            {featured && !debounced && !interest ? (
              <View style={{ gap: spacing.md }}>
                <SectionHeader title="Featured destination" subtitle="Handpicked escape from our catalog" />
                <FeaturedDestinationCard
                  destination={featured}
                  wishlisted={wishlist.some((w) => w._id === featured._id)}
                  onToggleWishlist={() => void toggleWishlist(featured)}
                  onPress={() => router.push(paths.destination(featured._id))}
                />
              </View>
            ) : null}

            {popular.length > 0 && !debounced && !interest ? (
              <View style={{ gap: spacing.md }}>
                <SectionHeader title="Popular destinations" subtitle="Explore member favorites" />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md }}>
                  {popular.map((d) => (
                    <View key={d._id} style={{ width: 248 }}>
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

            <View style={{ gap: spacing.md }}>
              <SectionHeader
                title={debounced || interest ? 'Matching destinations' : 'Recommended destinations'}
                subtitle={`${destinations.length} resort${destinations.length === 1 ? '' : 's'} shown`}
              />
              {(debounced || interest ? destinations : recommended).map((d) => (
                <DestinationCard
                  key={d._id}
                  destination={d}
                  wishlisted={wishlist.some((w) => w._id === d._id)}
                  onToggleWishlist={() => void toggleWishlist(d)}
                  onPress={() => router.push(paths.destination(d._id))}
                />
              ))}
              {q.hasNextPage ? (
                <SecondaryButton
                  title="Load more destinations"
                  loading={q.isFetchingNextPage}
                  onPress={() => void q.fetchNextPage()}
                />
              ) : null}
            </View>
          </>
        )}

        {/* Membership Introduction */}
        <Card tone="soft" style={{ gap: spacing.md }}>
          <Badge label="Hamilton Garden Membership" tone="gold" />
          <AppText variant="title" color={c.text}>Travel with dedicated concierge support</AppText>
          <AppText muted>
            Enjoy annual holiday night allowances across domestic and international partner resorts, guided stay requests handled by our Member Relations Desk, and transparent trip tracking.
          </AppText>
          <View style={{ gap: spacing.sm }}>
            <PrimaryButton title="Enquire about membership" icon="mail-outline" onPress={() => router.push(paths.enquiry)} />
            <SecondaryButton title="Member Login" icon="log-in-outline" onPress={() => router.push(paths.login)} />
          </View>
        </Card>
      </ScrollView>

      <BottomSheet visible={filterOpen} onClose={() => setFilterOpen(false)} title="Filter destinations">
        <AppText variant="label">Region</AppText>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {(['All', 'Domestic', 'International'] as const).map((cat) => (
            <SecondaryButton
              key={cat}
              title={cat}
              size="md"
              style={[{ flex: 1 }, category === cat ? { borderColor: c.primary, backgroundColor: c.surfaceSoft } : undefined]}
              onPress={() => { setCategory(cat); setFilterOpen(false); }}
            />
          ))}
        </View>
      </BottomSheet>

      <BottomSheet visible={menuOpen} onClose={() => setMenuOpen(false)} title="Hamilton Garden">
        <SettingsRow icon="log-in-outline" title="Member Login" subtitle="Access your membership & trips" onPress={() => { setMenuOpen(false); router.push(paths.login); }} />
        <Divider />
        <SettingsRow icon="mail-outline" title="Membership Enquiry" subtitle="Speak with our membership advisors" onPress={() => { setMenuOpen(false); router.push(paths.enquiry); }} />
        <Divider />
        <SettingsRow icon="sparkles-outline" title="AI Concierge" subtitle="Ask general travel & membership questions" onPress={() => { setMenuOpen(false); router.push(paths.conciergeAi); }} />
        <Divider />
        <SettingsRow icon="settings-outline" title="App Settings" subtitle="Appearance & language" onPress={() => { setMenuOpen(false); router.push(paths.settings); }} />
      </BottomSheet>
    </SafeAreaView>
  );
}

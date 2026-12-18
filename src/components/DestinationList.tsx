import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, EmptyState, ErrorState, Loading, SearchBar, SkeletonLoader } from '@/components/ui';
import { DestinationCard, InterestCategoryCard } from '@/components/DestinationCards';
import { useTheme, spacing, radius } from '@/theme';
import { useDestinations } from '@/hooks/queries';
import { useDiscovery } from '@/stores/wishlistStore';
import { paths } from '@/navigation/paths';
import type { Destination } from '@/schemas/api';

const CATEGORIES = [
  { label: 'All', value: '' },
  { label: 'Domestic', value: 'Domestic' },
  { label: 'International', value: 'International' },
];

const INTERESTS = [
  { key: 'beach', label: 'Beach', subtitle: 'Coastal stays', icon: 'sunny-outline' as const, term: 'Beach' },
  { key: 'mountain', label: 'Mountains', subtitle: 'Hills & peaks', icon: 'trail-sign-outline' as const, term: 'Hill' },
  { key: 'nature', label: 'Nature', subtitle: 'Forests & lakes', icon: 'leaf-outline' as const, term: 'Nature' },
  { key: 'family', label: 'Family', subtitle: 'All-age resorts', icon: 'people-outline' as const, term: 'Family' },
  { key: 'romantic', label: 'Romantic', subtitle: 'Couples escapes', icon: 'heart-outline' as const, term: 'Honeymoon' },
  { key: 'city', label: 'City', subtitle: 'Urban retreats', icon: 'business-outline' as const, term: 'City' },
];

export function DestinationList({
  header,
  initialKeyword = '',
  initialCategory = '',
  showInterests = true,
  wishlistOnly = false,
}: {
  header?: React.ReactElement;
  initialKeyword?: string;
  initialCategory?: string;
  showInterests?: boolean;
  wishlistOnly?: boolean;
}) {
  const c = useTheme();
  const router = useRouter();
  const { wishlist, toggleWishlist, recentlyViewed } = useDiscovery();

  const [keyword, setKeyword] = useState(initialKeyword);
  const [debounced, setDebounced] = useState(initialKeyword);
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState('');
  const [interest, setInterest] = useState('');
  const [savedFilter, setSavedFilter] = useState(wishlistOnly);
  const [showFilters, setShowFilters] = useState(Boolean(initialCategory));

  React.useEffect(() => {
    const h = setTimeout(() => setDebounced(keyword.trim()), 350);
    return () => clearTimeout(h);
  }, [keyword]);

  const effectiveQuery = useMemo(() => {
    if (debounced) return debounced;
    if (interest) {
      const hit = INTERESTS.find((i) => i.key === interest);
      return hit?.term ?? '';
    }
    return '';
  }, [debounced, interest]);

  const q = useDestinations({ keyword: effectiveQuery, category, location });
  const rawItems = useMemo(() => q.data?.pages.flatMap((p) => p.destinations) ?? [], [q.data]);
  const items: Destination[] = useMemo(() => {
    if (!savedFilter) return rawItems;
    const savedIds = new Set(wishlist.map((w) => w._id));
    const liveSaved = rawItems.filter((d) => savedIds.has(d._id));
    return liveSaved.length > 0 ? liveSaved : wishlist;
  }, [rawItems, savedFilter, wishlist]);

  const locations = (q.data?.pages[0]?.locations ?? []).filter(Boolean).slice(0, 12);

  return (
    <FlatList
      data={items}
      keyExtractor={(d) => d._id}
      renderItem={({ item }) => (
        <DestinationCard
          destination={item}
          wishlisted={wishlist.some((w) => w._id === item._id)}
          onToggleWishlist={() => void toggleWishlist(item)}
          onPress={() => router.push(paths.destination(item._id))}
        />
      )}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      onRefresh={() => void q.refetch()}
      refreshing={q.isRefetching && !q.isFetchingNextPage}
      onEndReached={() => { if (!savedFilter && q.hasNextPage && !q.isFetchingNextPage) void q.fetchNextPage(); }}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={
        <View style={{ gap: spacing.md, marginBottom: spacing.xs }}>
          {header}
          <SearchBar
            value={keyword}
            onChangeText={setKeyword}
            placeholder="Search places, destinations or resorts"
            onFilterPress={() => setShowFilters((v) => !v)}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
            {CATEGORIES.map((x) => {
              const on = !savedFilter && category === x.value;
              return (
                <Pressable
                  key={x.label}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => { setSavedFilter(false); setCategory(x.value); setLocation(''); }}
                  style={{
                    paddingHorizontal: 14,
                    minHeight: 38,
                    justifyContent: 'center',
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: on ? c.primary : c.border,
                    backgroundColor: on ? c.primary : c.surface,
                  }}
                >
                  <AppText variant="label" color={on ? c.onPrimary : c.text} style={{ fontSize: 13 }}>{x.label}</AppText>
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: savedFilter }}
              onPress={() => setSavedFilter((v) => !v)}
              style={{
                paddingHorizontal: 14,
                minHeight: 38,
                justifyContent: 'center',
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: savedFilter ? c.primary : c.border,
                backgroundColor: savedFilter ? c.primary : c.surface,
              }}
            >
              <AppText variant="label" color={savedFilter ? c.onPrimary : c.text} style={{ fontSize: 13 }}>Saved ({wishlist.length})</AppText>
            </Pressable>
          </ScrollView>

          {showInterests && !savedFilter ? (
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
          ) : null}

          {showFilters && locations.length > 0 && !savedFilter ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
              {location ? (
                <Pressable
                  onPress={() => setLocation('')}
                  style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.sm, backgroundColor: c.dangerBg, borderWidth: 1, borderColor: c.danger }}
                >
                  <AppText variant="caption" color={c.danger}>Clear: {location} ×</AppText>
                </Pressable>
              ) : null}
              {locations.map((loc) => {
                const active = location === loc;
                return (
                  <Pressable
                    key={loc}
                    onPress={() => setLocation(active ? '' : loc)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: radius.sm,
                      backgroundColor: active ? c.primary : c.surfaceAlt,
                      borderWidth: 1,
                      borderColor: active ? c.primary : c.border,
                    }}
                  >
                    <AppText variant="caption" color={active ? c.onPrimary : c.text}>{loc}</AppText>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          {recentlyViewed.length > 0 && !savedFilter && !debounced && !interest ? (
            <View style={{ gap: spacing.xs }}>
              <AppText variant="eyebrow" muted>Recently explored</AppText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                {recentlyViewed.slice(0, 6).map((d) => (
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
        </View>
      }
      ListEmptyComponent={
        q.isLoading && !savedFilter ? (
          <View style={{ gap: spacing.lg }}>
            <SkeletonLoader height={220} radiusSize={radius.lg} />
            <SkeletonLoader height={220} radiusSize={radius.lg} />
          </View>
        ) : q.isError && !savedFilter ? (
          <ErrorState message="Could not load destinations. Make sure the backend API is running." onRetry={() => void q.refetch()} />
        ) : (
          <EmptyState
            icon={savedFilter ? 'heart-outline' : 'search-outline'}
            title={savedFilter ? 'No saved destinations yet' : 'No destinations found'}
            body={savedFilter ? 'Tap the heart on any destination to keep it in your device wishlist.' : 'Try a different search, region, or interest filter.'}
          />
        )
      }
      ListFooterComponent={!savedFilter && q.isFetchingNextPage ? <Loading /> : undefined}
    />
  );
}

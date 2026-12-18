import React from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Badge } from './ui';
import { useTheme, spacing, radius, elevation } from '@/theme';
import type { Destination } from '@/schemas/api';
import type { IconName } from './ui';

const stripHtml = (s?: string) => (s ? s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim() : '');

/**
 * Clean editorial destination card: large natural photography on top, calm card body below.
 * Zero gradient overlays, zero invented prices or ratings.
 */
export function DestinationCard({
  destination,
  onPress,
  wishlisted,
  onToggleWishlist,
  compact = false,
}: {
  destination: Destination;
  onPress: () => void;
  wishlisted?: boolean;
  onToggleWishlist?: () => void;
  compact?: boolean;
}) {
  const c = useTheme();
  const uri = destination.images?.find((i) => i.url)?.url;
  const imgHeight = compact ? 156 : 204;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${destination.name}, ${destination.location ?? ''}`}
      onPress={onPress}
      style={({ pressed }) => [
        {
          borderRadius: radius.lg,
          overflow: 'hidden',
          backgroundColor: c.surface,
          borderWidth: 1,
          borderColor: c.border,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
        elevation.card,
      ]}
    >
      <View style={{ height: imgHeight, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
        {uri ? (
          <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={250} cachePolicy="disk" accessibilityIgnoresInvertColors />
        ) : (
          <View style={{ alignItems: 'center', gap: spacing.xs }}>
            <Ionicons name="image-outline" size={28} color={c.textMuted} />
            <AppText variant="caption" muted>Photography pending</AppText>
          </View>
        )}

        {destination.category ? (
          <View style={{ position: 'absolute', top: spacing.md, left: spacing.md }}>
            <Badge label={destination.category} tone={destination.category.toLowerCase() === 'international' ? 'primary' : 'info'} />
          </View>
        ) : null}

        {onToggleWishlist ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            onPress={(e) => { e.stopPropagation?.(); onToggleWishlist(); }}
            hitSlop={8}
            style={{
              position: 'absolute',
              top: spacing.md,
              right: spacing.md,
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: c.surface,
              borderWidth: 1,
              borderColor: c.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={wishlisted ? 'heart' : 'heart-outline'} size={19} color={wishlisted ? c.danger : c.text} />
          </Pressable>
        ) : null}
      </View>

      <View style={{ padding: spacing.lg, gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant={compact ? 'bodyStrong' : 'heading'} color={c.text} numberOfLines={1}>{destination.name}</AppText>
            {destination.location || destination.country ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="location-outline" size={14} color={c.primary} />
                <AppText variant="caption" muted numberOfLines={1}>
                  {[destination.location, destination.country].filter(Boolean).join(', ')}
                </AppText>
              </View>
            ) : null}
          </View>
          {destination.hotelCategory ? <Badge label={destination.hotelCategory} tone="gold" /> : null}
        </View>

        {!compact && destination.description ? (
          <AppText variant="caption" muted numberOfLines={2}>{stripHtml(destination.description)}</AppText>
        ) : null}

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
          <AppText variant="caption" color={c.primary}>View details →</AppText>
          {destination.roomTypes?.length ? (
            <AppText variant="caption" muted>{destination.roomTypes.length} room {destination.roomTypes.length === 1 ? 'type' : 'types'}</AppText>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export function FeaturedDestinationCard({
  destination,
  onPress,
  eyebrow = 'Featured Destination',
  wishlisted,
  onToggleWishlist,
}: {
  destination: Destination;
  onPress: () => void;
  eyebrow?: string;
  wishlisted?: boolean;
  onToggleWishlist?: () => void;
}) {
  const c = useTheme();
  const uri = destination.images?.find((i) => i.url)?.url;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Featured destination ${destination.name}`}
      onPress={onPress}
      style={({ pressed }) => [
        {
          borderRadius: radius.xl,
          overflow: 'hidden',
          backgroundColor: c.surface,
          borderWidth: 1,
          borderColor: c.border,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
        elevation.raised,
      ]}
    >
      <View style={{ height: 224, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
        {uri ? (
          <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={300} cachePolicy="disk" accessibilityIgnoresInvertColors />
        ) : (
          <Ionicons name="image-outline" size={32} color={c.textMuted} />
        )}
        <View style={{ position: 'absolute', top: spacing.md, left: spacing.md }}>
          <Badge label={eyebrow} tone="gold" />
        </View>
        {onToggleWishlist ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            onPress={(e) => { e.stopPropagation?.(); onToggleWishlist(); }}
            hitSlop={8}
            style={{
              position: 'absolute',
              top: spacing.md,
              right: spacing.md,
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: c.surface,
              borderWidth: 1,
              borderColor: c.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={wishlisted ? 'heart' : 'heart-outline'} size={20} color={wishlisted ? c.danger : c.text} />
          </Pressable>
        ) : null}
      </View>
      <View style={{ padding: spacing.lg, gap: spacing.xs }}>
        <AppText variant="title" color={c.text} numberOfLines={1}>{destination.name}</AppText>
        <AppText variant="caption" color={c.primary} numberOfLines={1}>
          {[destination.location, destination.country].filter(Boolean).join(', ')}
        </AppText>
        {destination.description ? (
          <AppText variant="caption" muted numberOfLines={2}>{stripHtml(destination.description)}</AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

export function InterestCategoryCard({
  title,
  subtitle,
  icon,
  selected,
  onPress,
}: {
  title: string;
  subtitle?: string;
  icon: IconName;
  selected?: boolean;
  onPress: () => void;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minWidth: 136,
        padding: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: selected ? c.primary : (pressed ? c.surfaceAlt : c.surface),
        borderWidth: 1,
        borderColor: selected ? c.primary : c.border,
        gap: spacing.xs,
      })}
    >
      <View style={{ width: 36, height: 36, borderRadius: radius.sm, backgroundColor: selected ? 'rgba(255,255,255,0.16)' : c.surfaceSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color={selected ? c.onPrimary : c.primary} />
      </View>
      <AppText variant="label" color={selected ? c.onPrimary : c.text}>{title}</AppText>
      {subtitle ? <AppText variant="caption" color={selected ? c.onHeroMuted : c.textMuted} style={{ fontSize: 12 }}>{subtitle}</AppText> : null}
    </Pressable>
  );
}

export const CategoryCard = InterestCategoryCard;

export function PropertyCard(props: {
  destination: Destination;
  onPress: () => void;
  wishlisted?: boolean;
  onToggleWishlist?: () => void;
}) {
  return <DestinationCard {...props} />;
}

import React from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, PrimaryButton, SecondaryButton } from '@/components/ui';
import { BrandLogo } from '@/components/BrandLogo';
import { useDestinations } from '@/hooks/queries';
import { paths } from '@/navigation/paths';
import { useTheme, spacing, radius, dimensions } from '@/theme';

export default function Welcome() {
  const router = useRouter();
  const c = useTheme();
  const { height } = useWindowDimensions();
  const destinationsQ = useDestinations({ keyword: '', category: '' });
  const firstDest = (destinationsQ.data?.pages[0]?.destinations ?? []).find((d) => d.images?.some((i) => i.url));
  const heroPhoto = firstDest?.images?.find((i) => i.url)?.url;
  const heroHeight = Math.max(280, Math.min(440, Math.round(height * 0.48)));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: spacing.lg,
          justifyContent: 'space-between',
          gap: spacing.xl,
          width: '100%',
          maxWidth: dimensions.maxFormWidth,
          alignSelf: 'center',
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <BrandLogo variant="badge" size={42} />
          <View style={{ flex: 1 }}>
            <AppText variant="eyebrow" color={c.textMuted} style={{ fontSize: 10 }}>
              HAMILTON GARDEN INN & SUITES
            </AppText>
            <AppText variant="label" color={c.text}>Curated Holiday Escapes</AppText>
          </View>
        </View>

        <View
          style={{
            height: heroHeight,
            borderRadius: radius.xl,
            overflow: 'hidden',
            backgroundColor: c.surfaceAlt,
            borderWidth: 1,
            borderColor: c.border,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {heroPhoto ? (
            <>
              <Image
                source={{ uri: heroPhoto }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                transition={300}
                accessibilityIgnoresInvertColors
              />
              {firstDest?.location ? (
                <View
                  style={{
                    position: 'absolute',
                    bottom: spacing.md,
                    left: spacing.md,
                    backgroundColor: c.surface,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: c.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Ionicons name="location-outline" size={14} color={c.primary} />
                  <AppText variant="caption" color={c.text}>
                    {firstDest.name} · {firstDest.location}
                  </AppText>
                </View>
              ) : null}
            </>
          ) : (
            <View style={{ padding: spacing.xl, alignItems: 'center', gap: spacing.sm }}>
              <BrandLogo variant="badge" size={80} />
              <AppText variant="caption" muted style={{ textAlign: 'center' }}>
                Handpicked resorts across India and international getaways
              </AppText>
            </View>
          )}
        </View>

        <View style={{ gap: spacing.sm }}>
          <AppText variant="display" color={c.text} accessibilityRole="header" style={{ fontSize: 32, lineHeight: 39 }}>
            Discover Your Next Escape
          </AppText>
          <AppText muted>
            Explore memorable destinations and plan your next holiday with Hamilton Garden.
          </AppText>
        </View>

        <View style={{ gap: spacing.sm }}>
          <PrimaryButton title="Explore Destinations" icon="compass-outline" onPress={() => router.push(paths.guest)} />
          <SecondaryButton title="Member Login" icon="log-in-outline" onPress={() => router.push(paths.login)} />
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(paths.guest)}
            style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <AppText variant="label" color={c.primary}>Continue as Guest</AppText>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

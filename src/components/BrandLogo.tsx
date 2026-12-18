import React from 'react';
import { Image, View } from 'react-native';
import { AppText } from './ui/index';
import { useTheme } from '@/theme';

export type BrandLogoVariant = 'badge' | 'bare' | 'lockup';

/**
 * Official Hamilton Garden emblem (`assets/images/logo.png`).
 * Preserves the official gold brush emblem & HM monogram without replacement.
 */
export function BrandLogo({
  variant = 'badge',
  size = 44,
  showTagline = false,
  onDark = false,
}: {
  variant?: BrandLogoVariant;
  size?: number;
  showTagline?: boolean;
  onDark?: boolean;
}) {
  const c = useTheme();
  const imgSize = Math.round(size * 0.78);

  const emblem =
    variant === 'bare' ? (
      <Image
        source={require('../../assets/images/logo.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityLabel="Hamilton Garden logo"
      />
    ) : (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.28),
          backgroundColor: onDark ? '#17222D' : c.surface,
          borderWidth: 1,
          borderColor: onDark ? 'rgba(198,163,74,0.55)' : c.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image
          source={require('../../assets/images/logo.png')}
          style={{ width: imgSize, height: imgSize }}
          resizeMode="contain"
          accessibilityLabel="Hamilton Garden logo"
        />
      </View>
    );

  if (variant !== 'lockup') return emblem;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1, minWidth: 0 }}>
      {emblem}
      <View style={{ gap: 1, flexShrink: 1, minWidth: 0 }}>
        <AppText
          variant="heading"
          color={onDark ? '#F4F7FA' : c.text}
          numberOfLines={1}
          style={{ letterSpacing: 0.1, fontSize: 16, lineHeight: 20 }}
        >
          Hamilton Garden
        </AppText>
        {showTagline ? (
          <AppText variant="eyebrow" color={onDark ? c.gold : c.textMuted} numberOfLines={1} style={{ fontSize: 9, lineHeight: 11 }}>
            Inn & Suites
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

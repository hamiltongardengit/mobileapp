import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme, spacing, radius, dimensions, elevation, typeScale, TypeVariant, fonts } from '@/theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

/* ----------------------------------------------------------------- layout */

export function Screen({ children, scroll = true, onRefresh, refreshing, padded = true, constrain = false, edges = ['top', 'left', 'right'] }: {
  children: React.ReactNode; scroll?: boolean; onRefresh?: () => void; refreshing?: boolean; padded?: boolean; constrain?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}) {
  const c = useTheme();
  const inner = padded ? { padding: spacing.lg, gap: spacing.lg } : undefined;
  const content = constrain ? (
    <View style={{ width: '100%', maxWidth: dimensions.maxFormWidth, alignSelf: 'center', gap: spacing.lg }}>
      {children}
    </View>
  ) : children;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={edges}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[{ flexGrow: 1, paddingBottom: spacing.xxl }, inner]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.primary} colors={[c.primary]} /> : undefined}
        >
          {content}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{content}</View>
      )}
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------- text */

export function AppText({ variant = 'body', muted, color, style, children, ...rest }: {
  variant?: TypeVariant; muted?: boolean; color?: string; style?: StyleProp<object>; children: React.ReactNode;
  numberOfLines?: number; accessibilityRole?: 'header' | 'link' | 'alert' | 'text';
}) {
  const c = useTheme();
  const t = typeScale[variant];
  const display = variant === 'display' || variant === 'title' || variant === 'eyebrow';
  const defaultColor = variant === 'eyebrow' ? (muted ? c.textMuted : c.primary) : (muted ? c.textMuted : c.text);
  return (
    <Text
      {...rest}
      maxFontSizeMultiplier={display ? 1.3 : 1.7}
      style={[
        { fontFamily: t.family, fontSize: t.size, lineHeight: t.line, color: color ?? defaultColor },
        variant === 'eyebrow' && { textTransform: 'uppercase', letterSpacing: 1.4 },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/* ---------------------------------------------------------------- actions */

export type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'ghost' | 'success' | 'danger' | 'onDark';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: ButtonVariant;
  icon?: IconName;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

/** Solid, gradient-free button system with 14px radius and 44–52px touch targets. */
export function Button({ title, onPress, loading, disabled, variant = 'primary', icon, size = 'lg', style }: ButtonProps) {
  const c = useTheme();
  const off = disabled || loading;
  const look = {
    primary: { bg: c.cta, fg: c.onCta, border: 'transparent', pressed: c.ctaPressed },
    dark: { bg: c.primaryDeep, fg: '#FFFFFF', border: 'transparent', pressed: c.primary },
    secondary: { bg: c.surface, fg: c.text, border: c.border, pressed: c.surfaceAlt },
    ghost: { bg: 'transparent', fg: c.primary, border: 'transparent', pressed: c.surfaceAlt },
    success: { bg: c.successSolid, fg: '#FFFFFF', border: 'transparent', pressed: c.primaryDeep },
    danger: { bg: c.danger, fg: '#FFFFFF', border: 'transparent', pressed: '#913A3A' },
    onDark: { bg: 'rgba(255,255,255,0.14)', fg: '#FFFFFF', border: 'rgba(255,255,255,0.45)', pressed: 'rgba(255,255,255,0.24)' },
  }[variant];

  const minHeight = size === 'lg' ? dimensions.buttonHeightLg : dimensions.buttonHeightMd;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={() => { void Haptics.selectionAsync(); onPress(); }}
      style={({ pressed }) => [
        styles.button,
        {
          minHeight,
          paddingHorizontal: spacing.xl,
          backgroundColor: pressed ? look.pressed : look.bg,
          borderColor: look.border,
          borderWidth: variant === 'secondary' || variant === 'onDark' ? 1 : 0,
          opacity: off ? 0.5 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={look.fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm }}>
          {icon ? <Ionicons name={icon} size={18} color={look.fg} /> : null}
          <Text maxFontSizeMultiplier={1.4} style={{ color: look.fg, fontSize: size === 'lg' ? 16 : 14, fontFamily: fonts.semibold }}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function PrimaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button {...props} variant="primary" />;
}

export function SecondaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button {...props} variant="secondary" />;
}

export function IconButton({ icon, label, onPress, badge, onDark, active }: {
  icon: IconName; label: string; onPress: () => void; badge?: number; onDark?: boolean; active?: boolean;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={badge ? `${label}, ${badge} unread` : label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => ({
        width: dimensions.touchTargetMin,
        height: dimensions.touchTargetMin,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: onDark
          ? (pressed ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.12)')
          : active
            ? c.surfaceSoft
            : (pressed ? c.surfaceAlt : c.surface),
        borderWidth: 1,
        borderColor: onDark ? 'rgba(255,255,255,0.3)' : active ? c.primary : c.border,
      })}
    >
      <Ionicons name={icon} size={20} color={onDark ? '#FFFFFF' : active ? c.primary : c.text} />
      {badge && badge > 0 ? (
        <View style={{ position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: c.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 10, fontFamily: fonts.bold }}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export function FilterButton({ onPress, active, label = 'Filter destinations' }: {
  onPress: () => void; active?: boolean; label?: string;
}) {
  return <IconButton icon="options-outline" label={label} onPress={onPress} active={active} />;
}

/* ------------------------------------------------------------------ input */

export const TextField = React.forwardRef<React.ComponentRef<typeof TextInput>, TextInputProps & {
  label: string; error?: string; hint?: string; rightIcon?: IconName; onRightIconPress?: () => void; rightIconLabel?: string;
}>(function TextField({ label, error, hint, style, onFocus, onBlur, rightIcon, onRightIconPress, rightIconLabel, ...rest }, ref) {
  const c = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="label" color={c.text}>{label}</AppText>
      <View style={{ position: 'relative', justifyContent: 'center' }}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={c.textMuted}
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          style={[
            styles.input,
            {
              color: c.text,
              backgroundColor: focused ? c.surface : c.surfaceAlt,
              borderColor: error ? c.danger : focused ? c.primary : c.border,
              borderWidth: focused || error ? 1.5 : 1,
              paddingRight: rightIcon ? 46 : spacing.md,
            },
            style,
          ]}
          {...rest}
        />
        {rightIcon ? (
          onRightIconPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={rightIconLabel || 'Input action'}
              onPress={onRightIconPress}
              hitSlop={8}
              style={{ position: 'absolute', right: 12, padding: 4 }}
            >
              <Ionicons name={rightIcon} size={20} color={c.primary} />
            </Pressable>
          ) : (
            <View pointerEvents="none" style={{ position: 'absolute', right: 14 }}>
              <Ionicons name={rightIcon} size={20} color={c.textMuted} />
            </View>
          )
        ) : null}
      </View>
      {error ? <AppText variant="caption" color={c.danger}>{error}</AppText> : hint ? <AppText variant="caption" muted>{hint}</AppText> : null}
    </View>
  );
});

export const FormInput = TextField;

/** Consistent cross-platform switch (no RNW teal thumb). */
export function AppSwitch({
  value,
  onValueChange,
  label,
}: {
  value: boolean;
  onValueChange: (next: boolean) => void;
  label?: string;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => {
        void Haptics.selectionAsync();
        onValueChange(!value);
      }}
      hitSlop={6}
      style={{
        width: 50,
        height: 30,
        borderRadius: 15,
        padding: 3,
        justifyContent: 'center',
        backgroundColor: value ? c.primary : c.border,
      }}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
          alignSelf: value ? 'flex-end' : 'flex-start',
        }}
      />
    </Pressable>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search destinations, resorts or experiences',
  label = 'Search',
  onSubmitEditing,
  onFilterPress,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  onSubmitEditing?: () => void;
  onFilterPress?: () => void;
}) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      <View style={{ flex: 1, position: 'relative', justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 14, zIndex: 1 }}>
          <Ionicons name="search-outline" size={18} color={c.primary} />
        </View>
        <TextInput
          accessibilityLabel={label}
          placeholder={placeholder}
          placeholderTextColor={c.textMuted}
          value={value}
          onChangeText={onChangeText}
          returnKeyType="search"
          onSubmitEditing={onSubmitEditing}
          style={[
            styles.input,
            {
              color: c.text,
              backgroundColor: c.surfaceAlt,
              borderColor: c.border,
              borderWidth: 1,
              paddingLeft: 42,
              paddingRight: value ? 42 : spacing.md,
              borderRadius: radius.md,
            },
          ]}
        />
        {value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => onChangeText('')}
            hitSlop={8}
            style={{ position: 'absolute', right: 12, padding: 4 }}
          >
            <Ionicons name="close-circle" size={18} color={c.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {onFilterPress ? (
        <IconButton icon="options-outline" label="Filter destinations" onPress={onFilterPress} />
      ) : null}
    </View>
  );
}

export const SearchField = SearchBar;

export function FormError({ message }: { message: string | null | undefined }) {
  const c = useTheme();
  if (!message) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', backgroundColor: c.dangerBg, borderColor: c.danger, borderWidth: 1, borderRadius: radius.md, padding: spacing.md }}>
      <Ionicons name="alert-circle" size={18} color={c.danger} style={{ marginTop: 1 }} />
      <View style={{ flex: 1 }}><AppText variant="caption" color={c.danger}>{message}</AppText></View>
    </View>
  );
}

export function FormSuccess({ message }: { message: string | null | undefined }) {
  const c = useTheme();
  if (!message) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', backgroundColor: c.successBg, borderColor: c.success, borderWidth: 1, borderRadius: radius.md, padding: spacing.md }}>
      <Ionicons name="checkmark-circle" size={18} color={c.success} style={{ marginTop: 1 }} />
      <View style={{ flex: 1 }}><AppText variant="caption" color={c.success}>{message}</AppText></View>
    </View>
  );
}

/* ---------------------------------------------------------------- surfaces */

export function Card({ children, style, tone = 'surface' }: {
  children: React.ReactNode; style?: StyleProp<ViewStyle>; tone?: 'surface' | 'alt' | 'soft' | 'warm' | 'success' | 'danger' | 'warning' | 'info';
}) {
  const c = useTheme();
  const bg = {
    surface: c.surface,
    alt: c.surfaceAlt,
    soft: c.surfaceSoft,
    warm: c.surfaceAlt,
    success: c.successBg,
    danger: c.dangerBg,
    warning: c.warningBg,
    info: c.infoBg,
  }[tone];
  const borderColor = {
    surface: c.border,
    alt: c.border,
    soft: c.border,
    warm: c.border,
    success: c.success,
    danger: c.danger,
    warning: c.warning,
    info: c.border,
  }[tone];
  return <View style={[styles.card, { backgroundColor: bg, borderColor }, elevation.card, style]}>{children}</View>;
}

export function SectionHeader({ title, subtitle, action, onAction }: {
  title: string; subtitle?: string; action?: string; onAction?: () => void;
}) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.sm }}>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="heading" color={c.text} accessibilityRole="header">{title}</AppText>
        {subtitle ? <AppText variant="caption" muted>{subtitle}</AppText> : null}
      </View>
      {action && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={10} style={{ minHeight: 32, justifyContent: 'center' }}>
          <AppText variant="label" color={c.primary}>{action}</AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export type BadgeTone = 'neutral' | 'success' | 'danger' | 'warning' | 'info' | 'gold' | 'primary';

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const c = useTheme();
  const map: Record<BadgeTone, [string, string]> = {
    neutral: [c.surfaceAlt, c.textMuted],
    success: [c.successBg, c.success],
    danger: [c.dangerBg, c.danger],
    warning: [c.warningBg, c.warning],
    info: [c.infoBg, c.info],
    gold: [c.gold, c.onGold],
    primary: [c.primary, c.onPrimary],
  };
  const [bg, fg] = map[tone];
  return (
    <View accessible accessibilityLabel={label} style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
      <AppText variant="eyebrow" color={fg}>{label}</AppText>
    </View>
  );
}

export function SettingsRow({ icon, iconBg, iconColor, title, subtitle, onPress, right, danger }: {
  icon?: IconName; iconBg?: string; iconColor?: string; title: string; subtitle?: string; onPress?: () => void; right?: React.ReactNode; danger?: boolean;
}) {
  const c = useTheme();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 54, paddingVertical: 4 }}>
      {icon ? (
        <View style={{ width: 40, height: 40, borderRadius: radius.sm, backgroundColor: danger ? c.dangerBg : (iconBg ?? c.surfaceAlt), alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={20} color={danger ? c.danger : (iconColor ?? c.primary)} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" color={danger ? c.danger : c.text}>{title}</AppText>
        {subtitle ? <AppText variant="caption" muted>{subtitle}</AppText> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={c.textMuted} /> : null)}
    </View>
  );
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress}>{body}</Pressable> : body;
}

export const ListRow = SettingsRow;

export function NotificationItem({
  title,
  message,
  time,
  unread,
  icon = 'notifications-outline',
  onPress,
}: {
  title: string;
  message: string;
  time?: string;
  unread?: boolean;
  icon?: IconName;
  onPress?: () => void;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: pressed ? c.surfaceAlt : (unread ? c.surfaceSoft : c.surface),
        borderWidth: 1,
        borderColor: unread ? c.primary : c.border,
      })}
    >
      <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: unread ? c.primary : c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color={unread ? c.onPrimary : c.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.xs }}>
          <AppText variant="label" color={c.text} style={{ flex: 1 }} numberOfLines={1}>{title}</AppText>
          {unread ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.danger }} /> : null}
        </View>
        <AppText variant="caption" numberOfLines={2}>{message}</AppText>
        {time ? <AppText variant="caption" muted style={{ fontSize: 11 }}>{time}</AppText> : null}
      </View>
    </Pressable>
  );
}

export function Divider() {
  const c = useTheme();
  return <View style={{ height: 1, backgroundColor: c.divider }} />;
}

export function ProgressBar({ value, max, label, barColor, trackColor }: {
  value: number; max: number; label: string; barColor?: string; trackColor?: string;
}) {
  const c = useTheme();
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max, now: Math.min(value, max) }}
      style={{ height: 8, borderRadius: 4, backgroundColor: trackColor ?? c.surfaceSoft, overflow: 'hidden' }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: barColor ?? c.primary, borderRadius: 4 }} />
    </View>
  );
}

/* ----------------------------------------------------------- sheets & modals */

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  const c = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: c.overlay }}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close sheet" />
        <SafeAreaView edges={['bottom']} style={{ backgroundColor: c.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, gap: spacing.md, maxHeight: '85%' }}>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: c.border }} />
          </View>
          {title ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <AppText variant="heading" color={c.text}>{title}</AppText>
              <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} style={{ padding: 4 }}>
                <Ionicons name="close" size={22} color={c.textMuted} />
              </Pressable>
            </View>
          ) : null}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.md }}>
            {children}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

export function ConfirmationDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const c = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl, backgroundColor: c.overlay }}>
        <View style={[{ width: '100%', maxWidth: 400, backgroundColor: c.surface, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md, borderWidth: 1, borderColor: c.border }, elevation.raised]}>
          <AppText variant="heading" color={c.text}>{title}</AppText>
          <AppText muted>{message}</AppText>
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
            <Button title={cancelLabel} variant="secondary" size="md" style={{ flex: 1 }} onPress={onCancel} disabled={loading} />
            <Button title={confirmLabel} variant={destructive ? 'danger' : 'primary'} size="md" style={{ flex: 1 }} onPress={onConfirm} loading={loading} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* ------------------------------------------------------------------ states */

export function Loading({ label }: { label?: string }) {
  const c = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xxl, alignItems: 'center', gap: spacing.md, backgroundColor: c.bg }} accessibilityLiveRegion="polite">
      <ActivityIndicator color={c.primary} size="large" />
      {label ? <AppText muted>{label}</AppText> : null}
    </View>
  );
}

export function LoadingSkeleton({ height = 80, radiusSize = radius.lg }: { height?: number; radiusSize?: number }) {
  const c = useTheme();
  const [opacity] = useState(() => new Animated.Value(0.5));
  useEffect(() => {
    let active = true;
    let loop: Animated.CompositeAnimation | null = null;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!active || reduced) return;
      loop = Animated.loop(Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 750, useNativeDriver: true }),
      ]));
      loop.start();
    });
    return () => {
      active = false;
      loop?.stop();
    };
  }, [opacity]);
  return <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height, borderRadius: radiusSize, backgroundColor: c.border, opacity }} />;
}

export const SkeletonLoader = LoadingSkeleton;
export const Skeleton = LoadingSkeleton;

export function EmptyState({ icon = 'sparkles-outline', title, body, actionLabel, onAction }: {
  icon?: IconName; title: string; body?: string; actionLabel?: string; onAction?: () => void;
}) {
  const c = useTheme();
  return (
    <View style={{ padding: spacing.xxl, alignItems: 'center', gap: spacing.sm }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
        <Ionicons name={icon} size={28} color={c.primary} />
      </View>
      <AppText variant="heading" color={c.text} style={{ textAlign: 'center' }}>{title}</AppText>
      {body ? <AppText muted style={{ textAlign: 'center' }}>{body}</AppText> : null}
      {actionLabel && onAction ? <View style={{ marginTop: spacing.md }}><Button title={actionLabel} size="md" onPress={onAction} /></View> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const c = useTheme();
  return (
    <View style={{ padding: spacing.xl, alignItems: 'center', gap: spacing.md }} accessibilityRole="alert">
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.dangerBg, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="alert-circle-outline" size={24} color={c.danger} />
      </View>
      <AppText color={c.danger} style={{ textAlign: 'center' }}>{message}</AppText>
      {onRetry ? <Button title="Try again" variant="secondary" size="md" onPress={onRetry} /> : null}
    </View>
  );
}

export function OfflineBanner({ visible, message }: { visible: boolean; message: string }) {
  const c = useTheme();
  if (!visible) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ backgroundColor: c.warningBg, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, flexDirection: 'row', gap: spacing.sm, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: c.warning }}>
      <Ionicons name="cloud-offline-outline" size={16} color={c.warning} />
      <AppText variant="caption" color={c.warning}>{message}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: dimensions.inputMinHeight, borderRadius: radius.md, paddingHorizontal: spacing.md, fontSize: 16, fontFamily: fonts.regular },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
});

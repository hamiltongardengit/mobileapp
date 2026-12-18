import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './ui';
import { useTheme, radius, spacing } from '@/theme';
import { nightsBetween, toIsoDate } from '@/features/bookings/stay';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function buildMonthCells(year: number, month: number): (string | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(toIsoDate(new Date(year, month, d)));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/**
 * Custom editorial calendar supporting single-tap check-in & check-out range selection.
 * Adapts to Light & Dark themes and disables past dates cleanly.
 */
export function Calendar({
  checkIn,
  checkOut,
  minDate,
  onSelectRange,
}: {
  checkIn: string;
  checkOut: string;
  minDate?: string;
  onSelectRange: (nextCheckIn: string, nextCheckOut: string) => void;
}) {
  const c = useTheme();
  const todayIso = minDate ?? toIsoDate(new Date());
  const initialRef = checkIn ? new Date(`${checkIn}T00:00:00`) : new Date();
  const [cursor, setCursor] = useState({ year: initialRef.getFullYear(), month: initialRef.getMonth() });

  const cells = useMemo(() => buildMonthCells(cursor.year, cursor.month), [cursor.year, cursor.month]);
  const monthLabel = useMemo(
    () => new Date(cursor.year, cursor.month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
    [cursor.year, cursor.month],
  );

  const prevMonth = () => {
    setCursor((cur) => (cur.month === 0 ? { year: cur.year - 1, month: 11 } : { year: cur.year, month: cur.month - 1 }));
  };

  const nextMonth = () => {
    setCursor((cur) => (cur.month === 11 ? { year: cur.year + 1, month: 0 } : { year: cur.year, month: cur.month + 1 }));
  };

  const handleDayPress = (iso: string) => {
    if (iso < todayIso) return;
    if (!checkIn || (checkIn && checkOut)) {
      onSelectRange(iso, '');
      return;
    }
    if (iso <= checkIn) {
      onSelectRange(iso, '');
      return;
    }
    onSelectRange(checkIn, iso);
  };

  const rows: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }

  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: c.border,
        padding: spacing.md,
        gap: spacing.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          onPress={prevMonth}
          style={{ width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surfaceAlt }}
        >
          <Ionicons name="chevron-back" size={18} color={c.text} />
        </Pressable>
        <AppText variant="heading" color={c.text}>{monthLabel}</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          onPress={nextMonth}
          style={{ width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surfaceAlt }}
        >
          <Ionicons name="chevron-forward" size={18} color={c.text} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row' }}>
        {WEEKDAYS.map((w) => (
          <View key={w} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
            <AppText variant="caption" muted style={{ fontSize: 12 }}>{w}</AppText>
          </View>
        ))}
      </View>

      <View style={{ gap: 4 }}>
        {rows.map((row, rIdx) => (
          <View key={rIdx} style={{ flexDirection: 'row' }}>
            {row.map((iso, cIdx) => {
              if (!iso) return <View key={`empty-${cIdx}`} style={{ flex: 1, height: 42 }} />;
              const disabled = iso < todayIso;
              const isStart = iso === checkIn;
              const isEnd = iso === checkOut;
              const isEdge = isStart || isEnd;
              const inRange = Boolean(checkIn && checkOut && iso > checkIn && iso < checkOut);
              const dayNum = Number(iso.slice(8, 10));

              const hasCompleteRange = Boolean(checkIn && checkOut && checkOut > checkIn);
              return (
                <Pressable
                  key={iso}
                  accessibilityRole="button"
                  accessibilityLabel={iso}
                  accessibilityState={{ disabled, selected: isEdge }}
                  disabled={disabled}
                  onPress={() => handleDayPress(iso)}
                  style={{
                    flex: 1,
                    height: 42,
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    opacity: disabled ? 0.32 : 1,
                  }}
                >
                  {inRange ? (
                    <View pointerEvents="none" style={{ position: 'absolute', top: 2, bottom: 2, left: 0, right: 0, backgroundColor: c.surfaceSoft }} />
                  ) : hasCompleteRange && isStart ? (
                    <View pointerEvents="none" style={{ position: 'absolute', top: 2, bottom: 2, left: '50%', right: 0, backgroundColor: c.surfaceSoft }} />
                  ) : hasCompleteRange && isEnd ? (
                    <View pointerEvents="none" style={{ position: 'absolute', top: 2, bottom: 2, left: 0, right: '50%', backgroundColor: c.surfaceSoft }} />
                  ) : null}

                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 19,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isEdge ? c.primary : 'transparent',
                    }}
                  >
                    <AppText
                      variant={isEdge ? 'label' : 'body'}
                      color={isEdge ? c.onPrimary : inRange ? c.primaryDeep : c.text}
                      style={{ fontSize: 14 }}
                    >
                      {dayNum}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

export function DateRangeSelector({
  checkIn,
  checkOut,
  minDate,
  onSelectRange,
  checkInError,
  checkOutError,
}: {
  checkIn: string;
  checkOut: string;
  minDate?: string;
  onSelectRange: (nextCheckIn: string, nextCheckOut: string) => void;
  checkInError?: string;
  checkOutError?: string;
}) {
  const c = useTheme();
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : null;

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <View style={{ flex: 1, padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surface, borderWidth: 1, borderColor: checkInError ? c.danger : c.border, gap: 2 }}>
          <AppText variant="eyebrow" muted>Check-in</AppText>
          <AppText variant="label" color={checkIn ? c.text : c.textMuted}>{checkIn || 'Select date'}</AppText>
        </View>
        <View style={{ flex: 1, padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surface, borderWidth: 1, borderColor: checkOutError ? c.danger : c.border, gap: 2 }}>
          <AppText variant="eyebrow" muted>Check-out</AppText>
          <AppText variant="label" color={checkOut ? c.text : c.textMuted}>{checkOut || 'Select date'}</AppText>
        </View>
      </View>

      {checkInError ? <AppText variant="caption" color={c.danger}>{checkInError}</AppText> : null}
      {checkOutError ? <AppText variant="caption" color={c.danger}>{checkOutError}</AppText> : null}

      <Calendar checkIn={checkIn} checkOut={checkOut} minDate={minDate} onSelectRange={onSelectRange} />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText variant="caption" muted>
          {nights && nights > 0
            ? `${nights} night${nights > 1 ? 's' : ''} requested (availability checked by MRD)`
            : checkIn
              ? 'Now tap your check-out date'
              : 'Tap a check-in date to begin'}
        </AppText>
        {checkIn || checkOut ? (
          <Pressable onPress={() => onSelectRange('', '')} accessibilityRole="button" hitSlop={8}>
            <AppText variant="caption" color={c.primary}>Reset dates</AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

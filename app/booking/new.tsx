import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import * as Crypto from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import {
  AppSwitch,
  AppText,
  Badge,
  Button,
  Card,
  Divider,
  FormError,
  Loading,
  PrimaryButton,
  ProgressBar,
  Screen,
  SecondaryButton,
  TextField,
} from '@/components/ui';
import { DateRangeSelector } from '@/components/Calendar';
import { useDestinations, usePolicy } from '@/hooks/queries';
import { bookingsApi, AppError } from '@/services/api';
import { qk } from '@/services/api/queryKeys';
import { paths } from '@/navigation/paths';
import { nightsBetween, toIsoDate, validateStayInput } from '@/features/bookings/stay';
import { useTheme, radius, spacing } from '@/theme';

type QueryType = 'Stay Only' | 'Stay + Flight' | 'Flight Only';
type MealType = 'breakfast' | 'lunch' | 'dinner';

const STEP_LABELS = [
  'Destination',
  'Dates',
  'Guests & Rooms',
  'Preferences',
  'Review',
] as const;

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.xs }}>
      <AppText variant="bodyStrong">{label}</AppText>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          disabled={value <= min}
          onPress={() => onChange(Math.max(min, value - 1))}
          style={{
            width: 44,
            height: 44,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: c.border,
            backgroundColor: c.surfaceAlt,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: value <= min ? 0.4 : 1,
          }}
        >
          <Ionicons name="remove" size={18} color={c.text} />
        </Pressable>
        <AppText variant="heading" style={{ minWidth: 28, textAlign: 'center' }}>{value}</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          disabled={value >= max}
          onPress={() => onChange(Math.min(max, value + 1))}
          style={{
            width: 44,
            height: 44,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: c.border,
            backgroundColor: c.surfaceAlt,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: value >= max ? 0.4 : 1,
          }}
        >
          <Ionicons name="add" size={18} color={c.text} />
        </Pressable>
      </View>
    </View>
  );
}

export default function NewBooking() {
  const params = useLocalSearchParams<{ destination?: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const c = useTheme();
  const policy = usePolicy();
  const destList = useDestinations({ keyword: '', category: '' });
  const today = toIsoDate(new Date());

  const [step, setStep] = useState(1);
  const [queryType, setQueryType] = useState<QueryType>('Stay Only');
  const [destination, setDestination] = useState(params.destination ?? '');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);

  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [tripType, setTripType] = useState<'One Way' | 'Round Trip'>('Round Trip');
  const [cabinClass, setCabinClass] = useState('Economy');

  const [mealsRequired, setMealsRequired] = useState(false);
  const [selectedMeals, setSelectedMeals] = useState<MealType[]>(['breakfast']);
  const [dietary, setDietary] = useState('');
  const [notes, setNotes] = useState('');
  const [justification, setJustification] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{ reference: string; workflowStatus: string } | null>(null);

  const idempotencyKey = useRef(Crypto.randomUUID());
  const quickDestinations = useMemo(
    () => (destList.data?.pages[0]?.destinations ?? []).slice(0, 8),
    [destList.data],
  );

  if (policy.isLoading) return <Loading />;
  const p = policy.data;
  const isFlightOnly = queryType === 'Flight Only';
  const includeFlight = queryType !== 'Stay Only';
  const nights = nightsBetween(checkIn, checkOut);
  const overAllowance = typeof p?.remainingNights === 'number' && typeof nights === 'number' && nights > p.remainingNights;
  const needsReview = !isFlightOnly && !!(overAllowance || (p?.reviewFromNights && nights && nights >= p.reviewFromNights));
  const guestLabel = `${adults} Adult${adults > 1 ? 's' : ''}${children > 0 ? `, ${children} Child${children > 1 ? 'ren' : ''}` : ''}`;

  if (confirmed) {
    return (
      <Screen>
        <Card tone="success" style={{ gap: spacing.md }}>
          <Badge label={confirmed.workflowStatus} tone="success" />
          <AppText variant="title" color={c.success} accessibilityRole="header">
            Request Submitted
          </AppText>
          <AppText variant="heading">Reference: {confirmed.reference}</AppText>
          <AppText muted>
            Your booking request has been logged with our Member Relations Desk. A request is not a confirmed reservation until availability is verified by the resort.
          </AppText>
          <Divider />
          <AppText variant="caption" muted>
            Next step: Track live MRD review and availability check progress in My Trips.
          </AppText>
          <PrimaryButton title="View My Trips" icon="briefcase-outline" onPress={() => router.replace(paths.tabs.bookings)} />
        </Card>
      </Screen>
    );
  }

  const toggleMeal = (m: MealType) => {
    setSelectedMeals((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  const validateStep = (targetStep: number): boolean => {
    const v: Record<string, string> = {};
    if (targetStep === 1) {
      if (!isFlightOnly && !destination.trim()) v.destination = 'Choose or enter a destination';
      if (includeFlight && !fromCity.trim()) v.fromCity = 'Enter your departure city';
      if (isFlightOnly && !toCity.trim()) v.toCity = 'Enter your destination city';
    }
    if (targetStep === 2) {
      if (isFlightOnly) {
        if (!checkIn) v.checkIn = 'Choose a departure date';
        if (tripType === 'Round Trip' && (!checkOut || checkOut <= checkIn)) v.checkOut = 'Choose a return date after departure';
      } else {
        const stayErrs = validateStayInput(
          { destination: destination || 'Destination', checkIn, checkOut, today },
          { minimumNights: p?.minimumNights, maximumNights: p?.maximumNights },
        );
        if (stayErrs.checkIn) v.checkIn = stayErrs.checkIn;
        if (stayErrs.checkOut) v.checkOut = stayErrs.checkOut;
      }
    }
    if (targetStep === 4) {
      if (overAllowance && !justification.trim()) {
        v.justification = 'Please explain why you are requesting nights beyond your remaining allowance';
      }
    }
    setErrors(v);
    return Object.keys(v).length === 0;
  };

  const goNext = () => {
    if (validateStep(step)) {
      setServerError(null);
      setStep((s) => Math.min(5, s + 1));
    }
  };

  const submit = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(4)) return;
    setSubmitting(true);
    setServerError(null);
    try {
      const r = await bookingsApi.submitBooking({
        queryType,
        destination: isFlightOnly ? `${fromCity.trim()} → ${toCity.trim()}` : destination.trim(),
        checkInDate: checkIn,
        checkOutDate: checkOut || checkIn,
        guests: guestLabel,
        rooms: isFlightOnly ? 0 : rooms,
        includeFlight,
        ...(includeFlight ? {
          flightDetails: {
            tripType,
            fromCity: fromCity.trim(),
            toCity: (toCity || destination).trim(),
            departureDate: checkIn,
            returnDate: tripType === 'Round Trip' ? (checkOut || checkIn) : '',
            cabinClass,
            passengers: guestLabel,
          },
        } : {}),
        ...(!isFlightOnly && mealsRequired ? {
          mealPreferences: {
            mealsRequired: true,
            selectedMeals,
            dietaryRequirements: dietary.trim() || undefined,
          },
        } : {}),
        specialRequests: notes.trim() || undefined,
        approvalJustification: justification.trim() || undefined,
      }, idempotencyKey.current);

      void qc.invalidateQueries({ queryKey: qk.bookings.all() });
      void qc.invalidateQueries({ queryKey: qk.policy() });
      void qc.invalidateQueries({ queryKey: qk.conversations.all() });
      setConfirmed({
        reference: r.queryReference ?? 'Pending',
        workflowStatus: r.workflowStatus ?? 'Submitted',
      });
    } catch (e) {
      setServerError(e instanceof AppError ? e.message : 'Could not submit your request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen constrain>
      {/* Progress */}
      <View style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText variant="eyebrow">Step {step} of 5 · {STEP_LABELS[step - 1]}</AppText>
          {p ? (
            <Badge
              label={p.eligible === false ? 'Inactive' : `${p.remainingNights ?? '—'} nights left`}
              tone={p.eligible === false ? 'danger' : 'info'}
            />
          ) : null}
        </View>
        <ProgressBar value={step} max={5} label={`Step ${step} of 5`} barColor={c.primary} trackColor={c.surfaceSoft} />
      </View>

      {p?.eligible === false ? (
        <Card tone="danger">
          <AppText variant="label" color={c.danger}>Membership not eligible</AppText>
          <AppText variant="caption" muted>Your membership is not currently eligible for new stay requests. Contact Concierge for assistance.</AppText>
        </Card>
      ) : null}

      {/* Step 1: Destination / Property & Mode */}
      {step === 1 ? (
        <Card style={{ gap: spacing.md }}>
          <AppText variant="heading">Where would you like to go?</AppText>
          <View style={{ flexDirection: 'row', gap: spacing.xs }}>
            {(['Stay Only', 'Stay + Flight', 'Flight Only'] as QueryType[]).map((qt) => {
              const on = queryType === qt;
              return (
                <Pressable
                  key={qt}
                  onPress={() => setQueryType(qt)}
                  style={{
                    flex: 1,
                    minHeight: 42,
                    borderRadius: radius.md,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: on ? c.primary : c.surfaceAlt,
                    borderWidth: 1,
                    borderColor: on ? c.primary : c.border,
                  }}
                >
                  <AppText variant="caption" color={on ? c.onPrimary : c.text}>{qt}</AppText>
                </Pressable>
              );
            })}
          </View>

          {!isFlightOnly ? (
            <>
              <TextField
                label="Destination or resort"
                placeholder="e.g. Goa, Manali, Dubai"
                value={destination}
                onChangeText={setDestination}
                error={errors.destination}
              />
              {quickDestinations.length > 0 ? (
                <View style={{ gap: spacing.xs }}>
                  <AppText variant="caption" muted>Or select from catalog:</AppText>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
                    {quickDestinations.map((d) => {
                      const active = destination.trim().toLowerCase() === d.name.toLowerCase();
                      return (
                        <Pressable
                          key={d._id}
                          onPress={() => setDestination(d.name)}
                          style={{
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            borderRadius: radius.md,
                            backgroundColor: active ? c.primary : c.surfaceAlt,
                            borderWidth: 1,
                            borderColor: active ? c.primary : c.border,
                          }}
                        >
                          <AppText variant="caption" color={active ? c.onPrimary : c.text}>{d.name}</AppText>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}
            </>
          ) : null}

          {includeFlight ? (
            <View style={{ gap: spacing.sm }}>
              <Divider />
              <AppText variant="label">Flight route</AppText>
              <View style={{ flexDirection: 'row', gap: spacing.xs }}>
                {(['Round Trip', 'One Way'] as const).map((tt) => (
                  <Button
                    key={tt}
                    title={tt}
                    variant={tripType === tt ? 'primary' : 'secondary'}
                    size="md"
                    style={{ flex: 1 }}
                    onPress={() => setTripType(tt)}
                  />
                ))}
              </View>
              <TextField label="From city" placeholder="e.g. New Delhi" value={fromCity} onChangeText={setFromCity} error={errors.fromCity} />
              {isFlightOnly ? (
                <TextField label="To city" placeholder="e.g. Goa" value={toCity} onChangeText={setToCity} error={errors.toCity} />
              ) : null}
            </View>
          ) : null}
        </Card>
      ) : null}

      {/* Step 2: Custom Calendar Date Selection */}
      {step === 2 ? (
        <View style={{ gap: spacing.md }}>
          <AppText variant="heading">Select your preferred dates</AppText>
          <DateRangeSelector
            checkIn={checkIn}
            checkOut={checkOut}
            minDate={today}
            onSelectRange={(ci, co) => { setCheckIn(ci); setCheckOut(co); setErrors({}); }}
            checkInError={errors.checkIn}
            checkOutError={errors.checkOut}
          />
          {p?.minimumNights && p?.maximumNights ? (
            <AppText variant="caption" muted>
              Package stay limits: {p.minimumNights} to {p.maximumNights} nights. Date selection submits a request; availability is verified by MRD.
            </AppText>
          ) : null}
        </View>
      ) : null}

      {/* Step 3: Adults, Children & Rooms */}
      {step === 3 ? (
        <Card style={{ gap: spacing.sm }}>
          <AppText variant="heading">Who is travelling?</AppText>
          <Stepper label="Adults" value={adults} min={1} max={12} onChange={setAdults} />
          <Divider />
          <Stepper label="Children" value={children} min={0} max={8} onChange={setChildren} />
          {!isFlightOnly ? (
            <>
              <Divider />
              <Stepper label="Rooms" value={rooms} min={1} max={10} onChange={setRooms} />
            </>
          ) : null}
        </Card>
      ) : null}

      {/* Step 4: Preferences & Special Requests */}
      {step === 4 ? (
        <View style={{ gap: spacing.md }}>
          {includeFlight ? (
            <Card style={{ gap: spacing.sm }}>
              <AppText variant="label">Preferred cabin class</AppText>
              <View style={{ flexDirection: 'row', gap: spacing.xs }}>
                {['Economy', 'Premium Economy', 'Business'].map((cab) => (
                  <Button
                    key={cab}
                    title={cab}
                    variant={cabinClass === cab ? 'primary' : 'secondary'}
                    size="md"
                    style={{ flex: 1 }}
                    onPress={() => setCabinClass(cab)}
                  />
                ))}
              </View>
            </Card>
          ) : null}

          {!isFlightOnly ? (
            <Card style={{ gap: spacing.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <AppText variant="label">Meal plan preferences</AppText>
                  <AppText variant="caption" muted>Request breakfast, lunch, or dinner</AppText>
                </View>
                <AppSwitch label="Meal plan preferences" value={mealsRequired} onValueChange={setMealsRequired} />
              </View>
              {mealsRequired ? (
                <>
                  <View style={{ flexDirection: 'row', gap: spacing.xs }}>
                    {(['breakfast', 'lunch', 'dinner'] as MealType[]).map((m) => {
                      const on = selectedMeals.includes(m);
                      return (
                        <Pressable
                          key={m}
                          onPress={() => toggleMeal(m)}
                          style={{
                            flex: 1,
                            paddingVertical: 9,
                            borderRadius: radius.md,
                            alignItems: 'center',
                            backgroundColor: on ? c.surfaceSoft : c.surfaceAlt,
                            borderWidth: 1,
                            borderColor: on ? c.primary : c.border,
                          }}
                        >
                          <AppText variant="caption" color={on ? c.primary : c.textMuted} style={{ textTransform: 'capitalize' }}>{m}</AppText>
                        </Pressable>
                      );
                    })}
                  </View>
                  <TextField label="Dietary notes (optional)" placeholder="Vegetarian, Jain, allergies..." value={dietary} onChangeText={setDietary} />
                </>
              ) : null}
            </Card>
          ) : null}

          <Card style={{ gap: spacing.md }}>
            <TextField
              label="Special requests (optional)"
              placeholder="Bed preference, celebration, accessibility needs..."
              multiline
              style={{ minHeight: 90, textAlignVertical: 'top', paddingTop: 12 }}
              value={notes}
              onChangeText={setNotes}
            />
            {needsReview ? (
              <Card tone="warning" style={{ gap: spacing.xs }}>
                <AppText variant="caption" color={c.warning}>
                  Stays of {p?.reviewFromNights ?? 3}+ nights or beyond remaining nights require MRD review.
                </AppText>
                <TextField
                  label={overAllowance ? 'Justification (required)' : 'Reason for longer stay (optional)'}
                  multiline
                  style={{ minHeight: 80, textAlignVertical: 'top', paddingTop: 12 }}
                  value={justification}
                  onChangeText={setJustification}
                  error={errors.justification}
                />
              </Card>
            ) : null}
          </Card>
        </View>
      ) : null}

      {/* Step 5: Review & Submit */}
      {step === 5 ? (
        <View style={{ gap: spacing.md }}>
          <Card style={{ gap: spacing.sm }}>
            <AppText variant="heading">Review booking request</AppText>
            <Divider />
            <AppText variant="caption" muted>Type</AppText>
            <AppText variant="bodyStrong">{queryType}</AppText>
            <AppText variant="caption" muted>Destination</AppText>
            <AppText variant="bodyStrong">{isFlightOnly ? `${fromCity} → ${toCity}` : destination}</AppText>
            <AppText variant="caption" muted>Dates</AppText>
            <AppText variant="bodyStrong">
              {checkIn} → {checkOut || checkIn}{!isFlightOnly && nights ? ` (${nights} night${nights > 1 ? 's' : ''})` : ''}
            </AppText>
            <AppText variant="caption" muted>Guests & Rooms</AppText>
            <AppText variant="bodyStrong">{guestLabel}{!isFlightOnly ? ` · ${rooms} room${rooms > 1 ? 's' : ''}` : ''}</AppText>
            {mealsRequired ? (
              <>
                <AppText variant="caption" muted>Meals</AppText>
                <AppText variant="bodyStrong">{selectedMeals.join(', ') || 'Requested'}</AppText>
              </>
            ) : null}
            {notes.trim() ? (
              <>
                <AppText variant="caption" muted>Special requests</AppText>
                <AppText>{notes.trim()}</AppText>
              </>
            ) : null}
          </Card>

          <Card tone="info">
            <AppText variant="caption" color={c.info}>
              Submitting this form creates a stay request for our Member Relations Desk. It is not a confirmed reservation until availability is verified and confirmed.
            </AppText>
          </Card>

          <FormError message={serverError} />
        </View>
      ) : null}

      {/* Step Controls */}
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {step > 1 ? (
          <SecondaryButton title="Back" size="lg" style={{ flex: 1 }} onPress={() => setStep((s) => Math.max(1, s - 1))} disabled={submitting} />
        ) : null}
        {step < 5 ? (
          <PrimaryButton title="Continue" icon="arrow-forward" size="lg" style={{ flex: 1 }} onPress={goNext} />
        ) : (
          <PrimaryButton
            title="Submit Request"
            icon="paper-plane-outline"
            size="lg"
            style={{ flex: 1 }}
            onPress={() => void submit()}
            loading={submitting}
            disabled={p?.eligible === false}
          />
        )}
      </View>
    </Screen>
  );
}

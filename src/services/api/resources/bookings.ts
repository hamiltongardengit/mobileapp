import { call } from '../request';
import { apiRoutes } from '../routes';
import { bookingsResponse, submitBookingResponse } from '@/schemas/api';

export interface BookingRequestInput {
  queryType?: 'Stay Only' | 'Stay + Flight' | 'Flight Only';
  destination: string;
  checkInDate: string;
  checkOutDate: string;
  guests: string;
  rooms: number;
  includeFlight?: boolean;
  flightDetails?: {
    tripType: 'One Way' | 'Round Trip';
    fromCity: string;
    toCity: string;
    departureDate: string;
    returnDate?: string;
    cabinClass?: string;
    passengers?: string;
    flightNotes?: string;
  };
  mealPreferences?: {
    mealsRequired: boolean;
    selectedMeals?: ('breakfast' | 'lunch' | 'dinner')[];
    dietaryRequirements?: string;
  };
  specialRequests?: string;
  approvalJustification?: string;
}

export const getMyBookings = async (signal?: AbortSignal) => (await call(apiRoutes.bookings.list, bookingsResponse, { signal })).queries;

/** `idempotencyKey` is reused on retry so the backend de-duplicates a double submit. */
export const submitBooking = (input: BookingRequestInput, idempotencyKey: string) =>
  call(apiRoutes.bookings.create, submitBookingResponse, {
    body: { queryType: input.queryType ?? 'Stay Only', ...input },
    headers: { 'Idempotency-Key': idempotencyKey },
  });

/**
 * Client-side form hints only. The backend (`validateMemberStayRequest`) is authoritative for
 * eligibility, quota and approval; nothing here decides entitlement.
 */
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export const toIsoDate = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function nightsBetween(checkIn: string, checkOut: string): number | null {
  if (!ISO.test(checkIn) || !ISO.test(checkOut)) return null;
  const a = Date.parse(`${checkIn}T00:00:00Z`);
  const b = Date.parse(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86_400_000);
}

export interface StayLimits { minimumNights?: number; maximumNights?: number }

export function validateStayInput(i: { destination: string; checkIn: string; checkOut: string; today: string }, limits: StayLimits = {}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!i.destination.trim()) errors.destination = 'Enter a destination';
  if (!i.checkIn) errors.checkIn = 'Choose a check-in date';
  else if (i.checkIn < i.today) errors.checkIn = 'Check-in cannot be in the past';
  if (!i.checkOut) errors.checkOut = 'Choose a check-out date';
  const n = nightsBetween(i.checkIn, i.checkOut);
  if (i.checkIn && i.checkOut) {
    if (n === null || n < 1) errors.checkOut = 'Check-out must be after check-in';
    else if (limits.minimumNights && n < limits.minimumNights) errors.checkOut = `Minimum stay is ${limits.minimumNights} night${limits.minimumNights > 1 ? 's' : ''}`;
    else if (limits.maximumNights && n > limits.maximumNights) errors.checkOut = `Maximum stay is ${limits.maximumNights} nights`;
  }
  return errors;
}

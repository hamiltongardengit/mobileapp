import { nightsBetween, toIsoDate, validateStayInput } from '@/features/bookings/stay';

const base = { destination: 'Goa', checkIn: '2027-01-10', checkOut: '2027-01-12', today: '2026-12-07' };

describe('stay helpers', () => {
  it('counts nights', () => expect(nightsBetween('2027-01-10', '2027-01-12')).toBe(2));
  it('counts across DST-style boundaries and month ends', () => expect(nightsBetween('2027-02-27', '2027-03-02')).toBe(3));
  it('rejects malformed dates', () => expect(nightsBetween('10/01/2027', '2027-01-12')).toBeNull());
  it('formats local dates without timezone shift', () => expect(toIsoDate(new Date(2027, 0, 5))).toBe('2027-01-05'));

  it('accepts a valid stay', () => expect(validateStayInput(base)).toEqual({}));
  it('requires a destination', () => expect(validateStayInput({ ...base, destination: ' ' }).destination).toBeTruthy());
  it('rejects past check-in', () => expect(validateStayInput({ ...base, checkIn: '2026-12-01' }).checkIn).toMatch(/past/));
  it('rejects check-out on or before check-in', () => {
    expect(validateStayInput({ ...base, checkOut: '2027-01-10' }).checkOut).toMatch(/after/);
    expect(validateStayInput({ ...base, checkOut: '2027-01-09' }).checkOut).toMatch(/after/);
  });
  it('applies server-provided limits', () => {
    expect(validateStayInput(base, { minimumNights: 3 }).checkOut).toMatch(/Minimum/);
    expect(validateStayInput({ ...base, checkOut: '2027-01-20' }, { maximumNights: 3 }).checkOut).toMatch(/Maximum/);
  });
});

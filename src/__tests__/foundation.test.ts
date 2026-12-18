import { parseEnv } from '@/config/env';
import { adaptBookingStatus } from '@/features/bookings/statusAdapter';
import { parseLoginResponse } from '@/features/auth/loginResponse';
import { toAppError } from '@/services/api/errors';
import { createApiClient } from '@/services/api/client';

describe('env', () => {
  it('normalises url', () => expect(parseEnv({ EXPO_PUBLIC_API_URL: 'https://a.com/api/v1', EXPO_PUBLIC_APP_ENV: 'staging' }).apiUrl).toBe('https://a.com/api/v1/'));
  it('rejects http in production', () => expect(() => parseEnv({ EXPO_PUBLIC_API_URL: 'http://a.com', EXPO_PUBLIC_APP_ENV: 'production' })).toThrow());
  it('rejects missing', () => expect(() => parseEnv({})).toThrow());
});

describe('status adapter', () => {
  it.each([
    ['Submitted', 'submitted'], ['Pending MRD Review', 'inReview'], ['Availability Check', 'inReview'], ['Approved', 'approved'],
    ['Confirmed', 'confirmed'], ['Completed', 'completed'], ['Rejected', 'rejected'], ['Cancelled', 'cancelled'], ['Mystery', 'unknown'],
  ])('workflowStatus %s -> %s', (raw, out) => {
    expect(adaptBookingStatus({ workflowStatus: raw }).status).toBe(out);
  });
  it.each([['Received', 'submitted'], ['Working', 'inReview'], ['Success', 'confirmed'], ['Failed', 'rejected']])('legacy %s -> %s', (raw, out) => {
    expect(adaptBookingStatus({ status: raw }).status).toBe(out);
  });
  it('prefers workflowStatus over legacy status', () => {
    expect(adaptBookingStatus({ workflowStatus: 'Pending MRD Review', status: 'Received' }).status).toBe('inReview');
  });
  it('keeps raw text for unknown values', () => expect(adaptBookingStatus({ workflowStatus: 'Mystery' }).raw).toBe('Mystery'));
  it('handles empty input', () => expect(adaptBookingStatus({}).status).toBe('unknown'));
});

describe('login response', () => {
  it('otp via requiresOtp', () => expect(parseLoginResponse({ success: true, requiresOtp: true, userId: 'u1' })).toEqual({ kind: 'otp', userId: 'u1' }));
  it('otp via otpRequired', () => expect(parseLoginResponse({ success: true, otpRequired: true, userId: 'u1' })).toEqual({ kind: 'otp', userId: 'u1' }));
  it('otp via requireOtp', () => expect(parseLoginResponse({ requireOtp: true, userId: 'u1' }).kind).toBe('otp'));
  it('session', () => expect(parseLoginResponse({ token: 't', user: { _id: '1' } }).kind).toBe('session'));
  it('garbage throws', () => expect(() => parseLoginResponse({})).toThrow());
});

describe('errors', () => {
  it('maps network', () => expect(toAppError({ message: 'x' }).kind).toBe('network'));
  it('maps 401', () => expect(toAppError({ response: { status: 401 } }).kind).toBe('auth'));
  it('maps 429', () => expect(toAppError({ response: { status: 429 } }).kind).toBe('rateLimited'));
});

describe('single-flight refresh', () => {
  it('refreshes once for concurrent 401s and retries both', async () => {
    let refreshCalls = 0;
    let token = 'old';
    const client = createApiClient('http://x/', {
      getAccessToken: async () => token,
      refresh: async () => { refreshCalls++; await new Promise((r) => setTimeout(r, 20)); token = 'new'; return 'new'; },
      onSessionExpired: () => { throw new Error('should not expire'); },
    });
    client.defaults.adapter = async (config: any) => {
      const auth = config.headers.get('Authorization');
      if (auth === 'Bearer old') {
        const err: any = new Error('401'); err.config = config; err.response = { status: 401, data: {}, config };
        throw err;
      }
      return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
    };
    const [a, b] = await Promise.all([client.get('a'), client.get('b')]);
    expect(a.data.ok && b.data.ok).toBe(true);
    expect(refreshCalls).toBe(1);
  });
});

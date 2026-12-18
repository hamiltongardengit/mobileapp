import { z } from 'zod';
import { apiRoutes } from '@/services/api/routes';
import { call, callVoid } from '@/services/api/request';
import { AppError } from '@/services/api/errors';

const request = jest.fn();
// ts-jest hoists jest.mock above the imports at runtime.
jest.mock('@/services/api/instance', () => ({ api: { request: (...a: unknown[]) => request(...a) } }));

const schema = z.object({ ok: z.boolean() });

describe('call()', () => {
  beforeEach(() => { request.mockReset(); jest.spyOn(console, 'warn').mockImplementation(() => undefined); });

  it('returns validated data and forwards method, path, body, params and abort signal', async () => {
    request.mockResolvedValue({ data: { ok: true } });
    const ctrl = new AbortController();
    const out = await call(apiRoutes.bookings.create, schema, { body: { a: 1 }, params: { p: 1 }, headers: { 'Idempotency-Key': 'k' }, signal: ctrl.signal });
    expect(out).toEqual({ ok: true });
    expect(request).toHaveBeenCalledWith({ method: 'POST', url: 'destination-booking-query', data: { a: 1 }, params: { p: 1 }, headers: { 'Idempotency-Key': 'k' }, signal: ctrl.signal });
  });

  it('turns a response that breaks the contract into a "contract" AppError without leaking the body', async () => {
    request.mockResolvedValue({ data: { ok: 'secret-member-data' } });
    const err = await call(apiRoutes.member.policy, schema).catch((e) => e);
    expect(err).toBeInstanceOf(AppError);
    expect(err.kind).toBe('contract');
    expect(err.message).not.toMatch(/secret/);
    expect(JSON.stringify((console.warn as jest.Mock).mock.calls)).not.toMatch(/secret/);
  });

  it('maps transport errors to AppError', async () => {
    request.mockRejectedValue({ message: 'Network Error' });
    await expect(call(apiRoutes.member.policy, schema)).rejects.toMatchObject({ kind: 'network' });
    request.mockRejectedValue({ response: { status: 403, data: { message: 'nope' } } });
    await expect(call(apiRoutes.member.policy, schema)).rejects.toMatchObject({ kind: 'forbidden', message: 'nope' });
  });

  it('callVoid ignores the body but still maps errors', async () => {
    request.mockResolvedValue({ data: 'whatever' });
    await expect(callVoid(apiRoutes.auth.logout)).resolves.toBeUndefined();
    request.mockRejectedValue({ response: { status: 500, data: {} } });
    await expect(callVoid(apiRoutes.auth.logout)).rejects.toMatchObject({ kind: 'server' });
  });
});

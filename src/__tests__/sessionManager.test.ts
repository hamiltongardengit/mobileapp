import { SessionManager, StoredSession } from '@/services/auth/sessionManager';
import { AppError } from '@/services/api/errors';

const mem = () => {
  let s: StoredSession | null = null;
  return { load: async () => s, save: async (v: StoredSession) => { s = v; }, clear: async () => { s = null; }, peek: () => s };
};
const pair = (n: string, ttl = 900) => ({ accessToken: `a-${n}`, refreshToken: `r-${n}`, accessTokenExpiresIn: ttl });

describe('SessionManager', () => {
  it('returns the cached access token while it is fresh', async () => {
    const refresh = jest.fn();
    const m = new SessionManager(mem(), { refresh }, () => 0);
    await m.start(pair('1'));
    expect(await m.getAccessToken()).toBe('a-1');
    expect(refresh).not.toHaveBeenCalled();
  });

  it('refreshes proactively near expiry and persists the rotated pair', async () => {
    let t = 0;
    const store = mem();
    const refresh = jest.fn().mockResolvedValue(pair('2'));
    const m = new SessionManager(store, { refresh }, () => t);
    await m.start(pair('1', 60));
    t = 40_000; // 20s left < 30s skew
    expect(await m.getAccessToken()).toBe('a-2');
    expect(refresh).toHaveBeenCalledWith('r-1');
    expect(store.peek()?.refreshToken).toBe('r-2');
  });

  it('runs one refresh for many concurrent callers', async () => {
    const refresh = jest.fn().mockImplementation(() => new Promise((r) => setTimeout(() => r(pair('2')), 10)));
    const m = new SessionManager(mem(), { refresh }, () => 0);
    await m.start(pair('1'));
    const out = await Promise.all([m.refresh(), m.refresh(), m.refresh()]);
    expect(out).toEqual(['a-2', 'a-2', 'a-2']);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('ends the session when the server rejects the refresh token', async () => {
    const store = mem();
    const m = new SessionManager(store, { refresh: jest.fn().mockRejectedValue(new AppError('auth', 'no', 401)) }, () => 0);
    await m.start(pair('1'));
    expect(await m.refresh()).toBeNull();
    expect(m.hasSession()).toBe(false);
    expect(store.peek()).toBeNull();
  });

  it('keeps the session on network failure', async () => {
    const store = mem();
    const m = new SessionManager(store, { refresh: jest.fn().mockRejectedValue(new AppError('network', 'offline')) }, () => 0);
    await m.start(pair('1'));
    await expect(m.refresh()).rejects.toMatchObject({ kind: 'network' });
    expect(m.hasSession()).toBe(true);
    expect(store.peek()?.refreshToken).toBe('r-1');
  });

  it('restores a saved session after a cold start', async () => {
    const store = mem();
    await new SessionManager(store, { refresh: jest.fn() }, () => 0).start(pair('1'));
    const m2 = new SessionManager(store, { refresh: jest.fn() }, () => 0);
    expect(await m2.restore()).toBe(true);
    expect(m2.getRefreshToken()).toBe('r-1');
  });

  it('clear removes everything', async () => {
    const store = mem();
    const m = new SessionManager(store, { refresh: jest.fn() }, () => 0);
    await m.start(pair('1'));
    await m.clear();
    expect(store.peek()).toBeNull();
    expect(await m.getAccessToken()).toBeNull();
  });
});

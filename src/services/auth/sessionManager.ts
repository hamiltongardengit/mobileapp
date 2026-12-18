import type { TokenProvider } from '@/services/api/client';
import { AppError } from '@/services/api/errors';

export interface StoredSession { accessToken: string; refreshToken?: string; accessExpiresAt: number }
export interface SessionStorage {
  load(): Promise<StoredSession | null>;
  save(s: StoredSession): Promise<void>;
  clear(): Promise<void>;
}
export interface RefreshApi {
  refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken?: string; accessTokenExpiresIn: number }>;
}

const SKEW_MS = 30_000;
const DEFAULT_TTL_SEC = 7 * 24 * 60 * 60;

/** Extracts JWT `exp` (in seconds) if present without requiring a Buffer polyfill. */
export function jwtExpiresInSeconds(token: string, nowMs = Date.now()): number {
  try {
    const part = token.split('.')[1];
    if (!part || typeof atob !== 'function') return DEFAULT_TTL_SEC;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
    const payload = JSON.parse(atob(base64)) as { exp?: number };
    if (typeof payload.exp === 'number') {
      return Math.max(0, Math.floor(payload.exp - nowMs / 1000));
    }
  } catch {
    /* ignore malformed JWT payload */
  }
  return DEFAULT_TTL_SEC;
}

/**
 * Owns the member's tokens. Access token lives in memory and is persisted in secure storage.
 * Supports both single-JWT sessions (HamiltonServer-v2) and rotated refresh-token sessions.
 */
export class SessionManager implements TokenProvider {
  private session: StoredSession | null = null;
  private inflight: Promise<string | null> | null = null;
  private expiredListeners = new Set<() => void>();

  constructor(
    private storage: SessionStorage,
    private api?: RefreshApi,
    private now: () => number = Date.now,
  ) {}

  async restore(): Promise<boolean> {
    this.session = await this.storage.load();
    if (this.session && this.session.accessExpiresAt <= this.now() && !this.session.refreshToken) {
      await this.clear();
      return false;
    }
    return this.session !== null;
  }

  async start(p: { accessToken: string; refreshToken?: string; accessTokenExpiresIn?: number }): Promise<void> {
    const ttl = p.accessTokenExpiresIn ?? jwtExpiresInSeconds(p.accessToken, this.now());
    this.session = {
      accessToken: p.accessToken,
      ...(p.refreshToken ? { refreshToken: p.refreshToken } : {}),
      accessExpiresAt: this.now() + ttl * 1000,
    };
    await this.storage.save(this.session);
  }

  getRefreshToken(): string | null { return this.session?.refreshToken ?? null; }
  hasSession(): boolean { return this.session !== null; }

  async clear(): Promise<void> {
    this.session = null;
    this.inflight = null;
    await this.storage.clear();
  }

  async getAccessToken(): Promise<string | null> {
    if (!this.session) return null;
    if (this.session.accessExpiresAt - this.now() > SKEW_MS) return this.session.accessToken;
    if (!this.session.refreshToken || !this.api) {
      return this.session.accessExpiresAt > this.now() ? this.session.accessToken : null;
    }
    try { return (await this.refresh()) ?? null; } catch { return this.session?.accessToken ?? null; }
  }

  refresh(): Promise<string | null> {
    if (!this.session || !this.session.refreshToken || !this.api) return Promise.resolve(null);
    this.inflight = this.inflight ?? this.doRefresh().finally(() => { this.inflight = null; });
    return this.inflight;
  }

  private async doRefresh(): Promise<string | null> {
    const current = this.session;
    if (!current || !current.refreshToken || !this.api) return null;
    try {
      const r = await this.api.refresh(current.refreshToken);
      const next: StoredSession = {
        accessToken: r.accessToken,
        refreshToken: r.refreshToken ?? current.refreshToken,
        accessExpiresAt: this.now() + r.accessTokenExpiresIn * 1000,
      };
      this.session = next;
      await this.storage.save(next);
      return next.accessToken;
    } catch (e) {
      if (e instanceof AppError && (e.kind === 'auth' || e.kind === 'validation')) {
        await this.clear();
        return null;
      }
      throw e;
    }
  }

  onSessionExpired = (): void => { this.expiredListeners.forEach((l) => l()); };
  subscribeExpired(l: () => void): () => void { this.expiredListeners.add(l); return () => this.expiredListeners.delete(l); }
}

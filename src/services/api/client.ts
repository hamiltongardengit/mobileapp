import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { toAppError } from './errors';

export interface TokenProvider {
  getAccessToken(): Promise<string | null>;
  /** Returns a new access token, or null if the session cannot be renewed. */
  refresh(): Promise<string | null>;
  onSessionExpired(): void;
}

type Retriable = InternalAxiosRequestConfig & { _retried?: boolean };

export function createApiClient(baseURL: string, tokens: TokenProvider, timeout = 20000): AxiosInstance {
  const http = axios.create({ baseURL, timeout, headers: { Accept: 'application/json' } });
  let inflight: Promise<string | null> | null = null; // single-flight refresh

  http.interceptors.request.use(async (config) => {
    const t = await tokens.getAccessToken();
    if (t) config.headers.set('Authorization', `Bearer ${t}`);
    return config;
  });

  http.interceptors.response.use(
    (r) => r,
    async (error) => {
      const cfg = error?.config as Retriable | undefined;
      const status = error?.response?.status;
      const url = String(cfg?.url ?? '');
      if (status === 401 && cfg && !cfg._retried && !url.includes('login') && !url.includes('verify-otp')) {
        cfg._retried = true;
        inflight = inflight ?? tokens.refresh().finally(() => { inflight = null; });
        const fresh = await inflight;
        if (fresh) {
          cfg.headers.set('Authorization', `Bearer ${fresh}`);
          return http.request(cfg);
        }
        tokens.onSessionExpired();
      }
      throw toAppError(error);
    },
  );
  return http;
}

import type { AxiosInstance } from 'axios';
import { z, ZodTypeAny } from 'zod';
import { api } from './instance';
import { AppError, toAppError } from './errors';
import type { Route } from './routes';

interface CallOptions {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
  /** Pass TanStack Query's `signal` so a screen leaving cancels its in-flight request. */
  signal?: AbortSignal;
  /** Use the interceptor-free client for token endpoints. */
  client?: AxiosInstance;
}

async function send(route: Route, o: CallOptions): Promise<unknown> {
  try {
    const res = await (o.client ?? api).request({
      method: route.method, url: route.path, data: o.body, params: o.params, headers: o.headers, signal: o.signal,
    });
    return res.data;
  } catch (e) {
    throw toAppError(e);
  }
}

/** Calls a route and validates the response. A response that breaks the contract becomes a `contract` AppError. */
export async function call<S extends ZodTypeAny>(route: Route, schema: S, o: CallOptions = {}): Promise<z.infer<S>> {
  const data = await send(route, o);
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    // Log field paths only; response bodies can contain member data.
    console.warn(`[api] ${route.method} ${route.path} returned an unexpected shape:`, parsed.error.issues.map((i) => i.path.join('.')).join(', '));
    throw new AppError('contract', 'The server sent an unexpected response. Please update the app or try again later.');
  }
  return parsed.data;
}

/** For routes whose body we do not read. */
export async function callVoid(route: Route, o: CallOptions = {}): Promise<void> {
  await send(route, o);
}

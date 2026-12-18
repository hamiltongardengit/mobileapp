export type AppErrorKind = 'network' | 'timeout' | 'auth' | 'validation' | 'forbidden' | 'notFound' | 'rateLimited' | 'server' | 'contract' | 'unknown';

export class AppError extends Error {
  constructor(public kind: AppErrorKind, message: string, public status?: number, public data?: unknown) {
    super(message);
    this.name = 'AppError';
  }
}

interface AxiosLike {
  code?: string;
  message?: string;
  response?: { status?: number; data?: { message?: string } };
}

export function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  const e = err as AxiosLike;
  const status = e.response?.status;
  const msg = e.response?.data?.message;
  if (!e.response) {
    if (e.code === 'ECONNABORTED' || e.code === 'ETIMEDOUT') return new AppError('timeout', 'The request timed out. Please try again.');
    return new AppError('network', 'No connection. Check your internet and try again.');
  }
  const kind: AppErrorKind =
    status === 401 ? 'auth' : status === 403 ? 'forbidden' : status === 404 ? 'notFound' :
    status === 429 ? 'rateLimited' : status && status >= 500 ? 'server' :
    status === 400 || status === 422 ? 'validation' : 'unknown';
  return new AppError(kind, msg || 'Something went wrong.', status, e.response?.data);
}

import { z } from 'zod';

const schema = z.object({
  EXPO_PUBLIC_API_URL: z.string().url(),
  EXPO_PUBLIC_APP_ENV: z.enum(['development', 'staging', 'production']),
});

export function parseEnv(raw: Record<string, string | undefined>) {
  const r = schema.safeParse(raw);
  if (!r.success) {
    throw new Error(`Invalid app environment: ${r.error.issues.map((i) => i.path.join('.')).join(', ')}`);
  }
  const apiUrl = r.data.EXPO_PUBLIC_API_URL.replace(/\/+$/, '') + '/';
  if (r.data.EXPO_PUBLIC_APP_ENV === 'production' && !apiUrl.startsWith('https://')) {
    throw new Error('Production API URL must use https');
  }
  return { apiUrl, appEnv: r.data.EXPO_PUBLIC_APP_ENV };
}

// Expo only inlines literal `process.env.EXPO_PUBLIC_*` reads, so each key is referenced explicitly.
export const env = () =>
  parseEnv({
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api/v1/',
    EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV || 'development',
  });

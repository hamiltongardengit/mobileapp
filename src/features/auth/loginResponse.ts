import { z } from 'zod';

const user = z.object({ _id: z.string().optional(), id: z.string().optional() }).passthrough();

const raw = z.object({
  success: z.boolean().optional(),
  token: z.string().optional(),
  user: user.optional(),
  userId: z.string().optional(),
  otpRequired: z.boolean().optional(),
  requireOtp: z.boolean().optional(),
  requiresOtp: z.boolean().optional(),
  mustChangePassword: z.boolean().optional(),
}).passthrough();

export type LoginOutcome =
  | { kind: 'otp'; userId: string }
  | { kind: 'session'; token: string; user: z.infer<typeof user>; mustChangePassword: boolean };

/** Accepts both OTP flag spellings (`otpRequired`, `requireOtp`, `requiresOtp`) and a direct token session. */
export function parseLoginResponse(body: unknown): LoginOutcome {
  const d = raw.parse(body);
  if (d.token && d.user) return { kind: 'session', token: d.token, user: d.user, mustChangePassword: !!d.mustChangePassword };
  if (d.userId && (d.otpRequired || d.requireOtp || d.requiresOtp || !d.token)) return { kind: 'otp', userId: d.userId };
  throw new Error('Unrecognised login response');
}

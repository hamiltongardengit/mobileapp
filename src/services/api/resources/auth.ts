import { bareClient, session } from '../instance';
import { call, callVoid } from '../request';
import { apiRoutes } from '../routes';
import { loginResponseSchema, meResponseSchema, verifyOtpResponseSchema } from '@/schemas/api';
import { parseLoginResponse } from '@/features/auth/loginResponse';

export async function login(email: string, password: string, rememberMe = true) {
  const data = await call(apiRoutes.auth.login, loginResponseSchema, {
    client: bareClient,
    body: { email: email.trim(), password, rememberMe },
  });
  const outcome = parseLoginResponse(data);
  if (outcome.kind === 'session') {
    await session.start({ accessToken: outcome.token });
  }
  return outcome;
}

export async function verifyOtp(userId: string, otp: string, rememberMe = true) {
  const data = await call(apiRoutes.auth.verifyOtp, verifyOtpResponseSchema, {
    client: bareClient,
    body: { userId, otp: otp.trim(), rememberMe },
  });
  await session.start({ accessToken: data.token });
  return data;
}

export const resendOtp = (input: { userId?: string; email?: string }) =>
  callVoid(apiRoutes.auth.resendOtp, { client: bareClient, body: input });

export const getMe = (signal?: AbortSignal) => call(apiRoutes.auth.me, meResponseSchema, { signal });

export async function logout(): Promise<void> {
  try {
    await callVoid(apiRoutes.auth.logout, { client: bareClient });
  } catch {
    /* best effort: signing out locally must always succeed */
  } finally {
    await session.clear();
  }
}

export const forgotPassword = (email: string) =>
  callVoid(apiRoutes.auth.forgotPassword, { client: bareClient, body: { email: email.trim() } });

export const resetPassword = (input: { token: string; password: string; confirmPassword: string }) =>
  callVoid(apiRoutes.auth.resetPassword, { client: bareClient, body: input });

export async function changePassword(input: { currentPassword: string; newPassword: string; confirmPassword: string }) {
  await callVoid(apiRoutes.auth.changePassword, { body: input });
  await session.clear();
}

export const requestEmailVerification = () => callVoid(apiRoutes.auth.requestEmailVerify);

export const confirmEmailVerification = (input: { email?: string; otp?: string; token?: string }) =>
  callVoid(apiRoutes.auth.confirmEmailVerify, { client: bareClient, body: input });

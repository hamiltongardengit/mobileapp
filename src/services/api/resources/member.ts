import { call } from '../request';
import { apiRoutes } from '../routes';
import {
  invoicesResponseSchema,
  paymentsResponseSchema,
  policySchema,
  profileResponse,
  usageResponseSchema,
} from '@/schemas/api';

export interface UpdateProfileInput {
  firstname?: string;
  lastname?: string;
  contactNumber?: string;
  additionalPhoneNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: number | string;
}

export const getProfile = async (signal?: AbortSignal) => (await call(apiRoutes.member.profile, profileResponse, { signal })).user;
export const updateProfile = async (input: UpdateProfileInput) => (await call(apiRoutes.member.updateProfile, profileResponse, { body: input })).user;
export const getPolicy = (signal?: AbortSignal) => call(apiRoutes.member.policy, policySchema, { signal });
export const getUsageHistory = (params?: { page?: number; status?: string }, signal?: AbortSignal) =>
  call(apiRoutes.member.usage, usageResponseSchema, {
    params: { current_page: params?.page ?? 1, pagesize: 50, ...(params?.status ? { status: params.status } : {}) },
    signal,
  });
export const getMyInvoices = async (signal?: AbortSignal) => (await call(apiRoutes.member.invoices, invoicesResponseSchema, { signal })).invoices;
export const getMyPayments = async (signal?: AbortSignal) => (await call(apiRoutes.member.payments, paymentsResponseSchema, { signal })).payments;

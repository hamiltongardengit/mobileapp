/**
 * The single registry of backend routes the app calls against HamiltonServer-v2
 * (method + path relative to `EXPO_PUBLIC_API_URL`, which includes `/api/v1/`).
 * `endpointContract.test.ts` statically verifies every entry here against `HamiltonServer-v2`.
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export interface Route { readonly method: HttpMethod; readonly path: string; readonly auth: 'public' | 'member' }

const route = (method: HttpMethod, path: string, auth: Route['auth'] = 'member'): Route => ({ method, path, auth });
/** Path segments are always encoded so an id can never alter the URL structure. */
const seg = (v: string) => encodeURIComponent(v);

export const apiRoutes = {
  auth: {
    login: route('POST', 'login', 'public'),
    verifyOtp: route('POST', 'verify-otp', 'public'),
    resendOtp: route('POST', 'resend-otp', 'public'),
    logout: route('POST', 'logout', 'public'),
    me: route('GET', 'me'),
    forgotPassword: route('POST', 'forgot-password', 'public'),
    resetPassword: route('PUT', 'password/reset', 'public'),
    changePassword: route('POST', 'password/change'),
    requestEmailVerify: route('POST', 'email/verify-request'),
    confirmEmailVerify: route('POST', 'email/verify', 'public'),
  },
  member: {
    profile: route('GET', 'profile'),
    updateProfile: route('PUT', 'update-profile'),
    policy: route('GET', 'destination-booking-query/policy'),
    usage: route('GET', 'usage'),
    invoices: route('GET', 'my-invoices'),
    payments: route('GET', 'payment/my-payments'),
    paymentConfig: route('GET', 'payment/config', 'public'),
  },
  bookings: {
    list: route('GET', 'destination-booking-query/my'),
    create: route('POST', 'destination-booking-query'),
  },
  destinations: {
    list: route('POST', 'destinations', 'public'), // backend lists destinations with POST (filters in body)
    detail: (id: string) => route('GET', `destinations/${seg(id)}`, 'public'),
    reviews: (id: string) => route('GET', `review/${seg(id)}`),
    submitReview: (id: string) => route('PUT', `review/${seg(id)}`),
  },
  conversations: {
    list: route('GET', 'conversations/my'),
    create: route('POST', 'conversations'),
    detail: (id: string) => route('GET', `conversations/${seg(id)}`),
    sendMessage: (id: string) => route('POST', `conversations/${seg(id)}/messages`),
    reopen: (id: string) => route('POST', `conversations/${seg(id)}/reopen-request`),
  },
  documents: {
    list: route('GET', 'documents/my'),
    upload: route('POST', 'documents/upload'),
    uploadKyc: route('POST', 'profile/kyc-upload'),
    download: (id: string) => route('GET', `documents/${seg(id)}/download`),
    remove: (id: string) => route('DELETE', `documents/${seg(id)}`),
  },
  concierge: {
    ask: route('POST', 'ai/concierge', 'public'),
  },
  enquiries: {
    submit: route('POST', 'submit-enquiry', 'public'),
    submitMembershipBooking: route('POST', 'submit-membership-booking', 'public'),
    contact: route('POST', 'contact', 'public'),
  },
} as const;

/** Flattens the registry into concrete routes (function entries are expanded with a sample id). */
export function allRoutes(sample = 'SAMPLE_ID'): Route[] {
  const out: Route[] = [];
  const walk = (node: unknown) => {
    if (typeof node === 'function') out.push((node as (id: string) => Route)(sample));
    else if (node && typeof node === 'object' && 'method' in node && 'path' in node) out.push(node as Route);
    else if (node && typeof node === 'object') Object.values(node).forEach(walk);
  };
  walk(apiRoutes);
  return out;
}

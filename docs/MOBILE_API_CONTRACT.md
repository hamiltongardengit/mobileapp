# MOBILE_API_CONTRACT (verified against hamiltongarden-api source, 2026-12-07)

Every row below was read in `hamiltongarden-api-main/src`. "Not run" means the code was read but never exercised against a live server. Base URL: `${EXPO_PUBLIC_API_URL}` (ends in `/api/v1/`).

## 1. Authentication (verified)

- `POST login` `{email, password, rememberMe}`. **Member login is direct password login. It does not send an OTP.** Success: `{success, token, user, permissions, mustChangePassword}`. Staff accounts are refused here. Locked accounts return an error with `remainingSeconds`/`lockUntil`.
- `verify-otp` / `resend-otp` exist but only complete OTP challenges (`requiresOtp`, `userId`); normal member login never needs them. The app still supports the OTP step defensively.
- Token: JWT `{id, type:'customer', tokenVersion}`, lifetime `JWT_EXPIRE` (default **7d**). Accepted as `Authorization: Bearer` (header wins over cookie). **There is no refresh token.**
- Revocation already works through `tokenVersion` and `passwordChangedAt`: changing or resetting a password bumps `tokenVersion` and invalidates every token.
- `POST|GET logout` only clears the web cookie; it revokes nothing.
- `GET me` / `GET auth/me` / `GET profile`: current user. When `mustChangePassword` is true, only `password/change`, `password/update`, `logout` and `me` are allowed (HTTP 403 with `mustChangePassword: true` otherwise).
- `POST forgot-password`, `PUT password/reset/:token` `{password, confirmPassword}`, `POST password/change` `{currentPassword|oldPassword, newPassword, confirmPassword}` (returns a fresh token).
- Rate limit: 20 auth requests / 15 min / IP.

## 2. Member endpoints (verified)

| Area | Endpoint | Notes |
|---|---|---|
| Profile | `GET profile`, `PUT update-profile` | |
| Usage | `GET usage` | server-authoritative quota; see web `useUsage` shape (`totalDaysAllowed`, `totalDaysUsed`, `availableDays`, `usages[]`) |
| Destinations | **`POST destinations`** (list, filters in body), `GET destinations/:id` | list is POST, not GET |
| Booking policy | `GET destination-booking-query/policy` | |
| Submit booking | `POST destination-booking-query` | duplicate submissions return `200 {duplicate:true}` (server-side idempotency); stay max 3 nights |
| My bookings | `GET destination-booking-query/my` | |
| Payments | `GET payment/config`; `POST payment/create-order`; `POST payment/verify-payment`; `POST payment/cancel`, `failure`, `check-status`; `GET payment/my-payments`; `POST payment/webhook` (Razorpay only) | see 3 |
| Invoices | `GET my-invoices` | |
| Documents | `GET documents/my`, `POST documents/upload`, `POST profile/kyc-upload`, `GET documents/:id`, `GET documents/:id/download?mode=url|stream`, `DELETE documents/:id` | |
| Conversations | `GET conversations/my`, `POST conversations`, `GET conversations/:id`, `POST conversations/:id/messages`, `POST conversations/:id/typing`, `POST conversations/:id/attachments/upload`, attachment download, `PATCH|PUT|DELETE .../messages/:mid`, `POST conversations/:id/reopen-request` | |
| Realtime | `GET conversations/:id/events` is **Server-Sent Events**, not Socket.IO | ownership re-checked per event |
| AI concierge | `POST ai/concierge` | public route, 24kb body limit |
| Public forms | `POST submit-enquiry`, `POST contact`, `POST submit-membership-booking` | |

## 3. Facts that change the brief

1. **Booking lifecycle exists on the backend.** `workflowStatus` is one of `Submitted, Pending MRD Review, Availability Check, Approved, Rejected, Confirmed, Cancelled, Completed`; the legacy `status` is `Received, Working, Success, Failed`. The adapter prefers `workflowStatus` and falls back to `status`. "Awaiting information" is **not** a backend state.
2. **Payment amount is chosen by the caller.** `createPaymentOrder` accepts `amount` (1 to 10,000,000 INR) from the request; the backend does not compute dues, and no "outstanding dues" endpoint exists. Identity, name, email and phone for members come from the database, not the client. The brief's "backend calculates the amount" is not how this backend works today. Decision needed (section 5).
3. **Units are settled:** the `create-order` response `amount` is in **paise** (`Math.round(rupees*100)`); stored/history payment `amount` is in rupees.
4. **Idempotency exists:** sending `existingPaymentId` (+ `existingOrderId`) reuses the pending order, or returns the PAID payment with `alreadyPaid`.
5. **`payment/cancel`, `failure`, `check-status` use no auth.** They are keyed by `paymentId` + `orderId` pairs and can only move PENDING/CREATED/CANCELLED payments (PAID is never downgraded). Low risk, but note it.
6. Closed-chat rule is enforced **server-side**: closed conversations reject member messages with "submit a reopen request", and `isClientReadOnly` blocks members until staff approve.
7. **Notifications API is staff-only** (`/crm/notifications`). The model already allows `recipientModel: 'User'`, but no member route exists.
8. No device-session, refresh-token or push-device endpoints exist.
9. Nominee, QR membership card, saved destinations, language preference, booking cancellation and "submit additional info" have no endpoints. They are not built.

## 4. Backend changes (additive; website and CRM untouched)

Also fixed: public destination endpoints no longer return internal notes and supplier contacts.

Implemented and tested; see `docs/BACKEND_CHANGES.md`. `POST mobile/auth/login`, `refresh`, `logout`, `logout-all`, `GET mobile/auth/sessions`, `DELETE mobile/auth/sessions/:id`; `POST|DELETE mobile/devices`; `GET notifications`, `PATCH notifications/:id/read`, `POST notifications/read-all`, `GET notifications/unread-count`.

## 5. Decisions needed from the business

- Payment amounts: keep member-entered amounts (as the website does), or add a dues/invoice-based amount?
- Cancellation and "extra info" flows: backend rules do not exist.
- Membership quota tiers and cancellation windows (website `OPEN-QUESTIONS.md`).

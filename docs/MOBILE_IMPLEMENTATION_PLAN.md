# Hamilton Garden — Travel Application Upgrade Plan & Checklist

**Audit Date**: 2026-12-18  
**Frontend Repo**: `c:\website\application` (Expo SDK 58 / React 19.3.0 / React Native 0.88.2 / TypeScript 6.0.3)  
**Backend Repo**: `C:\website\hamiltongardenweb\HamiltonServer-v2` (Express + MongoDB + Redis + S3 + Razorpay)

---

## Phase 1 Baseline Verification (Observed 2026-12-18)
- `npm run typecheck` (`tsc --noEmit`): **Failed (exit 2)** — `tsconfig.json(7,5): TS5101` (`baseUrl` deprecated in TS 6.0).
- `npm run lint` (`eslint . --ext .ts,.tsx --max-warnings 0`): **Failed (exit 1)** — 7 errors across `app/_layout.tsx` (`set-state-in-effect`), `app/settings/edit-profile.tsx` (`set-state-in-effect`), `src/components/ui/index.tsx` (`react-hooks/refs`), `src/features/push/registerPush.ts` (`AndroidImportance` namespace import).
- `npm test` (`jest`): **6/7 suites passed (123/123 tests), 1 failed** — `src/__tests__/platformStorage.test.ts` (`TS7016` missing `react-native` types in `platformStorage.ts` under `tsconfig.jest.json`). `endpointContract.test.ts` passed against `HamiltonServer-v2`.
- `npx expo-doctor`: **19/20 passed, 1 failed** — `app.json` contains disallowed `newArchEnabled` property for Expo SDK 58.

---

## Phased Implementation Checklist

| Phase | Scope | Status | Notes / Blockers |
|---|---|---|---|
| **Phase 1** | Audit existing application & `HamiltonServer-v2` | **Done (Awaiting Approval)** | Full audit, missing API list, design proposal, and baseline checks completed |
| **Phase 2** | Toolchain fixes, Design System & 5-Tab Navigation (`Home`, `Explore`, `My Trips`, `Concierge`, `Profile`) | **Pending** | Fix TS 6.0/ESLint/RN types/`app.json`; align palette (`#17364A`, `#2A6F97`, `#D6B56D`, `#F8F6F0`, `#FFFFFF`, `#142B3A`); add bottom sheets & dialogs |
| **Phase 3** | Home (Personalized Travel Dashboard) & Explore (Discovery Experience) | **Pending** | Recently viewed, seasonal/recommended resorts, multi-facet filters, map & nearby attractions (needs backend destination metadata) |
| **Phase 4** | Wishlist & Destination Comparison (up to 3 resorts) | **Pending** | Needs decision: additive backend wishlist API vs documented local-only storage |
| **Phase 5** | Guided 9-Step Trip Planner | **Pending** | Stepper UI, date/guest/room/meal/flight/companions/special requests, policy & idempotency, optional draft persistence |
| **Phase 6** | My Trips & 8-State Workflow Timeline | **Pending** | `Upcoming`, `Pending`, `Past`, `Cancelled` tabs; trip detail, timeline, vouchers, cancellation/detail API gap |
| **Phase 7** | Digital Travel Wallet | **Pending** | Unified wallet for vouchers, invoices, receipts, agreements, KYC & travel docs via private S3 |
| **Phase 8** | Concierge & Notifications | **Pending** | Unified AI + MRD support, attachments, SSE/safe polling, header notification center; needs member notifications & push APIs |
| **Phase 9** | Payments & Billing | **Blocked** | Blocked on business decision for payment amount model (member-entered vs invoice dues) and Razorpay test keys |
| **Phase 10** | Pre-Travel & Post-Travel Experience | **Pending** | Confirmed-trip checklist/itinerary/contacts + verified-stay review eligibility & feedback |
| **Phase 11** | Testing, Web Cookie Auth Assessment, Optimization & Release Readiness | **Pending** | Web/iOS/Android exports, E2E journeys against staging, CRM sync verification, accessibility & performance |

---

## Missing / Incomplete Backend APIs in `HamiltonServer-v2`
1. **Public Destination Sanitization & Rich Travel Fields (`destinations`)**: `getAllDestinations` / `getDestinationDetails` do not strip `internalNotes`, `contractedRatesNotes`, `reservationDeskEmail`, `contactPerson`, `availabilityCheckHistory`, `blackoutDates`; `Destination` model lacks `amenities`, `travelTags` (Beach, Hill Station, Family, Honeymoon, Adventure, Luxury), `coordinates` (`lat`/`lng`), `nearbyAttractions`, `travelInfo`. Also `domesticCount`/`internationalCount` aggregation uses lowercase `'domestic'`/`'international'`.
2. **Member Notifications & Push Devices**: `Notification` model supports `recipientModel: 'User'`, but routes are `/crm/notifications*` (staff-only). No `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`, `POST/DELETE /mobile/devices`, or notification preferences endpoints exist.
3. **Refresh-Token Rotation & Device Sessions**: No `/mobile/auth/refresh`, `/mobile/auth/sessions`, `/mobile/auth/logout-all` endpoints exist in `HamiltonServer-v2`.
4. **Member Wishlist**: No endpoints to save/list/remove favorite destinations.
5. **Member Trip Detail & Cancellation Request**: No `GET /destination-booking-query/:id` (joined safe `BookingOperation` hotel/room/voucher/timeline view) and no member cancellation-request endpoint.
6. **Verified-Stay Review Guard**: `PUT /review/:id` does not verify whether the member actually stayed at the destination (`Usage` / completed `BookingOperation`).
7. **Invoice-Linked Payment / Dues Calculation**: `POST /payment/create-order` accepts arbitrary client-supplied `amount` and has no outstanding-dues calculation endpoint.
8. **Self-Service Account Deletion & Privacy Controls**: No member account deletion or export endpoint exists.
9. **Optional Booking Drafts**: No server-side trip-planner draft endpoint exists (can use local persistence until/unless backend drafts are added).

---

## Unresolved Business Decisions
1. **Payment Model**: Keep member-entered payment amounts (as on current web), or introduce server-calculated invoice/AMC dues before enabling checkout in Phase 9?
2. **Design Palette Alignment**: Prompt Section 4 specifies Champagne Gold `#D6B56D` and Ivory `#F8F6F0` with Navy `#17364A` & Blue `#2A6F97`, whereas earlier work used `#D6A84F` and blue-to-dark-blue gradient buttons. Confirm exact CTA styling (Navy/Blue gradient vs Champagne Gold fill, and light-only vs light+dark).
3. **Wishlist Persistence**: Approve adding additive `/wishlist` endpoints to `HamiltonServer-v2` for cross-device sync, or ship local-only temporary wishlist in Phase 4?
4. **Booking Cancellation & Modification Policy**: Define rules for member cancellation requests (allowed statuses, cutoff window, auto-refund of nights vs MRD approval).
5. **Member Notifications & Push Scope**: Approve adding member `/notifications*` and `/mobile/devices` endpoints (and `recipientModel: 'User'` triggers on booking/MRD/payment/message events) to `HamiltonServer-v2`, plus FCM/APNs credentials.
6. **Review Eligibility Rule**: Confirm whether reviews require a `Completed` `Usage` or `BookingOperation` record for that resort, or allow any active member.
7. **Production Web Authentication**: Approve configuring `HamiltonServer-v2` CORS + `HttpOnly` cookie auth (`withCredentials: true`) for web production instead of `localStorage` JWTs.
8. **Account Deletion & Legal Compliance**: Confirm soft-delete / anonymization policy required for Apple App Store ("Delete Account" guideline 5.1.1(v)) and Google Play.

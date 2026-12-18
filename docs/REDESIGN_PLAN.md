# Hamilton Garden — Mobile Application Audit & Screen-by-Screen Redesign Plan

**Target Codebase**: `c:\website\application` (Expo SDK 58 / React 19.3.0 / React Native 0.88.2 / TypeScript 6.0.3)  
**Backend API**: `C:\website\hamiltongardenweb\HamiltonServer-v2` (Express + MongoDB + Redis + S3 + Razorpay)

---

## Part 1: Technical & Backend Audit

### 1.1 Toolchain & SDK 58 Issues Found
- `tsconfig.json` fails `tsc --noEmit` with `TS5101` (`baseUrl` deprecated in TS 6.0.3).
- `tsconfig.jest.json` fails `platformStorage.test.ts` with `TS7016` (missing `react-native` declaration under `moduleResolution: "node"` for RN 0.88.2 package exports).
- `eslint` fails with 7 errors: `react-hooks/set-state-in-effect` (`app/_layout.tsx`, `app/settings/edit-profile.tsx`), `react-hooks/refs` (`src/components/ui/index.tsx` `Skeleton`), and `import/namespace` (`src/features/push/registerPush.ts` `AndroidImportance`).
- `npx expo-doctor` fails 1/20 checks: `app.json` has `"newArchEnabled": false`, disallowed in Expo SDK 58 config schema.

### 1.2 Backend Contract Audit (`HamiltonServer-v2`)
- **Working & Connected**: `login`, `verify-otp`, `resend-otp`, `logout`, `me`, `forgot-password`, `password/reset`, `password/change`, `email/verify-request`, `email/verify`, `profile`, `update-profile`, `destination-booking-query/policy`, `destination-booking-query/my`, `destination-booking-query`, `usage`, `my-invoices`, `payment/my-payments`, `payment/config`, `destinations` (POST list + GET detail), `review/:id` (GET/PUT), `locations/search`, `conversations/my`, `conversations` (POST), `conversations/:id` (GET/SSE/messages/attachments/reopen-request), `documents/my`, `documents/upload`, `profile/kyc-upload`, `documents/:id/download`, `documents/:id`, `ai/concierge`, `submit-enquiry`, `submit-membership-booking`, `contact`.
- **Missing Backend APIs (Must Not Be Faked)**:
  1. Member Notifications & Push Registration (`/notifications*` is CRM-staff-only `/crm/notifications*`; no `/mobile/devices` endpoint).
  2. Device Sessions & Refresh-Token Rotation (`/mobile/auth/sessions`, `/mobile/auth/logout-all`, `/mobile/auth/refresh` do not exist).
  3. Server-persisted Wishlist (`/wishlist` does not exist — safe local device-only fallback with honest disclosure).
  4. Destination Rich Metadata (`amenities`, `travelTags`, `coordinates`, `nearbyAttractions`, `travelInfo` absent from `Destination` schema).
  5. Member Trip Detail & Cancellation Request (`GET /destination-booking-query/:id` joined with safe `BookingOperation` hotel/voucher info, and cancellation endpoint do not exist).
  6. Public Destination Sanitization (`HamiltonServer-v2` `destination.controller.ts` does not strip `internalNotes`, `contractedRatesNotes`, `reservationDeskEmail`, `contactPerson`, `availabilityCheckHistory`, `blackoutDates` on public routes).
  7. Payment Dues Calculation (`POST /payment/create-order` takes client-entered amount; keep checkout blocked until business confirms payment model).
  8. Account Deletion & Notification Preferences (no backend endpoints).

---

## Part 2: Feature-Based Architecture Target

Evolve incrementally while preserving all working `src/services/api/`, `src/hooks/queries.ts`, and `src/stores/authStore.ts` contracts:
```text
src/
  theme/            Brand tokens (#17364A, #0E2635, #2A6F97, #D6B56D, #F8F6F0, #FFFFFF, #142B3A, #647681), radii (8/14/20/26/999), shadows, motion, dimensions
  components/       BrandLogo + standardized UI, headers, tab bar, cards, timeline, sheets, dialogs
  features/
    auth/           Login, OTP, biometrics, session management
    home/           Personalized hero, confirmed vs pending split, quick actions, inspiration
    destinations/   Explore filters, editorial cards, detail gallery, attractions/facilities
    wishlist/       Local device-persisted wishlist & comparison store (honestly marked local-only)
    bookings/       Trip planner steps, stay validation, 8-state workflow adapter
    trips/          Upcoming/Pending/Past/Cancelled views, Trip Detail, 8-step BookingTimeline
    membership/     MembershipCard, usage ledger, benefits
    concierge/      Unified AI Concierge + MRD human chat, attachments, reopen flow
    notifications/  Header Notification Center (derived from real unread concierge/booking updates until member /notifications exists)
    billing/        Invoices & payment history (read-only until payment dues model confirmed)
    documents/      Travel Wallet (KYC, agreements, booking documents, S3 presigned access)
    profile/        Account hub sections & personal info editing
    settings/       Appearance, language, notification preferences, biometric lock, privacy, version
```

---

## Part 3: Screen-by-Screen Redesign Plan

| Screen / Route | Current State | Redesign Plan |
|---|---|---|
| **Welcome** (`app/(auth)/welcome.tsx`) | Simple stacked card + buttons | Luxury editorial landing page: `PublicHeader` (Official `HM` Logo, Destinations, Membership, About, Contact, Sign-in, Menu sheet), resort hero ("Your journey. Your way.", Explore & Membership CTAs), Featured Destinations from live `POST destinations`, Popular Collections, Membership Benefits, Why Hamilton Garden, Travel Experiences, Enquiry CTA & Footer. Zero forced login. |
| **Login** (`app/(auth)/login.tsx`) | Basic form | Editorial light-ivory card with `BrandLogo` badge, "Welcome back" Playfair heading, email + password with show/hide toggle, Forgot Password link, remember-me, inline error & loading states, preserving existing JWT session flow (and defensive OTP support only if backend requests it). |
| **Tab Navigation** (`app/(tabs)/_layout.tsx`) | `Home`, `Explore`, `Bookings`, `Concierge`, `Profile` | Rename tab 3 to **My Trips**, standardize `AppTabBar` styling (Navy active, warm ivory/white surface, champagne gold active indicator, safe-area padding, unread badge on Concierge), header notifications access. |
| **Home** (`app/(tabs)/index.tsx`) | Basic card + 4 tiles + active list | Personalized `MemberHeader` (greeting, member name, avatar, notification bell with sheet, search shortcut), Travel Hero (live featured destination), Digital `MembershipCard` (name, number, active status, remaining nights, validity), **Upcoming Confirmed Trips** (strictly `Confirmed`/`Approved` only, never pending!), Quick Actions, **Recommended Destinations** (live API), **Pending Booking Requests** (separated with actual workflow status), Membership Benefits summary, Travel Inspiration. |
| **Explore** (`app/(tabs)/explore.tsx` + `DestinationList.tsx`) | Search + Domestic/Intl + location chips | Editorial search bar (`SearchField`), Domestic/International + Collection chips (Beach, Mountains, Family, Honeymoon, Luxury), **Recently Viewed** strip, **Wishlist** quick toggle on cards, Compare tray (up to 3 destinations), large photography `DestinationCard`s. |
| **Destination Detail** (`app/destination/[id].tsx`) | Carousel + description + reviews | Full-bleed swipeable gallery with counter, `AppHeader`, verified resort info, location, room categories, wishlist heart & compare toggle, verified reviews (read-only/submit where supported), "Request stay here" CTA, honest disclosure where backend lacks amenities/map coords. |
| **My Trips** (`app/(tabs)/bookings.tsx` + `app/trip/[id].tsx`) | Flat list with status chips | Segmented tabs (**Upcoming**, **Pending**, **Past**, **Cancelled**), `BookingCard` with clear distinction between confirmed vs requested, dedicated **Trip Detail** screen with **8-state `BookingTimeline`**, MRD remarks, guest/room/flight/meal summary, linked Concierge button, documents shortcut. |
| **Trip Planner** (`app/booking/new.tsx`) | Single long form | Guided multi-step planner (`Step 1` Destination → `Step 9` Review & Submit) with progress bar, local draft saving, policy hints, idempotency key, clear non-confirmation notice. |
| **Concierge** (`app/(tabs)/alerts.tsx`, `app/concierge/[id].tsx`, `app/concierge/ai.tsx`) | Separate hub & AI screen | Unified Concierge hub featuring **AI Concierge** quick launcher + suggested questions, **Human MRD Conversations** with unread counts, booking-linked tags, status badges, attachment picker/viewer, and reopen request flow. |
| **Profile & Settings** (`app/(tabs)/profile.tsx`, `app/settings/index.tsx`, `app/settings/*`) | Basic list | Structured **Profile Hub** (`ProfileHeader` + sections: MY ACCOUNT, MEMBERSHIP, MY TRAVEL, BILLING, DOCUMENTS, SUPPORT, PREFERENCES, SECURITY, PRIVACY) + dedicated **Settings** screen (`app/settings/index.tsx`) with real appearance/reduced-motion/language/notification/biometric controls & app version. |

# Hamilton Garden Application Overview

Cross-platform **React Native + Expo (SDK 52)** member and guest application for **Hamilton Garden** (iOS, Android, and Web), connected to the **HamiltonServer-v2** REST API (`/api/v1/`).

---

## Tech Stack
- **Framework**: Expo (`~52.0.0`), Expo Router (`~4.0.0`), React Native (`0.76.9`), TypeScript (`~5.3.3`)
- **State & Data**: Zustand (`zustand`), TanStack React Query (`@tanstack/react-query`), Axios (`axios`), Zod (`zod`)
- **Forms & UI**: React Hook Form (`react-hook-form`), `expo-linear-gradient`, `expo-image`, `@expo/vector-icons`
- **Platform Capabilities**: Cross-platform token storage (`platformStorage.ts` using `expo-secure-store` on iOS/Android and `localStorage` on Web), `expo-local-authentication` (biometric lock), `expo-document-picker`, `expo-image-picker`, `expo-notifications`

---

## Design & Theme
- **Light Theme**: Forced light UI across the app (`#F4F8FB` background, `#FFFFFF` cards, `#D6E4EC` borders).
- **Blue-to-Dark-Blue Branding**: Primary CTAs use a `#2A6F97` → `#0E2635` gradient; headings and labels use `#0E2635` / `#17364A`.
- **Semantic Status Colors**:
  - **Green** (`#0B6B3F`): Active/Eligible membership, Confirmed/Approved stays, Paid invoices/payments, Verified KYC & Email.
  - **Red** (`#B3261E`): Rejected/Cancelled stays, Failed/Overdue payments, Inactive membership alerts, Sign-out/Delete actions, unread badges.
  - **Amber** (`#8A5A00`): Pending MRD Review, Pending KYC/approvals, offline warning banner.
  - **Blue** (`#1E5475`): Submitted/Open status, flight tags, room types, active tabs.

---

## Key Features & Screens
- **Public / Auth (`app/(auth)/`, `app/guest.tsx`, `app/enquiry.tsx`)**
  - Welcome screen, Member Sign-In (with password toggle & OTP verification support), Forgot/Reset Password.
  - Guest Resort Explorer, Membership Enquiry (`POST submit-enquiry`), Contact Support (`POST contact`), and AI Concierge (`POST ai/concierge`).
- **Member Tabs (`app/(tabs)/`)**
  - **Home (`index.tsx`)**: Digital membership card (`MembershipCard`), nights allowance progress bar, KYC reminder banner, quick actions, and active requests.
  - **Explore (`explore.tsx`, `app/destination/[id].tsx`)**: Searchable Domestic/International resorts with location chips, photo gallery, room types, and member reviews.
  - **Bookings (`bookings.tsx`, `app/booking/new.tsx`)**: Filterable stay requests (`Stay Only`, `Stay + Flight`, `Flight Only`, meal preferences, MRD review justification).
  - **Concierge (`alerts.tsx`, `app/concierge/[id].tsx`, `app/concierge/ai.tsx`)**: Live member-to-MRD concierge threads with unread counts, messaging, reopen requests, and AI Concierge Q&A.
  - **Profile (`profile.tsx`)**: Profile editing, biometric app lock, account security & email verification, password change, and links to membership records.
- **Membership Records (`app/membership/`)**
  - **Stay Usage Ledger (`usage.tsx`)**: Entitlement summary and stay/adjustment history (`GET usage`).
  - **Invoices & Payments (`billing.tsx`)**: Membership invoices with PDF view and payment receipts (`GET my-invoices`, `GET payment/my-payments`).
  - **Documents & KYC (`documents.tsx`)**: KYC document upload (`POST profile/kyc-upload`), signed agreement access, and document management (`GET documents/my`).

---

## Project Structure
```text
app/                  Expo Router screens (auth, tabs, booking, concierge, membership, settings)
src/
  components/         Shared UI primitives (ui/index.tsx, StatusBadge, MembershipCard, DestinationList)
  config/env.ts       Validated EXPO_PUBLIC_API_URL & EXPO_PUBLIC_APP_ENV config
  features/           Auth response parsing, biometrics, booking status/stay helpers, notifications
  hooks/queries.ts    TanStack Query hooks and mutations
  schemas/api.ts      Zod contracts for API responses
  services/
    api/              Axios client, route registry (routes.ts), and resource modules
    auth/             SessionManager for JWT persistence and expiry handling
    storage/          Cross-platform platformStorage.ts & secureSessionStorage.ts
  stores/authStore.ts Zustand auth and lock-state store
  theme/              Brand tokens, WCAG AA palettes, typography, spacing
  __tests__/          Jest unit & backend endpoint contract tests
```

---

## Setup & Commands
```bash
# 1. Configure environment (defaults to http://localhost:4000/api/v1/ in development)
cp .env.example .env

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Verify TypeScript, ESLint, and Jest tests (including HamiltonServer-v2 route contract)
npm run typecheck
npm run lint
npm test

# 4. Start Expo dev server (Web, iOS, or Android)
npx expo start
```

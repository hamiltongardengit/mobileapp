# MOBILE_ARCHITECTURE

- Expo SDK 52, React Native 0.76, TypeScript strict, Expo Router.
- Layers: `app/` routes only -> `src/hooks` (TanStack Query) -> `src/services/api` (typed modules, Zod-validated responses) -> backend. Business rules that matter (entitlement, payment amounts, booking approval) stay on the server.
- State: TanStack Query for server data, Zustand only for auth/session UI state. Query cache is cleared on sign-in and sign-out.
- **Auth:** member login hits `POST mobile/auth/login` and receives a 15-minute access token plus a rotating refresh token. `SessionManager` keeps the access token in memory, persists both tokens in `expo-secure-store` (device-only keychain accessibility), refreshes once for concurrent callers, persists the rotated token before using it, and ends the session only on a definitive auth rejection (never on a network error). The Axios client retries a 401 once after refresh. Password change on any device invalidates all sessions (existing backend `tokenVersion`).
- **App lock:** optional biometric/device-credential lock on cold start and after 60 s in the background.
- **Push:** Expo push token registered with `POST mobile/devices`; lock-screen text is generic; tapping opens the authenticated Alerts tab.
- **Realtime:** the API exposes Server-Sent Events for conversations (`/conversations/:id/events`), not Socket.IO. React Native has no built-in `EventSource`; chat will use polling first.

## Deviations from the brief (and why)
- **NativeWind not used.** `StyleSheet` + theme tokens instead; avoids Babel/Metro configuration I cannot verify without a device. Can be added later without changing screens' structure.
- **Lucide icons not used.** `@expo/vector-icons` ships with Expo and avoids `react-native-svg`.
- **Reanimated/Gesture Handler not installed** until an animation or gesture needs them.
- **Sentry not wired** (needs a DSN); listed in `RELEASE.md`.
- **No in-app OTP screen**: member login is password-only on the real backend.

## Update 2026-12-18
API layer restructured into a route registry, resource modules, `call()` helper and query-key factory (see `API_ROUTING.md`); visual system rebuilt on the website's tokens (see `DESIGN_SYSTEM.md`).

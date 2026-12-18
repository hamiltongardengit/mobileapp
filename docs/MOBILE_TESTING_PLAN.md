# MOBILE_TESTING_PLAN

## Automated (run in CI)
- `npm run typecheck`, `npm run lint`, `npm test` (43 tests): session manager, single-flight refresh, env validation, status adapter, login parsing, error mapping, stay validation.
- Bundle smoke test: `npx expo export --platform android|ios` (CI job added).

## Backend (in `hamiltongarden-api`)
- `mobileAuth.test.ts` (11), `memberNotificationsAndPush.test.ts` (7), `publicDestinationSerialization.test.ts` (3). They use an in-memory stand-in for the new collections; **no real MongoDB**. The existing suite shows 13 failures on both original and patched code (they need MongoDB/Graph credentials).

## Not yet done (needs devices/staging)
- Maestro flows: guest browse, login, booking request, push tap, logout.
- Manual matrix: iOS + Android, small/large screens, slow/no network, background/kill, expired session, permission denial, biometric enrol/un-enrol.
- Screen-reader and dynamic-type audit.
- Payment interruption tests (after payments are built).
Use staging accounts only; never production member data.

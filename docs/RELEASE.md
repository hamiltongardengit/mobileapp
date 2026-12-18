# RELEASE

Status: **no binaries have been built or submitted.** This is what is needed.

## One-time setup
1. `npm i -g eas-cli && eas login && eas init` (writes the project id into `app.json` `extra.eas.projectId`; push registration reports "unconfigured" until then).
2. Set `EXPO_PUBLIC_API_URL` per profile in `eas.json` (staging/production). Production must be `https://`.
3. **Apple:** Developer Program membership, App Store Connect app for `com.hamiltongarden.member`, APNs key (`eas credentials`).
4. **Google:** Play Console app for `com.hamiltongarden.member`, Firebase project, upload `google-services.json` via EAS secrets (never commit), FCM v1 credentials in EAS.
5. **Sentry:** create project, add DSN as `EXPO_PUBLIC_SENTRY_DSN` (public) and auth token as an EAS secret; install `@sentry/react-native` (not yet added).
6. Backend: apply `hamiltongarden-api-mobile-support.patch` (`patch -p1`), deploy, optionally set `MOBILE_ACCESS_TOKEN_TTL` / `MOBILE_REFRESH_TOKEN_DAYS`.

## Builds
- Internal Android: `eas build -p android --profile preview`
- Internal iOS: `eas build -p ios --profile preview` (needs registered test devices)
- Store: `eas build --profile production` then `eas submit`.

## Store checklist
App icon (1024 px), splash, screenshots per device class, privacy policy URL, data-safety / privacy-nutrition answers (collects: name, email, phone, membership data, push token), support URL, age rating, reviewer demo account on staging, account-deletion pathway (**required by both stores and not yet built; backend has no endpoint**).

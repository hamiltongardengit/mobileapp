# BACKEND_CHANGES (hamiltongarden-api)

Delivered as `hamiltongarden-api-mobile-support.patch` (apply from the API repo root: `patch -p1 < hamiltongarden-api-mobile-support.patch`). All changes are additive. No existing route, model field or response shape was changed. No data migration. New collections are created lazily by Mongoose: `mobilesessions`, `pushdevices`.

## New env vars (both optional)
- `MOBILE_ACCESS_TOKEN_TTL` default `15m`
- `MOBILE_REFRESH_TOKEN_DAYS` default `60`

## Modified files
- `src/app.ts` mounts two new routers.
- `src/config/env.ts` two optional vars above.
- `src/middleware/rateLimiter.ts` adds `mobileRefreshLimiter` (120 / 15 min / IP).
- `src/modules/notifications/notification.service.ts` `createNotification` now also calls `sendPushToMember` (fire-and-forget, errors swallowed) when the recipient is a `User`. Behaviour for CRM recipients and in-app records is unchanged.

## New endpoints
| Endpoint | Auth | Purpose |
|---|---|---|
| `POST /mobile/auth/login` | none | Same credential check as `/login` (lockout, temp-password expiry, staff refused). Returns `accessToken` (15 min), `refreshToken`, `sessionId`, `user`. |
| `POST /mobile/auth/refresh` | refresh token | Rotates the refresh token; old token is kept only as a hash for reuse detection. |
| `POST /mobile/auth/logout` | refresh token | Revokes that device session. Always 200. |
| `POST /mobile/auth/logout-all` | member | Revokes every mobile session of the caller. |
| `GET /mobile/auth/sessions`, `DELETE /mobile/auth/sessions/:id` | member | Device list / revoke one (ownership enforced in the query). |
| `POST|DELETE /mobile/devices` | member | Register / remove an Expo push token. |
| `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` | member | Member notification centre (own records only, metadata whitelisted). |

## Security properties (each covered by a test in `mobileAuth.test.ts` / `memberNotificationsAndPush.test.ts`)
- Refresh tokens: 48 random bytes, SHA-256 hashed at rest, rotated on every use.
- Replay of an already-rotated token revokes the whole session.
- Refresh fails and revokes if the user's `tokenVersion` changed (password change/reset) , so existing "log out everywhere on password change" behaviour carries over.
- Access tokens are normal customer JWTs (plus `sid`), so every existing member endpoint accepts them unchanged.
- Push text is generic; no names, amounts, references or message bodies on the lock screen.

## Known limits
- `logout-all` and single-session revoke stop refresh immediately; an already-issued access token stays valid until it expires (max 15 minutes) because existing middleware does not check `sid`.
- If a refresh response is lost in transit the client holds a replayed token on its next try and the session is revoked; the user signs in again.
- Push receipts are not polled; only synchronous `DeviceNotRegistered` errors prune tokens.
- Test results: 18 new tests pass. The pre-existing suite shows 13 failures on both the untouched and modified code (they need a live MongoDB / Graph config); the failure set is identical.

## Security fix found during audit: public destination endpoints leaked internal data
`POST /destinations` and `GET /destinations/:id` are unauthenticated and returned whole documents, including `internalNotes`, `contractedRatesNotes`, `reservationDeskEmail`, `contactPerson`, `availabilityCheckHistory` and `createdBy`. They are now stripped from those two public responses (`toPublicDestination`, covered by `publicDestinationSerialization.test.ts`). Neither the website nor the CRM source references these fields, so nothing they render changes; admin create/update responses are untouched. **Anything already served publicly has been exposed, so consider whether those notes contain commercially sensitive supplier terms.**

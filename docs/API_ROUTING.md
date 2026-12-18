# API_ROUTING

```
screen -> hook (src/hooks) -> resource fn (src/services/api/resources/*) -> call() -> Axios (interceptors) -> backend
                 |                       |                                   |
            qk (queryKeys)         apiRoutes (routes.ts)             zod schema (src/schemas/api.ts)
```

| Piece | File | Job |
|---|---|---|
| Route registry | `services/api/routes.ts` | Only place method + path strings exist. Path ids are URL-encoded. Each route is tagged `public` or `member`. |
| Resource modules | `services/api/resources/{auth,member,bookings,destinations,notifications,devices,enquiries}.ts` | One function per use case, typed inputs and outputs. Exposed as `authApi`, `memberApi`, ... from `@/services/api`. |
| `call()` / `callVoid()` | `services/api/request.ts` | Sends the request, validates the response with Zod, maps every failure to `AppError`, forwards `AbortSignal` so leaving a screen cancels the request. A response that breaks the contract becomes a `contract` error (logged by field path only, never body). |
| Client | `services/api/client.ts` | Bearer injection, single-flight refresh on 401, one retry. |
| Session | `services/auth/sessionManager.ts` | Token storage and rotation. |
| Query keys | `services/api/queryKeys.ts` | Factory, so cache keys and invalidation cannot drift. |
| Navigation | `navigation/paths.ts` | Typed in-app routes; no string literals in screens. |

## Contract test (the "professional" part)
`src/__tests__/endpointContract.test.ts` reads the API repo's `*.routes.ts` and the `app.use(prefix, router)` mounts in `app.ts`, and fails if any route in `routes.ts` is not declared there (method, path, prefix).

```
HG_API_PATH=../hamiltongarden-api npm run test:contract
```
Proven to catch drift: against the original API (without the mobile patch) it reports exactly the 12 new mobile routes as missing and passes the 12 existing ones. Limits: it proves a route is declared, not that its handler behaves or that the response shape matches; response shape is guarded at runtime by the Zod schemas.

## Adding an endpoint
1. Add to `routes.ts`. 2. Add schema in `schemas/api.ts`. 3. Add a resource function using `call()`. 4. Add a hook with a `qk` key. 5. Run `npm run test:contract`.

## Recommended next (not done)
- Versioned base path (`/api/v1`) is in `EXPO_PUBLIC_API_URL`; add a `X-App-Version` header and a minimum-version endpoint so the server can force an upgrade when a contract changes.
- Generate schemas from an OpenAPI document once the API publishes one, replacing hand-written Zod.
- Pact-style consumer contracts for response shapes (the current test covers routes, not shapes).

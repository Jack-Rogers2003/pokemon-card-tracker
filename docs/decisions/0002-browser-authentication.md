# Browser authentication

- Status: accepted
- Date: 2026-12-19

## Context

The web app is a browser SPA and needs to restore a user's session without persisting long-lived bearer tokens in browser storage.

## Decision

- Keep short-lived access tokens in application memory.
- Keep rotating refresh tokens in an HttpOnly cookie scoped to `/auth`.
- Require an allowed browser origin for refresh and logout requests.
- Use exact CORS origins, HTTPS, and secure cookies in production. Prefer frontend and API hostnames under the same registrable domain to avoid third-party-cookie restrictions.
- Keep refresh token rotation and replay revocation covered by API tests.

## Consequences

Session state is intentionally lost when the page process ends and restored through the refresh endpoint. Production domains and cookie settings must be configured together; default unrelated hosting domains may not support reliable refresh-cookie behavior in all browsers.

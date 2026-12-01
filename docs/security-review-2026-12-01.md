# Website security review — 1 December 2026

## Fixed in this change

- Every private admin page performs a database-backed authorization check before reading or rendering private information. The middleware is only an extra boundary.
- Booking-setting and lead-status server actions now require ADMIN or EDITOR. Outreach analytics independently requires ADMIN and ignores caller-supplied identity. The indexing API no longer accepts a signed-cookie fallback after database verification fails.
- Old sessions and sessions issued before password changes are invalidated. Current database roles are enforced. New cookies are HttpOnly, Secure in production, SameSite=Strict, with an eight-hour lifetime.
- Login attempts are limited to five per account per 15 minutes using PostgreSQL transactions and advisory locks shared across server instances. Storage failures deny login.
- Login redirects are confined to local admin routes. Anonymous rendering does not display the admin navigation.
- Removed an embedded Meta token from the source. Meta uses server-side environment credentials and Authorization headers. Public tracking routes return a minimal result, without submitted data or provider error bodies.
- New Sarvam callback tokens travel in echoed webhook metadata, not query parameters. Old in-flight URL-token callbacks need manual reconciliation. Tokens are never returned in the admin dashboard.
- Upgraded Next.js to 15.5.29, Zod to 4.6.7 and SheetJS to 0.20.3; patched mail and transitive dependencies. Kept the compatible Blob 2.4 API without its vulnerable CLI dependency chain. Scoped overrides update PostCSS, UUID, glob and selector parsing.
- Private/API responses have no-store policies. Production CSP no longer permits eval. Framework identification header is disabled.

## Credential response still required

The previously hardcoded Meta token must be revoked and replaced in Meta, then the replacement stored in Vercel environment variables. Removing a token from the current source does not revoke it or remove earlier Git history. No token value is recorded here.

## Scope and limitations

Public HTML, JavaScript, public identifiers (such as Meta Pixel ID), and data intentionally delivered to an authorized browser remain inspectable. HTTPS encrypts transport; it does not hide the browser's own requests from its user. Secret API credentials must stay on the server.

The admin sign-in address remains public. URL secrecy is not an authorization mechanism. MFA or an identity-aware access gateway would be an additional layer; neither is claimed as enabled by this change.

This is a source, dependency and targeted endpoint review, not a certification that no vulnerability exists. Third-party accounts and historical access logs have not been exhaustively investigated.

## Validation

Initial production build passed before the framework upgrade. The updated application source type-checks. Security and voice-analytics regression tests: 25 passing tests (11 security, 14 analytics). The final production lockfile audit reports zero known production or development dependency vulnerabilities. The upgraded build passed on Vercel preview and production. Production deployment dpl_H8PTkd9P57m7hBtQV7tyYpGNA3iU reached READY with commit 287aa9bc9a9efcad8675602c0cbcd9961590837d and the gravityforai.com domain. All 18 live HTTP checks passed: five public pages returned 200, eight private pages redirected to /admin/login without query data, three private APIs denied anonymous requests, and forged-cookie and middleware-header attempts were denied. The local Windows native compiler download stalled; use npm ci to restore the complete local installation when package downloads are available. Authenticated owner sign-in and real provider deliveries have not been exercised.

A scan compared eight local configured secret values against source, public assets and the first browser build, with no matches. This does not cover unknown credentials or historical artifacts.

The production build uses tsconfig.build.json to strictly check the application and generated route types independently of legacy standalone stress/e2e scripts. Those scripts already had baseline type errors and need migration for Next 15; they are not represented as passing. The security and analytics regression suites run separately.

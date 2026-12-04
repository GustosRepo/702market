# MarketElla Admin Security

The admin uses Supabase Auth plus a server-side email allowlist. Access is
checked in the Next.js proxy for early redirects and checked again inside every
admin page/action before privileged database access. Supabase secret keys
belong in server-side environment variables.

## Required production setup

- Set `ADMIN_EMAILS` to the exact lowercase email addresses allowed into admin.
- Set `ADMIN_SESSION_SECRET` to at least 32 random characters to sign admin sessions independently of Supabase API key rotation. Generate one with `openssl rand -base64 48`. When omitted, the app uses `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` for signing, in that order, and still requires at least 32 characters.
- Keep the default 30-minute idle timeout and 12-hour absolute limit, or configure `ADMIN_IDLE_TIMEOUT_MINUTES` and `ADMIN_MAX_SESSION_HOURS`.
- Create those users manually in Supabase Auth; do not expose a public sign-up flow.
- Disable public user sign-ups in Supabase Auth settings.
- Require email confirmation and use long, unique passwords for admin accounts.
- Enable MFA in Supabase and enroll each owner/admin account before launch.
- Keep leaked-password protection and Supabase Auth rate limits enabled.
- The Vercel Marketplace integration supplies `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY`. For existing deployments, the app also accepts `SUPABASE_SERVICE_ROLE_KEY` as a fallback for server-side Supabase requests.
- Use HTTPS in production and rotate credentials immediately after suspected exposure.
- Remove former staff from both `ADMIN_EMAILS` and Supabase Auth, then revoke their sessions.

## Implemented application protections

- `/admin/*` is fail-closed when Supabase or `ADMIN_EMAILS` is missing.
- Authenticated users must also match the server-side allowlist.
- Every admin mutation and CSV export calls `requireAdmin()` independently.
- Admin sessions expire after 30 inactive minutes and always expire after 12 hours by default.
- A signed, HTTP-only, same-site cookie enforces both limits in the proxy and server-side authorization checks.
- The browser heartbeat extends activity only while the admin is actively using the dashboard.
- Login errors do not reveal whether an email is on the allowlist.
- Admin pages and exports are private, non-cacheable, and excluded from indexing.
- Browser responses deny framing, MIME sniffing, camera, microphone, and location access.
- Application uploads are private and reviewed through short-lived signed URLs.
- The service-role Supabase client does not persist or refresh browser sessions.

## Verification before launch

1. Confirm a listed admin can sign in and sign out.
2. Confirm an unlisted Supabase user is redirected to `/admin/login`.
3. Confirm a signed-out request cannot load an admin page, invoke an admin action, or download the CSV export.
4. Confirm admin responses include `Cache-Control: private, no-store` and `X-Robots-Tag: noindex`.
5. Confirm no service-role key appears in browser source, network responses, or the deployed client bundle.
6. Confirm removing an email from `ADMIN_EMAILS` blocks its next request, then revoke that user's Supabase sessions.
7. Confirm an idle session redirects to login after the configured timeout and an active session cannot exceed the absolute limit.

## Public submission protection

Apply `supabase/migrations/20261202010000_submission_limits.sql` to the site's Supabase project before deploying the protected forms. Contact and podcast submissions share a budget of 10 attempts per 15 minutes. Food and general vendor applications share a separate budget of 8. On Vercel the app uses the platform-provided client IP and stores a keyed hash in the database. Outside Vercel all visitors share one bucket per form category.

Create a Cloudflare Turnstile widget restricted to the site's allowed hostnames. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and server-only `TURNSTILE_SECRET_KEY` on the deployment, then rebuild. Verify one contact message in Admin → Messages and one vendor submission in Admin → Applications after deploying. Missing database setup blocks submissions. Missing Turnstile setup also blocks vendor applications.

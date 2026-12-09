# Legacy API server security configuration

The Express API under `artifacts/api-server` serves public content through GET/HEAD requests. All mutation methods are protected by `src/middlewares/admin-mutation.ts`.

Before enabling this service in a deployed environment, configure these server-side variables:

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL used to validate access tokens |
| `SUPABASE_ANON_KEY` | Supabase anon/public API key used only to call Supabase Auth's user endpoint |
| `ADMIN_API_EMAILS` | Comma-separated list of verified administrator email addresses allowed to mutate legacy API content |
| `CORS_ORIGIN` | Comma-separated exact browser origins allowed to call this API |

Important safeguards:

- If any authentication setting is missing or invalid, mutation requests fail closed with HTTP 503.
- A mutation requires a Supabase access token in `Authorization: Bearer <token>`.
- The API validates the token against Supabase Auth; it does not trust request-body roles or email addresses.
- The authenticated email must be confirmed and present in the server-side `ADMIN_API_EMAILS` allowlist.
- Production CORS is closed by default when `CORS_ORIGIN` is not set. The permissive default is limited to local development.
- JSON and URL-encoded request bodies are limited to 100 KB.
- Public GET/HEAD content endpoints remain available.

Do not put `ADMIN_API_EMAILS`, access tokens, or any service-role key in frontend `VITE_*` variables. The current Skiné admin UI writes through the Supabase client; do not assume it uses these legacy Express mutation endpoints.

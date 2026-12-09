# TargetWise Engineering and Delivery Standards

These instructions apply to the Skiné website-builder project and every package in this repository. They supplement existing package-level instructions; do not delete or weaken more-specific security requirements.

## 1. Product and business rules

- Treat this repository as a client-facing Skiné by Ayat website-builder/application. Keep customer-facing content, internal operations, and TargetWise-only business information separate.
- Never expose internal margins, partner arrangements, credentials, private admin notes, customer records, or operational configuration in public pages, API responses, logs, or generated assets.
- Do not invent Skiné services, prices, clinical claims, before/after results, or customer testimonials. Use approved source data and preserve its meaning.
- Consultation and skincare-related content is informational and must not be presented as a diagnosis, prescription, or guaranteed result. Do not turn user-submitted consultation information into automated medical recommendations.
- Do not enable or represent a payment method as active unless the integration is approved, configured, and verified end-to-end. Never collect or store raw card data.
- Do not begin paid client work until the scope and pricing have been reviewed, payment has been confirmed, and Marwan has explicitly authorized development.

## 2. Architecture and package boundaries

- This is a pnpm workspace. Respect the existing package boundaries and shared libraries; avoid duplicating API schemas or database logic across packages.
- The main Skiné frontend is `artifacts/skine-by-ayat` (Vite, React, TypeScript). The API service is `artifacts/api-server` (Express 5, TypeScript, Drizzle). Shared API contracts and database packages live under `lib/`.
- Keep request/response contracts synchronized between API implementation, shared API specifications, generated/client hooks, and validation schemas.
- Use the established Supabase client and database patterns already present. Do not introduce a second persistence/authentication system without explicit architectural approval.
- Keep secrets and privileged integrations in server-side code. Never bundle service-role keys, database credentials, private tokens, or server environment variables into frontend assets.

## 3. Security and privacy

- Treat consultation submissions, contact details, uploaded images, private admin data, and customer-specific content as confidential personal data.
- Enforce authorization on the server for every privileged operation. Hiding a button or route in the frontend is not access control.
- Validate and normalize all untrusted input at API boundaries using the project's shared Zod/API schemas. Reject unexpected fields and enforce sensible length, type, and size limits.
- Protect write endpoints against abuse with appropriate rate limits, authentication/authorization, and safe error handling. Configure CORS narrowly for trusted origins; never use wildcard origins with credentialed requests.
- Handle cookies securely (HttpOnly, Secure in production, appropriate SameSite policy) and avoid logging session identifiers, tokens, consultation contents, or other sensitive payloads.
- For image uploads, validate actual file type/content, size, and allowed formats; generate safe filenames; prevent path traversal and executable uploads; and avoid trusting browser-provided MIME types alone.
- Do not expose private storage URLs or unrestricted upload/delete capabilities. Use scoped access and signed URLs where supported.
- Use parameterized database operations and least-privilege database credentials. Never concatenate user input into SQL.
- Return generic client-facing errors; keep diagnostic detail in sanitized server logs. Do not leak stack traces, SQL errors, secrets, or internal file paths.
- Never bypass authentication, verification, authorization, or security checks to make a flow appear successful.

## 4. Consultation, imagery, and content integrity

- Keep consultation data private and accessible only to authorized staff and the submitting customer where the product explicitly supports it.
- Before/after images require explicit permission for the intended use. Do not expose private originals through public galleries or predictable URLs.
- Preserve image ownership, consent status, and visibility controls when changing upload, display, or deletion flows.
- Do not fabricate, retouch, or materially alter before/after evidence in a way that misrepresents outcomes.
- Ensure generated skincare schedules and PDF content reflect only approved information entered or reviewed by Ayat. Clearly distinguish user-provided information from professional advice.
- Avoid including unnecessary personal data in PDFs, email messages, WhatsApp messages, analytics, or logs.

## 5. API and data integrity

- Keep API handlers small and delegate validation, authorization, and domain logic to the appropriate shared/server modules.
- Apply authentication and ownership checks before reading, updating, or deleting customer-specific records.
- Make state-changing operations safe against duplicate submissions where appropriate; use idempotency or deduplication for retries and external callbacks.
- Use database transactions for related multi-step writes. Handle partial failures explicitly and avoid reporting success before persistence is confirmed.
- Validate pagination, sorting, filters, and identifiers on the server. Do not allow unbounded list queries or arbitrary column selection.
- Ensure administrative settings and pricing changes are protected by server-side role checks and audited where appropriate.

## 6. Frontend and design quality

- Maintain Skiné's approved visual identity and existing responsive behavior. Do not introduce an unrelated visual system or make broad redesigns without approval.
- Build accessible, mobile-first interfaces with semantic HTML, keyboard support, visible focus states, readable contrast, and clear form labels.
- Every async action must have loading, success, empty, and error states as applicable. Prevent accidental duplicate submissions.
- Keep forms understandable and preserve entered values when recoverable errors occur.
- Optimize image delivery, bundle size, and rendering performance. Avoid unnecessary dependencies and oversized client-side libraries.
- Keep customer-facing copy clear and professional. Use American English unless the product's approved content specifies otherwise.

## 7. Engineering workflow and quality gates

- Inspect existing code and package conventions before editing. Prefer small, focused, reviewable changes.
- Use TypeScript strictly; avoid `any`, unsafe casts, disabled lint/type checks, and broad error suppression unless there is a documented, narrowly scoped reason.
- Add or update tests for changed behavior, especially authentication, authorization, consultation handling, uploads, pricing/settings, and API contracts.
- Before marking work complete, run the relevant package typechecks and builds; run tests and security checks available in the repository. Report commands and actual outcomes accurately.
- Do not claim a test passed unless it was run and passed. If the environment prevents execution, state the limitation.
- Never commit secrets, production data, customer uploads, local environment files, build artifacts, or dependency caches.

## 8. Release and production safeguards

- Work on a dedicated feature/fix branch. Do not make changes directly on `main`.
- Do not merge, deploy, alter production environment variables, rotate credentials, run destructive migrations, delete customer data, or change production storage permissions without Marwan's explicit approval.
- Use preview deployments and test accounts for verification. Confirm the target environment before any action that could affect real customers.
- Back up relevant data before approved destructive or schema-changing operations and provide a rollback plan.
- Before release, summarize changed behavior, security implications, tests performed, known limitations, and any manual configuration required.

## 9. Completion reporting

For each task, report:
1. What changed and why.
2. Files/packages affected.
3. Tests, typechecks, and builds actually run, with results.
4. Security/privacy considerations and unresolved risks.
5. Whether deployment or manual configuration is still required.

When requirements are ambiguous or a change could affect customer data, payments, production availability, or security posture, stop and ask for clarification rather than guessing.

# Security

Security baseline for this frontend. The API remains the authority for authn/authz and domain rules.

## Secrets and config

- Never commit `.env`, `.env.local`, or files with real / production credentials.
- Only non-secret values may use `NEXT_PUBLIC_*`. API keys, private JWTs, and refresh tokens must not be embedded in public env vars.
- Published local demo seed passwords may live in `.secrets.example` (and a gitignored `.secrets` copy) for Playwright. Do not put production shopper credentials in the repo.

## Trust boundaries

- The browser is untrusted. Hide/disable UI for UX only; the API enforces authorization.
- Do not reimplement pricing, stock, checkout, or permission decisions in the client.
- Treat API error payloads as data for UX mapping. Prefer structured fields; avoid rendering raw HTML from the API.

## Auth session

- Follow the API's documented session/cookie (or bearer) contract from OpenAPI.
- Prefer httpOnly, Secure cookies when the API provides them. Avoid storing long-lived tokens in `localStorage` unless the API contract forces it and risks are documented.
- Keep access tokens in memory only. Missing or near-expiry access tokens are restored through the API's HttpOnly refresh cookie; never persist access or refresh tokens in `localStorage` / `sessionStorage`.
- Session bootstrap, proactive refresh, and domain-`401` recovery share one single-flight refresh because refresh tokens rotate. A same-origin Web Lock also serializes refresh/logout across tabs. Retry a domain request once with the new Bearer.
- Only refresh HTTP `401` (or a retry that is still `401`) proves the session is invalid. Refresh `429`, `5xx`, network failures, and malformed success responses keep session state and surface a retryable error instead of forcing login.

## Dependencies and supply chain

- Keep dependencies updated. Dependency Review blocks pull requests that add or change a dependency with a high or critical advisory (`.github/workflows/ci.yml`). The full `npm audit --omit=dev --audit-level=high` runs weekly and on pull requests into `master` (`.github/workflows/dependency-audit.yml`).
- CodeQL scans the TypeScript sources and the workflows on pushes and PRs into `master` and `develop`, and weekly ([`.github/workflows/codeql.yml`](.github/workflows/codeql.yml)). Findings show under Security > Code scanning; no required check depends on it.
- Prefer generating the API client from OpenAPI over hand-rolled HTTP that can drift and skip validation.

## Reporting a vulnerability

**Please do NOT open a public GitHub issue for security vulnerabilities.**

If you discover a security vulnerability in this UI or its handling of the API:

1. **Email**: [rbdz@hotmail.fr](mailto:rbdz@hotmail.fr)
2. **Subject**: `[SECURITY] ecommerce-store-web: Brief description`
3. **Include**: description, steps to reproduce, potential impact, suggested fix (if any)

You can also use GitHub **Private vulnerability reporting** on this repository when exploit detail is sensitive.

### Response timeline

- **Acknowledgment**: Within 48 hours
- **Initial assessment**: Within 5 business days
- **Fix or mitigation**: Dependent on severity

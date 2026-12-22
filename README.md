# E-commerce Store Web

<p align="center">
  <a href="https://github.com/raouf-b-dev/ecommerce-store-web/actions"><img src="https://github.com/raouf-b-dev/ecommerce-store-web/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white" alt="TypeScript"></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black" alt="React"></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-App%20Router-black?style=flat&logo=next.js&logoColor=white" alt="Next.js"></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white" alt="Tailwind CSS"></a>
  <a href="https://tanstack.com/query"><img src="https://img.shields.io/badge/TanStack-Query-FF4154?style=flat&logo=react-query&logoColor=white" alt="TanStack Query"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License"></a>
</p>

> Customer storefront for the [E-commerce Store API](https://github.com/raouf-b-dev/ecommerce-store-api). Next.js 16 App Router. Business rules stay in the API.

<p align="center">
  <img src="docs/assets/storefront-walkthrough.webp" alt="Storefront walkthrough: catalog, cart, checkout" width="800" />
</p>

## Table of Contents

- [What this is](#what-this-is)
- [Demo](#hosted-demo)
- [Quick start](#quick-start)
- [Architecture](#architecture)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Documentation](#documentation)
- [Related repositories](#related-repositories)
- [Project layout](#project-layout)
- [Customizing the storefront](#customizing)
- [Contributing](#contributing)
- [License](#license)

---

<a id="what-this-is"></a>

## What this is

Next.js App Router storefront for the NestJS ecommerce API. Catalog, cart, checkout, orders, and customer account management are wired against the live OpenAPI contract. Remaining work is tracked in [`docs/ROADMAP.md`](docs/ROADMAP.md).

This app handles UI, routing, and client caching only. Pricing, stock, checkout orchestration, auth, and permissions stay in the API.

**Current limits**

| Topic            | Status                                                                 |
| :--------------- | :--------------------------------------------------------------------- |
| Application code | Port **3100**. Catalog, cart, checkout, orders, and account are live (mock payments). Further hardening is tracked in [`docs/ROADMAP.md`](docs/ROADMAP.md). |
| Payments         | Mock adapter behind a swappable hexagonal port (no live card UI / Stripe Elements). |
| Guest cart       | None. Add to cart requires a signed-in account because the API has no guest cart. |
| Hosted demo      | In progress (see [Demo](#hosted-demo)). Local full stack: [ecommerce-platform](https://github.com/raouf-b-dev/ecommerce-platform). |

---

<a id="hosted-demo"></a>

## Demo

Run the full stack locally with the [ecommerce-platform](https://github.com/raouf-b-dev/ecommerce-platform) repo (`docker compose up`). A hosted public demo is in progress (shoppers register when live).

Sign-in accounts for a local run: [platform README](https://github.com/raouf-b-dev/ecommerce-platform#local-demo-sign-in-demo_read_onlyfalse). Seed env keys: [API SEEDING.md](https://github.com/raouf-b-dev/ecommerce-store-api/blob/develop/docs/development/SEEDING.md).

---

<a id="quick-start"></a>

## Quick start

Requires Node.js 24 or newer (recommended: `.nvmrc`, currently 26) and npm 12.2.1, pinned through `devEngines.packageManager` in `package.json` because no Node release bundles npm 12 yet. Run `npm install -g npm@12.2.1` once; see [CONTRIBUTING](CONTRIBUTING.md#npm-version-policy).

1. `npm ci`
2. `npm run env:init` (copies `.env.example` to `.env.local`; create `.secrets` for later Playwright)
3. Start the API from the [API README](https://github.com/raouf-b-dev/ecommerce-store-api) on port **3000**. CORS must allow `http://localhost:3100` with credentials.
4. `npm run dev` - storefront at [http://localhost:3100](http://localhost:3100)

### Without the API

`npm run dev:mock` starts MSW handlers for shopper paths (catalog, cart, checkout). On the sign-in page, "Sign in as demo shopper" signs in with the demo account in one click. Playwright still needs a live API.

`npm run dev` and `npm run start` both bind **3100**. Stop one before starting the other.

Regenerate OpenAPI types (API must be running): `npm run api:generate`.

Client rules: [`docs/API-INTEGRATION.md`](docs/API-INTEGRATION.md). Security baseline: [`SECURITY.md`](SECURITY.md).

### Docker image (GHCR)

Published as `ghcr.io/raouf-b-dev/ecommerce-store-web` on pushes to `master` and on `v*` tags (linux/amd64 and linux/arm64). Listens on **3100**. Published builds bake `NEXT_PUBLIC_API_BASE_URL=http://localhost:3000` and `NEXT_PUBLIC_STOREFRONT_ORIGIN=http://localhost:3100` with `NEXT_PUBLIC_ALLOW_LOOPBACK_ORIGIN=true`. Override at run time with `API_BASE_URL` (browser, via `/runtime-config.js`) and `API_INTERNAL_BASE_URL` (server-side fetches).

```bash
docker pull ghcr.io/raouf-b-dev/ecommerce-store-web:0.8.0
docker run --rm -p 3100:3100 \
  -e API_BASE_URL=http://localhost:3000 \
  -e API_INTERNAL_BASE_URL=http://localhost:3000 \
  ghcr.io/raouf-b-dev/ecommerce-store-web:0.8.0
```

Error tracking with Sentry is off by default. Set `SENTRY_DSN` (and optionally `SENTRY_ENVIRONMENT` and `SENTRY_RELEASE`) on the container to report server request errors and browser errors. Events carry the stack, the route and the path without its query string; headers, cookies and user data stay out ([`src/lib/error-tracking/`](src/lib/error-tracking/)). Without a DSN the browser never downloads the SDK.

For the full stack, use ecommerce-platform.

---

<a id="architecture"></a>

## Architecture

```text
Browser -> Next.js (RSC + client components) -> versioned HTTP API -> ecommerce-store-api
```

| Rule        | Detail                                                                             |
| :---------- | :--------------------------------------------------------------------------------- |
| Boundary    | Do not reimplement stock, pricing, or RBAC here. Show API errors clearly.          |
| Data access | Typed client from the API OpenAPI/Swagger spec. No BFF.                            |
| Rendering   | Server Components by default. Catalog RSC is unauthenticated on purpose.           |
| Client data | TanStack Query for session, cart, checkout, and orders.                            |
| Auth        | In-memory access token + HttpOnly refresh cookie on the API origin.                |
| Cart        | Authenticated only (`manage_own_cart`). No guest basket.                           |
| Checkout    | Idempotency headers as OpenAPI documents; poll own order for SAGA completion.      |

---

<a id="screenshots"></a>

## Screenshots

Captured from `npm run dev:mock` (MSW). Mock payments; run the full stack locally until the hosted demo is live.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshot-home-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshot-home-light.png">
    <img alt="Shop homepage with hero, category tiles, and new arrivals" src="docs/assets/screenshot-home-dark.png" width="800" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshot-catalog-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshot-catalog-light.png">
    <img alt="Product catalog with category filters and search" src="docs/assets/screenshot-catalog-dark.png" width="800" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshot-product-detail-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshot-product-detail-light.png">
    <img alt="Product detail page" src="docs/assets/screenshot-product-detail-dark.png" width="800" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshot-cart-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshot-cart-light.png">
    <img alt="Shopping cart with line item" src="docs/assets/screenshot-cart-dark.png" width="800" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshot-checkout-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshot-checkout-light.png">
    <img alt="Checkout shipping form" src="docs/assets/screenshot-checkout-dark.png" width="800" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshot-order-confirmation-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshot-order-confirmation-light.png">
    <img alt="Order confirmation" src="docs/assets/screenshot-order-confirmation-dark.png" width="800" />
  </picture>
</p>

Regenerate: [`docs/assets/README.md`](docs/assets/README.md).

---

<a id="tech-stack"></a>

## Tech stack

| Layer          | Choice                                                              |
| :------------- | :------------------------------------------------------------------ |
| Framework      | Next.js 16 App Router (`cacheComponents`, Turbopack)                |
| UI             | React 19                                                            |
| Language       | TypeScript (strict)                                                 |
| Styling        | Tailwind CSS v4 + shadcn/ui (Radix)                                 |
| Public reads   | React Server Components (unauthenticated catalog)                   |
| Client data    | TanStack Query (session, cart, checkout, orders)                    |
| Local UI state | React state (no global store for server data)                       |
| Forms          | React Hook Form + Zod                                               |
| API            | `openapi-fetch` + generated OpenAPI types                           |
| Tests          | Vitest, Testing Library, Playwright                                 |

---

<a id="documentation"></a>

## Documentation

| Document                                             | Description                                                                                       |
| :--------------------------------------------------- | :------------------------------------------------------------------------------------------------ |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)                 | Fork workflow, setup, PR expectations                                                             |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)           | Community standards                                                                               |
| [`SECURITY.md`](SECURITY.md)                         | Frontend security baseline                                                                        |
| [`CHANGELOG.md`](CHANGELOG.md)                       | Released versions                                                                                 |
| [`docs/ROADMAP.md`](docs/ROADMAP.md)                 | Delivery plan, Next.js 16 conventions, ship gates                                                 |
| [`docs/API-INTEGRATION.md`](docs/API-INTEGRATION.md) | Client integration rules (OpenAPI is the contract)                                                |
| [`docs/README.md`](docs/README.md)                   | Docs index                                                                                        |
| [`docs/ai/README.md`](docs/ai/README.md)             | Agent and conventions docs                                                                        |
| [`docs/architecture/ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md) | System context                                                                                    |
| [`AGENTS.md`](AGENTS.md)                             | Agent entry point and contributor rules                                                           |
| API docs                                             | [`ecommerce-store-api/docs`](https://github.com/raouf-b-dev/ecommerce-store-api/tree/master/docs) |

---

<a id="related-repositories"></a>

## Related repositories

| Repository                                                                              | Role        |
| :-------------------------------------------------------------------------------------- | :---------- |
| [`ecommerce-store-api`](https://github.com/raouf-b-dev/ecommerce-store-api)             | Backend API |
| [`ecommerce-admin-dashboard`](https://github.com/raouf-b-dev/ecommerce-admin-dashboard) | Admin SPA   |

Each repository runs independently. Clone companions from the table when you need a full local stack.

---

<a id="project-layout"></a>

## Project layout

```
src/
  app/                    # thin routes, layouts, metadata; (shop)/(auth)/(account)
  components/
    layout/               # header, footer, skip link, mobile nav
    theme/                # light/dark/system
    feedback/             # QueryStateAlert, QueryLoading, ActionErrorAlert
    ui/                   # shadcn primitives + StatusBadge
  features/
    auth/                 # login, register, change-password
    catalog/              # RSC list/detail, SEO
    cart/                 # authenticated cart
    checkout/             # idempotent checkout + order polling
    health/               # /status diagnostics
  lib/
    api/generated/        # OpenAPI schema.d.ts
    api/browser-client.ts # session + mutations
    api/server-client.ts  # RSC OpenAPI client
    format.ts
    list-filters.ts
    utils.ts
docs/
  API-INTEGRATION.md
  ROADMAP.md
  ai/                     # agent conventions
  architecture/           # ADRs
```

---

<a id="customizing"></a>

## Customizing the storefront

Shop name, tagline, description, and the support address live in [`src/lib/shop.ts`](src/lib/shop.ts). Accent colors live in [`src/app/globals.css`](src/app/globals.css). The favicon lives in [`src/app/icon.svg`](src/app/icon.svg). Replace the support address in `shop.ts` before going live.

---

<a id="contributing"></a>

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Please follow the [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

---

<a id="license"></a>

## License

[MIT](LICENSE)

---

Built by [Abderaouf Bouzerara](https://github.com/raouf-b-dev) | [Issues](https://github.com/raouf-b-dev/ecommerce-store-web/issues) | [Repository](https://github.com/raouf-b-dev/ecommerce-store-web)

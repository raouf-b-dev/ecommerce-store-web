# Audit: Semantic OKLCH primitives, font alignment, and RTL accessibility readiness (ecommerce-store-web)

Date: 2026-12-16
Repos: `raouf-b-dev/ecommerce-store-web` at `8d59727` (`develop`)
Method: Cross-repository UI architecture audit comparing `ecommerce-store-web`, `ecommerce-admin-dashboard`, and `tijara-desktop`.

Verdict: **Clean Tailwind v4 OKLCH foundation and WAI-ARIA `SegmentedControl`, weakened by raw Tailwind colors and domain coupling in `StatusBadge`, font drift against `ecommerce-admin-dashboard`, and physical directional CSS plus LTR-only arrow keys.**

## Request

Bring `ecommerce-store-web` into token, typography, semantic-primitive, and RTL alignment with `ecommerce-admin-dashboard` and `tijara-desktop`.

## Decisions locked

| Id | Decision |
| :--- | :--- |
| D1 | Remove raw Tailwind utility colors (`bg-amber-100`, `bg-rose-100`, `bg-cyan-500`) and `OrderStatus` domain coupling from `ui/status-badge.tsx`; drive variants purely from semantic OKLCH `--tint-*` tokens. |
| D2 | Unify typography on `@fontsource-variable/inter` (matching `ecommerce-admin-dashboard` and `tijara-desktop`) and align semantic status CSS token names (`--positive`, `--negative`, `--warning`, `--tint-1..5`). |
| D3 | Convert physical directional classes to logical CSS utilities and reverse `ArrowLeft`/`ArrowRight` stepping in `SegmentedControl` when `dir="rtl"`, verified with Vitest and Playwright RTL/axe checks. |

## Findings

| Id | Sev | Verdict | Title | Stage |
| :--- | :--- | :--- | :--- | :--- |
| ESW-1 | Medium | Confirmed | ui/status-badge.tsx uses raw Tailwind palette colors and embeds OrderStatus domain logic | Stage 1 |
| ESW-2 | Low | Confirmed | Font choice (Google Geist) and semantic status token names drift from admin dashboard and Tijara | Stage 1 |
| ESW-3 | Medium | Confirmed | Physical directional CSS and LTR-only SegmentedControl arrow keys break RTL | Stage 2 |

## Milestone plan

- `Stage 1: Semantic token compliance and token parity`
- `Stage 2: RTL-safe logical CSS and keyboard directionality`

## Out of scope

- Extracting a separate shared React npm package.
- Tijara API/Desktop work (tracked in `tijara-api` and `tijara-desktop`).

# ReValuate — Frontend Implementation Plan

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Vitest

## 1. Design tokens (sampled from `docs/ui-screens`)

| Token | Value | Usage |
| --- | --- | --- |
| `cream` | `#f7f5ef` | App/page background |
| `cream-deep` | `#efecdf` | Alternating marketing band |
| `white` | `#ffffff` | Cards, inputs |
| `forest` | `#193d32` | Primary buttons, footer, dark bands, headings |
| `forest-deep` | `#122e25` | Footer hover / pressed states |
| `sand` | `#e8ddc8` | Info cards, inactive pills, marketing band |
| `sand-soft` | `#f0e7d5` | Recommendation highlight |
| `sage` | `#b7c9a8` | Secondary buttons, completed steps, chart fill |
| `sage-soft` | `#d9dfd5` | Chart track |
| `rust` | `#b05c3e` | Eyebrow labels (`ADD PRODUCT`, `PRICE ESTIMATION`) |
| `ink` | `#1b2b23` | Body text |
| `muted` | `#6f7166` | Secondary text, hints |
| `line` | `#e8e4da` | Card borders, dividers |

- **Type**: `Instrument Serif` for editorial/display headings (landing, auth, sustainability), `Inter` for app UI and all body copy.
- **Radius**: cards `16px`, panels `12px`, buttons/inputs `8px`, pills fully rounded.
- **Shadow**: none on cards (1px `line` border), soft shadow only on modals/dropdowns.
- Buttons: primary = forest fill, white text; secondary = white fill, forest border/text; sage = sage fill, forest text.

## 2. Screens → routes

Public (`SiteNavbar` + `SiteFooter`, cream canvas)

| Route | Design source |
| --- | --- |
| `/` | 01 Landing Page |
| `/login` | 03 Login |
| `/signup` | 02 Sign Up |
| `/forgot-password` | 03b Forgot Password |
| `/reset-password?token=` | 03b Forgot Password (completion step) |
| `/how-it-works` | derived from Landing "Less effort. More possibility." |
| `/sustainability` | Educational Content |
| `/sustainability/[slug]` | 23 Article Details (resell / repair / recycle / donate) |

Authenticated (`AppNavbar` with mobile drawer + `SiteFooter`)

| Route | Design source |
| --- | --- |
| `/dashboard` | 16 User Dashboard |
| `/products` | 04 Products Catalog, 04b Empty search |
| `/products/[id]` | 05 Product Details |
| `/products/new` | 07 Basic info → 08 Characteristics → 09 Review (+added / error states) |
| `/products/[id]/edit` | 10 Edit Product |
| `/products/[id]/evaluate` | 06 Product Evaluation Entry |
| `/products/[id]/evaluate/price` | 11 Processing → 12 Price Result |
| `/products/[id]/evaluate/usage` | 11 Processing → 13 Usage Result |
| `/products/[id]/evaluate/summary` | 11 Processing → 14 Combined Summary (Save Evaluation) |
| `/my-products` | 17 My Products, 17b Delete confirmation |
| `/predictions` | 15 Prediction History |
| `/predictions/[id]` | 14 Combined Summary (stored evaluation) |
| `/account` | User Account (overview / settings) |
| `/account/edit` | User Account (edit profile state) |
| `/account/settings` | User Account (account settings) |

States: every data view ships skeleton, empty and error states; mutations use toasts.

## 3. API surface (all 28 requests in the collection)

Base `API_BASE_URL` (default `https://51.21.15.38`) + `/api/v1`. Success `{ data }`, error `{ error: { code, message, details?, requestId } }`.

| # | Endpoint | Frontend use |
| --- | --- | --- |
| 1 | `GET /health` | live smoke test |
| 2 | `POST /auth/register` | `/signup` |
| 3 | `POST /auth/login` | `/login` |
| 4 | `POST /auth/refresh` | session refresh (server proxy) |
| 5 | `POST /auth/logout` | logout action |
| 6 | `POST /auth/forgot-password` | `/forgot-password` |
| 7 | `POST /auth/reset-password` | `/reset-password` |
| 8 | `GET /users/me` | session hydration, `/account` |
| 9 | `PATCH /users/me` | `/account/edit` |
| 10 | `POST /users/me/avatar` | account avatar uploader |
| 11 | `DELETE /users/me/avatar` | account avatar removal |
| 12 | `GET /catalog/options` | every product form & filter facet |
| 13 | `GET /products` | catalog, dashboard cards |
| 14 | `POST /products` (multipart: `payload` + `images`) | Add Product wizard |
| 15 | `GET /products/{id}` | product detail, edit, evaluate |
| 16 | `GET /users/me/products` | My Products |
| 17 | `PATCH /products/{id}` | Edit Product |
| 18 | `DELETE /products/{id}` | My Products / detail delete |
| 19 | `POST /products/{id}/predictions/price` | `/evaluate/price` |
| 20 | `POST /products/{id}/predictions/usage` | `/evaluate/usage` |
| 21 | `POST /products/{id}/predictions` | `/evaluate/summary` |
| 22 | `POST /products/{id}/evaluations` | Save Evaluation |
| 23 | `GET /evaluations` | Prediction history |
| 24 | `GET /evaluations/{id}` | `/predictions/[id]` |
| 25 | `GET /dashboard/summary` | `/dashboard` |

Auth: bearer access token + rotating refresh token. Both live in httpOnly cookies, so the browser never handles raw tokens. All browser calls go to `/api/proxy/*`; the route handler attaches `Authorization`, refreshes once on `401 UNAUTHENTICATED`, and streams the backend response back. Login/register/logout/refresh use dedicated `/api/session/*` handlers.

## 4. Testing

`tests/integration/` — Vitest suites per module assert URL, method, auth header, query serialisation, JSON/multipart bodies, envelope parsing and error normalisation against the Postman payloads. Live checks (`GET /health`, plus authenticated reads when `LIVE_EMAIL` / `LIVE_PASSWORD` are present) run only when `LIVE_API=1`.

Gates: `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`.

## 5. Delivery status

Screens shipped: landing, signup, login, forgot/reset password, how it works, sustainability index + 4 articles, dashboard, catalog, product detail, add-product wizard (3 steps + success), edit product, my products (+ delete modal), evaluation entry, price, usage and combined summary, prediction history, evaluation detail, account overview, edit profile, account settings, 404 and error boundaries for both shells.

Verification (all green):

- `npm run type-check` — 0 errors.
- `npm run lint` — 0 errors and 0 warnings.
- `npm run test` — 39 contract tests across 8 files (api client transport/errors + every service module); `live.test.ts` is skipped unless `LIVE_API=1`.
- `npm run build` — production build succeeds; 23 routes, static where possible.
- `npm run test:live` — 4/4 live checks passed against `https://51.21.15.38` (health, catalog options, unauthenticated 401); the authenticated flow needs `LIVE_EMAIL` / `LIVE_PASSWORD`.

Environment: only `API_BASE_URL` (defaults to `https://51.21.15.38`) is required in `.env.local`; no secrets are exposed to the browser.

# Pachmisheli — Fresh Groceries, One Basket

A production-style **multi-vendor grocery marketplace** frontend for Bangladesh, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **next-intl**. Customers shop from multiple local sellers in one cart, while sellers manage their store and admins manage delivery, catalog content, and seller payouts.

**Live demo:** [sobji-bazar-chi.vercel.app](https://sobji-bazar-chi.vercel.app)  
**Backend API:** [sobji-bazar-backend.vercel.app](https://sobji-bazar-backend.vercel.app)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![next-intl](https://img.shields.io/badge/i18n-English_%2F_বাংলা-2E7D32)](#-bilingual-english--বাংলা)

---

## 📸 Screenshots

### Desktop

![Pachmisheli desktop homepage](docs/screenshots/desktop-home.png)

| Product details | Weekly discounts |
| --- | --- |
| <img src="docs/screenshots/desktop-product.png" alt="Product details page" width="100%" /> | <img src="docs/screenshots/desktop-weekly-discount.png" alt="Weekly discount page" width="100%" /> |

### Mobile

| Home | Product | Shop |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-home.png" alt="Mobile homepage" width="260" /> | <img src="docs/screenshots/mobile-product.png" alt="Mobile product details" width="260" /> | <img src="docs/screenshots/mobile-shop.png" alt="Mobile shop" width="260" /> |

---

## ✨ Features

### Storefront
- Multi-vendor catalog with categories, product variants, stock status, and image gallery
- Search, category pages, filters, sorting, and responsive deals sections
- Guest cart + authenticated cart merge, wishlist with header badge, and single delivery address checkout
- Weekly discounts with countdown timer and campaign-specific offers
- Best-selling and trending product sections backed by real order/activity metrics
- Product reviews & ratings from delivered orders
- Fully responsive layout for mobile, tablet, and desktop

### Bilingual — English / বাংলা
- Locale-prefixed routes: `/en/...` and `/bn/...` using **next-intl**
- Language switcher in the header, auth pages, and dashboard
- Bilingual database content (`nameBn`, `descriptionBn`, banner fields) with English fallback
- Bangla and English UI catalogs for storefront, auth, customer, seller, and admin areas

### Accounts & Dashboards
- Email/password auth with email OTP verification + Google OAuth
- Cookie-based sessions with role-based access (`CUSTOMER`, `SELLER`, `ADMIN`)
- **Customer dashboard:** overview, orders, order details, reviews, saved address
- **Seller dashboard:** products, read-only orders, earnings & weekly payouts, reviews, weekly offers, store settings
- **Admin dashboard:** sellers, seller applications, products, categories, banners, weekly discounts, delivery slots, orders & managed delivery flow, seller payouts, reviews, users

### Managed Marketplace
- Orders are split into seller packages and fulfilled by the platform admin
- Admin controls delivery transitions (`CONFIRM`, `OUT_FOR_DELIVERY`, `DELIVERED`, cancel) with stock restoration
- Commission-based seller earnings and weekly payout settlement
- Role separation: only customer accounts can purchase; sellers cannot buy products

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Proxy/Middleware) |
| UI | React 19, Tailwind CSS 4, Radix/shadcn-style primitives, lucide-react |
| Language | TypeScript 5 (ESM) |
| i18n | next-intl 4 (`en`, `bn`) |
| State / Data | React Context (`Auth`, `Cart`), typed `fetch` API client |
| Notifications | react-hot-toast |
| Contact form | EmailJS (optional) |
| Deployment | Vercel |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ (tested on Node 24)
- pnpm (or npm)
- Running backend API (default `http://localhost:5000`)

### Installation

```bash
git clone <frontend-repo-url>
cd sobuj-bazar
pnpm install
```

### Environment variables

```bash
cp .env.example .env.local
```

| Variable | Example / Fallback | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://sobji-bazar-backend.vercel.app` (code fallback: `http://localhost:5000`) | Backend API base URL |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID` | — | Contact form (optional) |
| `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` | — | Contact form (optional) |
| `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` | — | Contact form (optional) |

> In the browser, API requests go through the Next.js rewrite at `/api/*`, keeping auth cookies first-party.

### Run locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) — you will be redirected to `/en` (or `/bn` for Bangla).

### Production build

```bash
pnpm build
pnpm start
```

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start development server with hot reload |
| `pnpm build` | Create optimized production build |
| `pnpm start` | Serve production build locally |
| `pnpm typecheck` | Run TypeScript type checking (`tsc --noEmit`) |

---

## 📁 Project Structure

```text
src/
├── app/
│   └── [locale]/
│       ├── (storefront)/      # Home, shop, categories, product, cart, checkout, wishlist...
│       ├── (auth)/            # Login, register, verify email, forgot/reset password
│       └── (dashboard)/       # Customer /account, seller /seller, admin /admin
├── components/
│   ├── home/                  # Hero, category rails, deals, best-selling, trending
│   ├── foods/                 # Product card & product details
│   ├── shop/                  # Shop browser filters/sort
│   ├── dashboard/             # Dashboard shell, product form, shared dashboard UI
│   ├── layout/                # Header, footer, location bar, language switcher
│   ├── reviews/               # Product reviews & order item reviews
│   └── ui/                    # Reusable UI primitives
├── i18n/                      # next-intl routing, request config, navigation helpers
├── lib/                       # API client, auth context, cart context, helpers
├── proxy.ts                   # next-intl middleware proxy
└── types/                     # API types

messages/
├── en.json, bn.json                       # Base catalogs
└── en/, bn/
    ├── admin-content.json                 # Admin catalog pages
    ├── admin-ops.json                     # Admin operations pages
    ├── seller-pages.json                  # Seller dashboard pages
    └── dashboard-shared.json              # Shared dashboard & account pages

docs/
├── I18N.md                    # Internationalization notes
└── screenshots/               # README screenshots
```

---

## 🌐 Bilingual (English / বাংলা)

- Routes are locale-prefixed: `/en` and `/bn`; `/` redirects to the preferred locale (`NEXT_LOCALE` cookie).
- All links and navigation use helpers from `src/i18n/navigation.ts` so the active locale is preserved.
- Dashboard products/categories/banners use `localize(locale, en, bn)` with English fallback when Bangla content is missing.
- See [docs/I18N.md](docs/I18N.md) for architecture, adding strings, and bilingual database fields.

---

## 📄 License

This project is developed for portfolio and demonstration purposes.

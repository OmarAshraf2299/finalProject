# FreshCart 🛒

FreshCart is a full e-commerce storefront built with **Next.js 16 (App Router)**, **React 19** and **TypeScript**.
Shoppers can browse and search products, filter by category and brand, manage a cart and wishlist, check out
with cash on delivery or card (Stripe), and track their orders. All data comes from the
[Route E-commerce API](https://documenter.getpostman.com/view/5709532/2s93JqTRWN).

The UI follows the FreshCart design (green brand palette, hero slider, feature cards, product cards).

## ✨ Features

### Shopping
- **Home** — auto-playing hero slider, shipping/payment/returns/support highlights, *Shop by Category* and featured products
- **Shop** (`/products`) — all products with title/brand/category search, sorting (price, rating, best selling) and **infinite scroll** (also on category and brand pages)
- **Categories** (`/categories`, `/categories/[id]`) — category grid, subcategory filter chips and the category's products
- **Brands** (`/brands`, `/brands/[id]`) — brand grid and each brand's products
- **Product details** (`/product/[id]`) — image gallery, price/discount, rating, stock, add to cart / wishlist, related products

### Cart
- **Cart** (`/cart`) — change quantities, remove items, clear cart, order summary
- **Guest cart** — visitors can shop without an account; the cart is saved on their device and
  **merged into their account** when they sign in (quantities are added together)
- **Coupon / promo codes** — apply a code in the order summary to see the discounted total (signed-in users)

### Account (login required)
- **Wishlist** (`/wishlist`) — saved products; the heart icon on every product card stays in sync
- **Checkout** (`/checkout`) — validated shipping address, **cash on delivery** or **card payment via Stripe**
- **Orders** (`/allorders`) — order history with payment and delivery status (Stripe returns here after paying)
- **Order tracking** (`/allorders/[id]`) — a timeline per order (placed → preparing & shipping → delivered) with items, payment and address
- **Profile** (`/profile`) — account details, quick links and password change

### Authentication
- Sign up, sign in and a 3-step **forgot password** flow (email → reset code → new password)
- Sessions handled by **NextAuth.js** (JWT strategy); the API token is kept server-side inside the encrypted session cookie
- Protected routes enforced by Next.js **Proxy** (`src/proxy.tsx`), with a `callbackUrl` back to the requested page

### UX
- Responsive layout (mobile menu, 2-column product grid on phones)
- Toast notifications, loading skeletons, empty states, a custom 404 page and a friendly error page with *Try again*
- Open Graph / Twitter metadata so shared product links show a preview image

## 🧰 Tech Stack

| Area | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Components, Server Actions, Turbopack) |
| UI runtime | React 19 with the React Compiler |
| Language | TypeScript |
| Styling | Tailwind CSS 4, `tw-animate-css` |
| UI components | [shadcn/ui](https://ui.shadcn.com) on Radix UI, `class-variance-authority` |
| Icons | [Lucide React](https://lucide.dev) |
| Auth | [NextAuth.js 4](https://next-auth.js.org) (Credentials provider, JWT sessions) |
| Forms & validation | React Hook Form + Zod (`@hookform/resolvers`) |
| Carousel | Swiper 12 (autoplay + pagination) |
| Notifications | Sonner |
| Backend | [Route E-commerce API](https://documenter.getpostman.com/view/5709532/2s93JqTRWN) |
| Payments | Stripe Checkout (created through the Route API) |
| Hosting & analytics | Vercel, `@vercel/analytics` |
| Testing | [Playwright](https://playwright.dev) end-to-end tests |
| CI | GitHub Actions + Dependabot |

## 🔌 Route API usage

Base URL: `https://ecommerce.routemisr.com/api/v1` (the cart uses `/api/v2/cart`).

| Feature | Endpoints |
| --- | --- |
| Catalogue | `GET /products`, `/products/:id`, `/categories`, `/categories/:id/subcategories`, `/brands` |
| Auth | `POST /auth/signup`, `/auth/signin`, `/auth/forgotPasswords`, `/auth/verifyResetCode`, `PUT /auth/resetPassword`, `GET /auth/verifyToken` |
| Cart | `GET/POST/DELETE /v2/cart`, `PUT/DELETE /v2/cart/:productId`, `PUT /v2/cart/applyCoupon` |
| Wishlist | `GET/POST /wishlist`, `DELETE /wishlist/:productId` |
| Orders | `POST /orders/:cartId` (cash), `POST /orders/checkout-session/:cartId` (card), `GET /orders/user/:userId` |
| Account | `PUT /users/changeMyPassword` |

Authenticated requests send the user's API token in a `token` header. They are made from **Server Actions**
(`src/app/_actions`), so the token never reaches the browser.

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ and npm

### Setup
```bash
npm install
```

Create a `.env` file in the project root (it is git-ignored — never commit it):

```env
# Any long random string, used to encrypt the session cookie.
# NEXTAUTH_SECRET is also accepted.
BETTER_AUTH_SECRET=replace-with-a-long-random-string

# The URL the app runs on
NEXTAUTH_URL=http://localhost:3000
```

Generate a secret with `openssl rand -base64 32`.
On Vercel, add the same variables under **Project → Settings → Environment Variables**.

### Scripts
```bash
npm run dev     # start the dev server on http://localhost:3000
npm run build   # production build
npm start       # run the production build
npm run lint    # ESLint
npm run typecheck  # TypeScript check
npm run test:e2e   # Playwright end-to-end tests (starts the dev server if none is running)
```

> Open the app at **http://localhost:3000** (not with VS Code "Live Server") — sign-in expects that address.

## ✅ Testing & CI

End-to-end tests live in `e2e/`. They cover the home page, search, categories, product details,
infinite scroll, the guest cart, protected-route redirects and the 404 page.

Locally they use your installed Google Chrome. For the first run on a machine without Chrome:
`npx playwright install chromium`.

A logged-in test (guest cart → sign in → merged cart → checkout page) runs only when these are set;
it never places an order:

```env
FRESHCART_TEST_EMAIL=...
FRESHCART_TEST_PASSWORD=...
```

**GitHub Actions** (`.github/workflows/ci.yml`) runs on every pull request and push to `main`:
type-check, lint, production build, then the Playwright tests. To run the logged-in test in CI, add
`FRESHCART_TEST_EMAIL` and `FRESHCART_TEST_PASSWORD` as repository secrets
(**Settings → Secrets and variables → Actions**). **Dependabot** opens weekly dependency-update PRs.

### Workflow
1. Create a branch: `git checkout -b feature/my-change`
2. Push it and open a pull request; Vercel builds a preview URL and CI runs the checks
3. Merge into `main` only when CI is green — that deploys the live site

## 📁 Project Structure

```
src/
├── app/
│   ├── (auth)/              # login, signup, forgot-password + shared auth layout
│   ├── _actions/            # Server Actions: cart, wishlist, orders, user
│   ├── _components/         # Navbar, Footer, ProductCard, PageHeader, InfiniteProductGrid, ...
│   ├── _context/            # Cart and Wishlist React contexts
│   ├── _providers/          # NextAuth SessionProvider wrapper
│   ├── api/auth/            # NextAuth route handler
│   ├── products/            # shop page (search, sort, filters)
│   ├── categories/          # categories list + category page
│   ├── brands/              # brands list + brand page
│   ├── product/[id]/        # product details
│   ├── cart/  wishlist/  checkout/  allorders/  profile/
│   ├── layout.tsx           # root layout: loads session, cart and wishlist
│   └── page.tsx             # home page
├── components/ui/           # shadcn/ui components
├── lib/                     # API base URL, NextAuth config, session-token helper
├── services/                # catalogue data fetching (products, categories, brands)
├── types/                   # TypeScript types for products, cart and orders
├── assets/images/           # logo and hero image
└── proxy.tsx                # route protection (Next.js 16 replacement for middleware)
```

## 📄 License

This is a private educational project. Product data and images belong to the Route API.

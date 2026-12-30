# AURELIA — E-Commerce Product Catalog & Interactive Shopping Cart

Week 3 · Task 4: A contemporary editorial e-commerce storefront built with React and Vite, powered by live product data from [FakeStoreAPI](https://fakestoreapi.com). Features instant search, synchronized category filtering, sorting, quick-view product modals, a persistent slide-out shopping bag with integer-cent pricing math, and a validated simulated checkout flow.

## Features

- **Editorial Luxury Design System** — Warm-white alabaster canvas (`#FAF8F5`), pure white studio pedestals (`#FFFFFF`) with uniform `aspect-ratio: 4/5` framing and `object-fit: contain` so live product photography renders without awkward cropping, paired with `Cormorant Garamond` serif display typography and `DM Sans` UI typography.
- **Dynamic Live Hero Showcase** — Automatically spotlights curated items directly from the live API feed once loaded, with skeleton shimmer placeholders during loading and a graceful archive fallback on error.
- **Navigation Bar & Mobile Drawer** — Sticky frosted header with brand wordmark, active-highlighted links (`Home`, `All Products`, `Electronics`, `Jewelry`, `Men's Clothing`, `Women's Clothing`), live search input, animated shopping bag badge, and responsive mobile drawer menu.
- **Catalog Filtering, Search & Sorting** — Synchronized category pills/tabs, live title search with clear action, sort dropdown (`Featured`, `Price: Low to High`, `Price: High to Low`, `Highest Rated`), product count indicator, and one-click filter reset.
- **Product Quick-View Modal** — Accessible modal (`role="dialog"`, `aria-modal="true"`, Escape & backdrop dismissal, focus restoration) with enlarged image, category label, star rating and review count, full description, quantity stepper (`−` / numeric / `+`), and live line-total preview.
- **Slide-Out Shopping Bag Drawer** — Shows every added item with image, unit price, quantity decrement/increment controls, line total, and remove action; free-shipping progress bar (`$150.00` threshold); inline two-step `Clear Cart` confirmation; custom inline SVG empty-bag illustration.
- **Persistent Cart (`localStorage`)** — Automatically saves and restores the shopping bag across refreshes under key `aurelia_cart_v1`, safely validating stored item shapes and handling malformed JSON or restricted storage environments.
- **Simulated Checkout & Confirmation** — Two-column checkout modal with inline validation for Full Name, Email, Street Address, City, Postal Code, and Payment Method (`Credit / Debit Card`, `UPI`, `Cash on Delivery`). Prominently marked as simulated with no real payment processed. Generates an order confirmation screen (`AUR-YYYYMMDD-XXXX`) with itemized totals and clears the bag on completion.
- **Loading, Error & Empty States** — Dedicated 8-card shimmer skeleton grid, graceful network/API error state with retry action (no static mock product fallback), and custom empty search/filter state.

## Tech Stack

- **UI Framework:** React 19
- **Build Tool:** Vite 6
- **Icons:** Lucide React
- **Styling:** Modular Vanilla CSS (`variables.css`, `global.css`, `layout.css`, `components.css`, `responsive.css`)
- **Fonts:** Google Fonts (`Cormorant Garamond` & `DM Sans`) with serif/sans-serif fallbacks
- **Data Source:** Live REST fetch from [FakeStoreAPI](https://fakestoreapi.com/products)

## FakeStoreAPI & Category Mapping

Products are fetched live at runtime from:

```
GET https://fakestoreapi.com/products
```

There is **no static mock fallback**. If the API is unreachable or responds with an error, the storefront renders a clear retry state.

Exact upstream category slugs are mapped to user-friendly labels inside `src/utils/categoryMap.js`:

| FakeStoreAPI Slug | Display Label |
| --- | --- |
| `electronics` | Electronics |
| `jewelery` | Jewelry |
| `men's clothing` | Men's Clothing |
| `women's clothing` | Women's Clothing |

> **Note:** FakeStoreAPI intentionally spells the jewelry category slug as `jewelery` (without the second `e` after `l`). `categoryMap.js` preserves the exact API key while displaying `"Jewelry"` everywhere in the UI.

## Cart Calculation Logic

All cart arithmetic lives in pure, immutable helper functions inside `src/utils/cartCalculations.js`:

- `CART_CONFIG` defaults:
  - **Tax Rate:** `0.08` (8%)
  - **Free Shipping Threshold:** `$150.00`
  - **Flat Shipping Fee (below threshold):** `$12.00`
- **Precision:** Every calculation converts monetary amounts into **integer cents** (`Math.round((num + Math.sign(num) * Number.EPSILON) * 100)`) before summing, multiplying, or comparing, preventing IEEE-754 floating-point drift (such as `0.1 + 0.2 = 0.30000000000000004`).
- **Exported Functions:**
  - `addToCart(cart, product, quantity = 1)`
  - `removeFromCart(cart, productId)`
  - `updateQuantity(cart, productId, quantity)` — removes the item when `quantity <= 0`
  - `calculateSubtotal(cart)`
  - `calculateTax(subtotal, taxRate = CART_CONFIG.TAX_RATE)`
  - `calculateShipping(subtotal, threshold = CART_CONFIG.FREE_SHIPPING_THRESHOLD, shippingFee = CART_CONFIG.FLAT_SHIPPING_FEE)` — returns `$0` when subtotal is `$0` or `>= threshold`
  - `calculateTotal(subtotal, tax, shipping)`
  - `getCartItemCount(cart)`
  - `getCartSummary(cart, config)`

## Installation & Running Locally

### Prerequisites

- Node.js 18+ and npm 9+

### Setup

```bash
git clone https://github.com/panchaksharayya12/Datheon-internship.git
cd Datheon-internship/ecommerce-store
npm install
```

### Development Server

```bash
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```text
ecommerce-store/
  index.html
  vite.config.js
  package.json
  .gitignore
  README.md
  public/
    favicon.svg
    screenshots/
      store-desktop.png
      store-cart.png
      store-mobile.png
  src/
    main.jsx
    App.jsx
    pages/
      StorefrontPage.jsx
    components/
      Navbar.jsx
      HeroSection.jsx
      FilterBar.jsx
      ProductCard.jsx
      ProductGrid.jsx
      ProductDetailModal.jsx
      CartDrawer.jsx
      CartItem.jsx
      CheckoutModal.jsx
      OrderConfirmation.jsx
      SkeletonGrid.jsx
      EmptyState.jsx
      ToastContainer.jsx
      Footer.jsx
    hooks/
      useProducts.js
      useCart.js
      useToast.js
    services/
      productApi.js
    utils/
      cartCalculations.js
      categoryMap.js
      storage.js
      formatters.js
    styles/
      variables.css
      global.css
      layout.css
      components.css
      responsive.css
```

## Screenshots

| View | Preview |
| --- | --- |
| Desktop Storefront | ![AURELIA Desktop Storefront](public/screenshots/store-desktop.png) |
| Shopping Bag Drawer | ![AURELIA Shopping Bag Drawer](public/screenshots/store-cart.png) |
| Mobile Responsive View | ![AURELIA Mobile View](public/screenshots/store-mobile.png) |

## Developer

- **Name:** Panchaksharayya
- **GitHub:** [@panchaksharayya12](https://github.com/panchaksharayya12)

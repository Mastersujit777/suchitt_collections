# Suchitt Collections — Frontend Prototype

A production-ready, scalable frontend prototype for **Suchitt Collections**, a premium
ladies' Indian ethnic-fashion e-commerce store. Built with **HTML5, SCSS (7-1
architecture), ES6 + jQuery, and Bootstrap Icons** — no backend, no database, no
framework. Designed to migrate cleanly into Django templates.

---

## 🚀 Quick Start

No build step is required — a pre-compiled `assets/css/main.css` ships with the project.

1. Open **`index.html`** (redirects to `pages/home.html`), **or**
2. Open any file in `pages/` directly in your browser.

> Works straight off the file system (`file://`). Shared header/footer/sidebar are
> injected by `assets/js/partials.js` so no local server is needed.

### Optional: recompile the SCSS

```bash
npm install        # installs the `sass` dev dependency
npm run build:css  # compile expanded
npm run watch:css  # auto-recompile on change
```

---

## 📁 Project Structure

```
suchitt-collections/
├── index.html                 # Entry redirect → pages/home.html
├── package.json               # Optional Sass build scripts
│
├── assets/
│   ├── scss/                  # 7-1 SCSS architecture (source of truth)
│   │   ├── abstracts/         # _variables, _functions, _mixins
│   │   ├── base/              # _reset, _typography, _utilities
│   │   ├── layout/            # _header, _navigation, _footer, _sidebar
│   │   ├── components/        # _buttons, _forms, _cards, _product-card,
│   │   │                      #   _breadcrumbs, _modals
│   │   ├── pages/             # _home, _category, _product, _cart,
│   │   │                      #   _checkout, _account
│   │   └── main.scss          # Manifest (@use of all partials)
│   │
│   ├── css/main.css           # Compiled output (linked by every page)
│   │
│   ├── js/
│   │   ├── data.js            # Dummy products / categories / blogs (mock API)
│   │   ├── partials.js        # Injects header, nav, footer, account sidebar
│   │   ├── main.js            # Global UI: menu, search, tabs, accordion,
│   │   │                      #   toasts, qty steppers, validation, back-to-top
│   │   ├── filters.js         # Listing render + filters/sort + product-card factory
│   │   ├── wishlist.js        # localStorage wishlist + heart toggles
│   │   ├── cart.js            # localStorage cart + coupons + order summary
│   │   ├── product.js         # Product page: gallery, options, delivery checker
│   │   ├── checkout.js        # 5-step checkout wizard
│   │   └── home.js            # Homepage section rendering
│   │
│   ├── images/                # (placeholder images generated inline as SVG)
│   └── fonts/                 # (Google Fonts loaded via CDN)
│
└── pages/                     # 26 HTML pages (see below)
```

### Pages (26)

`home` · `category` · `product-details` · `cart` · `checkout` · `order-success` ·
`order-tracking` · `login` · `register` · `forgot-password` · `wishlist` · `profile`
(dashboard) · `addresses` · `my-orders` · `reviews` · `return-request` ·
`search-results` · `offers` · `blog-list` · `blog-details` · `contact-us` ·
`about-us` · `faq` · `privacy-policy` · `terms-and-conditions` · `404`

---

## 🎨 Design System

| Token        | Value     | Use                         |
|--------------|-----------|-----------------------------|
| `$primary`   | `#301540` | Brand purple                |
| `$secondary` | `#db9c36` | Warm gold / CTAs            |
| `$accent`    | `#f2c662` | Highlights / badges         |
| `$background`| `#faf7f2` | Warm ivory page background   |

- **Headings:** Playfair Display · **Body:** Poppins
- **Breakpoints:** mobile 576 · tablet 768 · laptop 992 · desktop 1200 · wide 1400
- **Conventions:** BEM naming, mobile-first, semantic HTML, ARIA labels, skip links.

---

## ⚙️ Implemented Features

Mobile menu · search popup · hero slider · countdown timer · wishlist toggle (persisted)
· add-to-cart (persisted) · quantity steppers · product image gallery · product tabs ·
FAQ accordion · form validation · coupon UI · multi-step checkout · toast notifications
· back-to-top · filters + sorting + mobile filter drawer.

---

## 🔁 Migrating to Django (later)

The structure maps 1:1 to a Django project:

| Prototype                       | Django                                        |
|---------------------------------|-----------------------------------------------|
| `assets/js/partials.js` HEADER  | `templates/includes/header.html`              |
| `assets/js/partials.js` FOOTER  | `templates/includes/footer.html`              |
| `assets/js/partials.js` SIDEBAR | `templates/includes/account_sidebar.html`     |
| `pages/*.html`                  | `templates/<app>/*.html` extending `base.html`|
| `assets/`                       | `static/`                                     |
| `data.js`                       | Django views / DRF API / template context     |

Each page already isolates its `<main>` content, so wrapping it in
`{% extends "base.html" %}` + `{% block content %}` is a mechanical step. Replace the
`partials.js` injection with `{% include %}` tags and swap `data.js` for real context.

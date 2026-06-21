/* =============================================================
 *  PARTIALS.js — Injects shared header, nav, footer & overlays.
 *  Works over file:// (no fetch/CORS needed). Mirrors the future
 *  Django includes/header.html & includes/footer.html so the
 *  markup migrates 1:1. Runs synchronously at include point.
 *
 *  USAGE:
 *    <div id="site-header"></div>
 *    <script src="../assets/js/partials.js"></script>   (early in body)
 *    ...page content...
 *    <div id="site-footer"></div>
 *  Set <body data-page="cart"> to auto-highlight the active nav.
 * ============================================================= */
(function () {
  'use strict';
  var page = document.body.getAttribute('data-page') || '';
  function active(name) { return page === name ? ' is-active' : ''; }

  var HEADER =
    '<div class="announcement"><div class="announcement__track">' +
      '<span class="announcement__item"><i class="bi bi-truck"></i> Free shipping above ₹1499</span>' +
      '<span class="announcement__item"><i class="bi bi-gift"></i> Code <strong>FESTIVE15</strong> · 15% off</span>' +
      '<span class="announcement__item"><i class="bi bi-arrow-repeat"></i> Easy 7-day returns</span>' +
    '</div></div>' +
    '<header class="header">' +
      '<div class="header__inner">' +
        '<div class="header__left d-flex gap-2" style="align-items:center">' +
          '<button class="header__action header__toggle" data-open="mobile-nav" aria-label="Open menu"><i class="bi bi-list"></i></button>' +
          '<a href="home.html" class="header__logo">Suchitt<span>.</span></a>' +
        '</div>' +
        '<div class="header__search"><form class="search-field" role="search" action="search-results.html">' +
          '<input type="search" name="q" placeholder="Search for sarees, kurtis, lehengas…" aria-label="Search">' +
          '<button class="search-field__btn" type="submit" aria-label="Search"><i class="bi bi-search"></i></button>' +
        '</form></div>' +
        '<div class="header__actions">' +
          '<button class="header__action d-lg-none" data-open="search" aria-label="Search"><i class="bi bi-search"></i></button>' +
          '<a href="login.html" class="header__action" aria-label="Account"><i class="bi bi-person"></i></a>' +
          '<a href="wishlist.html" class="header__action" aria-label="Wishlist"><i class="bi bi-heart"></i><span class="header__action__count" data-wishlist-count style="display:none">0</span></a>' +
          '<a href="cart.html" class="header__action" aria-label="Cart"><i class="bi bi-bag"></i><span class="header__action__count" data-cart-count style="display:none">0</span></a>' +
        '</div>' +
      '</div>' +
      '<nav class="nav" aria-label="Primary"><ul class="nav__inner">' +
        '<li class="nav__item"><a class="nav__link' + active('home') + '" href="home.html">Home</a></li>' +
        '<li class="nav__item"><a class="nav__link' + active('sarees') + '" href="category.html?category=sarees">Sarees</a></li>' +
        '<li class="nav__item"><a class="nav__link' + active('kurtis') + '" href="category.html?category=kurtis">Kurtis</a></li>' +
        '<li class="nav__item"><a class="nav__link' + active('lehengas') + '" href="category.html?category=lehengas">Lehengas</a></li>' +
        '<li class="nav__item"><a class="nav__link' + active('suits') + '" href="category.html?category=suits">Suits</a></li>' +
        '<li class="nav__item"><a class="nav__link' + active('gowns') + '" href="category.html?category=gowns">Gowns</a></li>' +
        '<li class="nav__item"><a class="nav__link' + active('blog') + '" href="blog-list.html">Blog</a></li>' +
        '<li class="nav__item"><a class="nav__link nav__link--sale" href="offers.html">Offers</a></li>' +
      '</ul></nav>' +
    '</header>' +
    '<aside class="mobile-nav">' +
      '<div class="mobile-nav__header"><a href="home.html" class="header__logo">Suchitt<span>.</span></a>' +
        '<button class="mobile-nav__close" data-close aria-label="Close"><i class="bi bi-x-lg"></i></button></div>' +
      '<nav class="mobile-nav__body">' +
        '<a class="mobile-nav__link" href="home.html">Home</a>' +
        '<a class="mobile-nav__link" href="category.html?category=sarees">Sarees</a>' +
        '<a class="mobile-nav__link" href="category.html?category=kurtis">Kurtis</a>' +
        '<a class="mobile-nav__link" href="category.html?category=lehengas">Lehengas</a>' +
        '<a class="mobile-nav__link" href="category.html?category=suits">Suits</a>' +
        '<a class="mobile-nav__link" href="category.html?category=gowns">Gowns</a>' +
        '<a class="mobile-nav__link" href="blog-list.html">Blog</a>' +
        '<a class="mobile-nav__link" href="offers.html">Offers</a>' +
        '<a class="mobile-nav__link" href="profile.html">My Account</a>' +
      '</nav>' +
      '<div class="mobile-nav__footer">' +
        '<a href="login.html" class="btn btn--outline btn--block"><i class="bi bi-person"></i> Login</a>' +
        '<a href="wishlist.html" class="btn btn--gold btn--block"><i class="bi bi-heart"></i> Wishlist</a>' +
      '</div>' +
    '</aside>' +
    '<div class="search-popup"><div class="search-popup__panel"><div class="search-popup__inner">' +
      '<form class="search-field" action="search-results.html"><input type="search" name="q" placeholder="What are you looking for?" aria-label="Search">' +
        '<button class="search-field__btn" type="submit" aria-label="Search"><i class="bi bi-search"></i></button></form>' +
      '<div class="search-popup__suggestions">' +
        '<a href="search-results.html?q=saree">Banarasi Saree</a><a href="search-results.html?q=kurti">Cotton Kurti</a>' +
        '<a href="search-results.html?q=lehenga">Bridal Lehenga</a><a href="search-results.html?q=anarkali">Anarkali Set</a>' +
      '</div>' +
    '</div></div><button class="search-popup__close" data-close="search" aria-label="Close"><i class="bi bi-x-lg"></i></button></div>' +
    '<div class="overlay"></div>';

  var FOOTER =
    '<footer class="footer">' +
      '<div class="footer__trust">' +
        '<div class="footer__trust-item"><i class="bi bi-truck"></i><strong>Free Shipping</strong><span>On orders over ₹1499</span></div>' +
        '<div class="footer__trust-item"><i class="bi bi-arrow-repeat"></i><strong>Easy Returns</strong><span>7-day return policy</span></div>' +
        '<div class="footer__trust-item"><i class="bi bi-shield-check"></i><strong>Secure Payments</strong><span>100% protected</span></div>' +
        '<div class="footer__trust-item"><i class="bi bi-headset"></i><strong>24×7 Support</strong><span>Always here to help</span></div>' +
      '</div>' +
      '<div class="footer__main">' +
        '<div class="footer__brand"><a href="home.html" class="header__logo">Suchitt<span>.</span></a>' +
          '<p>Premium Indian ethnic fashion for the woman who wears her heritage with pride. Crafted with love, delivered with care.</p>' +
          '<div class="footer__social"><a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a>' +
          '<a href="#" aria-label="Facebook"><i class="bi bi-facebook"></i></a><a href="#" aria-label="Pinterest"><i class="bi bi-pinterest"></i></a>' +
          '<a href="#" aria-label="YouTube"><i class="bi bi-youtube"></i></a></div>' +
        '</div>' +
        '<div><h4 class="footer__col-title">Shop</h4><ul class="footer__links">' +
          '<li><a href="category.html?category=sarees">Sarees</a></li><li><a href="category.html?category=kurtis">Kurtis</a></li>' +
          '<li><a href="category.html?category=lehengas">Lehengas</a></li><li><a href="category.html?category=suits">Suits</a></li>' +
          '<li><a href="offers.html">Offers</a></li></ul></div>' +
        '<div><h4 class="footer__col-title">Help</h4><ul class="footer__links">' +
          '<li><a href="contact-us.html">Contact Us</a></li><li><a href="faq.html">FAQ</a></li>' +
          '<li><a href="order-tracking.html">Track Order</a></li><li><a href="return-request.html">Returns</a></li>' +
          '<li><a href="my-orders.html">My Orders</a></li></ul></div>' +
        '<div><h4 class="footer__col-title">Company</h4><ul class="footer__links">' +
          '<li><a href="about-us.html">About Us</a></li><li><a href="blog-list.html">Blog</a></li>' +
          '<li><a href="privacy-policy.html">Privacy Policy</a></li><li><a href="terms-and-conditions.html">Terms &amp; Conditions</a></li></ul></div>' +
      '</div>' +
      '<div class="footer__bottom"><div class="footer__bottom-inner">' +
        '<p>&copy; 2026 Suchitt Collections. All rights reserved.</p>' +
        '<div class="footer__payments"><span>VISA</span><span>UPI</span><span>Mastercard</span><span>Paytm</span><span>COD</span></div>' +
      '</div></div>' +
    '</footer>' +
    '<button class="back-to-top" aria-label="Back to top"><i class="bi bi-arrow-up"></i></button>';

  // Account module sidebar (injected where <div id="account-sidebar"></div> exists)
  function sideLink(p, href, icon, label) {
    return '<a class="account-sidebar__link' + (page === p ? ' is-active' : '') + '" href="' + href + '">' +
      '<i class="bi ' + icon + '"></i> ' + label + '</a>';
  }
  var SIDEBAR =
    '<aside class="account-sidebar">' +
      '<div class="account-sidebar__user">' +
        '<div class="account-sidebar__avatar">A</div>' +
        '<div><div class="account-sidebar__name">Ananya Sharma</div>' +
        '<div class="account-sidebar__email">ananya@email.com</div></div>' +
      '</div>' +
      '<nav class="account-sidebar__nav">' +
        sideLink('dashboard', 'profile.html', 'bi-grid', 'Dashboard') +
        sideLink('orders', 'my-orders.html', 'bi-bag-check', 'My Orders') +
        sideLink('wishlist', 'wishlist.html', 'bi-heart', 'Wishlist') +
        sideLink('addresses', 'addresses.html', 'bi-geo-alt', 'Addresses') +
        sideLink('profile', 'profile.html', 'bi-person', 'Profile') +
        sideLink('reviews', 'reviews.html', 'bi-star', 'My Reviews') +
        sideLink('returns', 'return-request.html', 'bi-arrow-return-left', 'Returns') +
        '<a class="account-sidebar__link" href="login.html"><i class="bi bi-box-arrow-right"></i> Logout</a>' +
      '</nav>' +
    '</aside>';

  var h = document.getElementById('site-header');
  if (h) h.outerHTML = HEADER;
  var f = document.getElementById('site-footer');
  if (f) f.outerHTML = FOOTER;
  var s = document.getElementById('account-sidebar');
  if (s) s.outerHTML = SIDEBAR;
})();

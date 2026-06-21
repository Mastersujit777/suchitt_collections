/* =============================================================
 *  HOME.js — Populates homepage dynamic sections from data.js
 *  (categories, product rails/grids, instagram, testimonials)
 * ============================================================= */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.SUCHITT_DATA) return;
    var D = window.SUCHITT_DATA;

    // ---- Shop by category ----
    var catWrap = document.querySelector('[data-categories]');
    if (catWrap) {
      catWrap.innerHTML = D.CATEGORIES.map(function (c) {
        return '<a class="category-card category-card--round" href="category.html?category=' + c.slug + '">' +
          '<img class="category-card__img" src="' + c.img + '" alt="' + c.name + '">' +
          '<span class="category-card__title">' + c.name + '</span></a>';
      }).join('');
    }

    // ---- Product sections (by tag/category) ----
    function pickProducts(key, limit) {
      var list = D.PRODUCTS;
      var map = {
        newest: function () { return list.slice().sort(function (a, b) { return b.id - a.id; }); },
        bestseller: function () { return list.filter(function (p) { return p.badge === 'Bestseller'; }).concat(list); },
        trending: function () { return list.filter(function (p) { return p.badge === 'Trending' || p.rating >= 4.5; }); },
        sale: function () { return list.filter(function (p) { return p.badge === 'Sale' || p.price / p.mrp < 0.55; }).concat(list); },
        kurtis: function () { return list.filter(function (p) { return p.category === 'kurtis'; }); }
      };
      var arr = (map[key] ? map[key]() : list).slice();
      // de-dup by id
      var seen = {}, out = [];
      arr.forEach(function (p) { if (!seen[p.id]) { seen[p.id] = 1; out.push(p); } });
      return out.slice(0, limit || 4);
    }

    document.querySelectorAll('[data-products]').forEach(function (wrap) {
      var key = wrap.getAttribute('data-products');
      var limit = parseInt(wrap.getAttribute('data-limit'), 10) || 4;
      var items = pickProducts(key, limit);
      wrap.innerHTML = items.map(window.renderProductCard).join('');
    });

    // ---- Instagram tiles ----
    var insta = document.querySelector('[data-instagram]');
    if (insta) {
      var colors = ['3e1a27', '301540', '683d2c', 'c47d2a', '27408b', '2e7d52'];
      insta.innerHTML = colors.map(function (c, i) {
        return '<a class="insta-tile" href="#" aria-label="Instagram post ' + (i + 1) + '">' +
          '<img src="' + D.placeholder('Look ' + (i + 1), c) + '" alt="Instagram look ' + (i + 1) + '"></a>';
      }).join('');
    }

    // ---- Testimonials ----
    var tWrap = document.querySelector('[data-testimonials]');
    if (tWrap) {
      tWrap.innerHTML = D.TESTIMONIALS.map(function (t) {
        return '<div class="review-card">' +
          '<div class="review-card__stars">' + '★★★★★'.slice(0, t.stars) + '</div>' +
          '<p class="review-card__text">"' + t.text + '"</p>' +
          '<div class="review-card__author">' +
            '<img class="review-card__avatar" src="' + t.avatar + '" alt="' + t.name + '">' +
            '<div><div class="review-card__name">' + t.name + '</div>' +
            '<div class="review-card__role">' + t.role + '</div></div>' +
          '</div></div>';
      }).join('');
    }

    // refresh wishlist heart states for freshly rendered cards
    if (window.Wishlist) {
      document.querySelectorAll('[data-wishlist-toggle]').forEach(function (b) {
        b.classList.toggle('is-active', Wishlist.has(b.getAttribute('data-wishlist-toggle')));
      });
    }
  });
})();

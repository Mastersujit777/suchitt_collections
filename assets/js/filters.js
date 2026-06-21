/* =============================================================
 *  FILTERS.js — Category / search listing logic
 *  Renders product grid from data, applies filters (price,
 *  colour, fabric, size, occasion, availability), sorting,
 *  mobile filter drawer. window.renderProductCard is shared.
 * ============================================================= */
(function () {
  'use strict';

  function money(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function stars(rating) {
    var full = Math.round(rating);
    return '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full);
  }

  // Shared product-card renderer (used by listing, wishlist, related)
  function renderProductCard(p) {
    var colorDots = (p.colors || []).map(function (c) {
      var hex = (window.SUCHITT_DATA && SUCHITT_DATA.COLORS[c]) || '#ccc';
      return '<span style="background:' + hex + '"></span>';
    }).join('');
    var badge = p.badge ? '<span class="badge badge--' +
      (p.badge === 'Sale' ? 'sale' : p.badge === 'New' ? 'new' : 'gold') + '">' + p.badge + '</span>' : '';
    var off = Math.round((1 - p.price / p.mrp) * 100);
    return (
      '<article class="product-card">' +
        '<div class="product-card__media">' +
          '<div class="product-card__badges">' + badge + '</div>' +
          '<div class="product-card__actions">' +
            '<button class="product-card__action" data-wishlist-toggle="' + p.id + '" aria-label="Add to wishlist"><i class="bi bi-heart"></i></button>' +
            '<a class="product-card__action" href="product-details.html?id=' + p.id + '" aria-label="Quick view"><i class="bi bi-eye"></i></a>' +
          '</div>' +
          '<a href="product-details.html?id=' + p.id + '"><img class="product-card__img" src="' + p.img + '" alt="' + p.title + '" loading="lazy"></a>' +
          '<div class="product-card__cart">' +
            '<button class="btn btn--gold btn--sm btn--block" data-add-cart="' + p.id + '"><i class="bi bi-bag-plus"></i> Add to Cart</button>' +
          '</div>' +
        '</div>' +
        '<div class="product-card__body">' +
          '<span class="product-card__brand">' + p.brand + '</span>' +
          '<h3 class="product-card__title"><a href="product-details.html?id=' + p.id + '">' + p.title + '</a></h3>' +
          '<div class="product-card__rating"><span class="stars">' + stars(p.rating) + '</span>' +
            '<span class="count">' + p.rating + ' (' + p.reviews + ')</span></div>' +
          '<div class="product-card__price"><span class="now">' + money(p.price) + '</span>' +
            '<span class="was">' + money(p.mrp) + '</span><span class="off">' + off + '% OFF</span></div>' +
          '<div class="product-card__colors">' + colorDots + '</div>' +
        '</div>' +
      '</article>'
    );
  }
  window.renderProductCard = renderProductCard;

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.querySelector('[data-product-grid]');
    if (!grid || !window.SUCHITT_DATA) return;

    var ALL = SUCHITT_DATA.PRODUCTS.slice();
    var state = { sort: 'popular', colors: [], fabrics: [], sizes: [], occasions: [], maxPrice: 20000, inStock: false };

    // Pre-filter by URL category param if present
    var params = new URLSearchParams(location.search);
    var cat = params.get('category');
    var base = cat ? ALL.filter(function (p) { return p.category === cat; }) : ALL;

    function checkedValues(name) {
      return Array.prototype.map.call(
        document.querySelectorAll('input[name="' + name + '"]:checked'),
        function (i) { return i.value; });
    }

    function apply() {
      state.colors = checkedValues('color');
      state.fabrics = checkedValues('fabric');
      state.sizes = checkedValues('size');
      state.occasions = checkedValues('occasion');
      var priceEl = document.querySelector('[data-price-max]');
      if (priceEl) state.maxPrice = parseInt(priceEl.value, 10) || 20000;
      var stockEl = document.querySelector('[data-instock]');
      state.inStock = stockEl ? stockEl.checked : false;

      var out = base.filter(function (p) {
        if (p.price > state.maxPrice) return false;
        if (state.colors.length && !state.colors.some(function (c) { return p.colors.indexOf(c) !== -1; })) return false;
        if (state.fabrics.length && state.fabrics.indexOf(p.fabric) === -1) return false;
        if (state.sizes.length && !state.sizes.some(function (s) { return p.sizes.indexOf(s) !== -1; })) return false;
        if (state.occasions.length && state.occasions.indexOf(p.occasion) === -1) return false;
        return true;
      });

      out.sort(function (a, b) {
        switch (state.sort) {
          case 'price-low': return a.price - b.price;
          case 'price-high': return b.price - a.price;
          case 'rating': return b.rating - a.rating;
          case 'newest': return b.id - a.id;
          default: return b.reviews - a.reviews; // popular
        }
      });

      render(out);
    }

    function render(items) {
      grid.innerHTML = items.length
        ? items.map(renderProductCard).join('')
        : '<div class="empty-state"><i class="bi bi-search"></i><h3>No products found</h3><p>Try adjusting your filters.</p></div>';
      var countEl = document.querySelector('[data-result-count]');
      if (countEl) countEl.textContent = items.length;
      if (window.Wishlist) Wishlist.updateBadge();
      // re-sync wishlist hearts
      document.querySelectorAll('[data-wishlist-toggle]').forEach(function (b) {
        if (window.Wishlist) b.classList.toggle('is-active', Wishlist.has(b.getAttribute('data-wishlist-toggle')));
      });
    }

    // Wire controls
    document.querySelectorAll('input[name="color"],input[name="fabric"],input[name="size"],input[name="occasion"],[data-instock]')
      .forEach(function (el) { el.addEventListener('change', apply); });

    var priceMax = document.querySelector('[data-price-max]');
    if (priceMax) {
      var priceLabel = document.querySelector('[data-price-label]');
      priceMax.addEventListener('input', function () { if (priceLabel) priceLabel.textContent = money(priceMax.value); });
      priceMax.addEventListener('change', apply);
    }

    var sortEl = document.querySelector('[data-sort]');
    if (sortEl) sortEl.addEventListener('change', function () { state.sort = sortEl.value; apply(); });

    // Colour swatch filters (clickable, toggle hidden checkbox)
    document.querySelectorAll('[data-swatch-filter]').forEach(function (sw) {
      sw.addEventListener('click', function () {
        var cb = document.getElementById(sw.getAttribute('data-swatch-filter'));
        if (cb) { cb.checked = !cb.checked; sw.classList.toggle('is-selected', cb.checked); apply(); }
      });
    });

    // Clear all
    var clearBtn = document.querySelector('[data-clear-filters]');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      document.querySelectorAll('.filter-sidebar input[type="checkbox"]').forEach(function (c) { c.checked = false; });
      document.querySelectorAll('.swatch.is-selected').forEach(function (s) { s.classList.remove('is-selected'); });
      if (priceMax) { priceMax.value = priceMax.max; if (document.querySelector('[data-price-label]')) document.querySelector('[data-price-label]').textContent = money(priceMax.max); }
      apply();
    });

    // Filter group collapse
    document.querySelectorAll('.filter-sidebar__group-title').forEach(function (t) {
      t.addEventListener('click', function () {
        t.classList.toggle('is-collapsed');
        var body = t.nextElementSibling;
        if (body) body.style.display = t.classList.contains('is-collapsed') ? 'none' : 'flex';
      });
    });

    // Mobile filter drawer open/close
    var drawer = document.querySelector('.filter-sidebar');
    document.querySelectorAll('[data-open="filters"]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (drawer) { drawer.classList.add('is-drawer', 'is-open'); var ov = document.querySelector('.overlay'); if (ov) ov.classList.add('is-active'); if (window.lockScroll) lockScroll(true); }
      });
    });

    apply();
  });
})();

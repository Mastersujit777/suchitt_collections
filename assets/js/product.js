/* =============================================================
 *  PRODUCT.js — Product details page: gallery, options, delivery
 *  checker, related & recently-viewed rendering.
 * ============================================================= */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.SUCHITT_DATA) return;
    var D = SUCHITT_DATA;
    var id = new URLSearchParams(location.search).get('id') || '1';
    var p = D.PRODUCTS.filter(function (x) { return String(x.id) === String(id); })[0] || D.PRODUCTS[0];

    function money(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
    function stars(r) { var f = Math.round(r); return '★★★★★'.slice(0, f) + '☆☆☆☆☆'.slice(0, 5 - f); }
    function set(sel, html) { var e = document.querySelector(sel); if (e) e.innerHTML = html; }

    document.title = p.title + ' — Suchitt Collections';
    set('[data-p-brand]', p.brand);
    set('[data-p-title]', p.title);
    set('[data-p-crumb]', p.title);
    set('[data-p-rating]', '<span class="stars">' + stars(p.rating) + '</span> ' + p.rating +
      ' <a class="link" href="#reviews">(' + p.reviews + ' reviews)</a>');
    var off = Math.round((1 - p.price / p.mrp) * 100);
    set('[data-p-price]', '<span class="now">' + money(p.price) + '</span><span class="was">' + money(p.mrp) +
      '</span><span class="off">' + off + '% OFF</span>');

    // Wishlist button id
    var wl = document.querySelector('[data-p-wishlist]');
    if (wl) { wl.setAttribute('data-wishlist-toggle', p.id); if (window.Wishlist) wl.classList.toggle('is-active', Wishlist.has(p.id)); }
    var addBtn = document.querySelector('[data-p-add]');
    if (addBtn) addBtn.setAttribute('data-add-cart', p.id);
    var buyBtn = document.querySelector('[data-p-buy]');
    if (buyBtn) buyBtn.addEventListener('click', function () {
      if (window.Cart) Cart.add(p.id, { qty: 1 });
      location.href = 'checkout.html';
    });

    // Gallery (re-tint placeholder to fake multiple angles)
    var tints = ['301540', '3e1a27', '683d2c', 'c47d2a'];
    var main = document.querySelector('[data-p-main]');
    var thumbs = document.querySelector('[data-p-thumbs]');
    if (thumbs) {
      thumbs.innerHTML = tints.map(function (t, i) {
        return '<div class="gallery__thumb' + (i === 0 ? ' is-active' : '') + '" data-thumb="' + i + '">' +
          '<img src="' + D.placeholder('View ' + (i + 1), t) + '" alt="View ' + (i + 1) + '"></div>';
      }).join('');
      if (main) main.querySelector('img').src = D.placeholder('View 1', tints[0]);
      thumbs.addEventListener('click', function (e) {
        var th = e.target.closest('[data-thumb]'); if (!th) return;
        thumbs.querySelectorAll('.gallery__thumb').forEach(function (x) { x.classList.remove('is-active'); });
        th.classList.add('is-active');
        if (main) main.querySelector('img').src = th.querySelector('img').src;
      });
    }

    // Size chips
    var sizeWrap = document.querySelector('[data-p-sizes]');
    if (sizeWrap) sizeWrap.innerHTML = p.sizes.map(function (s, i) {
      return '<div class="size-chip' + (i === 0 ? ' is-selected' : '') + '">' + s + '</div>';
    }).join('');

    // Colour swatches
    var colorWrap = document.querySelector('[data-p-colors]');
    if (colorWrap) colorWrap.innerHTML = p.colors.map(function (c, i) {
      var hex = D.COLORS[c] || '#ccc';
      return '<span class="swatch' + (i === 0 ? ' is-selected' : '') + '" data-color="' + c + '" style="background:' + hex + '" title="' + c + '"></span>';
    }).join('');

    // Specs
    set('[data-p-specs]',
      '<tr><th>Brand</th><td>' + p.brand + '</td></tr>' +
      '<tr><th>Fabric</th><td>' + p.fabric + '</td></tr>' +
      '<tr><th>Occasion</th><td>' + p.occasion + '</td></tr>' +
      '<tr><th>Colour Options</th><td>' + p.colors.join(', ') + '</td></tr>' +
      '<tr><th>Available Sizes</th><td>' + p.sizes.join(', ') + '</td></tr>' +
      '<tr><th>Wash Care</th><td>Dry clean only</td></tr>' +
      '<tr><th>Country of Origin</th><td>India</td></tr>');

    // Delivery checker
    var checkBtn = document.querySelector('[data-check-delivery]');
    if (checkBtn) checkBtn.addEventListener('click', function () {
      var pin = document.querySelector('[data-pincode]');
      var result = document.querySelector('[data-delivery-result]');
      if (pin && /^\d{6}$/.test(pin.value)) {
        result.classList.add('is-shown');
        result.innerHTML = '<i class="bi bi-check-circle-fill"></i> Delivery available! Estimated arrival in 3–5 business days.';
      } else {
        if (window.Toast) Toast.show('Enter a valid 6-digit pincode', 'error');
      }
    });

    // Related products (same category, exclude self)
    var related = document.querySelector('[data-related]');
    if (related && window.renderProductCard) {
      var rel = D.PRODUCTS.filter(function (x) { return x.category === p.category && x.id !== p.id; }).slice(0, 4);
      if (rel.length < 4) rel = rel.concat(D.PRODUCTS.filter(function (x) { return x.id !== p.id; })).slice(0, 4);
      related.innerHTML = rel.map(window.renderProductCard).join('');
    }

    // Recently viewed (track in localStorage)
    try {
      var rv = JSON.parse(localStorage.getItem('suchitt_recent') || '[]').filter(function (x) { return x !== String(p.id); });
      var recentWrap = document.querySelector('[data-recent]');
      if (recentWrap && window.renderProductCard) {
        var items = rv.map(function (rid) { return D.PRODUCTS.filter(function (x) { return String(x.id) === rid; })[0]; }).filter(Boolean).slice(0, 4);
        recentWrap.innerHTML = items.length ? items.map(window.renderProductCard).join('')
          : '<p class="text-muted">Browse products to see your history here.</p>';
      }
      rv.unshift(String(p.id));
      localStorage.setItem('suchitt_recent', JSON.stringify(rv.slice(0, 8)));
    } catch (e) {}

    if (window.Wishlist) Wishlist.updateBadge();
  });
})();

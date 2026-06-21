/* =============================================================
 *  CART.js — Frontend cart using localStorage
 *  Add / remove / update qty, badge counter, cart page render,
 *  coupon application, order-summary maths. window.Cart.
 * ============================================================= */
(function () {
  'use strict';
  var KEY = 'suchitt_cart';
  var COUPONS = { SUCHITT10: 0.10, FESTIVE15: 0.15, WELCOME200: { flat: 200 } };
  var SHIP_FREE_OVER = 1499;
  var SHIP_FEE = 99;

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function write(items) { localStorage.setItem(KEY, JSON.stringify(items)); updateBadge(); }

  function findProduct(id) {
    if (!window.SUCHITT_DATA) return null;
    return SUCHITT_DATA.PRODUCTS.filter(function (p) { return String(p.id) === String(id); })[0] || null;
  }

  function add(id, opts) {
    opts = opts || {};
    var items = read();
    var key = String(id) + '|' + (opts.size || '') + '|' + (opts.color || '');
    var existing = items.filter(function (i) { return i.key === key; })[0];
    if (existing) { existing.qty += (opts.qty || 1); }
    else {
      items.push({ key: key, id: String(id), size: opts.size || '', color: opts.color || '', qty: opts.qty || 1 });
    }
    write(items);
  }

  function remove(key) { write(read().filter(function (i) { return i.key !== key; })); }
  function setQty(key, qty) {
    var items = read();
    items.forEach(function (i) { if (i.key === key) i.qty = Math.max(1, qty); });
    write(items);
  }
  function count() { return read().reduce(function (n, i) { return n + i.qty; }, 0); }

  function updateBadge() {
    var c = count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = c;
      el.style.display = c ? 'flex' : 'none';
    });
  }

  // --- Totals -------------------------------------------------
  function totals(discountRate, flatOff) {
    var subtotal = 0, mrpTotal = 0;
    read().forEach(function (i) {
      var p = findProduct(i.id);
      if (p) { subtotal += p.price * i.qty; mrpTotal += p.mrp * i.qty; }
    });
    var couponOff = 0;
    if (discountRate) couponOff = Math.round(subtotal * discountRate);
    if (flatOff) couponOff = flatOff;
    var afterCoupon = Math.max(0, subtotal - couponOff);
    var shipping = afterCoupon >= SHIP_FREE_OVER || afterCoupon === 0 ? 0 : SHIP_FEE;
    return {
      subtotal: subtotal,
      savings: mrpTotal - subtotal,
      couponOff: couponOff,
      shipping: shipping,
      total: afterCoupon + shipping
    };
  }

  function applyCoupon(code) {
    code = (code || '').toUpperCase().trim();
    if (!COUPONS[code]) return null;
    var c = COUPONS[code];
    if (typeof c === 'number') return { code: code, rate: c };
    return { code: code, flat: c.flat };
  }

  function money(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

  document.addEventListener('DOMContentLoaded', function () {
    updateBadge();

    // Add-to-cart from any product card / button
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-add-cart]');
      if (!btn) return;
      e.preventDefault();
      var id = btn.getAttribute('data-add-cart');
      // pull selected options from a product page if present
      var size = '', color = '', qty = 1;
      var sizeEl = document.querySelector('[data-select-group="size"] .is-selected');
      var colorEl = document.querySelector('[data-select-group="color"] .is-selected');
      var qtyEl = document.querySelector('.product-info .qty__input');
      if (sizeEl) size = sizeEl.textContent.trim();
      if (colorEl) color = colorEl.getAttribute('data-color') || '';
      if (qtyEl) qty = parseInt(qtyEl.value, 10) || 1;
      add(id, { size: size, color: color, qty: qty });
      if (window.Toast) Toast.show('Item added to your bag', 'success', 'Added to cart');
      if (document.querySelector('[data-cart-list]')) renderCartPage();
    });

    if (document.querySelector('[data-cart-list]')) initCartPage();
  });

  // --- Cart page ---------------------------------------------
  var state = { coupon: null };

  function initCartPage() {
    renderCartPage();
    var applyBtn = document.querySelector('[data-apply-coupon]');
    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        var input = document.querySelector('[data-coupon-input]');
        var res = applyCoupon(input ? input.value : '');
        if (res) { state.coupon = res; Toast.show('Coupon ' + res.code + ' applied!', 'success', 'Yay!'); }
        else { state.coupon = null; Toast.show('Invalid coupon code', 'error', 'Oops'); }
        renderCartPage();
      });
    }
    // quick-apply from suggested coupon cards
    document.querySelectorAll('[data-coupon-code]').forEach(function (el) {
      el.addEventListener('click', function () {
        var input = document.querySelector('[data-coupon-input]');
        if (input) input.value = el.getAttribute('data-coupon-code');
        state.coupon = applyCoupon(el.getAttribute('data-coupon-code'));
        if (state.coupon) Toast.show('Coupon applied!', 'success');
        renderCartPage();
      });
    });
  }

  function renderCartPage() {
    var list = document.querySelector('[data-cart-list]');
    var empty = document.querySelector('[data-cart-empty]');
    var wrap = document.querySelector('[data-cart-wrap]');
    if (!list) return;
    var items = read();

    if (!items.length) {
      list.innerHTML = '';
      if (empty) empty.style.display = 'block';
      if (wrap) wrap.style.display = 'none';
      return;
    }
    if (empty) empty.style.display = 'none';
    if (wrap) wrap.style.display = '';

    list.innerHTML = items.map(function (i) {
      var p = findProduct(i.id); if (!p) return '';
      return (
        '<article class="cart-item" data-key="' + i.key + '">' +
          '<img class="cart-item__img" src="' + p.img + '" alt="' + p.title + '">' +
          '<div class="cart-item__body">' +
            '<div class="cart-item__top">' +
              '<div>' +
                '<p class="cart-item__brand">' + p.brand + '</p>' +
                '<h3 class="cart-item__title">' + p.title + '</h3>' +
                '<div class="cart-item__meta">' +
                  (i.size ? '<span>Size: ' + i.size + '</span>' : '') +
                  (i.color ? '<span>Colour: ' + i.color + '</span>' : '') +
                '</div>' +
              '</div>' +
              '<button class="cart-item__remove" data-remove aria-label="Remove"><i class="bi bi-trash3"></i></button>' +
            '</div>' +
            '<div class="cart-item__bottom">' +
              '<div class="qty">' +
                '<button class="qty__btn" data-qdec aria-label="Decrease">&minus;</button>' +
                '<input class="qty__input" type="number" value="' + i.qty + '" min="1" readonly>' +
                '<button class="qty__btn" data-qinc aria-label="Increase">+</button>' +
              '</div>' +
              '<div class="cart-item__price">' + money(p.price * i.qty) +
                '<span class="was">' + money(p.mrp * i.qty) + '</span></div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    // wire per-item controls
    list.querySelectorAll('.cart-item').forEach(function (row) {
      var key = row.getAttribute('data-key');
      row.querySelector('[data-remove]').addEventListener('click', function () {
        remove(key); renderCartPage();
        Toast.show('Item removed from bag', 'info');
      });
      row.querySelector('[data-qdec]').addEventListener('click', function () {
        var i = read().filter(function (x) { return x.key === key; })[0];
        setQty(key, i.qty - 1); renderCartPage();
      });
      row.querySelector('[data-qinc]').addEventListener('click', function () {
        var i = read().filter(function (x) { return x.key === key; })[0];
        setQty(key, i.qty + 1); renderCartPage();
      });
    });

    renderSummary();
  }

  function renderSummary() {
    var t = totals(state.coupon && state.coupon.rate, state.coupon && state.coupon.flat);
    var set = function (sel, val) { var e = document.querySelector(sel); if (e) e.textContent = val; };
    set('[data-sum-subtotal]', money(t.subtotal));
    set('[data-sum-savings]', '- ' + money(t.savings));
    set('[data-sum-coupon]', t.couponOff ? '- ' + money(t.couponOff) : money(0));
    set('[data-sum-shipping]', t.shipping ? money(t.shipping) : 'FREE');
    set('[data-sum-total]', money(t.total));
    set('[data-sum-count]', count());
  }

  window.Cart = {
    read: read, add: add, remove: remove, setQty: setQty, count: count,
    totals: totals, applyCoupon: applyCoupon, render: renderCartPage, money: money
  };
})();

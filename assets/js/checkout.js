/* =============================================================
 *  CHECKOUT.js — Multi-step checkout navigation + review render
 *  5 steps: Information -> Address -> Shipping -> Payment -> Review
 * ============================================================= */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var wizard = document.querySelector('[data-checkout]');
    if (!wizard) return;

    var panels = Array.prototype.slice.call(wizard.querySelectorAll('.step-panel'));
    var stepItems = Array.prototype.slice.call(document.querySelectorAll('.steps__item'));
    var progress = document.querySelector('.steps__progress');
    var current = 0;

    function update() {
      panels.forEach(function (p, i) { p.classList.toggle('is-active', i === current); });
      stepItems.forEach(function (s, i) {
        s.classList.toggle('is-active', i === current);
        s.classList.toggle('is-done', i < current);
      });
      if (progress && stepItems.length > 1) {
        progress.style.width = (current / (stepItems.length - 1) * 100) + '%';
      }
      window.scrollTo({ top: wizard.offsetTop - 100, behavior: 'smooth' });
      if (current === panels.length - 1) renderReview();
    }

    // Validate the fields inside the current panel before advancing
    function validateStep() {
      var panel = panels[current];
      var valid = true;
      panel.querySelectorAll('[required]').forEach(function (field) {
        var ok = field.value.trim() !== '';
        if (field.type === 'email') ok = ok && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
        field.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });
      // require a selected option-card group if present
      var groups = panel.querySelectorAll('[data-require-select]');
      groups.forEach(function (g) {
        if (!g.querySelector('.option-card.is-selected')) { valid = false; }
      });
      if (!valid && window.Toast) Toast.show('Please complete this step before continuing.', 'error');
      return valid;
    }

    wizard.querySelectorAll('[data-next]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!validateStep()) return;
        if (current < panels.length - 1) { current++; update(); }
      });
    });
    wizard.querySelectorAll('[data-prev]').forEach(function (b) {
      b.addEventListener('click', function () { if (current > 0) { current--; update(); } });
    });

    // Selectable option cards (address / shipping / payment)
    wizard.querySelectorAll('[data-options]').forEach(function (group) {
      group.addEventListener('click', function (e) {
        var card = e.target.closest('.option-card');
        if (!card) return;
        group.querySelectorAll('.option-card').forEach(function (c) { c.classList.remove('is-selected'); });
        card.classList.add('is-selected');
        var radio = card.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;
      });
    });

    // Final place order
    var placeBtn = wizard.querySelector('[data-place-order]');
    if (placeBtn) placeBtn.addEventListener('click', function () {
      if (!document.querySelector('[data-terms]') || document.querySelector('[data-terms]').checked) {
        localStorage.removeItem('suchitt_cart');
        window.location.href = 'order-success.html';
      } else {
        Toast.show('Please accept the terms & conditions.', 'error');
      }
    });

    // Render order review from cart
    function renderReview() {
      var target = wizard.querySelector('[data-review-items]');
      if (!target || !window.Cart) return;
      var items = Cart.read();
      target.innerHTML = items.map(function (i) {
        var p = SUCHITT_DATA.PRODUCTS.filter(function (x) { return String(x.id) === i.id; })[0];
        if (!p) return '';
        return '<div class="review-line"><span>' + p.title +
          (i.size ? ' · ' + i.size : '') + ' × ' + i.qty + '</span><span>' +
          Cart.money(p.price * i.qty) + '</span></div>';
      }).join('') || '<p class="text-muted">Your bag is empty.</p>';

      var t = Cart.totals();
      var set = function (sel, v) { var e = wizard.querySelector(sel); if (e) e.textContent = v; };
      set('[data-review-subtotal]', Cart.money(t.subtotal));
      set('[data-review-shipping]', t.shipping ? Cart.money(t.shipping) : 'FREE');
      set('[data-review-total]', Cart.money(t.total));
    }

    update();
  });
})();

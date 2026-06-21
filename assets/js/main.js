/* =============================================================
 *  MAIN.js — Global UI behaviour for Suchitt Collections
 *  Vanilla ES6 + light jQuery. Self-contained modules attached
 *  on DOMContentLoaded. Each feature is guarded so a page only
 *  runs the code for elements it actually contains.
 * ============================================================= */
(function () {
  'use strict';

  /* ----------------------------------------------------------
   *  Toast notifications (exposed globally for other modules)
   * -------------------------------------------------------- */
  var Toast = (function () {
    function ensureStack() {
      var stack = document.querySelector('.toast-stack');
      if (!stack) {
        stack = document.createElement('div');
        stack.className = 'toast-stack';
        stack.setAttribute('aria-live', 'polite');
        document.body.appendChild(stack);
      }
      return stack;
    }
    var ICONS = {
      success: 'bi-check-circle-fill',
      error: 'bi-x-circle-fill',
      info: 'bi-info-circle-fill',
      warning: 'bi-exclamation-triangle-fill'
    };
    function show(message, type, title) {
      type = type || 'success';
      var stack = ensureStack();
      var el = document.createElement('div');
      el.className = 'toast toast--' + type;
      el.setAttribute('role', 'status');
      el.innerHTML =
        '<i class="bi ' + (ICONS[type] || ICONS.success) + ' toast__icon"></i>' +
        '<div class="toast__body">' +
          (title ? '<div class="toast__title">' + title + '</div>' : '') +
          '<div class="toast__msg">' + message + '</div>' +
        '</div>' +
        '<button class="toast__close" aria-label="Dismiss"><i class="bi bi-x-lg"></i></button>';
      stack.appendChild(el);
      var remove = function () {
        el.classList.add('is-hiding');
        setTimeout(function () { el.remove(); }, 250);
      };
      el.querySelector('.toast__close').addEventListener('click', remove);
      setTimeout(remove, 3500);
    }
    return { show: show };
  })();
  window.Toast = Toast;

  /* ----------------------------------------------------------
   *  Body scroll lock helper (shared by drawers / modals)
   * -------------------------------------------------------- */
  function lockScroll(lock) {
    document.body.classList.toggle('no-scroll', !!lock);
  }
  window.lockScroll = lockScroll;

  document.addEventListener('DOMContentLoaded', function () {

    /* --------------------------------------------------------
     *  Sticky header shadow on scroll
     * ------------------------------------------------------ */
    var header = document.querySelector('.header');
    if (header) {
      window.addEventListener('scroll', function () {
        header.classList.toggle('is-scrolled', window.scrollY > 10);
      }, { passive: true });
    }

    /* --------------------------------------------------------
     *  Mobile navigation drawer
     * ------------------------------------------------------ */
    var mobileNav = document.querySelector('.mobile-nav');
    var overlay = document.querySelector('.overlay');
    function openDrawer(el) { if (el) { el.classList.add('is-open'); if (overlay) overlay.classList.add('is-active'); lockScroll(true); } }
    function closeDrawers() {
      document.querySelectorAll('.is-open').forEach(function (el) {
        if (el.matches('.mobile-nav, .cart-drawer, .filter-sidebar.is-drawer')) el.classList.remove('is-open');
      });
      if (overlay) overlay.classList.remove('is-active');
      lockScroll(false);
    }
    window.closeDrawers = closeDrawers;

    document.querySelectorAll('[data-open="mobile-nav"]').forEach(function (btn) {
      btn.addEventListener('click', function () { openDrawer(mobileNav); });
    });
    document.querySelectorAll('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', closeDrawers);
    });
    if (overlay) overlay.addEventListener('click', closeDrawers);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawers(); });

    // Mobile nav accordion submenus
    document.querySelectorAll('.mobile-nav__link[data-submenu]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var submenu = link.nextElementSibling;
        link.classList.toggle('is-expanded');
        if (submenu) {
          submenu.style.maxHeight = submenu.style.maxHeight ? '' : submenu.scrollHeight + 'px';
        }
      });
    });

    /* --------------------------------------------------------
     *  Search popup
     * ------------------------------------------------------ */
    var searchPopup = document.querySelector('.search-popup');
    document.querySelectorAll('[data-open="search"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (searchPopup) {
          searchPopup.classList.add('is-open');
          lockScroll(true);
          var input = searchPopup.querySelector('input');
          if (input) setTimeout(function () { input.focus(); }, 300);
        }
      });
    });
    if (searchPopup) {
      searchPopup.querySelectorAll('[data-close="search"]').forEach(function (b) {
        b.addEventListener('click', function () { searchPopup.classList.remove('is-open'); lockScroll(false); });
      });
      searchPopup.addEventListener('click', function (e) {
        if (e.target === searchPopup) { searchPopup.classList.remove('is-open'); lockScroll(false); }
      });
    }

    /* --------------------------------------------------------
     *  Hero slider (auto + manual)
     * ------------------------------------------------------ */
    (function heroSlider() {
      var hero = document.querySelector('.hero');
      if (!hero) return;
      var slides = hero.querySelectorAll('.hero__slide');
      var dots = hero.querySelectorAll('.hero__dot');
      if (slides.length < 2) return;
      var index = 0, timer;

      function go(i) {
        index = (i + slides.length) % slides.length;
        slides.forEach(function (s, n) { s.classList.toggle('is-active', n === index); });
        dots.forEach(function (d, n) { d.classList.toggle('is-active', n === index); });
      }
      function next() { go(index + 1); }
      function start() { timer = setInterval(next, 5000); }
      function stop() { clearInterval(timer); }

      hero.querySelectorAll('.hero__arrow--next').forEach(function (b) { b.addEventListener('click', function () { go(index + 1); }); });
      hero.querySelectorAll('.hero__arrow--prev').forEach(function (b) { b.addEventListener('click', function () { go(index - 1); }); });
      dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); }); });
      hero.addEventListener('mouseenter', stop);
      hero.addEventListener('mouseleave', start);
      go(0); start();
    })();

    /* --------------------------------------------------------
     *  Flash-sale countdown timer (counts down from data-end)
     * ------------------------------------------------------ */
    document.querySelectorAll('.countdown[data-hours]').forEach(function (cd) {
      var end = Date.now() + parseFloat(cd.getAttribute('data-hours')) * 3600 * 1000;
      function tick() {
        var diff = Math.max(0, end - Date.now());
        var h = Math.floor(diff / 3.6e6);
        var m = Math.floor((diff % 3.6e6) / 6e4);
        var s = Math.floor((diff % 6e4) / 1000);
        var set = function (sel, v) { var e = cd.querySelector(sel); if (e) e.textContent = ('0' + v).slice(-2); };
        set('[data-h]', h); set('[data-m]', m); set('[data-s]', s);
      }
      tick(); setInterval(tick, 1000);
    });

    /* --------------------------------------------------------
     *  Tabs
     * ------------------------------------------------------ */
    document.querySelectorAll('.tabs').forEach(function (tabs) {
      var triggers = tabs.querySelectorAll('.tabs__tab');
      triggers.forEach(function (tab) {
        tab.addEventListener('click', function () {
          var target = tab.getAttribute('data-tab');
          triggers.forEach(function (t) { t.classList.remove('is-active'); });
          tab.classList.add('is-active');
          tabs.querySelectorAll('.tabs__panel').forEach(function (p) {
            p.classList.toggle('is-active', p.getAttribute('data-panel') === target);
          });
        });
      });
    });

    /* --------------------------------------------------------
     *  Accordion (FAQ / filters / footer on mobile)
     * ------------------------------------------------------ */
    document.querySelectorAll('.accordion').forEach(function (acc) {
      var single = acc.hasAttribute('data-single');
      acc.querySelectorAll('.accordion__header').forEach(function (header) {
        header.addEventListener('click', function () {
          var body = header.nextElementSibling;
          var isOpen = header.classList.contains('is-active');
          if (single) {
            acc.querySelectorAll('.accordion__header').forEach(function (h) {
              h.classList.remove('is-active');
              if (h.nextElementSibling) h.nextElementSibling.style.maxHeight = '';
            });
          }
          if (isOpen) {
            header.classList.remove('is-active');
            body.style.maxHeight = '';
          } else {
            header.classList.add('is-active');
            body.style.maxHeight = body.scrollHeight + 'px';
          }
        });
      });
    });

    /* --------------------------------------------------------
     *  Quantity steppers (generic)
     * ------------------------------------------------------ */
    document.querySelectorAll('.qty').forEach(function (qty) {
      var input = qty.querySelector('.qty__input');
      var dec = qty.querySelector('[data-dec]');
      var inc = qty.querySelector('[data-inc]');
      var min = parseInt(input.getAttribute('min') || '1', 10);
      var max = parseInt(input.getAttribute('max') || '99', 10);
      function clamp() { var v = Math.max(min, Math.min(max, parseInt(input.value || min, 10))); input.value = v; return v; }
      if (dec) dec.addEventListener('click', function () { input.value = parseInt(input.value || min, 10) - 1; clamp(); input.dispatchEvent(new Event('change', { bubbles: true })); });
      if (inc) inc.addEventListener('click', function () { input.value = parseInt(input.value || min, 10) + 1; clamp(); input.dispatchEvent(new Event('change', { bubbles: true })); });
      input.addEventListener('change', clamp);
    });

    /* --------------------------------------------------------
     *  Size & colour swatch selectors (single-select groups)
     * ------------------------------------------------------ */
    document.querySelectorAll('[data-select-group]').forEach(function (group) {
      group.addEventListener('click', function (e) {
        var item = e.target.closest('.size-chip, .swatch');
        if (!item || item.classList.contains('is-disabled')) return;
        group.querySelectorAll('.is-selected').forEach(function (s) { s.classList.remove('is-selected'); });
        item.classList.add('is-selected');
      });
    });

    /* --------------------------------------------------------
     *  Password visibility toggle
     * ------------------------------------------------------ */
    document.querySelectorAll('.input-password__toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var input = btn.parentElement.querySelector('input');
        var icon = btn.querySelector('i');
        if (input.type === 'password') { input.type = 'text'; icon.className = 'bi bi-eye-slash'; }
        else { input.type = 'password'; icon.className = 'bi bi-eye'; }
      });
    });

    /* --------------------------------------------------------
     *  Generic form validation (data-validate forms)
     * ------------------------------------------------------ */
    document.querySelectorAll('form[data-validate]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        var valid = true;
        form.querySelectorAll('[required]').forEach(function (field) {
          var ok = field.value.trim() !== '';
          if (field.type === 'email') ok = ok && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
          if (field.type === 'checkbox') ok = field.checked;
          field.classList.toggle('is-invalid', !ok);
          if (!ok) valid = false;
        });
        if (!valid) {
          e.preventDefault();
          Toast.show('Please fill in all required fields correctly.', 'error', 'Form incomplete');
        } else if (form.hasAttribute('data-demo')) {
          e.preventDefault();
          Toast.show(form.getAttribute('data-demo') || 'Submitted successfully!', 'success', 'Done');
          form.reset();
        }
      });
      // Clear invalid state as the user types
      form.querySelectorAll('.form-control').forEach(function (field) {
        field.addEventListener('input', function () { field.classList.remove('is-invalid'); });
      });
    });

    /* --------------------------------------------------------
     *  Back to top button
     * ------------------------------------------------------ */
    (function backToTop() {
      var btn = document.querySelector('.back-to-top');
      if (!btn) return;
      window.addEventListener('scroll', function () {
        btn.classList.toggle('is-visible', window.scrollY > 500);
      }, { passive: true });
      btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    })();

    /* --------------------------------------------------------
     *  Generic modal open/close ([data-modal-open="#id"])
     * ------------------------------------------------------ */
    document.querySelectorAll('[data-modal-open]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var modal = document.querySelector(trigger.getAttribute('data-modal-open'));
        if (modal) { modal.classList.add('is-open'); lockScroll(true); }
      });
    });
    document.querySelectorAll('.modal').forEach(function (modal) {
      modal.querySelectorAll('[data-modal-close]').forEach(function (b) {
        b.addEventListener('click', function () { modal.classList.remove('is-open'); lockScroll(false); });
      });
      modal.addEventListener('click', function (e) {
        if (e.target === modal) { modal.classList.remove('is-open'); lockScroll(false); }
      });
    });
  });
})();

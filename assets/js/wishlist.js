/* =============================================================
 *  WISHLIST.js — Frontend wishlist using localStorage
 *  Toggles heart buttons, keeps a badge count, renders the
 *  wishlist page grid. Exposed as window.Wishlist.
 * ============================================================= */
(function () {
  'use strict';
  var KEY = 'suchitt_wishlist';

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function write(ids) { localStorage.setItem(KEY, JSON.stringify(ids)); updateBadge(); }

  function has(id) { return read().indexOf(String(id)) !== -1; }

  function toggle(id) {
    id = String(id);
    var ids = read();
    var i = ids.indexOf(id);
    if (i === -1) { ids.push(id); write(ids); return true; }
    ids.splice(i, 1); write(ids); return false;
  }

  function updateBadge() {
    var count = read().length;
    document.querySelectorAll('[data-wishlist-count]').forEach(function (el) {
      el.textContent = count;
      el.style.display = count ? 'flex' : 'none';
    });
  }

  function syncButtons() {
    document.querySelectorAll('[data-wishlist-toggle]').forEach(function (btn) {
      btn.classList.toggle('is-active', has(btn.getAttribute('data-wishlist-toggle')));
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateBadge();
    syncButtons();

    // Delegate clicks so dynamically-rendered cards also work
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-wishlist-toggle]');
      if (!btn) return;
      e.preventDefault();
      var id = btn.getAttribute('data-wishlist-toggle');
      var added = toggle(id);
      btn.classList.toggle('is-active', added);
      if (window.Toast) {
        Toast.show(added ? 'Added to your wishlist' : 'Removed from wishlist',
          added ? 'success' : 'info', added ? 'Wishlist' : 'Wishlist');
      }
      // If we are on the wishlist page, re-render
      if (document.querySelector('[data-wishlist-grid]')) renderWishlistPage();
    });

    if (document.querySelector('[data-wishlist-grid]')) renderWishlistPage();
  });

  // Render the dedicated wishlist page from saved ids
  function renderWishlistPage() {
    var grid = document.querySelector('[data-wishlist-grid]');
    if (!grid || !window.SUCHITT_DATA) return;
    var empty = document.querySelector('[data-wishlist-empty]');
    var ids = read();
    var items = SUCHITT_DATA.PRODUCTS.filter(function (p) { return ids.indexOf(String(p.id)) !== -1; });

    if (!items.length) {
      grid.innerHTML = '';
      if (empty) empty.style.display = 'block';
      grid.style.display = 'none';
      return;
    }
    if (empty) empty.style.display = 'none';
    grid.style.display = '';
    grid.innerHTML = items.map(function (p) {
      return window.renderProductCard ? window.renderProductCard(p) : '';
    }).join('');
    syncButtons();
  }

  window.Wishlist = { read: read, has: has, toggle: toggle, updateBadge: updateBadge, render: renderWishlistPage };
})();

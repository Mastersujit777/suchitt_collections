/* =============================================================
 *  DATA.js — Dummy product / category data (frontend prototype)
 *  In the Django build this is replaced by template context or
 *  a REST endpoint. Exposed globally as window.SUCHITT_DATA.
 * ============================================================= */
(function (global) {
  'use strict';

  // -----------------------------------------------------------
  //  Placeholder image generator
  //  Produces an elegant, on-brand "boutique" SVG (gradient +
  //  mandala motif + monogram + wordmark) as a base64 data URI,
  //  so the prototype needs zero binary assets and renders the
  //  same offline. Swap for real photography in /assets/images.
  //    ph('Banarasi Saree', '3e1a27')      -> product/category tile
  //    ph('AS', 'db9c36', 'fff')           -> avatar monogram
  // -----------------------------------------------------------
  function hx(h) { h = String(h).replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function toHex(c) { return '#' + c.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); }
  function shade(h, amt) { return toHex(hx(h).map(function (v) { return v * (1 - amt); })); }
  function b64(s) { try { return btoa(unescape(encodeURIComponent(s))); } catch (e) { return btoa(s); } }

  function ph(label, bg, fg) {
    bg = '#' + String(bg || '301540').replace('#', '');
    fg = '#' + String(fg || 'f2c662').replace('#', '');
    label = String(label || 'Suchitt');
    var c2 = shade(bg, 0.38);
    var words = label.trim().split(/\s+/);
    var initials = words.map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();

    // Wrap the caption to a maximum of two centred lines (~15 chars/line)
    var lines = [], line = '';
    words.forEach(function (w) {
      if ((line + ' ' + w).trim().length > 15) { if (line) lines.push(line); line = w; }
      else { line = (line + ' ' + w).trim(); }
    });
    if (line) lines.push(line);
    lines = lines.slice(0, 2);
    var caption = (label.length > 3)
      ? lines.map(function (t, i) {
          return '<text x="300" y="' + (560 + i * 34) + '" fill="' + fg + '" font-family="Georgia, serif" ' +
            'font-size="28" text-anchor="middle" opacity="0.92">' + esc(t) + '</text>';
        }).join('')
      : '';

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + bg + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
        '<rect width="600" height="800" fill="url(#g)"/>' +
        '<g fill="none" stroke="' + fg + '">' +
          '<circle cx="300" cy="330" r="188" opacity="0.14" stroke-dasharray="2 14"/>' +
          '<circle cx="300" cy="330" r="150" opacity="0.20"/>' +
          '<circle cx="300" cy="330" r="118" opacity="0.12" stroke-dasharray="5 9"/>' +
        '</g>' +
        '<circle cx="300" cy="330" r="92" fill="' + fg + '" opacity="0.12"/>' +
        '<text x="300" y="330" fill="' + fg + '" font-family="Georgia, serif" font-size="78" font-weight="700" ' +
          'text-anchor="middle" dominant-baseline="central">' + esc(initials) + '</text>' +
        '<text x="300" y="148" fill="' + fg + '" font-family="Poppins, Arial, sans-serif" font-size="22" ' +
          'letter-spacing="7" text-anchor="middle" opacity="0.85">SUCHITT</text>' +
        caption +
        '<text x="300" y="688" fill="' + fg + '" font-family="Poppins, Arial, sans-serif" font-size="14" ' +
          'letter-spacing="4" text-anchor="middle" opacity="0.6">COLLECTIONS</text>' +
      '</svg>';
    return 'data:image/svg+xml;base64,' + b64(svg);
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var COLORS = {
    Maroon: '#3e1a27', Gold: '#db9c36', Purple: '#301540', Teal: '#1f6f6f',
    Rose: '#c97b84', Cream: '#f4eee4', Black: '#2b2b2b', Green: '#2e7d52',
    Royal: '#27408b', Mustard: '#c47d2a'
  };

  // Master product catalogue
  var PRODUCTS = [
    { id: 1,  title: 'Hand-Embroidered Anarkali Kurta Set', brand: 'Suchitt Ethnic', price: 2499, mrp: 4999, rating: 4.6, reviews: 218, badge: 'Bestseller', category: 'kurtis', fabric: 'Cotton Silk', occasion: 'Festive', colors: ['Maroon','Gold'], sizes: ['S','M','L','XL'], img: ph('Anarkali Set','301540') },
    { id: 2,  title: 'Banarasi Silk Saree with Zari Border', brand: 'Suchitt Heritage', price: 3899, mrp: 7999, rating: 4.8, reviews: 412, badge: 'New', category: 'sarees', fabric: 'Banarasi Silk', occasion: 'Wedding', colors: ['Maroon','Purple'], sizes: ['Free'], img: ph('Banarasi Saree','3e1a27') },
    { id: 3,  title: 'Floral Print Chiffon Palazzo Suit', brand: 'Libas Luxe', price: 1799, mrp: 3499, rating: 4.3, reviews: 96, badge: 'Sale', category: 'suits', fabric: 'Chiffon', occasion: 'Casual', colors: ['Rose','Cream'], sizes: ['S','M','L'], img: ph('Palazzo Suit','683d2c') },
    { id: 4,  title: 'Designer Sequin Lehenga Choli', brand: 'Kalki Couture', price: 6499, mrp: 12999, rating: 4.7, reviews: 187, badge: 'Premium', category: 'lehengas', fabric: 'Net', occasion: 'Wedding', colors: ['Teal','Gold'], sizes: ['S','M','L','XL'], img: ph('Sequin Lehenga','1f6f6f') },
    { id: 5,  title: 'Cotton Block Print Straight Kurti', brand: 'Biba', price: 899, mrp: 1799, rating: 4.2, reviews: 540, badge: 'Sale', category: 'kurtis', fabric: 'Cotton', occasion: 'Daily', colors: ['Mustard','Cream'], sizes: ['S','M','L','XL','XXL'], img: ph('Block Print Kurti','c47d2a') },
    { id: 6,  title: 'Georgette Embellished Party Gown', brand: 'Suchitt Couture', price: 4299, mrp: 8999, rating: 4.5, reviews: 134, badge: 'Trending', category: 'gowns', fabric: 'Georgette', occasion: 'Party', colors: ['Royal','Black'], sizes: ['S','M','L'], img: ph('Party Gown','27408b') },
    { id: 7,  title: 'Kanjivaram Pure Silk Saree', brand: 'Suchitt Heritage', price: 5499, mrp: 10999, rating: 4.9, reviews: 308, badge: 'Bestseller', category: 'sarees', fabric: 'Kanjivaram Silk', occasion: 'Festive', colors: ['Green','Gold'], sizes: ['Free'], img: ph('Kanjivaram Saree','2e7d52') },
    { id: 8,  title: 'Chikankari Lucknowi Kurti', brand: 'Suchitt Ethnic', price: 1299, mrp: 2599, rating: 4.4, reviews: 276, badge: 'New', category: 'kurtis', fabric: 'Cotton', occasion: 'Casual', colors: ['Cream','Rose'], sizes: ['S','M','L','XL'], img: ph('Chikankari Kurti','dfb574','3e1a27') },
    { id: 9,  title: 'Velvet Embroidered Bridal Lehenga', brand: 'Kalki Couture', price: 14999, mrp: 24999, rating: 4.8, reviews: 92, badge: 'Premium', category: 'lehengas', fabric: 'Velvet', occasion: 'Wedding', colors: ['Maroon','Gold'], sizes: ['S','M','L'], img: ph('Bridal Lehenga','3e1a27') },
    { id: 10, title: 'Indo-Western Cape Dress', brand: 'Suchitt Couture', price: 2899, mrp: 5499, rating: 4.3, reviews: 65, badge: 'Trending', category: 'gowns', fabric: 'Crepe', occasion: 'Party', colors: ['Black','Gold'], sizes: ['S','M','L','XL'], img: ph('Cape Dress','2b2b2b') },
    { id: 11, title: 'Patola Print Dola Silk Saree', brand: 'Libas Luxe', price: 2199, mrp: 4299, rating: 4.5, reviews: 158, badge: 'Sale', category: 'sarees', fabric: 'Dola Silk', occasion: 'Festive', colors: ['Purple','Mustard'], sizes: ['Free'], img: ph('Patola Saree','301540') },
    { id: 12, title: 'Mirror Work Sharara Set', brand: 'Suchitt Ethnic', price: 3499, mrp: 6999, rating: 4.6, reviews: 121, badge: 'New', category: 'suits', fabric: 'Georgette', occasion: 'Festive', colors: ['Teal','Gold'], sizes: ['S','M','L','XL'], img: ph('Sharara Set','1f6f6f') }
  ];

  // Categories for "shop by category"
  var CATEGORIES = [
    { name: 'Sarees',   count: 248, slug: 'sarees',   img: ph('Sarees','3e1a27') },
    { name: 'Kurtis',   count: 412, slug: 'kurtis',   img: ph('Kurtis','301540') },
    { name: 'Lehengas', count: 96,  slug: 'lehengas', img: ph('Lehengas','683d2c') },
    { name: 'Suits',    count: 187, slug: 'suits',    img: ph('Suits','c47d2a','3e1a27') },
    { name: 'Gowns',    count: 74,  slug: 'gowns',    img: ph('Gowns','27408b') },
    { name: 'Dupattas', count: 130, slug: 'dupattas', img: ph('Dupattas','2e7d52') }
  ];

  // Customer reviews / testimonials
  var TESTIMONIALS = [
    { name: 'Ananya Sharma', role: 'Verified Buyer', stars: 5, text: 'The Banarasi saree exceeded my expectations. The zari work is stunning and the fabric drapes beautifully. Will shop again!', avatar: ph('AS','db9c36','fff') },
    { name: 'Priya Nair', role: 'Verified Buyer', stars: 5, text: 'Loved my Anarkali set for Diwali. Fit was perfect and delivery was super fast. Suchitt is my go-to for ethnic wear now.', avatar: ph('PN','301540','fff') },
    { name: 'Riya Kapoor', role: 'Verified Buyer', stars: 4, text: 'Beautiful chikankari kurti, very comfortable cotton. Colour exactly as shown. Highly recommend for daily wear.', avatar: ph('RK','683d2c','fff') }
  ];

  // Blog posts
  var BLOGS = [
    { id: 1, title: '10 Saree Draping Styles Every Woman Should Know', excerpt: 'From the classic Nivi to the modern butterfly drape, master these elegant styles for every occasion.', category: 'Styling', date: 'Jun 02, 2026', author: 'Suchitt Studio', img: ph('Draping Styles','301540') },
    { id: 2, title: 'How to Choose the Perfect Lehenga for Your Body Type', excerpt: 'A flattering lehenga is all about the right silhouette. Our stylists break down the essentials.', category: 'Guides', date: 'May 28, 2026', author: 'Meera Iyer', img: ph('Lehenga Guide','3e1a27') },
    { id: 3, title: 'Festive Fabric Care: Keeping Silk & Zari Pristine', excerpt: 'Protect your investment pieces with these expert fabric-care tips for delicate ethnic wear.', category: 'Care', date: 'May 19, 2026', author: 'Suchitt Studio', img: ph('Fabric Care','683d2c') }
  ];

  global.SUCHITT_DATA = {
    placeholder: ph,
    COLORS: COLORS,
    PRODUCTS: PRODUCTS,
    CATEGORIES: CATEGORIES,
    TESTIMONIALS: TESTIMONIALS,
    BLOGS: BLOGS
  };
})(window);

// John's Junk menu. Reads config.json (PayPal value, guns contact) and items.json (the item list).
// Everything on the page comes from those two files. No item names or prices live in this file.
(function () {
  // Fallback category order if config.json has no "categories" list.
  // To add a category back (for example Electronics or Comic Books), add its name to
  // "categories" in config.json in the order you want, and add its items to items.json.
  var CATEGORIES = ['Guns', 'Purses'];
  var LOCATION = 'New Braunfels, Texas';
  var TEXAS_BASICS = ['Buyers must be 18 or older.', 'Buyers must be Texas residents.', 'Use a bill of sale.'];

  var PLACEHOLDER_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
    '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-5 3.5 3.5L15 13l5 5"/></svg>';
  var CHEVRON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg>';

  var config = {};
  var itemsById = {};

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function money(price) {
    if (price == null || price === '') return null;
    var n = Number(price);
    if (!isFinite(n)) return null;
    return n % 1 === 0 ? '$' + n.toLocaleString('en-US') : '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function priceText(item) {
    return money(item.price) || item.priceText || 'Price on request';
  }

  // "ask" and empty conditions are hidden. Display rule only, the data is not changed.
  function realCondition(item) {
    var c = item.condition && String(item.condition).trim();
    return c && c.toLowerCase() !== 'ask' ? c : null;
  }

  function isGun(item) { return item.category === 'Guns'; }

  function photosOf(item) {
    var list = [];
    if (item.photo) list.push(item.photo);
    if (item.photo && item.photoDetail) list.push(item.photoDetail);
    return list;
  }

  // Builds a PayPal link from ONE config value. Never used for guns.
  function paypalLink(paypal, item) {
    if (isGun(item)) return null;
    if (!paypal || !paypal.value) return null;
    var value = String(paypal.value).trim();
    var amount = item.price != null && item.price !== '' && isFinite(Number(item.price)) ? Number(item.price).toFixed(2) : '';
    if ((paypal.type || 'paypalme') === 'email') {
      var q = 'cmd=_xclick&business=' + encodeURIComponent(value) +
        '&item_name=' + encodeURIComponent(item.name) +
        (amount ? '&amount=' + amount : '') +
        '&currency_code=USD&no_shipping=1';
      return 'https://www.paypal.com/cgi-bin/webscr?' + q;
    }
    var handle = value.replace(/^https?:\/\/(www\.)?paypal\.me\//i, '').replace(/^@/, '').replace(/\/.*$/, '');
    return 'https://paypal.me/' + encodeURIComponent(handle) + (amount ? '/' + amount : '');
  }

  function tags(item) {
    var wrap = el('div', 'tags');
    [item.brand, item.caliber].forEach(function (t) {
      if (t && String(t).trim()) wrap.appendChild(el('span', 'tag', String(t).trim()));
    });
    return wrap.children.length ? wrap : null;
  }

  // The how-to-buy box: cash only, location, contact, Texas basics.
  function howToBuy(compact) {
    var box = el('div', 'howto' + (compact ? ' compact' : ''));
    var lead = el('p', 'howto-lead');
    lead.appendChild(el('strong', null, 'Cash only, in person.'));
    lead.appendChild(document.createTextNode(' In ' + LOCATION + '.'));
    box.appendChild(lead);

    var contact = config.gunsContact && String(config.gunsContact).trim();
    var cp = el('p', 'howto-contact');
    if (contact) {
      var digits = contact.replace(/[^0-9+]/g, '');
      cp.appendChild(document.createTextNode('Contact: '));
      var call = el('a', 'link', 'Call ' + contact);
      call.href = 'tel:' + digits;
      var text = el('a', 'link', 'Text');
      text.href = 'sms:' + digits;
      cp.appendChild(call);
      cp.appendChild(document.createTextNode(' or '));
      cp.appendChild(text);
    } else {
      cp.textContent = 'Contact: coming soon';
    }
    box.appendChild(cp);

    var ul = el('ul', 'basics');
    ul.setAttribute('aria-label', 'Texas private-sale basics');
    TEXAS_BASICS.forEach(function (t) { ul.appendChild(el('li', null, t)); });
    box.appendChild(ul);
    return box;
  }

  function photoImg(src, alt, eager) {
    var img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    // All display photos are 4:3. These match the shape so the browser reserves the space.
    img.width = 1600;
    img.height = 1200;
    img.decoding = 'async';
    img.loading = eager ? 'eager' : 'lazy';
    return img;
  }

  function renderItem(item) {
    var sold = item.status === 'sold';
    var card = el('a', 'item' + (sold ? ' sold' : ''));
    card.href = '#' + item.id;
    card.dataset.id = item.id;

    var photo = el('div', 'photo');
    if (item.photo) photo.appendChild(photoImg(item.photo, item.name || '', false));
    else photo.innerHTML = PLACEHOLDER_ICON;
    if (sold) photo.appendChild(el('span', 'badge sold', 'Sold'));
    else if (item.example) photo.appendChild(el('span', 'badge example', 'Placeholder'));
    if (photosOf(item).length > 1) photo.appendChild(el('span', 'badge count', photosOf(item).length + ' photos'));
    card.appendChild(photo);

    var body = el('div', 'body');
    body.appendChild(el('h3', 'name', item.name || 'Untitled item'));
    var t = tags(item);
    if (t) body.appendChild(t);
    var cond = realCondition(item);
    if (cond) body.appendChild(el('p', 'meta', 'Condition: ' + cond));
    if (!isGun(item) && item.notes) body.appendChild(el('p', 'notes', item.notes));

    var row = el('div', 'row');
    var p = money(item.price);
    row.appendChild(el('span', 'price' + (p ? '' : ' tbd'), priceText(item)));
    if (sold) row.appendChild(el('span', 'pill muted', 'Sold'));
    else if (isGun(item)) row.appendChild(el('span', 'pill', 'Cash only'));
    else row.appendChild(el('span', 'pill', 'Details'));
    body.appendChild(row);
    card.appendChild(body);
    return card;
  }

  // Filter bar for the guns: brand, caliber, sort, text search, count, clear.
  function buildGunFilters(guns, grid, section) {
    var bar = el('div', 'filters');
    bar.setAttribute('role', 'search');
    bar.setAttribute('aria-label', 'Filter guns');
    var row1 = el('div', 'frow');
    var row2 = el('div', 'frow chips');
    bar.appendChild(row1);
    bar.appendChild(row2);

    function uniq(key) {
      var seen = {};
      guns.forEach(function (g) { var v = g[key] && String(g[key]).trim(); if (v) seen[v] = true; });
      return Object.keys(seen).sort(function (a, b) { return a.localeCompare(b); });
    }

    // A pill-shaped select. The real <select> sits on top of the pill, so it keeps the
    // native picker on phones, and the pill shows the label or the chosen value.
    function select(labelText, options, defaultValue) {
      var wrap = el('label', 'chip');
      var lab = el('span', 'sr-only', labelText);
      var shown = el('span', 'chip-text');
      var sel = document.createElement('select');
      options.forEach(function (o) {
        var op = document.createElement('option');
        op.value = o[0];
        op.textContent = o[1];
        sel.appendChild(op);
      });
      sel.value = defaultValue;
      var chev = el('span', 'chev');
      chev.innerHTML = CHEVRON;
      wrap.appendChild(lab);
      wrap.appendChild(shown);
      wrap.appendChild(chev);
      wrap.appendChild(sel);
      sel._sync = function () {
        var opt = sel.options[sel.selectedIndex];
        var active = sel.value !== defaultValue;
        shown.textContent = active || labelText === 'Sort' ? opt.textContent : labelText;
        wrap.classList.toggle('on', active);
      };
      sel._sync();
      sel._default = defaultValue;
      row2.appendChild(wrap);
      return sel;
    }

    var sw = el('label', 'searchbox');
    sw.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
    var search = document.createElement('input');
    search.type = 'search';
    search.placeholder = 'Search model';
    search.autocomplete = 'off';
    search.setAttribute('aria-label', 'Search guns by model name');
    sw.appendChild(search);
    row1.appendChild(sw);

    var count = el('p', 'filter-count');
    count.setAttribute('aria-live', 'polite');
    row1.appendChild(count);

    var brandSel = select('Brand', [['', 'All']].concat(uniq('brand').map(function (b) { return [b, b]; })), '');
    var calSel = select('Caliber', [['', 'All']].concat(uniq('caliber').map(function (c) { return [c, c]; })), '');
    var sortSel = select('Sort', [['newest', 'Newest'], ['low', 'Price low to high'], ['high', 'Price high to low']], 'newest');

    var clear = el('button', 'clear', 'Clear');
    clear.type = 'button';
    clear.hidden = true;
    clear.setAttribute('aria-label', 'Clear filters');
    row1.appendChild(clear);

    var cards = Array.prototype.slice.call(grid.children);
    var empty = el('div', 'no-results');
    empty.appendChild(el('p', null, 'No guns match. Try clearing a filter.'));
    var emptyBtn = el('button', 'clear', 'Clear filters');
    emptyBtn.type = 'button';
    empty.appendChild(emptyBtn);
    empty.hidden = true;
    grid.appendChild(empty);

    function priceOf(g) {
      var n = Number(g.price);
      return g.price == null || g.price === '' || !isFinite(n) ? null : n;
    }

    function apply(fromUser) {
      var b = brandSel.value, c = calSel.value, q = search.value.trim().toLowerCase(), srt = sortSel.value;
      var idx = guns.map(function (g, i) { return i; }).filter(function (i) {
        var g = guns[i];
        if (b && g.brand !== b) return false;
        if (c && g.caliber !== c) return false;
        if (q && String(g.name || '').toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      if (srt === 'low' || srt === 'high') {
        idx.sort(function (a, z) {
          var pa = priceOf(guns[a]), pz = priceOf(guns[z]);
          if (pa == null && pz == null) return a - z;
          if (pa == null) return 1; // "Price on request" goes last
          if (pz == null) return -1;
          return srt === 'low' ? pa - pz || a - z : pz - pa || a - z;
        });
      } else {
        idx.sort(function (a, z) { return z - a; }); // newest first: latest added is last in items.json
      }
      cards.forEach(function (card) { card.hidden = true; });
      idx.forEach(function (i) {
        cards[i].hidden = false;
        grid.insertBefore(cards[i], empty);
      });
      count.textContent = idx.length + (idx.length === 1 ? ' gun' : ' guns');
      empty.hidden = idx.length > 0;
      [brandSel, calSel, sortSel].forEach(function (s) { s._sync(); });
      clear.hidden = !(b || c || q || srt !== sortSel._default);

      // If the bar is stuck and the list got shorter, bring the top of the list into view.
      if (fromUser) {
        var top = section.querySelector('.grid').getBoundingClientRect().top;
        var barBottom = bar.getBoundingClientRect().bottom;
        if (top < barBottom - 1) {
          window.scrollBy({ top: top - barBottom - 12, behavior: 'auto' });
        }
      }
    }

    function reset() {
      brandSel.value = '';
      calSel.value = '';
      sortSel.value = sortSel._default;
      search.value = '';
      apply(true);
    }

    [brandSel, calSel, sortSel].forEach(function (x) { x.addEventListener('change', function () { apply(true); }); });
    search.addEventListener('input', function () { apply(true); });
    clear.addEventListener('click', function () { reset(); search.focus(); });
    emptyBtn.addEventListener('click', function () { reset(); search.focus(); });
    apply(false);

    // The first two cards in display order load right away; the rest are lazy.
    cards.filter(function (c) { return !c.hidden; }).slice(0, 2).forEach(function (c, i) {
      var img = c.querySelector('img');
      if (img) {
        img.loading = 'eager';
        if (i === 0) img.setAttribute('fetchpriority', 'high');
      }
    });
    return bar;
  }

  function renderCategory(name, items) {
    var id = slug(name);
    var sec = el('section', 'cat');
    sec.id = id;
    sec.setAttribute('aria-labelledby', id + '-h');
    var h = el('h2', null, name);
    h.id = id + '-h';
    sec.appendChild(h);

    if (name === 'Guns') sec.appendChild(howToBuy(true));

    var noteText = config.categoryNotes && config.categoryNotes[name];
    if (noteText) sec.appendChild(el('p', 'coming-soon', noteText));

    // Purses: show the PayPal address (one config value). Never shown for guns.
    if (name === 'Purses' && config.paypal && config.paypal.value && config.paypal.type === 'email') {
      var pp = el('p', 'purse-paypal');
      pp.appendChild(document.createTextNode('Pay with PayPal: '));
      var pa = el('a', 'link', String(config.paypal.value).trim());
      pa.href = 'https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=' + encodeURIComponent(String(config.paypal.value).trim()) + '&currency_code=USD&no_shipping=1';
      pa.target = '_blank';
      pa.rel = 'noopener';
      pp.appendChild(pa);
      sec.appendChild(pp);
    }

    if (items.length) {
      var grid = el('div', 'grid');
      items.forEach(function (it) { grid.appendChild(renderItem(it)); });
      if (name === 'Guns') {
        sec.appendChild(buildGunFilters(items, grid, sec));
      } else {
        var first = grid.querySelector('img');
        if (first) first.loading = 'eager';
      }
      sec.appendChild(grid);
    }
    return sec;
  }

  /* ---------- Detail view ---------- */

  var dlg = document.getElementById('detail');
  var gallery = document.getElementById('detail-gallery');
  var gthumbs = document.getElementById('detail-thumbs');
  var info = document.getElementById('detail-info');
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbScroll = document.getElementById('lightbox-scroll');
  var openId = null;
  var openedInPage = false; // true when the detail view was opened by a tap on this page
  var lastFocus = null;

  function fillDetail(item) {
    var name = item.name || 'Untitled item';
    var photos = photosOf(item);
    gallery.innerHTML = '';
    gthumbs.innerHTML = '';
    gallery.classList.toggle('single', photos.length < 2);

    if (!photos.length) {
      var ph = el('div', 'slide');
      ph.innerHTML = PLACEHOLDER_ICON;
      gallery.appendChild(ph);
    }
    photos.forEach(function (src, i) {
      var slide = el('button', 'slide');
      slide.type = 'button';
      slide.setAttribute('aria-label', 'Zoom photo ' + (i + 1) + ' of ' + photos.length);
      slide.appendChild(photoImg(src, i === 0 ? name : name + ', second photo', true));
      slide.addEventListener('click', function () { openLightbox(src, name); });
      gallery.appendChild(slide);

      if (photos.length > 1) {
        var tb = el('button', 'gthumb' + (i === 0 ? ' active' : ''));
        tb.type = 'button';
        tb.setAttribute('aria-label', 'Show photo ' + (i + 1) + ' of ' + photos.length);
        var ti = photoImg(src, '', true);
        tb.appendChild(ti);
        tb.addEventListener('click', function () {
          gallery.scrollTo({ left: slide.offsetLeft, behavior: reducedMotion() ? 'auto' : 'smooth' });
        });
        gthumbs.appendChild(tb);
      }
    });
    if (item.status === 'sold') gallery.appendChild(el('span', 'badge sold', 'Sold'));

    info.innerHTML = '';
    if (item.example) info.appendChild(el('span', 'badge example inline', 'Placeholder'));
    var h = el('h2', 'dname', name);
    h.id = 'detail-name';
    info.appendChild(h);
    var t = tags(item);
    if (t) info.appendChild(t);
    var p = money(item.price);
    info.appendChild(el('p', 'dprice' + (p ? '' : ' tbd'), priceText(item)));
    var cond = realCondition(item);
    if (cond) info.appendChild(el('p', 'meta', 'Condition: ' + cond));
    if (item.notes) info.appendChild(el('p', 'dnotes', item.notes));

    if (item.status === 'sold') {
      info.appendChild(el('p', 'pill muted big', 'Sold'));
    } else if (isGun(item)) {
      info.appendChild(howToBuy(false));
    } else {
      var link = paypalLink(config.paypal, item);
      if (link) {
        var a = el('a', 'btn', 'Buy with PayPal');
        a.href = link;
        a.target = '_blank';
        a.rel = 'noopener';
        info.appendChild(a);
      }
    }
    gallery.scrollLeft = 0;
  }

  function syncThumbs() {
    var w = gallery.clientWidth || 1;
    var i = Math.round(gallery.scrollLeft / w);
    Array.prototype.forEach.call(gthumbs.children, function (b, k) { b.classList.toggle('active', k === i); });
  }
  gallery.addEventListener('scroll', function () { window.requestAnimationFrame(syncThumbs); }, { passive: true });

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function showDetail(id) {
    var item = itemsById[id];
    if (!item) return false;
    if (openId === id && dlg.open) return true;
    if (!dlg.open) lastFocus = document.activeElement;
    openId = id;
    fillDetail(item);
    closeLightbox();
    if (!dlg.open) {
      document.documentElement.classList.add('modal-open');
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    }
    var sc = dlg.querySelector('.sheet-scroll');
    if (sc) sc.scrollTop = 0;
    document.getElementById('detail-close').focus({ preventScroll: true });
    return true;
  }

  function hideDetail() {
    if (!dlg.open) return;
    closeLightbox();
    if (typeof dlg.close === 'function') dlg.close();
    else dlg.removeAttribute('open');
    document.documentElement.classList.remove('modal-open');
    var card = openId && document.querySelector('.item[data-id="' + CSS.escape(openId) + '"]');
    var target = card || lastFocus;
    if (target && target.focus) target.focus({ preventScroll: true });
    openId = null;
  }

  // Close from the X, Escape, or the backdrop. Uses the browser history so the
  // phone back button and the X behave the same way.
  function requestClose() {
    if (!dlg.open) return;
    if (openedInPage) {
      openedInPage = false;
      history.back(); // the hashchange handler closes the view
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      hideDetail();
    }
  }

  function openLightbox(src, name) {
    lbImg.src = src;
    lbImg.alt = name;
    lbImg.classList.remove('zoomed');
    lightbox.hidden = false;
    document.getElementById('lightbox-close').focus({ preventScroll: true });
  }
  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lbImg.classList.remove('zoomed');
    var first = gallery.querySelector('.slide');
    if (first && dlg.open) first.focus({ preventScroll: true });
  }
  lbImg.addEventListener('click', function (e) {
    var zoom = !lbImg.classList.contains('zoomed');
    var rect = lbImg.getBoundingClientRect();
    var fx = (e.clientX - rect.left) / rect.width, fy = (e.clientY - rect.top) / rect.height;
    lbImg.classList.toggle('zoomed', zoom);
    if (zoom) {
      lbScroll.scrollLeft = fx * lbScroll.scrollWidth - lbScroll.clientWidth / 2;
      lbScroll.scrollTop = fy * lbScroll.scrollHeight - lbScroll.clientHeight / 2;
    }
  });
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('detail-close').addEventListener('click', requestClose);

  dlg.addEventListener('cancel', function (e) {
    e.preventDefault();
    if (!lightbox.hidden) closeLightbox();
    else requestClose();
  });
  // A click on the dim backdrop (outside the panel) closes it on desktop.
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) requestClose();
  });
  // Keep Tab inside the open view, also in browsers without a native modal dialog.
  dlg.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var scope = lightbox.hidden ? dlg : lightbox;
    var f = Array.prototype.filter.call(
      scope.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])'),
      function (n) { return n.offsetParent !== null || n === document.activeElement; }
    );
    if (!lightbox.hidden) f = f.filter(function (n) { return lightbox.contains(n); });
    else f = f.filter(function (n) { return !lightbox.contains(n); });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  function routeHash(initial) {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id && itemsById[id]) {
      if (!dlg.open) openedInPage = !initial;
      showDetail(id);
      return;
    }
    if (dlg.open) {
      openedInPage = false;
      hideDetail();
    }
    if (id) {
      var target = document.getElementById(id);
      if (target && initial) target.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', function () { routeHash(false); });

  /* ---------- Load ---------- */

  function loadJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('Could not load ' + url);
      return r.json();
    });
  }

  Promise.all([loadJSON('config.json'), loadJSON('items.json')]).then(function (res) {
    config = res[0] || {};
    var items = Array.isArray(res[1]) ? res[1] : [];

    if (config.siteName) {
      document.title = config.siteName;
      document.querySelector('.brand').textContent = config.siteName;
      document.getElementById('title').textContent = config.siteName;
    }
    if (config.tagline) document.getElementById('tagline').textContent = config.tagline;
    // Placeholder note at the top and in the footer: only if a visible item is a placeholder.
    var visibleExample = items.some(function (i) { return i.example && !i.hidden; });
    document.getElementById('example-banner').hidden = !visibleExample;
    document.getElementById('example-footer').hidden = !visibleExample;

    // The "categories" list in config.json decides which sections show and in what order.
    // Items in any other category are hidden.
    var listed = Array.isArray(config.categories) && config.categories.length ? config.categories : CATEGORIES;

    var menu = document.getElementById('menu');
    var nav = document.getElementById('catnav');
    var hasGuns = false;
    listed.forEach(function (cat) {
      var list = items.filter(function (i) { return i.category === cat && !i.hidden; });
      var hasNote = config.categoryNotes && config.categoryNotes[cat];
      if (!list.length && !hasNote) return;
      if (cat === 'Guns' && list.length) hasGuns = true;
      list.forEach(function (i) { if (i.id) itemsById[i.id] = i; });
      var a = el('a', null, cat);
      a.href = '#' + slug(cat);
      nav.appendChild(a);
      menu.appendChild(renderCategory(cat, list));
    });

    // Hero line: location, and the guns rule when guns are listed.
    var meta = document.getElementById('hero-meta');
    meta.appendChild(el('span', 'hchip', LOCATION));
    if (hasGuns) meta.appendChild(el('span', 'hchip', 'Guns: cash only, in person'));

    // Footer: the how-to-buy basics again.
    if (hasGuns) document.getElementById('foot-howto').appendChild(howToBuy(true));

    routeHash(true);
  }).catch(function (err) {
    document.getElementById('menu').appendChild(el('p', 'meta', err.message));
  });
})();

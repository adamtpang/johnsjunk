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

  // Small line icons. Decorative only, the text next to them says the same thing.
  var ICONS = {
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    phone: '<path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
    share: '<path d="M12 15V3.5M8 7.5l4-4 4 4"/><path d="M6 11H5a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 5 21h14a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 19 11h-1"/>'
  };
  function icon(name) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'ico');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[name];
    return s;
  }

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

  // Shown names keep model codes like "TLR-8G" on one line (non-breaking hyphen).
  // Display only: search, alt text and the data still use the plain name.
  function displayName(s) { return String(s).replace(/-/g, String.fromCharCode(0x2011)); }

  // The item name as a heading. On purses the maker gets its own small line, so the bag's own name leads.
  var MAKERS = /^(Louis Vuitton) (.+)$/;
  function nameHeading(tag, cls, item) {
    var name = item.name || 'Untitled item';
    var made = !isGun(item) && MAKERS.exec(name);
    if (isGun(item)) return el(tag, cls, displayName(name));
    var h = el(tag, cls);
    if (made) h.appendChild(el('span', 'maker', made[1] + ' '));
    h.appendChild(el('span', 'name-text', displayName(made ? made[2] : name)));
    return h;
  }

  function isSold(item) { return item.status === 'sold'; }

  // Every photo of an item, in order: the `photos` list if it has one, otherwise
  // `photo` plus the optional `photoDetail`.
  function photosOf(item) {
    if (Array.isArray(item.photos) && item.photos.length) return item.photos.slice();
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

  // "210-487-0622" becomes "+12104870622", which also works for buyers calling from other area codes.
  function phoneDigits(value) {
    var d = String(value).replace(/[^0-9]/g, '');
    return '+' + (d.length === 10 ? '1' + d : d);
  }

  // The how-to-buy box: cash only, location, contact, Texas basics.
  function howToBuy(compact) {
    var box = el('div', 'howto' + (compact ? ' compact' : ''));
    var list = el('ul', 'howto-list');
    list.setAttribute('aria-label', 'How to buy');
    function line(ic, cls) {
      var li = el('li', cls || null);
      li.appendChild(icon(ic));
      list.appendChild(li);
      return li;
    }
    line('cash', 'lead').appendChild(document.createTextNode('Cash only, in person.'));
    line('pin').appendChild(document.createTextNode('In ' + LOCATION + '.'));
    box.appendChild(list);

    var contact = config.gunsContact && String(config.gunsContact).trim();
    var cp = line('phone', 'howto-contact');
    if (contact) {
      // One span, so the words keep their normal spaces inside the icon row.
      var how = el('span');
      var call = el('a', 'link', 'Call ' + contact);
      call.href = 'tel:' + phoneDigits(contact);
      var text = el('a', 'link', 'text');
      text.href = 'sms:' + phoneDigits(contact);
      how.appendChild(call);
      how.appendChild(document.createTextNode(' or '));
      how.appendChild(text);
      cp.appendChild(how);
    } else {
      cp.appendChild(document.createTextNode('Contact: coming soon'));
    }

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

  // Cards show a small copy of the display photo from photos/cards/ (made by
  // tools/make-card-photos.py), so a phone does not download a full-size photo per card.
  // If a photo has no small copy yet, the full-size one loads in its place.
  function cardPhotoImg(src, alt) {
    var m = /^photos\/([^\/]+\.jpe?g)$/i.exec(src);
    var img = photoImg(m ? 'photos/cards/' + m[1] : src, alt, false);
    if (m) {
      img.width = 640;
      img.height = 480;
      img.addEventListener('error', function onErr() {
        img.removeEventListener('error', onErr);
        img.src = src;
      });
    }
    return img;
  }

  // The photos on a card. One photo is a plain image. More than one is a strip that swipes
  // sideways, with a dot per photo. A tap still follows the card link to the detail view.
  function cardPhotos(photo, item) {
    var name = item.name || '';
    var photos = photosOf(item);
    if (photos.length < 2) {
      photo.appendChild(cardPhotoImg(photos[0], name));
      return;
    }
    var strip = el('div', 'strip');
    var dots = el('div', 'dots');
    dots.setAttribute('aria-hidden', 'true');
    photos.forEach(function (src, i) {
      strip.appendChild(cardPhotoImg(src, i === 0 ? name : name + ', photo ' + (i + 1)));
      dots.appendChild(el('span', i === 0 ? 'on' : null));
    });
    strip.addEventListener('scroll', function () {
      window.requestAnimationFrame(function () {
        var at = Math.round(strip.scrollLeft / (strip.clientWidth || 1));
        Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === at); });
      });
    }, { passive: true });
    photo.appendChild(strip);
    photo.appendChild(dots);
  }

  function renderItem(item) {
    var sold = isSold(item);
    var card = el('a', 'item' + (sold ? ' sold' : ''));
    card.href = '#' + item.id;
    card.dataset.id = item.id;

    var photo = el('div', 'photo');
    if (photosOf(item).length) cardPhotos(photo, item);
    else photo.innerHTML = PLACEHOLDER_ICON;
    if (sold) photo.appendChild(el('span', 'badge sold', 'SOLD'));
    else if (item.example) photo.appendChild(el('span', 'badge example', 'Placeholder'));
    card.appendChild(photo);

    var body = el('div', 'body');
    body.appendChild(nameHeading('h3', 'name', item));
    var t = tags(item);
    if (t) body.appendChild(t);
    var cond = realCondition(item);
    if (cond) body.appendChild(el('p', 'meta', 'Condition: ' + cond));
    if (!isGun(item) && item.notes) body.appendChild(el('p', 'notes', item.notes));

    var row = el('div', 'row');
    var p = money(item.price);
    row.appendChild(el('span', 'price' + (p ? '' : ' tbd'), priceText(item)));
    // A sold card already has the SOLD badge on its photo, so the row keeps just the price.
    if (!sold && isGun(item)) row.appendChild(el('span', 'pill', 'Cash only'));
    else if (!sold) row.appendChild(el('span', 'pill', 'Details'));
    body.appendChild(row);
    card.appendChild(body);
    return card;
  }

  // Filter bar for the guns: type, brand, caliber, sort, text search, count, clear.
  // The bar is one row: search, then the pickers. The live count and Clear sit in the
  // line under the Guns heading (summary), so the sticky bar stays short on phones.
  function buildGunFilters(guns, grid, section, summary) {
    var bar = el('div', 'filters');
    bar.setAttribute('role', 'search');
    bar.setAttribute('aria-label', 'Filter guns');
    var row1 = bar;
    var row2 = el('div', 'chips');

    // The distinct values of one field, optionally only among guns of one type.
    function uniq(key, type) {
      var seen = {};
      guns.forEach(function (g) {
        if (type && String(g.type || '').trim() !== type) return; var v = g[key] && String(g[key]).trim(); if (v) seen[v] = true; });
      return Object.keys(seen).sort(function (a, b) { return a.localeCompare(b); });
    }

    // A pill-shaped select. The real <select> sits on top of the pill, so it keeps the
    // native picker on phones, and the pill shows the label or the chosen value. An option can
    // carry a third, shorter text for the pill, so a long choice does not crowd a phone.
    function select(labelText, options, defaultValue) {
      var wrap = el('label', 'chip');
      wrap.dataset.pick = labelText.toLowerCase();
      var lab = el('span', 'sr-only', labelText);
      var shown = el('span', 'chip-text');
      var sel = document.createElement('select');
      options.forEach(function (o) {
        var op = document.createElement('option');
        op.value = o[0];
        op.textContent = o[1];
        if (o[2]) op.dataset.short = o[2];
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
        shown.textContent = active || labelText === 'Sort' ? opt.dataset.short || opt.textContent : labelText;
        wrap.classList.toggle('on', active);
      };
      sel._sync();
      sel._default = defaultValue;
      sel._setOptions = function (list) {
        var keep = sel.value;
        while (sel.firstChild) sel.removeChild(sel.firstChild);
        list.forEach(function (o) {
          var op = document.createElement('option');
          op.value = o[0];
          op.textContent = o[1];
          sel.appendChild(op);
        });
        sel.value = list.some(function (o) { return o[0] === keep; }) ? keep : defaultValue;
      };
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
    row1.appendChild(row2);

    // On phones the search box is a round button until it is used; while it has focus it
    // takes the whole row. With text in it and focus elsewhere it stays dark to show it is on.
    search.addEventListener('focus', function () { bar.classList.add('searching'); });
    search.addEventListener('blur', function () { bar.classList.remove('searching'); });

    var count = el('span', 'filter-count');
    count.setAttribute('aria-live', 'polite');
    var range = summary.querySelector('.range');
    summary.insertBefore(count, summary.firstChild);

    // Type is the broadest cut, so it comes first. It reads the optional `type` field on each
    // gun (Handgun, Rifle, Shotgun) and only shows when the list has more than one type.
    var TYPE_ORDER = ['Handgun', 'Rifle', 'Shotgun'];
    var TYPE_PLURAL = { Handgun: 'Handguns', Rifle: 'Rifles', Shotgun: 'Shotguns' };
    var types = uniq('type').sort(function (x, y) {
      var ix = TYPE_ORDER.indexOf(x), iy = TYPE_ORDER.indexOf(y);
      return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy) || x.localeCompare(y);
    });
    var typeSel = types.length > 1
      ? select('Type', [['', 'All']].concat(types.map(function (t) { return [t, TYPE_PLURAL[t] || t]; })), '')
      : null;
    if (typeSel) bar.classList.add('has-type');
    var brandSel = select('Brand', [['', 'All']].concat(uniq('brand').map(function (b) { return [b, b]; })), '');
    var calSel = select('Caliber', [['', 'All']].concat(uniq('caliber').map(function (c) { return [c, c]; })), '');
    // The default order puts handguns first, then rifles, then shotguns, newest first within each.
    var sortSel = select('Sort', [['type', 'Handguns first', 'Sort'], ['newest', 'Newest'], ['low', 'Price low to high', 'Price low'], ['high', 'Price high to low', 'Price high']], 'type');

    var pickers = [typeSel, brandSel, calSel, sortSel].filter(Boolean);

    var clear = el('button', 'clear', 'Clear');
    clear.type = 'button';
    clear.hidden = true;
    clear.setAttribute('aria-label', 'Clear filters');
    summary.appendChild(clear);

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

    // With a type chosen, Brand and Caliber only offer what that type has, so a buyer cannot
    // pick their way to an empty list. A choice the new type does not have goes back to All.
    function narrowToType() {
      var t = typeSel ? typeSel.value : '';
      brandSel._setOptions([['', 'All']].concat(uniq('brand', t).map(function (b) { return [b, b]; })));
      calSel._setOptions([['', 'All']].concat(uniq('caliber', t).map(function (c) { return [c, c]; })));
    }

    function apply(fromUser) {
      var t = typeSel ? typeSel.value : '';
      var b = brandSel.value, c = calSel.value, q = search.value.trim().toLowerCase(), srt = sortSel.value;
      var idx = guns.map(function (g, i) { return i; }).filter(function (i) {
        var g = guns[i];
        if (t && String(g.type || '').trim() !== t) return false;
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
      } else if (srt === 'newest') {
        idx.sort(function (a, z) { return z - a; }); // newest first: latest added is last in items.json
      } else {
        // Handguns, then rifles, then shotguns; a gun with no known type goes last.
        var rank = function (i) {
          var r = TYPE_ORDER.indexOf(String(guns[i].type || '').trim());
          return r === -1 ? TYPE_ORDER.length : r;
        };
        idx.sort(function (a, z) { return rank(a) - rank(z) || z - a; });
      }
      // Whatever the sort, sold guns come after the ones a buyer can still get.
      var available = idx.filter(function (i) { return !isSold(guns[i]); });
      var soldShown = idx.length - available.length;
      idx = available.concat(idx.filter(function (i) { return isSold(guns[i]); }));
      cards.forEach(function (card) { card.hidden = true; });
      idx.forEach(function (i) {
        cards[i].hidden = false;
        grid.insertBefore(cards[i], empty);
      });
      // The count is only guns still for sale. If just sold ones match, say so.
      count.textContent = !available.length && soldShown ? '0 available, ' + soldShown + ' sold'
        : available.length + (available.length === 1 ? ' gun' : ' guns');
      empty.hidden = idx.length > 0;
      pickers.forEach(function (s) { s._sync(); });
      clear.hidden = !(t || b || c || q || srt !== sortSel._default);
      // The overall price range only describes the full list.
      if (range) range.hidden = idx.length !== guns.length;
      sw.classList.toggle('on', !!q);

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
      if (typeSel) typeSel.value = '';
      narrowToType();
      brandSel.value = '';
      calSel.value = '';
      sortSel.value = sortSel._default;
      search.value = '';
      apply(true);
    }

    if (typeSel) typeSel.addEventListener('change', narrowToType);
    pickers.forEach(function (x) { x.addEventListener('change', function () { apply(true); }); });
    search.addEventListener('input', function () { apply(true); });
    clear.addEventListener('click', function () { reset(); search.focus(); });
    emptyBtn.addEventListener('click', function () { reset(); search.focus(); });
    apply(false);

    // Hairline under the bar only while it is stuck to the top.
    function syncStuck() {
      bar.classList.toggle('stuck', bar.getBoundingClientRect().top <= parseFloat(getComputedStyle(bar).top) + 0.5);
    }
    window.addEventListener('scroll', function () { window.requestAnimationFrame(syncStuck); }, { passive: true });

    // The cards on the first screen, in display order (newest first), load right away; the rest
    // are lazy. That is two rows of the grid: 4 cards at two columns, 6 at three, 8 at four.
    var firstScreen = window.matchMedia('(min-width: 1200px)').matches ? 8 : window.matchMedia('(min-width: 960px)').matches ? 6 : 4;
    Array.prototype.slice.call(grid.querySelectorAll('.item:not([hidden])'), 0, firstScreen).forEach(function (c, i) {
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
    var head = el('div', 'cat-head');
    var h = el('h1', 'shop-title', name);
    h.id = id + '-h';
    head.appendChild(h);
    // Summary line from the guns still for sale, for example "16 guns, $100 to $850". The filter bar puts
    // the live count and the Clear button in it.
    var summary = null;
    if (name === 'Guns' && items.length) {
      var prices = items.filter(function (i) { return !isSold(i); }).map(function (i) { return Number(i.price); }).filter(function (n) { return isFinite(n) && n > 0; });
      summary = el('p', 'cat-sub');
      if (prices.length > 1) summary.appendChild(el('span', 'range', ', ' + money(Math.min.apply(null, prices)) + ' to ' + money(Math.max.apply(null, prices))));
      head.appendChild(summary);
    }
    // Purses: the same kind of summary, for example "11 pieces, pre-owned, $75 to $750".
    if (name === 'Purses' && items.length) {
      var open = items.filter(function (i) { return !isSold(i); });
      var asks = open.map(function (i) { return Number(i.price); }).filter(function (n) { return isFinite(n) && n > 0; });
      var line = open.length + (open.length === 1 ? ' piece' : ' pieces') + ', pre-owned';
      if (asks.length > 1) line += ', ' + money(Math.min.apply(null, asks)) + ' to ' + money(Math.max.apply(null, asks));
      head.appendChild(el('p', 'cat-sub', line));
      if (config.pursesPickup) head.appendChild(el('p', 'pickup', config.pursesPickup));
    }
    sec.appendChild(head);

    if (name === 'Guns') sec.appendChild(howToBuy(true));

    // With no items to show, the "coming soon" note and PayPal line sit in one calm panel.
    var holder = items.length ? sec : el('div', 'cat-panel');
    var noteText = config.categoryNotes && config.categoryNotes[name];
    if (noteText && !items.length) holder.appendChild(el('p', 'coming-soon', noteText));

    // Purses: show the PayPal address (one config value). Never shown for guns.
    // With no purse listed there is nothing to pay for, so the pay button waits for the first one.
    if (name === 'Purses' && !items.length && config.paypal && config.paypal.value) {
      holder.appendChild(el('p', 'pay-later', 'Purses will be paid by PayPal.'));
    } else if (name === 'Purses' && config.paypal && config.paypal.value && config.paypal.type === 'email') {
      // A button in the title row, with the PayPal address in small text underneath so buyers can check it.
      var ppEmail = String(config.paypal.value).trim();
      var pp = el('div', 'purse-paypal');
      var pa = el('a', 'btn pay', 'Pay with PayPal');
      pa.href = 'https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=' + encodeURIComponent(ppEmail) + '&currency_code=USD&no_shipping=1';
      pa.target = '_blank';
      pa.rel = 'noopener';
      pp.appendChild(pa);
      pp.appendChild(el('p', 'pay-to', 'PayPal: ' + ppEmail));
      head.appendChild(pp);
    }
    if (holder !== sec && holder.children.length) sec.appendChild(holder);

    if (items.length) {
      var grid = el('div', 'grid');
      items.forEach(function (it) { grid.appendChild(renderItem(it)); });
      // One purse leads, shown large and first. If it is sold, the first one still for sale leads.
      if (name === 'Purses') {
        var leadItem = items.filter(function (i) { return i.id === config.leadPurse && !isSold(i); })[0] ||
          items.filter(function (i) { return !isSold(i); })[0];
        if (leadItem) {
          var lead = grid.children[items.indexOf(leadItem)];
          lead.classList.add('lead');
          // It is shown large, so it uses the full-size photo instead of the small card copy.
          var leadImg = lead.querySelector('img');
          if (leadImg) leadImg.src = photosOf(leadItem)[0];
          grid.insertBefore(lead, grid.firstChild);
        }
      }
      if (name === 'Guns') {
        sec.appendChild(buildGunFilters(items, grid, sec, summary));
      } else {
        // The first six photos cover the first screen, so they load right away.
        Array.prototype.slice.call(grid.querySelectorAll('img'), 0, 6).forEach(function (img) { img.loading = 'eager'; });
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
      slide.appendChild(photoImg(src, i === 0 ? name : name + ', photo ' + (i + 1), true));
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
    if (isSold(item)) gallery.appendChild(el('span', 'badge sold', 'SOLD'));

    info.innerHTML = '';
    if (item.example) info.appendChild(el('span', 'badge example inline', 'Placeholder'));
    var h = nameHeading('h2', 'dname', item);
    h.id = 'detail-name';
    info.appendChild(h);
    var t = tags(item);
    if (t) info.appendChild(t);
    var p = money(item.price);
    info.appendChild(el('p', 'dprice' + (p ? '' : ' tbd'), priceText(item)));
    var cond = realCondition(item);
    if (cond) info.appendChild(el('p', 'meta', 'Condition: ' + cond));
    if (item.notes) info.appendChild(el('p', 'dnotes', item.notes));

    // Share this one item: the phone share sheet when there is one, otherwise copy the link.
    var shareRow = el('div', 'share-row');
    var shareBtn = el('button', 'btn ghost');
    shareBtn.type = 'button';
    shareBtn.appendChild(icon('share'));
    shareBtn.appendChild(document.createTextNode('Share'));
    var shareDone = el('span', 'share-done');
    shareDone.setAttribute('aria-live', 'polite');
    shareBtn.addEventListener('click', function () {
      var url = location.origin + '/' + slug(item.category) + '#' + encodeURIComponent(item.id);
      if (navigator.share) {
        navigator.share({ title: name, url: url }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () { shareDone.textContent = 'Link copied'; }, function () {});
      }
    });
    shareRow.appendChild(shareBtn);
    shareRow.appendChild(shareDone);
    info.appendChild(shareRow);

    // A gun still for sale: text or call about it. The text starts with the gun's name.
    var gunPhone = config.gunsContact && String(config.gunsContact).trim();
    if (gunPhone && isGun(item) && !isSold(item)) {
      var ask = el('a', 'btn', 'Text');
      ask.setAttribute('aria-label', 'Text about this gun');
      ask.href = 'sms:' + phoneDigits(gunPhone) + '?&body=' + encodeURIComponent('Hi, is the ' + name + ' still available?');
      var ring = el('a', 'btn ghost', 'Call');
      ring.href = 'tel:' + phoneDigits(gunPhone);
      shareRow.insertBefore(ring, shareBtn);
      shareRow.insertBefore(ask, ring);
    }

    if (isSold(item)) {
      info.appendChild(el('p', 'pill muted big', 'Sold'));
    } else if (isGun(item)) {
      info.appendChild(howToBuy(false));
    } else {
      var link = paypalLink(config.paypal, item);
      if (link) {
        var a = el('a', 'btn buy', 'Buy with PayPal');
        a.href = link;
        a.target = '_blank';
        a.rel = 'noopener';
        info.insertBefore(a, shareRow);
      }
      if (config.pursesPickup) info.appendChild(el('p', 'pickup', config.pursesPickup));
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
      history.back(); // the route handler closes the view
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

  /* ---------- Shops: Guns and Purses are two pages with their own look ---------- */

  var shops = [];      // slugs in config order, for example ['guns', 'purses']
  var currentShop = null;
  var THEME_COLOR = { guns: '#09090b', purses: '#e9eaeb' };

  function setShop(name, scroll) {
    if (shops.indexOf(name) === -1) name = shops[0];
    if (!name) return;
    var changed = name !== currentShop;
    currentShop = name;
    // Switch colors at once: no transition while the theme changes.
    var root = document.documentElement;
    root.classList.add('theme-swap');
    document.body.dataset.shop = name;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { root.classList.remove('theme-swap'); });
    });
    shops.forEach(function (s) {
      var sec = document.getElementById(s);
      if (sec) sec.hidden = s !== name;
    });
    Array.prototype.forEach.call(document.querySelectorAll('#catnav a'), function (a) {
      if (a.dataset.shop === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', THEME_COLOR[name] || '#ffffff');
    var label = document.querySelector('#catnav a[data-shop="' + name + '"]');
    document.title = (label ? label.textContent + ' | ' : '') + (config.siteName || "John's Junk");
    if (changed && scroll) window.scrollTo(0, 0);
  }

  // Each shop has its own address: /guns and /purses (guns.html and purses.html, made by tools/make-pages.py).
  // An open item adds its id, for example /guns#gun-kel-tec-ksg. The plain address shows the first shop.
  function shopInPath() {
    var s = location.pathname.replace(/^\/+|\/+$/g, '');
    return shops.indexOf(s) !== -1 ? s : null;
  }

  function route(initial) {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id && itemsById[id]) {
      var shop = slug(itemsById[id].category);
      // Older links look like /#gun-kel-tec-ksg. They still open, and the address is tidied.
      if (shopInPath() !== shop) history.replaceState(null, '', '/' + shop + '#' + id);
      setShop(shop, false);
      if (!dlg.open) openedInPage = !initial;
      showDetail(id);
      return;
    }
    if (shops.indexOf(id) !== -1 || !id) {
      if (dlg.open) {
        openedInPage = false;
        hideDetail();
      }
      // Older links look like /#purses. They still open, and the address is tidied.
      if (id) history.replaceState(null, '', '/' + id);
      setShop(shopInPath() || shops[0], !initial);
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
  window.addEventListener('hashchange', function () { route(false); });
  window.addEventListener('popstate', function () { route(false); });

  // The shop tabs and the logo switch shops without reloading the page.
  document.querySelector('.top').addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!shops.length) return; // not loaded yet: follow the link normally
    e.preventDefault();
    var path = a.getAttribute('href');
    if (location.pathname !== path || location.hash) history.pushState(null, '', path);
    route(false);
    window.scrollTo(0, 0);
  });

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
      document.querySelector('.brand-name').textContent = config.siteName;
    }
    // Placeholder note at the top and in the footer: only if a visible item is a placeholder.
    var visibleExample = items.some(function (i) { return i.example && !i.hidden; });
    document.getElementById('example-banner').hidden = !visibleExample;
    document.getElementById('example-footer').hidden = !visibleExample;

    // The "categories" list in config.json decides which sections show and in what order.
    // Items in any other category are hidden.
    var listed = Array.isArray(config.categories) && config.categories.length ? config.categories : CATEGORIES;

    var menu = document.getElementById('menu');
    var nav = document.getElementById('catnav');
    listed.forEach(function (cat) {
      var list = items.filter(function (i) { return i.category === cat && !i.hidden; });
      var hasNote = config.categoryNotes && config.categoryNotes[cat];
      if (!list.length && !hasNote) return;
      list.forEach(function (i) { if (i.id) itemsById[i.id] = i; });
      var a = el('a', null, cat);
      a.href = '/' + slug(cat);
      a.dataset.shop = slug(cat);
      nav.appendChild(a);
      shops.push(slug(cat));
      menu.appendChild(renderCategory(cat, list));
    });

    route(true);
    if (!currentShop) setShop(shopInPath() || shops[0], false);
  }).catch(function (err) {
    document.getElementById('menu').appendChild(el('p', 'meta', err.message));
  });
})();

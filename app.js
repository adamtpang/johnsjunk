// John's Junk menu. Reads config.json (PayPal handle, guns contact) and items.json (the item list).
(function () {
  // Fallback category order if config.json has no "categories" list.
  // To add a category back (for example Electronics or Comic Books), add its name to
  // "categories" in config.json in the order you want, and add its items to items.json.
  var CATEGORIES = ['Guns', 'Purses'];
  var GUNS_HEADLINE = 'Cash only, in person';
  var GUNS_LEGAL = 'Local, in person only. Contact to arrange. Buyer must be legally allowed to buy and the sale has to follow local law.';

  var PLACEHOLDER_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
    '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-5 3.5 3.5L15 13l5 5"/></svg>';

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

  // Builds a PayPal link from ONE config value. Never used for guns.
  function paypalLink(paypal, item) {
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

  function renderItem(item, config) {
    var sold = item.status === 'sold';
    var isGun = item.category === 'Guns';
    var card = el('article', 'item' + (sold ? ' sold' : ''));

    var photo = el('div', 'photo');
    if (item.photo) {
      var img = document.createElement('img');
      img.src = item.photo;
      img.alt = item.name || '';
      img.loading = 'lazy';
      photo.appendChild(img);
    } else {
      photo.innerHTML = PLACEHOLDER_ICON;
    }
    if (sold) photo.appendChild(el('span', 'badge sold', 'Sold'));
    else if (item.example) photo.appendChild(el('span', 'badge example', 'Placeholder'));
    card.appendChild(photo);

    // Optional second photo (for example a close-up of the model markings).
    // Small thumbnails under the main photo; click one to show it.
    if (item.photo && item.photoDetail) {
      var thumbs = el('div', 'thumbs');
      var main = photo.querySelector('img');
      [[item.photo, 'Main photo'], [item.photoDetail, 'Detail photo']].forEach(function (pair, idx) {
        var b = el('button', 'thumb' + (idx === 0 ? ' active' : ''));
        b.type = 'button';
        b.setAttribute('aria-label', pair[1] + ' of ' + (item.name || 'item'));
        var ti = document.createElement('img');
        ti.src = pair[0];
        ti.alt = '';
        ti.loading = 'lazy';
        b.appendChild(ti);
        b.addEventListener('click', function () {
          main.src = pair[0];
          main.alt = (item.name || '') + (idx === 1 ? ', detail' : '');
          Array.prototype.forEach.call(thumbs.children, function (c) { c.classList.remove('active'); });
          b.classList.add('active');
        });
        thumbs.appendChild(b);
      });
      card.appendChild(thumbs);
    }

    var body = el('div', 'body');
    body.appendChild(el('h3', 'name', item.name || 'Untitled item'));
    if (item.condition) body.appendChild(el('p', 'meta', 'Condition: ' + item.condition));
    if (item.notes) body.appendChild(el('p', 'notes', item.notes));

    var row = el('div', 'row');
    var p = money(item.price);
    var priceWrap = el('span', 'pricewrap');
    if (!p && item.priceText) {
      priceWrap.appendChild(el('span', 'price tbd', item.priceText));
    } else {
      priceWrap.appendChild(el('span', 'price' + (p ? '' : ' tbd'), p || 'Price on request'));
    }
    if (item.example && p) priceWrap.appendChild(el('span', 'ptag', 'Placeholder'));
    row.appendChild(priceWrap);

    if (sold) {
      row.appendChild(el('span', 'btn disabled', 'Sold'));
    } else if (isGun) {
      row.appendChild(el('span', 'cash', 'Cash only'));
    } else {
      var link = paypalLink(config.paypal, item);
      if (link) {
        var a = el('a', 'btn', 'Buy with PayPal');
        a.href = link;
        a.target = '_blank';
        a.rel = 'noopener';
        row.appendChild(a);
      } else {
        row.appendChild(el('span', 'btn disabled', 'PayPal soon'));
      }
    }
    body.appendChild(row);
    card.appendChild(body);
    return card;
  }


  // Simple client-side filter bar for the guns: brand, caliber, sort, text search, count.
  function buildGunFilters(guns, grid) {
    var bar = el('div', 'filters');
    bar.setAttribute('role', 'search');

    function uniq(key) {
      var seen = {};
      guns.forEach(function (g) { var v = g[key] && String(g[key]).trim(); if (v) seen[v] = true; });
      return Object.keys(seen).sort(function (a, b) { return a.localeCompare(b); });
    }

    function select(labelText, options) {
      var wrap = el('label', 'filter');
      wrap.appendChild(el('span', 'filter-label', labelText));
      var sel = document.createElement('select');
      options.forEach(function (o) {
        var op = document.createElement('option');
        op.value = o[0];
        op.textContent = o[1];
        sel.appendChild(op);
      });
      wrap.appendChild(sel);
      bar.appendChild(wrap);
      return sel;
    }

    var brandSel = select('Brand', [['', 'All']].concat(uniq('brand').map(function (b) { return [b, b]; })));
    var calSel = select('Caliber', [['', 'All']].concat(uniq('caliber').map(function (c) { return [c, c]; })));
    var sortSel = select('Sort', [['newest', 'Newest'], ['low', 'Price low to high'], ['high', 'Price high to low']]);

    var sw = el('label', 'filter search');
    sw.appendChild(el('span', 'filter-label', 'Search'));
    var search = document.createElement('input');
    search.type = 'search';
    search.placeholder = 'Model name';
    search.setAttribute('aria-label', 'Search guns by model name');
    sw.appendChild(search);
    bar.appendChild(sw);

    var count = el('p', 'filter-count');
    count.setAttribute('aria-live', 'polite');
    bar.appendChild(count);

    var cards = Array.prototype.slice.call(grid.children);
    var order = {};
    guns.forEach(function (g, i) { order[i] = i; });

    function priceOf(g) {
      var n = Number(g.price);
      return g.price == null || g.price === '' || !isFinite(n) ? null : n;
    }

    function apply() {
      var b = brandSel.value, c = calSel.value, q = search.value.trim().toLowerCase(), srt = sortSel.value;
      var idx = guns.map(function (g, i) { return i; });
      idx = idx.filter(function (i) {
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
          if (pa == null) return 1; // "Price: ask" goes last
          if (pz == null) return -1;
          return srt === 'low' ? pa - pz || a - z : pz - pa || a - z;
        });
      } else {
        idx.sort(function (a, z) { return z - a; }); // newest first: latest added is last in items.json
      }
      cards.forEach(function (card) { card.hidden = true; });
      idx.forEach(function (i) {
        cards[i].hidden = false;
        grid.appendChild(cards[i]);
      });
      count.textContent = idx.length + (idx.length === 1 ? ' gun' : ' guns');
      if (!idx.length) {
        if (!grid.querySelector('.no-results')) grid.appendChild(el('p', 'no-results', 'No guns match. Try clearing a filter.'));
      } else {
        var nr = grid.querySelector('.no-results');
        if (nr) nr.remove();
      }
    }

    [brandSel, calSel, sortSel].forEach(function (x) { x.addEventListener('change', apply); });
    search.addEventListener('input', apply);
    apply();
    return bar;
  }

  function renderCategory(name, items, config) {
    var id = slug(name);
    var sec = el('section', 'cat');
    sec.id = id;
    sec.appendChild(el('h2', null, name));

    if (name === 'Guns') {
      var note = el('div', 'cat-note');
      note.appendChild(el('strong', null, GUNS_HEADLINE));
      note.appendChild(el('p', null, GUNS_LEGAL));
      var c = config.gunsContact && String(config.gunsContact).trim();
      note.appendChild(el('p', null, 'Contact: ' + (c || 'coming soon')));
      sec.appendChild(note);
    }

    var noteText = config.categoryNotes && config.categoryNotes[name];
    if (noteText) sec.appendChild(el('p', 'coming-soon', noteText));

    // Purses: show the PayPal address (one config value). Never shown for guns.
    if (name === 'Purses' && config.paypal && config.paypal.value && config.paypal.type === 'email') {
      var pp = el('p', 'purse-paypal');
      pp.appendChild(document.createTextNode('Pay with PayPal: '));
      var pa = el('a', null, String(config.paypal.value).trim());
      pa.href = 'https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=' + encodeURIComponent(String(config.paypal.value).trim()) + '&currency_code=USD&no_shipping=1';
      pa.target = '_blank';
      pa.rel = 'noopener';
      pp.appendChild(pa);
      sec.appendChild(pp);
    }

    if (items.length) {
      var grid = el('div', 'grid');
      items.forEach(function (it) { grid.appendChild(renderItem(it, config)); });
      if (name === 'Guns') sec.appendChild(buildGunFilters(items, grid));
      sec.appendChild(grid);
    }
    return sec;
  }

  function loadJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('Could not load ' + url);
      return r.json();
    });
  }

  Promise.all([loadJSON('config.json'), loadJSON('items.json')]).then(function (res) {
    var config = res[0] || {};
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
    var cats = listed.slice();

    var menu = document.getElementById('menu');
    var nav = document.getElementById('catnav');
    cats.forEach(function (cat) {
      var list = items.filter(function (i) { return i.category === cat && !i.hidden; });
      var hasNote = config.categoryNotes && config.categoryNotes[cat];
      if (!list.length && !hasNote) return;
      var a = el('a', null, cat);
      a.href = '#' + slug(cat);
      nav.appendChild(a);
      menu.appendChild(renderCategory(cat, list, config));
    });

    // Jump to a category if the URL has #category (sections exist only after render).
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }).catch(function (err) {
    document.getElementById('menu').appendChild(el('p', 'meta', err.message));
  });
})();

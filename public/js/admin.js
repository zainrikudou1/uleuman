(function (global) {
  'use strict';

  var cfg = JSON.parse(JSON.stringify(global.OFFICIAL_INVITATION_DATA || {}));
  function $(id) { return document.getElementById(id); }

  var BUILTIN_PAGE_LABELS = [
    { num: 2, label: 'Halaman 2 — Pembukaan' },
    { num: 3, label: 'Halaman 3 — Kalam Hikmah Pernikahan' },
    { num: 4, label: 'Halaman 4 — Mempelai Pria' },
    { num: 5, label: 'Halaman 5 — Mempelai Wanita' },
    { num: 6, label: 'Halaman 6 — Resepsi Pernikahan' },
    { num: 7, label: 'Halaman 7 — Tablig Akbar Mujarab' },
    { num: 'dresscode', label: 'Halaman Dress Code — Busana Tamu' },
    { num: 8, label: 'Halaman 8 — Galeri Foto' },
    { num: 9, label: 'Halaman 9 — Lokasi & Tanda Kasih' },
    { num: 10, label: 'Halaman 10 — RSVP & Penutup' }
  ];

  function showStatus(id, msg) {
    var el = $(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function getOrderedPageItems() {
    var baseMap = {};
    BUILTIN_PAGE_LABELS.forEach(function (b) {
      baseMap[String(b.num)] = { key: String(b.num), label: b.label, isCustom: false };
    });
    var custom = Array.isArray(cfg.customPages) ? cfg.customPages : [];
    custom.forEach(function (cp, idx) {
      var k = cp.id || ('cp_' + idx);
      cp.id = k;
      baseMap[k] = { key: k, label: 'Kustom: ' + (cp.title || 'Halaman Tambahan'), isCustom: true, customIdx: idx };
    });

    var order = Array.isArray(cfg.pageOrder) && cfg.pageOrder.length
      ? cfg.pageOrder.slice()
      : ['2', '3', '4', '5', '6', '7', 'dresscode', '8', '9', '10'];

    Object.keys(baseMap).forEach(function (k) {
      if (order.indexOf(k) === -1) order.push(k);
    });

    cfg.pageOrder = order.filter(function (k) { return Boolean(baseMap[k]); });
    return cfg.pageOrder.map(function (k) { return baseMap[k]; });
  }


  var PAGE_ELEMENTS_META = {
    '1': [
      { id: 'cover-badge', label: 'Label Atas (The Wedding Invitation)' },
      { id: 'cover-arch', label: 'Kaligrafi & Kubah Emas' },
      { id: 'cover-names', label: 'Nama Mempelai (Cover)' },
      { id: 'cover-divider', label: 'Garis Pemisah Emas' },
      { id: 'cover-date', label: 'Tanggal Acara (Cover)', path: 'dateLabel' },
      { id: 'cover-countdown', label: 'Hitung Mundur (Countdown)' },
      { id: 'cover-guest', label: 'Kotak Nama Tamu' },
      { id: 'cover-cta', label: 'Tombol Buka Undangan' }
    ],
    '2': [
      { id: 'opening-eyebrow', label: 'Label Mukadimah' },
      { id: 'opening-bismillah', label: 'Kaligrafi Bismillah' },
      { id: 'opening-divider', label: 'Garis Pemisah' },
      { id: 'opening-salam', label: 'Salam Pembuka', path: 'opening.salam' },
      { id: 'opening-p1', label: 'Paragraf 1 Pembukaan', path: 'opening.paragraph1' },
      { id: 'opening-p2', label: 'Paragraf 2 Pembukaan', path: 'opening.paragraph2' }
    ],
    '3': [
      { id: 'hikmah-eyebrow', label: 'Label Catatan Hikmah' },
      { id: 'hikmah-title', label: 'Judul Kalam Hikmah' },
      { id: 'hikmah-body', label: 'Isi Kalam Hikmah' }
    ],
    '4': [
      { id: 'groom-eyebrow', label: 'Label Mempelai Pria' },
      { id: 'groom-portrait', label: 'Foto / Kartun Mempelai Pria' },
      { id: 'groom-names', label: 'Nama & Arab Mempelai Pria', path: 'groom.fullName' },
      { id: 'groom-divider', label: 'Garis Pemisah' },
      { id: 'groom-parents', label: 'Nama Orang Tua Pria', path: 'groom.parents' }
    ],
    '5': [
      { id: 'bride-eyebrow', label: 'Label Mempelai Wanita' },
      { id: 'bride-portrait', label: 'Foto / Kartun Mempelai Wanita' },
      { id: 'bride-names', label: 'Nama & Arab Mempelai Wanita', path: 'bride.fullName' },
      { id: 'bride-divider', label: 'Garis Pemisah' },
      { id: 'bride-parents', label: 'Nama Orang Tua Wanita', path: 'bride.parents' }
    ],
    '6': [
      { id: 'resepsi-eyebrow', label: 'Label Acara Pertama' },
      { id: 'resepsi-title', label: 'Judul Resepsi' },
      { id: 'resepsi-card', label: 'Kartu Jadwal Resepsi' },
      { id: 'resepsi-countdown', label: 'Hitung Mundur Resepsi' }
    ],
    '7': [
      { id: 'tablig-card', label: 'Kartu Tablig Akbar Mujarab' }
    ],
    'dresscode': [
      { id: 'dc-eyebrow', label: 'Label Busana Tamu', path: 'dressCode.eyebrow' },
      { id: 'dc-title', label: 'Judul Dress Code', path: 'dressCode.title' },
      { id: 'dc-divider', label: 'Garis Pemisah' },
      { id: 'dc-intro', label: 'Kata Pengantar Dress Code', path: 'dressCode.intro' },
      { id: 'dc-card', label: 'Kartu Warna Champagne' },
      { id: 'dc-note', label: 'Catatan Dress Code', path: 'dressCode.note' }
    ],
    '8': [
      { id: 'gallery-eyebrow', label: 'Label Scrapbook' },
      { id: 'gallery-title', label: 'Judul Galeri Foto' },
      { id: 'gallery-grid', label: 'Grid Foto Polaroid' }
    ],
    '9': [
      { id: 'loc-card', label: 'Kartu Lokasi & QR Maps' },
      { id: 'gift-card', label: 'Kartu Tanda Kasih & Rekening' }
    ],
    '10': [
      { id: 'rsvp-eyebrow', label: 'Label Konfirmasi' },
      { id: 'rsvp-title', label: 'Judul RSVP & Penutup' },
      { id: 'rsvp-form', label: 'Formulir RSVP & Ucapan' },
      { id: 'rsvp-closing', label: 'Teks Penutup & Salam', path: 'closing.salam' }
    ]
  };

  var activeLayoutPage = '1';
  var activeLayoutElId = 'cover-arch';

  function getByPath(obj, pathStr) {
    if (!pathStr) return '';
    return pathStr.split('.').reduce(function (acc, k) {
      return acc && acc[k] !== undefined ? acc[k] : '';
    }, obj);
  }

  function setByPath(obj, pathStr, val) {
    if (!pathStr) return;
    var parts = pathStr.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = val;
  }

  function ensurePageLayout(pageKey) {
    cfg.layout = cfg.layout || {};
    cfg.layout.pages = cfg.layout.pages || {};
    if (!cfg.layout.pages[pageKey]) {
      cfg.layout.pages[pageKey] = { justify: pageKey === '8' || pageKey === '9' || pageKey === '10' ? 'flex-start' : 'center', items: {} };
    }
    var pCfg = cfg.layout.pages[pageKey];
    pCfg.items = pCfg.items || {};
    var meta = PAGE_ELEMENTS_META[pageKey] || [];
    meta.forEach(function (m, idx) {
      if (!pCfg.items[m.id]) {
        pCfg.items[m.id] = { order: idx + 1, x: 0, y: 0, scale: 100, align: '', visible: true };
      } else if (typeof pCfg.items[m.id].order !== 'number') {
        pCfg.items[m.id].order = idx + 1;
      }
    });
    return pCfg;
  }

  function syncPreviewFrame() {
    var frame = $('layout-preview-frame');
    if (!frame || !frame.contentWindow) return;
    frame.contentWindow.postMessage({
      type: 'ADMIN_PREVIEW_SYNC',
      config: cfg,
      focusPage: activeLayoutPage,
      selectedElementId: activeLayoutElId
    }, '*');
  }

  function renderLayoutEditor() {
    var pageKey = activeLayoutPage;
    var pCfg = ensurePageLayout(pageKey);
    var meta = PAGE_ELEMENTS_META[pageKey] || [];
    if (meta.length && !meta.some(function (m) { return m.id === activeLayoutElId; })) {
      activeLayoutElId = meta[0].id;
    }

    if ($('layout-page-justify')) {
      $('layout-page-justify').value = pCfg.justify || 'center';
    }

    var ordered = meta.slice().sort(function (a, b) {
      return (pCfg.items[a.id].order || 0) - (pCfg.items[b.id].order || 0);
    });
    ordered.forEach(function (m, idx) {
      pCfg.items[m.id].order = idx + 1;
    });

    var listBox = $('layout-elements-list');
    if (listBox) {
      listBox.innerHTML = '';
      ordered.forEach(function (m, pos) {
        var st = pCfg.items[m.id];
        var row = document.createElement('div');
        row.className = 'check-row';
        row.style.justifyContent = 'space-between';
        if (m.id === activeLayoutElId) {
          row.style.borderColor = '#C6A66B';
          row.style.background = '#F8F4EA';
        }

        var left = document.createElement('button');
        left.type = 'button';
        left.style.cssText = 'border:none; background:none; text-align:left; font:inherit; font-weight:' + (m.id === activeLayoutElId ? '700' : '500') + '; cursor:pointer; flex:1; color:var(--charcoal);';
        left.textContent = (pos + 1) + '. ' + m.label + (st.visible === false ? ' (Tersembunyi)' : '');
        left.addEventListener('click', function () {
          activeLayoutElId = m.id;
          renderLayoutEditor();
        });

        var btns = document.createElement('div');
        btns.style.cssText = 'display:flex; gap:4px;';

        var visBtn = document.createElement('button');
        visBtn.type = 'button';
        visBtn.className = 'btn btn-outline';
        visBtn.style.padding = '3px 7px';
        visBtn.textContent = st.visible === false ? 'Tampil' : 'Sembunyi';
        visBtn.addEventListener('click', function () {
          st.visible = st.visible === false ? true : false;
          renderLayoutEditor();
        });

        var up = document.createElement('button');
        up.type = 'button';
        up.className = 'btn btn-outline';
        up.style.padding = '3px 7px';
        up.textContent = '▲';
        up.disabled = pos === 0;
        up.addEventListener('click', function () {
          var prevId = ordered[pos - 1].id;
          var tmp = pCfg.items[prevId].order;
          pCfg.items[prevId].order = st.order;
          st.order = tmp;
          renderLayoutEditor();
        });

        var down = document.createElement('button');
        down.type = 'button';
        down.className = 'btn btn-outline';
        down.style.padding = '3px 7px';
        down.textContent = '▼';
        down.disabled = pos === ordered.length - 1;
        down.addEventListener('click', function () {
          var nextId = ordered[pos + 1].id;
          var tmp = pCfg.items[nextId].order;
          pCfg.items[nextId].order = st.order;
          st.order = tmp;
          renderLayoutEditor();
        });

        btns.appendChild(visBtn);
        btns.appendChild(up);
        btns.appendChild(down);
        row.appendChild(left);
        row.appendChild(btns);
        listBox.appendChild(row);
      });
    }

    var activeMeta = meta.find(function (m) { return m.id === activeLayoutElId; });
    var activeState = pCfg.items[activeLayoutElId] || { x: 0, y: 0, scale: 100, align: '' };
    if ($('layout-selected-label')) $('layout-selected-label').textContent = activeMeta ? activeMeta.label : '-';
    if ($('layout-pos-x')) $('layout-pos-x').value = String(activeState.x || 0);
    if ($('layout-val-x')) $('layout-val-x').textContent = String(activeState.x || 0);
    if ($('layout-pos-y')) $('layout-pos-y').value = String(activeState.y || 0);
    if ($('layout-val-y')) $('layout-val-y').textContent = String(activeState.y || 0);
    if ($('layout-pos-scale')) $('layout-pos-scale').value = String(activeState.scale || 100);
    if ($('layout-val-scale')) $('layout-val-scale').textContent = String(activeState.scale || 100);
    if ($('layout-pos-align')) $('layout-pos-align').value = activeState.align || '';

    var directWrap = $('layout-direct-text-wrap');
    var directInput = $('layout-direct-text');
    if (directWrap && directInput) {
      if (activeMeta && activeMeta.path) {
        directWrap.classList.remove('hidden');
        directInput.value = getByPath(cfg, activeMeta.path) || '';
      } else {
        directWrap.classList.add('hidden');
      }
    }

    syncPreviewFrame();
  }

  function renderPageSettings() {
    var grid = $('builtin-pages-grid');
    var items = getOrderedPageItems();
    if (grid) {
      grid.innerHTML = '';
      grid.style.gridTemplateColumns = '1fr';
      var vis = cfg.pageVisibility || {};
      items.forEach(function (item, pos) {
        var row = document.createElement('div');
        row.className = 'check-row';
        row.style.justifyContent = 'space-between';

        var left = document.createElement('label');
        left.style.cssText = 'display:flex; align-items:center; gap:8px; cursor:pointer; flex:1;';
        if (!item.isCustom) {
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.checked = vis[item.key] !== false && vis[Number(item.key)] !== false;
          cb.setAttribute('data-page-vis', item.key);
          left.appendChild(cb);
        }
        var span = document.createElement('span');
        span.textContent = (pos + 2) + '. ' + item.label;
        left.appendChild(span);

        var btns = document.createElement('div');
        btns.style.cssText = 'display:flex; gap:4px;';

        var up = document.createElement('button');
        up.type = 'button';
        up.className = 'btn btn-outline';
        up.style.padding = '4px 8px';
        up.textContent = '▲';
        up.disabled = pos === 0;
        up.addEventListener('click', function () {
          var tmp = cfg.pageOrder[pos - 1];
          cfg.pageOrder[pos - 1] = cfg.pageOrder[pos];
          cfg.pageOrder[pos] = tmp;
          renderPageSettings();
        });

        var down = document.createElement('button');
        down.type = 'button';
        down.className = 'btn btn-outline';
        down.style.padding = '4px 8px';
        down.textContent = '▼';
        down.disabled = pos === items.length - 1;
        down.addEventListener('click', function () {
          var tmp = cfg.pageOrder[pos + 1];
          cfg.pageOrder[pos + 1] = cfg.pageOrder[pos];
          cfg.pageOrder[pos] = tmp;
          renderPageSettings();
        });

        btns.appendChild(up);
        btns.appendChild(down);

        if (item.isCustom) {
          var del = document.createElement('button');
          del.type = 'button';
          del.className = 'btn btn-danger';
          del.style.padding = '4px 8px';
          del.textContent = 'Hapus';
          del.addEventListener('click', function () {
            cfg.customPages.splice(item.customIdx, 1);
            cfg.pageOrder = cfg.pageOrder.filter(function (k) { return k !== item.key; });
            pushConfig('pages-status', 'Halaman kustom dihapus & disimpan.');
            renderPageSettings();
          });
          btns.appendChild(del);
        }

        row.appendChild(left);
        row.appendChild(btns);
        grid.appendChild(row);
      });
    }
    var listEl = $('custom-pages-list');
    if (listEl) listEl.innerHTML = '';
  }

  function renderExtraAccounts() {
    var box = $('extra-accounts-list');
    if (!box) return;
    box.innerHTML = '';
    var list = (cfg.gift && Array.isArray(cfg.gift.extraAccounts)) ? cfg.gift.extraAccounts : [];
    list.forEach(function (acc, idx) {
      var row = document.createElement('div');
      row.className = 'check-row';
      row.style.justifyContent = 'space-between';
      var info = document.createElement('div');
      info.innerHTML = '<strong>' + escapeHtml(acc.method) + '</strong> — ' + escapeHtml(acc.accountNumber) + ' <span style="color:var(--taupe);">(a.n. ' + escapeHtml(acc.accountName) + ')</span>';
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn-danger';
      del.style.padding = '4px 8px';
      del.textContent = 'Hapus';
      del.addEventListener('click', function () {
        cfg.gift.extraAccounts.splice(idx, 1);
        renderExtraAccounts();
      });
      row.appendChild(info);
      row.appendChild(del);
      box.appendChild(row);
    });
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fillForm() {
    $('f-groom-name').value = cfg.groom.fullName;
    $('f-groom-nick').value = cfg.groom.nickname;
    $('f-groom-arabic').value = cfg.groom.arabicName;
    $('f-groom-parents').value = cfg.groom.parents;
    $('f-bride-name').value = cfg.bride.fullName;
    $('f-bride-nick').value = cfg.bride.nickname;
    $('f-bride-arabic').value = cfg.bride.arabicName;
    $('f-bride-parents').value = cfg.bride.parents;

    $('f-resepsi-date').value = cfg.events.resepsi.dayDate;
    $('f-resepsi-time').value = cfg.events.resepsi.time;
    $('f-resepsi-venue').value = cfg.events.resepsi.venue;
    $('f-tablig-sub').value = cfg.events.tablig.subtitle || 'Muludan Rajaban';
    $('f-tablig-time').value = cfg.events.tablig.time;
    $('f-tablig-address').value = cfg.events.tablig.address;

    $('f-date-label').value = cfg.dateLabel || '';
    $('f-countdown-iso').value = cfg.events.resepsi.isoStart || '2026-12-31T08:00:00+07:00';
    $('f-loc-address').value = cfg.location.address;
    $('f-loc-maps').value = cfg.location.mapsUrl;

    var dc = cfg.dressCode || {};
    if ($('f-dc-enabled')) $('f-dc-enabled').value = dc.enabled === false ? 'false' : 'true';
    if ($('f-dc-eyebrow')) $('f-dc-eyebrow').value = dc.eyebrow || 'Busana Tamu';
    if ($('f-dc-title')) $('f-dc-title').value = dc.title || 'Dress Code';
    if ($('f-dc-intro')) $('f-dc-intro').value = dc.intro || 'Dengan penuh hormat, kami mengajak Bapak/Ibu/Saudara/i untuk turut menyelaraskan nuansa hangat hari bahagia kami dengan mengenakan busana bernuansa:';
    if ($('f-dc-name')) $('f-dc-name').value = dc.colorName || 'Champagne (Avelã White)';
    if ($('f-dc-code')) $('f-dc-code').value = dc.colorCode || '13-0916 TCX';
    if ($('f-dc-hex')) $('f-dc-hex').value = dc.colorHex || '#E8D8C0';
    if ($('f-dc-note')) $('f-dc-note').value = dc.note || 'Kehadiran serta doa restu Bapak/Ibu/Saudara/i tetap menjadi yang paling berarti bagi kami, sehingga pemilihan warna busana bersifat anjuran dan tidak wajib.';

    $('f-gift-title').value = (cfg.gift && cfg.gift.title) || 'Tanda Kasih';
    $('f-gift-method').value = (cfg.gift && cfg.gift.method) || 'DANA';
    $('f-gift-number').value = (cfg.gift && cfg.gift.accountNumber) || '';
    $('f-gift-name').value = (cfg.gift && cfg.gift.accountName) || '';
    $('f-gift-note').value = (cfg.gift && cfg.gift.note) || '';
    $('f-gift-voluntary').value = (cfg.gift && cfg.gift.voluntaryNote) || 'Pemberian tanda kasih bersifat sukarela.';

    $('f-opening-salam').value = (cfg.opening && cfg.opening.salam) || "Assalamu'alaikum Warahmatullahi Wabarakatuh.";
    $('f-opening-p1').value = (cfg.opening && cfg.opening.paragraph1) || '';
    $('f-opening-p2').value = (cfg.opening && cfg.opening.paragraph2) || '';

    $('f-hikmah').value = (cfg.kalamHikmah.paragraphs || []).join('\n\n');
    $('f-hikmah-closing').value = cfg.kalamHikmah.closing || '';
    $('f-closing-text').value = (cfg.closing && Array.isArray(cfg.closing.paragraphs)) ? cfg.closing.paragraphs.join(' ') : '';
    $('f-closing-salam').value = (cfg.closing && cfg.closing.salam) || "Wassalamu'alaikum Warahmatullahi Wabarakatuh.";
    $('f-closing-family').value = (cfg.closing && cfg.closing.family) || '';
    $('f-copyright-text').value = typeof cfg.copyrightText === 'string' ? cfg.copyrightText : '© 2026 Saepudin Hidayatullah & Khodijah';

    $('f-music-enabled').value = cfg.music && cfg.music.enabled === false ? 'false' : 'true';
    $('f-autoplay-enabled').value = (cfg.autoplay && cfg.autoplay.enabled === false) ? 'false' : 'true';
    $('f-autoplay-ms').value = (cfg.autoplay && cfg.autoplay.intervalMs) || 3800;
    $('f-anim-mode').value = (cfg.animation && cfg.animation.mode) || 'stpageflip';
    $('f-anim-fliptime').value = (cfg.animation && cfg.animation.flipTimeMs) || 750;
    $('f-anim-shadow').value = String((cfg.animation && typeof cfg.animation.shadowOpacity === 'number') ? cfg.animation.shadowOpacity : 0.45);
    renderExtraAccounts();
    $('f-col-ivory').value = (cfg.theme && cfg.theme.ivory) || '#F8F4EA';
    $('f-col-gold').value = (cfg.theme && cfg.theme.gold) || '#C6A66B';
    $('f-col-charcoal').value = (cfg.theme && cfg.theme.charcoal) || '#38352F';
    if ($('f-portrait-mode')) $('f-portrait-mode').value = (cfg.media && cfg.media.portraitMode) || 'auto';

    renderPageSettings();
    renderLayoutEditor();
  }

  function collectForm() {
    cfg.groom.fullName = $('f-groom-name').value.trim();
    cfg.groom.nickname = $('f-groom-nick').value.trim();
    cfg.groom.arabicName = $('f-groom-arabic').value.trim();
    cfg.groom.parents = $('f-groom-parents').value.trim();
    cfg.bride.fullName = $('f-bride-name').value.trim();
    cfg.bride.nickname = $('f-bride-nick').value.trim();
    cfg.bride.arabicName = $('f-bride-arabic').value.trim();
    cfg.bride.parents = $('f-bride-parents').value.trim();

    cfg.events.resepsi.dayDate = $('f-resepsi-date').value.trim();
    cfg.events.resepsi.time = $('f-resepsi-time').value.trim();
    cfg.events.resepsi.venue = $('f-resepsi-venue').value.trim();
    cfg.events.tablig.subtitle = $('f-tablig-sub').value.trim();
    cfg.events.tablig.time = $('f-tablig-time').value.trim();
    cfg.events.tablig.address = $('f-tablig-address').value.trim();

    cfg.dateLabel = $('f-date-label').value.trim();
    cfg.events.resepsi.isoStart = $('f-countdown-iso').value.trim();
    cfg.location.address = $('f-loc-address').value.trim();
    cfg.location.mapsUrl = $('f-loc-maps').value.trim();
    cfg.events.resepsi.address = cfg.location.address;

    cfg.dressCode = {
      enabled: $('f-dc-enabled') ? $('f-dc-enabled').value === 'true' : true,
      eyebrow: $('f-dc-eyebrow') ? $('f-dc-eyebrow').value.trim() : 'Busana Tamu',
      title: $('f-dc-title') ? $('f-dc-title').value.trim() : 'Dress Code',
      intro: $('f-dc-intro') ? $('f-dc-intro').value.trim() : '',
      colorName: $('f-dc-name') ? $('f-dc-name').value.trim() : 'Champagne (Avelã White)',
      colorCode: $('f-dc-code') ? $('f-dc-code').value.trim() : '13-0916 TCX',
      colorHex: $('f-dc-hex') ? $('f-dc-hex').value : '#E8D8C0',
      note: $('f-dc-note') ? $('f-dc-note').value.trim() : ''
    };

    cfg.gift = cfg.gift || {};
    cfg.gift.title = $('f-gift-title').value.trim();
    cfg.gift.method = $('f-gift-method').value.trim();
    cfg.gift.accountNumber = $('f-gift-number').value.trim();
    cfg.gift.accountName = $('f-gift-name').value.trim();
    cfg.gift.note = $('f-gift-note').value.trim();
    cfg.gift.voluntaryNote = $('f-gift-voluntary').value.trim();

    cfg.opening = {
      salam: $('f-opening-salam').value.trim(),
      paragraph1: $('f-opening-p1').value.trim(),
      paragraph2: $('f-opening-p2').value.trim()
    };

    cfg.kalamHikmah.paragraphs = $('f-hikmah').value.split(/\n\s*\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    cfg.kalamHikmah.closing = $('f-hikmah-closing').value.trim();

    cfg.closing = {
      paragraphs: [$('f-closing-text').value.trim()].filter(Boolean),
      salam: $('f-closing-salam').value.trim(),
      family: $('f-closing-family').value.trim()
    };
    cfg.copyrightText = $('f-copyright-text').value.trim();

    cfg.music.enabled = $('f-music-enabled').value === 'true';
    cfg.autoplay = cfg.autoplay || {};
    cfg.autoplay.enabled = $('f-autoplay-enabled').value === 'true';
    cfg.autoplay.intervalMs = parseInt($('f-autoplay-ms').value || '3800', 10);
    cfg.animation = {
      mode: $('f-anim-mode').value,
      flipTimeMs: Math.max(300, Math.min(2000, parseInt($('f-anim-fliptime').value || '750', 10))),
      shadowOpacity: parseFloat($('f-anim-shadow').value || '0.45')
    };
    cfg.theme.ivory = $('f-col-ivory').value;
    cfg.theme.gold = $('f-col-gold').value;
    cfg.theme.charcoal = $('f-col-charcoal').value;
    cfg.media = cfg.media || {};
    if ($('f-portrait-mode')) cfg.media.portraitMode = $('f-portrait-mode').value;

    cfg.pageVisibility = cfg.pageVisibility || { 1: true };
    cfg.pageVisibility[1] = true;
    document.querySelectorAll('input[data-page-vis]').forEach(function (cb) {
      cfg.pageVisibility[cb.getAttribute('data-page-vis')] = cb.checked;
    });
  }

  function pushConfig(statusId, okMsg) {
    fetch('/api/invitation', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ config: cfg })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.ok) showStatus(statusId || 'config-status', okMsg || 'Perubahan berhasil disimpan ke D1.');
        else showStatus(statusId || 'config-status', res.error || 'Gagal menyimpan.');
      })
      .catch(function () { showStatus(statusId || 'config-status', 'Gagal terhubung ke server.'); });
  }

  function saveConfig() {
    collectForm();
    pushConfig('config-status', 'Perubahan berhasil disimpan ke D1.');
  }

  function compressImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxDim = 960;
        var w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          var scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function loadDashboardData() {
    fetch('/api/invitation').then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.config) cfg = Object.assign({}, cfg, d.config);
      fillForm();
      renderMediaList(d && d.media ? d.media.gallery : []);
    });
    loadGuests();
    loadRsvps();
  }

  function renderMediaList(gallery) {
    var box = $('media-list');
    if (!box) return;
    box.innerHTML = '';
    (gallery || []).forEach(function (m) {
      var card = document.createElement('div');
      card.style.cssText = 'border:1px solid var(--gold); border-radius:8px; padding:8px; background:#fff;';
      var img = document.createElement('img');
      img.src = m.data_url;
      img.style.cssText = 'width:100%; height:140px; object-fit:cover; border-radius:6px;';
      var cap = document.createElement('div');
      cap.style.cssText = 'font-size:0.78rem; margin:6px 0; font-weight:600;';
      cap.textContent = (m.title || 'Foto') + ' (' + m.orientation + ')';
      var del = document.createElement('button');
      del.className = 'btn btn-danger';
      del.textContent = 'Hapus';
      del.addEventListener('click', function () {
        fetch('/api/admin/media?id=' + m.id, { method: 'DELETE' }).then(loadDashboardData);
      });
      card.appendChild(img);
      card.appendChild(cap);
      card.appendChild(del);
      box.appendChild(card);
    });
  }

  function buildInviteUrl(name) {
    return window.location.origin + '/?to=' + encodeURIComponent(name).replace(/%20/g, '+');
  }

  function buildWaLink(name, phone) {
    var url = buildInviteUrl(name);
    var msg =
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n' +
      'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ\n\n' +
      '✨ *Kepada Yth. ' + name + ',*\n\n' +
      'Dengan memohon rahmat dan ridha Allah SWT, tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan putra-putri kami:\n\n' +
      '💍 *Saepudin Hidayatullah & Khodijah*\n' +
      '🗓️ *Hari/Tanggal:* Kamis, 31 Desember 2026\n' +
      '📍 *Lokasi:* Kp. Ninggar RT 01 RW 12, Desa Katapang, Kab. Bandung\n\n' +
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu. 🤲\n\n' +
      '💌 *Buka Undangan Digital:*\n' +
      url + '\n\n' +
      'Atas perhatian, kehadiran, dan doa restunya, kami ucapkan terima kasih.\n' +
      'وَالسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ';
    var cleanPhone = String(phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '62' + cleanPhone.slice(1);
    return 'https://wa.me/' + cleanPhone + '?text=' + encodeURIComponent(msg);
  }

  function loadGuests() {

    var layoutFrame = $('layout-preview-frame');
    document.querySelectorAll('.tab-btn[data-tab="tab-layout"]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (layoutFrame && !layoutFrame.getAttribute('src')) {
          layoutFrame.setAttribute('src', '/?preview=1');
          layoutFrame.addEventListener('load', function () {
            setTimeout(syncPreviewFrame, 350);
          });
        } else {
          syncPreviewFrame();
        }
      });
    });

    if ($('layout-page-select')) {
      $('layout-page-select').addEventListener('change', function (e) {
        activeLayoutPage = e.target.value;
        var meta = PAGE_ELEMENTS_META[activeLayoutPage] || [];
        activeLayoutElId = meta.length ? meta[0].id : '';
        renderLayoutEditor();
      });
    }

    if ($('layout-page-justify')) {
      $('layout-page-justify').addEventListener('change', function (e) {
        ensurePageLayout(activeLayoutPage).justify = e.target.value;
        syncPreviewFrame();
      });
    }

    ['layout-pos-x', 'layout-pos-y', 'layout-pos-scale'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () {
        var st = ensurePageLayout(activeLayoutPage).items[activeLayoutElId];
        if (!st) return;
        st.x = parseInt($('layout-pos-x').value || '0', 10);
        st.y = parseInt($('layout-pos-y').value || '0', 10);
        st.scale = parseInt($('layout-pos-scale').value || '100', 10);
        $('layout-val-x').textContent = String(st.x);
        $('layout-val-y').textContent = String(st.y);
        $('layout-val-scale').textContent = String(st.scale);
        syncPreviewFrame();
      });
    });

    if ($('layout-pos-align')) {
      $('layout-pos-align').addEventListener('change', function (e) {
        var st = ensurePageLayout(activeLayoutPage).items[activeLayoutElId];
        if (st) st.align = e.target.value;
        syncPreviewFrame();
      });
    }

    if ($('layout-direct-text')) {
      $('layout-direct-text').addEventListener('input', function (e) {
        var meta = PAGE_ELEMENTS_META[activeLayoutPage] || [];
        var activeMeta = meta.find(function (m) { return m.id === activeLayoutElId; });
        if (activeMeta && activeMeta.path) {
          setByPath(cfg, activeMeta.path, e.target.value);
          fillForm();
          syncPreviewFrame();
        }
      });
    }

    if ($('btn-reset-element')) {
      $('btn-reset-element').addEventListener('click', function () {
        var pCfg = ensurePageLayout(activeLayoutPage);
        var st = pCfg.items[activeLayoutElId];
        if (st) { st.x = 0; st.y = 0; st.scale = 100; st.align = ''; st.visible = true; }
        renderLayoutEditor();
      });
    }

    if ($('btn-reset-page-layout')) {
      $('btn-reset-page-layout').addEventListener('click', function () {
        if (cfg.layout && cfg.layout.pages) delete cfg.layout.pages[activeLayoutPage];
        renderLayoutEditor();
      });
    }

    if ($('btn-save-layout')) {
      $('btn-save-layout').addEventListener('click', function () {
        pushConfig('layout-status', 'Posisi & pengaturan halaman berhasil disimpan ke D1.');
      });
    }

    window.addEventListener('message', function (ev) {
      if (!ev.data || ev.data.type !== 'ADMIN_PREVIEW_SELECT') return;
      if (ev.data.pageKey && $('layout-page-select')) {
        activeLayoutPage = String(ev.data.pageKey);
        $('layout-page-select').value = activeLayoutPage;
      }
      if (ev.data.layoutId) {
        activeLayoutElId = ev.data.layoutId;
      }
      renderLayoutEditor();
    });

    fetch('/api/admin/guests').then(function (r) { return r.json(); }).then(function (d) {
      var tb = $('guests-tbody');
      if (!tb || !d || !d.items) return;
      tb.innerHTML = '';
      d.items.forEach(function (g) {
        var tr = document.createElement('tr');
        var td1 = document.createElement('td'); td1.textContent = g.name;
        var td2 = document.createElement('td');
        var a = document.createElement('a');
        a.href = buildInviteUrl(g.name);
        a.target = '_blank';
        a.textContent = '/?to=' + g.slug_param;
        td2.appendChild(a);
        var td3 = document.createElement('td');
        var wa = document.createElement('a');
        wa.href = buildWaLink(g.name, g.phone);
        wa.target = '_blank';
        wa.className = 'btn btn-outline';
        wa.style.marginRight = '6px';
        wa.textContent = 'Kirim WA';
        var del = document.createElement('button');
        del.className = 'btn btn-danger';
        del.textContent = 'Hapus';
        del.addEventListener('click', function () {
          fetch('/api/admin/guests?id=' + g.id, { method: 'DELETE' }).then(loadGuests);
        });
        td3.appendChild(wa);
        td3.appendChild(del);
        tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
        tb.appendChild(tr);
      });
    });
  }

  function loadRsvps() {
    fetch('/api/rsvp').then(function (r) { return r.json(); }).then(function (d) {
      var tb = $('rsvp-tbody');
      if (!tb || !d || !d.items) return;
      tb.innerHTML = '';
      d.items.forEach(function (r) {
        var tr = document.createElement('tr');
        ['guest_name', 'attendance', 'guest_count', 'message'].forEach(function (k) {
          var td = document.createElement('td');
          td.textContent = r[k];
          tr.appendChild(td);
        });
        var tdAct = document.createElement('td');
        var del = document.createElement('button');
        del.className = 'btn btn-danger';
        del.textContent = 'Hapus';
        del.addEventListener('click', function () {
          fetch('/api/rsvp?id=' + r.id, { method: 'DELETE' }).then(loadRsvps);
        });
        tdAct.appendChild(del);
        tr.appendChild(tdAct);
        tb.appendChild(tr);
      });
    });
  }

  function enterAdmin() {
    $('login-card').classList.add('hidden');
    $('admin-workspace').classList.remove('hidden');
    $('btn-logout').classList.remove('hidden');
    loadDashboardData();
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
        document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('active'); });
        btn.classList.add('active');
        $(btn.getAttribute('data-tab')).classList.add('active');
      });
    });

    $('login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: $('admin-password').value })
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.ok) enterAdmin();
          else showStatus('login-status', res.error || 'Login gagal');
        })
        .catch(function () { showStatus('login-status', 'Endpoint login tidak terjangkau.'); });
    });

    $('btn-logout').addEventListener('click', function () {
      fetch('/api/admin/logout', { method: 'POST' }).then(function () { window.location.reload(); });
    });

    $('btn-save-config').addEventListener('click', saveConfig);
    $('btn-save-theme').addEventListener('click', saveConfig);
    if ($('btn-save-portrait-mode')) {
      $('btn-save-portrait-mode').addEventListener('click', function () {
        collectForm();
        pushConfig('config-status', 'Mode potret mempelai disimpan.');
      });
    }

    $('btn-add-extra-account').addEventListener('click', function () {
      var method = $('ea-method').value.trim();
      var num = $('ea-number').value.trim();
      var name = $('ea-name').value.trim();
      if (!method || !num) {
        showStatus('config-status', 'Metode dan nomor rekening tambahan wajib diisi.');
        return;
      }
      cfg.gift = cfg.gift || {};
      cfg.gift.extraAccounts = Array.isArray(cfg.gift.extraAccounts) ? cfg.gift.extraAccounts : [];
      cfg.gift.extraAccounts.push({ method: method, accountNumber: num, accountName: name || cfg.bride.fullName });
      $('ea-method').value = '';
      $('ea-number').value = '';
      $('ea-name').value = '';
      renderExtraAccounts();
      showStatus('config-status', 'Rekening ditambahkan. Klik "Simpan Perubahan Data" untuk menyimpan ke D1.');
    });
    $('btn-save-pages').addEventListener('click', function () {
      collectForm();
      pushConfig('pages-status', 'Pengaturan halaman berhasil disimpan ke D1.');
    });

    $('btn-add-custom-page').addEventListener('click', function () {
      var title = $('cp-title').value.trim();
      var body = $('cp-body').value.trim();
      var eyebrow = $('cp-eyebrow').value.trim();
      if (!title || !body) {
        showStatus('pages-status', 'Judul dan isi halaman wajib diisi.');
        return;
      }
      cfg.customPages = Array.isArray(cfg.customPages) ? cfg.customPages : [];
      var newKey = 'cp_' + Date.now();
      cfg.customPages.push({ id: newKey, eyebrow: eyebrow, title: title, body: body });
      cfg.pageOrder = Array.isArray(cfg.pageOrder) ? cfg.pageOrder : ['2','3','4','5','6','7','8','9','10'];
      cfg.pageOrder.push(newKey);
      $('cp-eyebrow').value = '';
      $('cp-title').value = '';
      $('cp-body').value = '';
      renderPageSettings();
      pushConfig('pages-status', 'Halaman baru ditambahkan & disimpan ke D1.');
    });

    $('f-music-file').addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      if (file.size > 850000) {
        alert('File audio terlalu besar (maks 800 KB).');
        return;
      }
      var r = new FileReader();
      r.onload = function (ev) { cfg.music.audioDataUrl = ev.target.result; };
      r.readAsDataURL(file);
    });

    $('btn-upload-media').addEventListener('click', function () {
      var file = $('m-file').files[0];
      if (!file) return;
      compressImage(file, function (dataUrl) {
        fetch('/api/admin/media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slot: $('m-slot').value,
            orientation: $('m-orientation').value,
            title: $('m-title').value.trim(),
            mime_type: 'image/jpeg',
            data_url: dataUrl
          })
        }).then(loadDashboardData);
      });
    });

    $('btn-add-guest').addEventListener('click', function () {
      var name = $('g-name').value.trim();
      var phone = $('g-phone').value.trim();
      if (!name) return;
      fetch('/api/admin/guests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, phone: phone })
      }).then(function () {
        showStatus('guest-link-preview', 'Link dibuat: ' + buildInviteUrl(name));
        $('g-name').value = '';
        $('g-phone').value = '';
        loadGuests();
      });
    });


    var layoutFrame = $('layout-preview-frame');
    document.querySelectorAll('.tab-btn[data-tab="tab-layout"]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (layoutFrame && !layoutFrame.getAttribute('src')) {
          layoutFrame.setAttribute('src', '/?preview=1');
          layoutFrame.addEventListener('load', function () {
            setTimeout(syncPreviewFrame, 350);
          });
        } else {
          syncPreviewFrame();
        }
      });
    });

    if ($('layout-page-select')) {
      $('layout-page-select').addEventListener('change', function (e) {
        activeLayoutPage = e.target.value;
        var meta = PAGE_ELEMENTS_META[activeLayoutPage] || [];
        activeLayoutElId = meta.length ? meta[0].id : '';
        renderLayoutEditor();
      });
    }

    if ($('layout-page-justify')) {
      $('layout-page-justify').addEventListener('change', function (e) {
        ensurePageLayout(activeLayoutPage).justify = e.target.value;
        syncPreviewFrame();
      });
    }

    ['layout-pos-x', 'layout-pos-y', 'layout-pos-scale'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () {
        var st = ensurePageLayout(activeLayoutPage).items[activeLayoutElId];
        if (!st) return;
        st.x = parseInt($('layout-pos-x').value || '0', 10);
        st.y = parseInt($('layout-pos-y').value || '0', 10);
        st.scale = parseInt($('layout-pos-scale').value || '100', 10);
        $('layout-val-x').textContent = String(st.x);
        $('layout-val-y').textContent = String(st.y);
        $('layout-val-scale').textContent = String(st.scale);
        syncPreviewFrame();
      });
    });

    if ($('layout-pos-align')) {
      $('layout-pos-align').addEventListener('change', function (e) {
        var st = ensurePageLayout(activeLayoutPage).items[activeLayoutElId];
        if (st) st.align = e.target.value;
        syncPreviewFrame();
      });
    }

    if ($('layout-direct-text')) {
      $('layout-direct-text').addEventListener('input', function (e) {
        var meta = PAGE_ELEMENTS_META[activeLayoutPage] || [];
        var activeMeta = meta.find(function (m) { return m.id === activeLayoutElId; });
        if (activeMeta && activeMeta.path) {
          setByPath(cfg, activeMeta.path, e.target.value);
          fillForm();
          syncPreviewFrame();
        }
      });
    }

    if ($('btn-reset-element')) {
      $('btn-reset-element').addEventListener('click', function () {
        var pCfg = ensurePageLayout(activeLayoutPage);
        var st = pCfg.items[activeLayoutElId];
        if (st) { st.x = 0; st.y = 0; st.scale = 100; st.align = ''; st.visible = true; }
        renderLayoutEditor();
      });
    }

    if ($('btn-reset-page-layout')) {
      $('btn-reset-page-layout').addEventListener('click', function () {
        if (cfg.layout && cfg.layout.pages) delete cfg.layout.pages[activeLayoutPage];
        renderLayoutEditor();
      });
    }

    if ($('btn-save-layout')) {
      $('btn-save-layout').addEventListener('click', function () {
        pushConfig('layout-status', 'Posisi & pengaturan halaman berhasil disimpan ke D1.');
      });
    }

    window.addEventListener('message', function (ev) {
      if (!ev.data || ev.data.type !== 'ADMIN_PREVIEW_SELECT') return;
      if (ev.data.pageKey && $('layout-page-select')) {
        activeLayoutPage = String(ev.data.pageKey);
        $('layout-page-select').value = activeLayoutPage;
      }
      if (ev.data.layoutId) {
        activeLayoutElId = ev.data.layoutId;
      }
      renderLayoutEditor();
    });

    fetch('/api/admin/guests').then(function (r) {
      if (r.ok) enterAdmin();
    }).catch(function () {});
  });
})(window);

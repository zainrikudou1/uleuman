(function (global) {
  'use strict';

  var cfg = JSON.parse(JSON.stringify(global.OFFICIAL_INVITATION_DATA || {}));
  var pageCtrl = null;
  var autoCtrl = null;
  var countdownTimer = null;
  var audioEl = null;
  var audioCtx = null;
  var ambientTimer = null;
  var isMusicPlaying = false;
  var musicVolume = cfg.music ? cfg.music.volume : 0.55;
  var binderInitialized = false;
  var currentLang = 'id';

  function $(id) { return document.getElementById(id); }

  function sanitizeText(str, maxLen) {
    var clean = String(str || '').replace(/[<>]/g, '').trim();
    if (maxLen && clean.length > maxLen) clean = clean.slice(0, maxLen);
    return clean;
  }

  function showToast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(label + ' berhasil disalin');
      }).catch(function () {
        fallbackCopy(text, label);
      });
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(label + ' berhasil disalin');
    } catch (e) {
      showToast('Gagal menyalin ' + label);
    }
    document.body.removeChild(ta);
  }

  function getGuestNameFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      var raw = params.get('to');
      if (!raw) return '';
      return sanitizeText(raw.replace(/\+/g, ' '), 80);
    } catch (e) {
      return '';
    }
  }

  function applyTheme(theme) {
    if (!theme) return;
    var r = document.documentElement.style;
    if (theme.ivory) r.setProperty('--ivory', theme.ivory);
    if (theme.cream) r.setProperty('--cream', theme.cream);
    if (theme.gold) r.setProperty('--gold', theme.gold);
    if (theme.taupe) r.setProperty('--taupe', theme.taupe);
    if (theme.charcoal) r.setProperty('--charcoal', theme.charcoal);
  }

  function applyDynamicPages() {
    var viewport = $('binder-viewport');
    if (!viewport) return;

    viewport.querySelectorAll('.binder-page[data-custom="true"]').forEach(function (el) {
      el.remove();
    });

    var vis = cfg.pageVisibility || {};
    var pageMap = {};
    var builtinKeys = ['2', '3', '4', '5', '6', '7', 'dresscode', '8', '9', '10'];
    builtinKeys.forEach(function (key) {
      var el = viewport.querySelector('.binder-page[data-page="' + key + '"]');
      if (el) {
        var visible = vis[key] !== false;
        if (key === 'dresscode' && cfg.dressCode && cfg.dressCode.enabled === false) {
          visible = false;
        }
        if (!visible) {
          el.remove();
        } else {
          pageMap[key] = el;
        }
      }
    });

    var customList = Array.isArray(cfg.customPages) ? cfg.customPages : [];
    customList.forEach(function (cp, idx) {
      var key = cp.id || ('cp_' + idx);
      var sec = document.createElement('section');
      sec.className = 'binder-page';
      sec.setAttribute('data-custom', 'true');
      sec.setAttribute('data-page-key', key);
      var inner = document.createElement('div');
      inner.className = 'page-inner';
      var frame = document.createElement('div');
      frame.className = 'page-frame';
      if (cp.eyebrow) {
        var eb = document.createElement('div');
        eb.className = 'section-eyebrow';
        eb.textContent = cp.eyebrow;
        frame.appendChild(eb);
      }
      var h2 = document.createElement('h2');
      h2.className = 'section-title';
      h2.style.marginBottom = '10px';
      h2.textContent = cp.title || 'Informasi Tambahan';
      frame.appendChild(h2);

      var div = document.createElement('div');
      div.className = 'divider-gold';
      div.innerHTML = '<span class="divider-diamond"></span>';
      frame.appendChild(div);

      String(cp.body || '').split(/\n\s*\n/).filter(Boolean).forEach(function (para) {
        var pEl = document.createElement('p');
        pEl.className = 'body-serif';
        pEl.style.marginBottom = '10px';
        pEl.textContent = para;
        frame.appendChild(pEl);
      });

      var badge = document.createElement('span');
      badge.className = 'page-number-badge';
      inner.appendChild(frame);
      inner.appendChild(badge);
      sec.appendChild(inner);
      pageMap[key] = sec;
    });

    var order = Array.isArray(cfg.pageOrder) && cfg.pageOrder.length
      ? cfg.pageOrder.slice()
      : ['2', '3', '4', '5', '6', '7', 'dresscode', '8', '9', '10'];

    /* Append any keys present in pageMap that are missing from order */
    Object.keys(pageMap).forEach(function (k) {
      if (order.indexOf(k) === -1) order.push(k);
    });

    order.forEach(function (k) {
      if (pageMap[k]) viewport.appendChild(pageMap[k]);
    });

    var activePages = Array.prototype.slice.call(viewport.querySelectorAll('.binder-page'));
    activePages.forEach(function (pg, idx) {
      var b = pg.querySelector('.page-number-badge');
      if (b) b.textContent = String(idx + 1);
    });
  }

  function populateData() {
    applyTheme(cfg.theme);

    var guestName = getGuestNameFromUrl();
    var guestEl = $('guest-name-display');
    if (guestEl) {
      guestEl.textContent = guestName || 'Bapak/Ibu/Saudara/i';
    }
    var rsvpNameInput = $('rsvp-name');
    if (rsvpNameInput && guestName && !rsvpNameInput.value) {
      rsvpNameInput.value = guestName;
    }

    /* Page 1: Cover */
    var gFull = (cfg.groom && cfg.groom.fullName || '').trim();
    var bFull = (cfg.bride && cfg.bride.fullName || '').trim();
    var gAr = (cfg.groom && cfg.groom.arabicName || '').trim();
    var bAr = (cfg.bride && cfg.bride.arabicName || '').trim();
    if ($('cover-couple')) $('cover-couple').textContent = [gFull, bFull].filter(Boolean).join(' & ');
    if ($('cover-arabic')) {
      var arPair = [gAr, bAr].filter(Boolean).join(' & ');
      $('cover-arabic').textContent = arPair;
      $('cover-arabic').style.display = arPair ? '' : 'none';
    }
    if ($('cover-date')) $('cover-date').textContent = cfg.dateLabel;
    if ($('site-copyright')) {
      var cr = typeof cfg.copyrightText === 'string' ? cfg.copyrightText.trim() : '© 2026 Saepudin Hidayatullah & Khodijah';
      $('site-copyright').textContent = cr;
      $('site-copyright').style.display = cr ? '' : 'none';
    }

    /* Page 2: Pembukaan */
    if (cfg.opening) {
      if ($('opening-salam')) $('opening-salam').textContent = cfg.opening.salam || '';
      if ($('opening-p1')) $('opening-p1').textContent = cfg.opening.paragraph1 || '';
      if ($('opening-p2')) $('opening-p2').textContent = cfg.opening.paragraph2 || '';
    }

    /* Page 3: Kalam Hikmah */
    var hikmahBox = $('hikmah-body');
    if (hikmahBox && cfg.kalamHikmah) {
      hikmahBox.innerHTML = '';
      (cfg.kalamHikmah.paragraphs || []).forEach(function (p) {
        var el = document.createElement('p');
        el.textContent = p;
        hikmahBox.appendChild(el);
      });
      if (cfg.kalamHikmah.closing) {
        var cl = document.createElement('p');
        cl.className = 'hikmah-closing';
        cl.textContent = cfg.kalamHikmah.closing;
        hikmahBox.appendChild(cl);
      }
    }

    /* Page 4: Groom */
    if ($('groom-name')) {
      $('groom-name').textContent = (cfg.groom.fullName || '').toUpperCase();
      $('groom-arabic').textContent = cfg.groom.arabicName || '';
      $('groom-arabic').style.display = (cfg.groom.arabicName || '').trim() ? '' : 'none';
      $('groom-nick').textContent = '(' + cfg.groom.nickname + ')';
      $('groom-parents').textContent = cfg.groom.parents;
      renderPortrait($('groom-portrait'), cfg.media && cfg.media.groomPhoto, 'S', cfg.groom.nickname, '/assets/groom-cartoon.jpg');
    }

    /* Page 5: Bride */
    if ($('bride-name')) {
      $('bride-name').textContent = (cfg.bride.fullName || '').toUpperCase();
      $('bride-arabic').textContent = cfg.bride.arabicName || '';
      $('bride-arabic').style.display = (cfg.bride.arabicName || '').trim() ? '' : 'none';
      $('bride-nick').textContent = '(' + cfg.bride.nickname + ')';
      $('bride-parents').textContent = cfg.bride.parents;
      renderPortrait($('bride-portrait'), cfg.media && cfg.media.bridePhoto, 'K', cfg.bride.nickname, '/assets/bride-cartoon.jpg');
    }

    /* Page 6: Resepsi */
    if ($('resepsi-title')) {
      $('resepsi-title').textContent = cfg.events.resepsi.title.toUpperCase();
      $('resepsi-date').textContent = cfg.events.resepsi.dayDate;
      $('resepsi-time').textContent = 'Pukul: ' + cfg.events.resepsi.time;
      $('resepsi-venue').textContent = 'Tempat: ' + cfg.events.resepsi.venue;
      $('resepsi-address').textContent = cfg.events.resepsi.address;
    }
    if ($('dc-swatch')) {
      var dc = cfg.dressCode || {
        enabled: true,
        eyebrow: 'Busana Tamu',
        title: 'Dress Code',
        intro: 'Dengan penuh hormat, kami mengajak Bapak/Ibu/Saudara/i untuk turut menyelaraskan nuansa hangat hari bahagia kami dengan mengenakan busana bernuansa:',
        colorName: 'Champagne (Avelã White)',
        colorCode: '13-0916 TCX',
        colorHex: '#E8D8C0',
        note: 'Kehadiran serta doa restu Bapak/Ibu/Saudara/i tetap menjadi yang paling berarti bagi kami, sehingga pemilihan warna busana bersifat anjuran dan tidak wajib.'
      };
      $('dc-swatch').style.background = dc.colorHex || '#E8D8C0';
      if ($('dc-eyebrow')) $('dc-eyebrow').textContent = dc.eyebrow || 'Busana Tamu';
      if ($('dc-title')) $('dc-title').textContent = dc.title || 'Dress Code';
      if ($('dc-intro')) $('dc-intro').textContent = dc.intro || '';
      if ($('dc-name')) $('dc-name').textContent = dc.colorName || 'Champagne (Avelã White)';
      if ($('dc-code')) {
        var codeParts = [];
        if (dc.colorCode) codeParts.push(dc.colorCode);
        if (dc.colorHex) codeParts.push(dc.colorHex.toUpperCase());
        $('dc-code').textContent = codeParts.join(' • ');
      }
      if ($('dc-note')) $('dc-note').textContent = dc.note || '';
    }

    /* Page 7: Tablig Akbar */
    if ($('tablig-title')) {
      $('tablig-title').textContent = cfg.events.tablig.title.toUpperCase();
      $('tablig-sub').textContent = cfg.events.tablig.subtitle || 'Muludan Rajaban';
      $('tablig-date').textContent = cfg.events.tablig.dayDate;
      $('tablig-time').textContent = 'Pukul: ' + cfg.events.tablig.time;
      $('tablig-address').textContent = cfg.events.tablig.address;
    }

    /* Page 8: Gallery */
    renderGallery(cfg.media && cfg.media.gallery ? cfg.media.gallery : []);

    /* Page 9: Location & DANA */
    if ($('loc-address')) {
      $('loc-address').textContent = cfg.location.address;
      $('btn-open-maps').href = cfg.location.mapsUrl;
      var qrTarget = $('qr-code-box');
      if (qrTarget && global.IvoryQR) {
        qrTarget.innerHTML = global.IvoryQR.toSVG(cfg.location.mapsUrl, {
          fg: '#38352F',
          bg: '#F8F4EA',
          quiet: 2
        });
      }
      if ($('gift-title')) $('gift-title').textContent = 'Bagian B • ' + (cfg.gift.title || 'Tanda Kasih');
      if ($('dana-method')) $('dana-method').textContent = cfg.gift.method || 'DANA';
      $('dana-number').textContent = cfg.gift.accountNumber;
      $('dana-name').textContent = 'a.n. ' + cfg.gift.accountName;
      $('dana-note').textContent = cfg.gift.note;
      if ($('dana-voluntary') && cfg.gift.voluntaryNote) $('dana-voluntary').textContent = cfg.gift.voluntaryNote;
      var extraWrap = $('extra-gift-accounts');
      if (!extraWrap && $('btn-copy-dana')) {
        extraWrap = document.createElement('div');
        extraWrap.id = 'extra-gift-accounts';
        extraWrap.style.cssText = 'margin-top:8px; display:flex; flex-direction:column; gap:6px;';
        $('btn-copy-dana').parentNode.insertBefore(extraWrap, $('dana-voluntary'));
      }
      if (extraWrap) {
        extraWrap.innerHTML = '';
        (cfg.gift.extraAccounts || []).forEach(function (acc) {
          var row = document.createElement('div');
          row.style.cssText = 'padding:7px 9px; border-radius:6px; background:rgba(248,244,234,0.85); border:1px solid rgba(198,166,107,0.45); display:flex; align-items:center; justify-content:space-between; gap:8px;';
          var left = document.createElement('div');
          left.innerHTML = '<div style="font-size:0.7rem; font-weight:700; color:var(--gold-dark);">' + sanitizeText(acc.method, 30) + '</div>' +
            '<div style="font-size:0.86rem; font-weight:700;">' + sanitizeText(acc.accountNumber, 40) + '</div>' +
            '<div style="font-size:0.7rem; color:var(--taupe);">a.n. ' + sanitizeText(acc.accountName, 60) + '</div>';
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn-outline';
          btn.style.cssText = 'padding:5px 10px; font-size:0.7rem; flex-shrink:0;';
          btn.textContent = 'SALIN';
          btn.addEventListener('click', function () {
            copyText(acc.accountNumber, acc.method || 'Nomor Rekening');
          });
          ['mousedown', 'touchstart', 'pointerdown'].forEach(function (ev) {
            btn.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
          });
          row.appendChild(left);
          row.appendChild(btn);
          extraWrap.appendChild(row);
        });
      }
    }

    /* Page 10: Closing */
    if (cfg.closing) {
      if ($('closing-text') && Array.isArray(cfg.closing.paragraphs)) {
        $('closing-text').textContent = cfg.closing.paragraphs.join(' ');
      }
      if ($('closing-salam') && cfg.closing.salam) $('closing-salam').textContent = cfg.closing.salam;
    }
    if ($('closing-family')) {
      var famDefault = [gFull, bFull].filter(Boolean).join(' & ');
      $('closing-family').textContent = (cfg.closing && cfg.closing.family) || (famDefault ? famDefault + '.' : '');
    }
    applyLayoutConfig();
  }


  function applyLanguageMode(lang) {
    currentLang = lang === 'ar' ? 'ar' : 'id';
    var book = $('binder-book');
    if (book) book.setAttribute('data-lang', currentLang);
    var langBtn = $('btn-lang-toggle');
    if (langBtn) {
      langBtn.textContent = currentLang === 'ar' ? 'Latin / ID' : 'عربي / ID';
      langBtn.classList.toggle('active', currentLang === 'ar');
    }

    if (currentLang === 'id') {
      populateData();
      if ($('cover-badge')) $('cover-badge').textContent = 'THE WEDDING INVITATION';
      if ($('cover-guest-label')) $('cover-guest-label').textContent = 'Kepada Yth.';
      if ($('btn-open-invitation')) $('btn-open-invitation').textContent = 'BUKA UNDANGAN';
      if ($('opening-eyebrow')) $('opening-eyebrow').textContent = 'Mukadimah';
      if ($('hikmah-eyebrow')) $('hikmah-eyebrow').textContent = 'Catatan Hikmah';
      if ($('hikmah-title')) $('hikmah-title').textContent = 'Kalam Hikmah Pernikahan';
      if ($('groom-eyebrow')) $('groom-eyebrow').textContent = 'Mempelai Pria';
      if ($('groom-son-label')) $('groom-son-label').textContent = 'Putra dari';
      if ($('bride-eyebrow')) $('bride-eyebrow').textContent = 'Mempelai Wanita';
      if ($('bride-daughter-label')) $('bride-daughter-label').textContent = 'Putri dari';
      if ($('resepsi-eyebrow')) $('resepsi-eyebrow').textContent = 'Rangkaian Acara Pertama (Siang)';
      if ($('tablig-eyebrow')) $('tablig-eyebrow').textContent = 'Acara Tersendiri • Malam Hari';
      if ($('tablig-loc-label')) $('tablig-loc-label').textContent = 'Lokasi';
      if ($('tablig-note')) $('tablig-note').textContent = 'Catatan: Acara ini merupakan rangkaian tersendiri pada malam hari setelah Resepsi Pernikahan.';
      if ($('gallery-eyebrow')) $('gallery-eyebrow').textContent = 'Scrapbook Binder';
      if ($('gallery-title')) $('gallery-title').textContent = 'Galeri Foto';
      if ($('loc-eyebrow')) $('loc-eyebrow').textContent = 'Bagian A • Lokasi Acara';
      if ($('btn-open-maps')) $('btn-open-maps').textContent = 'BUKA LOKASI';
      if ($('btn-copy-address')) $('btn-copy-address').textContent = 'SALIN ALAMAT';
      if ($('btn-copy-dana')) $('btn-copy-dana').textContent = 'SALIN NOMOR';
      if ($('rsvp-eyebrow')) $('rsvp-eyebrow').textContent = 'Konfirmasi & Doa Restu';
      if ($('rsvp-title')) $('rsvp-title').textContent = 'RSVP & Penutup';
      if ($('lbl-rsvp-name')) $('lbl-rsvp-name').textContent = 'Nama Tamu';
      if ($('lbl-rsvp-att')) $('lbl-rsvp-att').textContent = 'Kehadiran';
      if ($('lbl-rsvp-cnt')) $('lbl-rsvp-cnt').textContent = 'Jumlah';
      if ($('lbl-rsvp-msg')) $('lbl-rsvp-msg').textContent = 'Pesan dan Doa';
      if ($('btn-rsvp-submit')) $('btn-rsvp-submit').textContent = 'Kirim RSVP & Doa';
      if ($('closing-family-prefix')) $('closing-family-prefix').textContent = 'Keluarga Besar:';
      if ($('btn-cover')) $('btn-cover').textContent = 'Cover';
      if ($('btn-prev')) $('btn-prev').textContent = '‹ Prev';
      if ($('btn-next')) $('btn-next').textContent = 'Next ›';
      document.querySelectorAll('.countdown-unit').forEach(function (el, i) {
        el.textContent = ['Hari', 'Jam', 'Menit', 'Detik'][i % 4];
      });
      if (autoCtrl && $('btn-autoplay-toggle')) {
        $('btn-autoplay-toggle').textContent = autoCtrl.isPlaying ? '❚❚ Pause' : '▶ Play';
      }
      updateMusicUI();
      return;
    }

    /* Arabic RTL Mode for all text */
    if ($('cover-badge')) $('cover-badge').textContent = 'دعوة حفل الزفاف المبارك';
    var gArMode = (cfg.groom && (cfg.groom.arabicName || cfg.groom.fullName) || '').trim();
    var bArMode = (cfg.bride && (cfg.bride.arabicName || cfg.bride.fullName) || '').trim();
    if ($('cover-couple')) $('cover-couple').textContent = [gArMode, bArMode].filter(Boolean).join(' و ');
    if ($('cover-arabic')) $('cover-arabic').style.display = 'none';
    if ($('cover-date')) $('cover-date').textContent = 'الخميس، ٣١ ديسمبر ٢٠٢٦';
    if ($('cover-guest-label')) $('cover-guest-label').textContent = 'إلى حضرة المكرم';
    if ($('btn-open-invitation')) $('btn-open-invitation').textContent = 'افتح الدعوة';

    if ($('opening-eyebrow')) $('opening-eyebrow').textContent = 'المقدمة';
    if ($('opening-salam')) $('opening-salam').textContent = 'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ';
    if ($('opening-p1')) $('opening-p1').textContent = 'بعون الله وتوفيقه وابتغاء مرضاته، نتشرف بدعوتكم لحضور حفل زفاف ابنينا.';
    if ($('opening-p2')) $('opening-p2').textContent = 'وإن حضوركم ودعاءكم المبارك يزيد حفلنا بهجةً وسرورًا.';

    if ($('hikmah-eyebrow')) $('hikmah-eyebrow').textContent = 'حكم الزواج';
    if ($('hikmah-title')) $('hikmah-title').textContent = 'نصيحة وحكمة الزواج';
    var hikmahBox = $('hikmah-body');
    if (hikmahBox) {
      hikmahBox.innerHTML =
        '<p>ليست الحياة الزوجية مجرد اجتماع شخصين في عقد، بل هي رحلة روحين يتعاونان على الطاعة والبر.</p>' +
        '<p>وليس الحب فقط في توافق الطباع، بل في الثبات والمودة والرحمة حين تتقلب ظروف الحياة.</p>' +
        '<p>فأجمل الزواج ما كان الله غايته ومرضاته سبحانه منهجه ودليله.</p>' +
        '<p class="hikmah-closing">أبحرا معًا في سفينة المودة، وأرسيا على شاطئ الصبر، واجعلا التقوى بوصلة المسير.</p>';
    }

    if ($('groom-eyebrow')) $('groom-eyebrow').textContent = 'العريس';
    if ($('groom-name')) $('groom-name').textContent = gArMode;
    if ($('groom-arabic')) $('groom-arabic').style.display = 'none';
    if ($('groom-nick')) $('groom-nick').textContent = '(أودين)';
    if ($('groom-son-label')) $('groom-son-label').textContent = 'نجل';
    if ($('groom-parents')) $('groom-parents').textContent = 'نجل السيد المرحوم تاتانغ صوليحين والسيدة ستي جوجة.';

    if ($('bride-eyebrow')) $('bride-eyebrow').textContent = 'العروس';
    if ($('bride-name')) $('bride-name').textContent = bArMode;
    if ($('bride-arabic')) $('bride-arabic').style.display = 'none';
    if ($('bride-nick')) $('bride-nick').textContent = '(ديجه)';
    if ($('bride-daughter-label')) $('bride-daughter-label').textContent = 'كريمة';
    if ($('bride-parents')) $('bride-parents').textContent = 'كريمة السيد محمد جنيدي والسيدة إيماس روحيبة.';

    if ($('resepsi-eyebrow')) $('resepsi-eyebrow').textContent = 'البرنامج الأول (نهارًا)';
    if ($('resepsi-title')) $('resepsi-title').textContent = 'وليمة العرس';
    if ($('resepsi-date')) $('resepsi-date').textContent = 'الخميس، ٣١ ديسمبر ٢٠٢٦';
    if ($('resepsi-time')) $('resepsi-time').textContent = 'الوقت: ٠٨:٠٠ صباحًا بتوقيت غرب إندونيسيا – حتى الانتهاء';
    if ($('resepsi-venue')) $('resepsi-venue').textContent = 'المكان: منزل العروس';
    if ($('resepsi-address')) $('resepsi-address').textContent = 'قرية نينغار RT 01 RW 12، كاتابانغ، مقاطعة باندونغ.';

    if ($('tablig-eyebrow')) $('tablig-eyebrow').textContent = 'برنامج مستقل • مساءً';
    if ($('tablig-title')) $('tablig-title').textContent = 'التبليغ الأكبر مجرب';
    if ($('tablig-sub')) $('tablig-sub').textContent = 'مولودان ورجبان';
    if ($('tablig-date')) $('tablig-date').textContent = 'الخميس، ٣١ ديسمبر ٢٠٢٦';
    if ($('tablig-time')) $('tablig-time').textContent = 'الوقت: ١٩:٠٠ مساءً بتوقيت غرب إندونيسيا – حتى الانتهاء';
    if ($('tablig-loc-label')) $('tablig-loc-label').textContent = 'الموقع';
    if ($('tablig-address')) $('tablig-address').textContent = 'قرية نينغار RT 01 RW 12، كاتابانغ، مقاطعة باندونغ.';
    if ($('tablig-note')) $('tablig-note').textContent = 'ملاحظة: هذا المجلس برنامج مستقل يُعقد مساءً بعد وليمة العرس.';

    if ($('dc-eyebrow')) $('dc-eyebrow').textContent = 'لون اللباس المقترح';
    if ($('dc-title')) $('dc-title').textContent = 'زيّ الضيوف';
    if ($('dc-intro')) $('dc-intro').textContent = 'يسعدنا بكل ود واحترام مشاركتكم أجواء حفلنا المبارك بارتداء ملابس بألوان هادئة متناسقة:';
    if ($('dc-name')) $('dc-name').textContent = 'شمبانيا (أبيض ناعم)';
    if ($('dc-note')) $('dc-note').textContent = 'إن حضوركم ودعاءكم هما الأهم لدينا، واختيار اللون مستحب وليس إلزاميًا.';

    if ($('gallery-eyebrow')) $('gallery-eyebrow').textContent = 'ألبوم الذكريات';
    if ($('gallery-title')) $('gallery-title').textContent = 'معرض الصور';

    if ($('loc-eyebrow')) $('loc-eyebrow').textContent = 'القسم الأول • موقع الحفل';
    if ($('loc-address')) $('loc-address').textContent = 'قرية نينغار RT 01 RW 12، كاتابانغ، مقاطعة باندونغ.';
    if ($('btn-open-maps')) $('btn-open-maps').textContent = 'افتح الموقع';
    if ($('btn-copy-address')) $('btn-copy-address').textContent = 'نسخ العنوان';
    if ($('gift-title')) $('gift-title').textContent = 'القسم الثاني • هدية المودة';
    if ($('dana-note')) $('dana-note').textContent = 'لمن يرغب من الأهل والأحبة في تقديم هدية مودة، فحضوركم ودعاؤكم هما أسعد ما نرجوه.';
    if ($('dana-name')) $('dana-name').textContent = 'باسم: ' + cfg.bride.arabicName;
    if ($('btn-copy-dana')) $('btn-copy-dana').textContent = 'نسخ الرقم';
    if ($('dana-voluntary')) $('dana-voluntary').textContent = 'تقديم الهدية تطوعي بالكامل.';

    if ($('rsvp-eyebrow')) $('rsvp-eyebrow').textContent = 'تأكيد الحضور والدعاء';
    if ($('rsvp-title')) $('rsvp-title').textContent = 'تأكيد الحضور والختام';
    if ($('lbl-rsvp-name')) $('lbl-rsvp-name').textContent = 'اسم الضيف';
    if ($('lbl-rsvp-att')) $('lbl-rsvp-att').textContent = 'الحضور';
    if ($('lbl-rsvp-cnt')) $('lbl-rsvp-cnt').textContent = 'العدد';
    if ($('lbl-rsvp-msg')) $('lbl-rsvp-msg').textContent = 'رسالة ودعاء';
    if ($('btn-rsvp-submit')) $('btn-rsvp-submit').textContent = 'إرسال التأكيد والدعاء';
    if ($('closing-text')) $('closing-text').textContent = 'لا نرجو منكم سوى الدعاء الصالح والبركة، نسأل الله أن يجمع بينهما في خير، وجزاكم الله خير الجزاء على حضوركم ومودتكم.';
    if ($('closing-salam')) $('closing-salam').textContent = 'وَالسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ';
    if ($('closing-family-prefix')) $('closing-family-prefix').textContent = 'العائلة الكريمة:';
    if ($('closing-family')) $('closing-family').textContent = [gArMode, bArMode].filter(Boolean).join(' و ');

    if ($('btn-cover')) $('btn-cover').textContent = 'الغلاف';
    if ($('btn-prev')) $('btn-prev').textContent = '‹ السابق';
    if ($('btn-next')) $('btn-next').textContent = 'التالي ›';
    document.querySelectorAll('.countdown-unit').forEach(function (el, i) {
      el.textContent = ['أيام', 'ساعات', 'دقائق', 'ثوانٍ'][i % 4];
    });
    if (autoCtrl && $('btn-autoplay-toggle')) {
      $('btn-autoplay-toggle').textContent = autoCtrl.isPlaying ? '❚❚ إيقاف' : '▶ تشغيل';
    }
    updateMusicUI();
  }

  function renderPortrait(container, src, initial, label, cartoonSrc) {
    if (!container) return;
    container.innerHTML = '';
    container.classList.remove('is-cartoon-animated');
    var mode = (cfg.media && cfg.media.portraitMode) || 'auto';
    var useCartoon = (mode === 'cartoon') || (mode === 'auto' && !src);
    var finalSrc = useCartoon ? cartoonSrc : src;

    if (finalSrc) {
      var img = document.createElement('img');
      img.src = finalSrc;
      img.alt = (useCartoon ? 'Ilustrasi Kartun 3D ' : 'Foto ') + label;
      img.loading = 'lazy';
      if (useCartoon) {
        img.className = 'cartoon-avatar';
        container.classList.add('is-cartoon-animated');
      }
      container.appendChild(img);
    } else {
      var ph = document.createElement('div');
      ph.className = 'portrait-placeholder';
      var mono = document.createElement('div');
      mono.className = 'portrait-monogram';
      mono.textContent = initial;
      var cap = document.createElement('div');
      cap.style.fontSize = '0.68rem';
      cap.textContent = 'Ruang Foto ' + label;
      ph.appendChild(mono);
      ph.appendChild(cap);
      container.appendChild(ph);
    }
  }

  function renderGallery(items) {
    var grid = $('scrapbook-grid');
    if (!grid) return;
    grid.innerHTML = '';
    var list = items && items.length ? items : [
      { title: 'Potret Mempelai I', orientation: 'portrait', data_url: '' },
      { title: 'Potret Mempelai II', orientation: 'portrait', data_url: '' },
      { title: 'Momen Kebersamaan', orientation: 'landscape', data_url: '' }
    ];
    list.forEach(function (item) {
      var card = document.createElement('div');
      card.className = 'polaroid-card ' + (item.orientation === 'landscape' ? 'landscape' : '');
      var tape = document.createElement('div');
      tape.className = 'polaroid-tape';
      var media = document.createElement('div');
      media.className = 'polaroid-media';
      if (item.data_url) {
        var img = document.createElement('img');
        img.src = item.data_url;
        img.alt = item.title || 'Galeri Pernikahan';
        img.loading = 'lazy';
        media.appendChild(img);
        card.addEventListener('click', function () {
          openLightbox(item.data_url, item.title || '');
        });
      } else {
        media.textContent = 'Belum ada foto (unggah melalui Dashboard Admin)';
      }
      var cap = document.createElement('div');
      cap.className = 'polaroid-caption';
      cap.textContent = item.title || 'Kenangan';
      card.appendChild(tape);
      card.appendChild(media);
      card.appendChild(cap);
      grid.appendChild(card);
    });
  }

  function openLightbox(src, caption) {
    var lb = $('lightbox');
    if (!lb) return;
    $('lightbox-img').src = src;
    $('lightbox-caption').textContent = caption;
    lb.classList.add('open');
  }

  function startCountdown() {
    if (!$('cd-days') && !$('cover-cd-days')) return;
    clearInterval(countdownTimer);
    var targetMs = new Date(cfg.events.resepsi.isoStart || '2026-12-31T08:00:00+07:00').getTime();
    function tick() {
      var diff = Math.max(0, targetMs - Date.now());
      var d = String(Math.floor(diff / 86400000)).padStart(2, '0');
      var h = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
      var m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      var s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      if ($('cd-days')) { $('cd-days').textContent = d; $('cd-hours').textContent = h; $('cd-mins').textContent = m; $('cd-secs').textContent = s; }
      if ($('cover-cd-days')) { $('cover-cd-days').textContent = d; $('cover-cd-hours').textContent = h; $('cover-cd-mins').textContent = m; $('cover-cd-secs').textContent = s; }
    }
    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  /* Safe Audio Engine (user-interaction gated) */
  function startMusic() {
    if (cfg.music && cfg.music.enabled === false) return;
    if (isMusicPlaying) return;
    var customSrc = cfg.music && cfg.music.audioDataUrl;
    if (customSrc) {
      if (!audioEl) {
        audioEl = new Audio(customSrc);
        audioEl.loop = true;
      }
      audioEl.volume = musicVolume;
      audioEl.play().then(function () {
        isMusicPlaying = true;
        updateMusicUI();
      }).catch(function () {});
      return;
    }

    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      isMusicPlaying = true;
      updateMusicUI();
      var notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63];
      var step = 0;
      clearInterval(ambientTimer);
      ambientTimer = setInterval(function () {
        if (!isMusicPlaying || !audioCtx) return;
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[step % notes.length];
        step++;
        var now = audioCtx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.01, musicVolume * 0.08), now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 1.65);
      }, 1700);
    } catch (e) {}
  }

  function stopMusic() {
    isMusicPlaying = false;
    if (audioEl) audioEl.pause();
    clearInterval(ambientTimer);
    updateMusicUI();
  }

  function updateMusicUI() {
    var btn = $('btn-music-toggle');
    if (!btn) return;
    btn.textContent = currentLang === 'ar' ? (isMusicPlaying ? '♪ الصوت: تشغيل' : '♪ الصوت: إيقاف') : (isMusicPlaying ? '♪ Musik: ON' : '♪ Musik: OFF');
    btn.classList.toggle('active', isMusicPlaying);
  }

  function updateNavUI(pageIdx) {
    var total = pageCtrl ? pageCtrl.totalPages : 10;
    $('page-indicator').textContent = 'Hal ' + (pageIdx + 1) + ' / ' + total;
    var dots = document.querySelectorAll('.page-dot');
    dots.forEach(function (d, i) {
      d.classList.toggle('active', i === pageIdx);
    });
    $('btn-prev').disabled = pageIdx <= 0;
    $('btn-next').disabled = pageIdx >= total - 1;
  }

  function initBinder() {
    if (binderInitialized) return;
    binderInitialized = true;

    applyDynamicPages();
    populateData();
    startCountdown();

    var spiralEl = $('binder-spiral');
    if (global.IvoryBinderEngine) {
      global.IvoryBinderEngine.renderBinderSpiral(spiralEl, 14);
      var pages = Array.prototype.slice.call(document.querySelectorAll('.binder-page'));
      pages.forEach(function (p) {
        global.IvoryBinderEngine.renderPageHoles(p, 14);
      });

      pageCtrl = new global.IvoryBinderEngine.PageFlipController($('binder-viewport'), pages, function (idx) {
        updateNavUI(idx);
      }, cfg.animation || {});

      autoCtrl = new global.IvoryBinderEngine.AutoFlipController(
        pageCtrl,
        (cfg.autoplay && cfg.autoplay.intervalMs) || 3800,
        function (playing) {
          var btn = $('btn-autoplay-toggle');
          if (btn) {
            btn.textContent = currentLang === 'ar' ? (playing ? '❚❚ إيقاف' : '▶ تشغيل') : (playing ? '❚❚ Pause' : '▶ Play');
            btn.classList.toggle('active', playing);
          }
        }
      );
    }

    var dotsWrap = $('page-dots');
    if (dotsWrap && pageCtrl) {
      dotsWrap.innerHTML = '';
      for (var i = 0; i < pageCtrl.totalPages; i++) {
        (function (idx) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'page-dot' + (idx === 0 ? ' active' : '');
          b.textContent = String(idx + 1);
          b.setAttribute('aria-label', 'Halaman ' + (idx + 1));
          b.addEventListener('click', function () {
            autoCtrl.handleManualInteraction();
            pageCtrl.goToPage(idx, 'manual');
          });
          dotsWrap.appendChild(b);
        })(i);
      }
    }

    updateNavUI(0);
    bindEvents();
  }

  function bindEvents() {
    /* Prevent StPageFlip from flipping page when interacting with inputs, buttons, links, or forms */
    document.querySelectorAll('.binder-page input, .binder-page textarea, .binder-page select, .binder-page button, .binder-page a, #rsvp-form').forEach(function (el) {
      ['mousedown', 'touchstart', 'pointerdown'].forEach(function (evt) {
        el.addEventListener(evt, function (e) { e.stopPropagation(); }, { passive: true });
      });
    });

    if ($('btn-open-invitation')) {
      $('btn-open-invitation').addEventListener('click', function () {
        startMusic();
        pageCtrl.next('open');
        if (!cfg.autoplay || cfg.autoplay.enabled !== false) {
          autoCtrl.play();
        }
      });
    }

    $('btn-prev').addEventListener('click', function () {
      autoCtrl.handleManualInteraction();
      pageCtrl.prev('manual');
    });

    $('btn-next').addEventListener('click', function () {
      autoCtrl.handleManualInteraction();
      pageCtrl.next('manual');
    });

    $('btn-cover').addEventListener('click', function () {
      autoCtrl.handleManualInteraction();
      pageCtrl.goToPage(0, 'manual');
    });

    $('btn-autoplay-toggle').addEventListener('click', function () {
      autoCtrl.toggle();
    });

    if ($('btn-lang-toggle')) {
      $('btn-lang-toggle').addEventListener('click', function () {
        applyLanguageMode(currentLang === 'ar' ? 'id' : 'ar');
      });
    }

    $('btn-music-toggle').addEventListener('click', function () {
      if (isMusicPlaying) stopMusic();
      else startMusic();
    });

    $('music-volume').addEventListener('input', function (e) {
      musicVolume = parseFloat(e.target.value);
      if (audioEl) audioEl.volume = musicVolume;
    });

    if ($('btn-copy-address')) {
      $('btn-copy-address').addEventListener('click', function () {
        copyText(cfg.location.address, 'Alamat');
      });
    }

    if ($('btn-copy-dana')) {
      $('btn-copy-dana').addEventListener('click', function () {
        copyText(cfg.gift.accountNumber, 'Nomor DANA');
      });
    }

    $('lightbox').addEventListener('click', function () {
      $('lightbox').classList.remove('open');
    });

    if ($('rsvp-form')) {
      $('rsvp-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var payload = {
          guest_name: sanitizeText($('rsvp-name').value, 80),
          attendance: $('rsvp-attendance').value,
          guest_count: parseInt($('rsvp-count').value || '1', 10),
          message: sanitizeText($('rsvp-message').value, 400)
        };
        if (!payload.guest_name) {
          showToast('Mohon isi nama tamu terlebih dahulu');
          return;
        }
        fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res && res.ok) {
              showToast('Terima kasih, konfirmasi RSVP tersimpan');
              $('rsvp-message').value = '';
              loadWishes();
            } else {
              showToast((res && res.error) || 'Gagal menyimpan RSVP');
            }
          })
          .catch(function () {
            showToast('RSVP tercatat secara lokal (mode pratinjau)');
          });
      });
    }
  }

  function loadWishes() {
    fetch('/api/rsvp')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && Array.isArray(data.items)) {
          renderWishes(data.items);
        }
      })
      .catch(function () {});
  }

  function renderWishes(items) {
    var box = $('wishes-list');
    if (!box) return;
    box.innerHTML = '';
    if (!items.length) {
      var empty = document.createElement('div');
      empty.className = 'wish-item';
      empty.textContent = 'Jadilah yang pertama mengirimkan doa restu.';
      box.appendChild(empty);
      return;
    }
    items.slice(0, 12).forEach(function (w) {
      var item = document.createElement('div');
      item.className = 'wish-item';
      var strong = document.createElement('strong');
      strong.textContent = w.guest_name + ' (' + w.attendance.replace('_', ' ') + '): ';
      var msg = document.createElement('span');
      msg.textContent = w.message || 'Semoga sakinah mawaddah warahmah.';
      item.appendChild(strong);
      item.appendChild(msg);
      box.appendChild(item);
    });
  }


  function applyLayoutConfig() {
    var pagesCfg = (cfg.layout && cfg.layout.pages) || {};
    document.querySelectorAll('.binder-page').forEach(function (sec) {
      var pKey = sec.getAttribute('data-page') || sec.getAttribute('data-page-key');
      var frame = sec.querySelector('.page-frame');
      if (!frame || !pKey) return;
      var pCfg = pagesCfg[pKey] || {};
      if (pCfg.justify) frame.style.justifyContent = pCfg.justify;
      else frame.style.justifyContent = '';
      var items = pCfg.items || {};
      frame.querySelectorAll('[data-layout-id]').forEach(function (el) {
        var lid = el.getAttribute('data-layout-id');
        var st = items[lid] || {};
        el.style.order = (typeof st.order === 'number') ? String(st.order) : '';
        el.style.display = (st.visible === false) ? 'none' : '';
        var x = Number(st.x) || 0;
        var y = Number(st.y) || 0;
        var sc = (typeof st.scale === 'number' && st.scale > 0) ? (st.scale / 100) : 1;
        if (x !== 0 || y !== 0 || sc !== 1) {
          el.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + sc + ')';
        } else {
          el.style.transform = '';
        }
        el.style.textAlign = st.align || '';
      });
    });
  }

  function isPreviewMode() {
    try { return new URLSearchParams(window.location.search).get('preview') === '1'; }
    catch (e) { return false; }
  }

  function initPreviewBridge() {
    if (!isPreviewMode()) return;
    document.body.classList.add('layout-preview-mode');
    document.querySelectorAll('[data-layout-id]').forEach(function (el) {
      ['mousedown', 'touchstart', 'pointerdown'].forEach(function (evt) {
        el.addEventListener(evt, function (e) { e.stopPropagation(); }, { passive: true });
      });
      el.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        document.querySelectorAll('.layout-selected-preview').forEach(function (x) {
          x.classList.remove('layout-selected-preview');
        });
        el.classList.add('layout-selected-preview');
        var sec = el.closest('.binder-page');
        var pageKey = sec ? (sec.getAttribute('data-page') || sec.getAttribute('data-page-key')) : '1';
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({
            type: 'ADMIN_PREVIEW_SELECT',
            pageKey: pageKey,
            layoutId: el.getAttribute('data-layout-id')
          }, '*');
        }
      });
    });

    window.addEventListener('message', function (ev) {
      if (!ev.data || ev.data.type !== 'ADMIN_PREVIEW_SYNC') return;
      if (ev.data.config) {
        cfg = Object.assign({}, cfg, ev.data.config);
        populateData();
        if (currentLang === 'ar') applyLanguageMode('ar');
        applyLayoutConfig();
      }
      if (ev.data.focusPage && pageCtrl) {
        var pages = Array.prototype.slice.call(document.querySelectorAll('#binder-viewport .binder-page'));
        var idx = pages.findIndex(function (pg) {
          return (pg.getAttribute('data-page') || pg.getAttribute('data-page-key')) === String(ev.data.focusPage);
        });
        if (idx >= 0) pageCtrl.goToPage(idx, 'manual');
      }
      document.querySelectorAll('.layout-selected-preview').forEach(function (x) {
        x.classList.remove('layout-selected-preview');
      });
      if (ev.data.selectedElementId) {
        var target = document.querySelector('[data-layout-id="' + ev.data.selectedElementId + '"]');
        if (target) target.classList.add('layout-selected-preview');
      }
    });
  }

  function init() {
    fetch('/api/invitation')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.config) {
          cfg = Object.assign({}, cfg, data.config);
          if (data.media) cfg.media = Object.assign({}, cfg.media || {}, data.media);
        }
      })
      .catch(function () {})
      .finally(function () {
        initBinder();
        initPreviewBridge();
        loadWishes();
      });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);

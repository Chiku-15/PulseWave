/* ============================================================
   K-POP PULSE — js/stats.js
   Halaman Stats (versi ringkas):
   - Dropdown pemilih artis (3 grup + gabungan) untuk kartu
     statistik karier.
   - Kartu profil artis lengkap (3 platform) — klik untuk
     membuka halaman artis.
   Panel YouTube/Spotify/Katalog dipindah ke halaman artis.
   Semua dirender dari window.KP_DATA via KP_TRACKER.
   ============================================================ */
(function () {
  'use strict';

  var T = window.KP_TRACKER;
  var DATA = window.KP_DATA;
  if (!T || !DATA || !DATA.groups) return;

  var fmtFull = T.fmtFull;
  var fmtCompact = T.fmtCompact;
  var SHORT = T.SHORT;

  var ICONS = {
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.73 12l-6.18 3.57z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.48-.12-.48.12-1.021.48-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.018.419 1.56-.299.421-1.02.599-1.499.3z"/></svg>',
    melon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v10.55A4 4 0 1 0 16 17V7h4V3h-6Z" fill="currentColor"/></svg>',
    subs: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>',
    album: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/></svg>',
    medal: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="9" r="5" stroke="currentColor" stroke-width="2"/><path d="m8.5 13.5-1.5 7 5-2.6 5 2.6-1.5-7" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m10 9 1.5 1.5L14.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    stage: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 1 0-8 0v5a4 4 0 0 0 4 4Z" stroke="currentColor" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" stroke="currentColor" stroke-width="2"/></svg>'
  };

  var CARDS = [
    { key: 'ytViews',          label: 'YouTube Views',        icon: 'yt',     accent: 'a-yt' },
    { key: 'ytSubs',           label: 'Subscribe YouTube',    icon: 'subs',   accent: 'a-subs' },
    { key: 'spotifyStreams',   label: 'Total Streaming',      icon: 'spotify',accent: 'a-spotify' },
    { key: 'spotifyFollowers', label: 'Pengikut Spotify',     icon: 'spotify',accent: 'a-spotify' },
    { key: 'spotifyMonthly',   label: 'Pendengar Bulanan',    icon: 'spotify',accent: 'a-spotify' },
    { key: 'igFollowers',      label: 'Pengikut Instagram',   icon: 'ig',     accent: 'a-ig' },
    { key: 'albumSales',       label: 'Penjualan Album',      icon: 'album',  accent: 'a-album' },
    { key: 'concert',          label: 'Penonton Konser',      icon: 'stage',  accent: 'a-concert' },
    { key: 'billboard',        label: 'Billboard Global 200', icon: 'medal',  accent: 'a-bb' }
  ];

  var cardGid = 'babymonster';

  var groupSelWrap = document.getElementById('groupSelect');
  var grid = document.getElementById('statsGrid');
  var artistCards = document.getElementById('artistCards');

  /* ---------- Dropdown generik ---------- */
  function selectHTML(id, current, withAll, allLabel) {
    var opts = [];
    if (withAll) {
      opts.push('<option value="all"' + (current === 'all' ? ' selected' : '') + '>' + (allLabel || 'Gabungan Semua Artis') + '</option>');
    }
    T.ORDER.forEach(function (gid) {
      var g = DATA.groups[gid];
      if (!g) return;
      opts.push('<option value="' + gid + '"' + (current === gid ? ' selected' : '') + '>' + g.name + '</option>');
    });
    return '<select class="pulse-select" id="' + id + '" aria-label="Pilih artis">' + opts.join('') + '</select>';
  }

  function renderSelects() {
    if (groupSelWrap) {
      groupSelWrap.innerHTML =
        '<div class="select-line">' +
          '<span class="select-label"><span class="g-dot" style="--dot:#FF3E8E"></span>Pilih Artis</span>' +
          selectHTML('selCards', cardGid, true, 'Gabungan Semua (3 Artis)') +
        '</div>';
      var s1 = document.getElementById('selCards');
      if (s1) s1.addEventListener('change', function () {
        cardGid = s1.value;
        renderCards(cardGid);
      });
    }
  }

  /* ---------- Kartu statistik karier ---------- */
  function animateValue(el, target) {
    var dur = 1400;
    var t0 = performance.now();
    function tick(now) {
      var p = Math.min((now - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('id-ID');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function runCounters(scope) {
    if (!scope) return;
    scope.querySelectorAll('.count').forEach(function (el) {
      animateValue(el, parseFloat(el.getAttribute('data-target')) || 0);
    });
  }

  function renderCards(gid) {
    if (!grid) return;
    var g = T.getGroup(gid);
    if (!g) return;

    grid.innerHTML = CARDS.map(function (c, i) {
      var s = (g.stats && g.stats[c.key]) || {};
      var valueHTML;
      if (typeof s.value === 'number') {
        valueHTML = '<p class="stat-value count" data-target="' + s.value + '">0</p>';
      } else {
        valueHTML = '<p class="stat-value is-text">' + (s.display || '—') + '</p>';
      }
      return '<article class="stat-card ' + c.accent + '" style="--i:' + i + '">' +
        '<div class="stat-top">' +
          '<span class="stat-icon si-' + c.icon + '">' + ICONS[c.icon] + '</span>' +
          '<span class="stat-label">' + c.label + '</span>' +
        '</div>' +
        valueHTML +
        '<p class="stat-note">' + (s.note || '') + '</p>' +
      '</article>';
    }).join('');

    requestAnimationFrame(function () { runCounters(grid); });
  }

  /* ---------- Kartu profil artis lengkap (3 platform) ---------- */
  function hexA(hex, a) {
    var h2 = String(hex).replace('#', '');
    if (h2.length === 3) h2 = h2[0] + h2[0] + h2[1] + h2[1] + h2[2] + h2[2];
    var r = parseInt(h2.slice(0, 2), 16), gr = parseInt(h2.slice(2, 4), 16), b = parseInt(h2.slice(4, 6), 16);
    return 'rgba(' + r + ',' + gr + ',' + b + ',' + a + ')';
  }

  function sparkline(v, color) {
    /* polyline 30 hari terakhir dari kurva rekonstruksi video teratas */
    var h = T.genHistory(v);
    color = color || '#FF3E8E';
    var n = 30;
    var data = h.cum.slice(-n);
    var min = data[0], max = data[data.length - 1];
    var pts = data.map(function (val, i) {
      var px = (i / (n - 1)) * 100;
      var py = 30 - ((val - min) / Math.max(max - min, 1)) * 26;
      return px.toFixed(1) + ',' + py.toFixed(1);
    }).join(' ');
    var area = '0,30 ' + pts + ' 100,30';
    return '<svg class="ac-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">' +
      '<polygon points="' + area + '" fill="' + hexA(color, 0.13) + '" stroke="none"></polygon>' +
      '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function artistCard(gid) {
    var g = DATA.groups[gid];
    if (!g) return '';
    var sp = g.spotify || {};
    var melon = g.melon || {};
    var yt = g.yt || {};
    var top = (yt.videos || []).slice().sort(function (a, b) { return b.total - a.total; })[0];
    var topSong = (sp.songs || []).slice().sort(function (a, b) { return b.daily - a.daily; })[0];

    return '<article class="artist-card" style="--dot:' + g.dot + '">' +
      '<header class="ac-head">' +
        '<span class="ac-avatar" style="--dot:' + g.dot + '">' + (SHORT[gid] || '') + '</span>' +
        '<div class="ac-id"><h3>' + g.name + '</h3><small>' + g.agency + '</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
      '</header>' +
      '<div class="ac-platforms">' +
        '<div class="ac-plat">' +
          '<span class="ac-plat-label pi-yt-text">' + ICONS.yt + 'YouTube</span>' +
          '<div class="ac-rows">' +
            '<div class="ac-row"><span>Subscriber</span><b>' + fmtFull((yt.subs || {}).value || 0) + '</b></div>' +
            '<div class="ac-row"><span>Total Views</span><b>' + fmtFull((yt.totalViews || {}).value || 0) + '</b></div>' +
            '<div class="ac-row"><span>Video Dipantau</span><b>' + (yt.videos || []).length + '</b></div>' +
          '</div>' +
        '</div>' +
        '<div class="ac-plat">' +
          '<span class="ac-plat-label pi-sp-text">' + ICONS.spotify + 'Spotify</span>' +
          '<div class="ac-rows">' +
            '<div class="ac-row"><span>Pendengar Bulanan</span><b>' + fmtFull((sp.monthly || {}).value || 0) + '</b></div>' +
            '<div class="ac-row"><span>Pengikut</span><b>' + fmtFull((sp.followers || {}).value || 0) + '</b></div>' +
            '<div class="ac-row"><span>Total Streaming</span><b>' + fmtFull((sp.totalStreams || {}).value || 0) + '</b></div>' +
          '</div>' +
        '</div>' +
        '<div class="ac-plat">' +
          '<span class="ac-plat-label pi-melon-text">' + ICONS.melon + 'MelOn</span>' +
          '<div class="ac-rows">' +
            '<div class="ac-row"><span>Lagu Teratas</span><b>' + (melon.top || '—') + '</b></div>' +
            '<div class="ac-row"><span>Pendengar/Hari</span><b>' + fmtFull(melon.listeners || 0) + '</b></div>' +
            '<div class="ac-row"><span>Lagu Dipantau</span><b>' + (melon.songs || []).length + '</b></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (top ? '<div class="ac-trend">' +
          '<div class="ac-trend-head"><span>Tren 30 hari — ' + top.title + '</span><b>' + fmtCompact(top.total) + ' views</b></div>' +
          sparkline(top, g.dot) +
          (topSong ? '<p class="ac-song">Lagu Spotify terhangat: <b>' + topSong.title + '</b> +' + fmtFull(topSong.daily) + '/hari</p>' : '') +
        '</div>' : '') +
      '<a class="ac-link" href="artist.html?artist=' + gid + '">Buka Halaman Lengkap ' + ICONS.arrow + '</a>' +
    '</article>';
  }

  function renderArtistCards() {
    if (!artistCards) return;
    artistCards.innerHTML = T.ORDER.map(artistCard).join('');
  }

  /* ---------- Render & interaksi ---------- */
  function renderAll() {
    renderSelects();
    renderCards(cardGid);
    renderArtistCards();
  }

  renderAll();

  /* ---------- Stempel waktu, jumlah katalog & sumber ---------- */
  var updatedEl = document.getElementById('statUpdated');
  function updateStamp() {
    if (updatedEl && DATA.updated) {
      updatedEl.textContent = 'Terakhir diperbarui: ' + DATA.updated;
    }
  }
  updateStamp();

  var countsEl = document.getElementById('statCounts');
  if (countsEl) {
    var nv = 0, ns = 0;
    T.ORDER.forEach(function (id) {
      var g = DATA.groups[id];
      if (!g) return;
      nv += ((g.yt && g.yt.videos) || []).length;
      ns += ((g.spotify && g.spotify.songs) || []).length;
    });
    countsEl.textContent = nv + ' video · ' + ns + ' lagu';
  }

  var srcEl = document.getElementById('statSources');
  if (srcEl && DATA.sources) {
    srcEl.textContent = DATA.sources.join(' · ');
  }

  /* Data live (js/live.js) berhasil diterapkan -> render ulang semua panel */
  document.addEventListener('kp:data', function () {
    updateStamp();
    renderAll();
  });
})();

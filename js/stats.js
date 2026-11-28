/* ============================================================
   K-POP PULSE — js/stats.js
   Halaman Stats:
   - Dropdown pemilih artis (3 grup + gabungan) untuk kartu
     statistik, panel YouTube & panel Spotify (masing-masing
     bisa beda artis).
   - Kartu profil artis lengkap (3 platform) + tautan halaman.
   - Katalog video semua kategori (MV / Performance / Dance
     Practice / Music Show) dengan filter tag ala tracker.
   Semua dirender dari window.KP_DATA via KP_TRACKER.
   ============================================================ */
(function () {
  'use strict';

  var T = window.KP_TRACKER;
  var DATA = window.KP_DATA;
  if (!T || !DATA || !DATA.groups) return;

  var fmtFull = T.fmtFull;
  var fmtCompact = T.fmtCompact;
  var fmtDate = T.fmtDate;
  var SHORT = T.SHORT;

  var ICONS = {
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.73 12l-6.18 3.57z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.48-.12-.48.12-1.021.48-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.018.419 1.56-.299.421-1.02.599-1.499.3z"/></svg>',
    melon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v10.55A4 4 0 1 0 16 17V7h4V3h-6Z" fill="currentColor"/></svg>',
    subs: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" stroke="currentColor" stroke-width="2"/></svg>',
    headphone: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 14a8 8 0 0 1 16 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="3" y="13.5" width="4.5" height="7" rx="2" stroke="currentColor" stroke-width="2"/><rect x="16.5" y="13.5" width="4.5" height="7" rx="2" stroke="currentColor" stroke-width="2"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M10 8.5v7l6-3.5-6-3.5Z" fill="currentColor"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-8h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>',
    album: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/></svg>',
    medal: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="9" r="5" stroke="currentColor" stroke-width="2"/><path d="m8.5 13.5-1.5 7 5-2.6 5 2.6-1.5-7" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m10 9 1.5 1.5L14.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    stage: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 1 0-8 0v5a4 4 0 0 0 4 4Z" stroke="currentColor" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11" rx="3" stroke="currentColor" stroke-width="2"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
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

  var CATS = T.CATS; /* mv / pv / dp / ms */

  var SP_VIEWS = [
    { key: 'total', label: 'Total' },
    { key: 'daily', label: 'Harian Terbanyak' },
    { key: 'album', label: 'Album' }
  ];

  var TREND_LABEL = { up: 'Naik', stable: 'Stabil', down: 'Turun' };

  /* ---------- Status ---------- */
  var cardGid = 'babymonster';
  var ytGid = 'babymonster';
  var spGid = 'babymonster';
  var catGid = 'all';
  var ytCat = 'all';
  var spView = 'total';
  var catalogTag = 'all';

  /* ---------- Elemen ---------- */
  var groupSelWrap = document.getElementById('groupSelect');
  var grid = document.getElementById('statsGrid');
  var ytPanel = document.getElementById('ytPanel');
  var spPanel = document.getElementById('spotifyPanel');
  var ytSelWrap = document.getElementById('ytSelectWrap');
  var spSelWrap = document.getElementById('spSelectWrap');
  var artistCards = document.getElementById('artistCards');
  var catSelWrap = document.getElementById('catSelectWrap');
  var catTags = document.getElementById('catalogTags');
  var catTable = document.getElementById('catalogTable');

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
        ytGid = s1.value;
        spGid = s1.value;
        renderAll();
      });
    }
    if (ytSelWrap) {
      ytSelWrap.innerHTML =
        '<div class="select-line">' +
          '<span class="select-label">' + ICONS.yt + 'Lihat data untuk</span>' +
          selectHTML('selYt', ytGid, true, 'Gabungan 3 Artis') +
        '</div>';
      var s2 = document.getElementById('selYt');
      if (s2) s2.addEventListener('change', function () { ytGid = s2.value; renderYT(); });
    }
    if (spSelWrap) {
      spSelWrap.innerHTML =
        '<div class="select-line">' +
          '<span class="select-label">' + ICONS.spotify + 'Lihat data untuk</span>' +
          selectHTML('selSp', spGid, true, 'Gabungan 3 Artis') +
        '</div>';
      var s3 = document.getElementById('selSp');
      if (s3) s3.addEventListener('change', function () { spGid = s3.value; renderSP(); });
    }
    if (catSelWrap) {
      catSelWrap.innerHTML =
        '<div class="select-line">' +
          '<span class="select-label">' + ICONS.film + 'Katalog</span>' +
          selectHTML('selCat', catGid, true, 'Gabungan Semua (3 Artis)') +
        '</div>';
      var s4 = document.getElementById('selCat');
      if (s4) s4.addEventListener('change', function () { catGid = s4.value; renderCatalog(); });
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

  /* ---------- Blok milestone ---------- */
  function gName(m) {
    return m && m._gname ? '<small class="ms-tag">' + m._gname + '</small>' : '';
  }

  function milestonesHTML(list) {
    if (!list || !list.length) return '';
    var items = list.map(function (m) {
      var info, pct, days;
      if (m.type === 'chase') {
        days = (m.chasedViews - m.chaserViews) / (m.chaserDaily - m.chasedDaily);
        pct = m.chaserViews / m.chasedViews * 100;
        info = '<strong>' + m.chaser + '</strong> <span>→ melampaui</span> <strong>' + m.chased + '</strong>' +
          ' <em>(' + fmtCompact(m.chasedViews) + ')</em>' + gName(m);
      } else {
        days = (m.goal - m.cur) / m.daily;
        pct = m.cur / m.goal * 100;
        info = '<strong>' + m.title + '</strong> <span>→ menembus</span> <em>' +
          fmtCompact(m.goal) + ' ' + (m.unit || 'views') + '</em>' + gName(m);
      }
      pct = Math.max(2, Math.min(100, pct));
      return '<div class="ms-item">' +
          '<div class="ms-info">' + info + '</div>' +
          '<div class="ms-meta">' +
            '<div class="ms-bar"><i style="--w:' + pct.toFixed(1) + '%"></i></div>' +
            '<span class="ms-days">' + (isFinite(days) && days > 0 ? '±' + Math.max(1, Math.round(days)) + ' hari' : '—') + '</span>' +
          '</div>' +
        '</div>';
    }).join('');
    return '<div class="ms-panel">' +
        '<p class="ms-title">' + ICONS.target + 'Estimasi Milestone</p>' +
        '<div class="ms-items">' + items + '</div>' +
      '</div>';
  }

  function miniCard(icon, iconClass, label, value, note, isCount) {
    var valueHTML = isCount
      ? '<strong class="count" data-target="' + value + '">0</strong>'
      : '<strong>' + value + '</strong>';
    return '<div class="mini-card">' +
        '<span class="mini-icon ' + iconClass + '">' + ICONS[icon] + '</span>' +
        '<div><small>' + label + '</small>' + valueHTML + '<em>' + note + '</em></div>' +
      '</div>';
  }

  /* Label artis pada mode gabungan (chip warna) */
  function artistChip(v) {
    if (!v._gname) return '';
    return '<span class="g-chip" style="--dot:' + v._dot + '">' + (v._short || '') + '</span>';
  }

  /* ---------- Panel YouTube Stats ---------- */
  function renderYT() {
    if (!ytPanel) return;
    var g = T.getGroup(ytGid);
    var yt = g && g.yt;
    if (!yt || !yt.videos) { ytPanel.innerHTML = '<p class="panel-empty">Data YouTube belum tersedia.</p>'; return; }

    var counts = { all: yt.videos.length, mv: 0, pv: 0, dp: 0, ms: 0 };
    yt.videos.forEach(function (v) { if (counts[v.cat] !== undefined) counts[v.cat]++; });

    var chips = [{ key: 'all', label: 'Semua' }].concat(CATS).map(function (c) {
      var active = c.key === ytCat;
      return '<button type="button" class="cat-chip' + (active ? ' active' : '') + '" data-cat="' + c.key + '">' +
        c.label + ' <small>(' + (counts[c.key] || 0) + ')</small></button>';
    }).join('');

    var rows = yt.videos
      .filter(function (v) { return ytCat === 'all' || v.cat === ytCat; })
      .sort(function (a, b) { return b.total - a.total; })
      .map(function (v, i) {
        return '<tr>' +
          '<td class="col-rank">' + (i + 1) + '</td>' +
          '<td class="vid-title">' + artistChip(v) + '<a href="' + T.videoUrl(v) + '" class="row-link">' + v.title + '</a></td>' +
          '<td class="vid-date">' + fmtDate(v.released) + '</td>' +
          '<td class="num vt-daily">+' + fmtFull(v.daily) + '</td>' +
          '<td class="num vt-total">' + fmtFull(v.total) + '</td>' +
        '</tr>';
      }).join('');

    var latest = yt.videos.slice()
      .sort(function (a, b) { return b.released.localeCompare(a.released); })
      .slice(0, 3)
      .map(function (v) {
        var badge = T.CAT_BADGE[v.cat] || 'VIDEO';
        var bcls = v.cat === 'mv' ? 'b-mv' : (v.cat === 'pv' ? 'b-pv' : (v.cat === 'ms' ? 'b-ms' : 'b-dp'));
        return '<div class="latest-card">' +
            '<span class="lc-badge ' + bcls + '">' + badge + '</span>' +
            '<strong>' + v.title + '</strong>' +
            '<div class="lc-meta"><span>Rilis ' + fmtDate(v.released) + '</span><span>Harian <b>+' + fmtFull(v.daily) + '</b></span></div>' +
            '<div class="lc-meta"><span>Total</span><b>' + fmtFull(v.total) + '</b></div>' +
          '</div>';
      }).join('');

    ytPanel.innerHTML =
      '<div class="plat-head">' +
        '<span class="plat-icon pi-yt">' + ICONS.yt + '</span>' +
        '<div class="plat-name"><strong>' + g.name + '</strong>' +
        '<small>' + (g.isAll ? 'Gabungan ' + yt.videos.length + ' video dari 3 kanal resmi' : 'Kanal resmi ' + yt.handle + ' · ' + yt.videos.length + ' video dipantau (MV, PV, Dance Practice, Music Show)') + '</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
      '</div>' +
      '<div class="plat-grid">' +
        miniCard('subs', 'mi-subs', 'Subscriber', fmtFull(yt.subs.value), yt.subs.note, false) +
        miniCard('eye', 'mi-views', 'Total Views', fmtFull(yt.totalViews.value), yt.totalViews.note, false) +
        miniCard('film', 'mi-count', 'Video Dipantau', counts.mv + counts.pv + counts.dp + counts.ms, counts.mv + ' MV · ' + counts.pv + ' PV · ' + counts.dp + ' DP · ' + counts.ms + ' MS', false) +
      '</div>' +
      milestonesHTML(yt.milestones) +
      '<div class="cat-chips" role="tablist" aria-label="Kategori video YouTube">' + chips + '</div>' +
      '<div class="vid-table-wrap"><table class="vid-table">' +
        '<thead><tr><th class="col-rank">#</th><th>Video</th><th>Rilis</th><th class="num">Harian</th><th class="num">Total Views</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>' +
      '<div class="latest-block">' +
        '<p class="latest-title">' + ICONS.film + 'Video Terbaru</p>' +
        '<div class="latest-grid">' + latest + '</div>' +
      '</div>';
  }

  /* ---------- Panel Spotify Stats ---------- */
  function songTable(songs, sortBy) {
    var rows = songs.slice()
      .sort(function (a, b) { return b[sortBy] - a[sortBy]; })
      .map(function (s, i) {
        var hot = sortBy === 'daily' && i === 0;
        return '<tr' + (hot ? ' class="is-hot"' : '') + '>' +
          '<td class="col-rank">' + (i + 1) + '</td>' +
          '<td class="vid-title">' + artistChip(s) + s.title + '</td>' +
          '<td class="num vt-daily">+' + fmtFull(s.daily) + '</td>' +
          '<td class="num vt-total">' + fmtFull(s.total) + '</td>' +
        '</tr>';
      }).join('');

    return '<div class="vid-table-wrap"><table class="vid-table">' +
      '<thead><tr><th class="col-rank">#</th><th>Lagu</th><th class="num">Harian</th><th class="num">Total Streaming</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table></div>';
  }

  function albumGrid(albums) {
    var cards = albums.slice().sort(function (a, b) { return b.total - a.total; }).map(function (a) {
      var trend = TREND_LABEL[a.trend] || 'Stabil';
      return '<article class="album-card">' +
          '<div class="album-top"><strong>' + artistChip(a) + a.name + '</strong>' +
          '<span class="trend ' + a.trend + '">' + trend + '</span></div>' +
          '<small>Rilis ' + fmtDate(a.released) + '</small>' +
          '<p class="album-total">' + fmtFull(a.total) + '</p>' +
          '<p class="album-daily">+' + fmtFull(a.daily) + ' / hari</p>' +
        '</article>';
    }).join('');
    return '<div class="album-grid">' + cards + '</div>';
  }

  function renderSP() {
    if (!spPanel) return;
    var g = T.getGroup(spGid);
    var sp = g && g.spotify;
    if (!sp || !sp.songs) { spPanel.innerHTML = '<p class="panel-empty">Data Spotify belum tersedia.</p>'; return; }

    var tabs = SP_VIEWS.map(function (v) {
      var active = v.key === spView;
      return '<button type="button" class="sp-tab' + (active ? ' active' : '') + '" data-view="' + v.key + '">' + v.label + '</button>';
    }).join('');

    var viewHTML;
    if (spView === 'album') {
      viewHTML = albumGrid(sp.albums || []);
    } else if (spView === 'daily') {
      viewHTML = songTable(sp.songs, 'daily');
    } else {
      viewHTML = songTable(sp.songs, 'total');
    }

    var statusNote = sp.status.up + ' naik · ' + sp.status.stable + ' stabil · ' + sp.status.down + ' turun';

    spPanel.innerHTML =
      '<div class="plat-head">' +
        '<span class="plat-icon pi-sp">' + ICONS.spotify + '</span>' +
        '<div class="plat-name"><strong>' + g.name + '</strong>' +
        '<small>Profil artis Spotify · ' + sp.songs.length + ' lagu &amp; ' + (sp.albums || []).length + ' album dipantau</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
      '</div>' +
      '<div class="plat-grid">' +
        miniCard('subs', 'mi-fol', 'Pengikut', fmtFull(sp.followers.value), sp.followers.note, false) +
        miniCard('headphone', 'mi-month', 'Pendengar Bulanan', fmtFull(sp.monthly.value), sp.monthly.note, false) +
        miniCard('play', 'mi-stream', 'Total Streaming', fmtFull(sp.totalStreams.value), sp.totalStreams.dailyNote || '', false) +
        miniCard('pulse', 'mi-status', 'Status Lagu', sp.songs.length, statusNote, false) +
      '</div>' +
      milestonesHTML(sp.milestones) +
      '<div class="sp-tabs" role="tablist" aria-label="Tampilan data Spotify">' + tabs + '</div>' +
      '<div class="sp-view">' + viewHTML + '</div>';
  }

  /* ---------- Kartu profil artis lengkap (3 platform) ---------- */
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

  function hexA(hex, a) {
    var h2 = String(hex).replace('#', '');
    if (h2.length === 3) h2 = h2[0] + h2[0] + h2[1] + h2[1] + h2[2] + h2[2];
    var r = parseInt(h2.slice(0, 2), 16), gr = parseInt(h2.slice(2, 4), 16), b = parseInt(h2.slice(4, 6), 16);
    return 'rgba(' + r + ',' + gr + ',' + b + ',' + a + ')';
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

  /* ---------- Katalog video (filter tag ala tracker) ---------- */
  function renderCatalog() {
    if (!catTable) return;
    var g = T.getGroup(catGid);
    var list = (g && g.yt && g.yt.videos) || [];

    var counts = { all: list.length, mv: 0, pv: 0, dp: 0, ms: 0 };
    list.forEach(function (v) { if (counts[v.cat] !== undefined) counts[v.cat]++; });

    if (catTags) {
      var chips = [{ key: 'all', label: 'Semua' }].concat(CATS).map(function (c) {
        return '<button type="button" class="cat-chip' + (c.key === catalogTag ? ' active' : '') + '" data-tag="' + c.key + '">' +
          c.label + ' <small>(' + (counts[c.key] || 0) + ')</small></button>';
      }).join('');
      catTags.innerHTML = chips;
    }

    var rows = list
      .filter(function (v) { return catalogTag === 'all' || v.cat === catalogTag; })
      .sort(function (a, b) { return b.total - a.total; })
      .map(function (v, i) {
        var badge = T.CAT_BADGE[v.cat] || 'VIDEO';
        var bcls = v.cat === 'mv' ? 'b-mv' : (v.cat === 'pv' ? 'b-pv' : (v.cat === 'ms' ? 'b-ms' : 'b-dp'));
        return '<tr>' +
          '<td class="col-rank">' + (i + 1) + '</td>' +
          '<td class="vid-title">' + artistChip(v) + '<span class="lc-badge ' + bcls + '">' + badge + '</span> ' +
            '<a href="' + T.videoUrl(v) + '" class="row-link">' + v.title + '</a></td>' +
          '<td class="vid-date">' + fmtDate(v.released) + '</td>' +
          '<td class="num vt-daily">+' + fmtFull(v.daily) + '</td>' +
          '<td class="num vt-total">' + fmtFull(v.total) + '</td>' +
        '</tr>';
      }).join('');

    catTable.innerHTML =
      '<div class="vid-table-wrap"><table class="vid-table">' +
        '<thead><tr><th class="col-rank">#</th><th>Video</th><th>Rilis</th><th class="num">Harian</th><th class="num">Total Views</th></tr></thead>' +
        '<tbody>' + (rows || '<tr><td colspan="5" class="panel-empty">Tidak ada video untuk tag ini.</td></tr>') + '</tbody>' +
      '</table></div>';
  }

  /* ---------- Render & interaksi ---------- */
  function renderAll() {
    renderSelects();
    renderCards(cardGid);
    renderYT();
    renderSP();
    renderArtistCards();
    renderCatalog();
  }

  renderAll();

  /* Delegasi klik: chip kategori YouTube & tab Spotify & tag katalog */
  if (ytPanel) {
    ytPanel.addEventListener('click', function (e) {
      var btn = e.target.closest('.cat-chip');
      if (!btn) return;
      ytCat = btn.getAttribute('data-cat') || 'all';
      renderYT();
    });
  }
  if (spPanel) {
    spPanel.addEventListener('click', function (e) {
      var btn = e.target.closest('.sp-tab');
      if (!btn) return;
      spView = btn.getAttribute('data-view') || 'total';
      renderSP();
    });
  }
  if (catTags) {
    catTags.addEventListener('click', function (e) {
      var btn = e.target.closest('.cat-chip');
      if (!btn) return;
      catalogTag = btn.getAttribute('data-tag') || 'all';
      renderCatalog();
    });
  }

  /* ---------- Stempel waktu & sumber ---------- */
  var updatedEl = document.getElementById('statUpdated');
  function updateStamp() {
    if (updatedEl && DATA.updated) {
      updatedEl.textContent = 'Terakhir diperbarui: ' + DATA.updated;
    }
  }
  updateStamp();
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

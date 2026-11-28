/* ============================================================
   K-POP PULSE — js/stats.js
   Halaman Stats: kartu statistik karier + panel YouTube Stats
   (kategori MV / Performance Video / Dance Practice) + panel
   Spotify Stats (tab Total / Harian Terbanyak / Album).
   Semua dirender dari window.KP_DATA sesuai grup terpilih.
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.KP_DATA;
  if (!DATA || !DATA.groups) return;

  var GROUP_ORDER = ['babymonster', 'treasure', 'hearts2hearts'];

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

  var ICONS = {
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.73 12l-6.18 3.57z"/></svg>',
    subs: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.48-.12-.48.12-1.021.48-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.018.419 1.56-.299.421-1.02.599-1.499.3z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>',
    album: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/></svg>',
    stage: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 1 0-8 0v5a4 4 0 0 0 4 4Z" stroke="currentColor" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    medal: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="9" r="5" stroke="currentColor" stroke-width="2"/><path d="m8.5 13.5-1.5 7 5-2.6 5 2.6-1.5-7" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m10 9 1.5 1.5L14.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" stroke="currentColor" stroke-width="2"/></svg>',
    headphone: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 14a8 8 0 0 1 16 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="3" y="13.5" width="4.5" height="7" rx="2" stroke="currentColor" stroke-width="2"/><rect x="16.5" y="13.5" width="4.5" height="7" rx="2" stroke="currentColor" stroke-width="2"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M10 8.5v7l6-3.5-6-3.5Z" fill="currentColor"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-8h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>'
  };

  var pillWrap = document.getElementById('groupPills');
  var grid = document.getElementById('statsGrid');
  var ytPanel = document.getElementById('ytPanel');
  var spPanel = document.getElementById('spotifyPanel');
  var currentId = null;
  var ytCat = 'mv';
  var spView = 'total';

  var CATS = [
    { key: 'mv', label: 'MV' },
    { key: 'pv', label: 'Performance Video' },
    { key: 'dp', label: 'Dance Practice' }
  ];

  var SP_VIEWS = [
    { key: 'total', label: 'Total' },
    { key: 'daily', label: 'Harian Terbanyak' },
    { key: 'album', label: 'Album' }
  ];

  var TREND_LABEL = { up: 'Naik', stable: 'Stabil', down: 'Turun' };

  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  /* ---------- Format angka ---------- */
  function fmtFull(n) {
    return Math.round(n).toLocaleString('id-ID');
  }

  function fmtCompact(n) {
    if (n >= 1e9) {
      return (n / 1e9).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' M';
    }
    if (n >= 1e6) {
      var frac = (n % 1e6 === 0) ? 0 : 1;
      return (n / 1e6).toLocaleString('id-ID', { minimumFractionDigits: frac, maximumFractionDigits: 1 }) + ' jt';
    }
    if (n >= 1e3) {
      return (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' rb';
    }
    return String(Math.round(n));
  }

  function fmtDate(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || '—';
    return parseInt(p[2], 10) + ' ' + BULAN[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }

  function etaText(days) {
    if (!isFinite(days) || days < 0) return '—';
    if (days < 1) return '&lt; 1 hari';
    return '±' + Math.max(1, Math.round(days)) + ' hari';
  }

  /* ---------- Animasi angka ---------- */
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

  /* ---------- Pill grup ---------- */
  function renderPills(activeId) {
    if (!pillWrap) return;
    pillWrap.innerHTML = GROUP_ORDER.map(function (gid) {
      var g = DATA.groups[gid];
      if (!g) return '';
      var active = gid === activeId;
      return '<button type="button" class="group-pill' + (active ? ' active' : '') + '" data-id="' + gid + '" role="tab" aria-selected="' + active + '">' +
        '<span class="g-dot" style="--dot:' + g.dot + '"></span>' +
        '<span class="g-info"><strong>' + g.name + '</strong><small>' + g.agency + '</small></span>' +
        '</button>';
    }).join('');
  }

  /* ---------- Kartu statistik karier ---------- */
  function renderCards(gid) {
    if (!grid) return;
    var g = DATA.groups[gid];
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

    requestAnimationFrame(function () {
      runCounters(grid);
    });
  }

  /* ---------- Blok milestone (dipakai YT & Spotify) ---------- */
  function milestonesHTML(list) {
    if (!list || !list.length) return '';
    var items = list.map(function (m) {
      var info, pct, days;
      if (m.type === 'chase') {
        days = (m.chasedViews - m.chaserViews) / (m.chaserDaily - m.chasedDaily);
        pct = m.chaserViews / m.chasedViews * 100;
        info = '<strong>' + m.chaser + '</strong> <span>→ melampaui</span> <strong>' + m.chased + '</strong>' +
          ' <em>(' + fmtCompact(m.chasedViews) + ')</em>';
      } else {
        days = (m.goal - m.cur) / m.daily;
        pct = m.cur / m.goal * 100;
        info = '<strong>' + m.title + '</strong> <span>→ menembus</span> <em>' +
          fmtCompact(m.goal) + ' ' + (m.unit || 'views') + '</em>';
      }
      pct = Math.max(2, Math.min(100, pct));
      return '<div class="ms-item">' +
          '<div class="ms-info">' + info + '</div>' +
          '<div class="ms-meta">' +
            '<div class="ms-bar"><i style="--w:' + pct.toFixed(1) + '%"></i></div>' +
            '<span class="ms-days">' + etaText(days) + '</span>' +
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

  /* ---------- Panel YouTube Stats ---------- */
  function renderYT(gid) {
    if (!ytPanel) return;
    var g = DATA.groups[gid];
    var yt = g && g.yt;
    if (!yt || !yt.videos) { ytPanel.innerHTML = '<p class="panel-empty">Data YouTube belum tersedia.</p>'; return; }

    var counts = { mv: 0, pv: 0, dp: 0 };
    yt.videos.forEach(function (v) { if (counts[v.cat] !== undefined) counts[v.cat]++; });

    var chips = CATS.map(function (c) {
      var active = c.key === ytCat;
      return '<button type="button" class="cat-chip' + (active ? ' active' : '') + '" data-cat="' + c.key + '">' +
        c.label + ' <small>(' + counts[c.key] + ')</small></button>';
    }).join('');

    var rows = yt.videos
      .filter(function (v) { return v.cat === ytCat; })
      .sort(function (a, b) { return b.total - a.total; })
      .map(function (v, i) {
        return '<tr>' +
          '<td class="col-rank">' + (i + 1) + '</td>' +
          '<td class="vid-title">' + v.title + '</td>' +
          '<td class="vid-date">' + fmtDate(v.released) + '</td>' +
          '<td class="num vt-daily">+' + fmtFull(v.daily) + '</td>' +
          '<td class="num vt-total">' + fmtFull(v.total) + '</td>' +
        '</tr>';
      }).join('');

    var latest = yt.videos.slice()
      .sort(function (a, b) { return b.released.localeCompare(a.released); })
      .slice(0, 3)
      .map(function (v) {
        var badge = v.cat === 'mv' ? 'MV' : (v.cat === 'pv' ? 'PERF. VIDEO' : 'DANCE PRACTICE');
        var bcls = v.cat === 'mv' ? 'b-mv' : (v.cat === 'pv' ? 'b-pv' : 'b-dp');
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
        '<small>Kanal resmi ' + yt.handle + ' · ' + yt.videos.length + ' video dipantau (3 kategori resmi)</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
      '</div>' +
      '<div class="plat-grid">' +
        miniCard('subs', 'mi-subs', 'Subscriber', fmtFull(yt.subs.value), yt.subs.note, false) +
        miniCard('eye', 'mi-views', 'Total Views', fmtFull(yt.totalViews.value), yt.totalViews.note, false) +
        miniCard('film', 'mi-count', 'Video Dipantau', counts.mv + counts.pv + counts.dp, counts.mv + ' MV · ' + counts.pv + ' PV · ' + counts.dp + ' DP', false) +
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
          '<td class="vid-title">' + s.title + '</td>' +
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
    var cards = albums.map(function (a) {
      var trend = TREND_LABEL[a.trend] || 'Stabil';
      return '<article class="album-card">' +
          '<div class="album-top"><strong>' + a.name + '</strong>' +
          '<span class="trend ' + a.trend + '">' + trend + '</span></div>' +
          '<small>Rilis ' + fmtDate(a.released) + '</small>' +
          '<p class="album-total">' + fmtFull(a.total) + '</p>' +
          '<p class="album-daily">+' + fmtFull(a.daily) + ' / hari</p>' +
        '</article>';
    }).join('');
    return '<div class="album-grid">' + cards + '</div>';
  }

  function renderSP(gid) {
    if (!spPanel) return;
    var g = DATA.groups[gid];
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
        '<small>Profil artis Spotify · ' + sp.status.tracked + ' lagu dipantau</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
      '</div>' +
      '<div class="plat-grid">' +
        miniCard('subs', 'mi-fol', 'Pengikut', fmtFull(sp.followers.value), sp.followers.note, false) +
        miniCard('headphone', 'mi-month', 'Pendengar Bulanan', fmtFull(sp.monthly.value), sp.monthly.note, false) +
        miniCard('play', 'mi-stream', 'Total Streaming', fmtFull(sp.totalStreams.value), sp.totalStreams.dailyNote || '', false) +
        miniCard('pulse', 'mi-status', 'Status Lagu', sp.status.tracked, statusNote, false) +
      '</div>' +
      milestonesHTML(sp.milestones) +
      '<div class="sp-tabs" role="tablist" aria-label="Tampilan data Spotify">' + tabs + '</div>' +
      '<div class="sp-view">' + viewHTML + '</div>';
  }

  /* ---------- Interaksi ---------- */
  function renderAll(gid) {
    renderPills(gid);
    renderCards(gid);
    renderYT(gid);
    renderSP(gid);
    if (pillWrap) {
      pillWrap.querySelectorAll('.group-pill').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectGroup(btn.getAttribute('data-id'));
        });
      });
    }
  }

  function selectGroup(gid) {
    currentId = gid;
    renderAll(gid);
  }

  /* Delegasi klik: chip kategori YouTube & tab Spotify */
  if (ytPanel) {
    ytPanel.addEventListener('click', function (e) {
      var btn = e.target.closest('.cat-chip');
      if (!btn) return;
      ytCat = btn.getAttribute('data-cat') || 'mv';
      renderYT(currentId);
    });
  }

  if (spPanel) {
    spPanel.addEventListener('click', function (e) {
      var btn = e.target.closest('.sp-tab');
      if (!btn) return;
      spView = btn.getAttribute('data-view') || 'total';
      renderSP(currentId);
    });
  }

  /* ---------- Stempel waktu & sumber ---------- */
  var updatedEl = document.getElementById('statUpdated');
  if (updatedEl && DATA.updated) {
    updatedEl.textContent = 'Terakhir diperbarui: ' + DATA.updated;
  }
  var srcEl = document.getElementById('statSources');
  if (srcEl && DATA.sources) {
    srcEl.textContent = DATA.sources.join(' · ');
  }

  selectGroup(GROUP_ORDER[0]);

  /* Data live (js/live.js) berhasil diterapkan -> render ulang semua panel */
  document.addEventListener('kp:data', function () {
    if (currentId) selectGroup(currentId);
  });
})();

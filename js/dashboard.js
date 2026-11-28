/* ============================================================
   K-POP PULSE — js/dashboard.js
   Halaman Dashboard Live: kartu views live MV utama (dari
   window.KP_DATA.videos — bisa ditimpa js/live.js), ringkasan
   angka per grup, dan sorotan hari ini.
   ============================================================ */
(function () {
  'use strict';

  var D = window.KP_DATA;
  var U = window.KP_UTILS;
  if (!D || !U) return;

  var GROUP_ORDER = ['babymonster', 'treasure', 'hearts2hearts'];

  /* ---------- Kartu views live ---------- */
  function barScale(views) {
    return typeof views === 'number' && views > 0 ? Math.sqrt(views) : 0;
  }

  function renderMV() {
    var grid = document.getElementById('mvGrid');
    if (!grid) return;

    var videos = D.videos || [];
    var bars = videos.map(function (v) { return barScale(v.views || v.seedViews); });
    var maxBar = Math.max.apply(null, bars.concat([1]));

    grid.innerHTML = videos.map(function (v, i) {
      var gid = GROUP_ORDER[i] || 'babymonster';
      var g = D.groups[gid] || {};
      var views = typeof v.views === 'number' ? v.views : (v.seedViews || 0);
      var pct = bars[i] ? Math.max(6, Math.round(bars[i] / maxBar * 100)) : 6;
      var live = typeof v.views === 'number';
      return '<article class="mv-card" style="--dot:' + (g.dot || '#FF3E8E') + '; --i:' + i + '">' +
          '<div class="mv-head">' +
            '<span class="mv-rank">' + (i + 1) + '</span>' +
            '<span class="chip-live"><span class="live-dot"></span>' + (live ? 'LIVE' : 'SEED') + '</span>' +
          '</div>' +
          '<p class="mv-title">' + v.title + '</p>' +
          '<p class="mv-views">' + U.fmtViews(views) + '</p>' +
          '<p class="mv-sub">' + (live ? 'Views live via API publik' : 'Angka awal — menunggu data live') + '</p>' +
          '<div class="mv-bar"><i style="--w:' + pct + '%"></i></div>' +
        '</article>';
    }).join('');
  }

  /* ---------- Ringkasan per grup ---------- */
  function miniCard(icon, iconClass, label, value, note) {
    var I = U.ICONS;
    return '<div class="mini-card">' +
        '<span class="mini-icon ' + iconClass + '">' + I[icon] + '</span>' +
        '<div><small>' + label + '</small><strong>' + value + '</strong><em>' + note + '</em></div>' +
      '</div>';
  }

  function renderGroups() {
    var wrap = document.getElementById('dbGroups');
    if (!wrap) return;

    wrap.innerHTML = GROUP_ORDER.map(function (gid, gi) {
      var g = D.groups[gid];
      if (!g) return '';
      return '<article class="plat-panel" style="margin-bottom: 20px; animation-delay:' + (gi * 60) + 'ms">' +
          '<div class="plat-head">' +
            '<span class="plat-icon pi-yt" style="--dot:' + g.dot + '; background: linear-gradient(135deg, ' + g.dot + ', color-mix(in srgb, ' + g.dot + ' 55%, #111223));">' + U.ICONS.pulse + '</span>' +
            '<div class="plat-name"><strong>' + g.name + '</strong>' +
            '<small>' + g.agency + '</small></div>' +
            '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
          '</div>' +
          '<div class="plat-grid">' +
            miniCard('eye', 'mi-views', 'Total Views YouTube', U.fmtFull(g.stats.ytViews.value), g.stats.ytViews.note || '') +
            miniCard('subs', 'mi-subs', 'Subscriber', U.fmtFull(g.stats.ytSubs.value), g.stats.ytSubs.note || '') +
            miniCard('play', 'mi-stream', 'Total Streaming', U.fmtFull(g.stats.spotifyStreams.value), g.stats.spotifyStreams.note || '') +
            miniCard('headphone', 'mi-month', 'Pendengar Bulanan', U.fmtFull(g.stats.spotifyMonthly.value), g.stats.spotifyMonthly.note || '') +
          '</div>' +
          '<div class="db-actions">' +
            '<a class="btn-mini bm-pink" href="stats.html">Stats Karier ' + U.ICONS.arrow + '</a>' +
            '<a class="btn-mini bm-ghost" href="events.html">Jadwal ' + g.name + ' ' + U.ICONS.arrow + '</a>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  /* ---------- Sorotan hari ini ---------- */
  function renderSummary() {
    var grid = document.getElementById('dbSummary');
    if (!grid || !D.beranda || !D.beranda.summary) return;

    var CLS = ['yt', 'melon', 'spotify'];
    var ICON = {
      yt: U.ICONS.yt,
      melon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v10.55A4 4 0 1 0 16 17V7h4V3h-6Z" fill="currentColor"/></svg>',
      spotify: U.ICONS.spotify
    };
    var TREND = {
      yt: { cls: 'up', label: 'Naik' },
      melon: { cls: 'hot', label: 'Puncak' },
      spotify: { cls: 'up', label: 'Naik' }
    };

    grid.innerHTML = D.beranda.summary.map(function (s, i) {
      var cls = CLS[i % CLS.length];
      var t = TREND[cls];
      return '<article class="sum-card ' + cls + '">' +
          '<div class="sum-top">' +
            '<span class="sum-icon icon-' + cls + '">' + ICON[cls] + '</span>' +
            '<span class="sum-platform">' + (cls === 'yt' ? 'YouTube MV' : cls === 'melon' ? 'MelOn Chart' : 'Spotify') + '</span>' +
            '<span class="sum-trend ' + t.cls + '">' + t.label + '</span>' +
          '</div>' +
          '<h3>' + s.title + '</h3>' +
          '<p class="sum-num">' + s.num + ' <small>' + s.unit + '</small></p>' +
          '<p class="sum-note">' + s.note + '</p>' +
        '</article>';
    }).join('');
  }

  /* ---------- Meta hero ---------- */
  function renderMeta() {
    var el = document.getElementById('dbUpdated');
    if (el && D.updated) el.textContent = 'Terakhir diperbarui: ' + D.updated;
  }

  renderMeta();
  renderMV();
  renderGroups();
  renderSummary();

  /* Data live (stats.json / API views) masuk -> render ulang */
  document.addEventListener('kp:data', function () {
    renderMeta();
    renderMV();
    renderGroups();
    renderSummary();
  });
})();

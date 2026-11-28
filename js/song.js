/* ============================================================
   K-POP PULSE — js/song.js
   Halaman Detail Lagu (?g=<grup>&s=<slug>):
   - Stat box: total streaming, harian, pendengar MelOn,
     posisi chart Real-Time
   - Grafik pertumbuhan streaming (rentang 7/30/90/all)
   - Milestone streaming: tercapai + target berikutnya
   - Prediksi "melampaui" lagu se-artis
   - Versi & muncul juga: MV / PV / DP lagu yang sama,
     entri MelOn, album induk
   ============================================================ */
(function () {
  'use strict';

  var T = window.KP_TRACKER;
  var DATA = window.KP_DATA;
  if (!T || !DATA || !DATA.groups) return;

  var fmtFull = T.fmtFull;
  var fmtCompact = T.fmtCompact;
  var fmtDate = T.fmtDate;
  var fmtDateShort = T.fmtDateShort;
  var SHORT = T.SHORT;

  var ICONS = {
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    rocket: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15.5c5.5-3.5 7.5-7.5 7.6-11.6-4.1.1-8.1 2.1-11.6 7.6M12 15.5c-1.6-.5-3.5-2-4.9-4.9M12 15.5l-4.5 4.5M8.5 12c-2.8-.3-4.5.5-6 3 1.7.4 2.8.9 3.6 1.9M16.5 12c.3 2.8-.5 4.5-3 6-.4-1.7-.9-2.8-1.9-3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" stroke="currentColor" stroke-width="2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20.5S3.5 15.2 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 5.6-8.5 10.9-8.5 10.9Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 2.5V6M16 2.5V6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-8h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    melon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v10.55A4 4 0 1 0 16 17V7h4V3h-6Z" fill="currentColor"/></svg>',
    album: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/></svg>'
  };

  var RANGES = [
    { key: 7, label: 'Week' },
    { key: 30, label: 'Month' },
    { key: 90, label: '3 Bulan' },
    { key: 'all', label: 'All' }
  ];

  var range = 30;
  var chartInst = null;
  var currentSong = null;
  var currentGroup = null;
  var SP_COLOR = '#1DB954';

  var params = new URLSearchParams(window.location.search);
  var qg = (params.get('g') || 'babymonster').toLowerCase();
  var qs = (params.get('s') || '').toLowerCase();
  if (!DATA.groups[qg]) qg = 'babymonster';

  var elBadge = document.getElementById('shBadge');
  var elTitle = document.getElementById('shTitle');
  var elSub = document.getElementById('shSub');
  var elAlbum = document.getElementById('shAlbum');
  var elDaily = document.getElementById('shDaily');
  var elArtistLink = document.getElementById('shArtistLink');
  var elStats = document.getElementById('shStats');
  var elRanges = document.getElementById('shRanges');
  var elTooltip = document.getElementById('shTooltip');
  var elGrid = document.getElementById('shGrid');
  var elArtistBtn = document.getElementById('shArtistBtn');

  /* ---------- Resolve lagu ---------- */
  function resolve() {
    var g = DATA.groups[qg];
    if (!g) return { g: null, s: null };
    var s = qs ? T.findSong(g, qs) : null;
    if (!s) {
      /* fallback: lagu Spotify teratas grup */
      s = ((g.spotify && g.spotify.songs) || []).slice()
        .sort(function (a, b) { return b.total - a.total; })[0] || null;
    }
    return { g: g, s: s };
  }

  /* Entri MelOn dengan judul sama (jika ada) */
  function melonOf(g, title) {
    var list = (g.melon && g.melon.songs) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].title.toLowerCase() === String(title).toLowerCase()) return list[i];
    }
    return null;
  }

  /* Album induk (judul lagu/versi tampil di nama album — cocok longgar) */
  function albumOf(g, title) {
    var t = String(title).toLowerCase();
    var list = (g.spotify && g.spotify.albums) || [];
    for (var i = 0; i < list.length; i++) {
      var n = String(list[i].name).toLowerCase();
      if (t.indexOf(n) !== -1 || n.indexOf(t) !== -1) return list[i];
    }
    return null;
  }

  /* ---------- Render head ---------- */
  function renderHead(g, s) {
    elBadge.innerHTML = '<span class="pulse-dot"></span>Detail Lagu — Spotify';
    elTitle.textContent = s.title;
    elSub.textContent = g.name + ' · Streaming Spotify · ' + (g.agency || '');
    elAlbum.innerHTML = ICONS.album + ' Album: ' + (albumOf(g, s.title) ? albumOf(g, s.title).name : 'Single') +
      (melonOf(g, s.title) ? ' · MelOn Real-Time #' + (melonOf(g, s.title).latest || '—') : '');
    elDaily.innerHTML = ICONS.pulse + ' Harian +' + fmtFull(s.daily);
    elArtistLink.innerHTML =
      '<a class="as-chip" href="artist.html?artist=' + qg + '">' + g.name + '</a>' +
      '<a class="as-chip" href="artist.html?artist=' + qg + '#artistSpotify">Semua Lagu</a>' +
      '<a class="as-chip" target="_blank" rel="noopener" href="https://open.spotify.com/search/' + encodeURIComponent(g.name + ' ' + s.title) + '">Buka di Spotify ' + ICONS.arrow + '</a>';
    document.title = s.title + ' — ' + g.name + ' — K-POP PULSE';
    elArtistBtn.href = 'artist.html?artist=' + qg;
  }

  /* ---------- Stat boxes ---------- */
  function renderStats(g, s) {
    var melon = melonOf(g, s.title);
    var h = T.songMilestones(s).history;
    var avg7 = 0, i;
    var dl = h.daily;
    for (i = Math.max(0, dl.length - 7); i < dl.length; i++) avg7 += dl[i];
    avg7 = Math.round(avg7 / Math.min(7, dl.length));

    elStats.innerHTML =
      statBox(ICONS.eye, 'Total Streaming', fmtFull(s.total), 'Spotify kumulatif', 'vs-yt') +
      statBox(ICONS.pulse, 'Streaming Harian', '+' + fmtFull(s.daily), 'rata-rata 7 hari +' + fmtFull(avg7), 'vs-daily') +
      statBox(ICONS.melon, 'Pendengar MelOn', melon ? fmtFull(melon.listeners) : '—',
        melon ? 'Real-Time #' + melon.latest + ' · puncak #' + melon.peak : 'tidak masuk chart harian', 'vs-like') +
      statBox(ICONS.calendar, 'Peringkat Lagu', '#' + (rankOf(g, s.total)), 'dari ' + ((g.spotify && g.spotify.songs) || []).length + ' lagu se-artis (total streaming)', 'vs-age');
  }

  function rankOf(g, total) {
    var list = ((g.spotify && g.spotify.songs) || []).slice().sort(function (a, b) { return b.total - a.total; });
    for (var i = 0; i < list.length; i++) {
      if (list[i] === currentSong || list[i].total === total) return i + 1;
    }
    return '—';
  }

  function statBox(icon, label, value, note, cls) {
    return '<div class="vh-stat ' + cls + '">' +
      '<span class="vh-stat-icon">' + icon + '</span>' +
      '<div><small>' + label + '</small><strong>' + value + '</strong><em>' + note + '</em></div>' +
    '</div>';
  }

  /* ---------- Range tabs ---------- */
  function renderRanges() {
    elRanges.innerHTML = RANGES.map(function (r) {
      return '<button type="button" class="sp-tab' + (String(r.key) === String(range) ? ' active' : '') + '" data-range="' + r.key + '">' + r.label + '</button>';
    }).join('');
  }

  /* ---------- Chart ---------- */
  function renderChart(s) {
    var ms = T.songMilestones(s);
    var h = ms.history;
    var n = h.cum.length;
    var size = range === 'all' ? n : Math.min(range, n);
    var dates = h.dates.slice(n - size);
    var cum = h.cum.slice(n - size);

    if (chartInst) {
      chartInst = null;
    }
    chartInst = T.chart(document.getElementById('shCanvas'), {
      series: [
        { name: 'Streaming', color: SP_COLOR, data: cum }
      ],
      dates: dates,
      fill: true,
      onHover: function (i) {
        if (i < 0) { elTooltip.hidden = true; return; }
        var dayDelta = i === 0 ? cum[0] : cum[i] - cum[i - 1];
        elTooltip.innerHTML =
          '<b>' + fmtDateShort(dates[i]) + '</b>' +
          '<span class="tt-row"><i class="lg-sp"></i>Total <b>' + fmtFull(cum[i]) + '</b></span>' +
          '<span class="tt-row tt-delta"><i></i>Hari itu <b>+' + fmtFull(dayDelta) + '</b></span>';
        elTooltip.hidden = false;
        var pct = n <= 1 ? 0 : (i / (size - 1)) * 100;
        elTooltip.style.left = Math.max(0, Math.min(pct, 88)) + '%';
      }
    });
  }

  /* ---------- Grid bawah: milestone + prediksi + versi ---------- */
  function renderGrid(g, s) {
    var ms = T.songMilestones(s);
    var chase = T.songChase(s, g);
    var base = String(s.title).toLowerCase().trim();

    /* video resmi dengan judul lagu yang sama */
    var related = ((g.yt && g.yt.videos) || []).filter(function (x) {
      var t = x.title.toLowerCase();
      return t === base ||
        t.indexOf(base + ' ') === 0 ||
        t.indexOf(base + ' (') === 0 ||
        t.replace(/\s*\((m\/v|mv|music video)\)\s*$/i, '').trim() === base;
    }).sort(function (a, b) { return b.total - a.total; });

    /* panel milestone */
    var msHTML = '<div class="ms-panel vh-panel">' +
      '<p class="ms-title">' + ICONS.target + 'Milestone Streaming</p>' +
      (ms.target ?
        '<div class="vh-target">' +
          '<div class="vh-target-row"><span>Target berikutnya</span><b>' + fmtCompact(ms.target.step) + ' streaming</b></div>' +
          '<div class="ms-bar"><i style="--w:' + Math.min(100, (s.total / ms.target.step) * 100).toFixed(1) + '%"></i></div>' +
          '<div class="vh-target-meta"><span>Sisa <b>' + fmtFull(ms.target.remain) + '</b> streaming</span>' +
          '<span class="ms-days">±' + Math.max(1, Math.round(ms.target.days)) + ' hari lagi</span></div>' +
        '</div>' : '') +
      '<div class="vh-ms-list">' +
        ms.achieved.slice().reverse().map(function (m) {
          return '<div class="vh-ms-item"><span class="vh-ms-check">✓</span><b>' + fmtCompact(m.step) + '</b><span class="vh-ms-date">' + m.date + '</span></div>';
        }).join('') +
      '</div>' +
    '</div>';

    /* panel prediksi */
    var chaseHTML = '<div class="ms-panel vh-panel">' +
      '<p class="ms-title">' + ICONS.rocket + 'Prediksi Melampaui</p>' +
      (chase ?
        '<div class="vh-chase">' +
          '<p class="vh-chase-line"><b>' + s.title + '</b> diprediksi melampaui <b>' + chase.target.title + '</b> (' + fmtCompact(chase.target.total) + ') ' +
          'dalam <em class="vh-chase-days">' + (chase.overtaking ? '±' + Math.max(1, Math.round(chase.days)) + ' hari' : '— kecepatan belum cukup') + '</em>.</p>' +
          '<div class="vh-chase-stats">' +
            '<div><small>Selisih</small><b>' + fmtFull(chase.target.total - s.total) + '</b></div>' +
            '<div><small>Harian ini</small><b>+' + fmtFull(s.daily) + '</b></div>' +
            '<div><small>Target harian</small><b>+' + fmtFull(chase.target.daily) + '</b></div>' +
          '</div>' +
        '</div>' :
        '<p class="panel-empty">Belum ada target yang bisa dilewati — ini adalah lagu terdepan di katalog se-artis.</p>') +
    '</div>';

    /* panel versi & muncul juga */
    var relHTML = related.map(function (r) {
      var badge = T.CAT_BADGE[r.cat] || 'VIDEO';
      var bcls = r.cat === 'mv' ? 'b-mv' : (r.cat === 'pv' ? 'b-pv' : 'b-dp');
      return '<a class="vh-ver-item is-link" href="' + T.videoUrl(r) + '">' +
        '<span class="lc-badge ' + bcls + '">' + badge + '</span><b>' + r.title + '</b>' +
        '<span class="vid-date">' + fmtCompact(r.total) + ' views · +' + fmtFull(r.daily) + '/hari</span>' + ICONS.arrow + '</a>';
    }).join('');

    var melon = melonOf(g, s.title);
    var melonHTML = melon ?
      '<div class="vh-ver-item"><span class="lc-badge b-dp">MELON</span><b>Chart MelOn</b>' +
      '<span class="vid-date">' + fmtFull(melon.listeners) + ' pendengar/hari · puncak #' + melon.peak + '</span></div>' : '';

    var verHTML = '<div class="ms-panel vh-panel">' +
      '<p class="ms-title">' + ICONS.film + 'Versi &amp; Muncul Juga</p>' +
      (melonHTML ? '<div class="vh-ver-list">' + melonHTML + '</div>' : '') +
      (relHTML ? '<div class="vh-ver-list">' + relHTML + '</div>' :
        '<p class="panel-empty">Belum ada video resmi dengan judul lagu ini.</p>') +
    '</div>';

    elGrid.innerHTML = msHTML + chaseHTML + verHTML;
  }

  /* ---------- Render & interaksi ---------- */
  function renderAll() {
    var r = resolve();
    if (!r.g || !r.s) return;
    currentGroup = r.g;
    currentSong = r.s;
    renderHead(r.g, r.s);
    renderStats(r.g, r.s);
    renderRanges();
    renderChart(r.s);
    renderGrid(r.g, r.s);
  }

  renderAll();

  elRanges.addEventListener('click', function (e) {
    var btn = e.target.closest('.sp-tab');
    if (!btn) return;
    var val = btn.getAttribute('data-range');
    range = val === 'all' ? 'all' : parseInt(val, 10);
    renderRanges();
    if (currentSong) renderChart(currentSong);
  });

  document.addEventListener('kp:data', function () {
    renderAll();
  });
})();

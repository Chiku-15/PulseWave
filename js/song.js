/* ============================================================
   K-POP PULSE — js/song.js
   Halaman Detail Lagu (?g=<grup>&s=<slug>) — gaya tracker:
   - Thumbnail resmi (dari MV YouTube) + judul besar
   - Stat box: total streaming (+harian), peringkat (total &
     harian), pertumbuhan 7 hari vs 28 hari, pendengar MelOn
   - Grafik GANDA: kumulatif Spotify + kumulatif YouTube MV
     (Week / Month / Year / All)
   - Milestone streaming: target berikutnya + estimasi rentang
     bulan (rata-rata 7 hari vs 28 hari) + yang tercapai
   - Prediksi "melampaui" lagu se-artis
   - Semua versi: MV/PV resmi + versi tambahan + entri MelOn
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
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  var ICONS = {
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    rocket: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15.5c5.5-3.5 7.5-7.5 7.6-11.6-4.1.1-8.1 2.1-11.6 7.6M12 15.5c-1.6-.5-3.5-2-4.9-4.9M12 15.5l-4.5 4.5M8.5 12c-2.8-.3-4.5.5-6 3 1.7.4 2.8.9 3.6 1.9M16.5 12c.3 2.8-.5 4.5-3 6-.4-1.7-.9-2.8-1.9-3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" stroke="currentColor" stroke-width="2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14m6-6-6 6-6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20.5S3.5 15.2 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 5.6-8.5 10.9-8.5 10.9Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 2.5V6M16 2.5V6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-8h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    melon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v10.55A4 4 0 1 0 16 17V7h4V3h-6Z" fill="currentColor"/></svg>',
    album: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/></svg>'
  };

  var RANGES = [
    { key: 7, label: 'Week' },
    { key: 30, label: 'Month' },
    { key: 365, label: 'Year' },
    { key: 'all', label: 'All' }
  ];

  var range = 30;
  var currentSong = null;
  var currentGroup = null;
  var currentMv = null;
  var SP_COLOR = '#1DB954';
  var YT_COLOR = '#FF3E8E';

  var params = new URLSearchParams(window.location.search);
  var qg = (params.get('g') || 'babymonster').toLowerCase();
  var qs = (params.get('s') || '').toLowerCase();
  if (!DATA.groups[qg]) qg = 'babymonster';

  var elThumb = document.getElementById('shThumb');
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
      s = ((g.spotify && g.spotify.songs) || []).slice()
        .sort(function (a, b) { return b.total - a.total; })[0] || null;
    }
    return { g: g, s: s };
  }

  /* MV resmi dengan judul dasar sama (untuk thumbnail & kurva YT) */
  function mvOf(g, title) {
    var vids = (g.yt && g.yt.videos) || [];
    var t = String(title).toLowerCase().trim();
    var fallback = null;
    for (var i = 0; i < vids.length; i++) {
      var vt = vids[i].title.toLowerCase().trim();
      var base = vt.replace(/\s*\((m\/v|mv|music video)\)\s*$/i, '').trim();
      if (vt === t || base === t) {
        if (vids[i].cat === 'mv') return vids[i];
        if (!fallback && vids[i].id) fallback = vids[i];
      }
    }
    return fallback;
  }

  function melonOf(g, title) {
    var list = (g.melon && g.melon.songs) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].title.toLowerCase() === String(title).toLowerCase()) return list[i];
    }
    return null;
  }

  function albumOf(g, title) {
    var t = String(title).toLowerCase();
    var list = (g.spotify && g.spotify.albums) || [];
    for (var i = 0; i < list.length; i++) {
      var n = String(list[i].name).toLowerCase();
      if (t.indexOf(n) !== -1 || n.indexOf(t) !== -1) return list[i];
    }
    return null;
  }

  /* Lagu dengan tanggal rilis efektif: rilis MV > rilis album > default */
  function effSong(g, s) {
    var mv = mvOf(g, s.title);
    var alb = albumOf(g, s.title);
    var released = (mv && mv.released) || (alb && alb.released) || '2026-01-01';
    return {
      title: s.title, total: s.total || 0, daily: s.daily || 0,
      released: released, _g: qg
    };
  }

  function thumbHTML(mv, title) {
    if (mv && mv.id) {
      return '<img src="https://i.ytimg.com/vi/' + mv.id + '/hqdefault.jpg" alt="Thumbnail resmi ' + title + '" loading="lazy">';
    }
    var ini = (String(title).trim()[0] || '?').toUpperCase();
    return '<span class="thumb-fallback">' + ini + '</span>';
  }

  function avg(arr, n) {
    if (!arr.length) return 0;
    var slice = arr.slice(-n);
    var s = 0;
    slice.forEach(function (x) { s += x; });
    return s / slice.length;
  }

  /* "Des 2026 – Feb 2027" dari dua estimasi kecepatan (7 & 28 hari) —
     selalu diurutkan kronologis meski lagu sedang naik/turun */
  function etaRange(daysA, daysB) {
    function monthOf(d) {
      var dt = new Date(Date.now() + Math.max(0, d) * 86400000);
      return BULAN[dt.getMonth()] + ' ' + dt.getFullYear();
    }
    if (!isFinite(daysA) || daysA <= 0) return 'sangat dekat';
    if (!isFinite(daysB)) daysB = daysA;
    if (daysB < daysA) { var t = daysA; daysA = daysB; daysB = t; }
    var a = monthOf(daysA), b = monthOf(daysB);
    return a === b ? a : a + ' – ' + b;
  }

  function trendBadge(avg7, avg28) {
    if (!avg28) return '';
    var pct = Math.round((avg7 - avg28) / avg28 * 100);
    var up = pct >= 0;
    return '<span class="at-trend ' + (up ? 'up' : 'down') + '">' + (up ? ICONS.up : ICONS.down) +
      Math.abs(pct) + '% vs 28 hari</span>';
  }

  /* ---------- Render head ---------- */
  function renderHead(g, s, mv) {
    elThumb.innerHTML = thumbHTML(mv, s.title);
    elBadge.innerHTML = '<span class="pulse-dot"></span>Detail Lagu — ' + g.name;
    elTitle.textContent = s.title;
    elSub.textContent = g.name + ' · Streaming Spotify' + (mv ? ' + YouTube MV' : '') + ' · ' + (g.agency || '');
    var alb = albumOf(g, s.title);
    var melon = melonOf(g, s.title);
    elAlbum.innerHTML = ICONS.album + ' Album: ' + (alb ? alb.name : 'Single') +
      (melon ? ' · MelOn Real-Time #' + (melon.latest || '—') : '');
    elDaily.innerHTML = ICONS.pulse + ' Harian +' + fmtFull(s.daily);
    elArtistLink.innerHTML =
      '<a class="as-chip" href="artist.html?artist=' + qg + '">' + g.name + '</a>' +
      '<a class="as-chip" href="artist.html?artist=' + qg + '#artistSpotify">Semua Lagu</a>' +
      (mv ? '<a class="as-chip" href="' + T.videoUrl(mv) + '">Halaman MV</a>' : '') +
      '<a class="as-chip" target="_blank" rel="noopener" href="https://open.spotify.com/search/' + encodeURIComponent(g.name + ' ' + s.title) + '">Buka di Spotify ' + ICONS.arrow + '</a>';
    document.title = s.title + ' — ' + g.name + ' — K-POP PULSE';
    elArtistBtn.href = 'artist.html?artist=' + qg;
  }

  /* ---------- Stat boxes ---------- */
  function renderStats(g, s, h) {
    var melon = melonOf(g, s.title);
    var songs = (g.spotify && g.spotify.songs) || [];
    var byTotal = songs.slice().sort(function (a, b) { return b.total - a.total; });
    var byDaily = songs.slice().sort(function (a, b) { return b.daily - a.daily; });
    var rankTotal = '—', rankDaily = '—';
    for (var i = 0; i < byTotal.length; i++) { if (byTotal[i] === s) { rankTotal = i + 1; break; } }
    for (i = 0; i < byDaily.length; i++) { if (byDaily[i] === s) { rankDaily = i + 1; break; } }

    var avg7 = Math.round(avg(h.daily, 7));
    var avg28 = Math.round(avg(h.daily, 28));

    elStats.innerHTML =
      statBox(ICONS.eye, 'Total Streaming', fmtFull(s.total),
        '+' + fmtFull(s.daily) + '/hari · rata-rata 7 hari +' + fmtFull(avg7), 'vs-yt') +
      statBox(ICONS.calendar, 'Peringkat Lagu', '#' + rankTotal,
        'dari ' + songs.length + ' lagu se-artis · harian ke-' + rankDaily, 'vs-age') +
      statBox(ICONS.pulse, 'Pertumbuhan 7 Hari', '+' + fmtFull(avg7),
        'rata-rata harian minggu ini', 'vs-daily', trendBadge(avg7, avg28)) +
      statBox(ICONS.melon, 'Pendengar MelOn', melon ? fmtFull(melon.listeners) : '—',
        melon ? 'Real-Time #' + melon.latest + ' · puncak #' + melon.peak : 'tidak masuk chart harian', 'vs-like');
  }

  function statBox(icon, label, value, note, cls, extra) {
    return '<div class="vh-stat ' + cls + '">' +
      '<span class="vh-stat-icon">' + icon + '</span>' +
      '<div><small>' + label + '</small><strong>' + value + '</strong><em>' + note + '</em>' +
      (extra || '') + '</div>' +
    '</div>';
  }

  /* ---------- Range tabs ---------- */
  function renderRanges() {
    elRanges.innerHTML = RANGES.map(function (r) {
      return '<button type="button" class="sp-tab' + (String(r.key) === String(range) ? ' active' : '') + '" data-range="' + r.key + '">' + r.label + '</button>';
    }).join('');
  }

  /* ---------- Grafik ganda: Spotify + YouTube MV ---------- */
  function renderChart(g, s, mv) {
    var hSp = T.songMilestones(effSong(g, s)).history;
    var hYt = mv ? T.genHistory(mv) : null;

    /* kedua seri berakhir hari ini; jendela tampilan = `take` hari
       terakhir, seri yang lebih pendek diberi null di depan agar
       garisnya baru muncul sejak tanggal rilisnya */
    var n = Math.max(hSp.dates.length, hYt ? hYt.dates.length : 0);
    var take = range === 'all' ? n : Math.min(range, n);

    function slice(h) {
      var len = h.dates.length;
      var t = Math.min(take, len);
      var dates = h.dates.slice(len - t);
      var cum = h.cum.slice(len - t);
      var miss = take - t;
      for (var i = 0; i < miss; i++) { dates.unshift(null); cum.unshift(null); }
      return { dates: dates, cum: cum };
    }

    var sp = slice(hSp);
    var yt = slice(hYt);

    var series = [{ name: 'Spotify', color: SP_COLOR, data: sp.cum }];
    if (yt) series.push({ name: 'YouTube', color: YT_COLOR, data: yt.cum });

    /* label sumbu X: pakai seri dengan titik nyata terbanyak */
    var dates = sp.dates;
    if (yt) {
      var realYt = 0, realSp = 0, i;
      for (i = 0; i < take; i++) {
        if (yt.dates[i]) realYt++;
        if (sp.dates[i]) realSp++;
      }
      if (realYt > realSp) dates = yt.dates;
    }

    /* header rentang tanggal ala tracker: "23 Okt – 28 Nov 2026 · 38 hari" */
    var elRange2 = document.getElementById('shRange2');
    if (elRange2) {
      var firstD = null, lastD = null, k;
      for (k = 0; k < take; k++) {
        if (dates[k]) { if (firstD === null) firstD = dates[k]; lastD = dates[k]; }
      }
      if (firstD) {
        var yearTxt = firstD.getFullYear() !== lastD.getFullYear() ? ' ' + firstD.getFullYear() : '';
        var lastYear = ' ' + lastD.getFullYear();
        elRange2.innerHTML = '<b>' + firstD.getDate() + ' ' + BULAN[firstD.getMonth()] + yearTxt +
          ' – ' + lastD.getDate() + ' ' + BULAN[lastD.getMonth()] + lastYear + '</b> · ' +
          take + ' hari sejak rilis · <span class="rg-latest">TERBARU</span>';
        elRange2.hidden = false;
      } else {
        elRange2.hidden = true;
      }
    }

    T.chart(document.getElementById('shCanvas'), {
      series: series,
      dates: dates,
      fill: true,
      onHover: function (i) {
        if (i < 0) { elTooltip.hidden = true; return; }
        var d = (yt && yt.dates[i]) || sp.dates[i];
        var spVal = sp.cum[i];
        var spDelta = spVal != null && i > 0 && sp.cum[i - 1] != null ? spVal - sp.cum[i - 1] : (spVal != null ? spVal : null);
        var ytVal = yt ? yt.cum[i] : null;
        var ytDelta = ytVal != null && i > 0 && yt.cum[i - 1] != null ? ytVal - yt.cum[i - 1] : (ytVal != null ? ytVal : null);
        var html = '<b>' + (d ? fmtDateShort(d) : '—') + '</b>';
        if (yt) {
          html += '<span class="tt-row"><i class="lg-views"></i>YouTube <b>' + (ytVal == null ? 'belum rilis' : fmtFull(ytVal)) + '</b></span>' +
            '<span class="tt-row tt-delta"><i></i>Hari itu <b>' + (ytDelta == null ? '—' : '+' + fmtFull(ytDelta)) + '</b></span>';
        }
        html += '<span class="tt-row"><i class="lg-sp"></i>Spotify <b>' + (spVal == null ? 'belum dipantau' : fmtFull(spVal)) + '</b></span>' +
          '<span class="tt-row tt-delta"><i></i>Hari itu <b>' + (spDelta == null ? '—' : '+' + fmtFull(spDelta)) + '</b></span>';
        elTooltip.innerHTML = html;
        elTooltip.hidden = false;
        var pct = take <= 1 ? 0 : (i / (take - 1)) * 100;
        elTooltip.style.left = Math.max(0, Math.min(pct, 88)) + '%';
      }
    });
  }

  /* ---------- Grid bawah: milestone + prediksi + versi ---------- */
  function renderGrid(g, s) {
    var eff = effSong(g, s);
    var ms = T.songMilestones(eff);
    var chase = T.songChase(eff, g);
    var base = String(s.title).toLowerCase().trim();

    var h = ms.history;
    var avg7 = Math.max(1, Math.round(avg(h.daily, 7)));
    var avg28 = Math.max(1, Math.round(avg(h.daily, 28)));

    /* video resmi dengan judul lagu yang sama */
    var related = ((g.yt && g.yt.videos) || []).filter(function (x) {
      var t = x.title.toLowerCase();
      return t === base ||
        t.indexOf(base + ' ') === 0 ||
        t.indexOf(base + ' (') === 0 ||
        t.replace(/\s*\((m\/v|mv|music video)\)\s*$/i, '').trim() === base;
    }).sort(function (a, b) { return b.total - a.total; });

    /* panel milestone — estimasi rentang bulan ala tracker */
    var etaHTML = '';
    if (ms.target) {
      var fast = ms.target.remain / avg7;
      var slow = ms.target.remain / avg28;
      etaHTML = '<div class="vh-target-meta"><span>Sisa <b>' + fmtFull(ms.target.remain) + '</b> streaming</span>' +
        '<span class="ms-days">± ' + etaRange(fast, slow) + '</span></div>';
    }
    var msHTML = '<div class="ms-panel vh-panel">' +
      '<p class="ms-title">' + ICONS.target + 'Milestone Streaming</p>' +
      (ms.target ?
        '<div class="vh-target">' +
          '<div class="vh-target-row"><span>Target berikutnya</span><b>' + fmtCompact(ms.target.step) + ' streaming</b></div>' +
          '<div class="ms-bar"><i style="--w:' + Math.min(100, (s.total / ms.target.step) * 100).toFixed(1) + '%"></i></div>' +
          etaHTML +
        '</div>' : '') +
      '<div class="vh-ms-list">' +
        ms.achieved.slice().reverse().map(function (m) {
          return '<div class="vh-ms-item"><span class="vh-ms-check">✓</span><b>' + fmtCompact(m.step) + '</b><span class="vh-ms-date">' + m.date + '</span></div>';
        }).join('') +
      '</div>' +
    '</div>';

    /* panel prediksi melampaui */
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

    /* panel semua versi & muncul juga — dengan thumbnail resmi */
    function verRow(v) {
      var badge = T.CAT_BADGE[v.cat] || 'VIDEO';
      var bcls = v.cat === 'mv' ? 'b-mv' : (v.cat === 'pv' ? 'b-pv' : 'b-dp');
      var tmb = v.id ? '<img class="vid-thumb" loading="lazy" alt="" src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg">' : '';
      return '<a class="vh-ver-item is-link" href="' + T.videoUrl(v) + '">' + tmb +
        '<span class="lc-badge ' + bcls + '">' + badge + '</span><b>' + v.title + '</b>' +
        '<span class="vid-date">' + fmtCompact(v.total) + ' views · +' + fmtFull(v.daily) + '/hari</span>' + ICONS.arrow + '</a>';
    }

    var relHTML = related.map(verRow).join('');

    /* versi tambahan dari data MV (mis. Recording Version) */
    var mvMain = related.filter(function (x) { return x.cat === 'mv'; })[0];
    var altHTML = (mvMain && mvMain.versions || []).map(function (vr) {
      return '<div class="vh-ver-item">' +
        '<span class="lc-badge b-mv">VERSI</span><b>' + s.title + ' — ' + vr.label + '</b>' +
        '<span class="vid-date">' + fmtCompact(vr.total) + ' views · +' + fmtFull(vr.daily) + '/hari</span></div>';
    }).join('');

    var melon = melonOf(g, s.title);
    var melonHTML = melon ?
      '<div class="vh-ver-item"><span class="lc-badge b-dp">MELON</span><b>Chart MelOn</b>' +
      '<span class="vid-date">' + fmtFull(melon.listeners) + ' pendengar/hari · puncak #' + melon.peak + '</span></div>' : '';

    var verHTML = '<div class="ms-panel vh-panel">' +
      '<p class="ms-title">' + ICONS.film + 'Semua Versi &amp; Muncul Juga</p>' +
      (relHTML || altHTML || melonHTML ? '<div class="vh-ver-list">' + melonHTML + relHTML + altHTML + '</div>' :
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
    currentMv = mvOf(r.g, r.s.title);
    var eff = effSong(r.g, r.s);
    var h = T.songMilestones(eff).history;
    renderHead(r.g, r.s, currentMv);
    renderStats(r.g, r.s, h);
    renderRanges();
    renderChart(r.g, r.s, currentMv);
    renderGrid(r.g, r.s);
  }

  renderAll();

  elRanges.addEventListener('click', function (e) {
    var btn = e.target.closest('.sp-tab');
    if (!btn) return;
    var val = btn.getAttribute('data-range');
    range = val === 'all' ? 'all' : parseInt(val, 10);
    renderRanges();
    if (currentSong) renderChart(currentGroup, currentSong, currentMv);
  });

  document.addEventListener('kp:data', function () {
    renderAll();
  });
})();

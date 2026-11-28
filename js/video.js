/* ============================================================
   K-POP PULSE — js/video.js
   Halaman Detail Video (?g=<grup>&v=<slug>):
   - Stat box: total views, likes, harian, usia video
   - Grafik pertumbuhan views + likes (rentang 7/14/38/90/all)
   - Milestone: tercapai + target berikutnya
   - Prediksi "melampaui" video se-kategori
   - Versi & video terkait (lagu sama, kategori lain)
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
    pulse: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-8h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  var RANGES = [
    { key: 7, label: '7 Hari' },
    { key: 14, label: '14 Hari' },
    { key: 38, label: '38 Hari' },
    { key: 90, label: '90 Hari' },
    { key: 'all', label: 'Sejak Rilis' }
  ];

  var range = 38;
  var chartInst = null;
  var currentVideo = null;
  var currentGroup = null;

  var params = new URLSearchParams(window.location.search);
  var qg = (params.get('g') || 'babymonster').toLowerCase();
  var qv = (params.get('v') || '').toLowerCase();
  if (!DATA.groups[qg]) qg = 'babymonster';

  var elBadge = document.getElementById('vhBadge');
  var elTitle = document.getElementById('vhTitle');
  var elSub = document.getElementById('vhSub');
  var elReleased = document.getElementById('vhReleased');
  var elDaily = document.getElementById('vhDaily');
  var elArtistLink = document.getElementById('vhArtistLink');
  var elStats = document.getElementById('vhStats');
  var elRanges = document.getElementById('vhRanges');
  var elTooltip = document.getElementById('vhTooltip');
  var elGrid = document.getElementById('vhGrid');
  var elArtistBtn = document.getElementById('vhArtistBtn');

  /* ---------- Resolve video ---------- */
  function resolve() {
    var g = DATA.groups[qg];
    if (!g) return { g: null, v: null };
    var v = qv ? T.findVideo(g, qv) : null;
    if (!v) {
      /* fallback: video MV teratas grup */
      var mvs = (g.yt && g.yt.videos || []).filter(function (x) { return x.cat === 'mv'; })
        .sort(function (a, b) { return b.total - a.total; });
      v = mvs[0] || (g.yt && g.yt.videos ? g.yt.videos[0] : null);
    }
    return { g: g, v: v };
  }

  function baseSong(v) {
    var t = v.title;
    if (v.cat === 'pv') return t.replace(/ Performance Video$/i, '');
    if (v.cat === 'dp') return t.replace(/ Dance Practice$/i, '');
    if (v.cat === 'ms') return String(t).split(' — ')[0];
    return t;
  }

  /* ---------- Render head ---------- */
  function renderHead(g, v) {
    var badge = T.CAT_BADGE[v.cat] || 'VIDEO';
    elBadge.innerHTML = '<span class="pulse-dot"></span>Detail Video — ' + badge;
    elTitle.textContent = v.title;
    elSub.textContent = g.name + ' · ' + (T.CAT_LONG[v.cat] || 'Video') + (v.id ? ' · ID ' + v.id : '');
    elReleased.innerHTML = ICONS.calendar + ' Rilis ' + fmtDate(v.released);
    elDaily.innerHTML = ICONS.pulse + ' Harian +' + fmtFull(v.daily);
    elArtistLink.innerHTML =
      '<a class="as-chip" href="artist.html?artist=' + qg + '">' + g.name + '</a>' +
      '<a class="as-chip" href="stats.html#katalog">Katalog Lengkap</a>' +
      (v.id ? '<a class="as-chip" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + v.id + '">Tonton di YouTube ' + ICONS.arrow + '</a>' : '');
    document.title = v.title + ' — ' + g.name + ' — K-POP PULSE';
    elArtistBtn.href = 'artist.html?artist=' + qg;
  }

  /* ---------- Stat boxes ---------- */
  function renderStats(g, v) {
    var h = T.genHistory(v);
    var likeRatio = 0.0074;
    var likes = Math.round(v.total * likeRatio);
    var age = h.age;
    var avgDay = Math.round(v.total / Math.max(age, 1));

    elStats.innerHTML =
      statBox(ICONS.eye, 'Total Views', fmtFull(v.total), 'views kumulatif', 'vs-yt') +
      statBox(ICONS.heart, 'Likes (estimasi)', fmtFull(likes), '±' + (likeRatio * 100).toFixed(2) + '% dari views', 'vs-like') +
      statBox(ICONS.pulse, 'Rata-rata Harian', '+' + fmtFull(avgDay), 'terkini +' + fmtFull(v.daily) + '/hari', 'vs-daily') +
      statBox(ICONS.calendar, 'Usia Video', age + ' hari', 'sejak ' + fmtDate(v.released), 'vs-age');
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
  function renderChart(v) {
    var h = T.genHistory(v);
    var n = h.cum.length;
    var size = range === 'all' ? n : Math.min(range, n);
    var dates = h.dates.slice(n - size);
    var cum = h.cum.slice(n - size);
    var likes = h.likes.slice(n - size);

    if (chartInst) {
      chartInst = null;
    }
    chartInst = T.chart(document.getElementById('vhCanvas'), {
      series: [
        { name: 'Views', color: '#FF3E8E', data: cum },
        { name: 'Likes', color: '#8B5CF6', data: likes }
      ],
      dates: dates,
      fill: true,
      onHover: function (i) {
        if (i < 0) { elTooltip.hidden = true; return; }
        var dayDelta = i === 0 ? cum[0] : cum[i] - cum[i - 1];
        elTooltip.innerHTML =
          '<b>' + fmtDateShort(dates[i]) + '</b>' +
          '<span class="tt-row"><i class="lg-views"></i>Views <b>' + fmtFull(cum[i]) + '</b></span>' +
          '<span class="tt-row tt-delta"><i></i>Hari itu <b>+' + fmtFull(dayDelta) + '</b></span>' +
          '<span class="tt-row"><i class="lg-likes"></i>Likes <b>' + fmtFull(likes[i]) + '</b></span>';
        elTooltip.hidden = false;
        var pct = n <= 1 ? 0 : (i / (size - 1)) * 100;
        elTooltip.style.left = Math.max(0, Math.min(pct, 88)) + '%';
      }
    });
  }

  /* ---------- Grid bawah: milestone + prediksi + versi ---------- */
  function renderGrid(g, v) {
    var ms = T.videoMilestones(v);
    var chase = T.nextChase(v, g);
    var base = baseSong(v);
    var related = ((g.yt && g.yt.videos) || []).filter(function (x) {
      return x !== v && baseSong(x) === base;
    }).sort(function (a, b) { return b.total - a.total; });

    /* panel milestone */
    var msHTML = '<div class="ms-panel vh-panel">' +
      '<p class="ms-title">' + ICONS.target + 'Milestone Views</p>' +
      (ms.target ?
        '<div class="vh-target">' +
          '<div class="vh-target-row"><span>Target berikutnya</span><b>' + fmtCompact(ms.target.step) + ' views</b></div>' +
          '<div class="ms-bar"><i style="--w:' + Math.min(100, (v.total / ms.target.step) * 100).toFixed(1) + '%"></i></div>' +
          '<div class="vh-target-meta"><span>Sisa <b>' + fmtFull(ms.target.remain) + '</b> views</span>' +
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
          '<p class="vh-chase-line"><b>' + v.title + '</b> diprediksi melampaui <b>' + chase.target.title + '</b> (' + fmtCompact(chase.target.total) + ') ' +
          'dalam <em class="vh-chase-days">' + (chase.overtaking ? '±' + Math.max(1, Math.round(chase.days)) + ' hari' : '— kecepatan belum cukup') + '</em>.</p>' +
          '<div class="vh-chase-stats">' +
            '<div><small>Selisih</small><b>' + fmtFull(chase.target.total - v.total) + '</b></div>' +
            '<div><small>Harian ini</small><b>+' + fmtFull(v.daily) + '</b></div>' +
            '<div><small>Target harian</small><b>+' + fmtFull(chase.target.daily) + '</b></div>' +
          '</div>' +
        '</div>' :
        '<p class="panel-empty">Belum ada target yang bisa dilewati — ini adalah video terdepan di kategorinya.</p>') +
    '</div>';

    /* panel versi & terkait */
    var versions = (v.versions || []).map(function (ver) {
      return '<div class="vh-ver-item"><span class="lc-badge b-mv">' + (ver.label || 'Versi') + '</span><b>' + fmtFull(ver.total) + '</b><span class="vid-date">+' + fmtFull(ver.daily || 0) + '/hari</span></div>';
    }).join('');
    var relatedHTML = related.map(function (r) {
      var badge = T.CAT_BADGE[r.cat] || 'VIDEO';
      var bcls = r.cat === 'mv' ? 'b-mv' : (r.cat === 'pv' ? 'b-pv' : (r.cat === 'ms' ? 'b-ms' : 'b-dp'));
      return '<a class="vh-ver-item is-link" href="' + T.videoUrl(r) + '">' +
        '<span class="lc-badge ' + bcls + '">' + badge + '</span><b>' + r.title + '</b>' +
        '<span class="vid-date">' + fmtCompact(r.total) + ' views · +' + fmtFull(r.daily) + '/hari</span>' + ICONS.arrow + '</a>';
    }).join('');

    var verHTML = '<div class="ms-panel vh-panel">' +
      '<p class="ms-title">' + ICONS.film + 'Versi &amp; Muncul Juga</p>' +
      (versions ? '<div class="vh-ver-list">' + versions + '</div>' : '') +
      (relatedHTML ? '<div class="vh-ver-list">' + relatedHTML + '</div>' : '<p class="panel-empty">Belum ada versi lain dari lagu ini.</p>') +
    '</div>';

    elGrid.innerHTML = msHTML + chaseHTML + verHTML;
  }

  /* ---------- Render & interaksi ---------- */
  function renderAll() {
    var r = resolve();
    if (!r.g || !r.v) return;
    currentGroup = r.g;
    currentVideo = r.v;
    renderHead(r.g, r.v);
    renderStats(r.g, r.v);
    renderRanges();
    renderChart(r.v);
    renderGrid(r.g, r.v);
  }

  renderAll();

  elRanges.addEventListener('click', function (e) {
    var btn = e.target.closest('.sp-tab');
    if (!btn) return;
    var val = btn.getAttribute('data-range');
    range = val === 'all' ? 'all' : parseInt(val, 10);
    renderRanges();
    if (currentVideo) renderChart(currentVideo);
  });

  document.addEventListener('kp:data', function () {
    renderAll();
  });
})();

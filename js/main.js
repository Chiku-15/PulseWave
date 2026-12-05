/* ============================================================
   K-POP PULSE — js/main.js
   Interaksi halaman Beranda: menu, toast, animasi reveal,
   counter, dan chart dashboard.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Navbar scroll ---------- */
  var navbar = document.getElementById('navbar');
  if (navbar) {
    function onScroll() {
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Theme toggle (mode terang/gelap) ---------- */
  var themeBtn = document.getElementById('themeToggle');

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('kp-theme', t); } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0B0C16' : '#FAF6F3');
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* ---------- Menu mobile ---------- */
  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    function closeMenu() {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }

    hamburger.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = navLinks.classList.toggle('open');
      hamburger.classList.toggle('active', open);
      hamburger.setAttribute('aria-expanded', String(open));
    });

    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', function (e) {
      if (
        navLinks.classList.contains('open') &&
        !navLinks.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2600);
  }

  /* Halaman yang belum dibuat: tampilkan info "segera hadir" */
  document.querySelectorAll('a.soon').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var page = el.getAttribute('data-page') || 'Halaman ini';
      showToast('Halaman "' + page + '" segera hadir — pantau terus perkembangannya!');
    });
  });

  /* ---------- Pencarian (demo) ---------- */
  var searchForm = document.getElementById('searchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = document.getElementById('searchInput').value.trim();
      if (q) {
        showToast('Pencarian "' + q + '" segera tersedia di K-Pop Pulse.');
      } else {
        showToast('Ketik nama artis, MV, atau chart untuk mencari.');
      }
    });
  }

  /* ---------- Animasi reveal saat scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      el.classList.add('visible');
      var d = el.classList.contains('delay-2') ? 320 : el.classList.contains('delay-1') ? 160 : 0;
      setTimeout(function () {
        el.classList.remove('reveal', 'visible', 'delay-1', 'delay-2');
      }, 950 + d);
      io.unobserve(el);
    });
  }, { threshold: 0.15 });
  revealEls.forEach(function (el) { io.observe(el); });

  /* ---------- Counter angka ---------- */
  function fmt(n, dec) {
    return n.toLocaleString('id-ID', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    });
  }

  function animateCount(el) {
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1500;
    var t0 = performance.now();

    function tick(now) {
      /* Target dibaca tiap tick agar pembaruan data live di tengah
         animasi tetap diikuti sampai angka akhirnya benar */
      var target = parseFloat(el.getAttribute('data-target') || '0');
      var p = Math.min((now - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt(target * eased, dec) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  var countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      animateCount(entry.target);
      countIO.unobserve(entry.target);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.count').forEach(function (el) { countIO.observe(el); });

  /* ---------- Chart dashboard: garis tergambar ---------- */
  var dashCard = document.querySelector('.dash-card');
  var chartLine = document.querySelector('.chart-line');

  if (dashCard) {
    var dashIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        setTimeout(function () {
          dashCard.classList.add('drawn');
          if (chartLine) {
            var len = chartLine.getTotalLength();
            chartLine.style.strokeDasharray = len;
            chartLine.style.strokeDashoffset = len;
            requestAnimationFrame(function () {
              chartLine.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(0.3, 0.7, 0.3, 1)';
              chartLine.style.strokeDashoffset = '0';
            });
          }
        }, 250);
        dashIO.disconnect();
      });
    }, { threshold: 0.3 });
    dashIO.observe(dashCard);
  }

  /* ---------- Tahun footer otomatis ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Isi kartu Beranda dari js/data.js ---------- */
  function fmtViews(n) {
    return (n / 1e6).toLocaleString('id-ID', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }) + ' jt';
  }

  function fillBeranda() {
    var D = window.KP_DATA;
    if (!D || !D.beranda) return;
    var b = D.beranda;

    /* Bar diskalakan akar-kuadrat agar MV ber-views kecil tetap terlihat */
    var bars = b.trend.map(function (t) {
      return typeof t.views === 'number' && t.views > 0 ? Math.sqrt(t.views) : 0;
    });
    var maxBar = Math.max.apply(null, bars.concat([1]));

    /* Angka besar hero mengikuti views live (diperbarui saat data baru masuk) */
    var dashBig = document.getElementById('dashBig');
    var trend0 = b.trend[0];
    if (dashBig && trend0 && typeof trend0.views === 'number') {
      dashBig.setAttribute('data-target', (trend0.views / 1e6).toFixed(1));
      dashBig.textContent = fmtViews(trend0.views);
    }

    b.trend.forEach(function (t, i) {
      var n = i + 1;
      var title = document.getElementById('trend' + n);
      var delta = document.getElementById('tdelta' + n);
      var bar = document.getElementById('tbar' + n);
      if (title) title.textContent = t.title;
      if (delta && typeof t.views === 'number') {
        delta.textContent = fmtViews(t.views);
      } else if (delta && t.delta) {
        delta.textContent = t.delta;
      }
      if (bar) {
        var pct = bars[i] ? Math.round((bars[i] / maxBar) * 100) : 8;
        bar.style.setProperty('--w', pct + '%');
      }
    });

    var ms = document.getElementById('milestoneText');
    if (ms && b.milestone) ms.textContent = b.milestone;

    if (b.melonChip) {
      var mBig = document.getElementById('melonBig');
      var mSmall = document.getElementById('melonSmall');
      if (mBig) mBig.textContent = b.melonChip.big;
      if (mSmall) mSmall.textContent = b.melonChip.small;
    }
    if (b.spotifyChip) {
      var sBig = document.getElementById('spotifyBig');
      var sSmall = document.getElementById('spotifySmall');
      if (sBig) sBig.textContent = b.spotifyChip.big;
      if (sSmall) sSmall.textContent = b.spotifyChip.small;
    }

    /* ---------- Kartu "Ringkasan Data Tahun Ini" ----------
       Tiap platform menampilkan 3 artis sekaligus (bukan satu
       lagu pemenang saja):
       1. YouTube  -> total views seluruh MV resmi per artis
       2. MelOn    -> pendengar harian gabungan seluruh lagu
       3. Spotify  -> total streaming seluruh lagu per artis
       Urutan otomatis dari terbesar; juara 1 diberi mahkota.   */
    function fmtCompact(n) {
      if (n >= 1e9) return (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' M';
      if (n >= 1e6) return (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
      if (n >= 1e3) return (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' rb';
      return String(Math.round(n));
    }

    var SHORT = { babymonster: 'BM', treasure: 'TR', hearts2hearts: 'H2H' };

    function sumRows(build) {
      var rows = [];
      Object.keys(D.groups || {}).forEach(function (gid) {
        var g = D.groups[gid];
        var r = build(gid, g);
        if (r) {
          r.gid = gid;
          rows.push(r);
        }
      });
      rows.sort(function (a, b) { return b.main - a.main; });
      return rows;
    }

    function sumListHTML(rows, mainLabel) {
      return rows.map(function (r, i) {
        var rank = i === 0 ? '<span class="sum-rank is-crown">1</span>'
                           : '<span class="sum-rank">' + (i + 1) + '</span>';
        return '<a class="sum-row' + (i === 0 ? ' is-top' : '') + '" href="artist.html?artist=' + r.gid + '">' +
            rank +
            '<span class="sum-ava" style="--dot:' + r.dot + '">' + (SHORT[r.gid] || '') + '</span>' +
            '<span class="sum-info"><b>' + r.name + '</b><small>' + r.sub + '</small></span>' +
            '<span class="sum-val"><strong>' + fmtCompact(r.main) + '</strong><small>' + mainLabel + '</small></span>' +
          '</a>';
      }).join('');
    }

    /* YouTube: jumlahkan seluruh MV + catat MV terbesar sebagai sub-teks */
    var ytRows = sumRows(function (gid, g) {
      var best = null, total = 0;
      (g.yt && g.yt.videos || []).forEach(function (v) {
        if (v.cat !== 'mv') return;
        total += v.total || 0;
        if (!best || v.total > best.total) best = v;
      });
      if (!best) return null;
      return { name: g.name, dot: g.dot, main: total, sub: 'MV teratas: ' + best.title + ' (' + fmtCompact(best.total) + ')' };
    });

    /* MelOn: TOTAL STREAMING kumulatif per artis (angka utama, sama
       seperti kartu Spotify). Pertumbuhan harian dipakai sebagai
       sub-teks "+X streaming/hari". Lagu teratas disebut sebagai konteks. */
    var melonRows = sumRows(function (gid, g) {
      var total = 0, daily = 0, top = null;
      (g.melon && g.melon.songs || []).forEach(function (s) {
        total += s.total || 0;
        daily += Math.round((s.listeners || 0) * 3.05);
        if (!top || (s.total || 0) > (top.total || 0)) top = s;
      });
      if (!total && !top) return null;
      return { name: g.name, dot: g.dot, main: total,
               sub: (top ? 'Lagu teratas: ' + top.title + ' — ' + fmtCompact(top.total || 0) + ' streaming · ' : '') +
                    '+' + fmtCompact(daily) + ' streaming per hari' };
    });

    /* Spotify: jumlahkan seluruh lagu + pertumbuhan harian gabungan */
    var spRows = sumRows(function (gid, g) {
      var total = 0, daily = 0;
      (g.spotify && g.spotify.songs || []).forEach(function (s) {
        total += s.total || 0;
        daily += s.daily || 0;
      });
      if (!total) return null;
      return { name: g.name, dot: g.dot, main: total, sub: '+' + fmtCompact(daily) + ' streaming per hari' };
    });

    var l1 = document.getElementById('sumList1');
    var l2 = document.getElementById('sumList2');
    var l3 = document.getElementById('sumList3');
    if (l1 && ytRows.length) l1.innerHTML = sumListHTML(ytRows, 'total views');
    if (l2 && melonRows.length) l2.innerHTML = sumListHTML(melonRows, 'total streaming');
    if (l3 && spRows.length) l3.innerHTML = sumListHTML(spRows, 'total streaming');
  }

  fillBeranda();

  /* ============================================================
     Grafik Total 3 Platform di Beranda (seperti Total Chart di
     halaman Stats): kurva kumulatif gabungan ketiga artis untuk
     YouTube, Spotify, dan MelOn — lengkap dengan rentang waktu
     (langsung ALL saat dibuka) dan tooltip angka "total (+harian)".
     ============================================================ */
  (function () {
    var T = window.KP_TRACKER;
    var D = window.KP_DATA;
    var elCanvas = document.getElementById('homeCanvas');
    var elTip = document.getElementById('homeTooltip');
    var elRanges = document.getElementById('homeRanges');
    if (!T || !D || !elCanvas || !elTip || !elRanges) return;

    var fmtFull = T.fmtFull;
    var fmtCompact = T.fmtCompact;
    var sgnDelta = T.sgnDelta;
    var fmtDateShort = T.fmtDateShort;

    /* Beranda: tanpa filter waktu — grafik selalu rentang penuh.
       Tombol Week/Month/Year dihapus, hanya ALL yang tersedia. */
    var RANGES = [
      { key: 'all', label: 'ALL', size: 'all' }
    ];
    var homeRange = 'all';
    var cache = null;

    function melonDailyOf(s) { return Math.round((s.listeners || 0) * 3.05); }

    function buildSeries() {
      var vids = [], songs = [], melons = [];
      Object.keys(D.groups || {}).forEach(function (gid) {
        var g = D.groups[gid];
        (g.yt && g.yt.videos || []).forEach(function (v) {
          vids.push({ title: v.title, released: v.released, total: v.total, daily: v.daily, cat: v.cat });
        });
        (g.spotify && g.spotify.songs || []).forEach(function (s) {
          songs.push({ title: s.title, released: s.released, total: s.total, daily: s.daily });
        });
        (g.melon && g.melon.songs || []).forEach(function (s) {
          melons.push({ title: s.title, released: s.released, total: s.total || 0, daily: melonDailyOf(s) });
        });
      });
      var sYt = T.aggSeries(vids, '2023-11-01', 'all');
      var sSp = T.aggSeries(songs, '2024-01-01', 'all');
      var sMe = T.aggSeries(melons, '2023-11-01', 'all');

      /* potong ketiga kurva ke rentang tanggal yang sama */
      var parts = [sYt, sSp, sMe].filter(function (s) { return s && s.dates && s.dates.length; });
      if (!parts.length) return null;
      var start = parts.map(function (s) { return s.dates[0].getTime(); })
        .sort(function (x, y) { return y - x; })[0];
      function cut(s) {
        if (!s || !s.dates) return { dates: [], cum: [], daily: [] };
        var off = 0;
        while (off < s.dates.length && s.dates[off].getTime() < start) off++;
        return { dates: s.dates.slice(off), cum: s.cum.slice(off), daily: s.daily.slice(off) };
      }
      var y = cut(sYt), s = cut(sSp), m = cut(sMe);
      var n = Math.min(y.cum.length, s.cum.length, m.cum.length);
      if (!n) return null;
      function trim(x) {
        return { dates: x.dates.slice(0, n), cum: x.cum.slice(0, n), daily: x.daily.slice(0, n) };
      }
      return { yt: trim(y), sp: trim(s), melon: trim(m), n: n };
    }

    function slice(series, size) {
      var n = series.dates.length;
      var len = size === 'all' ? n : Math.min(size, n);
      return {
        dates: series.dates.slice(n - len),
        cum: series.cum.slice(n - len),
        daily: series.daily.slice(n - len)
      };
    }

    function deltaAt(series, i) {
      var v = series.cum[i];
      if (v == null) return null;
      if (i > 0 && series.cum[i - 1] != null) return v - series.cum[i - 1];
      return series.daily[i] != null ? series.daily[i] : 0;
    }

    function renderRanges() {
      elRanges.innerHTML = RANGES.map(function (r) {
        return '<button type="button" class="sp-tab' + (r.key === homeRange ? ' active' : '') + '" data-range="' + r.key + '">' + r.label + '</button>';
      }).join('');
    }

    function renderChart() {
      if (!cache) cache = buildSeries();
      if (!cache) return;
      var r = RANGES.filter(function (x) { return x.key === homeRange; })[0] || RANGES[3];
      var y = slice(cache.yt, r.size);
      var s = slice(cache.sp, r.size);
      var m = slice(cache.melon, r.size);
      var n = y.dates.length;
      if (!n) return;

      T.chart(elCanvas, {
        series: [
          { name: 'YouTube', color: '#FF3E8E', data: y.cum },
          { name: 'Spotify', color: '#1DB954', data: s.cum },
          { name: 'MelOn', color: '#FFB020', data: m.cum }
        ],
        dates: y.dates,
        fill: true,
        onHover: function (i) {
          if (i < 0) { elTip.hidden = true; return; }
          var d = y.dates[i] || s.dates[i] || m.dates[i];
          var yd = deltaAt(y, i) || 0;
          var sd = deltaAt(s, i);
          var md = deltaAt(m, i);
          elTip.innerHTML =
            '<b>' + (d ? fmtDateShort(d) : '—') + '</b>' +
            '<span class="tt-row"><i class="lg-views"></i>YouTube <b>' + fmtFull(y.cum[i]) +
              '</b> <small>(' + sgnDelta(yd) + ')</small></span>' +
            '<span class="tt-row"><i class="lg-sp"></i>Spotify <b>' + (s.cum[i] == null ? '—' : fmtFull(s.cum[i])) +
              '</b> <small>' + (sd == null ? '' : '(' + sgnDelta(sd) + ')') + '</small></span>' +
            '<span class="tt-row"><i class="lg-melon"></i>MelOn <b>' + (m.cum[i] == null ? '—' : fmtFull(m.cum[i])) +
              '</b> <small>' + (md == null ? '' : '(' + sgnDelta(md) + ')') + '</small></span>';
          elTip.hidden = false;
          /* Tooltip diletakkan di BAWAH grafik agar kurva tetap terlihat */
          T.placeTooltip(elTip, n <= 1 ? 0 : (i / (n - 1)) * 100);
        }
      });
    }

    renderRanges();
    renderChart();

    elRanges.addEventListener('click', function (e) {
      var btn = e.target.closest('.sp-tab');
      if (!btn) return;
      homeRange = btn.getAttribute('data-range') || 'all';
      renderRanges();
      renderChart();
    });

    /* data live masuk -> kurva ikut menyegarkan */
    document.addEventListener('kp:data', function () {
      cache = null;
      renderChart();
    });
  })();

  /* Data live (js/live.js) berhasil diterapkan -> render ulang kartu */
  document.addEventListener('kp:data', function () {
    fillBeranda();
  });
})();

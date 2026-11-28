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
       Dihitung otomatis dari data grup (bukan teks statis):
       1. YouTube MV dengan views terbanyak
       2. Lagu MelOn dengan pendengar harian terbanyak
       3. Lagu Spotify yang paling banyak didengar          */
    function fmtCompact(n) {
      if (n >= 1e9) return (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' M';
      if (n >= 1e6) return (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
      if (n >= 1e3) return (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' rb';
      return String(Math.round(n));
    }

    var best = { mv: null, melon: null, sp: null };
    Object.keys(D.groups || {}).forEach(function (gid) {
      var g = D.groups[gid];
      (g.yt && g.yt.videos || []).forEach(function (v) {
        if (v.cat === 'mv' && (!best.mv || v.total > best.mv.total)) {
          best.mv = { title: g.name + ' — ' + v.title, total: v.total, daily: v.daily };
        }
      });
      ((g.melon && g.melon.songs) || []).forEach(function (s) {
        if (!best.melon || s.listeners > best.melon.listeners) {
          best.melon = { title: g.name + ' — ' + s.title, listeners: s.listeners, latest: s.latest };
        }
      });
      ((g.spotify && g.spotify.songs) || []).forEach(function (s) {
        if (!best.sp || s.daily > best.sp.daily) {
          best.sp = { title: g.name + ' — ' + s.title, daily: s.daily, total: s.total };
        }
      });
    });

    var summaryCards = [
      best.mv ? {
        title: best.mv.title,
        num: fmtCompact(best.mv.total),
        unit: 'total views — MV terbanyak',
        note: 'MV dengan views terbanyak di katalog ketiga artis — masih +' + fmtCompact(best.mv.daily) + ' views per hari di 2026.'
      } : null,
      best.melon ? {
        title: best.melon.title,
        num: fmtCompact(best.melon.listeners),
        unit: 'pendengar per hari — terbanyak di MelOn',
        note: 'Posisi Real-Time #' + best.melon.latest + ' hari ini — lagu dengan pendengar harian terbanyak tahun ini.'
      } : null,
      best.sp ? {
        title: best.sp.title,
        num: '+' + fmtCompact(best.sp.daily),
        unit: 'streaming per hari — terbanyak di Spotify',
        note: 'Total ' + fmtCompact(best.sp.total) + ' streaming — lagu yang paling banyak didengar di Spotify tahun ini.'
      } : null
    ];

    /* Fallback ke data statis bila komputasi tidak tersedia */
    var summaryData = summaryCards.filter(Boolean);
    if (!summaryData.length && Array.isArray(b.summary)) summaryData = b.summary;

    summaryData.forEach(function (s, i) {
      var n = i + 1;
      var title = document.getElementById('sumTitle' + n);
      var num = document.getElementById('sumNum' + n);
      var unit = document.getElementById('sumUnit' + n);
      var note = document.getElementById('sumNote' + n);
      if (title) title.textContent = s.title;
      if (num) num.textContent = s.num;
      if (unit) unit.textContent = s.unit;
      if (note) note.textContent = s.note;
    });
  }

  fillBeranda();

  /* Data live (js/live.js) berhasil diterapkan -> render ulang kartu */
  document.addEventListener('kp:data', function () {
    fillBeranda();
  });
})();

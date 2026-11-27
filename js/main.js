/* ============================================================
   K-POP PULSE — js/main.js
   Interaksi halaman Beranda: menu, toast, animasi reveal,
   counter, dan chart dashboard.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Navbar scroll ---------- */
  var navbar = document.getElementById('navbar');
  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('navLinks');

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
  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = document.getElementById('searchInput').value.trim();
    if (q) {
      showToast('Pencarian "' + q + '" segera tersedia di K-Pop Pulse.');
    } else {
      showToast('Ketik nama artis, MV, atau chart untuk mencari.');
    }
  });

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
    var target = parseFloat(el.getAttribute('data-target') || '0');
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1500;
    var t0 = performance.now();

    function tick(now) {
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
})();

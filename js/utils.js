/* ============================================================
   K-POP PULSE — js/utils.js
   Helper bersama untuk halaman Events / Performance /
   Milestones / Dashboard: format angka & tanggal, status
   event, countdown, animasi angka, dan ikon SVG.
   ============================================================ */
(function () {
  'use strict';

  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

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

  /* Delta harian bertanda untuk tooltip grafik: "+12 rb" / "-3,1 jt".
     Tanda mengikuti nilai — sebelumnya tooltip selalu menampilkan "+"
     walau selisihnya negatif. */
  function sgnDelta(n) {
    return (n >= 0 ? '+' : '-') + fmtCompact(Math.abs(n));
  }

  function fmtViews(n) {
    return (n / 1e6).toLocaleString('id-ID', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }) + ' jt';
  }

  function fmtDate(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || '—';
    return parseInt(p[2], 10) + ' ' + BULAN[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }

  /* Waktu event: pakai dt (ISO lengkap) bila ada, kalau tidak
     pakai jam 00:00 KST pada tanggal tersebut */
  function eventDateTime(e) {
    if (e.dt) return new Date(e.dt);
    var d = String(e.date || '').split('-');
    if (d.length !== 3) return new Date(e.date);
    return new Date(d[0] + '-' + d[1] + '-' + d[2] + 'T00:00:00+09:00');
  }

  /* Status: 'done' (lewat >12 jam), 'live' (hari-H), 'soon' (belum) */
  function eventStatus(e, now) {
    var t = eventDateTime(e).getTime();
    if (isNaN(t)) return 'soon';
    var n = now ? now.getTime() : Date.now();
    if (n >= t + 12 * 3600 * 1000) return 'done';
    if (n >= t) return 'live';
    return 'soon';
  }

  function daysLeft(e, now) {
    var t = eventDateTime(e).getTime();
    if (isNaN(t)) return null;
    var n = now ? now.getTime() : Date.now();
    return Math.ceil((t - n) / 86400000);
  }

  function etaText(days) {
    if (days === null || !isFinite(days)) return '—';
    if (days < 0) return 'Selesai';
    if (days === 0) return 'Hari ini';
    if (days === 1) return 'Besok';
    return days + ' hari lagi';
  }

  /* ---------- Animasi angka ---------- */
  function animateValue(el, target) {
    var dur = 1300;
    var t0 = performance.now();
    function tick(now) {
      var p = Math.min((now - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmtFull(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function runCounters(scope) {
    if (!scope) return;
    scope.querySelectorAll('[data-count]').forEach(function (el) {
      animateValue(el, parseFloat(el.getAttribute('data-count')) || 0);
    });
  }

  /* ---------- Ikon ---------- */
  var ICONS = {
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.73 12l-6.18 3.57z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.48-.12-.48.12-1.021.48-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.018.419 1.56-.299.421-1.02.599-1.499.3z"/></svg>',
    subs: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>',
    headphone: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 14a8 8 0 0 1 16 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="3" y="13.5" width="4.5" height="7" rx="2" stroke="currentColor" stroke-width="2"/><rect x="16.5" y="13.5" width="4.5" height="7" rx="2" stroke="currentColor" stroke-width="2"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 2.5V6M16 2.5V6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s-6.5-5.4-6.5-10.3a6.5 6.5 0 1 1 13 0C18.5 15.6 12 21 12 21Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10.5" r="2.3" stroke="currentColor" stroke-width="2"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11" rx="3" stroke="currentColor" stroke-width="2"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 9V6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5V9a3 3 0 0 0 0 6v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V15a3 3 0 0 0 0-6Z" stroke="currentColor" stroke-width="2"/><path d="M14 5v14" stroke="currentColor" stroke-width="2" stroke-dasharray="2.5 2.5"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 18.5V6l11-2v12.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18.5" r="2.5" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="16.5" r="2.5" stroke="currentColor" stroke-width="2"/></svg>',
    tv: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="4" width="19" height="13" rx="3" stroke="currentColor" stroke-width="2"/><path d="M8.5 20.5h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20.5S3.5 15.2 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 5.6-8.5 10.9-8.5 10.9Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    rocket: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15.5c5.5-3.5 7.5-7.5 7.6-11.6-4.1.1-8.1 2.1-11.6 7.6M12 15.5c-1.6-.5-3.5-2-4.9-4.9M12 15.5l-4.5 4.5M8.5 12c-2.8-.3-4.5.5-6 3 1.7.4 2.8.9 3.6 1.9M16.5 12c.3 2.8-.5 4.5-3 6-.4-1.7-.9-2.8-1.9-3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" stroke="currentColor" stroke-width="2"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M10 8.5v7l6-3.5-6-3.5Z" fill="currentColor"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-8h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  window.KP_UTILS = {
    BULAN: BULAN,
    fmtFull: fmtFull,
    fmtCompact: fmtCompact,
    sgnDelta: sgnDelta,
    fmtViews: fmtViews,
    fmtDate: fmtDate,
    eventDateTime: eventDateTime,
    eventStatus: eventStatus,
    daysLeft: daysLeft,
    etaText: etaText,
    animateValue: animateValue,
    runCounters: runCounters,
    ICONS: ICONS
  };
})();

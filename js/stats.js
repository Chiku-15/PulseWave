/* ============================================================
   K-POP PULSE — js/stats.js
   Halaman Stats Karier: merender kartu statistik dari
   window.KP_DATA (js/data.js) sesuai grup yang dipilih.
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
    medal: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="9" r="5" stroke="currentColor" stroke-width="2"/><path d="m8.5 13.5-1.5 7 5-2.6 5 2.6-1.5-7" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m10 9 1.5 1.5L14.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  var pillWrap = document.getElementById('groupPills');
  var grid = document.getElementById('statsGrid');
  var currentId = null;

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

  /* ---------- Kartu statistik ---------- */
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
      grid.querySelectorAll('.count').forEach(function (el) {
        animateValue(el, parseFloat(el.getAttribute('data-target')) || 0);
      });
    });
  }

  /* ---------- Interaksi ---------- */
  function selectGroup(gid) {
    currentId = gid;
    renderPills(gid);
    renderCards(gid);
    if (pillWrap) {
      pillWrap.querySelectorAll('.group-pill').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectGroup(btn.getAttribute('data-id'));
        });
      });
    }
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

  /* Data live (js/live.js) berhasil diterapkan -> render ulang kartu aktif */
  document.addEventListener('kp:data', function () {
    if (currentId) selectGroup(currentId);
  });
})();

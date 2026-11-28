/* ============================================================
   K-POP PULSE — js/milestones.js
   Halaman Milestones: estimasi milestone YouTube & Spotify
   per grup (bar progres + ETA) dan sorotan prestasi karier.
   Data dari window.KP_DATA (groups.*.yt/spotify.milestones
   + achievements) — js/data.js.
   ============================================================ */
(function () {
  'use strict';

  var D = window.KP_DATA;
  var U = window.KP_UTILS;
  if (!D || !D.groups || !U) return;

  var GROUP_ORDER = ['babymonster', 'treasure', 'hearts2hearts'];
  var FULL_MONTH = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  function fmtDateLong(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || '';
    return parseInt(p[2], 10) + ' ' + FULL_MONTH[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }

  function miniCard(icon, iconClass, label, value, note) {
    var I = U.ICONS;
    return '<div class="mini-card">' +
        '<span class="mini-icon ' + iconClass + '">' + I[icon] + '</span>' +
        '<div><small>' + label + '</small><strong>' + value + '</strong><em>' + note + '</em></div>' +
      '</div>';
  }

  /* ---------- Satu item milestone ---------- */
  function mslItemHTML(m, platform) {
    var days, pct, label, curTxt, goalTxt;
    if (m.type === 'chase') {
      days = (m.chasedViews - m.chaserViews) / (m.chaserDaily - m.chasedDaily);
      pct = m.chaserViews / m.chasedViews * 100;
      curTxt = U.fmtCompact(m.chaserViews);
      goalTxt = U.fmtCompact(m.chasedViews);
      label = '<strong>' + m.chaser + '</strong> melampaui <strong>' + m.chased + '</strong>' +
        ' <em>(' + goalTxt + ')</em>';
    } else {
      days = (m.goal - m.cur) / m.daily;
      pct = m.cur / m.goal * 100;
      curTxt = U.fmtCompact(m.cur);
      goalTxt = U.fmtCompact(m.goal);
      label = '<strong>' + m.title + '</strong> menembus <em>' + goalTxt + ' ' + (m.unit || 'views') + '</em>';
    }
    pct = Math.max(2, Math.min(100, pct));
    days = Math.max(0, days);

    return '<div class="msl-item">' +
        '<div class="msl-top">' +
          '<p class="msl-label"><span class="tag-chip">' + platform + '</span> ' + label + '</p>' +
          '<span class="ms-days">' + U.etaText(days) + '</span>' +
        '</div>' +
        '<div class="msl-bar"><i data-w="' + pct.toFixed(1) + '"></i></div>' +
        '<div class="msl-nums">' +
          '<span><b>' + curTxt + '</b> saat ini</span>' +
          '<span>target <b>' + goalTxt + '</b></span>' +
        '</div>' +
      '</div>';
  }

  /* ---------- Panel per grup ---------- */
  function renderGroups() {
    var wrap = document.getElementById('mslGroups');
    if (!wrap) return;

    var total = 0;
    var html = '';

    GROUP_ORDER.forEach(function (gid, gi) {
      var g = D.groups[gid];
      if (!g) return;

      var items = [];
      ((g.yt && g.yt.milestones) || []).forEach(function (m) {
        items.push({ m: m, platform: 'YouTube' });
      });
      ((g.spotify && g.spotify.milestones) || []).forEach(function (m) {
        items.push({ m: m, platform: 'Spotify' });
      });
      /* (yt ditambah pertama, jadi urutan tetap YouTube lalu Spotify) */
      total += items.length;

      var itemsHTML = items.map(function (it) { return mslItemHTML(it.m, it.platform); }).join('');

      html += '<article class="msl-group" style="--dot:' + g.dot + '; animation-delay:' + (gi * 70) + 'ms">' +
          '<div class="msl-head">' +
            '<span class="msl-dot" style="--dot:' + g.dot + '"></span>' +
            '<div><strong>' + g.name + '</strong><small>' + g.agency + '</small></div>' +
            '<span class="msl-sub">' + items.length + ' milestone aktif</span>' +
          '</div>' +
          '<div class="plat-grid">' +
            miniCard('subs', 'mi-subs', 'Subscriber', U.fmtFull(g.yt.subs.value), 'Kanal ' + g.yt.handle) +
            miniCard('headphone', 'mi-month', 'Pendengar Bulanan', U.fmtFull(g.spotify.monthly.value), 'Profil artis Spotify') +
            miniCard('play', 'mi-stream', 'Total Streaming', U.fmtFull(g.spotify.totalStreams.value), g.spotify.totalStreams.dailyNote || '') +
            miniCard('eye', 'mi-views', 'Total Views YouTube', U.fmtFull(g.yt.totalViews.value), g.yt.totalViews.note || '') +
          '</div>' +
          '<div class="msl-items">' + itemsHTML + '</div>' +
        '</article>';
    });

    wrap.innerHTML = html;

    /* Animasi bar: mulai 0 lalu lebarkan */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wrap.querySelectorAll('.msl-bar i').forEach(function (bar) {
          bar.style.width = (bar.getAttribute('data-w') || '0') + '%';
        });
      });
    });

    var countEl = document.getElementById('mslCount');
    if (countEl) countEl.textContent = total + ' milestone dipantau';
  }

  /* ---------- Prestasi per grup ---------- */
  function renderAchievements() {
    var wrap = document.getElementById('achList');
    if (!wrap) return;
    var list = D.achievements || [];

    var html = '';
    GROUP_ORDER.forEach(function (gid) {
      var g = D.groups[gid];
      var items = list.filter(function (a) { return a.group === gid; });
      if (!g || !items.length) return;

      html += '<p class="ev-month">' +
          '<span class="g-dot" style="--dot:' + g.dot + '; display:inline-block;"></span>' +
          g.name +
        '</p>' +
        '<div class="ach-grid">' +
        items.map(function (a, i) {
          return '<article class="ach-card" style="animation:cardIn 0.4s ease both; animation-delay:' + (i * 50) + 'ms">' +
              '<p class="ach-date">' + (String(a.date).indexOf('-') > -1 ? fmtDateLong(a.date) : a.date) + '</p>' +
              '<p>' + a.text + '</p>' +
            '</article>';
        }).join('') +
        '</div>';
    });

    wrap.innerHTML = html;
  }

  /* ---------- Meta hero ---------- */
  var updatedEl = document.getElementById('mslUpdated');
  function updateStamp() {
    if (updatedEl && D.updated) {
      updatedEl.textContent = 'Terakhir diperbarui: ' + D.updated;
    }
  }
  updateStamp();

  renderGroups();
  renderAchievements();

  /* Data live (js/live.js) berhasil diterapkan -> render ulang */
  document.addEventListener('kp:data', function () {
    updateStamp();
    renderGroups();
  });
})();

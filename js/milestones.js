/* ============================================================
   K-POP PULSE — js/milestones.js
   Halaman Milestones: sorotan prestasi & rekor karier
   (achievements) per grup. Tanpa estimasi/prediksi — semua
   angka adalah capaian yang sudah tercatat.
   Data dari window.KP_DATA (achievements) — js/data.js.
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

  /* ---------- Prestasi per grup ---------- */
  function renderAchievements() {
    var wrap = document.getElementById('achList');
    if (!wrap) return;
    var list = D.achievements || [];

    var total = 0;
    var html = '';
    GROUP_ORDER.forEach(function (gid) {
      var g = D.groups[gid];
      var items = list.filter(function (a) { return a.group === gid; });
      if (!g || !items.length) return;
      total += items.length;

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

    var countEl = document.getElementById('mslCount');
    if (countEl) countEl.textContent = total + ' capaian tercatat';
  }

  /* ---------- Meta hero ---------- */
  var updatedEl = document.getElementById('mslUpdated');
  function updateStamp() {
    if (updatedEl && D.updated) {
      updatedEl.textContent = 'Terakhir diperbarui: ' + D.updated;
    }
  }
  updateStamp();
  renderAchievements();

  /* Data live (js/live.js) berhasil diterapkan -> render ulang */
  document.addEventListener('kp:data', function () {
    updateStamp();
    renderAchievements();
  });
})();

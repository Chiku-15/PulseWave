/* ============================================================
   K-POP PULSE — js/events.js
   Halaman Events: strip countdown acara terdekat, filter
   grup & tipe acara, serta linimasa mendatang + riwayat.
   Data dari window.KP_DATA.events (js/data.js).
   ============================================================ */
(function () {
  'use strict';

  var D = window.KP_DATA;
  var U = window.KP_UTILS;
  if (!D || !D.events || !U) return;

  var TYPE_LABEL = {
    rilis: 'Rilis',
    stage: 'Music Show',
    concert: 'Konser & Tur',
    fanmeet: 'Fan Meeting',
    broadcast: 'Broadcast',
    festival: 'Festival',
    anniversary: 'Hari Jadi'
  };

  var FULL_MONTH = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  var selGroup = 'all';
  var selType = 'all';
  var countdownTimers = [];

  function groupInfo(gid) {
    if (gid === 'all') return { name: 'Semua Grup', dot: '#FF3E8E', agency: 'Seluruh grup fokus' };
    var g = D.groups[gid] || {};
    return { name: g.name || gid, dot: g.dot || '#FF3E8E', agency: g.agency || '' };
  }

  /* ---------- Strip countdown ---------- */
  function renderCountdown() {
    var grid = document.getElementById('cdGrid');
    if (!grid) return;

    countdownTimers.forEach(clearInterval);
    countdownTimers = [];

    var now = new Date();
    var ups = D.events
      .filter(function (e) { return e.highlight && U.eventStatus(e, now) !== 'done'; })
      .sort(function (a, b) { return U.eventDateTime(a) - U.eventDateTime(b); });

    if (ups.length < 2) {
      ups = D.events
        .filter(function (e) { return U.eventStatus(e, now) === 'soon'; })
        .sort(function (a, b) { return U.eventDateTime(a) - U.eventDateTime(b); });
    }
    ups = ups.slice(0, 4);

    if (!ups.length) {
      grid.innerHTML = '<p class="ev-empty" style="grid-column:1/-1;">Belum ada acara mendatang — pantau js/data.js untuk jadwal berikutnya.</p>';
      return;
    }

    grid.innerHTML = ups.map(function (e, i) {
      var gi = groupInfo(e.group);
      return '<article class="cd-card" style="--dot:' + gi.dot + '; --i:' + i + '">' +
          '<div class="cd-group"><span class="cd-dot" style="--dot:' + gi.dot + '"></span>' + gi.name + '</div>' +
          '<p class="cd-title">' + e.title + '</p>' +
          '<p class="cd-when">' + U.fmtDate(e.date) + (e.time ? ' · ' + e.time : '') + '</p>' +
          '<div class="cd-count" data-end="' + U.eventDateTime(e).getTime() + '">' +
            '<div class="cd-part"><strong data-cd="d">--</strong><small>Hari</small></div>' +
            '<div class="cd-part"><strong data-cd="h">--</strong><small>Jam</small></div>' +
            '<div class="cd-part"><strong data-cd="m">--</strong><small>Menit</small></div>' +
            '<div class="cd-part"><strong data-cd="s">--</strong><small>Detik</small></div>' +
          '</div>' +
        '</article>';
    }).join('');

    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function tick() {
      var nowMs = Date.now();
      grid.querySelectorAll('.cd-count').forEach(function (el) {
        if (!el.isConnected) return;
        var end = parseInt(el.getAttribute('data-end'), 10);
        var diff = end - nowMs;
        if (diff <= 0) {
          var done = document.createElement('span');
          done.className = 'cd-done';
          done.textContent = 'Acara sedang berlangsung';
          el.replaceWith(done);
          return;
        }
        el.querySelector('[data-cd="d"]').textContent = Math.floor(diff / 86400000);
        el.querySelector('[data-cd="h"]').textContent = pad(Math.floor((diff % 86400000) / 3600000));
        el.querySelector('[data-cd="m"]').textContent = pad(Math.floor((diff % 3600000) / 60000));
        el.querySelector('[data-cd="s"]').textContent = pad(Math.floor((diff % 60000) / 1000));
      });
    }

    tick();
    countdownTimers.push(setInterval(tick, 1000));
  }

  /* ---------- Chip meta di hero ---------- */
  function renderMeta() {
    var el = document.getElementById('evMeta');
    if (!el) return;
    var now = new Date();
    var upcoming = D.events.filter(function (e) { return U.eventStatus(e, now) !== 'done'; }).length;
    el.textContent = upcoming + ' acara mendatang · ' + D.events.length + ' total di linimasa';
  }

  /* ---------- Filter grup & tipe ---------- */
  function renderFilters() {
    var pills = document.getElementById('evGroupPills');
    if (pills) {
      var list = [['all', groupInfo('all')]].concat(
        Object.keys(D.groups).map(function (gid) { return [gid, D.groups[gid]]; })
      );
      pills.innerHTML = list.map(function (pair) {
        var gid = pair[0];
        var g = pair[1];
        var active = gid === selGroup;
        return '<button type="button" class="group-pill' + (active ? ' active' : '') + '" data-g="' + gid + '" role="tab" aria-selected="' + active + '">' +
          '<span class="g-dot" style="--dot:' + g.dot + '"></span>' +
          '<span class="g-info"><strong>' + g.name + '</strong><small>' + (g.agency || '') + '</small></span>' +
        '</button>';
      }).join('');
    }

    var chips = document.getElementById('evTypeChips');
    if (chips) {
      var counts = {};
      D.events.forEach(function (e) { counts[e.type] = (counts[e.type] || 0) + 1; });
      var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
      var html = '<button type="button" class="cat-chip' + (selType === 'all' ? ' active' : '') + '" data-t="all">Semua Tipe <small>(' + D.events.length + ')</small></button>';
      keys.forEach(function (k) {
        html += '<button type="button" class="cat-chip' + (selType === k ? ' active' : '') + '" data-t="' + k + '">' +
          (TYPE_LABEL[k] || k) + ' <small>(' + counts[k] + ')</small></button>';
      });
      chips.innerHTML = html;
    }
  }

  /* ---------- Linimasa ---------- */
  function itemHTML(e, now, i) {
    var gi = groupInfo(e.group);
    var st = U.eventStatus(e, now);
    var days = U.daysLeft(e, now);

    var statusChip;
    if (st === 'done') statusChip = '<span class="ev-status st-done">Selesai</span>';
    else if (st === 'live') statusChip = '<span class="ev-status st-live">Berlangsung</span>';
    else statusChip = '<span class="ev-status st-soon">Akan Datang</span>';

    var daysChip = (st === 'soon' && days !== null)
      ? '<span class="ev-days">' + U.etaText(days) + '</span>' : '';

    var p = String(e.date).split('-');
    var dayNum = p.length === 3 ? parseInt(p[2], 10) : e.date;
    var mon = p.length === 3 ? FULL_MONTH[parseInt(p[1], 10) - 1].slice(0, 3) + ' ' + p[0] : '';

    return '<article class="ev-item' + (st === 'done' ? ' is-past' : '') + '" style="animation-delay:' + Math.min(i * 40, 240) + 'ms">' +
        '<div class="ev-date"><strong>' + dayNum + '</strong><span>' + mon + '</span></div>' +
        '<div class="ev-body">' +
          '<div class="ev-top">' +
            '<span class="ev-type t-' + e.type + '">' + (TYPE_LABEL[e.type] || e.type) + '</span>' +
            (e.time ? '<span class="ev-time">' + e.time + '</span>' : '') +
            '<span class="ev-time" style="display:inline-flex;align-items:center;gap:7px;">' +
              '<span class="cd-dot" style="--dot:' + gi.dot + '"></span>' + gi.name +
            '</span>' +
          '</div>' +
          '<p class="ev-title">' + e.title + '</p>' +
          (e.venue && e.venue !== '—' ? '<p class="ev-venue">' + e.venue + '</p>' : '') +
          (e.note ? '<p class="ev-note">' + e.note + '</p>' : '') +
        '</div>' +
        '<div class="ev-side">' + daysChip + statusChip + '</div>' +
      '</article>';
  }

  function monthBlock(label, items, now) {
    return '<p class="ev-month">' + label + '</p>' +
      '<div class="ev-list">' + items.map(function (e, i) { return itemHTML(e, now, i); }).join('') + '</div>';
  }

  function renderTimeline() {
    var wrap = document.getElementById('evList');
    if (!wrap) return;

    var now = new Date();
    var filtered = D.events.filter(function (e) {
      var okGroup = selGroup === 'all' || e.group === selGroup || e.group === 'all';
      var okType = selType === 'all' || e.type === selType;
      return okGroup && okType;
    });

    var upcoming = filtered
      .filter(function (e) { return U.eventStatus(e, now) !== 'done'; })
      .sort(function (a, b) { return U.eventDateTime(a) - U.eventDateTime(b); });
    var past = filtered
      .filter(function (e) { return U.eventStatus(e, now) === 'done'; })
      .sort(function (a, b) { return U.eventDateTime(b) - U.eventDateTime(a); });

    var summary = document.getElementById('evSummary');
    if (summary) {
      summary.innerHTML = 'Menampilkan <strong>' + upcoming.length + ' acara mendatang</strong> dan ' +
        past.length + ' acara selesai dari total ' + D.events.length + ' jadwal terkurasi.';
    }

    if (!filtered.length) {
      wrap.innerHTML = '<p class="ev-empty">Tidak ada acara yang cocok dengan filter ini.</p>';
      return;
    }

    function withMonths(items) {
      var html = '';
      var lastKey = null;
      var bucket = [];
      items.forEach(function (e) {
        var p = String(e.date).split('-');
        var key = p.length === 3 ? p[0] + '-' + p[1] : '?';
        if (key !== lastKey && bucket.length) {
          var bp = lastKey.split('-');
          html += monthBlock(FULL_MONTH[parseInt(bp[1], 10) - 1] + ' ' + bp[0], bucket, now);
          bucket = [];
        }
        lastKey = key;
        bucket.push(e);
      });
      if (bucket.length && lastKey && lastKey !== '?') {
        var bp = lastKey.split('-');
        html += monthBlock(FULL_MONTH[parseInt(bp[1], 10) - 1] + ' ' + bp[0], bucket, now);
      } else if (bucket.length) {
        html += monthBlock('Jadwal', bucket, now);
      }
      return html;
    }

    var html = '';
    if (upcoming.length) html += withMonths(upcoming);
    if (past.length) {
      html += '<p class="ev-month" style="margin-top:44px;">Riwayat — Sudah Selesai</p>' + withMonths(past);
    }
    wrap.innerHTML = html;
  }

  /* ---------- Interaksi ---------- */
  var pillWrap = document.getElementById('evGroupPills');
  if (pillWrap) {
    pillWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('.group-pill');
      if (!btn) return;
      selGroup = btn.getAttribute('data-g') || 'all';
      renderFilters();
      renderTimeline();
    });
  }

  var chipWrap = document.getElementById('evTypeChips');
  if (chipWrap) {
    chipWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('.cat-chip');
      if (!btn) return;
      selType = btn.getAttribute('data-t') || 'all';
      renderFilters();
      renderTimeline();
    });
  }

  renderMeta();
  renderCountdown();
  renderFilters();
  renderTimeline();
})();

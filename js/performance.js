/* ============================================================
   K-POP PULSE — js/performance.js
   Halaman Performance & Shows: jadwal panggung music show
   selama promosi comeback, panggung spesial akhir tahun,
   serta konser/tur/fan meeting. Data dari window.KP_DATA
   (js/data.js: performances.shows + events).
   ============================================================ */
(function () {
  'use strict';

  var D = window.KP_DATA;
  var U = window.KP_UTILS;
  if (!D || !U) return;

  var SHOW_CLS = {
    'The Show': 's-theshow',
    'Show Champion': 's-champion',
    'M Countdown': 's-mcount',
    'Music Bank': 's-mbank',
    'Music Core': 's-mcore',
    'Inkigayo': 's-inkigayo'
  };

  var selGroup = 'all';

  function groupInfo(gid) {
    if (gid === 'all') return { name: 'Semua Grup', dot: '#FF3E8E', agency: 'Seluruh grup fokus' };
    var g = D.groups[gid] || {};
    return { name: g.name || gid, dot: g.dot || '#FF3E8E', agency: g.agency || '' };
  }

  function showStatus(dateStr, now) {
    var st = U.eventStatus({ date: dateStr }, now);
    if (st === 'done') return '<span class="status-chip st-done">Selesai</span>';
    if (st === 'live') return '<span class="status-chip st-live">Hari Ini</span>';
    return '<span class="status-chip st-soon">Akan Datang</span>';
  }

  /* ---------- Filter grup ---------- */
  function renderPills() {
    var pills = document.getElementById('perfGroupPills');
    if (!pills) return;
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

  /* ---------- Panel music show ---------- */
  function miniCard(icon, iconClass, label, value, note) {
    var I = U.ICONS;
    return '<div class="mini-card">' +
        '<span class="mini-icon ' + iconClass + '">' + I[icon] + '</span>' +
        '<div><small>' + label + '</small><strong>' + value + '</strong><em>' + note + '</em></div>' +
      '</div>';
  }

  function renderPanel() {
    var panel = document.getElementById('perfPanel');
    if (!panel) return;

    var now = new Date();
    var shows = (D.performances && D.performances.shows) || [];
    var filtered = shows.filter(function (s) {
      return selGroup === 'all' || s.group === selGroup;
    }).sort(function (a, b) { return a.date.localeCompare(b.date); });

    var gi = selGroup === 'all' ? groupInfo('all') : groupInfo(selGroup);

    if (!filtered.length) {
      panel.innerHTML = '<p class="panel-empty">Belum ada jadwal panggung untuk grup ini.</p>';
      return;
    }

    var programs = {};
    filtered.forEach(function (s) { programs[s.show] = true; });
    var comeback = filtered.filter(function (s) { return s.tag === 'Comeback Stage'; }).length;
    var closing = filtered.filter(function (s) { return s.tag === 'Penutup Promosi'; }).length;
    var lastDate = filtered[filtered.length - 1].date;

    var headCols = selGroup === 'all'
      ? '<th class="col-rank">#</th><th>Tanggal</th><th>Program</th><th>Grup</th><th>Lagu</th><th>Catatan</th><th style="text-align:right;">Status</th>'
      : '<th class="col-rank">#</th><th>Tanggal</th><th>Program</th><th>Lagu</th><th>Catatan</th><th style="text-align:right;">Status</th>';

    var rows = filtered.map(function (s, i) {
      var sgi = groupInfo(s.group);
      var badge = '<span class="show-badge ' + (SHOW_CLS[s.show] || '') + '">' + s.show + '</span>';
      var tag = s.tag ? '<span class="tag-chip">' + s.tag + '</span>' : '<span style="color:var(--placeholder);">—</span>';
      return '<tr>' +
        '<td class="col-rank">' + (i + 1) + '</td>' +
        '<td class="vid-date">' + U.fmtDate(s.date) + '</td>' +
        '<td>' + badge + '</td>' +
        (selGroup === 'all' ? '<td class="vid-title" style="font-size:0.8rem;">' + sgi.name + '</td>' : '') +
        '<td class="vid-title">' + s.song + '</td>' +
        '<td>' + tag + '</td>' +
        '<td style="text-align:right;">' + showStatus(s.date, now) + '</td>' +
      '</tr>';
    }).join('');

    panel.innerHTML =
      '<div class="plat-head">' +
        '<span class="plat-icon pi-yt">' + U.ICONS.mic + '</span>' +
        '<div class="plat-name"><strong>' + gi.name + '</strong>' +
        '<small>' + filtered.length + ' penampilan terkurasi · program ' + Object.keys(programs).length + ' acara mingguan</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>KURASI</span>' +
      '</div>' +
      '<div class="plat-grid">' +
        miniCard('mic', 'mi-views', 'Total Panggung', filtered.length, 'Seluruh periode promosi terkini') +
        miniCard('rocket', 'mi-count', 'Comeback Stage', comeback, 'Penampilan perdana di tiap program') +
        miniCard('film', 'mi-subs', 'Penutup Promosi', closing, 'Panggung terakhir periode ini') +
        miniCard('calendar', 'mi-month', 'Panggung Terakhir', U.fmtDate(lastDate), 'Tanggal penampilan paling baru') +
      '</div>' +
      '<div class="vid-table-wrap"><table class="vid-table">' +
        '<thead><tr>' + headCols + '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>';
  }

  /* ---------- Festival akhir tahun ---------- */
  function renderFestivals() {
    var grid = document.getElementById('festivalGrid');
    if (!grid) return;
    var now = new Date();
    var items = (D.events || []).filter(function (e) {
      return e.type === 'festival' && U.eventStatus(e, now) !== 'done';
    }).sort(function (a, b) { return U.eventDateTime(a) - U.eventDateTime(b); });

    if (!items.length) {
      grid.innerHTML = '<p class="panel-empty">Belum ada festival akhir tahun yang terjadwal.</p>';
      return;
    }

    grid.innerHTML = items.map(function (e) {
      var gi = groupInfo(e.group);
      var days = U.daysLeft(e, now);
      return '<article class="tour-card" style="--dot:' + gi.dot + '">' +
          '<div class="tour-top">' +
            '<span class="tour-dot"></span>' +
            '<strong>' + gi.name + '</strong>' +
            '<span class="status-chip st-soon">' + U.etaText(days) + '</span>' +
          '</div>' +
          '<p class="tour-title">' + e.title + '</p>' +
          '<p class="tour-when">' + U.fmtDate(e.date) + (e.time ? ' · ' + e.time : '') + '</p>' +
          (e.venue ? '<p class="tour-venue">' + e.venue + '</p>' : '') +
          (e.note ? '<p class="tour-note">' + e.note + '</p>' : '') +
        '</article>';
    }).join('');
  }

  /* ---------- Konser, tur & fan meeting ---------- */
  function renderTours() {
    var grid = document.getElementById('tourGrid');
    if (!grid) return;
    var now = new Date();
    var items = (D.events || []).filter(function (e) {
      var okGroup = selGroup === 'all' || e.group === selGroup || e.group === 'all';
      return okGroup && (e.type === 'concert' || e.type === 'fanmeet');
    }).sort(function (a, b) { return U.eventDateTime(a) - U.eventDateTime(b); });

    if (!items.length) {
      grid.innerHTML = '<p class="panel-empty">Belum ada konser atau fan meeting yang terjadwal.</p>';
      return;
    }

    grid.innerHTML = items.map(function (e) {
      var gi = groupInfo(e.group);
      var st = U.eventStatus(e, now);
      var chip = st === 'done' ? '<span class="status-chip st-done">Selesai</span>'
        : st === 'live' ? '<span class="status-chip st-live">Hari Ini</span>'
        : '<span class="status-chip st-soon">' + U.etaText(U.daysLeft(e, now)) + '</span>';
      return '<article class="tour-card" style="--dot:' + gi.dot + '">' +
          '<div class="tour-top">' +
            '<span class="tour-dot"></span>' +
            '<strong>' + gi.name + '</strong>' +
            chip +
          '</div>' +
          '<p class="tour-title">' + e.title + '</p>' +
          '<p class="tour-when">' + U.fmtDate(e.date) + (e.time ? ' · ' + e.time : '') + '</p>' +
          (e.venue ? '<p class="tour-venue">' + e.venue + '</p>' : '') +
          (e.note ? '<p class="tour-note">' + e.note + '</p>' : '') +
        '</article>';
    }).join('');
  }

  /* ---------- Meta hero ---------- */
  function renderMeta() {
    var el = document.getElementById('perfMeta');
    if (!el) return;
    var shows = (D.performances && D.performances.shows) || [];
    var programs = {};
    shows.forEach(function (s) { programs[s.show] = true; });
    el.textContent = shows.length + ' penampilan · ' + Object.keys(programs).length + ' program music show';
  }

  /* ---------- Interaksi ---------- */
  var pillWrap = document.getElementById('perfGroupPills');
  if (pillWrap) {
    pillWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('.group-pill');
      if (!btn) return;
      selGroup = btn.getAttribute('data-g') || 'all';
      renderPills();
      renderPanel();
      renderTours();
    });
  }

  renderMeta();
  renderPills();
  renderPanel();
  renderFestivals();
  renderTours();
})();

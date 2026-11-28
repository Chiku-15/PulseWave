/* ============================================================
   K-POP PULSE — js/artist.js
   Halaman Artis (?artist=babymonster|treasure|hearts2hearts|all):
   - Ringkasan 3 platform (YouTube / Spotify / MelOn)
   - Milestone gabungan
   - Katalog video lengkap dengan filter tag
   - Lagu & album Spotify (tab)
   - Chart pendengar harian MelOn
   ============================================================ */
(function () {
  'use strict';

  var T = window.KP_TRACKER;
  var DATA = window.KP_DATA;
  if (!T || !DATA || !DATA.groups) return;

  var fmtFull = T.fmtFull;
  var fmtCompact = T.fmtCompact;
  var fmtDate = T.fmtDate;
  var SHORT = T.SHORT;

  var ICONS = {
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.73 12l-6.18 3.57z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.48-.12-.48.12-1.021.48-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.018.419 1.56-.299.421-1.02.599-1.499.3z"/></svg>',
    melon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v10.55A4 4 0 1 0 16 17V7h4V3h-6Z" fill="currentColor"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>'
  };

  var CATS = T.CATS;
  var gid = 'babymonster';
  var catTag = 'all';
  var spTab = 'songs';

  var params = new URLSearchParams(window.location.search);
  var q = (params.get('artist') || 'babymonster').toLowerCase();
  if (q === 'all' || DATA.groups[q]) gid = q;

  var elTitle = document.getElementById('artistTitle');
  var elSub = document.getElementById('artistSub');
  var elAgency = document.getElementById('artistAgency');
  var elCounts = document.getElementById('artistCounts');
  var elSwitch = document.getElementById('artistSwitch');
  var elGrid = document.getElementById('platformGrid');
  var elMs = document.getElementById('artistMilestones');
  var elTags = document.getElementById('artistTags');
  var elVTable = document.getElementById('artistVideoTable');
  var elSpTabs = document.getElementById('artistSpTabs');
  var elSpPanel = document.getElementById('artistSpPanel');
  var elMelon = document.getElementById('artistMelonPanel');

  function artistChip(item) {
    if (!item._gname) return '';
    return '<span class="g-chip" style="--dot:' + item._dot + '">' + (item._short || '') + '</span>';
  }

  function renderHero() {
    var g = T.getGroup(gid);
    if (!g) return;
    elTitle.innerHTML = g.name.split(' ').length > 1
      ? g.name.split(' ')[0] + ' <span class="grad-text">' + g.name.split(' ').slice(1).join(' ') + '</span>'
      : '<span class="grad-text">' + g.name + '</span>';
    elSub.textContent = g.isAll
      ? 'Katalog gabungan 84 video resmi, 33 lagu Spotify, dan 15 lagu MelOn dari ketiga artis fokus.'
      : 'Katalog lengkap video, lagu, album, dan chart pendengar — diperbarui otomatis dari data terbaru.';
    elAgency.textContent = g.agency;
    var videos = (g.yt && g.yt.videos || []).length;
    var songs = (g.spotify && g.spotify.songs || []).length;
    elCounts.textContent = videos + ' video · ' + songs + ' lagu · 3 platform';
    document.title = g.name + ' — Profil Artis — K-POP PULSE';

    /* tombol ganti artis */
    var opts = [{ id: 'all', label: 'Gabungan' }].concat(T.ORDER.map(function (id) {
      return { id: id, label: DATA.groups[id].name };
    }));
    elSwitch.innerHTML = opts.map(function (o) {
      return '<a class="as-chip' + (o.id === gid ? ' active' : '') + '" href="artist.html?artist=' + o.id + '">' + o.label + '</a>';
    }).join('');
  }

  /* ---------- Ringkasan 3 platform ---------- */
  function platCard(icon, iconCls, name, rows, dot) {
    return '<article class="pv-card" style="--dot:' + dot + '">' +
      '<header class="pv-head"><span class="pv-icon ' + iconCls + '">' + icon + '</span><h3>' + name + '</h3></header>' +
      '<div class="pv-rows">' + rows.map(function (r) {
        return '<div class="pv-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
      }).join('') + '</div>' +
    '</article>';
  }

  function renderPlatforms() {
    var g = T.getGroup(gid);
    if (!g) return;
    var yt = g.yt || {}, sp = g.spotify || {}, melon = g.melon || {};
    var counts = { mv: 0, pv: 0, dp: 0, ms: 0 };
    (yt.videos || []).forEach(function (v) { if (counts[v.cat] !== undefined) counts[v.cat]++; });

    elGrid.innerHTML =
      platCard(ICONS.yt, 'pi-yt', 'YouTube', [
        ['Subscriber', fmtFull((yt.subs || {}).value || 0)],
        ['Total Views', fmtFull((yt.totalViews || {}).value || 0)],
        ['MV / PV / DP / MS', counts.mv + ' / ' + counts.pv + ' / ' + counts.dp + ' / ' + counts.ms]
      ], '#FF0033') +
      platCard(ICONS.spotify, 'pi-sp', 'Spotify', [
        ['Pendengar Bulanan', fmtFull((sp.monthly || {}).value || 0)],
        ['Pengikut', fmtFull((sp.followers || {}).value || 0)],
        ['Total Streaming', fmtFull((sp.totalStreams || {}).value || 0)]
      ], '#1DB954') +
      platCard(ICONS.melon, 'pi-melon', 'MelOn', [
        ['Lagu Teratas', melon.top || '—'],
        ['Pendengar/Hari', fmtFull(melon.listeners || 0)],
        ['Lagu Dipantau', (melon.songs || []).length]
      ], '#00C9A7');
  }

  /* ---------- Milestone ---------- */
  function renderMilestones() {
    var g = T.getGroup(gid);
    if (!g) return;
    var list = ((g.yt && g.yt.milestones) || []).concat((g.spotify && g.spotify.milestones) || []);
    if (!list.length) { elMs.innerHTML = ''; return; }
    var items = list.map(function (m) {
      var info, pct, days;
      var tag = m._gname ? '<small class="ms-tag">' + m._gname + '</small>' : '';
      if (m.type === 'chase') {
        days = (m.chasedViews - m.chaserViews) / (m.chaserDaily - m.chasedDaily);
        pct = m.chaserViews / m.chasedViews * 100;
        info = '<strong>' + m.chaser + '</strong> <span>→ melampaui</span> <strong>' + m.chased + '</strong> <em>(' + fmtCompact(m.chasedViews) + ')</em>' + tag;
      } else {
        days = (m.goal - m.cur) / m.daily;
        pct = m.cur / m.goal * 100;
        info = '<strong>' + m.title + '</strong> <span>→ menembus</span> <em>' + fmtCompact(m.goal) + ' ' + (m.unit || 'views') + '</em>' + tag;
      }
      pct = Math.max(2, Math.min(100, pct));
      return '<div class="ms-item">' +
        '<div class="ms-info">' + info + '</div>' +
        '<div class="ms-meta">' +
          '<div class="ms-bar"><i style="--w:' + pct.toFixed(1) + '%"></i></div>' +
          '<span class="ms-days">' + (isFinite(days) && days > 0 ? '±' + Math.max(1, Math.round(days)) + ' hari' : '—') + '</span>' +
        '</div></div>';
    }).join('');
    elMs.innerHTML = '<div class="ms-panel"><p class="ms-title">' + ICONS.target + 'Estimasi Milestone</p><div class="ms-items">' + items + '</div></div>';
  }

  /* ---------- Katalog video ---------- */
  function renderTags() {
    var g = T.getGroup(gid);
    var list = (g && g.yt && g.yt.videos) || [];
    var counts = { all: list.length, mv: 0, pv: 0, dp: 0, ms: 0 };
    list.forEach(function (v) { if (counts[v.cat] !== undefined) counts[v.cat]++; });
    var chips = [{ key: 'all', label: 'Semua' }].concat(CATS).map(function (c) {
      return '<button type="button" class="cat-chip' + (c.key === catTag ? ' active' : '') + '" data-tag="' + c.key + '">' +
        c.label + ' <small>(' + (counts[c.key] || 0) + ')</small></button>';
    }).join('');
    elTags.innerHTML = chips;
  }

  function renderVideoTable() {
    var g = T.getGroup(gid);
    var list = ((g && g.yt && g.yt.videos) || [])
      .filter(function (v) { return catTag === 'all' || v.cat === catTag; })
      .sort(function (a, b) { return b.total - a.total; });
    var rows = list.map(function (v, i) {
      var badge = T.CAT_BADGE[v.cat] || 'VIDEO';
      var bcls = v.cat === 'mv' ? 'b-mv' : (v.cat === 'pv' ? 'b-pv' : (v.cat === 'ms' ? 'b-ms' : 'b-dp'));
      return '<tr>' +
        '<td class="col-rank">' + (i + 1) + '</td>' +
        '<td class="vid-title">' + artistChip(v) + '<span class="lc-badge ' + bcls + '">' + badge + '</span> <a href="' + T.videoUrl(v) + '" class="row-link">' + v.title + '</a></td>' +
        '<td class="vid-date">' + fmtDate(v.released) + '</td>' +
        '<td class="num vt-daily">+' + fmtFull(v.daily) + '</td>' +
        '<td class="num vt-total">' + fmtFull(v.total) + '</td>' +
      '</tr>';
    }).join('');
    elVTable.innerHTML = '<div class="vid-table-wrap"><table class="vid-table">' +
      '<thead><tr><th class="col-rank">#</th><th>Video</th><th>Rilis</th><th class="num">Harian</th><th class="num">Total Views</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="5" class="panel-empty">Tidak ada video untuk tag ini.</td></tr>') + '</tbody></table></div>';
  }

  /* ---------- Spotify ---------- */
  function renderSpTabs() {
    var tabs = [
      { key: 'songs', label: 'Top Lagu' },
      { key: 'daily', label: 'Harian Terbanyak' },
      { key: 'album', label: 'Album' }
    ];
    elSpTabs.innerHTML = tabs.map(function (t) {
      return '<button type="button" class="sp-tab' + (t.key === spTab ? ' active' : '') + '" data-tab="' + t.key + '">' + t.label + '</button>';
    }).join('');
  }

  function renderSpPanel() {
    var g = T.getGroup(gid);
    var sp = g && g.spotify;
    if (!sp) { elSpPanel.innerHTML = '<p class="panel-empty">Data Spotify belum tersedia.</p>'; return; }

    var html = '<div class="plat-head">' +
        '<span class="plat-icon pi-sp">' + ICONS.spotify + '</span>' +
        '<div class="plat-name"><strong>' + g.name + '</strong><small>' + sp.songs.length + ' lagu · ' + (sp.albums || []).length + ' album dipantau</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
      '</div>' +
      '<div class="plat-grid">' +
        '<div class="mini-card"><span class="mini-icon mi-fol">' + ICONS.spotify + '</span><div><small>Pengikut</small><strong>' + fmtFull((sp.followers || {}).value || 0) + '</strong><em>' + ((sp.followers || {}).note || '') + '</em></div></div>' +
        '<div class="mini-card"><span class="mini-icon mi-month">' + ICONS.eye + '</span><div><small>Pendengar Bulanan</small><strong>' + fmtFull((sp.monthly || {}).value || 0) + '</strong><em>' + ((sp.monthly || {}).note || '') + '</em></div></div>' +
        '<div class="mini-card"><span class="mini-icon mi-stream">' + ICONS.target + '</span><div><small>Total Streaming</small><strong>' + fmtFull((sp.totalStreams || {}).value || 0) + '</strong><em>' + ((sp.totalStreams || {}).dailyNote || '') + '</em></div></div>' +
      '</div>';

    if (spTab === 'album') {
      var albums = (sp.albums || []).slice().sort(function (a, b) { return b.total - a.total; }).map(function (a) {
        var trend = { up: 'Naik', stable: 'Stabil', down: 'Turun' }[a.trend] || 'Stabil';
        return '<article class="album-card">' +
          '<div class="album-top"><strong>' + artistChip(a) + a.name + '</strong><span class="trend ' + a.trend + '">' + trend + '</span></div>' +
          '<small>Rilis ' + fmtDate(a.released) + '</small>' +
          '<p class="album-total">' + fmtFull(a.total) + '</p>' +
          '<p class="album-daily">+' + fmtFull(a.daily) + ' / hari</p>' +
        '</article>';
      }).join('');
      html += '<div class="album-grid">' + albums + '</div>';
    } else {
      var sortBy = spTab === 'daily' ? 'daily' : 'total';
      var rows = sp.songs.slice()
        .sort(function (a, b) { return b[sortBy] - a[sortBy]; })
        .map(function (s, i) {
          var hot = sortBy === 'daily' && i === 0;
          return '<tr' + (hot ? ' class="is-hot"' : '') + '>' +
            '<td class="col-rank">' + (i + 1) + '</td>' +
            '<td class="vid-title">' + artistChip(s) + s.title + '</td>' +
            '<td class="num vt-daily">+' + fmtFull(s.daily) + '</td>' +
            '<td class="num vt-total">' + fmtFull(s.total) + '</td>' +
          '</tr>';
        }).join('');
      html += '<div class="vid-table-wrap"><table class="vid-table">' +
        '<thead><tr><th class="col-rank">#</th><th>Lagu</th><th class="num">Harian</th><th class="num">Total Streaming</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>';
    }
    elSpPanel.innerHTML = html;
  }

  /* ---------- MelOn ---------- */
  function renderMelon() {
    var g = T.getGroup(gid);
    var melon = g && g.melon;
    if (!melon || !melon.songs) { elMelon.innerHTML = ''; return; }
    var rows = melon.songs.slice()
      .sort(function (a, b) { return b.listeners - a.listeners; })
      .map(function (s, i) {
        var hot = i === 0;
        return '<tr' + (hot ? ' class="is-hot"' : '') + '>' +
          '<td class="col-rank">' + (i + 1) + '</td>' +
          '<td class="vid-title">' + artistChip(s) + s.title + '</td>' +
          '<td class="num vt-daily">' + fmtFull(s.listeners) + ' pendengar</td>' +
          '<td class="num vid-date">Puncak #' + s.peak + '</td>' +
          '<td class="num vid-date">Kini #' + s.latest + '</td>' +
        '</tr>';
      }).join('');
    elMelon.innerHTML = '<div class="plat-head">' +
        '<span class="plat-icon pi-melon">' + ICONS.melon + '</span>' +
        '<div class="plat-name"><strong>' + g.name + '</strong><small>Chart MelOn — pendengar harian</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
      '</div>' +
      '<div class="vid-table-wrap"><table class="vid-table">' +
        '<thead><tr><th class="col-rank">#</th><th>Lagu</th><th class="num">Pendengar/Hari</th><th class="num">Puncak</th><th class="num">Posisi Kini</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------- Render & interaksi ---------- */
  function renderAll() {
    renderHero();
    renderPlatforms();
    renderMilestones();
    renderTags();
    renderVideoTable();
    renderSpTabs();
    renderSpPanel();
    renderMelon();
  }

  renderAll();

  elTags.addEventListener('click', function (e) {
    var btn = e.target.closest('.cat-chip');
    if (!btn) return;
    catTag = btn.getAttribute('data-tag') || 'all';
    renderTags();
    renderVideoTable();
  });

  elSpTabs.addEventListener('click', function (e) {
    var btn = e.target.closest('.sp-tab');
    if (!btn) return;
    spTab = btn.getAttribute('data-tab') || 'songs';
    renderSpTabs();
    renderSpPanel();
  });

  document.addEventListener('kp:data', function () {
    renderAll();
  });
})();

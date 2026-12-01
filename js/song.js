/* ============================================================
   K-POP PULSE — js/song.js
   Halaman Detail Lagu (?g=<grup>&s=<slug>) — gaya tracker:
   - Thumbnail resmi (dari MV YouTube) + judul besar
   - Stat box: total streaming (+harian), peringkat (total &
     harian), pertumbuhan 7 hari vs 28 hari, pendengar MelOn
   - Grafik platform: kumulatif Spotify/MelOn — rentang 1 Minggu /
     1 Bulan / 6 Bulan / 1 Tahun / Semua (langsung terbuka "Semua")
   - Milestone streaming: target berikutnya + yang sudah tercapai
   - Semua versi & muncul juga: hanya versi platform yang dilihat
     (Video MV / Spotify / MelOn), dipindah lewat tab kecil panel
   ============================================================ */
(function () {
  'use strict';

  var T = window.KP_TRACKER;
  var DATA = window.KP_DATA;
  if (!T || !DATA || !DATA.groups) return;

  var fmtFull = T.fmtFull;
  var fmtCompact = T.fmtCompact;
  var fmtDate = T.fmtDate;
  var fmtDateShort = T.fmtDateShort;
  var SHORT = T.SHORT;
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  var ICONS = {
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    rocket: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15.5c5.5-3.5 7.5-7.5 7.6-11.6-4.1.1-8.1 2.1-11.6 7.6M12 15.5c-1.6-.5-3.5-2-4.9-4.9M12 15.5l-4.5 4.5M8.5 12c-2.8-.3-4.5.5-6 3 1.7.4 2.8.9 3.6 1.9M16.5 12c.3 2.8-.5 4.5-3 6-.4-1.7-.9-2.8-1.9-3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" stroke="currentColor" stroke-width="2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14m6-6-6 6-6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20.5S3.5 15.2 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 5.6-8.5 10.9-8.5 10.9Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 2.5V6M16 2.5V6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-8h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    melon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#00CD3C"/><path d="M5.4 14.8a6.6 6.6 0 0 1 13.2 0z" fill="#FFFFFF"/><circle cx="9.1" cy="12.9" r="0.95" fill="#00CD3C"/><circle cx="12" cy="11.9" r="0.95" fill="#00CD3C"/><circle cx="14.9" cy="12.9" r="0.95" fill="#00CD3C"/></svg>',
    album: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/></svg>'
  };

  var RANGES = [
    { key: 7, label: '1 Minggu' },
    { key: 30, label: '1 Bulan' },
    { key: 180, label: '6 Bulan' },
    { key: 365, label: '1 Tahun' },
    { key: 'all', label: 'Semua' }
  ];

  var range = 'all';   /* grafik langsung terbuka penuh (Semua) saat halaman dibuka */
  var currentSong = null;
  var currentGroup = null;
  var currentMv = null;
  var verTab = null;   /* platform daftar versi: 'mv' | 'spotify' | 'melon' */
  var SP_COLOR = '#1DB954';
  var MELON_COLOR = '#FFB020';

  var params = new URLSearchParams(window.location.search);
  var qg = (params.get('g') || 'babymonster').toLowerCase();
  var qs = (params.get('s') || '').toLowerCase();
  if (!DATA.groups[qg]) qg = 'babymonster';

  /* Platform asal pengunjung (dari tabel Spotify/MelOn halaman
     artis): "spotify" (default) atau "melon". Grafik, stat box,
     dan panel hanya menampilkan data platform tersebut. */
  var from = (params.get('from') || 'spotify').toLowerCase();

  var elThumb = document.getElementById('shThumb');
  var elBadge = document.getElementById('shBadge');
  var elTitle = document.getElementById('shTitle');
  var elSub = document.getElementById('shSub');
  var elAlbum = document.getElementById('shAlbum');
  var elDaily = document.getElementById('shDaily');
  var elArtistLink = document.getElementById('shArtistLink');
  var elStats = document.getElementById('shStats');
  var elRanges = document.getElementById('shRanges');
  var elTooltip = document.getElementById('shTooltip');
  var elGrid = document.getElementById('shGrid');
  var elArtistBtn = document.getElementById('shArtistBtn');
  var elChartTitle = document.getElementById('shChartTitle');
  var elLgSp = document.getElementById('shLgSp');
  var elLgYt = document.getElementById('shLgYt');
  var elLgMelon = document.getElementById('shLgMelon');
  var elNote = document.getElementById('shNote');

  /* ---------- Resolve lagu ---------- */
  function resolve() {
    var g = DATA.groups[qg];
    if (!g) return { g: null, s: null };
    var s = qs ? T.findSong(g, qs) : null;
    if (!s) {
      s = ((g.spotify && g.spotify.songs) || []).slice()
        .sort(function (a, b) { return b.total - a.total; })[0] || null;
    }
    return { g: g, s: s };
  }

  /* MV resmi dengan judul dasar sama (untuk thumbnail & kurva YT) */
  function mvOf(g, title) {
    var vids = (g.yt && g.yt.videos) || [];
    var t = String(title).toLowerCase().trim();
    var fallback = null;
    for (var i = 0; i < vids.length; i++) {
      var vt = vids[i].title.toLowerCase().trim();
      var base = vt.replace(/\s*\((m\/v|mv|music video)\)\s*$/i, '').trim();
      if (vt === t || base === t) {
        if (vids[i].cat === 'mv') return vids[i];
        if (!fallback && vids[i].id) fallback = vids[i];
      }
    }
    return fallback;
  }

  function melonOf(g, title) {
    var list = (g.melon && g.melon.songs) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].title.toLowerCase() === String(title).toLowerCase()) return list[i];
    }
    return null;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Estimasi delta streaming MelOn per hari dari pendengar harian */
  function melonDailyOf(m) { return Math.round((m.listeners || 0) * 3.05); }

  /* Kurva kumulatif MelOn lagu ini (null jika tidak ada data total) */
  function melonHistory(g, s, mv) {
    var m = melonOf(g, s.title);
    if (!m || !(m.total || 0)) return null;
    return T.genHistory({
      title: s.title, _g: qg, cat: 'melon',
      released: m.released || (mv && mv.released) || '2026-01-01',
      total: m.total, daily: melonDailyOf(m)
    });
  }

  /* Platform efektif lagu ini: "melon" hanya jika datanya ada,
     selain itu selalu "spotify" */
  function effPlat(g, s) {
    if (from === 'melon' && melonHistory(g, s, mvOf(g, s.title))) return 'melon';
    return 'spotify';
  }

  function albumOf(g, title) {
    var t = String(title).toLowerCase();
    var list = (g.spotify && g.spotify.albums) || [];
    for (var i = 0; i < list.length; i++) {
      var n = String(list[i].name).toLowerCase();
      if (t.indexOf(n) !== -1 || n.indexOf(t) !== -1) return list[i];
    }
    return null;
  }

  /* Single resmi (digital single) — dipisah dari album sesuai
     discografi resmi; dipakai saat judul lagu tidak ada di album. */
  function singleOf(g, title) {
    var t = String(title).toLowerCase();
    var list = (g.spotify && g.spotify.singles) || [];
    for (var i = 0; i < list.length; i++) {
      var n = String(list[i].name).toLowerCase();
      if (t.indexOf(n) !== -1 || n.indexOf(t) !== -1) return list[i];
    }
    return null;
  }

  /* Rilisan (album/EP/single) tempat lagu ini berada, berdasarkan
     daftar track di data discografi — dipakai untuk cover resmi. */
  function relOfTrack(g, title) {
    var t = String(title).toLowerCase().trim();
    var lists = [(g.spotify && g.spotify.albums) || [], (g.spotify && g.spotify.singles) || []];
    for (var li = 0; li < lists.length; li++) {
      for (var i = 0; i < lists[li].length; i++) {
        var tracks = lists[li][i].tracks || [];
        for (var k = 0; k < tracks.length; k++) {
          if (String(tracks[k]).toLowerCase().trim() === t) return lists[li][i];
        }
      }
    }
    return null;
  }

  /* Rilisan bertipe LIVE (album konser) grup ini — dipakai untuk
     badge LIVE & cover resmi trek yang dirilis lewat album live. */
  function isLiveTrack(g, s) {
    if (!s) return false;
    if (s.live || /live version/i.test(String(s.title || '')) || (s.note && /live/i.test(s.note))) return true;
    var lists = [(g.spotify && g.spotify.albums) || [], (g.spotify && g.spotify.singles) || []];
    for (var li = 0; li < lists.length; li++) {
      for (var i = 0; i < lists[li].length; i++) {
        if (lists[li][i].type === 'live' && lists[li][i].released === s.released) return true;
      }
    }
    return false;
  }

  function liveReleaseOf(g, s) {
    if (!s) return null;
    var lists = [(g.spotify && g.spotify.albums) || [], (g.spotify && g.spotify.singles) || []];
    for (var li = 0; li < lists.length; li++) {
      for (var i = 0; i < lists[li].length; i++) {
        if (lists[li][i].type === 'live' && lists[li][i].released === s.released) return lists[li][i];
      }
    }
    return null;
  }

  /* Judul dasar (tanpa suffix varian) untuk mengelompokkan versi */
  function baseOf(title) {
    return String(title).toLowerCase().trim()
      .replace(/\s*\((?:japanese ver\.?|english ver\.?|live version|live|remix[^)]*|inst\.?|acoustic[^)]*)\)\s*$/i, '')
      .replace(/\s*\((m\/v|mv|music video)\)\s*$/i, '').trim();
  }

  /* Perubahan harian: angka tetap di kolom Harian, di sini bentuk
     persennya (+/-% dibanding total hari sebelumnya) */
  function chgPct(daily, total) {
    var base = (total || 0) - (daily || 0);
    if (!daily || base <= 0) return null;
    return (daily / base) * 100;
  }
  function chgTxt(daily, total) {
    var p = chgPct(daily, total);
    if (p == null) return '±0,00%';
    return (p >= 0 ? '+' : '-') + Math.abs(p).toFixed(2).replace('.', ',') + '%';
  }
  function chgHTML(daily, total) {
    return '<span class="chg-pct ' + ((chgPct(daily, total) || 0) >= 0 ? 'up' : 'down') + '">' + chgTxt(daily, total) + '</span>';
  }

  function songHref(g, s) {
    var alb = albumOf(g, s.title);
    var rel = alb || singleOf(g, s.title) || relOfTrack(g, s.title);
    return rel ? 'album.html?artist=' + qg + '&album=' + T.slug(rel.name) : '';
  }

  /* Lagu dengan tanggal rilis efektif: rilis MV > rilis album > default */
  function effSong(g, s) {
    var mv = mvOf(g, s.title);
    var alb = albumOf(g, s.title);
    var released = (mv && mv.released) || (alb && alb.released) || '2026-01-01';
    return {
      title: s.title, total: s.total || 0, daily: s.daily || 0,
      released: released, _g: qg
    };
  }

  function thumbHTML(mv, s, g) {
    var title = s.title;
    if (mv && mv.id) {
      return '<img src="https://i.ytimg.com/vi/' + mv.id + '/hqdefault.jpg" alt="Thumbnail resmi ' + title + '" loading="lazy">';
    }
    /* Tanpa MV: cover album live untuk trek live, lalu cover resmi
       rilisan (album/EP/single) */
    var rel = g && isLiveTrack(g, s) ? liveReleaseOf(g, s) : null;
    if (!rel) rel = g ? relOfTrack(g, title) : null;
    if (!rel && /japanese ver\.?\)/i.test(String(title))) {
      rel = g ? relOfTrack(g, String(title).replace(/\s*\(japanese ver\.?\)\s*/i, '')) : null;
    }
    if (rel && rel.cover) {
      return '<img class="img-cover" src="' + rel.cover + '" alt="Cover resmi ' + rel.name + '" loading="lazy">';
    }
    var ini = (String(title).trim()[0] || '?').toUpperCase();
    return '<span class="thumb-fallback">' + ini + '</span>';
  }

  function avg(arr, n) {
    if (!arr.length) return 0;
    var slice = arr.slice(-n);
    var s = 0;
    slice.forEach(function (x) { s += x; });
    return s / slice.length;
  }

  /* Teks puncak chart MelOn: TOP 100 & HOT 100 tertinggi */
  function melonPeakTxt(m) {
    var t100 = m.peakTop100 != null ? m.peakTop100 : m.peak;
    var h100 = m.peakHot100;
    var txt = 'TOP 100 #' + (t100 != null ? t100 : '—');
    if (h100 != null) txt += ' · HOT 100 #' + h100;
    return txt;
  }

  function trendBadge(avg7, avg28) {
    if (!avg28) return '';
    var pct = Math.round((avg7 - avg28) / avg28 * 100);
    var up = pct >= 0;
    return '<span class="at-trend ' + (up ? 'up' : 'down') + '">' + (up ? ICONS.up : ICONS.down) +
      Math.abs(pct) + '% vs 28 hari</span>';
  }

  /* ---------- Render head ---------- */
  function renderHead(g, s, mv, plat) {
    elThumb.innerHTML = thumbHTML(mv, s, g);
    var vbadge = isLiveTrack(g, s) ? '<span class="lc-badge b-live">LIVE</span>' : (/japanese ver\.?\)/i.test(String(s.title)) ? '<span class="lc-badge b-jp">VERSI JP</span>' : '');
    elBadge.innerHTML = '<span class="pulse-dot"></span>Detail Lagu — ' + g.name + (vbadge ? ' ' + vbadge : '');
    elTitle.textContent = s.title;
    elSub.textContent = g.name + ' · Streaming ' + (plat === 'melon' ? 'MelOn' : 'Spotify') + ' · ' + (g.agency || '');
    var alb = albumOf(g, s.title);
    var sgl = alb ? null : singleOf(g, s.title);
    var rel = alb || sgl || relOfTrack(g, s.title);
    var melon = melonOf(g, s.title);
    var albumTxt = ICONS.album + ' ';
    if (rel) {
      var tLabel = { full: 'Album Penuh', mini: 'Mini Album', 'single-album': 'Single Album', single: 'Single Digital', live: 'Album Live' }[rel.type] || 'Rilisan';
      albumTxt += tLabel + ': <a class="row-link" href="album.html?artist=' + qg + '&album=' + T.slug(rel.name) + '">' + esc(rel.name) + '</a>';
    } else {
      albumTxt += 'Single';
    }
    elAlbum.innerHTML = albumTxt +
      (plat === 'melon' && melon ? ' · Real-Time #' + (melon.latest || '—') : '');
    elDaily.innerHTML = ICONS.pulse + ' Harian +' + fmtFull(s.daily) +
      (plat === 'spotify' ? ' ' + chgHTML(s.daily, s.total) : '');
    elArtistLink.innerHTML =
      '<a class="as-chip" href="artist.html?artist=' + qg + '">' + g.name + '</a>' +
      '<a class="as-chip" href="artist.html?artist=' + qg + '#artistSpotify">Semua Lagu</a>' +
      (mv ? '<a class="as-chip" href="' + T.videoUrl(mv) + '">Halaman MV</a>' : '') +
      '<a class="as-chip" target="_blank" rel="noopener" href="https://open.spotify.com/search/' + encodeURIComponent(g.name + ' ' + s.title) + '">Buka di Spotify ' + ICONS.arrow + '</a>';
    document.title = s.title + ' — ' + g.name + ' — K-POP PULSE';
    elArtistBtn.href = 'artist.html?artist=' + qg;
  }

  /* ---------- Stat boxes (mengikuti platform) ---------- */
  function renderStats(g, s, h, plat) {
    var melon = melonOf(g, s.title);

    /* Tampilan MelOn: semua kotak berisi data MelOn */
    if (plat === 'melon') {
      var mList = (g.melon && g.melon.songs) || [];
      var byTotalM = mList.slice().sort(function (a, b) { return (b.total || 0) - (a.total || 0); });
      var mRank = '—';
      for (var j = 0; j < byTotalM.length; j++) { if (byTotalM[j] === melon) { mRank = j + 1; break; } }
      var t100 = melon && melon.peakTop100 != null ? melon.peakTop100 : (melon && melon.peak);
      var h100 = melon && melon.peakHot100;
      elStats.innerHTML =
        statBox(ICONS.eye, 'Total Streaming MelOn', melon ? fmtFull(melon.total || 0) : '—',
          melon ? '+' + fmtFull(melonDailyOf(melon)) + '/hari · ' + fmtFull(melon.listeners) + ' pendengar' : 'tidak dipantau di MelOn', 'vs-yt') +
        statBox(ICONS.calendar, 'Peringkat di MelOn', '#' + mRank,
          'dari ' + mList.length + ' lagu yang dipantau', 'vs-age') +
        statBox(ICONS.pulse, 'Posisi Real-Time', melon ? '#' + (melon.latest || '—') : '—',
          'chart harian MelOn hari ini', 'vs-daily') +
        statBox(ICONS.up, 'Puncak Chart', melon ? melonPeakTxt(melon) : '—',
          'peringkat tertinggi TOP 100 & HOT 100', 'vs-like');
      return;
    }

    /* Tampilan Spotify (default) */
    var songs = (g.spotify && g.spotify.songs) || [];
    var byTotal = songs.slice().sort(function (a, b) { return b.total - a.total; });
    var byDaily = songs.slice().sort(function (a, b) { return b.daily - a.daily; });
    var rankTotal = '—', rankDaily = '—';
    var i;
    for (i = 0; i < byTotal.length; i++) { if (byTotal[i] === s) { rankTotal = i + 1; break; } }
    for (i = 0; i < byDaily.length; i++) { if (byDaily[i] === s) { rankDaily = i + 1; break; } }

    var avg7 = Math.round(avg(h.daily, 7));
    var avg28 = Math.round(avg(h.daily, 28));
    var ms = T.songMilestones(effSong(g, s));

    elStats.innerHTML =
      statBox(ICONS.eye, 'Total Streaming', fmtFull(s.total),
        '+' + fmtFull(s.daily) + '/hari · rata-rata 7 hari +' + fmtFull(avg7), 'vs-yt') +
      statBox(ICONS.pulse, 'Perubahan Harian', '+' + fmtFull(s.daily) + ' (' + chgTxt(s.daily, s.total) + ')',
        'perubahan hari ini — angka & persen (+/-)', 'vs-daily') +
      statBox(ICONS.calendar, 'Peringkat Lagu', '#' + rankTotal,
        'dari ' + songs.length + ' lagu se-artis · harian ke-' + rankDaily, 'vs-age') +
      statBox(ICONS.pulse, 'Pertumbuhan 7 Hari', '+' + fmtFull(avg7),
        'rata-rata harian minggu ini', 'vs-daily', trendBadge(avg7, avg28)) +
      statBox(ICONS.target, 'Target Berikutnya', ms.target ? fmtCompact(ms.target.step) + ' streaming' : '—',
        ms.target ? 'sisa ' + fmtFull(ms.target.remain) + ' streaming lagi' : 'semua milestone tercapai', 'vs-like');
  }

  function statBox(icon, label, value, note, cls, extra) {
    return '<div class="vh-stat ' + cls + '">' +
      '<span class="vh-stat-icon">' + icon + '</span>' +
      '<div><small>' + label + '</small><strong>' + value + '</strong><em>' + note + '</em>' +
      (extra || '') + '</div>' +
    '</div>';
  }

  /* ---------- Range tabs ---------- */
  function renderRanges() {
    elRanges.innerHTML = RANGES.map(function (r) {
      return '<button type="button" class="sp-tab' + (String(r.key) === String(range) ? ' active' : '') + '" data-range="' + r.key + '">' + r.label + '</button>';
    }).join('');
  }

  /* ---------- Grafik platform asal (Spotify / MelOn saja) ---------- */
  function renderChart(g, s, mv, plat) {
    var isMelon = plat === 'melon';
    var h = isMelon ? melonHistory(g, s, mv)
                    : T.songMilestones(effSong(g, s)).history;
    if (!h || !h.dates || !h.dates.length) return;

    var n = h.dates.length;
    var take = range === 'all' ? n : Math.min(range, n);
    var dates = h.dates.slice(n - take);
    var cum = h.cum.slice(n - take);

    /* Judul, legenda & catatan mengikuti platform — tanpa kurva
       platform lain (permintaan: buka Spotify ya tampil Spotify). */
    if (elChartTitle) elChartTitle.textContent = isMelon ? 'Pertumbuhan Streaming MelOn' : 'Pertumbuhan Streaming Spotify';
    if (elLgSp) elLgSp.hidden = isMelon;
    if (elLgYt) elLgYt.hidden = true;
    if (elLgMelon) elLgMelon.hidden = !isMelon;
    if (elNote) {
      elNote.textContent = isMelon
        ? 'Kurva MelOn berakhir di angka terkini hari ini — direkonstruksi dari total streaming & pendengar harian lagu ini.'
        : 'Kurva Spotify berakhir di angka terkini hari ini — direkonstruksi sejak lagu ini dirilis.';
    }

    /* header rentang tanggal ala tracker: "23 Okt – 28 Nov 2026 · 38 hari" */
    var elRange2 = document.getElementById('shRange2');
    if (elRange2 && dates.length) {
      var firstD = dates[0], lastD = dates[dates.length - 1];
      var yearTxt = firstD.getFullYear() !== lastD.getFullYear() ? ' ' + firstD.getFullYear() : '';
      var lastYear = ' ' + lastD.getFullYear();
      elRange2.innerHTML = '<b>' + firstD.getDate() + ' ' + BULAN[firstD.getMonth()] + yearTxt +
        ' – ' + lastD.getDate() + ' ' + BULAN[lastD.getMonth()] + lastYear + '</b> · ' +
        take + ' hari sejak rilis · <span class="rg-latest">TERBARU</span>';
      elRange2.hidden = false;
    } else if (elRange2) {
      elRange2.hidden = true;
    }

    T.chart(document.getElementById('shCanvas'), {
      series: [isMelon
        ? { name: 'MelOn', color: MELON_COLOR, data: cum }
        : { name: 'Spotify', color: SP_COLOR, data: cum }],
      dates: dates,
      fill: true,
      onHover: function (i) {
        if (i < 0) { elTooltip.hidden = true; return; }
        var val = cum[i];
        var delta = val != null && i > 0 && cum[i - 1] != null ? val - cum[i - 1] : (val != null ? val : null);
        elTooltip.innerHTML =
          '<b>' + (dates[i] ? fmtDateShort(dates[i]) : '—') + '</b>' +
          '<span class="tt-row"><i class="' + (isMelon ? 'lg-melon' : 'lg-sp') + '"></i>' + (isMelon ? 'MelOn' : 'Spotify') +
          ' <b>' + (val == null ? '—' : fmtFull(val)) + '</b></span>' +
          '<span class="tt-row tt-delta"><i></i>Hari itu <b>' + (delta == null ? '—' : '+' + fmtFull(delta)) + '</b></span>';
        elTooltip.hidden = false;
        T.placeTooltip(elTooltip, take <= 1 ? 0 : (i / (take - 1)) * 100);
      }
    });
  }

  /* ---------- Grid bawah: milestone + versi ---------- */
  function renderGrid(g, s, plat) {
    var eff = effSong(g, s);
    var ms = T.songMilestones(eff);
    var base = baseOf(s.title);   /* judul dasar tanpa suffix varian */

    /* panel kiri: milestone Spotify (tampilan Spotify) atau
       ringkasan chart MelOn (tampilan MelOn) */
    var msHTML;
    if (plat === 'melon') {
      var melon = melonOf(g, s.title);
      var t100 = melon && melon.peakTop100 != null ? melon.peakTop100 : (melon && melon.peak);
      var h100 = melon && melon.peakHot100;
      msHTML = '<div class="ms-panel vh-panel">' +
        '<p class="ms-title">' + ICONS.melon + 'Performa Chart MelOn</p>' +
        '<div class="vh-target-row"><span>Posisi Real-Time hari ini</span><b>' + (melon ? '#' + (melon.latest || '—') : '—') + '</b></div>' +
        '<div class="vh-target-row"><span>Puncak TOP 100</span><b>' + (t100 != null ? '#' + t100 : '—') + '</b></div>' +
        '<div class="vh-target-row"><span>Puncak HOT 100</span><b>' + (h100 != null ? '#' + h100 : '—') + '</b></div>' +
        '<div class="vh-target-row"><span>Pendengar harian</span><b>' + (melon ? fmtFull(melon.listeners) : '—') + '</b></div>' +
        '<div class="vh-target-row"><span>Total streaming</span><b>' + (melon ? fmtFull(melon.total || 0) : '—') + '</b></div>' +
      '</div>';
    } else {
      msHTML = '<div class="ms-panel vh-panel">' +
        '<p class="ms-title">' + ICONS.target + 'Milestone Streaming</p>' +
        (ms.target ?
          '<div class="vh-target">' +
            '<div class="vh-target-row"><span>Target berikutnya</span><b>' + fmtCompact(ms.target.step) + ' streaming</b></div>' +
            '<div class="ms-bar"><i style="--w:' + Math.min(100, (s.total / ms.target.step) * 100).toFixed(1) + '%"></i></div>' +
            '<div class="vh-target-meta"><span>Sisa <b>' + fmtFull(ms.target.remain) + '</b> streaming</span></div>' +
          '</div>' : '') +
        '<div class="vh-ms-list">' +
          ms.achieved.slice().reverse().map(function (m) {
            return '<div class="vh-ms-item"><span class="vh-ms-check">✓</span><b>' + fmtCompact(m.step) + '</b><span class="vh-ms-date">' + m.date + '</span></div>';
          }).join('') +
        '</div>' +
      '</div>';
    }

    /* ---- Panel "Semua versi & muncul juga" — hanya menampilkan
       versi dari platform yang sedang dilihat (MV / Spotify /
       MelOn); pindah lewat tab kecil di dalam panel. ---- */
    var active = verTab || (from === 'melon' ? 'melon' : from === 'mv' ? 'mv' : 'spotify');
    var tabsHTML = [['mv', 'Video MV'], ['spotify', 'Spotify'], ['melon', 'MelOn']].map(function (t) {
      return '<button type="button" class="sp-tab' + (t[0] === active ? ' active' : '') + '" data-vtab="' + t[0] + '">' + t[1] + '</button>';
    }).join('');

    /* video resmi dengan judul lagu yang sama (versi MV/PV/DP) */
    function verRow(v) {
      var badge = T.CAT_BADGE[v.cat] || 'VIDEO';
      var bcls = v.cat === 'mv' ? 'b-mv' : (v.cat === 'pv' ? 'b-pv' : 'b-dp');
      var tmb = v.id ? '<img class="vid-thumb" loading="lazy" alt="" src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg">' : '';
      return '<a class="vh-ver-item is-link" href="' + T.videoUrl(v) + '">' + tmb +
        '<span class="lc-badge ' + bcls + '">' + badge + '</span><b>' + v.title + '</b>' +
        '<span class="vid-date">' + fmtCompact(v.total) + ' views · +' + fmtFull(v.daily) + '/hari</span>' + ICONS.arrow + '</a>';
    }

    /* cover/thumb resmi untuk baris versi Spotify & MelOn */
    function coverThumbOf(g, v) {
      var rel = null;
      if (isLiveTrack(g, v)) rel = liveReleaseOf(g, v);
      if (!rel) rel = relOfTrack(g, v.title);
      if (!rel) rel = albumOf(g, v.title) || singleOf(g, v.title);
      if (rel && rel.cover) return '<img class="vid-thumb is-cover" loading="lazy" alt="Cover resmi ' + esc(rel.name) + '" src="' + rel.cover + '">';
      var mv2 = mvOf(g, v.title);
      if (mv2 && mv2.id) return '<img class="vid-thumb" loading="lazy" alt="" src="https://i.ytimg.com/vi/' + mv2.id + '/mqdefault.jpg">';
      return '<span class="vid-thumb thumb-fallback">' + (String(v.title).trim()[0] || '?').toUpperCase() + '</span>';
    }

    var bodyHTML = '';
    if (active === 'mv') {
      var related = ((g.yt && g.yt.videos) || []).filter(function (x) {
        var t = x.title.toLowerCase();
        return t === base ||
          t.indexOf(base + ' ') === 0 ||
          t.indexOf(base + ' (') === 0 ||
          t.replace(/\s*\((m\/v|mv|music video)\)\s*$/i, '').trim() === base;
      }).sort(function (a, b) { return b.total - a.total; });
      bodyHTML = related.map(verRow).join('');
      if (!bodyHTML) bodyHTML = '<p class="panel-empty">Belum ada video resmi dengan judul lagu ini.</p>';
    } else if (active === 'spotify') {
      var spVers = ((g.spotify && g.spotify.songs) || []).filter(function (x) { return baseOf(x.title) === base; })
        .sort(function (a, b) { return b.total - a.total; });
      bodyHTML = spVers.map(function (v) {
        var vbadge = isLiveTrack(g, v) ? '<span class="lc-badge b-live">LIVE</span>' : (/japanese ver\.?\)/i.test(String(v.title)) ? '<span class="lc-badge b-jp">VERSI JP</span>' : '');
        return '<a class="vh-ver-item is-link' + (v === s ? ' is-current' : '') + '" href="' + T.songUrl(qg, v.title, 'spotify') + '">' +
          coverThumbOf(g, v) + vbadge + '<b>' + esc(v.title) + '</b>' +
          '<span class="vid-date">' + fmtCompact(v.total) + ' streaming · +' + fmtFull(v.daily) + '/hari · ' + chgTxt(v.daily, v.total) + '</span>' + ICONS.arrow + '</a>';
      }).join('');
      if (!bodyHTML) bodyHTML = '<p class="panel-empty">Belum ada versi lain di Spotify.</p>';
    } else {
      var meVers = ((g.melon && g.melon.songs) || []).filter(function (x) { return baseOf(x.title) === base; })
        .sort(function (a, b) { return (b.total || 0) - (a.total || 0); });
      bodyHTML = meVers.map(function (v) {
        var vbadge = /japanese ver\.?\)/i.test(String(v.title)) ? '<span class="lc-badge b-jp">VERSI JP</span>' : '';
        return '<a class="vh-ver-item is-link' + (String(v.title).toLowerCase() === String(s.title).toLowerCase() ? ' is-current' : '') + '" href="' + T.songUrl(qg, v.title, 'melon') + '">' +
          coverThumbOf(g, v) + vbadge + '<b>' + esc(v.title) + '</b>' +
          '<span class="vid-date">' + fmtCompact(v.total || 0) + ' streaming · ' + fmtFull(v.listeners) + ' pendengar/hari</span>' + ICONS.arrow + '</a>';
      }).join('');
      if (!bodyHTML) bodyHTML = '<p class="panel-empty">Belum ada versi lain yang dipantau di MelOn.</p>';
    }

    var verHTML = '<div class="ms-panel vh-panel">' +
      '<p class="ms-title">' + ICONS.film + 'Semua Versi &amp; Muncul Juga</p>' +
      '<div class="sp-tabs ver-tabs">' + tabsHTML + '</div>' +
      '<div class="vh-ver-list">' + bodyHTML + '</div>' +
    '</div>';

    elGrid.innerHTML = msHTML + verHTML;
  }

  /* ---------- Render & interaksi ---------- */
  function renderAll() {
    var r = resolve();
    if (!r.g || !r.s) return;
    currentGroup = r.g;
    currentSong = r.s;
    currentMv = mvOf(r.g, r.s.title);
    var plat = effPlat(r.g, r.s);
    var eff = effSong(r.g, r.s);
    var h = T.songMilestones(eff).history;
    renderHead(r.g, r.s, currentMv, plat);
    renderStats(r.g, r.s, h, plat);
    renderRanges();
    renderChart(r.g, r.s, currentMv, plat);
    renderGrid(r.g, r.s, plat);
  }

  renderAll();

  elRanges.addEventListener('click', function (e) {
    var btn = e.target.closest('.sp-tab');
    if (!btn) return;
    var val = btn.getAttribute('data-range');
    range = val === 'all' ? 'all' : parseInt(val, 10);
    renderRanges();
    if (currentSong) renderChart(currentGroup, currentSong, currentMv, effPlat(currentGroup, currentSong));
  });

  /* Tab platform di panel versi: hanya versi platform terpilih */
  elGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-vtab]');
    if (!btn) return;
    verTab = btn.getAttribute('data-vtab') || null;
    if (currentSong) renderGrid(currentGroup, currentSong, effPlat(currentGroup, currentSong));
  });

  document.addEventListener('kp:data', function () {
    renderAll();
  });
})();

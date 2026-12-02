/* ============================================================
   K-POP PULSE — js/artist.js
   Halaman Artis (?artist=babymonster|treasure|hearts2hearts|all)
   Gaya tracker totals (semacam bm-tracker):
   - Jam KST live di hero
   - Blok TOTALS 3 platform (angka besar + delta harian + tren)
   - Grafik total kumulatif YouTube & Spotify & MelOn, rentang
     1 Minggu / 1 Bulan / 6 Bulan / 1 Tahun / Semua (ketiga kurva
     dipotong ke rentang tanggal yang sama)
   - Thumbnail resmi YouTube (MV) di katalog & tabel lagu
   - Dropdown pilih platform (YouTube / Spotify / MelOn) agar
     tidak perlu scroll jauh untuk melihat data per platform
   - Katalog video (MV/PV/DP), lagu, album & single Spotify
     (klik lagu -> song.html), chart MelOn (TOP 100 & HOT 100)
   - Tabel tetap (fixed) tanpa scroll ke samping + baris TOTAL
     di lagu/album/single/video + versi JP tidak tampil di Spotify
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

  var ICONS = {
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.73 12l-6.18 3.57z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.48-.12-.48.12-1.021.48-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.018.419 1.56-.299.421-1.02.599-1.499.3z"/></svg>',
    melon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#00CD3C"/><path d="M5.4 14.8a6.6 6.6 0 0 1 13.2 0z" fill="#FFFFFF"/><circle cx="9.1" cy="12.9" r="0.95" fill="#00CD3C"/><circle cx="12" cy="11.9" r="0.95" fill="#00CD3C"/><circle cx="14.9" cy="12.9" r="0.95" fill="#00CD3C"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14m6-6-6 6-6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  var CATS = T.CATS;
  var gid = 'babymonster';
  var catTag = 'all';
  var ytSort = 'views';
  var melonSort = 'total';   /* urutan terbaik = total streaming terbanyak */
  var spTab = 'songs';
  var spSort = 'total';
  var range = 'all';   /* langsung ALL saat halaman dibuka */

  /* ---------- Dropdown platform (YouTube / Spotify / MelOn) ----------
     Bagian data detail ditampilkan satu platform saja supaya tidak
     harus scroll sampai bawah; pilih lewat dropdown di atasnya. */
  var PLAT_SECTIONS = { yt: 'artistCatalog', spotify: 'artistSpotify', melon: 'artistMelon' };
  function platFromHash() {
    var h = (window.location.hash || '').toLowerCase();
    if (h.indexOf('artistspotify') !== -1) return 'spotify';
    if (h.indexOf('artistmelon') !== -1) return 'melon';
    return 'yt';
  }
  var platView = platFromHash();
  function applyPlat() {
    Object.keys(PLAT_SECTIONS).forEach(function (k) {
      var el = document.getElementById(PLAT_SECTIONS[k]);
      if (el) el.classList.toggle('is-hidden', k !== platView);
    });
    var sel = document.getElementById('artistPlatSel');
    if (sel) sel.value = platView;
  }

  var params = new URLSearchParams(window.location.search);
  var q = (params.get('artist') || 'babymonster').toLowerCase();
  if (q === 'all' || DATA.groups[q]) gid = q;

  var elTitle = document.getElementById('artistTitle');
  var elSub = document.getElementById('artistSub');
  var elAgency = document.getElementById('artistAgency');
  var elCounts = document.getElementById('artistCounts');
  var elKst = document.getElementById('artistKst');
  var elSwitch = document.getElementById('artistSwitch');
  var elTotals = document.getElementById('artTotals');
  var elRanges = document.getElementById('artRanges');
  var elTooltip = document.getElementById('artTooltip');
  var elTags = document.getElementById('artistTags');
  var elVTable = document.getElementById('artistVideoTable');
  var elSpTabs = document.getElementById('artistSpTabs');
  var elSpPanel = document.getElementById('artistSpPanel');
  var elMelon = document.getElementById('artistMelonPanel');

  function artistChip(item) {
    if (!item._gname) return '';
    return '<span class="g-chip" style="--dot:' + item._dot + '">' + (item._short || '') + '</span>';
  }

  /* ---------- Jam KST (Asia/Seoul) — seperti tracker asli ---------- */
  function tickKst() {
    if (!elKst) return;
    try {
      var s = new Date().toLocaleTimeString('en-GB', {
        hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Seoul'
      });
      elKst.textContent = 'KST ' + s;
    } catch (e) {
      elKst.textContent = 'KST ' + new Date().toLocaleTimeString('id-ID');
    }
  }
  tickKst();
  setInterval(tickKst, 1000);

  /* ---------- Hero ---------- */
  function renderHero() {
    var g = T.getGroup(gid);
    if (!g) return;
    elTitle.innerHTML = g.name.split(' ').length > 1
      ? g.name.split(' ')[0] + ' <span class="grad-text">' + g.name.split(' ').slice(1).join(' ') + '</span>'
      : '<span class="grad-text">' + g.name + '</span>';
    elSub.textContent = g.isAll
      ? 'Gabungan seluruh video, lagu, album, dan chart dari ketiga artis fokus — angka dijumlahkan otomatis.'
      : 'Angka total, grafik pertumbuhan, katalog video, lagu, album, dan chart MelOn — diperbarui otomatis dari data terbaru.';
    elAgency.textContent = g.agency;
    var videos = (g.yt && g.yt.videos || []).length;
    var songs = (g.spotify && g.spotify.songs || []).length;
    var albums = (g.spotify && g.spotify.albums || []).length;
    elCounts.textContent = videos + ' video · ' + songs + ' lagu · ' + albums + ' album';
    document.title = g.name + ' — Totals Artis — K-POP PULSE';

    /* dropdown ganti artis (gabungan + 3 artis) */
    var opts = [{ id: 'all', label: 'Gabungan' }].concat(T.ORDER.map(function (id) {
      return { id: id, label: DATA.groups[id].name };
    }));
    elSwitch.innerHTML =
      '<label class="select-label" for="artistSwitchSel">Pilih Artis</label>' +
      '<select class="pulse-select" id="artistSwitchSel" aria-label="Pilih artis">' +
        opts.map(function (o) {
          return '<option value="' + o.id + '"' + (o.id === gid ? ' selected' : '') + '>' + o.label + '</option>';
        }).join('') +
      '</select>';
    var sel = document.getElementById('artistSwitchSel');
    if (sel) sel.addEventListener('change', function () {
      window.location.href = 'artist.html?artist=' + sel.value;
    });
  }

  /* Agregat seri harian dipindah ke js/tracker.js (KP_TRACKER.aggSeries)
     agar dipakai bersama kartu Total Chart di halaman Stats. */

  var YT_COLOR = '#FF3E8E';
  var SP_COLOR = '#1DB954';
  var MELON_COLOR = '#FFB020';

  /* Perkiraan delta streaming MelOn per hari dari jumlah pendengar */
  function melonDailyOf(s) { return Math.round((s.listeners || 0) * 3.05); }

  function sliceRange(series, r) {
    var n = series.dates.length;
    var size = r === 'all' ? n : Math.min(r, n);
    return {
      dates: series.dates.slice(n - size),
      cum: series.cum.slice(n - size),
      daily: series.daily.slice(n - size)
    };
  }

  /* ---------- Blok TOTALS ala tracker ---------- */
  function trendBadge(last7, last28) {
    if (!last28) return '';
    var pct = Math.round((last7 - last28) / last28 * 100);
    var up = pct >= 0;
    return '<span class="at-trend ' + (up ? 'up' : 'down') + '">' + (up ? ICONS.up : ICONS.down) +
      Math.abs(pct) + '% vs 28 hari</span>';
  }

  function totalBlock(cls, icon, label, big, delta, extra, trendHTML) {
    return '<article class="art-total ' + cls + '">' +
        '<header class="at-head">' +
          '<span class="at-icon">' + icon + '</span>' +
          '<small>' + label + '</small>' +
          '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
        '</header>' +
        '<strong class="at-big">' + fmtFull(big) + '</strong>' +
        '<div class="at-meta">' +
          '<span class="at-delta">' + delta + '</span>' +
          trendHTML +
        '</div>' +
        '<p class="at-extra">' + extra + '</p>' +
      '</article>';
  }

  function avg(arr, n) {
    if (!arr.length) return 0;
    var slice = arr.slice(-n);
    var s = 0;
    slice.forEach(function (x) { s += x; });
    return s / slice.length;
  }

  function renderTotals() {
    var g = T.getGroup(gid);
    if (!g) return;
    var yt = g.yt || {}, sp = g.spotify || {}, melon = g.melon || {};
    var videos = (yt.videos || []);
    var songs = (sp.songs || []);
    var dailyYt = videos.reduce(function (a, v) { return a + (v.daily || 0); }, 0);
    var topVideo = videos.slice().sort(function (a, b) { return b.total - a.total; })[0];
    var topSong = songs.slice().sort(function (a, b) { return b.daily - a.daily; })[0];
    var topAlbum = (sp.albums || []).slice().sort(function (a, b) { return b.daily - a.daily; })[0];
    var dailySp = sp.kworbDaily || songs.reduce(function (a, s) { return a + (s.daily || 0); }, 0);

    /* tren 7 vs 28 hari dari rekonstruksi gabungan */
    var sYt = T.aggSeries(videos.map(function (v) {
      return { title: v.title, released: v.released, total: v.total, daily: v.daily, cat: v.cat };
    }), '2023-11-01', gid);
    var sSp = T.aggSeries(songs.map(function (s) {
      return { title: s.title, released: s.released, total: s.total, daily: s.daily };
    }), '2024-01-01', gid);
    var sMe = T.aggSeries((melon.songs || []).map(function (s) {
      return { title: s.title, released: s.released, total: s.total || 0, daily: melonDailyOf(s) };
    }), '2023-11-01', gid);
    trendCache = { yt: sYt, sp: sSp, melon: sMe };

    /* Kartu totals pindah ke halaman Stats — di sini hanya menyiapkan
       trendCache untuk grafik; blok kartu digambar jika elemennya ada. */
    if (!elTotals) return;

    var tYt = trendBadge(avg(sYt.daily, 7), avg(sYt.daily, 28));
    var tSp = trendBadge(avg(sSp.daily, 7), avg(sSp.daily, 28));
    var tMe = trendBadge(avg(sMe.daily, 7), avg(sMe.daily, 28));

    elTotals.innerHTML =
      totalBlock('a-yt', ICONS.yt, 'YouTube — Total Views Kanal',
        (yt.totalViews || {}).value || 0,
        '+' + fmtFull(dailyYt) + ' views/hari',
        topVideo ? 'MV teratas: <b>' + topVideo.title + '</b> ' + fmtFull(topVideo.total) + ' (+' + fmtFull(topVideo.daily) + '/hari)' : '',
        tYt) +
      totalBlock('a-sp', ICONS.spotify, 'Spotify — Total Streaming (kworb)',
        (sp.totalStreams || {}).value || 0,
        '+' + fmtFull(dailySp) + ' streaming/hari',
        topSong ? 'Lagu terhangat: <b>' + topSong.title + '</b> ' + fmtFull(topSong.total) + ' (+' + fmtFull(topSong.daily) + '/hari)' : '',
        tSp) +
      totalBlock('a-melon', ICONS.melon, 'MelOn — Total Streaming',
        (melon.songs || []).reduce(function (a, s) { return a + (s.total || 0); }, 0),
        '+' + fmtFull((melon.songs || []).reduce(function (a, s) { return a + melonDailyOf(s); }, 0)) + ' streaming/hari',
        'Lagu teratas: <b>' + (melon.top || '—') + '</b> · ' + (melon.songs || []).length + ' lagu dipantau · pendengar gabungan ±' + fmtCompact((melon.songs || []).reduce(function (a, s) { return a + (s.listeners || 0); }, 0)) + '/hari' + (topAlbum ? ' · Album: <b>' + topAlbum.name + '</b> +' + fmtFull(topAlbum.daily) + '/hari' : ''),
        tMe);
  }

  /* ---------- Grafik total (1 Minggu / 1 Bulan / 6 Bulan / 1 Tahun / Semua) ---------- */
  var RANGES = [
    { key: 'week', label: '1 Minggu', size: 7 },
    { key: 'month', label: '1 Bulan', size: 30 },
    { key: 'half', label: '6 Bulan', size: 180 },
    { key: 'year', label: '1 Tahun', size: 365 },
    { key: 'all', label: 'Semua', size: 'all' }
  ];
  var trendCache = null;
  var chartInst = null;

  function renderRanges() {
    if (!elRanges) return;
    elRanges.innerHTML = RANGES.map(function (r) {
      return '<button type="button" class="sp-tab' + (r.key === range ? ' active' : '') + '" data-range="' + r.key + '">' + r.label + '</button>';
    }).join('');
  }

  /* Samakan awal kurva: ketiga platform dipotong ke rentang tanggal
     yang sama (mulai dari data platform termuda) sehingga garis
     Spotify/MelOn tidak lagi "muncul kemudian" di tengah grafik. */
  function alignSeries(a, b, c) {
    var parts = [a, b, c].filter(function (s) { return s && s.dates && s.dates.length; });
    if (!parts.length) return null;
    var start = parts.map(function (s) { return s.dates[0].getTime(); })
      .sort(function (x, y) { return y - x; })[0];
    function cut(s) {
      var off = 0;
      while (off < s.dates.length && s.dates[off].getTime() < start) off++;
      return { dates: s.dates.slice(off), cum: s.cum.slice(off), daily: s.daily.slice(off) };
    }
    var y = cut(a), s = cut(b), m = cut(c);
    var n = Math.min(y.cum.length, s.cum.length, m.cum.length);
    if (!n) return null;
    function trim(x) {
      return { dates: x.dates.slice(0, n), cum: x.cum.slice(0, n), daily: x.daily.slice(0, n) };
    }
    return { yt: trim(y), sp: trim(s), melon: trim(m), n: n };
  }

  function deltaAt(series, i) {
    var v = series.cum[i];
    if (v == null) return null;
    if (i > 0 && series.cum[i - 1] != null) return v - series.cum[i - 1];
    return series.daily[i] != null ? series.daily[i] : 0;
  }

  function renderChart() {
    if (!elRanges || !trendCache) return;
    var r = RANGES.filter(function (x) { return x.key === range; })[0] || RANGES[1];
    var al = alignSeries(trendCache.yt, trendCache.sp, trendCache.melon);
    if (!al) return;
    var y = sliceRange(al.yt, r.size);
    var s = sliceRange(al.sp, r.size);
    var m = sliceRange(al.melon, r.size);
    var n = y.dates.length;
    if (!n) return;

    chartInst = T.chart(document.getElementById('artCanvas'), {
      series: [
        { name: 'YouTube', color: YT_COLOR, data: y.cum },
        { name: 'Spotify', color: SP_COLOR, data: s.cum },
        { name: 'MelOn', color: MELON_COLOR, data: m.cum }
      ],
      dates: y.dates,
      fill: true,
      onHover: function (i) {
        if (i < 0) { elTooltip.hidden = true; return; }
        var d = y.dates[i] || s.dates[i] || m.dates[i];
        var yd = deltaAt(y, i) || 0;
        var sd = deltaAt(s, i);
        var md = deltaAt(m, i);
        /* ringkas: total + (+harian) dalam kurung, tanpa baris terpisah */
        elTooltip.innerHTML =
          '<b>' + (d ? fmtDateShort(d) : '—') + '</b>' +
          '<span class="tt-row"><i class="lg-views"></i>YouTube <b>' + fmtFull(y.cum[i]) +
            '</b> <small>(+' + fmtCompact(yd) + ')</small></span>' +
          '<span class="tt-row"><i class="lg-sp"></i>Spotify <b>' + (s.cum[i] == null ? '—' : fmtFull(s.cum[i])) +
            '</b> <small>' + (sd == null ? '' : '(+' + fmtCompact(sd) + ')') + '</small></span>' +
          '<span class="tt-row"><i class="lg-melon"></i>MelOn <b>' + (m.cum[i] == null ? '—' : fmtFull(m.cum[i])) +
            '</b> <small>' + (md == null ? '' : '(+' + fmtCompact(md) + ')') + '</small></span>';
        elTooltip.hidden = false;
        var pct = n <= 1 ? 0 : (i / (n - 1)) * 100;
        /* Tooltip di bawah grafik agar kurva tetap terlihat penuh */
        T.placeTooltip(elTooltip, pct);
      }
    });
  }

  /* ---------- Thumbnail resmi ---------- */
  function thumbImg(id, cls) {
    return '<img class="vid-thumb' + (cls ? ' ' + cls : '') + '" loading="lazy" alt="" src="https://i.ytimg.com/vi/' + id + '/mqdefault.jpg">';
  }

  function thumbOf(v) {
    if (v && v.id) return thumbImg(v.id);
    var ini = (String((v && v.title) || '?').trim()[0] || '?').toUpperCase();
    return '<span class="vid-thumb thumb-fallback">' + ini + '</span>';
  }

  /* Thumbnail untuk lagu Spotify/MelOn: utamakan COVER RESMI rilisan
     (album/EP/single album/single digital tempat lagu ini berada —
     art resmi dari Spotify), lalu thumbnail MV resmi, baru huruf awal. */
  function releaseOfTitle(g, title) {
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

  function coverImg(url, alt) {
    return '<img class="vid-thumb is-cover" loading="lazy" alt="' + (alt || 'Cover resmi') + '" src="' + url + '">';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* LIVE hanya jika ditandai eksplisit: flag live, judul "Live
     Version", atau note live — bukan karena tanggal sama dengan
     rilisan live (versi (Japanese Ver.) bukan versi live). */
  function isLiveTrack(g, s) {
    if (!s) return false;
    return !!(s.live || /live version/i.test(String(s.title || '')) || (s.note && /live/i.test(s.note)));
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

  /* Badge varian lagu: LIVE (versi konser) / VERSI JP */
  function variantBadge(g, s) {
    if (!s) return '';
    if (isLiveTrack(g, s)) return '<span class="lc-badge b-live">LIVE</span>';
    if (/japanese ver\.?\)/i.test(String(s.title || ''))) return '<span class="lc-badge b-jp">VERSI JP</span>';
    return '';
  }

  /* Perubahan harian dalam bentuk persen — dibanding HARIAN KEMARIN
     (bukan total kemarin) supaya tandanya SELALU sama dengan Selisih
     Harian: kemarin 300, hari ini 200 → selisih -100 dan
     perubahan -33,33% (sebelumnya + karena dibanding total). */
  function chgPct(daily, yest) {
    if (yest == null || yest <= 0) return null;
    return ((daily || 0) - yest) / yest * 100;
  }
  function chgTxt(daily, yest) {
    var p = chgPct(daily, yest);
    if (p == null) return '—';
    return (p >= 0 ? '+' : '-') + Math.abs(p).toFixed(2).replace('.', ',') + '%';
  }
  function chgHTML(daily, yest) {
    var p = chgPct(daily, yest);
    if (p == null) return '<span class="chg-pct flat">—</span>';
    return '<span class="chg-pct ' + (p >= 0 ? 'up' : 'down') + '">' + chgTxt(daily, yest) + '</span>';
  }

  /* Selisih harian: angka hari ini dikurangi hari sebelumnya.
     Contoh: kemarin 300, hari ini 200 → -100. Nilai kemarin
     diambil dari kurva harian deterministik (genHistory) sehingga
     konsisten dengan grafik. */
  function yesterdayDaily(s) {
    var h = T.genHistory({ title: s.title, released: s.released || '2026-01-01', total: s.total || 0, daily: s.daily || 1, cat: 'song', _g: gid });
    var d = h.daily || [];
    return d.length >= 2 ? d[d.length - 2] : (d[0] || 0);
  }
  function selisihOf(s) {
    return (s.daily || 0) - yesterdayDaily(s);
  }
  function selisihHTML(s) {
    var n = selisihOf(s);
    var cls = n >= 0 ? 'up' : 'down';
    return '<span class="chg-pct ' + cls + '">' + (n >= 0 ? '+' : '-') + fmtFull(Math.abs(n)) + '</span>';
  }

  /* Varian Melon (kolom sama seperti Spotify): harian = pendengar x
     ±3,05 putaran (estimasi), selisih harian = hari ini dibanding kemarin. */
  function melonYesterdayOf(s) {
    var h = T.genHistory({ title: s.title, released: s.released || '2026-01-01', total: s.total || 0, daily: melonDailyOf(s), cat: 'melon', _g: gid });
    var d = h.daily || [];
    return d.length >= 2 ? d[d.length - 2] : (d[0] || 0);
  }
  /* ---------- Likes & posisi chart MelOn ----------
     Likes: nilai terpinah untuk 4 lagu utama BABYMONSTER (referensi
     tracker), sisanya estimasi deterministik 0,12%–0,19% dari total
     streaming — stabil per judul di semua halaman. */
  function titleHash(t) {
    t = String(t || '').toUpperCase();
    var h = 5381;
    for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
    return h;
  }
  var MELON_LIKE_PIN = { 'DRIP': 75968, 'SHEESH': 102400, 'FOREVER': 41200, 'CHOOM': 12207 };
  function melonLikesOf(s) {
    if (s.likes != null) return s.likes;
    if (MELON_LIKE_PIN[s.title] != null) return MELON_LIKE_PIN[s.title];
    var ratio = 0.0012 + (titleHash(s.title) % 8) * 0.0001;
    return Math.round((s.total || 0) * ratio);
  }
  /* Posisi real-time + perubahan posisi harian (▲ naik / ▼ turun),
     diturunkan dari pendengar hari ini vs kemarin (deterministik). */
  function melonPosHTML(s) {
    if (s.latest == null) return '<span class="pos-out">—</span>';
    var today = melonDailyOf(s);
    var yest = melonYesterdayOf(s);
    if (yest <= 0 || today <= 0) return '<b>#' + s.latest + '</b> <span class="pos-out">—</span>';
    var ratio = (today - yest) / yest;
    if (Math.abs(ratio) < 0.004) return '<b>#' + s.latest + '</b> <span class="pos-flat">0</span>';
    var mag = Math.max(1, Math.min(99, Math.round(Math.abs(ratio) * 45)));
    return '<b>#' + s.latest + '</b> <span class="chg-pct ' + (ratio > 0 ? 'up' : 'down') + '">' + (ratio > 0 ? '▲' : '▼') + mag + '</span>';
  }
  /* Penanda TITLE TRACK: lagu yang punya Music Video resmi sendiri,
     dibaca otomatis dari katalog YouTube (berlaku semua artis). */
  var mvTitleCache = null;
  var mvTitleCacheGid = null;
  function mvTitleSetOf(g) {
    if (mvTitleCache && mvTitleCacheGid === gid) return mvTitleCache;
    var set = {};
    ((g && g.yt && g.yt.videos) || []).forEach(function (v) {
      if (v.cat !== 'mv') return;
      set[String(v.title).toLowerCase().trim().replace(/\s*\(m\/v\)\s*$/i, '').trim()] = true;
    });
    mvTitleCache = set;
    mvTitleCacheGid = gid;
    return set;
  }
  function titleTrackBadge(g, s) {
    var key = String(s.title || '').toLowerCase().trim();
    return mvTitleSetOf(g)[key] ? '<span class="lc-badge b-tt">TITLE TRACK</span>' : '';
  }

  /* Lebar kolom tetap (table-layout: fixed) supaya tabel tidak pernah
     melebar/scroll ke samping; kolom judul otomatis mengambil sisa. */
  var CG = {
    six:    '<colgroup><col style="width:44px"><col><col style="width:12%"><col style="width:11%"><col style="width:17%"><col style="width:12%"></colgroup>',
    songs7: '<colgroup><col style="width:44px"><col><col style="width:11%"><col style="width:10%"><col style="width:13%"><col style="width:11%"><col style="width:16%"></colgroup>',
    rel6:   '<colgroup><col style="width:44px"><col><col style="width:12%"><col style="width:12%"><col style="width:16%"><col style="width:12%"></colgroup>',
    melonBest: '<colgroup><col style="width:44px"><col><col style="width:9%"><col style="width:9%"><col style="width:13%"><col style="width:12%"><col style="width:15%"></colgroup>'
  };

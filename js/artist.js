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
     diturunkan dari pendengar hari ini vs kemarin (deterministik).
     Gaya sesuai referensi: "#200 (▲ 4)" — posisi tebal, perubahan
     miring dalam kurung. */
  function melonPosHTML(s) {
    if (s.latest == null) return '<span class="m-chip">-</span>';
    var today = melonDailyOf(s);
    var yest = melonYesterdayOf(s);
    if (yest <= 0 || today <= 0) return '<span class="m-chip">#' + s.latest + '</span>';
    var ratio = (today - yest) / yest;
    if (Math.abs(ratio) < 0.004) return '<span class="m-chip">#' + s.latest + '<i class="pos-delta pos-flat">( 0 )</i></span>';
    var mag = Math.max(1, Math.min(99, Math.round(Math.abs(ratio) * 45)));
    return '<span class="m-chip">#' + s.latest + '<i class="pos-delta chg-pct ' + (ratio > 0 ? 'up' : 'down') + '">( ' + (ratio > 0 ? '▲' : '▼') + ' ' + mag + ' )</i></span>';
  }
  /* Kotak kecil untuk angka chart & likes — seperti desain referensi */
  function mChip(inner) {
    return '<span class="m-chip">' + inner + '</span>';
  }
  function rankOrNull(v) {
    return v != null ? mChip('#' + v) : mChip('-');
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
    melonBest: '<colgroup><col style="width:44px"><col><col style="width:11%"><col style="width:9%"><col style="width:9%"><col style="width:14%"><col style="width:12%"><col style="width:16%"></colgroup>'
  };

  function thumbForSong(g, s) {
    var rel = isLiveTrack(g, s) ? liveReleaseOf(g, s) : null;   /* cover album live dulu */
    if (!rel) rel = releaseOfTitle(g, s.title);
    if (!rel && /japanese ver\.?\)/i.test(String(s.title))) {
      rel = releaseOfTitle(g, String(s.title).replace(/\s*\(japanese ver\.?\)\s*/i, ''));
    }
    if (rel && rel.cover) return coverImg(rel.cover, 'Cover resmi ' + rel.name);
    var vids = (g && g.yt && g.yt.videos) || [];
    var t = String(s.title).toLowerCase().trim();
    var anyId = null;
    for (var i = 0; i < vids.length; i++) {
      var vt = vids[i].title.toLowerCase().trim();
      var base = vt.replace(/\s*\((m\/v|mv|music video)\)\s*$/i, '').trim();
      var hit = vt === t || base === t || vt.indexOf(t + ' ') === 0;
      if (!hit) continue;
      if (vids[i].cat === 'mv' && vids[i].id) return thumbImg(vids[i].id);
      if (!anyId && vids[i].id) anyId = vids[i].id;
    }
    if (anyId) return thumbImg(anyId);
    var ini = (String(s.title).trim()[0] || '?').toUpperCase();
    return '<span class="vid-thumb thumb-fallback">' + ini + '</span>';
  }

  /* ---------- Katalog video ---------- */
  function renderTags() {
    var g = T.getGroup(gid);
    var list = (g && g.yt && g.yt.videos) || [];
    var counts = { all: list.length, mv: 0, pv: 0, dp: 0 };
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
      .filter(function (v) { return catTag === 'all' || v.cat === catTag; });
    list = list.slice();
    if (ytSort === 'harian') {
      list.sort(function (a, b) { return b.daily - a.daily; });
    } else if (ytSort === 'new') {
      list.sort(function (a, b) { return String(b.released || '').localeCompare(String(a.released || '')); });
    } else if (ytSort === 'old') {
      list.sort(function (a, b) { return String(a.released || '').localeCompare(String(b.released || '')); });
    } else {
      list.sort(function (a, b) { return b.total - a.total; });
    }
    var sumD = 0, sumT = 0, sumL = 0;
    list.forEach(function (v) { sumD += v.daily || 0; sumT += v.total || 0; sumL += Math.round((v.total || 0) * (v.likeRatio || 0.0074)); });
    var rows = list.map(function (v, i) {
      var badge = T.CAT_BADGE[v.cat] || 'VIDEO';
      var bcls = v.cat === 'mv' ? 'b-mv' : (v.cat === 'pv' ? 'b-pv' : 'b-dp');
      var likes = Math.round((v.total || 0) * (v.likeRatio || 0.0074));
      return '<tr>' +
        '<td class="col-rank">' + (i + 1) + '</td>' +
        '<td class="vid-title">' + thumbOf(v) + artistChip(v) + '<span class="lc-badge ' + bcls + '">' + badge + '</span> <a href="' + T.videoUrl(v) + '" class="row-link">' + v.title + '</a></td>' +
        '<td class="vid-date">' + fmtDate(v.released) + '</td>' +
        '<td class="num vt-daily">+' + fmtFull(v.daily) + '</td>' +
        '<td class="num vt-total">' + fmtFull(v.total) + '</td>' +
        '<td class="num vt-likes">' + fmtFull(likes) + '</td>' +
      '</tr>';
    }).join('');
    elVTable.innerHTML =
      '<div class="vid-controls"><span class="vid-controls-label">Urutkan</span>' +
        '<select class="pulse-select" id="artSort" aria-label="Urutkan video YouTube">' +
          YT_SORTS.map(function (o) {
            return '<option value="' + o.key + '"' + (o.key === ytSort ? ' selected' : '') + '>' + o.label + '</option>';
          }).join('') +
        '</select></div>' +
      '<div class="vid-table-wrap"><table class="vid-table">' + CG.six +
      '<thead><tr><th class="col-rank">#</th><th>Video</th><th>Rilis</th><th class="num">Harian</th><th class="num">Total Views</th><th class="num">Likes</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="6" class="panel-empty">Tidak ada video untuk tag ini.</td></tr>') + '</tbody>' +
      (list.length ? '<tfoot><tr class="ab-total-row"><td colspan="3" class="tt-label">Total — ' + list.length + ' video</td>' +
        '<td class="num">+' + fmtFull(sumD) + '</td><td class="num">' + fmtFull(sumT) + '</td><td class="num">' + fmtFull(sumL) + '</td></tr></tfoot>' : '') +
      '</table></div>';
  }

  /* ---------- YouTube: dropdown 4 opsi (gaya MelOn) ---------- */
  var YT_SORTS = [
    { key: 'views',  label: 'Total Views' },
    { key: 'harian', label: 'Harian Terbanyak' },
    { key: 'new',    label: 'Terbaru' },
    { key: 'old',    label: 'Terlama' }
  ];

  /* ---------- Spotify ---------- */
  var SP_SORTS = [
    { key: 'total',  label: 'Total Streaming' },
    { key: 'harian', label: 'Harian Terbanyak' },
    { key: 'new',    label: 'Terbaru' },
    { key: 'old',    label: 'Terlama' }
  ];

  /* Sortir kartu Album & Single — dropdown seperti tab Lagu */
  var REL_SORTS = [
    { key: 'total',  label: 'Terbanyak / Total' },
    { key: 'harian', label: 'Terbanyak Harian' },
    { key: 'new',    label: 'Terbaru' },
    { key: 'old',    label: 'Terlama' }
  ];
  var relSort = 'total';

  var GID_OF_SHORT = { BM: 'babymonster', TR: 'treasure', H2H: 'hearts2hearts' };
  function gidOf(item) {
    return (item && item._short && GID_OF_SHORT[item._short]) ? GID_OF_SHORT[item._short] : gid;
  }

  var REL_TYPE_LABEL = {
    full: 'ALBUM PENUH',
    mini: 'MINI ALBUM',
    'single-album': 'SINGLE ALBUM',
    single: 'SINGLE DIGITAL',
    live: 'ALBUM LIVE'
  };
  /* Baris tabel rilisan (Album & Single di tampilan Spotify) —
     gaya baris sama seperti tampilan MelOn: thumbnail + badge +
     nama, tanggal rilis, harian, total streaming, lagu dipantau.
     Bukan kartu kotak. */
  function releaseRow(a, i, isSingle) {
    var cover = a.cover
      ? '<img class="vid-thumb is-cover" loading="lazy" alt="Cover resmi ' + esc(a.name) + '" src="' + a.cover + '">'
      : '<span class="vid-thumb thumb-fallback">' + (String(a.name).trim()[0] || '?').toUpperCase() + '</span>';
    var tcls = a.type === 'single-album' ? 'b-pv' : (a.type === 'live' ? 'b-live' : 'b-mv');
    return '<tr' + (i === 0 ? ' class="is-hot"' : '') + '>' +
      '<td class="col-rank">' + (i + 1) + '</td>' +
      '<td class="vid-title">' + cover + artistChip(a) + '<a href="album.html?artist=' + gidOf(a) + '&album=' + T.slug(a.name) + '&plat=spotify" class="row-link">' + esc(a.name) + '</a> <span class="lc-badge ' + tcls + '">' + (REL_TYPE_LABEL[a.type] || (isSingle ? 'SINGLE DIGITAL' : 'ALBUM')) + '</span></td>' +
      '<td class="num vid-date col-opt">' + fmtDate(a.released) + '</td>' +
      '<td class="num vt-daily">+' + fmtFull(a.daily || 0) + '</td>' +
      '<td class="num vt-total">' + fmtFull(a.total || 0) + '</td>' +
      '<td class="num vid-date col-opt">' + (a.tracks || []).length + ' lagu</td>' +
    '</tr>';
  }

  function renderSpTabs() {
    var tabs = [
      { key: 'songs', label: 'Lagu' },
      { key: 'album', label: 'Album' },
      { key: 'single', label: 'Single' }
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
        '<div class="plat-name"><strong>' + g.name + '</strong><small>' + sp.songs.length + ' lagu · ' + (sp.albums || []).length + ' album · ' + (sp.singles || []).length + ' single dipantau — klik lagu untuk detail streaming</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
      '</div>' +
      '<div class="plat-grid">' +
        '<div class="mini-card"><span class="mini-icon mi-fol">' + ICONS.spotify + '</span><div><small>Pengikut</small><strong>' + fmtFull((sp.followers || {}).value || 0) + '</strong><em>' + ((sp.followers || {}).note || '') + '</em></div></div>' +
        '<div class="mini-card"><span class="mini-icon mi-month">' + ICONS.eye + '</span><div><small>Pendengar Bulanan</small><strong>' + fmtFull((sp.monthly || {}).value || 0) + '</strong><em>' + ((sp.monthly || {}).note || '') + '</em></div></div>' +
        '<div class="mini-card"><span class="mini-icon mi-stream">' + ICONS.target + '</span><div><small>Total Streaming</small><strong>' + fmtFull((sp.totalStreams || {}).value || 0) + '</strong><em>' + ((sp.totalStreams || {}).dailyNote || '') + '</em></div></div>' +
      '</div>';

    if (spTab === 'album' || spTab === 'single') {
      var isSingle = spTab === 'single';
      var list = (isSingle ? (sp.singles || []) : (sp.albums || [])).slice().sort(function (a, b) {
        if (relSort === 'harian') return (b.daily || 0) - (a.daily || 0);
        if (relSort === 'new') return String(b.released || '').localeCompare(String(a.released || ''));
        if (relSort === 'old') return String(a.released || '').localeCompare(String(b.released || ''));
        return (b.total || 0) - (a.total || 0);
      });
      var relD = 0, relT = 0, relTr = 0;
      list.forEach(function (a) { relD += a.daily || 0; relT += a.total || 0; relTr += (a.tracks || []).length; });
      var rowsR = list.map(function (a, i) {
        return releaseRow(a, i, isSingle);
      }).join('');
      html += '<div class="vid-controls"><span class="vid-controls-label">Urutkan</span>' +
        '<select class="pulse-select" id="relSortSel" aria-label="Urutkan ' + (isSingle ? 'single' : 'album') + '">' +
          REL_SORTS.map(function (o) {
            return '<option value="' + o.key + '"' + (o.key === relSort ? ' selected' : '') + '>' + o.label + '</option>';
          }).join('') +
        '</select></div>' +
        '<div class="vid-controls"><span class="vid-controls-label">Catatan</span>' +
          '<small class="vid-controls-note">' + (isSingle
            ? 'Single digital &amp; single album resmi — kategori mengikuti discografi resmi (single album seperti “THE FIRST STEP : CHAPTER ONE” masuk di sini, bukan di Album).'
            : 'Album penuh, mini album (EP) &amp; album live resmi — daftar baris seperti tampilan MelOn, bukan kartu kotak.') + ' Klik untuk halaman detail: komposisi lagu, total streaming, dan pendengar album.</small></div>' +
        '<div class="vid-table-wrap"><table class="vid-table">' + CG.rel6 +
          '<thead><tr><th class="col-rank">#</th><th>' + (isSingle ? 'Single' : 'Album') + '</th><th class="num col-opt">Rilis</th><th class="num">Harian</th><th class="num">Total Streaming</th><th class="num col-opt">Lagu Dipantau</th></tr></thead>' +
          '<tbody>' + (rowsR || '<tr><td colspan="6" class="panel-empty">' + (isSingle
            ? esc(g.name) + ' belum merilis single terpisah — seluruh lagu dirilis lewat album/EP di tab Album.'
            : 'Belum ada album yang dipantau.') + '</td></tr>') + '</tbody>' +
          (list.length ? '<tfoot><tr class="ab-total-row"><td colspan="3" class="tt-label">Total Streaming — ' + list.length + ' ' + (isSingle ? 'single' : 'album') + '</td>' +
            '<td class="num">+' + fmtFull(relD) + '</td><td class="num">' + fmtFull(relT) + '</td>' +
            '<td class="num col-opt">' + relTr + ' lagu</td></tr></tfoot>' : '') +
        '</table></div>';
    } else {
      /* Spotify tidak menyediakan versi JP — (Japanese Ver.) tidak ditampilkan */
      var list = sp.songs.filter(function (s) { return !/japanese ver\.?\)/i.test(String(s.title || '')); });
      if (spSort === 'harian') {
        list.sort(function (a, b) { return b.daily - a.daily; });
      } else if (spSort === 'new') {
        list.sort(function (a, b) { return String(b.released || '').localeCompare(String(a.released || '')); });
      } else if (spSort === 'old') {
        list.sort(function (a, b) { return String(a.released || '').localeCompare(String(b.released || '')); });
      } else {
        list.sort(function (a, b) { return b.total - a.total; });
      }
      var sumD = 0, sumT = 0;
      list.forEach(function (s) { sumD += s.daily || 0; sumT += s.total || 0; });
      var rows = list.map(function (s, i) {
        var hot = i === 0;
        var href = T.songUrl(gid, s.title, 'spotify');
        return '<tr' + (hot ? ' class="is-hot"' : '') + '>' +
          '<td class="col-rank">' + (i + 1) + '</td>' +
          '<td class="vid-title">' + thumbForSong(g, s) + artistChip(s) + '<a href="' + href + '" class="row-link">' + esc(s.title) + '</a>' + titleTrackBadge(g, s) + variantBadge(g, s) + '</td>' +
          '<td class="vid-date">' + fmtDate(s.released) + '</td>' +
          '<td class="num vt-daily">+' + fmtFull(s.daily) + '</td>' +
          '<td class="num vt-selisih col-opt">' + selisihHTML(s) + '</td>' +
          '<td class="num vt-chg col-opt">' + chgHTML(s.daily, yesterdayDaily(s)) + '</td>' +
          '<td class="num vt-total">' + fmtFull(s.total) + '</td>' +
        '</tr>';
      }).join('');
      html += '<div class="vid-controls"><span class="vid-controls-label">Urutkan</span>' +
        '<select class="pulse-select" id="spSortSel" aria-label="Urutkan lagu Spotify">' +
          SP_SORTS.map(function (o) {
            return '<option value="' + o.key + '"' + (o.key === spSort ? ' selected' : '') + '>' + o.label + '</option>';
          }).join('') +
        '</select></div>' +
        '<div class="vid-table-wrap"><table class="vid-table">' + CG.songs7 +
        '<thead><tr><th class="col-rank">#</th><th>Lagu</th><th>Rilis</th><th class="num">Harian</th><th class="num col-opt">Selisih Harian</th><th class="num col-opt">Perubahan</th><th class="num">Total Streaming</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
        (list.length ? '<tfoot><tr class="ab-total-row"><td colspan="3" class="tt-label">Total Streaming — ' + list.length + ' lagu</td>' +
          '<td class="num">+' + fmtFull(sumD) + '</td><td class="col-opt"></td><td class="col-opt"></td>' +
          '<td class="num">' + fmtFull(sumT) + '</td></tr></tfoot>' : '') +
        '</table></div>';
    }
    elSpPanel.innerHTML = html;
  }

  /* ---------- MelOn ---------- */
  var MELON_SORTS = [
    { key: 'total',  label: 'Total Streaming' },
    { key: 'harian', label: 'Harian Terbanyak' },
    { key: 'new',    label: 'Terbaru' },
    { key: 'old',    label: 'Terlama' }
  ];

  /* Sortir Album & Single di tampilan MelOn — dropdown seperti tab Lagu */
  var MELON_REL_SORTS = [
    { key: 'total',  label: 'Terbanyak / Total' },
    { key: 'harian', label: 'Terbanyak Harian' },
    { key: 'new',    label: 'Terbaru' },
    { key: 'old',    label: 'Terlama' }
  ];
  var melonRelSort = 'total';
  var melonTab = 'songs';   /* songs | album | single — seperti Spotify */

  function melonList(melon) {
    var list = (melon.songs || []).slice();
    if (melonSort === 'harian') {
      list.sort(function (a, b) { return (b.listeners || 0) - (a.listeners || 0); });
    } else if (melonSort === 'new') {
      list.sort(function (a, b) { return String(b.released || '').localeCompare(String(a.released || '')); });
    } else if (melonSort === 'old') {
      list.sort(function (a, b) { return String(a.released || '').localeCompare(String(b.released || '')); });
    } else {
      list.sort(function (a, b) { return (b.total || 0) - (a.total || 0); });
    }
    return list;
  }

  /* Agregat MelOn per rilisan (album/EP/single): jumlahkan lagu
     rilisan tersebut yang dipantau di chart MelOn. */
  function melonReleaseRows(isSingle) {
    var g = T.getGroup(gid);
    var list = isSingle ? ((g.spotify || {}).singles || []) : ((g.spotify || {}).albums || []);
    var mSongs = (g.melon || {}).songs || [];
    return list.map(function (r) {
      var meT = 0, meL = 0, found = 0;
      (r.tracks || []).forEach(function (t) {
        for (var i = 0; i < mSongs.length; i++) {
          if (String(mSongs[i].title).toLowerCase() === String(t).toLowerCase()) {
            meT += (mSongs[i].total || 0); meL += (mSongs[i].listeners || 0); found++;
            break;
          }
        }
      });
      return { r: r, meT: meT, meL: meL, found: found };
    }).sort(function (a, b) { return b.meT - a.meT; });
  }

  function renderMelon() {
    var g = T.getGroup(gid);
    var melon = g && g.melon;
    if (!melon || !melon.songs) { elMelon.innerHTML = ''; return; }

    var tabsHTML =
      '<div class="sp-tabs melon-tabs" id="melonTabs" role="tablist" aria-label="Tampilan MelOn">' +
        [{ key: 'songs', label: 'Lagu' }, { key: 'album', label: 'Album' }, { key: 'single', label: 'Single' }].map(function (t) {
          return '<button type="button" class="sp-tab' + (t.key === melonTab ? ' active' : '') + '" data-mtab="' + t.key + '">' + t.label + '</button>';
        }).join('') +
      '</div>';

    var bodyHTML = '';
    if (melonTab === 'album' || melonTab === 'single') {
      var isSingle = melonTab === 'single';
      var relRows = melonReleaseRows(isSingle).slice().sort(function (a, b) {
        if (melonRelSort === 'harian') return b.meL - a.meL;
        if (melonRelSort === 'new') return String(b.r.released || '').localeCompare(String(a.r.released || ''));
        if (melonRelSort === 'old') return String(a.r.released || '').localeCompare(String(b.r.released || ''));
        return b.meT - a.meT;
      });
      var meDsum = 0, meTsum = 0, foundSum = 0;
      relRows.forEach(function (row) { meDsum += Math.round(row.meL * 3.05); meTsum += row.meT; foundSum += row.found; });
      var rowsR = relRows.map(function (row, i) {
        var a = row.r;
        var cover = a.cover
          ? '<img class="vid-thumb is-cover" loading="lazy" alt="Cover resmi ' + esc(a.name) + '" src="' + a.cover + '">'
          : '<span class="vid-thumb thumb-fallback">' + (String(a.name).trim()[0] || '?').toUpperCase() + '</span>';
        var tcls = a.type === 'single-album' ? 'b-pv' : (a.type === 'live' ? 'b-live' : 'b-mv');
        return '<tr>' +
          '<td class="col-rank">' + (i + 1) + '</td>' +
          '<td class="vid-title">' + cover + artistChip(a) + '<a href="album.html?artist=' + gidOf(a) + '&album=' + T.slug(a.name) + '&plat=melon" class="row-link">' + esc(a.name) + '</a> <span class="lc-badge ' + tcls + '">' + (REL_TYPE_LABEL[a.type] || 'RILISAN') + '</span></td>' +
          '<td class="num vid-date col-opt">' + fmtDate(a.released) + '</td>' +
          '<td class="num vt-daily">+' + fmtFull(Math.round(row.meL * 3.05)) + '</td>' +
          '<td class="num vt-total">' + fmtFull(row.meT) + '</td>' +
          '<td class="num vid-date col-opt">' + row.found + '/' + (a.tracks || []).length + ' lagu</td>' +
        '</tr>';
      }).join('');
      bodyHTML =
        '<div class="vid-controls"><span class="vid-controls-label">Urutkan</span>' +
          '<select class="pulse-select" id="melonRelSortSel" aria-label="Urutkan ' + (isSingle ? 'single' : 'album') + ' MelOn">' +
            MELON_REL_SORTS.map(function (o) {
              return '<option value="' + o.key + '"' + (o.key === melonRelSort ? ' selected' : '') + '>' + o.label + '</option>';
            }).join('') +
          '</select></div>' +
        '<div class="vid-controls"><span class="vid-controls-label">Catatan</span>' +
          '<small class="vid-controls-note">Total streaming MelOn dijumlahkan dari lagu rilisan ini yang dipantau. Klik rilisan untuk halaman detail (komposisi, streaming Spotify &amp; MelOn, pendengar).</small></div>' +
        '<div class="vid-table-wrap"><table class="vid-table melon-table">' + CG.rel6 +
          '<thead><tr><th class="col-rank">#</th><th>' + (isSingle ? 'Single' : 'Album') + '</th><th class="num col-opt">Rilis</th><th class="num">Streaming/Hari</th><th class="num">Total Streaming</th><th class="num col-opt">Lagu Dipantau</th></tr></thead>' +
          '<tbody>' + (rowsR || '<tr><td colspan="6" class="panel-empty">Belum ada lagu rilisan ini yang dipantau di MelOn.</td></tr>') + '</tbody>' +
          (relRows.length ? '<tfoot><tr class="ab-total-row"><td colspan="3" class="tt-label">Total Streaming MelOn — ' + relRows.length + ' ' + (isSingle ? 'single' : 'album') + '</td>' +
            '<td class="num">+' + fmtFull(meDsum) + '</td><td class="num">' + fmtFull(meTsum) + '</td>' +
            '<td class="num col-opt">' + foundSum + ' lagu</td></tr></tfoot>' : '') +
        '</table></div>';
    } else {
      var listM = melonList(melon);
      var meT = 0, meL = 0;
      listM.forEach(function (s) { meT += s.total || 0; meL += melonLikesOf(s); });
      var rows = listM.map(function (s, i) {
        var hot = i === 0;
        var t100 = s.peakTop100 != null ? s.peakTop100 : (s.peak != null ? s.peak : null);
        var h100 = s.peakHot100;
        return '<tr' + (hot ? ' class="is-hot"' : '') + '>' +
          '<td class="col-rank">' + (i + 1) + '</td>' +
          '<td class="vid-title">' + thumbForSong(g, s) + artistChip(s) +
            '<a href="' + T.songUrl(gid, s.title, 'melon') + '" class="row-link">' + esc(s.title) + '</a>' + titleTrackBadge(g, s) + variantBadge(g, s) +
          '</td>' +
          '<td class="vid-date">' + fmtDate(s.released) + '</td>' +
          '<td class="num col-opt">' + rankOrNull(t100) + '</td>' +
          '<td class="num col-opt">' + rankOrNull(h100) + '</td>' +
          '<td class="num vt-pos">' + melonPosHTML(s) + '</td>' +
          '<td class="num vt-likes">' + mChip(fmtFull(melonLikesOf(s))) + '</td>' +
          '<td class="num vt-total">' + fmtFull(s.total || 0) + (s.total >= 5e7 ? ' <span class="ms-done" title="50 juta+ streaming tercapai">✓</span>' : '') + '</td>' +
        '</tr>';
      }).join('');
      bodyHTML =
        '<div class="melon-best-head">' +
          '<h3>Urutan Terbaik yang Saya Sarankan</h3>' +
          '<p>Kelompokkan berdasarkan: <b>Identitas Lagu</b> → <b>Performa Chart (Puncak &amp; Posisi Saat Ini)</b> → <b>Popularitas &amp; Total Pemutaran</b>.</p>' +
        '</div>' +
        '<div class="vid-controls"><span class="vid-controls-label">Urutkan</span>' +
          '<select class="pulse-select" id="melonSortSel" aria-label="Urutkan chart MelOn">' +
            MELON_SORTS.map(function (o) {
              return '<option value="' + o.key + '"' + (o.key === melonSort ? ' selected' : '') + '>' + o.label + '</option>';
            }).join('') +
          '</select></div>' +
        '<div class="vid-controls"><span class="vid-controls-label">Catatan</span>' +
          '<small class="vid-controls-note">TOP 100 &amp; HOT 100 = puncak chart resmi MelOn · DAILY CHART = posisi real-time + perubahan posisi vs kemarin (▲ naik, ▼ turun) · LIKES = suka MelOn (sebagian estimasi deterministik) · ✓ = sudah menembus 50 juta streaming. TOTAL STREAMS (EST.) adalah estimasi kumulatif kurasi data publik, diselaraskan dengan tonggak terverifikasi. Detail puncak ada di halaman lagu.</small></div>' +
        '<div class="vid-table-wrap"><table class="vid-table melon-table">' + CG.melonBest +
          '<thead><tr><th class="col-rank">#</th><th>Lagu</th><th>Rilis</th><th class="num col-opt">TOP 100</th><th class="num col-opt">HOT 100</th><th class="num">DAILY CHART</th><th class="num">LIKES (♥)</th><th class="num">TOTAL STREAMS (EST.)</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
          (listM.length ? '<tfoot><tr class="ab-total-row"><td colspan="2" class="tt-label">Total Streaming MelOn — ' + listM.length + ' lagu</td>' +
            '<td class="col-opt"></td><td class="num col-opt"></td><td class="num col-opt"></td><td class="num"></td>' +
            '<td class="num">' + fmtFull(meL) + '</td><td class="num">' + fmtFull(meT) + '</td></tr></tfoot>' : '') +
        '</table></div>';
    }

    elMelon.innerHTML = '<div class="plat-head">' +
        '<span class="plat-icon pi-melon">' + ICONS.melon + '</span>' +
        '<div class="plat-name"><strong>' + esc(g.name) + '</strong><small>Chart MelOn resmi — puncak TOP 100 &amp; HOT 100, Daily Chart real-time, likes, dan total streaming (est.) untuk lagu, album &amp; single</small></div>' +
        '<span class="chip-live"><span class="live-dot"></span>LIVE</span>' +
      '</div>' +
      tabsHTML + bodyHTML;
  }

  /* ---------- Render & interaksi ---------- */
  function renderAll() {
    applyPlat();
    renderHero();
    renderTotals();
    renderRanges();
    renderChart();
    renderTags();
    renderVideoTable();
    renderSpTabs();
    renderSpPanel();
    renderMelon();
  }

  renderAll();

  /* Dropdown platform: tampilkan hanya data platform terpilih */
  var elPlatSel = document.getElementById('artistPlatSel');
  var elPlatBlock = document.querySelector('.plat-block');
  if (elPlatSel) {
    elPlatSel.addEventListener('change', function () {
      platView = elPlatSel.value || 'yt';
      applyPlat();
      /* Gulir ke atas kartu blok agar header dropdown tetap terlihat */
      var target = elPlatBlock || document.getElementById(PLAT_SECTIONS[platView]);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  elTags.addEventListener('click', function (e) {
    var btn = e.target.closest('.cat-chip');
    if (!btn) return;
    catTag = btn.getAttribute('data-tag') || 'all';
    renderTags();
    renderVideoTable();
  });

  elVTable.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'artSort') return;
    ytSort = e.target.value || 'views';
    renderVideoTable();
  });

  elMelon.addEventListener('change', function (e) {
    if (!e.target) return;
    if (e.target.id === 'melonSortSel') { melonSort = e.target.value || 'total'; renderMelon(); }
    else if (e.target.id === 'melonRelSortSel') { melonRelSort = e.target.value || 'total'; renderMelon(); }
  });

  elMelon.addEventListener('click', function (e) {
    var btn = e.target.closest('.sp-tab[data-mtab]');
    if (!btn) return;
    melonTab = btn.getAttribute('data-mtab') || 'songs';
    renderMelon();
  });

  elSpPanel.addEventListener('change', function (e) {
    if (!e.target) return;
    if (e.target.id === 'spSortSel') { spSort = e.target.value || 'total'; renderSpPanel(); }
    else if (e.target.id === 'relSortSel') { relSort = e.target.value || 'total'; renderSpPanel(); }
  });

  elSpTabs.addEventListener('click', function (e) {
    var btn = e.target.closest('.sp-tab');
    if (!btn) return;
    spTab = btn.getAttribute('data-tab') || 'songs';
    renderSpTabs();
    renderSpPanel();
  });

  elRanges.addEventListener('click', function (e) {
    var btn = e.target.closest('.sp-tab');
    if (!btn) return;
    range = btn.getAttribute('data-range') || 'month';
    renderRanges();
    renderChart();
  });

  document.addEventListener('kp:data', function () {
    renderAll();
  });
})();

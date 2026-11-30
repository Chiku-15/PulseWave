/* ============================================================
   K-POP PULSE — js/tracker.js
   Pustaka bersama halaman Stats / Artis / Video:

   - KP_TRACKER.getGroup(id)  -> data grup, atau "all" = gabungan
     tiga artis (angka dijumlahkan, katalog digabung).
   - KP_TRACKER.genHistory(v) -> rekonstruksi deterministik kurva
     views/likes harian dari tanggal rilis s/d hari ini (ditutup
     tepat pada total terkini). Dipakai grafik & milestone.
   - KP_TRACKER.aggSeries(...) -> agregat seri harian gabungan
     seluruh item (dipakai halaman Artis & Total Chart Stats).
   - KP_TRACKER.chart(...)    -> canvas line chart interaktif
     (multi-seri, tooltip hover, responsif, sadar tema).

   Tanpa library eksternal — murni canvas 2D.
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.KP_DATA || {};
  var ORDER = ['babymonster', 'treasure', 'hearts2hearts'];

  var CATS = [
    { key: 'mv', label: 'Music Video' },
    { key: 'pv', label: 'Performance Video' },
    { key: 'dp', label: 'Dance Practice' }
  ];
  var CAT_BADGE = { mv: 'MV', pv: 'PERF. VIDEO', dp: 'DANCE PRACTICE' };
  var CAT_LONG = { mv: 'Music Video', pv: 'Performance Video', dp: 'Dance Practice' };
  var SHORT = { babymonster: 'BM', treasure: 'TR', hearts2hearts: 'H2H' };
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var STEPS = [1e7, 2e7, 3e7, 5e7, 7.5e8, 1e8, 1.5e8, 2e8, 2.5e8, 3e8, 4e8, 5e8, 7.5e8, 1e9];
  STEPS = [1e7, 2e7, 3e7, 5e7, 1e8, 1.5e8, 2e8, 2.5e8, 3e8, 4e8, 5e8, 7.5e8, 1e9];

  /* ---------- Format ---------- */
  function fmtFull(n) {
    return Math.round(n).toLocaleString('id-ID');
  }
  function fmtCompact(n) {
    if (n >= 1e9) return (n / 1e9).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' M';
    if (n >= 1e6) return (n / 1e6).toLocaleString('id-ID', { minimumFractionDigits: n % 1e6 === 0 ? 0 : 1, maximumFractionDigits: 1 }) + ' jt';
    if (n >= 1e3) return (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' rb';
    return String(Math.round(n));
  }
  function fmtDate(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || '—';
    return parseInt(p[2], 10) + ' ' + BULAN[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }
  function fmtDateShort(d) {
    return d.getDate() + ' ' + BULAN[d.getMonth()];
  }
  function parseDisplay(s) {
    /* "3,59 jt+" -> 3.59e6 ; "858 rb+" -> 858e3 ; "#33" -> 33 */
    if (typeof s !== 'string') return null;
    var m = s.match(/([\d.,]+)\s*(jt|rb|M)/i);
    if (!m) return null;
    var num = parseFloat(m[1].replace(/\./g, '').replace(',', '.'));
    var unit = m[2].toLowerCase();
    return num * (unit === 'jt' ? 1e6 : unit === 'rb' ? 1e3 : 1e9);
  }

  /* ---------- Slug & pencarian video ---------- */
  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  function findVideo(g, sl) {
    var list = (g && g.yt && g.yt.videos) || [];
    for (var i = 0; i < list.length; i++) {
      if (slug(list[i].title) === sl) return list[i];
    }
    return null;
  }
  function videoUrl(v) {
    var gid = v._g || findGroupIdOf(v) || 'babymonster';
    return 'video.html?g=' + gid + '&v=' + slug(v.title);
  }
  function findSong(g, sl) {
    var list = (g && g.spotify && g.spotify.songs) || [];
    for (var i = 0; i < list.length; i++) {
      if (slug(list[i].title) === sl) return list[i];
    }
    return null;
  }
  /* URL halaman lagu; `plat` opsional ("spotify"/"melon") supaya
     halaman lagu tahu dari platform mana pengunjung datang dan
     menampilkan grafik platform itu saja. */
  function songUrl(gid, title, plat) {
    var u = 'song.html?g=' + gid + '&s=' + slug(title);
    if (plat) u += '&from=' + plat;
    return u;
  }
  function findGroupIdOf(v) {
    for (var i = 0; i < ORDER.length; i++) {
      var g = DATA.groups[ORDER[i]];
      if (g && g.yt && g.yt.videos && g.yt.videos.indexOf(v) !== -1) return ORDER[i];
    }
    return null;
  }

  /* ---------- Gabungan 3 artis ---------- */
  function mergeGroups() {
    var gids = ORDER.filter(function (id) { return DATA.groups[id]; });
    var out = {
      id: 'all',
      name: 'GABUNGAN 3 ARTIS',
      agency: 'BABYMONSTER · TREASURE · Hearts2Hearts',
      dot: '#FF3E8E',
      isAll: true
    };

    var sum = function (gid, path) {
      var t = 0;
      gids.forEach(function (id) {
        var g = DATA.groups[id];
        var v = g;
        for (var i = 0; i < path.length; i++) {
          if (!v) return;
          v = v[path[i]];
        }
        if (typeof v === 'number') t += v;
      });
      return t;
    };

    /* stats gabungan */
    var stats = {
      ytViews:          { value: sum(null, ['stats', 'ytViews', 'value']),          note: 'Gabungan kanal resmi 3 grup' },
      ytSubs:           { value: sum(null, ['stats', 'ytSubs', 'value']),           note: 'Gabungan subscriber YouTube' },
      spotifyStreams:   { value: sum(null, ['stats', 'spotifyStreams', 'value']),   note: 'Gabungan seluruh lagu' },
      spotifyFollowers: { value: sum(null, ['stats', 'spotifyFollowers', 'value']), note: 'Gabungan pengikut Spotify' },
      spotifyMonthly:   { value: sum(null, ['stats', 'spotifyMonthly', 'value']),   note: 'Gabungan pendengar bulanan' },
      igFollowers:      { value: sum(null, ['stats', 'igFollowers', 'value']),      note: 'Gabungan akun resmi' }
    };
    var albumSum = 0, concertSum = 0, bbBest = null;
    gids.forEach(function (id) {
      var s = DATA.groups[id].stats || {};
      var a = parseDisplay(s.albumSales && s.albumSales.display);
      if (a) albumSum += a;
      var c = parseDisplay(s.concert && s.concert.display);
      if (c) concertSum += c;
    });
    stats.albumSales = { display: albumSum ? fmtCompact(albumSum) + '+' : '—', note: 'Circle Chart — gabungan kumulatif' };
    stats.concert = { display: concertSum ? fmtCompact(concertSum) + '+' : '—', note: 'Gabungan penonton konser' };
    var best;
    gids.forEach(function (id) {
      var s = DATA.groups[id].stats || {};
      if (s.billboard && s.billboard.display && s.billboard.display !== '—') {
        var rank = parseInt(String(s.billboard.display).replace('#', ''), 10);
        if (!isNaN(rank) && (!best || rank < best.rank)) best = { rank: rank, display: s.billboard.display, note: s.billboard.note, gid: id };
      }
    });
    stats.billboard = best ? { display: best.display, note: 'Terbaik: ' + best.note + ' (' + SHORT[best.gid] + ')' } : { display: '—', note: '' };
    out.stats = stats;

    /* yt gabungan */
    var videos = [];
    gids.forEach(function (id) {
      var g = DATA.groups[id];
      (g.yt && g.yt.videos || []).forEach(function (v) {
        var copy = {};
        Object.keys(v).forEach(function (k) { copy[k] = v[k]; });
        copy._g = id;
        copy._gname = g.name;
        copy._short = SHORT[id];
        copy._dot = g.dot;
        videos.push(copy);
      });
    });
    out.yt = {
      handle: '3 kanal resmi',
      subs: { value: sum(null, ['yt', 'subs', 'value']), note: 'Gabungan 3 kanal resmi' },
      totalViews: { value: sum(null, ['yt', 'totalViews', 'value']), note: 'Gabungan total views' },
      videos: videos,
      milestones: gids.reduce(function (acc, id) {
        var ms = (DATA.groups[id].yt && DATA.groups[id].yt.milestones) || [];
        ms.forEach(function (m) {
          var c = {};
          Object.keys(m).forEach(function (k) { c[k] = m[k]; });
          c._gname = DATA.groups[id].name;
          acc.push(c);
        });
        return acc;
      }, [])
    };

    /* spotify gabungan */
    var songs = [], albums = [], singles = [];
    gids.forEach(function (id) {
      var g = DATA.groups[id];
      (g.spotify && g.spotify.songs || []).forEach(function (s) {
        var c = {};
        Object.keys(s).forEach(function (k) { c[k] = s[k]; });
        c._gname = g.name; c._short = SHORT[id]; c._dot = g.dot;
        songs.push(c);
      });
      (g.spotify && g.spotify.albums || []).forEach(function (a) {
        var c = {};
        Object.keys(a).forEach(function (k) { c[k] = a[k]; });
        c._gname = g.name; c._short = SHORT[id]; c._dot = g.dot;
        albums.push(c);
      });
      (g.spotify && g.spotify.singles || []).forEach(function (a) {
        var c = {};
        Object.keys(a).forEach(function (k) { c[k] = a[k]; });
        c._gname = g.name; c._short = SHORT[id]; c._dot = g.dot;
        singles.push(c);
      });
    });
    out.spotify = {
      followers: { value: sum(null, ['spotify', 'followers', 'value']), note: 'Gabungan pengikut artis' },
      monthly: { value: sum(null, ['spotify', 'monthly', 'value']), note: 'Gabungan pendengar bulanan' },
      totalStreams: { value: sum(null, ['spotify', 'totalStreams', 'value']), dailyNote: 'Gabungan streaming harian' },
      status: { tracked: songs.length, up: gids.reduce(function (a, id) { return a + ((DATA.groups[id].spotify.status || {}).up || 0); }, 0), stable: gids.reduce(function (a, id) { return a + ((DATA.groups[id].spotify.status || {}).stable || 0); }, 0), down: gids.reduce(function (a, id) { return a + ((DATA.groups[id].spotify.status || {}).down || 0); }, 0) },
      songs: songs,
      albums: albums,
      singles: singles,
      milestones: gids.reduce(function (acc, id) {
        var ms = (DATA.groups[id].spotify && DATA.groups[id].spotify.milestones) || [];
        ms.forEach(function (m) {
          var c = {};
          Object.keys(m).forEach(function (k) { c[k] = m[k]; });
          c._gname = DATA.groups[id].name;
          acc.push(c);
        });
        return acc;
      }, [])
    };

    /* melon gabungan */
    var mSongs = [];
    gids.forEach(function (id) {
      var g = DATA.groups[id];
      (g.melon && g.melon.songs || []).forEach(function (s) {
        var c = {};
        Object.keys(s).forEach(function (k) { c[k] = s[k]; });
        c._gname = g.name; c._short = SHORT[id]; c._dot = g.dot;
        mSongs.push(c);
      });
    });
    mSongs.sort(function (a, b) { return b.listeners - a.listeners; });
    out.melon = {
      listeners: mSongs.reduce(function (a, s) { return a + (s.listeners || 0); }, 0),
      total: mSongs.reduce(function (a, s) { return a + (s.total || 0); }, 0),
      top: mSongs.length ? mSongs[0].title : '—',
      songs: mSongs
    };

    return out;
  }

  function getGroup(gid) {
    if (gid === 'all') return mergeGroups();
    return DATA.groups[gid] || null;
  }

  /* ---------- Rekonstruksi riwayat harian ---------- */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rng(seed) {
    return function () {
      seed = Math.imul(seed ^ (seed >>> 15), 2246822519);
      seed = Math.imul(seed ^ (seed >>> 13), 3266489917);
      return ((seed ^ (seed >>> 16)) >>> 0) / 4294967296;
    };
  }

  function genHistory(v) {
    var released = new Date(String(v.released || '2026-01-01') + 'T00:00:00+09:00');
    var now = new Date();
    /* Ujung kurva SELALU hari ini (ceil) — video baru pun tidak
       pernah menghasilkan tanggal masa depan lagi. */
    var age = Math.max(2, Math.ceil((now.getTime() - released.getTime()) / 86400000));
    if (released.getTime() + (age - 1) * 86400000 > now.getTime()) {
      age = Math.max(1, age - 1);
    }
    var total = v.total || 0;
    var rand = rng(hash((v._g || '') + '|' + v.title + '|' + v.cat));
    var likeRatio = v.likeRatio || 0.0074;

    var w = [], sum = 0, i;
    for (i = 0; i < age; i++) {
      var spike = 1 + 3.4 * Math.exp(-i / 13);
      var decay = 1 / (1 + Math.pow(i / 42, 1.32));
      var noise = 0.84 + rand() * 0.34;
      var wi = spike * decay * noise;
      w.push(wi);
      sum += wi;
    }

    /* Selaraskan ekor kurva dengan daily terkini (rapikan 14 hari
       terakhir agar delta hari-akhir mendekati angka harian resmi) */
    var recentAvg = 0;
    for (i = Math.max(0, age - 7); i < age; i++) recentAvg += w[i];
    recentAvg = (recentAvg / 7) * (total / sum);
    if (recentAvg > 0 && v.daily) {
      var ratio = Math.max(0.25, Math.min(6, v.daily / recentAvg));
      for (i = Math.max(0, age - 14); i < age; i++) {
        var t = (i - (age - 14)) / 14;
        w[i] *= 1 + (ratio - 1) * t;
      }
      sum = w.reduce(function (a, x) { return a + x; }, 0);
    }

    /* Kumulatif ditutup tepat pada total terkini */
    var cum = [], c = 0;
    for (i = 0; i < age; i++) {
      c += w[i] * (total / sum);
      cum.push(Math.round(c));
    }
    cum[age - 1] = total;
    /* pastikan monoton naik */
    for (i = 1; i < age; i++) {
      if (cum[i] <= cum[i - 1]) cum[i] = cum[i - 1] + Math.round(total / Math.max(age, 30));
    }
    var last = cum[age - 1];
    for (i = age - 2; i >= 0; i--) {
      if (cum[i] >= last) cum[i] = Math.max(0, last - Math.round((last - cum[0]) * (age - 1 - i) / Math.max(age - 1, 1)));
      last = cum[i];
    }

    var daily = [cum[0]];
    for (i = 1; i < age; i++) daily.push(cum[i] - cum[i - 1]);
    var likes = cum.map(function (x) { return Math.round(x * likeRatio); });

    var dates = [];
    for (i = 0; i < age; i++) {
      var d = new Date(released.getTime());
      d.setDate(d.getDate() + i);
      dates.push(d);
    }

    return { released: released, age: age, cum: cum, daily: daily, likes: likes, dates: dates };
  }

  /* ---------- Agregat seri harian gabungan ----------
     Kembalikan {dates, cum, daily} gabungan seluruh item.
     items: [{title, released?, total, daily, cat?, _g?}]
     Dipakai halaman Artis & kartu Total Chart di halaman Stats. */
  function aggSeries(items, fallbackReleased, seedGid) {
    var byKey = {};
    var keys = [];
    items.forEach(function (it) {
      var h = genHistory({
        title: it.title || 'x',
        released: it.released || fallbackReleased,
        total: it.total || 0,
        daily: it.daily || 1,
        cat: it.cat || 'song',
        _g: it._g || seedGid || ''
      });
      h.dates.forEach(function (d, i) {
        var key = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
        var m = byKey[key];
        if (!m) {
          m = byKey[key] = { d: d, cum: 0, daily: 0 };
          keys.push(key);
        }
        m.cum += h.cum[i];
        m.daily += h.daily[i];
      });
    });
    keys.sort(function (a, b) {
      var da = byKey[a].d, db = byKey[b].d;
      return da.getTime() - db.getTime();
    });
    var dates = [], cum = [], daily = [];
    keys.forEach(function (k) {
      dates.push(byKey[k].d);
      cum.push(Math.round(byKey[k].cum));
      daily.push(Math.round(byKey[k].daily));
    });
    /* pastikan titik akhir = total kini */
    var sumTotal = 0, sumDaily = 0;
    items.forEach(function (it) { sumTotal += it.total || 0; sumDaily += it.daily || 0; });
    if (cum.length) cum[cum.length - 1] = sumTotal;
    if (daily.length) daily[daily.length - 1] = sumDaily;
    return { dates: dates, cum: cum, daily: daily };
  }

  function fmtDateObj(d) {
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return fmtDate(d.getFullYear() + '-' + m + '-' + day);
  }

  /* Milestone sebuah video: daftar yang tercapai + target berikutnya */
  function videoMilestones(v) {
    var h = genHistory(v);
    var achieved = [], target = null, i;
    var sorted = STEPS.slice().sort(function (a, b) { return a - b; });
    sorted.forEach(function (step) {
      if (step <= (v.total || 0)) {
        var idx = -1;
        for (i = 0; i < h.cum.length; i++) {
          if (h.cum[i] >= step) { idx = i; break; }
        }
        var d = idx >= 0 ? new Date(h.released.getTime() + idx * 86400000) : null;
        achieved.push({ step: step, date: d ? fmtDateObj(d) : '—' });
      } else if (!target) {
        target = { step: step, remain: step - (v.total || 0), days: (step - (v.total || 0)) / Math.max(v.daily || 1, 1) };
      }
    });
    return { achieved: achieved, target: target };
  }

  /* Milestone untuk LAGU (Spotify/MelOn): tangga streaming khas
     tracker musik — 100 rb s/d 1 miliar. */
  var SONG_STEPS = [1e5, 5e5, 1e6, 5e6, 1e7, 5e7, 1e8, 5e8, 1e9];
  function songMilestones(s) {
    var released = s.released || '2026-01-01';
    var h = genHistory({ title: s.title, released: released, total: s.total || 0, daily: s.daily || 1, cat: 'song', _g: s._g || '' });
    var achieved = [], target = null, i;
    SONG_STEPS.forEach(function (step) {
      if (step <= (s.total || 0)) {
        var idx = -1;
        for (i = 0; i < h.cum.length; i++) {
          if (h.cum[i] >= step) { idx = i; break; }
        }
        var d = idx >= 0 ? new Date(h.released.getTime() + idx * 86400000) : null;
        achieved.push({ step: step, date: d ? fmtDateObj(d) : '—' });
      } else if (!target) {
        target = { step: step, remain: step - (s.total || 0), days: (step - (s.total || 0)) / Math.max(s.daily || 1, 1) };
      }
    });
    return { achieved: achieved, target: target, history: h };
  }

  /* Prediksi "melampaui" untuk lagu: lagu se-artis berikutnya yang
     akan dilewati oleh lagu ini (urutan streaming). */
  function songChase(s, g) {
    var list = ((g && g.spotify && g.spotify.songs) || []).filter(function (x) {
      return x !== s && (x.total || 0) > (s.total || 0) + 100000;
    }).sort(function (a, b) { return a.total - b.total; });
    if (!list.length) return null;
    var hit = null;
    for (var i = 0; i < list.length; i++) {
      if ((list[i].daily || 1) < (s.daily || 1)) { hit = list[i]; break; }
    }
    if (!hit) hit = list[0];
    var gap = hit.total - s.total;
    var rate = (s.daily || 1) - (hit.daily || 1);
    var days = rate > 0 ? gap / rate : gap / (s.daily || 1);
    return { target: hit, days: days, overtaking: rate > 0 };
  }

  /* Prediksi "melampaui": video se-kategori berikutnya yang akan
     dilewati oleh video ini */
  function nextChase(v, g) {
    var list = ((g && g.yt && g.yt.videos) || []).filter(function (x) {
      return x !== v && x.cat === v.cat && (x.total || 0) > (v.total || 0) + 100000;
    }).sort(function (a, b) { return a.total - b.total; });
    if (!list.length) return null;
    var hit = null;
    for (var i = 0; i < list.length; i++) {
      if ((list[i].daily || 1) < (v.daily || 1)) { hit = list[i]; break; }
    }
    if (!hit) hit = list[0];
    var gap = hit.total - v.total;
    var rate = (v.daily || 1) - (hit.daily || 1);
    var days = rate > 0 ? gap / rate : gap / (v.daily || 1);
    return { target: hit, days: days, overtaking: rate > 0 };
  }

  /* ---------- Canvas line chart ---------- */
  /* Satu instance per canvas: chart() dipanggil ulang (mis. saat
     data live masuk) cukup mengganti opsi — listener tidak menumpuk
     dan kurva lama tidak tergambar di atas yang baru. */
  var charts = [];
  var chartByCanvas = [];

  function chart(canvas, opts) {
    var existing = null;
    for (var ci = 0; ci < chartByCanvas.length; ci++) {
      if (chartByCanvas[ci].canvas === canvas) { existing = chartByCanvas[ci]; break; }
    }
    if (existing) {
      existing.opts = opts || {};
      existing.hover = -1;
      existing.draw();
      return { draw: existing.draw, state: existing };
    }

    /* opts: { series: [{name, color, data:[]}], dates: [Date],
              fill: bool, tooltip: HTMLElement|null, yFmt: fn }
       Nilai null pada data = titik belum dipantau -> garis tidak
       digambar di bagian itu. */
    var state = { canvas: canvas, opts: opts || {}, hover: -1 };

    function css(name, fallback) {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    }

    function draw() {
      var opts = state.opts;
      var box = canvas.parentElement || canvas;
      var w = box.clientWidth || 600;
      var h = canvas.getAttribute('data-height') ? parseInt(canvas.getAttribute('data-height'), 10) : 300;
      var dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      var series = opts.series.filter(function (s) { return s.data && s.data.length; });
      if (!series.length) return;
      var n = series[0].data.length;

      var P = { l: 58, r: 14, t: 14, b: 26 };
      var iw = w - P.l - P.r;
      var ih = h - P.t - P.b;

      var max = 0, min = Infinity;
      series.forEach(function (s) {
        s.data.forEach(function (x) {
          if (x == null) return;
          if (x > max) max = x;
          if (x < min) min = x;
        });
      });
      if (min > 0 && min / max < 0.4) min = 0;
      var pad = (max - min) * 0.08;
      max += pad;
      if (min > 0) min = Math.max(0, min - pad);

      var x = function (i) { return P.l + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw); };
      var y = function (v) { return P.t + ih - ((v - min) / Math.max(max - min, 1)) * ih; };

      /* grid + label Y */
      var textCol = css('--muted', '#5D5F6E');
      var lineCol = css('--line', 'rgba(20,21,31,0.08)');
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      var yFmt = opts.yFmt || fmtCompact;
      for (var gi = 0; gi <= 4; gi++) {
        var gy = P.t + (ih / 4) * gi;
        var val = max - ((max - min) / 4) * gi;
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(P.l, gy);
        ctx.lineTo(w - P.r, gy);
        ctx.stroke();
        ctx.fillStyle = textCol;
        ctx.fillText(yFmt(val), P.l - 8, gy);
      }

      /* label X */
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      var dates = opts.dates || [];
      var steps = Math.min(5, n - 1);
      for (var xi = 0; xi <= steps; xi++) {
        var idx = Math.round((xi / steps) * (n - 1));
        var d = dates[idx];
        if (d) {
          ctx.fillStyle = textCol;
          ctx.fillText(d.getDate() + ' ' + BULAN[d.getMonth()], x(idx), h - P.b + 8);
        }
      }

      /* fill di bawah seri pertama (mulai dari titik non-null pertama) */
      var first = series[0];
      var f0 = -1, fi;
      for (fi = 0; fi < n; fi++) {
        if (first.data[fi] != null) { f0 = fi; break; }
      }
      if (f0 >= 0 && opts.fill !== false) {
        var grad = ctx.createLinearGradient(0, P.t, 0, P.t + ih);
        grad.addColorStop(0, hexA(first.color, 0.22));
        grad.addColorStop(1, hexA(first.color, 0));
        ctx.beginPath();
        ctx.moveTo(x(f0), y(first.data[f0]));
        for (fi = f0 + 1; fi < n; fi++) {
          if (first.data[fi] != null) ctx.lineTo(x(fi), y(first.data[fi]));
        }
        ctx.lineTo(x(n - 1), P.t + ih);
        ctx.lineTo(x(f0), P.t + ih);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }

      /* garis tiap seri (terputus di bagian null) */
      series.forEach(function (s) {
        ctx.beginPath();
        var started = false;
        s.data.forEach(function (v, i) {
          if (v == null) { started = false; return; }
          if (!started) { ctx.moveTo(x(i), y(v)); started = true; }
          else ctx.lineTo(x(i), y(v));
        });
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
      });

      /* crosshair + titik hover */
      if (state.hover >= 0 && state.hover < n) {
        var hi = state.hover;
        ctx.strokeStyle = hexA(first.color, 0.4);
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x(hi), P.t);
        ctx.lineTo(x(hi), P.t + ih);
        ctx.stroke();
        ctx.setLineDash([]);
        series.forEach(function (s) {
          if (s.data[hi] == null) return;
          ctx.beginPath();
          ctx.arc(x(hi), y(s.data[hi]), 4, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.fill();
          ctx.strokeStyle = css('--bg-card', '#fff');
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      }

      state.geo = { P: P, iw: iw, n: n, x: x, y: y };
    }

    function onMove(e) {
      if (!state.geo) return;
      var rect = canvas.getBoundingClientRect();
      var cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      var rel = (cx - state.geo.P.l) / Math.max(state.geo.iw, 1);
      var i = Math.round(rel * (state.geo.n - 1));
      i = Math.max(0, Math.min(state.geo.n - 1, i));
      if (i !== state.hover) {
        state.hover = i;
        draw();
        if (state.opts.onHover) state.opts.onHover(i);
      }
    }
    function onLeave() {
      state.hover = -1;
      draw();
      if (state.opts.onHover) state.opts.onHover(-1);
    }

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('touchmove', onMove, { passive: true });
    canvas.addEventListener('mouseleave', onLeave);
    canvas.addEventListener('touchend', onLeave);

    state.draw = draw;
    charts.push(draw);
    chartByCanvas.push(state);
    draw();

    return { draw: draw, state: state };
  }

  function hexA(hex, a) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  /* Gambar ulang semua chart saat resize / tema berganti */
  function redrawAll() {
    charts.forEach(function (fn) { try { fn(); } catch (e) {} });
  }
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(redrawAll, 180);
  });
  new MutationObserver(redrawAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- Tooltip grafik ---------- */
  /* Posisikan tooltip di bawah canvas mengikuti titik hover, dengan
     clamp piksel agar tidak keluar dari area grafik. Dipanggil dari
     semua halaman (beranda, stats, artis, lagu, video). */
  function placeTooltip(el, pct) {
    if (!el || !el.parentElement) return;
    var wrap = el.parentElement;
    var ww = wrap.clientWidth || 1;
    var half = ((el.offsetWidth || 220) / 2) + 6;
    var px = (Math.max(0, Math.min(pct, 100)) / 100) * ww;
    px = Math.max(half, Math.min(px, ww - half));
    el.style.left = px + 'px';
  }

  window.KP_TRACKER = {
    ORDER: ORDER,
    SHORT: SHORT,
    CATS: CATS,
    CAT_BADGE: CAT_BADGE,
    CAT_LONG: CAT_LONG,
    fmtFull: fmtFull,
    fmtCompact: fmtCompact,
    fmtDate: fmtDate,
    fmtDateShort: fmtDateShort,
    slug: slug,
    findVideo: findVideo,
    videoUrl: videoUrl,
    findSong: findSong,
    songUrl: songUrl,
    songMilestones: songMilestones,
    songChase: songChase,
    getGroup: getGroup,
    genHistory: genHistory,
    aggSeries: aggSeries,
    videoMilestones: videoMilestones,
    nextChase: nextChase,
    placeTooltip: placeTooltip,
    chart: chart
  };
})();

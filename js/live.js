/* ============================================================
   K-POP PULSE — js/live.js
   Layer data real, empat sumber:

   1. data/stats.json — hasil kolektor GitHub Actions (tiap
      3 jam): views seluruh katalog, subscriber & total views
      kanal resmi. Jika ada, menimpa data fallback js/data.js.
   2. data/video-ids.json — peta video ID resmi katalog.
   3. Return YouTube Dislike API (publik, CORS terbuka) —
      angka views LIVE untuk MV utama saat halaman dibuka.
      Disimpan di localStorage (TTL 10 menit).
   4. TICKER real-time — antara dua pembaruan, angka MV utama
      tetap "berjalan": setiap detik ditambah growth-rate
      harian yang diinterpolasi (pola tracker musik).

   Halaman yang terbuka terus akan menyegarkan data sendiri
   setiap 5 menit. Setiap data baru diterapkan, event "kp:data"
   dikirim agar kartu yang sudah dirender ikut diperbarui.
   ============================================================ */
(function () {
  'use strict';

  if (!window.KP_DATA || typeof window.fetch !== 'function') return;

  /* ---------- 0. Kalibrasi data kurasi ----------
     a) Spotify tidak menyediakan versi JP — lagu "(Japanese Ver.)"
        dibuang dari daftar Spotify (versi JP hanya ada di YouTube).
     b) Total streaming MelOn BABYMONSTER diselaraskan dengan tonggak
        publik yang terverifikasi (SHEESH 50 jt pada Agu 2026 — lagu
        kedua setelah DRIP yang lebih dulu menembus 50 jt):
        total = pendengar x ±3,05 putaran x umur x rasio awal terbatas.
     Dipanggil saat halaman dibuka DAN setiap kali stats.json masuk,
     sehingga angka tetap konsisten walau kolektor memperbarui data. */
  var JP_RE = /japanese ver\.?\)/i;
  var BM_MELON_TOTALS = {
    "SHEESH": 54300000, "DRIP": 58000000, "FOREVER": 35151000,
    "LIKE THAT": 33603000, "DREAM": 27019000, "REALLY LIKE YOU": 21876000,
    "WE GO UP": 26102000, "PSYCHO": 25363000, "CHOOM": 21643000,
    "LOVE IN MY HEART": 15203000, "CLIK CLAK": 15185000, "HOT SAUCE": 14552000,
    "STUCK IN THE MIDDLE": 10654000, "BILLIONAIRE": 19671000,
    "LOVE, MAYBE": 9604000, "BATTER UP": 6254000, "SUGAR HONEY ICE TEA": 11453000,
    "MOON": 10221000, "SUPA DUPA LUV": 7727000, "WOKE UP IN TOKYO": 6209000,
    "WILD": 6692000, "LOCKED IN": 7676000, "MONSTERS": 4163000,
    "I LIKE IT": 6869000, "GHOST": 3635000, "DESERVE": 5773000
  };

  /* ---------- Kurasi chart manual (dipatch tiap kali data masuk) ----------
     a) TITLE TRACK resmi per artis — ditentukan berdasarkan album/single
        di Spotify (lagu utama album/EP/single album, atau single yang
        dinamai sesuai lagunya), BUKAN karena lagu punya MV. Dipakai badge
        "TITLE TRACK" di halaman artis (Spotify & MelOn) dan halaman album.
     b) PRE-RELEASE (lagu sebelum album) per artis — single yang dirilis
        lebih dulu sebagai pengantar album berikutnya & secara resmi
        ditetapkan sebagai pre-release (contoh: FOREVER — pre-release
        single album DRIP BABYMONSTER). Lagu di daftar ini TIDAK dihitung
        title track, meskipun punya MV. Dipakai badge "PRE-RELEASE" di
        halaman artis (Spotify & MelOn), halaman album & detail lagu —
        berlaku untuk SEMUA artis.
     c) Koreksi angka chart MelOn mengikuti chart resmi Melon — contoh:
        DRIP TOP 100 #11 (puncak), HOT 100 #9 (puncak), DAILY #13 (posisi
        harian kini). Kolom lain memakai kurasi yang sudah ada.
     patchData() dijalankan saat halaman dibuka DAN setiap kali
     stats.json masuk, jadi kurasi ini selalu aktif. */
  var CHART_CURATIONS = {
    babymonster: {
      titleTracks: [
        "BATTER UP", "SHEESH", "DRIP", "HOT SAUCE", "WE GO UP", "CHOOM",
        "SUGAR HONEY ICE TEA", "DESERVE"
      ],
      preReleases: [
        "DREAM", "STUCK IN THE MIDDLE", "FOREVER", "CLIK CLAK"
      ],
      melonPatches: { "DRIP": { "peakHot100": 9, "latest": 13 } }
    },
    treasure: {
      titleTracks: [
        "BOY", "I LOVE YOU", "MMM", "MY TREASURE", "JIKJIN", "HELLO",
        "BONA BONA", "MOVE", "KING KONG", "LAST NIGHT", "YELLOW",
        "PARADISE", "IF I", "SHOCK"
      ],
      preReleases: [],
      melonPatches: {}
    },
    hearts2hearts: {
      titleTracks: [
        "THE CHASE", "STYLE", "FOCUS", "RUDE!",
        "LEMON TANG", "ICONIC HEART", "ICONIC HEART (Korean Ver.)",
        "MOONRIDE", "NEXT CHAPTER", "CANDY BOX LOVER"
      ],
      preReleases: [
        "PRETTY PLEASE"
      ],
      melonPatches: {}
    }
  };

  function patchData() {
    var D = window.KP_DATA;
    if (!D || !D.groups) return;
    Object.keys(D.groups).forEach(function (gid) {
      var g = D.groups[gid];
      if (g && g.spotify && Array.isArray(g.spotify.songs)) {
        g.spotify.songs = g.spotify.songs.filter(function (s) {
          return !JP_RE.test(String((s && s.title) || ''));
        });
      }
      if (gid === 'babymonster' && g && g.melon && Array.isArray(g.melon.songs)) {
        var sum = 0;
        g.melon.songs.forEach(function (s) {
          if (BM_MELON_TOTALS[s.title] != null) s.total = BM_MELON_TOTALS[s.title];
          sum += s.total || 0;
        });
        g.melon.total = sum;
      }
      /* Kurasi chart manual: title track resmi & pre-release (album
         Spotify) + koreksi angka chart MelOn (lihat CHART_CURATIONS). */
      var cur = CHART_CURATIONS[gid];
      if (cur) {
        if (g.spotify) g.spotify.titleTracks = cur.titleTracks;
        if (g.spotify) g.spotify.preReleases = cur.preReleases || [];
        if (g.melon && Array.isArray(g.melon.songs) && cur.melonPatches) {
          g.melon.songs.forEach(function (s) {
            var p = cur.melonPatches[s.title];
            if (p) Object.keys(p).forEach(function (k) { s[k] = p[k]; });
          });
        }
      }
    });
  }

  patchData();
  emit();

  var VIEWS_CACHE_KEY = 'kp-live-views';
  var VIEWS_TTL = 10 * 60 * 1000;   /* 10 menit */
  var REFRESH_MS = 5 * 60 * 1000;   /* siklus penyegaran halaman */

  function emit() {
    try {
      document.dispatchEvent(new CustomEvent('kp:data'));
    } catch (e) {
      /* CustomEvent tidak didukung — abaikan */
    }
  }

  function fmtViews(n) {
    return (n / 1e6).toLocaleString('id-ID', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }) + ' jt';
  }

  function liveStamp() {
    try {
      return 'Live · ' + new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta'
      }).replace('.', ':') + ' WIB';
    } catch (e) {
      return 'Live';
    }
  }

  /* ---------- 1. Override dari data/stats.json ---------- */
  /* Gabungkan daftar berdasarkan kunci (judul+kategori / judul / nama):
     nilai dari stats.json menang, entri tambahan dari data.js dipertahankan.
     Penting agar video/lagu kurasi manual tidak hilang saat data real masuk. */
  function mergeList(curList, srcList, keyFn) {
    if (!Array.isArray(srcList)) return curList;
    if (!Array.isArray(curList)) return srcList;
    var byKey = {};
    curList.forEach(function (item) { byKey[keyFn(item)] = item; });
    srcList.forEach(function (item) {
      var hit = byKey[keyFn(item)];
      if (hit) {
        Object.keys(item).forEach(function (k) { hit[k] = item[k]; });
      } else {
        curList.push(item);
      }
    });
    return curList;
  }

  function mergeVideoKey(v) { return (v.title || '') + '||' + (v.cat || ''); }

  function applyStatsJson(json) {
    if (!json || !json.groups) return;
    /* Gabungkan per grup (bukan timpa total) agar override parsial aman.
       yt.videos & spotify.songs/albums di-merge per entri supaya katalog
       tambahan dari data.js tetap tampil. */
    var cur = window.KP_DATA.groups;
    Object.keys(json.groups).forEach(function (gid) {
      var src = json.groups[gid];
      if (!src) return;
      if (!cur[gid]) { cur[gid] = src; return; }
      Object.keys(src).forEach(function (k) {
        if (k === 'yt' && src.yt && cur[gid].yt) {
          var yt = cur[gid].yt;
          Object.keys(src.yt).forEach(function (yk) {
            if (yk === 'videos') {
              yt.videos = mergeList(yt.videos, src.yt.videos, mergeVideoKey);
            } else {
              yt[yk] = src.yt[yk];
            }
          });
        } else if (k === 'spotify' && src.spotify && cur[gid].spotify) {
          var sp = cur[gid].spotify;
          Object.keys(src.spotify).forEach(function (sk) {
            if (sk === 'songs') {
              sp.songs = mergeList(sp.songs, src.spotify.songs, function (s) { return s.title || ''; });
            } else if (sk === 'albums') {
              sp.albums = mergeList(sp.albums, src.spotify.albums, function (a) { return a.name || ''; });
            } else {
              sp[sk] = src.spotify[sk];
            }
          });
        } else {
          cur[gid][k] = src[k];
        }
      });
    });
    if (json.beranda) {
      /* Pertahankan views live yang mungkin sudah diambil.
         Kartu ringkasan tahunan dihitung ulang di main.js. */
      var old = window.KP_DATA.beranda || {};
      window.KP_DATA.beranda = json.beranda;
      window.KP_DATA.beranda.summary = null;
      if (old.trend && json.beranda.trend) {
        json.beranda.trend.forEach(function (t, i) {
          if (t && typeof t.views !== 'number' && old.trend[i]) {
            t.views = old.trend[i].views;
          }
        });
      }
    }
    if (json.updated) window.KP_DATA.updated = json.updated;
    if (json.sources) window.KP_DATA.sources = json.sources;
    patchData();
    emit();
  }

  function fetchStatsJson() {
    return fetch('data/stats.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (json) { if (json) applyStatsJson(json); })
      .catch(function () { /* offline / file:// — pakai data.js */ });
  }

  /* ---------- 2. Peta video ID resmi (video-ids.json) ---------- */
  function applyIdMap(json) {
    if (!json || !json.videos) return;
    var groups = window.KP_DATA.groups;
    json.videos.forEach(function (row) {
      var g = groups[row.g];
      if (!g || !g.yt || !g.yt.videos) return;
      g.yt.videos.forEach(function (v) {
        if (v.title === row.t && v.cat === row.c && row.id) {
          v.id = row.id;
        }
      });
    });
  }

  function fetchIdMap() {
    return fetch('data/video-ids.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (json) { if (json) applyIdMap(json); })
      .catch(function () { /* opsional */ });
  }

  /* ---------- 3. Views LIVE via API publik ---------- */
  function readViewsCache() {
    try {
      var raw = localStorage.getItem(VIEWS_CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.t && (Date.now() - parsed.t) < VIEWS_TTL && parsed.data) {
        return parsed.data;
      }
    } catch (e) {}
    return null;
  }

  function writeViewsCache(data) {
    try {
      localStorage.setItem(VIEWS_CACHE_KEY, JSON.stringify({ t: Date.now(), data: data }));
    } catch (e) {}
  }

  function fetchOne(id) {
    return fetch('https://returnyoutubedislikeapi.com/votes?videoId=' + id)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return d && typeof d.viewCount === 'number' ? d.viewCount : null; })
      .catch(function () { return null; });
  }

  function applyViews(viewsById) {
    var D = window.KP_DATA;
    var trend = D.beranda && D.beranda.trend;
    var videos = D.videos || [];
    var changed = false;

    videos.forEach(function (v, i) {
      var live = viewsById[v.id];
      if (typeof live === 'number' && live > 0) {
        v.views = live;
        if (trend && trend[i]) trend[i].views = live;
        /* MV utama juga hidup di panel YouTube Stats (yt.videos) */
        Object.keys(D.groups || {}).forEach(function (gid) {
          var grp = D.groups[gid];
          if (!grp || !grp.yt || !grp.yt.videos) return;
          var song = (v.title.split('—')[1] || '').trim().toLowerCase();
          grp.yt.videos.forEach(function (yv) {
            if (yv.cat === 'mv' && yv.title.trim().toLowerCase() === song) {
              yv.total = live;
            }
          });
        });
        changed = true;
      }
    });

    if (!changed) return;

    /* Milestone live: total views MV pertama yang menembus target */
    if (D.beranda && D.beranda.trend && D.beranda.trend[1]) {
      var shock = D.beranda.trend[1].views;
      if (typeof shock === 'number' && shock > 0) {
        D.beranda.milestone = 'TREASURE — SHOCK kini ' + fmtViews(shock) +
          ' views — menembus 100 jt hanya dalam 11 hari 21 jam sejak rilis.';
      }
    }
    D.updated = liveStamp();
    emit();
  }

  function fetchViews() {
    var ids = (window.KP_DATA.videos || []).map(function (v) { return v.id; });
    if (!ids.length) return Promise.resolve();

    var cached = readViewsCache();
    if (cached) {
      applyViews(cached);
      return Promise.resolve();
    }

    return Promise.all(ids.map(fetchOne)).then(function (results) {
      var byId = {};
      var ok = false;
      ids.forEach(function (id, i) {
        if (results[i]) { byId[id] = results[i]; ok = true; }
      });
      if (ok) {
        writeViewsCache(byId);
        applyViews(byId);
      }
    });
  }

  /* ---------- 4. Ticker real-time ----------
     MV utama di Beranda tetap bertambah tiap detik dengan
     rate harian terkini (interpolasi antar pembaruan data).
     Data dibaca ulang setiap tick agar referensi tetap segar
     meski stats.json menimpa objek data lama. */
  function ratePerSecOf(t) {
    var D = window.KP_DATA;
    var song = (String(t.title || '').split('—')[1] || '').trim().toLowerCase();
    var rate = 0;
    Object.keys(D.groups || {}).forEach(function (gid) {
      (D.groups[gid].yt && D.groups[gid].yt.videos || []).forEach(function (v) {
        if (v.cat === 'mv' && v.title.trim().toLowerCase() === song) rate = v.daily || 0;
      });
    });
    return rate / 86400;
  }

  function startTicker() {
    var last = Date.now();
    setInterval(function () {
      var now = Date.now();
      var dt = Math.max(0, (now - last) / 1000);
      last = now;
      var D = window.KP_DATA;
      var trend = D && D.beranda && D.beranda.trend;
      if (!trend || !trend.length) return;
      var big = document.getElementById('dashBig');
      trend.forEach(function (t, i) {
        if (typeof t.views !== 'number') return;
        var rate = ratePerSecOf(t);
        if (!rate) return;
        t.views += rate * dt;
        var tEl = document.getElementById('tdelta' + (i + 1));
        if (tEl) tEl.textContent = fmtViews(t.views);
        if (i === 0 && big) {
          big.textContent = fmtViews(t.views);
          big.setAttribute('data-target', (t.views / 1e6).toFixed(1));
        }
      });
    }, 1000);
  }

  /* ---------- Jalankan ---------- */
  function cycle() {
    fetchStatsJson()
      .then(fetchIdMap)
      .then(fetchViews);
  }

  cycle();
  startTicker();
  /* Halaman dibiarkan terbuka: data tetap berjalan */
  setInterval(cycle, REFRESH_MS);
})();

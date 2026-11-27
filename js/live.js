/* ============================================================
   K-POP PULSE — js/live.js
   Layer data otomatis (tanpa perlu API key):

   1. data/stats.json  — kurasi terbaru / hasil kolektor GitHub
      Actions. Jika ada, menimpa data fallback di js/data.js.
   2. Return YouTube Dislike API (publik, CORS terbuka) — angka
      views LIVE untuk MV yang dipantau. Hasilnya disimpan di
      localStorage (TTL 10 menit) agar tidak memanggil API
      berulang-ulang dalam kunjungan yang sama.

   Setiap kali data baru berhasil diterapkan, event "kp:data"
   dikirim agar kartu yang sudah dirender diperbarui.
   ============================================================ */
(function () {
  'use strict';

  if (!window.KP_DATA || typeof window.fetch !== 'function') return;

  var VIEWS_CACHE_KEY = 'kp-live-views';
  var VIEWS_TTL = 10 * 60 * 1000; /* 10 menit */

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

  /* ---------- 1. Override dari data/stats.json ---------- */
  function applyStatsJson(json) {
    if (!json || !json.groups) return;
    /* Gabungkan per grup (bukan timpa total) agar override parsial aman:
       key seperti stats/yt/spotify di dalam grup ditimpa utuh. */
    var cur = window.KP_DATA.groups;
    Object.keys(json.groups).forEach(function (gid) {
      var src = json.groups[gid];
      if (!src) return;
      if (!cur[gid]) { cur[gid] = src; return; }
      Object.keys(src).forEach(function (k) { cur[gid][k] = src[k]; });
    });
    if (json.beranda) {
      /* Pertahankan views live yang mungkin sudah diambil */
      var old = window.KP_DATA.beranda || {};
      window.KP_DATA.beranda = json.beranda;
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
    emit();
  }

  function fetchStatsJson() {
    return fetch('data/stats.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (json) { if (json) applyStatsJson(json); })
      .catch(function () { /* offline / file:// — pakai data.js */ });
  }

  /* ---------- 2. Views LIVE via API publik ---------- */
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

  /* ---------- Jalankan ---------- */
  fetchStatsJson().then(fetchViews);
})();

/* ============================================================
   K-POP PULSE — js/album.js
   Halaman Detail Rilisan (?artist=<gid>&album=<slug>)
   - Header: cover resmi + tipe rilisan + tanggal + tautan Spotify
   - Statistik: total streaming, harian, pendengar (est.), rata-rata
   - Komposisi: daftar lagu (Spotify + MelOn), lagu teratas %, B-side %
   - Panduan tipe rilisan: Full vs Mini vs Single Album vs Single
   ============================================================ */
(function () {
  'use strict';

  var T = window.KP_TRACKER;
  var DATA = window.KP_DATA;
  if (!T || !DATA || !DATA.groups) return;

  var fmtFull = T.fmtFull;
  var fmtCompact = T.fmtCompact;
  var fmtDate = T.fmtDate;

  var ICONS = {
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.48-.12-.48.12-1.021.48-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.018.419 1.56-.299.421-1.02.599-1.499.3z"/></svg>',
    melon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v10.55A4 4 0 1 0 16 17V7h4V3h-6Z" fill="currentColor"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14m6-6-6 6-6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    album: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12h4l3-8 4 16 3-8h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  var TYPE_INFO = {
    full: {
      label: 'ALBUM PENUH',
      name: 'Album Penuh (Full Album)',
      desc: 'Rilisan utama sebuah artis — umumnya 8 lagu atau lebih (bisa mencapai 10+), berisi lagu utama (title track) plus banyak B-side baru. Seluruh konsep, foto, dan promo terbesar selalu disiapkan untuk album penuh. Contoh: DRIP (BABYMONSTER), REBOOT (TREASURE).'
    },
    mini: {
      label: 'MINI ALBUM',
      name: 'Mini Album (EP)',
      desc: 'Lebih ringkas dari album penuh — umumnya 4–7 lagu dengan 1 lagu utama dan beberapa B-side. Di industri K-Pop mini album (EP) adalah format comeback yang paling sering dipakai karena tetap punya identitas album namun lebih cepat diproduksi. Contoh: BABYMONS7ER, WE GO UP, FOCUS, LEMON TANG.'
    },
    'single-album': {
      label: 'SINGLE ALBUM',
      name: 'Single Album',
      desc: 'Rilisan fisik berisi 1–3 lagu (lagu utama + kadang 1 B-side/instrumen). Berbeda dari digital single karena tetap dirilis sebagai "album" fisik dengan versi CD/photobook — umum dipakai saat debut atau antara dua comeback. Contoh: THE FIRST STEP : CHAPTER ONE/TWO/THREE (TREASURE), THE CHASE (Hearts2Hearts).'
    },
    single: {
      label: 'SINGLE DIGITAL',
      name: 'Single Digital',
      desc: 'Satu lagu (kadang plus versi remix/inst) yang dirilis online tanpa album fisik. Dipakai untuk lagu spesial, lagu pra-rilis, kerja sama, atau comeback kilat. Contoh: BATTER UP, FOREVER, HOT SAUCE, DESERVE (BABYMONSTER); KING KONG, LAST NIGHT, SHOCK (TREASURE); RUDE!, STYLE (Hearts2Hearts).'
    },
    live: {
      label: 'ALBUM LIVE',
      name: 'Album Live',
      desc: 'Rekaman resmi penampilan panggung konser (bukan versi studio). Semua lagu di dalamnya adalah VERSI LIVE yang dibawakan langsung di venue tercantum pada judul. Contoh: 2025 BABYMONSTER 1st WORLD TOUR <HELLO MONSTERS> IN JAPAN — termasuk CLAP YOUR HANDS ～ Go Away (2NE1 Cover) versi live dari K-ARENA YOKOHAMA.'
    }
  };

  var params = new URLSearchParams(window.location.search);
  var qg = (params.get('artist') || 'babymonster').toLowerCase();
  var qAlbum = (params.get('album') || '').toLowerCase();
  if (!DATA.groups[qg]) qg = 'babymonster';

  var elTitle = document.getElementById('abTitle');
  var elSub = document.getElementById('abSub');
  var elArtist = document.getElementById('abArtist');
  var elRelease = document.getElementById('abRelease');
  var elTracks = document.getElementById('abTracks');
  var elSwitch = document.getElementById('abSwitch');
  var elHero = document.getElementById('abHero');
  var elStats = document.getElementById('abStats');
  var elShares = document.getElementById('abShares');
  var elTrackPanel = document.getElementById('abTrackPanel');
  var elTypes = document.getElementById('abTypes');
  var elArtistBtn = document.getElementById('abArtistBtn');

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function findRelease(g, slug) {
    var lists = [(g.spotify && g.spotify.albums) || [], (g.spotify && g.spotify.singles) || []];
    for (var li = 0; li < lists.length; li++) {
      for (var i = 0; i < lists[li].length; i++) {
        if (T.slug(lists[li][i].name) === slug) return lists[li][i];
      }
    }
    return null;
  }

  function songOf(g, title) {
    var list = (g.spotify && g.spotify.songs) || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].title).toLowerCase() === String(title).toLowerCase()) return list[i];
    }
    return null;
  }

  function melonOf(g, title) {
    var list = (g.melon && g.melon.songs) || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].title).toLowerCase() === String(title).toLowerCase()) return list[i];
    }
    return null;
  }

  function mvIdOf(g, title) {
    var vids = (g.yt && g.yt.videos) || [];
    var t = String(title).toLowerCase().trim();
    for (var i = 0; i < vids.length; i++) {
      var vt = vids[i].title.toLowerCase().trim();
      var base = vt.replace(/\s*\((m\/v|mv|music video)\)\s*$/i, '').trim();
      if ((vt === t || base === t) && vids[i].cat === 'mv' && vids[i].id) return vids[i].id;
    }
    return null;
  }

  function badgeOf(s) {
    if (!s) return '';
    if (s.live) return '<span class="lc-badge b-live">LIVE</span>';
    if (/japanese ver\.?\)/i.test(String(s.title || ''))) return '<span class="lc-badge b-jp">VERSI JP</span>';
    return '';
  }

  function statBox(icon, label, value, note, cls) {
    return '<div class="vh-stat ' + cls + '">' +
      '<span class="vh-stat-icon">' + icon + '</span>' +
      '<div><small>' + label + '</small><strong>' + value + '</strong><em>' + note + '</em></div>' +
    '</div>';
  }

  /* ---------- Panduan tipe rilisan ---------- */
  function renderTypes(type) {
    var order = ['full', 'mini', 'single-album', 'single', 'live'];
    elTypes.innerHTML = order.map(function (k) {
      var t = TYPE_INFO[k];
      return '<article class="ab-type' + (k === type ? ' is-current' : '') + '">' +
        '<header><span class="lc-badge ' + (k === 'live' ? 'b-live' : k === 'single-album' ? 'b-pv' : 'b-mv') + '">' + t.label + '</span><h3>' + t.name + '</h3>' +
        (k === type ? '<span class="ms-tag">Rilisan ini</span>' : '') + '</header>' +
        '<p>' + t.desc + '</p>' +
      '</article>';
    }).join('');
  }

  /* ---------- Render utama ---------- */
  function render() {
    var g = DATA.groups[qg];
    var rel = findRelease(g, qAlbum);
    if (!rel) {
      elTitle.textContent = 'Rilisan tidak ditemukan';
      elSub.textContent = 'Periksa kembali tautan, atau pilih rilisan dari halaman artis.';
      elHero.innerHTML = '<p class="panel-empty">Rilisan tidak ditemukan. <a class="row-link" href="artist.html?artist=' + qg + '">Kembali ke halaman artis</a>.</p>';
      elStats.innerHTML = '';
      elShares.innerHTML = '';
      elTrackPanel.innerHTML = '';
      renderTypes('');
      return;
    }

    var type = TYPE_INFO[rel.type] || { label: 'RILISAN', name: 'Rilisan', desc: '' };
    var isAll = false;

    /* hero */
    elTitle.innerHTML = esc(rel.name);
    elSub.textContent = type.name + ' — komposisi lagu, total streaming Spotify & MelOn, pendengar, dan penjelasan tipe rilisan.';
    elArtist.innerHTML = '<a class="as-chip" href="artist.html?artist=' + qg + '">' + esc(g.name) + '</a>' +
      '<span class="as-chip">' + type.label + '</span>';
    elRelease.textContent = 'Rilis ' + fmtDate(rel.released);
    elTracks.textContent = (rel.tracks || []).length + ' lagu dipantau';
    elArtistBtn.href = 'artist.html?artist=' + qg + (rel.type === 'single' || rel.type === 'single-album' ? '#artistSpotify' : '#artistSpotify');
    elSwitch.innerHTML = rel.url
      ? '<a class="as-chip" target="_blank" rel="noopener" href="' + rel.url + '">Buka di Spotify ' + ICONS.arrow + '</a>' +
        '<a class="as-chip" href="artist.html?artist=' + qg + '#artistSpotify">Semua Rilisan ' + esc(g.name) + '</a>'
      : '<a class="as-chip" target="_blank" rel="noopener" href="https://open.spotify.com/search/' + encodeURIComponent(g.name + ' ' + rel.name) + '">Cari di Spotify ' + ICONS.arrow + '</a>' +
        '<a class="as-chip" href="artist.html?artist=' + qg + '#artistSpotify">Semua Rilisan ' + esc(g.name) + '</a>';
    document.title = rel.name + ' — ' + g.name + ' — K-POP PULSE';

    /* agregat per lagu */
    var rows = [];
    var spT = 0, spD = 0, meT = 0, meL = 0;
    (rel.tracks || []).forEach(function (t) {
      var s = songOf(g, t);
      var m = melonOf(g, t);
      if (s) { spT += (s.total || 0); spD += (s.daily || 0); }
      if (m) { meT += (m.total || 0); meL += (m.listeners || 0); }
      rows.push({ title: t, s: s, m: m });
    });

    var cover = rel.cover
      ? '<img class="ab-cover" src="' + rel.cover + '" alt="Cover resmi ' + esc(rel.name) + '" loading="lazy">'
      : '<span class="ab-cover thumb-fallback">' + (String(rel.name).trim()[0] || '?').toUpperCase() + '</span>';
    var trendTxt = { up: 'Naik', stable: 'Stabil', down: 'Turun' }[rel.trend] || 'Stabil';

    elHero.innerHTML =
      cover +
      '<div class="ab-hero-info">' +
        '<div class="ab-hero-type"><span class="lc-badge ' + (rel.type === 'live' ? 'b-live' : rel.type === 'single-album' ? 'b-pv' : 'b-mv') + '">' + type.label + '</span>' +
        '<span class="trend ' + rel.trend + '">' + trendTxt + ' ' + (rel.trend === 'up' ? ICONS.up : ICONS.down) + '</span></div>' +
        '<h3 class="ab-hero-name">' + esc(rel.name) + '</h3>' +
        '<p class="ab-hero-meta">' + type.name + ' · ' + esc(g.name) + ' · Rilis ' + fmtDate(rel.released) + ' · ' + (rel.tracks || []).length + ' lagu dipantau' + '</p>' +
        '<p class="ab-hero-desc">' + type.desc + '</p>' +
        (rel.url ? '<a class="ab-hero-link" target="_blank" rel="noopener" href="' + rel.url + '">' + ICONS.spotify + ' Dengarkan di Spotify ' + ICONS.arrow + '</a>' : '') +
      '</div>';

    /* stat boxes */
    var top = rows.filter(function (r) { return r.s; }).sort(function (a, b) { return b.s.total - a.s.total; })[0];
    var found = rows.filter(function (r) { return r.s; }).length;
    var avgPer = found ? Math.round(spT / found) : 0;
    var lst = rel.listeners || Math.round(spD * 0.38);
    elStats.innerHTML =
      statBox(ICONS.eye, 'Total Streaming Spotify', fmtFull(spT), 'jumlah ' + found + ' lagu dipantau', 'vs-yt') +
      statBox(ICONS.pulse, 'Streaming per Hari', '+' + fmtFull(spD), (top ? 'terhangat: ' + top.title + ' (+' + fmtFull(top.s.daily) + ')' : ''), 'vs-daily') +
      statBox(ICONS.target, 'Pendengar Album', '±' + fmtCompact(lst) + '/hari', 'estimasi pendengar unik harian album ini', 'vs-like') +
      statBox(ICONS.album, 'Rata-rata per Lagu', fmtFull(avgPer), 'streaming Spotify ÷ lagu dipantau', 'vs-age');

    /* komposisi teratas vs b-side */
    if (top && spT) {
      var topPct = (top.s.total / spT) * 100;
      var bside = 100 - topPct;
      elShares.innerHTML =
        '<div class="ab-share">' +
          '<div class="ab-share-head"><span>Lagu teratas: <b>' + esc(top.title) + '</b></span><b>' + topPct.toFixed(1) + '%</b></div>' +
          '<div class="ab-share-bar"><i class="is-top" style="--w:' + topPct.toFixed(1) + '%"></i><i class="is-bside" style="--w:' + bside.toFixed(1) + '%"></i></div>' +
          '<div class="ab-share-foot"><span>B-side lain: ' + bside.toFixed(1) + '% · ' + fmtFull(spT - top.s.total) + ' streaming</span><span>' + fmtFull(top.s.total) + ' streaming</span></div>' +
        '</div>';
    } else {
      elShares.innerHTML = '';
    }

    /* daftar lagu */
    var trs = rows.map(function (r, i) {
      var mvId = mvIdOf(g, r.title);
      var thumb = mvId
        ? '<img class="vid-thumb" loading="lazy" alt="" src="https://i.ytimg.com/vi/' + mvId + '/mqdefault.jpg">'
        : (rel.cover ? '<img class="vid-thumb" loading="lazy" alt="" src="' + rel.cover + '">' : '<span class="vid-thumb thumb-fallback">' + (String(r.title).trim()[0] || '?').toUpperCase() + '</span>');
      var href = r.s ? T.songUrl(qg, r.s.title, 'spotify') : '#';
      return '<tr>' +
        '<td class="col-rank">' + (i + 1) + '</td>' +
        '<td class="vid-title">' + thumb + (r.s ? '<a href="' + href + '" class="row-link">' + esc(r.title) + '</a>' : esc(r.title)) + badgeOf(r.s) + '</td>' +
        '<td class="vid-date">' + (r.s ? fmtDate(r.s.released) : fmtDate(rel.released)) + '</td>' +
        '<td class="num vt-daily">' + (r.s ? '+' + fmtFull(r.s.daily) : '—') + '</td>' +
        '<td class="num vt-total">' + (r.s ? fmtFull(r.s.total) : '—') + '</td>' +
        '<td class="num vt-melon">' + (r.m ? fmtFull(r.m.total || 0) : '—') + '</td>' +
        '<td class="num vt-melon">' + (r.m ? fmtFull(r.m.listeners) + ' pendengar' : '—') + '</td>' +
      '</tr>';
    }).join('');

    elTrackPanel.innerHTML =
      '<div class="vid-table-wrap"><table class="vid-table">' +
      '<thead><tr><th class="col-rank">#</th><th>Lagu</th><th>Rilis</th><th class="num">Harian</th><th class="num">Total Spotify</th><th class="num">Total MelOn</th><th class="num">Pendengar MelOn</th></tr></thead>' +
      '<tbody>' + trs + '</tbody></table></div>' +
      '<p class="vh-note">MelOn: nilai muncul hanya untuk lagu yang dipantau di chart MelOn. Pendengar album adalah estimasi pendengar unik harian (streaming harian × koefisien unik) — bukan angka resmi Spotify.</p>';

    renderTypes(rel.type);
  }

  render();

  document.addEventListener('kp:data', function () {
    render();
  });
})();

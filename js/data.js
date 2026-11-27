/* ============================================================
   K-POP PULSE — js/data.js
   Pusat data seluruh situs (fallback offline).

   Urutan pemuatan data:
     1. File ini dijalankan lebih dulu -> situs langsung tampil.
     2. js/live.js mencoba mengambil data/stats.json (kurasi
        terbaru / hasil kolektor GitHub Actions). Jika berhasil,
        nilai di sini ditimpa dan kartu dirender ulang.
     3. Untuk views MV, js/live.js juga mengambil angka LIVE
        dari API publik Return YouTube Dislike (tanpa key).

   Format tiap metrik:
     { value: <angka> }     -> ditampilkan dengan animasi hitung
     { display: "<teks>" }  -> ditampilkan apa adanya (mis. "3,59 jt+")
     note: keterangan kecil di bawah angka
   ============================================================ */

window.KP_DATA = {
  updated: "28 Nov 2026, 01:45 KST",

  sources: [
    "YouTube",
    "Spotify",
    "Instagram",
    "Circle Chart",
    "Billboard Global 200"
  ],

  /* MV utama yang dipantau — views diambil LIVE via API publik */
  videos: [
    { id: "Zp-Jhuhq0bQ", title: "BABYMONSTER — DRIP",          seedViews: 424907403 },
    { id: "u_hpZueWI9g", title: "TREASURE — SHOCK",            seedViews: 112813797 },
    { id: "chl0R8C4NJ8", title: "Hearts2Hearts — ICONIC HEART", seedViews: 20147252 }
  ],

  groups: {
    babymonster: {
      id: "babymonster",
      name: "BABYMONSTER",
      agency: "YG Entertainment · debut 2023",
      dot: "#FF3E8E",
      stats: {
        ytViews:          { value: 10866150092, note: "Akumulasi seluruh video resmi" },
        ytSubs:           { value: 13700000,    note: "13,7 jt subscriber YouTube" },
        spotifyStreams:   { value: 2628417037,  note: "Total streaming seluruh lagu" },
        spotifyFollowers: { value: 9459627,     note: "Pengikut artis di Spotify" },
        spotifyMonthly:   { value: 7671075,     note: "Pendengar bulanan Spotify" },
        igFollowers:      { value: 10519660,    note: "@babymonster_official" },
        albumSales:       { display: "3,59 jt+", note: "Circle Chart — kumulatif" },
        concert:          { display: "858 rb+",  note: "Kumulatif penonton konser" },
        billboard:        { display: "#33",      note: "SHEESH — puncak tertinggi" }
      }
    },

    treasure: {
      id: "treasure",
      name: "TREASURE",
      agency: "YG Entertainment · debut 2020",
      dot: "#00C9A7",
      stats: {
        ytViews:          { value: 4344463194,  note: "vidIQ — 26 Nov 2026" },
        ytSubs:           { value: 8090000,     note: "8,09 jt subscriber YouTube" },
        spotifyStreams:   { value: 1741838113,  note: "kworb.net — seluruh lagu" },
        spotifyFollowers: { value: 4000000,     note: "Pengikut artis di Spotify" },
        spotifyMonthly:   { value: 1916353,     note: "Pendengar bulanan Spotify" },
        igFollowers:      { value: 7054449,     note: "@yg_treasure_official" },
        albumSales:       { display: "7,55 jt+", note: "Circle Chart — kumulatif 10 rilisan" },
        concert:          { display: "1,5 jt+",  note: "Kumulatif konser solo di Jepang" },
        billboard:        { display: "—",        note: "Data menyusul" }
      }
    },

    hearts2hearts: {
      id: "hearts2hearts",
      name: "HEARTS2HEARTS",
      agency: "SM Entertainment · debut 2025",
      dot: "#8B5CF6",
      stats: {
        ytViews:          { value: 2609098217, note: "Kanal resmi — socialcounts.org" },
        ytSubs:           { value: 4525248,    note: "4,52 jt subscriber YouTube" },
        spotifyStreams:   { value: 863743967,  note: "kworb.net — 23 Nov 2026" },
        spotifyFollowers: { value: 3100000,    note: "Pengikut artis di Spotify" },
        spotifyMonthly:    { value: 7376700,    note: "Pendengar bulanan Spotify" },
        igFollowers:      { value: 6090517,    note: "@hearts2hearts" },
        albumSales:       { display: "1,4 jt+", note: "Hanteo kumulatif — Lemon Tang 592.312 di minggu pertama" },
        concert:          { display: "—",       note: "Tur solo belum digelar" },
        billboard:        { display: "#57",     note: "RUDE! — puncak tertinggi 2026" }
      }
    }
  },

  /* ---------- Konten kartu dashboard pada Beranda ---------- */
  beranda: {
    trend: [
      { title: "BABYMONSTER — DRIP",             views: 424907403 },
      { title: "TREASURE — SHOCK",               views: 112813797 },
      { title: "Hearts2Hearts — ICONIC HEART",   views: 20147252 }
    ],
    melonChip:   { big: "Real-Time #1", small: "TREASURE — SHOCK" },
    spotifyChip: { big: "7,67 jt",      small: "Pendengar bulanan Spotify" },
    summary: [
      {
        title: "BABYMONSTER — DRIP",
        num: "+4,2 jt", unit: "penonton hari ini",
        note: "DRIP resmi menembus 400 jt views — tercepat kedua di katalog mereka."
      },
      {
        title: "TREASURE — SHOCK",
        num: "#1", unit: "Chart Real-Time",
        note: "Single comeback 2 Nov 2026 — memimpin chart MelOn malam ini."
      },
      {
        title: "Hearts2Hearts",
        num: "7,4 jt", unit: "pendengar bulanan",
        note: "Indonesia menjadi pasar #1 dengan 1,7 jt pendengar bulanan di Spotify."
      }
    ],
    milestone: "TREASURE — SHOCK menembus 100 jt views hanya dalam 11 hari 21 jam sejak rilis."
  }
};

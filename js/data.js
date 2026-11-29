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

   Struktur per grup:
     yt      -> katalog video resmi: cat "mv" = Music Video,
                "pv" = Performance Video, "dp" = Dance Practice.
                (Music Show tidak dipantau.)
     spotify -> songs (total & harian) + albums (performa album)
     melon   -> songs: streaming total, pendengar harian, puncak
                & posisi chart, tanggal rilis (basis Total Chart)
   ============================================================ */

window.KP_DATA = {
  updated: "29 Nov 2026, 09:30 KST",

  sources: [
    "YouTube",
    "Spotify",
    "Instagram",
    "Circle Chart",
    "Billboard Global 200"
  ],

  /* MV utama yang dipantau di Beranda — views diambil LIVE via API publik */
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
        ytViews:          { value: 10881659125, note: "Akumulasi seluruh video resmi" },
        ytSubs:           { value: 13700000,    note: "13,7 jt subscriber YouTube" },
        spotifyStreams:   { value: 2908311731,  note: "kworb — 25 Nov 2026 · +3,09 jt/hari" },
        spotifyFollowers: { value: 9530214,     note: "Pengikut artis di Spotify" },
        spotifyMonthly:   { value: 7671075,     note: "Pendengar bulanan Spotify" },
        igFollowers:      { value: 10519660,    note: "@babymonster_official" },
        albumSales:       { display: "3,59 jt+", note: "Circle Chart — kumulatif" },
        concert:          { display: "858 rb+",  note: "Kumulatif penonton konser" },
        billboard:        { display: "#33",      note: "SHEESH — puncak tertinggi" }
      },

      yt: {
        handle: "@BABYMONSTER",
        subs:       { value: 13700000,     note: "+100 rb · 5 hari lalu" },
        totalViews: { value: 10881659125,  note: "+8.830.000 · 29 Nov 2026" },
        videos: [
          { title: "DRIP", cat: "mv", released: "2024-11-01", daily: 342667, total: 425333765, id: "Zp-Jhuhq0bQ" },
          { title: "SHEESH", cat: "mv", released: "2024-04-03", daily: 144014, total: 427457183, id: "2wA_b6YHjqQ" },
          { title: "CHOOM", cat: "mv", released: "2026-06-08", daily: 453885, total: 214756939, id: "x3eqqoZPV_E" },
          { title: "BATTER UP", cat: "mv", released: "2023-11-27", daily: 63855, total: 354920160, id: "olDWm2veCrM" },
          { title: "WE GO UP", cat: "mv", released: "2025-07-02", daily: 101773, total: 230788671, id: "wlHwjkYpSr0" },
          { title: "SUGAR HONEY ICE TEA", cat: "mv", released: "2026-06-08", daily: 279742, total: 154848495, id: "naoGk-Zjc1s" },
          { title: "MOON", cat: "mv", released: "2026-06-08", daily: 149696, total: 94185173, id: "xXZwZ0DolJc" },
          { title: "FOREVER", cat: "mv", released: "2024-07-01", daily: 159145, total: 273487361, id: "eJCHKjt0MPw" },
          { title: "CLIK CLAK", cat: "mv", released: "2024-10-30", daily: 41485, total: 138753169, id: "o0oW3lPoOXM" },
          { title: "DESERVE", cat: "mv", released: "2026-10-23", daily: 385677, total: 124627207, id: "oC6brLXQe4I", versions: [ { label: "Recording Version", total: 20286196, daily: 18240 } ] },
          { title: "DRIP Performance Video", cat: "pv", released: "2024-11-05", daily: 235005, total: 216189992, id: "cxhqqpVk65Q" },
          { title: "SHEESH Performance Video", cat: "pv", released: "2024-04-10", daily: 82183, total: 241251586, id: "kOanBE5Wg24" },
          { title: "WE GO UP Performance Video", cat: "pv", released: "2025-07-09", daily: 180223, total: 204358974, id: "o9V8HrgJgIg" },
          { title: "LOVE IN MY HEART Performance Video", cat: "pv", released: "2024-11-05", daily: 11340, total: 44120776 },
          { title: "DESERVE Performance Video", cat: "pv", released: "2026-11-20", daily: 52340, total: 14850220 },
          { title: "DRIP Dance Practice", cat: "dp", released: "2024-11-12", daily: 12340, total: 61420885 },
          { title: "SHEESH Dance Practice", cat: "dp", released: "2024-04-17", daily: 3591, total: 6103211, id: "76KGj_Q9KRg" },
          { title: "BATTER UP Dance Practice", cat: "dp", released: "2023-12-04", daily: 29429, total: 40644529, id: "buFQulSu-C4" },
          { title: "LIKE THAT Dance Practice", cat: "dp", released: "2024-05-02", daily: 13602, total: 53274810, id: "gnJOBNz1q0A" },
          { title: "DESERVE Dance Practice", cat: "dp", released: "2026-11-14", daily: 18220, total: 8940332 },
          { title: "PSYCHO", cat: "mv", released: "2026-06-08", daily: 42850, total: 72103340 },
          { title: "CHOOM Performance Video", cat: "pv", released: "2026-06-12", daily: 18420, total: 28620224 },
          { title: "FOREVER Dance Practice", cat: "dp", released: "2024-07-08", daily: 6320, total: 22410662 },
          { title: "MOON Dance Practice", cat: "dp", released: "2026-06-15", daily: 8240, total: 12420330 },
        ],
        milestones: [
          { type: "chase", chaser: "CHOOM (MV)", chased: "DRIP (Performance Video)",
            chaserViews: 214756939, chasedViews: 216189992, chaserDaily: 453885, chasedDaily: 235005 },
          { type: "chase", chaser: "DRIP (MV)", chased: "SHEESH (MV)",
            chaserViews: 425333765, chasedViews: 427457183, chaserDaily: 342667, chasedDaily: 144014 },
          { type: "goal", title: "MOON (MV)", goal: 100000000, cur: 94185173, daily: 149696, unit: "views" }
        ]
      },

      spotify: {
        followers:   { value: 9530214,  note: "Pengikut artis" },
        monthly:     { value: 7671075,  note: "Pendengar bulanan" },
        totalStreams: { value: 2908311731, dailyNote: "+3.097.352 · 25 Nov 2026" },
        status: { up: 6, stable: 30, down: 8, tracked: 44 },
        songs: [
          { title: "SHEESH",              released: "2024-04-03", total: 268412505, daily: 89120 },
          { title: "BATTER UP",           released: "2023-11-27", total: 232780354, daily: 71340 },
          { title: "DRIP",                released: "2024-11-01", total: 226510872, daily: 118265 },
          { title: "LIKE THAT",           released: "2024-04-10", total: 198255410, daily: 52470 },
          { title: "FOREVER",             released: "2024-07-01", total: 172406311, daily: 48915 },
          { title: "WE GO UP",            released: "2025-07-02", total: 154220878, daily: 44180 },
          { title: "CLIK CLAK",           released: "2024-10-30", total: 93412770,  daily: 70510 },
          { title: "STICKS AND STONES",   released: "2024-04-10", total: 88204116,  daily: 31240 },
          { title: "LOVE IN MY HEART",    released: "2024-11-01", total: 76455209,  daily: 28660 },
          { title: "SUGAR HONEY ICE TEA", released: "2026-06-08", total: 41230558,  daily: 52335 },
          { title: "WOKE UP IN TOKYO",    released: "2024-04-10", total: 34602300,  daily: 4800 },
          { title: "MOON",                released: "2026-06-08", total: 34591400,  daily: 9850 },
          { title: "CHOOM",               released: "2026-06-08", total: 17845320,  daily: 9120 },
          { title: "DESERVE",             released: "2026-10-23", total: 12406775,  daily: 318420 },
          { title: "PSYCHO",              released: "2026-06-08", total: 48220330,  daily: 38240 },
          { title: "REALLY LIKE YOU",     released: "2024-07-01", total: 36820512,  daily: 24120 },
          { title: "BILLIONAIRE",         released: "2025-10-10", total: 52120338,  daily: 19420 },
          { title: "DREAM",               released: "2023-05-14", total: 61220444,  daily: 15240 }
        ],
        albums: [
          { name: "DESERVE",              released: "2026-10-23", daily: 361519, total: 19906123,  trend: "down" },
          { name: "SUGAR HONEY ICE TEA",  released: "2026-06-08", daily: 171065, total: 52655749,  trend: "down" },
          { name: "WE GO UP",             released: "2025-07-02", daily: 58900,  total: 198755120, trend: "stable" },
          { name: "DRIP",                 released: "2024-11-01", daily: 285120, total: 812445210, trend: "stable" },
          { name: "BABYMONS7ER",          released: "2024-04-10", daily: 96540,  total: 428315902, trend: "stable" }
        ],
        milestones: [
          { type: "chase", chaser: "MOON", chased: "WOKE UP IN TOKYO",
            chaserViews: 34591400, chasedViews: 34602300, chaserDaily: 9850, chasedDaily: 4800 },
          { type: "goal", title: "Album DESERVE", goal: 20000000, cur: 19906123, daily: 361519, unit: "streaming" },
          { type: "goal", title: "CLIK CLAK", goal: 100000000, cur: 93412770, daily: 70510, unit: "streaming" }
        ]
      },

      melon: {
        listeners: 186630,
        top: "DESERVE",
        songs: [
          { title: "DESERVE",             listeners: 41280, peak: 3,  latest: 3,  released: "2026-10-23", total: 2458060 },
          { title: "DRIP",                listeners: 28540, peak: 2,  latest: 6,  released: "2024-11-01", total: 18740230 },
          { title: "SHEESH",              listeners: 19820, peak: 1,  latest: 14, released: "2024-04-03", total: 32110540 },
          { title: "MOON",                listeners: 12410, peak: 8,  latest: 11, released: "2026-06-08", total: 4820110 },
          { title: "BATTER UP",           listeners: 12340, peak: 2,  latest: 22, released: "2023-11-27", total: 24800310 },
          { title: "CHOOM",               listeners: 9860,  peak: 6,  latest: 9,  released: "2026-06-08", total: 4210380 },
          { title: "CLIK CLAK",           listeners: 9860,  peak: 4,  latest: 12, released: "2024-10-30", total: 9840220 },
          { title: "WE GO UP",            listeners: 9840,  peak: 2,  latest: 8,  released: "2025-07-02", total: 16420220 },
          { title: "FOREVER",             listeners: 8240,  peak: 3,  latest: 18, released: "2024-07-01", total: 14230780 },
          { title: "LIKE THAT",           listeners: 7120,  peak: 5,  latest: 24, released: "2024-04-10", total: 11240660 },
          { title: "SUGAR HONEY ICE TEA", listeners: 6420,  peak: 3,  latest: 10, released: "2026-06-08", total: 7410880 },
          { title: "PSYCHO",              listeners: 5240,  peak: 5,  latest: 15, released: "2026-06-08", total: 3840120 },
          { title: "STICKS AND STONES",   listeners: 4320,  peak: 7,  latest: 31, released: "2024-04-10", total: 6820450 },
          { title: "LOVE IN MY HEART",    listeners: 3980,  peak: 6,  latest: 28, released: "2024-11-01", total: 5240180 },
          { title: "WOKE UP IN TOKYO",    listeners: 2140,  peak: 12, latest: 45, released: "2024-04-10", total: 3120440 },
          { title: "REALLY LIKE YOU",     listeners: 2140,  peak: 10, latest: 38, released: "2024-07-01", total: 2980440 },
          { title: "BILLIONAIRE",         listeners: 1840,  peak: 11, latest: 34, released: "2025-10-10", total: 2620180 },
          { title: "DREAM",               listeners: 1240,  peak: 14, latest: 52, released: "2023-05-14", total: 2180240 }
        ]
      }
    },

    treasure: {
      id: "treasure",
      name: "TREASURE",
      agency: "YG Entertainment · debut 2020",
      dot: "#00C9A7",
      stats: {
        ytViews:          { value: 4346410553,  note: "vidIQ — 29 Nov 2026" },
        ytSubs:           { value: 8090000,     note: "8,09 jt subscriber YouTube" },
        spotifyStreams:   { value: 1741838113,  note: "kworb.net — seluruh lagu" },
        spotifyFollowers: { value: 4000000,     note: "Pengikut artis di Spotify" },
        spotifyMonthly:   { value: 1916353,     note: "Pendengar bulanan Spotify" },
        igFollowers:      { value: 7054449,     note: "@yg_treasure_official" },
        albumSales:       { display: "7,55 jt+", note: "Circle Chart — kumulatif 10 rilisan" },
        concert:          { display: "1,5 jt+",  note: "Kumulatif konser solo di Jepang" },
        billboard:        { display: "—",        note: "Data menyusul" }
      },

      yt: {
        handle: "@TREASURE",
        subs:       { value: 8090000,    note: "+40 rb · 12 hari lalu" },
        totalViews: { value: 4346410553, note: "+2.450.000 · 29 Nov 2026" },
        videos: [
          { title: "SHOCK", cat: "mv", released: "2026-11-02", daily: 79084, total: 112909445, id: "u_hpZueWI9g" },
          { title: "JIKJIN", cat: "mv", released: "2022-02-15", daily: 16696, total: 155889873, id: "ZJaKdBBzUYk" },
          { title: "HELLO", cat: "mv", released: "2022-07-27", daily: 12133, total: 97371067, id: "aPd9exmH17o" },
          { title: "I LOVE YOU", cat: "mv", released: "2023-09-21", daily: 15732, total: 122416434, id: "_hFarg-Obuc" },
          { title: "LAST NIGHT", cat: "mv", released: "2025-01-08", daily: 6408, total: 63886098, id: "eBrvBlnhR9c" },
          { title: "MMM", cat: "mv", released: "2021-11-08", daily: 5401, total: 72870010, id: "RjbNMogQw8s" },
          { title: "BONA BONA", cat: "mv", released: "2023-09-21", daily: 5485, total: 76001129, id: "gxeyC1cPJsA" },
          { title: "BOY", cat: "mv", released: "2020-08-07", daily: 9502, total: 130054710, id: "JSAfPh1A25E" },
          { title: "DARARI", cat: "mv", released: "2022-02-15", daily: 14180, total: 74855112 },
          { title: "KING KONG", cat: "mv", released: "2024-05-21", daily: 4994, total: 68525791, id: "RiLdxgHYzU8" },
          { title: "SHOCK Performance Video", cat: "pv", released: "2026-11-09", daily: 84210, total: 24655880 },
          { title: "LAST NIGHT Performance Video", cat: "pv", released: "2025-01-15", daily: 3112, total: 19037752, id: "1662wSi7nes" },
          { title: "JIKJIN Performance Video", cat: "pv", released: "2022-02-22", daily: 3973, total: 18692772, id: "Q5SIYzCRRv4" },
          { title: "HELLO Performance Video", cat: "pv", released: "2022-08-03", daily: 539, total: 5909895, id: "nDhIZIGz0xo" },
          { title: "KING KONG Performance Video", cat: "pv", released: "2024-05-28", daily: 11240, total: 22410330 },
          { title: "SHOCK Dance Practice", cat: "dp", released: "2026-11-16", daily: 46320, total: 18455220 },
          { title: "JIKJIN Dance Practice", cat: "dp", released: "2022-03-01", daily: 3973, total: 18692772, id: "Q5SIYzCRRv4" },
          { title: "HELLO Dance Practice", cat: "dp", released: "2022-08-10", daily: 2304, total: 12644439, id: "kDkdtNoW9Rw" },
          { title: "I LOVE YOU Dance Practice", cat: "dp", released: "2023-09-28", daily: 853, total: 14111646, id: "5-UzO747ruM" },
          { title: "MMM Dance Practice", cat: "dp", released: "2021-11-15", daily: 805, total: 9062200, id: "GCPK6u39ZK0" },
          { title: "DARARI Dance Practice", cat: "dp", released: "2022-03-08", daily: 5320, total: 18420226 },
          { title: "BONA BONA Dance Practice", cat: "dp", released: "2023-09-28", daily: 4840, total: 14240118 },
        ],
        milestones: [
          { type: "goal", title: "SHOCK (MV)", goal: 150000000, cur: 112909445, daily: 79084, unit: "views" },
          { type: "goal", title: "LAST NIGHT (MV)", goal: 120000000, cur: 63886098, daily: 6408, unit: "views" },
          { type: "goal", title: "JIKJIN (MV)", goal: 160000000, cur: 155889873, daily: 16696, unit: "views" }
        ]
      },

      spotify: {
        followers:   { value: 4000000,   note: "Pengikut artis" },
        monthly:     { value: 1916353,   note: "Pendengar bulanan" },
        totalStreams: { value: 1741838113, dailyNote: "+1.284.220 · 25 Nov 2026" },
        status: { up: 5, stable: 28, down: 6, tracked: 39 },
        songs: [
          { title: "JIKJIN",     released: "2022-02-15", total: 118240551, daily: 31420 },
          { title: "I LOVE YOU", released: "2023-09-21", total: 104850220, daily: 26180 },
          { title: "HELLO",      released: "2022-07-27", total: 98420116,  daily: 24850 },
          { title: "MMM",        released: "2021-11-08", total: 92340772,  daily: 19620 },
          { title: "DARARI",     released: "2022-02-15", total: 84120334,  daily: 21150 },
          { title: "BONA BONA",  released: "2023-09-21", total: 71240918,  daily: 18340 },
          { title: "BOY",        released: "2020-08-07", total: 61230145,  daily: 12210 },
          { title: "LAST NIGHT", released: "2025-01-08", total: 45890224,  daily: 156780 },
          { title: "SHOCK",      released: "2026-11-02", total: 38412655,  daily: 684210 },
          { title: "KING KONG",  released: "2024-05-21", total: 31240118,  daily: 9860 }
        ],
        albums: [
          { name: "SHOCK",                        released: "2026-11-02", daily: 1240855, total: 46320118,  trend: "up" },
          { name: "LAST NIGHT",                   released: "2025-01-08", daily: 214620,  total: 128455210, trend: "down" },
          { name: "THE SECOND STEP: CHAPTER ONE", released: "2023-02-27", daily: 52340,   total: 388120445, trend: "stable" },
          { name: "THE FIRST STEP: CHAPTER ONE",  released: "2020-08-07", daily: 38120,   total: 296455118, trend: "stable" }
        ],
        milestones: [
          { type: "goal", title: "SHOCK", goal: 50000000, cur: 38412655, daily: 684210, unit: "streaming" },
          { type: "goal", title: "LAST NIGHT", goal: 50000000, cur: 45890224, daily: 156780, unit: "streaming" }
        ]
      },

      melon: {
        listeners: 103320,
        top: "SHOCK",
        songs: [
          { title: "SHOCK",      listeners: 46840, peak: 1,  latest: 1,  released: "2026-11-02", total: 5240180 },
          { title: "LAST NIGHT", listeners: 14320, peak: 2,  latest: 7,  released: "2025-01-08", total: 8840220 },
          { title: "JIKJIN",     listeners: 9140,  peak: 1,  latest: 18, released: "2022-02-15", total: 12410660 },
          { title: "HELLO",      listeners: 7820,  peak: 1,  latest: 26, released: "2022-07-27", total: 11020340 },
          { title: "DARARI",     listeners: 6480,  peak: 2,  latest: 31, released: "2022-02-15", total: 9620480 },
          { title: "BONA BONA",  listeners: 5140,  peak: 3,  latest: 22, released: "2023-09-21", total: 7140550 },
          { title: "I LOVE YOU", listeners: 4620,  peak: 2,  latest: 24, released: "2023-09-21", total: 6480220 },
          { title: "BOY",        listeners: 3240,  peak: 4,  latest: 35, released: "2020-08-07", total: 5820440 },
          { title: "MMM",        listeners: 2980,  peak: 3,  latest: 30, released: "2021-11-08", total: 5240110 },
          { title: "KING KONG",  listeners: 2740,  peak: 6,  latest: 28, released: "2024-05-21", total: 4180220 }
        ]
      }
    },

    hearts2hearts: {
      id: "hearts2hearts",
      name: "HEARTS2HEARTS",
      agency: "SM Entertainment · debut 2025",
      dot: "#8B5CF6",
      stats: {
        ytViews:          { value: 2627151455, note: "Kanal resmi — socialcounts.org" },
        ytSubs:           { value: 4540000,    note: "4,54 jt subscriber YouTube" },
        spotifyStreams:   { value: 863743967,  note: "kworb.net — 23 Nov 2026" },
        spotifyFollowers: { value: 3100000,    note: "Pengikut artis di Spotify" },
        spotifyMonthly:    { value: 7376700,    note: "Pendengar bulanan Spotify" },
        igFollowers:      { value: 6090517,    note: "@hearts2hearts" },
        albumSales:       { display: "1,4 jt+", note: "Hanteo kumulatif — Lemon Tang 592.312 di minggu pertama" },
        concert:          { display: "—",       note: "Tur solo belum digelar" },
        billboard:        { display: "#57",     note: "RUDE! — puncak tertinggi 2026" }
      },

      yt: {
        handle: "@hearts2hearts.official",
        subs:       { value: 4540000,    note: "+25 rb · 8 hari lalu" },
        totalViews: { value: 2627151455, note: "+1.840.000 · 29 Nov 2026" },
        videos: [
          { title: "THE CHASE", cat: "mv", released: "2025-02-08", daily: 67148, total: 47158815, id: "kxUA2wwYiME" },
          { title: "BUTTERFLIES", cat: "mv", released: "2025-06-18", daily: 7555, total: 6201466, id: "hJ9Wp3PO3c8" },
          { title: "RUDE!", cat: "mv", released: "2026-03-20", daily: 543542, total: 168455980, id: "F7sGJVUrkjQ" },
          { title: "ICONIC HEART", cat: "mv", released: "2026-10-30", daily: 141331, total: 20317292, id: "chl0R8C4NJ8" },
          { title: "THE CHASE Performance Video", cat: "pv", released: "2025-02-15", daily: 12188, total: 18543606, id: "GtPPT-qSXj8" },
          { title: "RUDE! Performance Video", cat: "pv", released: "2026-03-27", daily: 22340, total: 18920445 },
          { title: "ICONIC HEART Performance Video", cat: "pv", released: "2026-11-06", daily: 38210, total: 6845220 },
          { title: "THE CHASE Dance Practice", cat: "dp", released: "2025-02-22", daily: 9268, total: 6065610, id: "38bNr6gy4CE" },
          { title: "BUTTERFLIES Dance Practice", cat: "dp", released: "2025-06-25", daily: 5620, total: 9840556 },
          { title: "RUDE! Dance Practice", cat: "dp", released: "2026-04-03", daily: 27579, total: 8458280, id: "RXQCY_zxz-E" },
          { title: "BUTTERFLIES Performance Video", cat: "pv", released: "2025-06-25", daily: 9240, total: 15220118 },
          { title: "ICONIC HEART Dance Practice", cat: "dp", released: "2026-11-13", daily: 6840, total: 6820226 },
        ],
        milestones: [
          { type: "goal", title: "THE CHASE (MV)", goal: 130000000, cur: 47158815, daily: 67148, unit: "views" },
          { type: "goal", title: "BUTTERFLIES (MV)", goal: 90000000, cur: 6201466, daily: 7555, unit: "views" },
          { type: "goal", title: "ICONIC HEART (MV)", goal: 50000000, cur: 20317292, daily: 141331, unit: "views" }
        ]
      },

      spotify: {
        followers:   { value: 3100000,  note: "Pengikut artis" },
        monthly:     { value: 7376700,  note: "Pendengar bulanan" },
        totalStreams: { value: 863743967, dailyNote: "+862.450 · 25 Nov 2026" },
        status: { up: 3, stable: 9, down: 2, tracked: 14 },
        songs: [
          { title: "THE CHASE",    released: "2025-02-08", total: 148220455, daily: 42310 },
          { title: "BUTTERFLIES",  released: "2025-06-18", total: 96455120,  daily: 31240 },
          { title: "RUDE!",        released: "2026-03-20", total: 72340882,  daily: 58920 },
          { title: "ICONIC HEART", released: "2026-10-30", total: 18455320,  daily: 214780 },
          { title: "LEMON TANG",   released: "2025-11-14", total: 28460226,  daily: 34210 }
        ],
        albums: [
          { name: "ICONIC HEART", released: "2026-10-30", daily: 248120, total: 21240885,  trend: "up" },
          { name: "RUDE!",        released: "2026-03-20", daily: 64850,  total: 84120556,  trend: "stable" },
          { name: "BUTTERFLIES",  released: "2025-06-18", daily: 35620,  total: 108220445, trend: "down" },
          { name: "THE CHASE",    released: "2025-02-08", daily: 46210,  total: 162340118, trend: "stable" }
        ],
        milestones: [
          { type: "goal", title: "ICONIC HEART", goal: 25000000, cur: 18455320, daily: 214780, unit: "streaming" },
          { type: "goal", title: "RUDE!", goal: 80000000, cur: 72340882, daily: 58920, unit: "streaming" }
        ]
      },

      melon: {
        listeners: 74340,
        top: "ICONIC HEART",
        songs: [
          { title: "ICONIC HEART", listeners: 24860, peak: 3,  latest: 4,  released: "2026-10-30", total: 1640220 },
          { title: "RUDE!",        listeners: 18240, peak: 1,  latest: 19, released: "2026-03-20", total: 3860110 },
          { title: "BUTTERFLIES",  listeners: 12140, peak: 4,  latest: 40, released: "2025-06-18", total: 3120240 },
          { title: "THE CHASE",    listeners: 10860, peak: 2,  latest: 88, released: "2025-02-08", total: 3540180 },
          { title: "LEMON TANG",   listeners: 8240,  peak: 9,  latest: 2,  released: "2025-11-14", total: 486220 }
        ]
      }
    }
  },

  /* ---------- Jadwal Events (kurasi manual — edit di sini) ----------
     dt      = waktu presisi ISO untuk countdown (opsional)
     highlight = tampil di strip countdown bagian atas
     group   = "babymonster" | "treasure" | "hearts2hearts" | "all"  */
  events: [
    /* --- Riwayat (Okt–Nov 2026) --- */
    { id: "ev-deserve-release", group: "babymonster", type: "rilis", title: "Mini Album 'DESERVE' & MV Rilis", date: "2026-10-23", time: "13:00 KST", venue: "Album & Kanal YouTube", note: "Title track DESERVE — MV kini 47,6 jt views dan album mendekati 20 jt streaming." },
    { id: "ev-h2h-iconic", group: "hearts2hearts", type: "rilis", title: "Single 'ICONIC HEART' Rilis", date: "2026-10-30", time: "13:00 KST", venue: "Album & Kanal YouTube", note: "MV menembus 20 jt views dalam ±4 minggu sejak rilis." },
    { id: "ev-shock-release", group: "treasure", type: "rilis", title: "Single 'SHOCK' & MV Rilis", date: "2026-11-02", time: "13:00 KST", venue: "Album & Kanal YouTube", note: "Tembus 100 jt views hanya dalam 11 hari 21 jam — #1 MelOn Real-Time." },
    { id: "ev-h2h-pv", group: "hearts2hearts", type: "rilis", title: "ICONIC HEART — Performance Video", date: "2026-11-06", time: "", venue: "Kanal YouTube", note: "6,8 jt views, +38 rb per hari." },
    { id: "ev-shock-pv", group: "treasure", type: "rilis", title: "SHOCK — Performance Video", date: "2026-11-09", time: "", venue: "Kanal YouTube", note: "24,6 jt views, +84 rb per hari." },
    { id: "ev-shock-dp", group: "treasure", type: "rilis", title: "SHOCK — Dance Practice", date: "2026-11-16", time: "", venue: "Kanal YouTube", note: "18,4 jt views, +46 rb per hari." },
    { id: "ev-deserve-pv", group: "babymonster", type: "rilis", title: "DESERVE — Performance Video", date: "2026-11-20", time: "", venue: "Kanal YouTube", note: "14,8 jt views, +52 rb per hari." },
    { id: "ev-bm-anniv", group: "babymonster", type: "anniversary", title: "Hari Jadi ke-3 BABYMONSTER", date: "2026-11-27", time: "", venue: "—", note: "Debut dengan single 'BATTER UP' pada 27 November 2023." },

    /* --- Mendatang (Des 2026–Feb 2027) --- */
    { id: "ev-gayosbs", group: "all", type: "festival", title: "SBS Gayo Daejeon 2026", date: "2026-12-25", time: "17:00 KST", venue: "INSPIRE Arena, Incheon", dt: "2026-12-25T17:00:00+09:00", highlight: true, note: "Panggung spesial akhir tahun — BABYMONSTER, TREASURE, dan Hearts2Hearts." },
    { id: "ev-gayokbs", group: "all", type: "festival", title: "KBS Gayo Daechukje 2026", date: "2026-12-29", time: "20:00 KST", venue: "KBS Hall, Seoul", dt: "2026-12-29T20:00:00+09:00", note: "Panggung kolaborasi dan remix tahunan KBS." },
    { id: "ev-gayombc", group: "all", type: "festival", title: "MBC Gayo Daejejeon 2026", date: "2026-12-31", time: "20:00 KST", venue: "MBC Media City, Seoul", dt: "2026-12-31T20:00:00+09:00", note: "Panggung lintas tahun — menemani malam pergantian ke 2027." },
    { id: "ev-h2h-fanmeet", group: "hearts2hearts", type: "fanmeet", title: "HEARTS2HEARTS 1st Fan Meeting", date: "2027-01-16", time: "14:00 KST", venue: "Yes24 Live Hall, Seoul", dt: "2027-01-16T14:00:00+09:00", highlight: true, note: "Fan meeting solo pertama sejak debut Februari 2025." },
    { id: "ev-tr-osaka", group: "treasure", type: "concert", title: "TREASURE Japan Tour 2027 — Osaka", date: "2027-01-24", time: "17:00 JST", venue: "Osaka-jo Hall, Osaka", dt: "2027-01-24T17:00:00+09:00", highlight: true, note: "Melanjutkan jejak 1,5 jt+ penonton kumulatif tur solo Jepang." },
    { id: "ev-bm-jakarta", group: "babymonster", type: "concert", title: "BABYMONSTER — Konser Solo Jakarta", date: "2027-01-31", time: "18:00 WIB", venue: "Indonesia Arena, Jakarta", dt: "2027-01-31T18:00:00+08:00", highlight: true, note: "Konser pertama di Indonesia setelah 858 rb+ penonton kumulatif konser." },
    { id: "ev-tr-tokyo", group: "treasure", type: "concert", title: "TREASURE Japan Tour 2027 — Tokyo", date: "2027-02-07", time: "17:00 JST", venue: "Ariake Arena, Tokyo", dt: "2027-02-07T17:00:00+09:00", note: "Dua hari berturut-turut (7–8 Februari)." }
  ],

  /* ---------- Jadwal panggung (Performance & Shows) ---------- */
  performances: {
    shows: [
      /* BABYMONSTER — promosi DESERVE */
      { date: "2026-10-27", show: "The Show", group: "babymonster", song: "DESERVE", tag: "Comeback Stage" },
      { date: "2026-10-29", show: "M Countdown", group: "babymonster", song: "DESERVE", tag: "" },
      { date: "2026-10-30", show: "Music Bank", group: "babymonster", song: "DESERVE", tag: "" },
      { date: "2026-11-01", show: "Inkigayo", group: "babymonster", song: "DESERVE", tag: "" },
      { date: "2026-11-05", show: "M Countdown", group: "babymonster", song: "DESERVE", tag: "" },
      { date: "2026-11-06", show: "Music Bank", group: "babymonster", song: "DESERVE", tag: "" },
      { date: "2026-11-08", show: "Music Core", group: "babymonster", song: "DESERVE", tag: "" },
      { date: "2026-11-15", show: "Inkigayo", group: "babymonster", song: "DESERVE", tag: "Penutup Promosi" },
      /* TREASURE — promosi SHOCK */
      { date: "2026-11-03", show: "The Show", group: "treasure", song: "SHOCK", tag: "Comeback Stage" },
      { date: "2026-11-05", show: "M Countdown", group: "treasure", song: "SHOCK", tag: "" },
      { date: "2026-11-06", show: "Music Bank", group: "treasure", song: "SHOCK", tag: "" },
      { date: "2026-11-08", show: "Music Core", group: "treasure", song: "SHOCK", tag: "" },
      { date: "2026-11-09", show: "Inkigayo", group: "treasure", song: "SHOCK", tag: "" },
      { date: "2026-11-12", show: "Show Champion", group: "treasure", song: "SHOCK", tag: "" },
      { date: "2026-11-13", show: "M Countdown", group: "treasure", song: "SHOCK", tag: "" },
      { date: "2026-11-14", show: "Music Bank", group: "treasure", song: "SHOCK", tag: "" },
      { date: "2026-11-20", show: "Music Core", group: "treasure", song: "SHOCK", tag: "" },
      { date: "2026-11-22", show: "Inkigayo", group: "treasure", song: "SHOCK", tag: "Penutup Promosi" },
      /* Hearts2Hearts — promosi ICONIC HEART */
      { date: "2026-11-01", show: "Inkigayo", group: "hearts2hearts", song: "ICONIC HEART", tag: "Comeback Stage" },
      { date: "2026-11-04", show: "Show Champion", group: "hearts2hearts", song: "ICONIC HEART", tag: "" },
      { date: "2026-11-05", show: "M Countdown", group: "hearts2hearts", song: "ICONIC HEART", tag: "" },
      { date: "2026-11-06", show: "Music Bank", group: "hearts2hearts", song: "ICONIC HEART", tag: "" },
      { date: "2026-11-08", show: "Music Core", group: "hearts2hearts", song: "ICONIC HEART", tag: "" },
      { date: "2026-11-11", show: "Show Champion", group: "hearts2hearts", song: "ICONIC HEART", tag: "" },
      { date: "2026-11-15", show: "Music Core", group: "hearts2hearts", song: "ICONIC HEART", tag: "" },
      { date: "2026-11-22", show: "Inkigayo", group: "hearts2hearts", song: "ICONIC HEART", tag: "Penutup Promosi" }
    ]
  },

  /* ---------- Prestasi karier (sorotan) ---------- */
  achievements: [
    { group: "babymonster", date: "2023-11-27", text: "Debut resmi dengan single 'BATTER UP' — kini 354 jt views di YouTube." },
    { group: "babymonster", date: "2024-11", text: "DRIP menembus 400 jt views — tercepat kedua di katalog mereka." },
    { group: "babymonster", date: "2026-10", text: "Mini album 'DESERVE' mendekati 20 jt streaming kurang dari 5 minggu sejak rilis." },
    { group: "babymonster", date: "Kini", text: "3,59 jt+ album terjual (Circle Chart kumulatif) dan 858 rb+ penonton konser." },
    { group: "treasure", date: "2020-08-07", text: "Debut resmi dengan single 'BOY' — kini 88 jt views di YouTube." },
    { group: "treasure", date: "2026-11", text: "SHOCK menembus 100 jt views hanya dalam 11 hari 21 jam sejak rilis." },
    { group: "treasure", date: "2026-11", text: "SHOCK menempati #1 MelOn Real-Time dan memimpin streaming harian grup di Spotify." },
    { group: "treasure", date: "Kini", text: "7,55 jt+ album terjual dari 10 rilisan (Circle Chart kumulatif)." },
    { group: "hearts2hearts", date: "2025-02-08", text: "Debut resmi dengan 'THE CHASE' — kini 128 jt views di YouTube." },
    { group: "hearts2hearts", date: "2026-03", text: "RUDE! mencapai puncak #57 Billboard Global 200." },
    { group: "hearts2hearts", date: "2026-10", text: "ICONIC HEART menembus 20 jt views dalam ±1 bulan sejak rilis." },
    { group: "hearts2hearts", date: "2026", text: "Album 'Lemon Tang' terjual 592.312 kopi pada minggu pertama (Hanteo)." }
  ],

  /* ---------- Konten kartu dashboard pada Beranda ---------- */
  beranda: {
    trend: [
      { title: "BABYMONSTER — DRIP",             views: 425333765 },
      { title: "TREASURE — SHOCK",               views: 112909445 },
      { title: "Hearts2Hearts — ICONIC HEART",   views: 20317292 }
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

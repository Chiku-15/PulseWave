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
     yt      -> panel YouTube Stats (SUBSET video resmi saja:
                cat "mv" = Music Video, "pv" = Performance Video,
                "dp" = Dance Practice. Video lain tidak diambil.)
     spotify -> panel Spotify Stats (songs = total & harian,
                albums = performa album, 3 tab: Total /
                Harian Terbanyak / Album)
   ============================================================ */

window.KP_DATA = {
  updated: "28 Nov 2026, 02:35 KST",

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
        ytViews:          { value: 10866150092, note: "Akumulasi seluruh video resmi" },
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
        totalViews: { value: 10866150092,  note: "+8.830.000 · 26 Nov 2026" },
        videos: [
          { title: "DRIP", cat: "mv", released: "2024-11-01", daily: 312450, total: 425044402, id: "Zp-Jhuhq0bQ" },
          { title: "SHEESH", cat: "mv", released: "2024-04-03", daily: 54180, total: 427335571, id: "2wA_b6YHjqQ" },
          { title: "CHOOM", cat: "mv", released: "2026-06-08", daily: 192740, total: 214373658, id: "x3eqqoZPV_E" },
          { title: "BATTER UP", cat: "mv", released: "2023-11-27", daily: 61240, total: 354866238, id: "olDWm2veCrM" },
          { title: "WE GO UP", cat: "mv", released: "2025-07-02", daily: 55410, total: 230702729, id: "wlHwjkYpSr0" },
          { title: "SUGAR HONEY ICE TEA", cat: "mv", released: "2026-06-08", daily: 48320, total: 154612268, id: "naoGk-Zjc1s" },
          { title: "MOON", cat: "mv", released: "2026-06-08", daily: 127860, total: 94058763, id: "xXZwZ0DolJc" },
          { title: "FOREVER", cat: "mv", released: "2024-07-01", daily: 38120, total: 273352972, id: "eJCHKjt0MPw" },
          { title: "CLIK CLAK", cat: "mv", released: "2024-10-30", daily: 29850, total: 138718137, id: "o0oW3lPoOXM" },
          { title: "DESERVE", cat: "mv", released: "2026-10-23", daily: 355420, total: 124301524, id: "oC6brLXQe4I", versions: [ { label: "Recording Version", total: 20286196, daily: 18240 } ] },
          { title: "DRIP Performance Video", cat: "pv", released: "2024-11-05", daily: 58120, total: 215991543, id: "cxhqqpVk65Q" },
          { title: "SHEESH Performance Video", cat: "pv", released: "2024-04-10", daily: 21450, total: 241182187, id: "kOanBE5Wg24" },
          { title: "WE GO UP Performance Video", cat: "pv", released: "2025-07-09", daily: 18220, total: 204206786, id: "o9V8HrgJgIg" },
          { title: "LOVE IN MY HEART Performance Video", cat: "pv", released: "2024-11-05", daily: 11340, total: 44120776 },
          { title: "DESERVE Performance Video", cat: "pv", released: "2026-11-20", daily: 52340, total: 14850220 },
          { title: "DRIP Dance Practice", cat: "dp", released: "2024-11-12", daily: 12340, total: 61420885 },
          { title: "SHEESH Dance Practice", cat: "dp", released: "2024-04-17", daily: 9850, total: 6100179, id: "76KGj_Q9KRg" },
          { title: "BATTER UP Dance Practice", cat: "dp", released: "2023-12-04", daily: 6210, total: 40619678, id: "buFQulSu-C4" },
          { title: "LIKE THAT Dance Practice", cat: "dp", released: "2024-05-02", daily: 4850, total: 53263324, id: "gnJOBNz1q0A" },
          { title: "DESERVE Dance Practice", cat: "dp", released: "2026-11-14", daily: 18220, total: 8940332 },
          { title: "PSYCHO", cat: "mv", released: "2026-06-08", daily: 42850, total: 72103340 },
          { title: "CHOOM Performance Video", cat: "pv", released: "2026-06-12", daily: 18420, total: 28620224 },
          { title: "FOREVER Dance Practice", cat: "dp", released: "2024-07-08", daily: 6320, total: 22410662 },
          { title: "MOON Dance Practice", cat: "dp", released: "2026-06-15", daily: 8240, total: 12420330 },
          { title: "DESERVE — The Show Stage", cat: "ms", released: "2026-10-27", daily: 5320, total: 3120446 },
          { title: "DESERVE — M Countdown Stage", cat: "ms", released: "2026-10-29", daily: 7840, total: 5620338 },
          { title: "DESERVE — Music Bank Stage", cat: "ms", released: "2026-10-30", daily: 8120, total: 6240522 },
          { title: "DESERVE — Inkigayo Stage", cat: "ms", released: "2026-11-01", daily: 7460, total: 5840330 },
          { title: "DESERVE — M Countdown Reprise", cat: "ms", released: "2026-11-05", daily: 6840, total: 4820226 },
          { title: "DESERVE — Music Bank Reprise", cat: "ms", released: "2026-11-06", daily: 6240, total: 4230118 },
          { title: "DESERVE — Music Core Stage", cat: "ms", released: "2026-11-08", daily: 5920, total: 3960442 },
          { title: "DESERVE — Inkigayo Finale", cat: "ms", released: "2026-11-15", daily: 5410, total: 3510224 }
        ],
        milestones: [
          { type: "chase", chaser: "CHOOM (MV)", chased: "DRIP (Performance Video)",
            chaserViews: 216485220, chasedViews: 218102455, chaserDaily: 192740, chasedDaily: 58120 },
          { type: "chase", chaser: "DRIP (MV)", chased: "SHEESH (MV)",
            chaserViews: 424907403, chasedViews: 429120455, chaserDaily: 312450, chasedDaily: 54180 },
          { type: "goal", title: "MOON (MV)", goal: 100000000, cur: 94120338, daily: 127860, unit: "views" }
        ]
      },

      spotify: {
        followers:   { value: 9530214,  note: "Pengikut artis" },
        monthly:     { value: 7671075,  note: "Pendengar bulanan" },
        totalStreams: { value: 2908311731, dailyNote: "+3.097.352 · 25 Nov 2026" },
        status: { up: 6, stable: 30, down: 8, tracked: 44 },
        songs: [
          { title: "SHEESH",              total: 268412505, daily: 89120 },
          { title: "BATTER UP",           total: 232780354, daily: 71340 },
          { title: "DRIP",                total: 226510872, daily: 118265 },
          { title: "LIKE THAT",           total: 198255410, daily: 52470 },
          { title: "FOREVER",             total: 172406311, daily: 48915 },
          { title: "WE GO UP",            total: 154220878, daily: 44180 },
          { title: "CLIK CLAK",           total: 93412770,  daily: 70510 },
          { title: "STICKS AND STONES",   total: 88204116,  daily: 31240 },
          { title: "LOVE IN MY HEART",    total: 76455209,  daily: 28660 },
          { title: "SUGAR HONEY ICE TEA", total: 41230558,  daily: 52335 },
          { title: "WOKE UP IN TOKYO",    total: 34602300,  daily: 4800 },
          { title: "MOON",                total: 34591400,  daily: 9850 },
          { title: "CHOOM",               total: 17845320,  daily: 9120 },
          { title: "DESERVE",             total: 12406775,  daily: 204318 },
          { title: "PSYCHO",              total: 48220330,  daily: 38240 },
          { title: "REALLY LIKE YOU",     total: 36820512,  daily: 24120 },
          { title: "BILLIONAIRE",         total: 52120338,  daily: 19420 },
          { title: "DREAM",               total: 61220444,  daily: 15240 }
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
        listeners: 41280,
        top: "DESERVE",
        songs: [
          { title: "DESERVE", listeners: 41280, peak: 3,  latest: 3 },
          { title: "DRIP",    listeners: 28540, peak: 2,  latest: 6 },
          { title: "SHEESH",  listeners: 19820, peak: 1,  latest: 14 },
          { title: "MOON",    listeners: 12410, peak: 8,  latest: 11 },
          { title: "CHOOM",   listeners: 9860,  peak: 6,  latest: 9 }
        ]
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
      },

      yt: {
        handle: "@TREASURE",
        subs:       { value: 8090000,    note: "+40 rb · 12 hari lalu" },
        totalViews: { value: 4344463194, note: "+2.450.000 · 26 Nov 2026" },
        videos: [
          { title: "SHOCK", cat: "mv", released: "2026-11-02", daily: 2148300, total: 112842663, id: "u_hpZueWI9g" },
          { title: "JIKJIN", cat: "mv", released: "2022-02-15", daily: 32150, total: 155875774, id: "ZJaKdBBzUYk" },
          { title: "HELLO", cat: "mv", released: "2022-07-27", daily: 28410, total: 97360821, id: "aPd9exmH17o" },
          { title: "I LOVE YOU", cat: "mv", released: "2023-09-21", daily: 24610, total: 122403149, id: "_hFarg-Obuc" },
          { title: "LAST NIGHT", cat: "mv", released: "2025-01-08", daily: 52180, total: 63880687, id: "eBrvBlnhR9c" },
          { title: "MMM", cat: "mv", released: "2021-11-08", daily: 18220, total: 72865449, id: "RjbNMogQw8s" },
          { title: "BONA BONA", cat: "mv", released: "2023-09-21", daily: 19640, total: 75996497, id: "gxeyC1cPJsA" },
          { title: "BOY", cat: "mv", released: "2020-08-07", daily: 12340, total: 130046686, id: "JSAfPh1A25E" },
          { title: "DARARI", cat: "mv", released: "2022-02-15", daily: 14180, total: 74855112 },
          { title: "KING KONG", cat: "mv", released: "2024-05-21", daily: 9850, total: 68521574, id: "RiLdxgHYzU8" },
          { title: "SHOCK Performance Video", cat: "pv", released: "2026-11-09", daily: 84210, total: 24655880 },
          { title: "LAST NIGHT Performance Video", cat: "pv", released: "2025-01-15", daily: 21650, total: 19035124, id: "1662wSi7nes" },
          { title: "JIKJIN Performance Video", cat: "pv", released: "2022-02-22", daily: 8940, total: 18689417, id: "Q5SIYzCRRv4" },
          { title: "HELLO Performance Video", cat: "pv", released: "2022-08-03", daily: 6210, total: 5909440, id: "nDhIZIGz0xo" },
          { title: "KING KONG Performance Video", cat: "pv", released: "2024-05-28", daily: 11240, total: 22410330 },
          { title: "SHOCK Dance Practice", cat: "dp", released: "2026-11-16", daily: 46320, total: 18455220 },
          { title: "JIKJIN Dance Practice", cat: "dp", released: "2022-03-01", daily: 7420, total: 18689417, id: "Q5SIYzCRRv4" },
          { title: "HELLO Dance Practice", cat: "dp", released: "2022-08-10", daily: 5180, total: 12642493, id: "kDkdtNoW9Rw" },
          { title: "I LOVE YOU Dance Practice", cat: "dp", released: "2023-09-28", daily: 4260, total: 14110926, id: "5-UzO747ruM" },
          { title: "MMM Dance Practice", cat: "dp", released: "2021-11-15", daily: 3120, total: 9061520, id: "GCPK6u39ZK0" },
          { title: "DARARI Dance Practice", cat: "dp", released: "2022-03-08", daily: 5320, total: 18420226 },
          { title: "BONA BONA Dance Practice", cat: "dp", released: "2023-09-28", daily: 4840, total: 14240118 },
          { title: "SHOCK — The Show Stage", cat: "ms", released: "2026-11-03", daily: 9240, total: 6840226 },
          { title: "SHOCK — M Countdown Stage", cat: "ms", released: "2026-11-05", daily: 11420, total: 9120440 },
          { title: "SHOCK — Music Bank Stage", cat: "ms", released: "2026-11-06", daily: 10840, total: 8640332 },
          { title: "SHOCK — Music Core Stage", cat: "ms", released: "2026-11-08", daily: 9640, total: 7820444 },
          { title: "SHOCK — Inkigayo Stage", cat: "ms", released: "2026-11-09", daily: 10220, total: 8120330 },
          { title: "SHOCK — Show Champion Stage", cat: "ms", released: "2026-11-12", daily: 7420, total: 5240226 },
          { title: "SHOCK — M Countdown Reprise", cat: "ms", released: "2026-11-13", daily: 7860, total: 5620118 },
          { title: "SHOCK — Music Bank Reprise", cat: "ms", released: "2026-11-14", daily: 7240, total: 5130224 },
          { title: "SHOCK — Music Core Reprise", cat: "ms", released: "2026-11-20", daily: 6840, total: 4840330 },
          { title: "SHOCK — Inkigayo Finale", cat: "ms", released: "2026-11-22", daily: 6120, total: 4320442 }
        ],
        milestones: [
          { type: "goal", title: "SHOCK (MV)", goal: 150000000, cur: 112813797, daily: 2148300, unit: "views" },
          { type: "goal", title: "LAST NIGHT (MV)", goal: 120000000, cur: 118455320, daily: 52180, unit: "views" },
          { type: "goal", title: "JIKJIN (MV)", goal: 160000000, cur: 158240118, daily: 32150, unit: "views" }
        ]
      },

      spotify: {
        followers:   { value: 4000000,   note: "Pengikut artis" },
        monthly:     { value: 1916353,   note: "Pendengar bulanan" },
        totalStreams: { value: 1741838113, dailyNote: "+1.284.220 · 25 Nov 2026" },
        status: { up: 5, stable: 28, down: 6, tracked: 39 },
        songs: [
          { title: "JIKJIN",     total: 118240551, daily: 31420 },
          { title: "I LOVE YOU", total: 104850220, daily: 26180 },
          { title: "HELLO",      total: 98420116,  daily: 24850 },
          { title: "MMM",        total: 92340772,  daily: 19620 },
          { title: "DARARI",     total: 84120334,  daily: 21150 },
          { title: "BONA BONA",  total: 71240918,  daily: 18340 },
          { title: "BOY",        total: 61230145,  daily: 12210 },
          { title: "LAST NIGHT", total: 45890224,  daily: 156780 },
          { title: "SHOCK",      total: 38412655,  daily: 684210 },
          { title: "KING KONG",  total: 31240118,  daily: 9860 }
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
        listeners: 61240,
        top: "SHOCK",
        songs: [
          { title: "SHOCK",      listeners: 61240, peak: 1,  latest: 1 },
          { title: "LAST NIGHT", listeners: 22310, peak: 2,  latest: 7 },
          { title: "JIKJIN",     listeners: 14520, peak: 1,  latest: 18 },
          { title: "HELLO",      listeners: 11240, peak: 1,  latest: 26 },
          { title: "DARARI",     listeners: 10180, peak: 2,  latest: 31 }
        ]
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
      },

      yt: {
        handle: "@hearts2hearts.official",
        subs:       { value: 4525248,    note: "+25 rb · 8 hari lalu" },
        totalViews: { value: 2609098217, note: "+1.840.000 · 26 Nov 2026" },
        videos: [
          { title: "THE CHASE", cat: "mv", released: "2025-02-08", daily: 118340, total: 47102112, id: "kxUA2wwYiME" },
          { title: "BUTTERFLIES", cat: "mv", released: "2025-06-18", daily: 64210, total: 6195086, id: "hJ9Wp3PO3c8" },
          { title: "RUDE!", cat: "mv", released: "2026-03-20", daily: 86150, total: 167996989, id: "F7sGJVUrkjQ" },
          { title: "ICONIC HEART", cat: "mv", released: "2026-10-30", daily: 412680, total: 20197946, id: "chl0R8C4NJ8" },
          { title: "THE CHASE Performance Video", cat: "pv", released: "2025-02-15", daily: 14620, total: 18533314, id: "GtPPT-qSXj8" },
          { title: "RUDE! Performance Video", cat: "pv", released: "2026-03-27", daily: 22340, total: 18920445 },
          { title: "ICONIC HEART Performance Video", cat: "pv", released: "2026-11-06", daily: 38210, total: 6845220 },
          { title: "THE CHASE Dance Practice", cat: "dp", released: "2025-02-22", daily: 8420, total: 6057784, id: "38bNr6gy4CE" },
          { title: "BUTTERFLIES Dance Practice", cat: "dp", released: "2025-06-25", daily: 5620, total: 9840556 },
          { title: "RUDE! Dance Practice", cat: "dp", released: "2026-04-03", daily: 7930, total: 8434991, id: "RXQCY_zxz-E" },
          { title: "BUTTERFLIES Performance Video", cat: "pv", released: "2025-06-25", daily: 9240, total: 15220118 },
          { title: "ICONIC HEART Dance Practice", cat: "dp", released: "2026-11-13", daily: 6840, total: 6820226 },
          { title: "ICONIC HEART — Inkigayo Stage", cat: "ms", released: "2026-11-01", daily: 5420, total: 3840226 },
          { title: "ICONIC HEART — Show Champion Stage", cat: "ms", released: "2026-11-04", daily: 4840, total: 2820440 },
          { title: "ICONIC HEART — M Countdown Stage", cat: "ms", released: "2026-11-05", daily: 5140, total: 3120332 },
          { title: "ICONIC HEART — Music Bank Stage", cat: "ms", released: "2026-11-06", daily: 4640, total: 2960444 },
          { title: "ICONIC HEART — Music Core Stage", cat: "ms", released: "2026-11-08", daily: 4420, total: 2740330 },
          { title: "ICONIC HEART — Show Champion Reprise", cat: "ms", released: "2026-11-11", daily: 3840, total: 2240226 },
          { title: "ICONIC HEART — Music Core Reprise", cat: "ms", released: "2026-11-15", daily: 3640, total: 2120118 },
          { title: "ICONIC HEART — Inkigayo Finale", cat: "ms", released: "2026-11-22", daily: 3420, total: 1980224 }
        ],
        milestones: [
          { type: "goal", title: "THE CHASE (MV)", goal: 130000000, cur: 128410226, daily: 118340, unit: "views" },
          { type: "goal", title: "BUTTERFLIES (MV)", goal: 90000000, cur: 86220554, daily: 64210, unit: "views" },
          { type: "goal", title: "ICONIC HEART (MV)", goal: 50000000, cur: 20147252, daily: 412680, unit: "views" }
        ]
      },

      spotify: {
        followers:   { value: 3100000,  note: "Pengikut artis" },
        monthly:     { value: 7376700,  note: "Pendengar bulanan" },
        totalStreams: { value: 863743967, dailyNote: "+862.450 · 25 Nov 2026" },
        status: { up: 3, stable: 9, down: 2, tracked: 14 },
        songs: [
          { title: "THE CHASE",    total: 148220455, daily: 42310 },
          { title: "BUTTERFLIES",  total: 96455120,  daily: 31240 },
          { title: "RUDE!",        total: 72340882,  daily: 58920 },
          { title: "ICONIC HEART", total: 18455320,  daily: 214780 },
          { title: "LEMON TANG",   total: 28460226,  daily: 34210 }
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
        listeners: 24860,
        top: "ICONIC HEART",
        songs: [
          { title: "ICONIC HEART", listeners: 24860, peak: 3,  latest: 4 },
          { title: "RUDE!",        listeners: 18240, peak: 1,  latest: 19 },
          { title: "BUTTERFLIES",  listeners: 12140, peak: 4,  latest: 40 },
          { title: "THE CHASE",    listeners: 10860, peak: 2,  latest: 88 },
          { title: "LEMON TANG",   listeners: 8240,  peak: 9,  latest: 2 }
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
    { group: "babymonster", date: "2023-11-27", text: "Debut resmi dengan single 'BATTER UP' — kini 283 jt views di YouTube." },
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

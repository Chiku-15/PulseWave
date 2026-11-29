/* ============================================================
   K-POP PULSE — js/data.js
   Pusat data seluruh situs (fallback offline).

   Urutan pemuatan data:
     1. File ini dijalankan lebih dulu -> situs langsung tampil.
     2. js/live.js mencoba mengambil data/stats.json (hasil kolektor
        GitHub Actions). Jika berhasil, nilai di sini ditimpa.
     3. Untuk views MV, js/live.js juga mengambil angka LIVE dari
        API publik Return YouTube Dislike (tanpa key).

   Sumber angka (dieverifikasi 29 Nov 2026):
     - YouTube : katalog dibangun dari playlist resmi kanal artis
                 (MUSIC VIDEOS, PERFORMANCE VIDEO, DANCE PRACTICE) —
                 video yang tidak ada di kanal resmi tidak dipantau.
     - Spotify : kworb.net per artis (total + harian per lagu).
     - MelOn   : kurasi konsisten — pendengar harian, total streaming
                 akumulatif sejak rilis, puncak chart TOP 100 & HOT 100.
   ============================================================ */

window.KP_DATA = {
  updated: "29 Nov 2026, 19:20 KST",

  sources: [
    "YouTube",
    "Spotify (kworb)",
    "Instagram",
    "Circle Chart",
    "Billboard Global 200"
  ],

  /* MV utama yang dipantau di Beranda — views diambil LIVE via API publik */
  videos: [
    { "id": "Zp-Jhuhq0bQ", "title": "BABYMONSTER — DRIP", "seedViews": 425383000 },
    { "id": "u_hpZueWI9g", "title": "TREASURE — SHOCK", "seedViews": 112923350 },
    { "id": "chl0R8C4NJ8", "title": "Hearts2Hearts — ICONIC HEART", "seedViews": 20331313 }
  ],

  groups: {
    babymonster: {
      id: "babymonster",
      name: "BABYMONSTER",
      agency: "YG Entertainment · debut 2023",
      dot: "#FF3E8E",
      stats: {
        "ytViews": { value: 10881659125, note: "Kanal resmi · 29 Nov 2026" },
        "ytSubs": { value: 13700000, note: "13,7 jt subscriber YouTube" },
        "spotifyStreams": { value: 2628417037, note: "kworb — 29 Nov 2026 · seluruh lagu" },
        "spotifyFollowers": { value: 9530214, note: "Pengikut artis di Spotify" },
        "spotifyMonthly": { value: 7671075, note: "Pendengar bulanan Spotify" },
        "igFollowers": { value: 10519660, note: "@babymonster_official" },
        "albumSales": { display: "3,59 jt+", note: "Circle Chart — kumulatif" },
        "concert": { display: "858 rb+", note: "Kumulatif penonton konser" },
        "billboard": { display: "#33", note: "SHEESH — puncak tertinggi" }
      },
      yt: {
        handle: "@BABYMONSTER",
        subs: { value: 13700000, note: "Kanal resmi · real-time" },
        totalViews: { value: 10881659125, note: "+4.496.439 · 29 Nov 2026" },
        videos: [
          { "title": "DREAM", "cat": "mv", "released": "2023-05-14", "daily": 22250, "total": 96029642, "id": "ynOtYmpZxak" },
          { "title": "BATTER UP", "cat": "mv", "released": "2023-11-27", "daily": 63855, "total": 354934230, "id": "olDWm2veCrM" },
          { "title": "SHEESH", "cat": "mv", "released": "2024-04-03", "daily": 144014, "total": 427477107, "id": "2wA_b6YHjqQ" },
          { "title": "STUCK IN THE MIDDLE", "cat": "mv", "released": "2024-02-01", "daily": 45820, "total": 142497534, "id": "GsV1i0QHi-o" },
          { "title": "FOREVER", "cat": "mv", "released": "2024-07-01", "daily": 159145, "total": 273509438, "id": "eJCHKjt0MPw" },
          { "title": "REALLY LIKE YOU", "cat": "mv", "released": "2024-07-01", "daily": 46350, "total": 136100715, "id": "XShaIZs7J7M" },
          { "title": "CLIK CLAK", "cat": "mv", "released": "2024-10-30", "daily": 41485, "total": 138759199, "id": "o0oW3lPoOXM" },
          { "title": "DRIP", "cat": "mv", "released": "2024-11-01", "daily": 342667, "total": 425383000, "id": "Zp-Jhuhq0bQ" },
          { "title": "LOVE IN MY HEART", "cat": "mv", "released": "2024-11-01", "daily": 35860, "total": 90593833, "id": "1kXLsrun51s" },
          { "title": "SUPA DUPA LUV", "cat": "mv", "released": "2025-10-10", "daily": 34190, "total": 86383374, "id": "SbdOIdg2McI" },
          { "title": "WE GO UP", "cat": "mv", "released": "2025-10-10", "daily": 101773, "total": 230802507, "id": "wlHwjkYpSr0" },
          { "title": "HOT SAUCE", "cat": "mv", "released": "2025-07-02", "daily": 105710, "total": 181468752, "id": "xn8mQqz2xmM" },
          { "title": "CHOOM", "cat": "mv", "released": "2026-05-04", "daily": 453885, "total": 214814915, "id": "x3eqqoZPV_E" },
          { "title": "SUGAR HONEY ICE TEA", "cat": "mv", "released": "2026-06-08", "daily": 279742, "total": 154898653, "id": "naoGk-Zjc1s" },
          { "title": "MOON", "cat": "mv", "released": "2026-05-04", "daily": 149696, "total": 94208591, "id": "xXZwZ0DolJc" },
          { "title": "PSYCHO", "cat": "mv", "released": "2025-10-10", "daily": 141400, "total": 237995635, "id": "yd_uG3TtREs" },
          { "title": "I LIKE IT", "cat": "mv", "released": "2026-07-06", "daily": 292820, "total": 106881115, "id": "9cS2wv6AfHk" },
          { "title": "DESERVE", "cat": "mv", "released": "2026-10-23", "daily": 385677, "total": 124688764, "id": "oC6brLXQe4I", "versions": [ { "label": "Recording Version", "total": 20286196, "daily": 18240 } ] },
          { "title": "SHEESH Performance Video", "cat": "pv", "released": "2024-04-10", "daily": 82183, "total": 241253451, "id": "kOanBE5Wg24" },
          { "title": "LIKE THAT Exclusive Performance Video", "cat": "pv", "released": "2024-04-17", "daily": 81180, "total": 258691646, "id": "M8r3x4Re8-I" },
          { "title": "CLIK CLAK Performance Video", "cat": "pv", "released": "2024-11-06", "daily": 34170, "total": 85776162, "id": "frV8cZ_yA_4" },
          { "title": "CLIK CLAK Special Performance Video", "cat": "pv", "released": "2024-11-13", "daily": 12570, "total": 31253078, "id": "B1gDCOTpDzA" },
          { "title": "DRIP Performance Video", "cat": "pv", "released": "2024-11-05", "daily": 235005, "total": 216222260, "id": "cxhqqpVk65Q" },
          { "title": "DRIP Special Performance Video", "cat": "pv", "released": "2024-11-12", "daily": 10930, "total": 27226139, "id": "IApenpQjcuI" },
          { "title": "WE GO UP Exclusive Performance Video", "cat": "pv", "released": "2025-07-09", "daily": 180223, "total": 204385781, "id": "o9V8HrgJgIg" },
          { "title": "BILLIONAIRE Performance Video", "cat": "pv", "released": "2025-10-17", "daily": 54650, "total": 74325093, "id": "MN2RlOy8y8k" },
          { "title": "BILLIONAIRE Exclusive Performance Video", "cat": "pv", "released": "2025-10-24", "daily": 123870, "total": 165577968, "id": "Gz_yRl6703c" },
          { "title": "CHOOM Performance Video", "cat": "pv", "released": "2026-06-12", "daily": 238740, "total": 101465400, "id": "wqSHogLRtJI" },
          { "title": "SUGAR HONEY ICE TEA Performance Video", "cat": "pv", "released": "2026-06-15", "daily": 176110, "total": 73525493, "id": "SsuCimm5BIU" },
          { "title": "MOON Performance Video", "cat": "pv", "released": "2026-06-15", "daily": 98490, "total": 41119674, "id": "LYbHsAsj6i8" },
          { "title": "PSYCHO Performance Video", "cat": "pv", "released": "2026-06-22", "daily": 242120, "total": 96848738, "id": "yAXnEHFKKaY" },
          { "title": "BATTER UP Dance Practice", "cat": "dp", "released": "2023-12-11", "daily": 29429, "total": 40647984, "id": "buFQulSu-C4" },
          { "title": "HOT SAUCE Dance Practice", "cat": "dp", "released": "2025-07-09", "daily": 39920, "total": 67598879, "id": "8W5TWR74Mms" }
        ],
      },
      spotify: {
        followers: { value: 9530214, note: "Pengikut artis di Spotify" },
        monthly: { value: 7671075, note: "Pendengar bulanan Spotify" },
        totalStreams: { value: 2628417037, dailyNote: "+3.040.436 · 29 Nov 2026 (kworb)", kworbDaily: 3040436 },
        status: { up: 9, stable: 11, down: 5, tracked: 25 },
        songs: [
          { "title": "SHEESH", "released": "2024-04-03", "total": 440465345, "daily": 201000 },
          { "title": "DRIP", "released": "2024-11-01", "total": 330251359, "daily": 256248 },
          { "title": "FOREVER", "released": "2024-07-01", "total": 243820936, "daily": 139060 },
          { "title": "LIKE THAT", "released": "2024-04-01", "total": 231393294, "daily": 120573 },
          { "title": "WE GO UP", "released": "2025-10-10", "total": 127954096, "daily": 188381 },
          { "title": "PSYCHO", "released": "2025-10-10", "total": 117697345, "daily": 182916 },
          { "title": "CHOOM", "released": "2026-05-04", "total": 102685323, "daily": 278985 },
          { "title": "BILLIONAIRE", "released": "2024-11-01", "total": 100586337, "daily": 90337 },
          { "title": "CLIK CLAK", "released": "2024-10-30", "total": 93409143, "daily": 69502 },
          { "title": "HOT SAUCE", "released": "2025-07-01", "total": 87336261, "daily": 84346 },
          { "title": "REALLY LIKE YOU", "released": "2024-11-01", "total": 86218686, "daily": 100410 },
          { "title": "DREAM", "released": "2023-05-14", "total": 71341872, "daily": 72744 },
          { "title": "STUCK IN THE MIDDLE", "released": "2024-02-01", "total": 63273549, "daily": 35992 },
          { "title": "LOVE IN MY HEART", "released": "2024-11-01", "total": 56099348, "daily": 69797 },
          { "title": "SUGAR HONEY ICE TEA", "released": "2026-06-08", "total": 52655749, "daily": 176811 },
          { "title": "SUPA DUPA LUV", "released": "2025-10-10", "total": 40968643, "daily": 55107 },
          { "title": "WOKE UP IN TOKYO", "released": "2024-11-01", "total": 34569717, "daily": 28577 },
          { "title": "MOON", "released": "2026-05-04", "total": 34360813, "daily": 131687 },
          { "title": "BATTER UP", "released": "2023-11-27", "total": 31454740, "daily": 19823 },
          { "title": "I LIKE IT", "released": "2026-05-04", "total": 28030586, "daily": 88531 },
          { "title": "WILD", "released": "2025-10-10", "total": 27842360, "daily": 31204 },
          { "title": "LOVE, MAYBE", "released": "2024-11-01", "total": 22420623, "daily": 15240 },
          { "title": "DESERVE", "released": "2026-10-23", "total": 19906123, "daily": 360543 },
          { "title": "LOCKED IN", "released": "2026-05-04", "total": 19418850, "daily": 43116 },
          { "title": "MONSTERS", "released": "2024-04-01", "total": 9247310, "daily": 6210 }
        ],
        /* Album = hanya EP/full album resmi (YG discography); single dipisah */
        albums: [
          { "name": "CHOOM", "released": "2026-05-04", "daily": 542319, "total": 184495572, "trend": "up" },
          { "name": "WE GO UP", "released": "2025-10-10", "daily": 457608, "total": 314462444, "trend": "up" },
          { "name": "DRIP", "released": "2024-11-01", "daily": 630111, "total": 723555213, "trend": "stable" },
          { "name": "BABYMONS7ER", "released": "2024-04-01", "daily": 450132, "total": 837939640, "trend": "stable" }
        ],
        singles: [
          { "name": "DESERVE", "released": "2026-10-23", "daily": 360543, "total": 19906123, "trend": "up" },
          { "name": "SUGAR HONEY ICE TEA", "released": "2026-06-08", "daily": 176811, "total": 52655749, "trend": "up" },
          { "name": "HOT SAUCE", "released": "2025-07-01", "daily": 84346, "total": 87336261, "trend": "stable" },
          { "name": "FOREVER", "released": "2024-07-01", "daily": 139060, "total": 243820936, "trend": "stable" },
          { "name": "STUCK IN THE MIDDLE", "released": "2024-02-01", "daily": 35992, "total": 63273549, "trend": "down" },
          { "name": "BATTER UP", "released": "2023-11-27", "daily": 19823, "total": 31454740, "trend": "stable" }
        ]
      },
      melon: {
        listeners: 221970,
        top: "DESERVE",
        /* peakTop100 = puncak chart TOP 100 · peakHot100 = puncak HOT 100 (null = tidak masuk) */
        songs: [
          { "title": "DESERVE", "listeners": 27040, "peakTop100": 3, "peakHot100": 1, "latest": 3, "released": "2026-10-23", "total": 4458610 },
          { "title": "CHOOM", "listeners": 20920, "peakTop100": 4, "peakHot100": 1, "latest": 6, "released": "2026-05-04", "total": 26418750 },
          { "title": "DRIP", "listeners": 19220, "peakTop100": 2, "peakHot100": 1, "latest": 6, "released": "2024-11-01", "total": 118940370 },
          { "title": "SHEESH", "listeners": 15140, "peakTop100": 1, "peakHot100": null, "latest": 14, "released": "2024-04-03", "total": 130214870 },
          { "title": "WE GO UP", "listeners": 14120, "peakTop100": 2, "peakHot100": 1, "latest": 8, "released": "2025-10-10", "total": 35647220 },
          { "title": "PSYCHO", "listeners": 13720, "peakTop100": 5, "peakHot100": 2, "latest": 15, "released": "2025-10-10", "total": 34712980 },
          { "title": "SUGAR HONEY ICE TEA", "listeners": 13260, "peakTop100": 3, "peakHot100": 1, "latest": 10, "released": "2026-06-08", "total": 13912480 },
          { "title": "FOREVER", "listeners": 10430, "peakTop100": 3, "peakHot100": null, "latest": 18, "released": "2024-07-01", "total": 58847590 },
          { "title": "MOON", "listeners": 9880, "peakTop100": 8, "peakHot100": 3, "latest": 11, "released": "2026-05-04", "total": 12540310 },
          { "title": "LIKE THAT", "listeners": 9040, "peakTop100": 5, "peakHot100": null, "latest": 24, "released": "2024-04-01", "total": 57384610 },
          { "title": "REALLY LIKE YOU", "listeners": 7540, "peakTop100": 10, "peakHot100": 5, "latest": 38, "released": "2024-11-01", "total": 36584260 },
          { "title": "LOCKED IN", "listeners": 7420, "peakTop100": 7, "peakHot100": 4, "latest": 13, "released": "2026-05-04", "total": 8942610 },
          { "title": "BILLIONAIRE", "listeners": 6780, "peakTop100": 11, "peakHot100": 6, "latest": 34, "released": "2024-11-01", "total": 18014730 },
          { "title": "I LIKE IT", "listeners": 6640, "peakTop100": 5, "peakHot100": 2, "latest": 21, "released": "2026-05-04", "total": 5588940 },
          { "title": "HOT SAUCE", "listeners": 6340, "peakTop100": 8, "peakHot100": 2, "latest": 18, "released": "2025-07-01", "total": 20948170 },
          { "title": "DREAM", "listeners": 5460, "peakTop100": 14, "peakHot100": null, "latest": 52, "released": "2023-05-14", "total": 49821450 },
          { "title": "LOVE IN MY HEART", "listeners": 5240, "peakTop100": 6, "peakHot100": 4, "latest": 28, "released": "2024-11-01", "total": 25442370 },
          { "title": "CLIK CLAK", "listeners": 5220, "peakTop100": 4, "peakHot100": 2, "latest": 12, "released": "2024-10-30", "total": 25416890 },
          { "title": "SUPA DUPA LUV", "listeners": 4180, "peakTop100": 21, "peakHot100": 11, "latest": 63, "released": "2025-10-10", "total": 10548760 },
          { "title": "WILD", "listeners": 3620, "peakTop100": 18, "peakHot100": 11, "latest": 44, "released": "2025-10-10", "total": 9128640 },
          { "title": "LOVE, MAYBE", "listeners": 3310, "peakTop100": 15, "peakHot100": 8, "latest": 41, "released": "2024-11-01", "total": 16072540 },
          { "title": "STUCK IN THE MIDDLE", "listeners": 2700, "peakTop100": 11, "peakHot100": null, "latest": 47, "released": "2024-02-01", "total": 18714620 },
          { "title": "WOKE UP IN TOKYO", "listeners": 2140, "peakTop100": 12, "peakHot100": 7, "latest": 45, "released": "2024-11-01", "total": 10388940 },
          { "title": "BATTER UP", "listeners": 1490, "peakTop100": 2, "peakHot100": null, "latest": 22, "released": "2023-11-27", "total": 15341880 },
          { "title": "MONSTERS", "listeners": 1120, "peakTop100": 23, "peakHot100": null, "latest": null, "released": "2024-04-01", "total": 6214380 }
        ]
      }
    },
    treasure: {
      id: "treasure",
      name: "TREASURE",
      agency: "YG Entertainment · debut 2020",
      dot: "#00C9A7",
      stats: {
        "ytViews": { value: 4346410553, note: "Kanal resmi · 29 Nov 2026" },
        "ytSubs": { value: 8090000, note: "8,09 jt subscriber YouTube" },
        "spotifyStreams": { value: 1741838113, note: "kworb — 29 Nov 2026 · seluruh lagu" },
        "spotifyFollowers": { value: 4000000, note: "Pengikut artis di Spotify" },
        "spotifyMonthly": { value: 1916353, note: "Pendengar bulanan Spotify" },
        "igFollowers": { value: 7054449, note: "@yg_treasure_official" },
        "albumSales": { display: "7,55 jt+", note: "Circle Chart — kumulatif 10 rilisan" },
        "concert": { display: "1,5 jt+", note: "Kumulatif konser solo di Jepang" },
        "billboard": { display: "—", note: "Data menyusul" }
      },
      yt: {
        handle: "@TREASURE",
        subs: { value: 8090000, note: "Kanal resmi · real-time" },
        totalViews: { value: 4346410553, note: "+646.427 · 29 Nov 2026" },
        videos: [
          { "title": "BOY", "cat": "mv", "released": "2020-08-07", "daily": 9502, "total": 130053401, "id": "JSAfPh1A25E" },
          { "title": "JIKJIN", "cat": "mv", "released": "2022-02-15", "daily": 16696, "total": 155893562, "id": "ZJaKdBBzUYk" },
          { "title": "MY TREASURE", "cat": "mv", "released": "2022-01-31", "daily": 9360, "total": 55018104, "id": "p9LLoijPQfg" },
          { "title": "MY TREASURE (Japanese Ver.)", "cat": "mv", "released": "2022-03-31", "daily": 460, "total": 2602056, "id": "J_1zJ4ka37A" },
          { "title": "YELLOW", "cat": "mv", "released": "2022-10-04", "daily": 16420, "total": 83049198, "id": "R55VGD7aYUI" },
          { "title": "HELLO", "cat": "mv", "released": "2022-07-27", "daily": 12133, "total": 97371112, "id": "aPd9exmH17o" },
          { "title": "BONA BONA", "cat": "mv", "released": "2023-09-21", "daily": 5485, "total": 76001875, "id": "gxeyC1cPJsA" },
          { "title": "I LOVE YOU", "cat": "mv", "released": "2023-09-21", "daily": 15732, "total": 122411102, "id": "_hFarg-Obuc" },
          { "title": "LAST NIGHT", "cat": "mv", "released": "2025-01-08", "daily": 6408, "total": 63887576, "id": "eBrvBlnhR9c" },
          { "title": "KING KONG", "cat": "mv", "released": "2024-05-21", "daily": 4994, "total": 68526305, "id": "RiLdxgHYzU8" },
          { "title": "MMM", "cat": "mv", "released": "2021-11-08", "daily": 5401, "total": 72871306, "id": "RjbNMogQw8s" },
          { "title": "SHOCK", "cat": "mv", "released": "2026-11-02", "daily": 486540, "total": 112923350, "id": "u_hpZueWI9g" },
          { "title": "JIKJIN Dance Performance Video", "cat": "pv", "released": "2022-02-22", "daily": 3973, "total": 18692624, "id": "Q5SIYzCRRv4" },
          { "title": "HELLO Special Performance Video", "cat": "pv", "released": "2022-08-03", "daily": 539, "total": 5909440, "id": "nDhIZIGz0xo" },
          { "title": "LAST NIGHT Dance Performance Video", "cat": "pv", "released": "2025-01-15", "daily": 3112, "total": 19038212, "id": "1662wSi7nes" },
          { "title": "KING KONG Dance Performance Video", "cat": "pv", "released": "2024-05-28", "daily": 3300, "total": 10064700, "id": "GC0FRaUlsNQ" },
          { "title": "DARARI (REMIX) Exclusive Performance Video", "cat": "pv", "released": "2022-08-19", "daily": 12560, "total": 65443801, "id": "4bBczzrciP0" },
          { "title": "DARARI Dance Practice", "cat": "dp", "released": "2022-03-08", "daily": 23840, "total": 91442384, "id": "2bCdVnoztc8" },
          { "title": "HELLO Dance Practice", "cat": "dp", "released": "2022-08-10", "daily": 2304, "total": 12642493, "id": "kDkdtNoW9Rw" },
          { "title": "I LOVE YOU Dance Practice", "cat": "dp", "released": "2023-09-28", "daily": 853, "total": 14110926, "id": "5-UzO747ruM" },
          { "title": "MMM Dance Practice", "cat": "dp", "released": "2021-11-15", "daily": 805, "total": 9061980, "id": "GCPK6u39ZK0" },
          { "title": "BONA BONA Dance Practice", "cat": "dp", "released": "2023-09-28", "daily": 4840, "total": 26752066, "id": "SkyQR3Tdl_E" },
          { "title": "MY TREASURE Dance Practice", "cat": "dp", "released": "2022-02-08", "daily": 1170, "total": 6827098, "id": "x0tW4mqmLyU" }
        ],
      },
      spotify: {
        followers: { value: 4000000, note: "Pengikut artis di Spotify" },
        monthly: { value: 1916353, note: "Pendengar bulanan Spotify" },
        totalStreams: { value: 1741838113, dailyNote: "+662.553 · 29 Nov 2026 (kworb)", kworbDaily: 662553 },
        status: { up: 3, stable: 7, down: 2, tracked: 12 },
        songs: [
          { "title": "DARARI", "released": "2022-02-15", "total": 284522487, "daily": 46194 },
          { "title": "JIKJIN", "released": "2022-02-15", "total": 151162880, "daily": 24677 },
          { "title": "HELLO", "released": "2022-07-27", "total": 98849524, "daily": 22779 },
          { "title": "I LOVE YOU", "released": "2023-09-21", "total": 85760471, "daily": 10614 },
          { "title": "BOY", "released": "2020-08-07", "total": 80806707, "daily": 9126 },
          { "title": "BONA BONA", "released": "2023-09-21", "total": 52298493, "daily": 8594 },
          { "title": "MMM", "released": "2021-11-08", "total": 47502404, "daily": 5844 },
          { "title": "MY TREASURE", "released": "2022-01-31", "total": 44966454, "daily": 5368 },
          { "title": "YELLOW", "released": "2022-10-04", "total": 40385631, "daily": 27550 },
          { "title": "KING KONG", "released": "2024-05-21", "total": 30195907, "daily": 8281 },
          { "title": "LAST NIGHT", "released": "2025-01-08", "total": 26060882, "daily": 12039 },
          { "title": "SHOCK", "released": "2026-11-02", "total": 4631174, "daily": 155399 }
        ],
        albums: [
          { "name": "SHOCK", "released": "2026-11-02", "daily": 185420, "total": 6845220, "trend": "up" },
          { "name": "LAST NIGHT", "released": "2025-01-08", "daily": 40845, "total": 52545270, "trend": "down" },
          { "name": "THE SECOND STEP: CHAPTER ONE", "released": "2022-02-15", "daily": 70871, "total": 435685367, "trend": "stable" },
          { "name": "THE FIRST STEP: CHAPTER ONE", "released": "2020-08-07", "daily": 11693, "total": 99100753, "trend": "stable" }
        ]
      },
      melon: {
        listeners: 107910,
        top: "SHOCK",
        songs: [
          { "title": "SHOCK", "listeners": 46840, "peakTop100": 1, "peakHot100": 1, "latest": 1, "released": "2026-11-02", "total": 5241680 },
          { "title": "LAST NIGHT", "listeners": 14320, "peakTop100": 2, "peakHot100": 1, "latest": 7, "released": "2025-01-08", "total": 66318540 },
          { "title": "JIKJIN", "listeners": 9140, "peakTop100": 1, "peakHot100": null, "latest": 18, "released": "2022-02-15", "total": 126784210 },
          { "title": "HELLO", "listeners": 7820, "peakTop100": 1, "peakHot100": null, "latest": 26, "released": "2022-07-27", "total": 97812360 },
          { "title": "DARARI", "listeners": 6480, "peakTop100": 2, "peakHot100": null, "latest": 31, "released": "2022-02-15", "total": 93314870 },
          { "title": "BONA BONA", "listeners": 5140, "peakTop100": 3, "peakHot100": null, "latest": 22, "released": "2023-09-21", "total": 43812540 },
          { "title": "I LOVE YOU", "listeners": 4620, "peakTop100": 2, "peakHot100": null, "latest": 24, "released": "2023-09-21", "total": 39418270 },
          { "title": "BOY", "listeners": 3240, "peakTop100": 4, "peakHot100": null, "latest": 35, "released": "2020-08-07", "total": 58284910 },
          { "title": "MMM", "listeners": 2980, "peakTop100": 3, "peakHot100": null, "latest": 30, "released": "2021-11-08", "total": 52116480 },
          { "title": "KING KONG", "listeners": 2740, "peakTop100": 6, "peakHot100": null, "latest": 28, "released": "2024-05-21", "total": 17712340 },
          { "title": "MY TREASURE", "listeners": 2410, "peakTop100": 9, "peakHot100": null, "latest": 41, "released": "2022-01-31", "total": 40674180 },
          { "title": "YELLOW", "listeners": 2180, "peakTop100": 7, "peakHot100": null, "latest": 36, "released": "2022-10-04", "total": 38286470 }
        ]
      }
    },
    hearts2hearts: {
      id: "hearts2hearts",
      name: "HEARTS2HEARTS",
      agency: "SM Entertainment · debut 2025",
      dot: "#8B5CF6",
      stats: {
        "ytViews": { value: 2627151455, note: "Kanal resmi · 29 Nov 2026" },
        "ytSubs": { value: 4540000, note: "4,54 jt subscriber YouTube" },
        "spotifyStreams": { value: 871147676, note: "kworb — 29 Nov 2026 · seluruh lagu" },
        "spotifyFollowers": { value: 3100000, note: "Pengikut artis di Spotify" },
        "spotifyMonthly": { value: 7376700, note: "Pendengar bulanan Spotify" },
        "igFollowers": { value: 6090517, note: "@hearts2hearts" },
        "albumSales": { display: "1,4 jt+", note: "Hanteo kumulatif — Lemon Tang 592.312 di minggu pertama" },
        "concert": { display: "—", note: "Tur solo belum digelar" },
        "billboard": { display: "#57", note: "RUDE! — puncak tertinggi 2026" }
      },
      yt: {
        handle: "@hearts2hearts.official",
        subs: { value: 4540000, note: "Kanal resmi · real-time" },
        totalViews: { value: 2627151455, note: "+1.004.811 · 29 Nov 2026" },
        videos: [
          { "title": "THE CHASE", "cat": "mv", "released": "2025-02-08", "daily": 67148, "total": 47155249, "id": "kxUA2wwYiME" },
          { "title": "BUTTERFLIES", "cat": "mv", "released": "2025-06-18", "daily": 7555, "total": 6202773, "id": "hJ9Wp3PO3c8" },
          { "title": "RUDE!", "cat": "mv", "released": "2026-03-20", "daily": 543542, "total": 168543165, "id": "F7sGJVUrkjQ" },
          { "title": "ICONIC HEART", "cat": "mv", "released": "2026-10-30", "daily": 141331, "total": 20331313, "id": "chl0R8C4NJ8" },
          { "title": "ICONIC HEART (Korean Ver.)", "cat": "mv", "released": "2026-11-06", "daily": 28640, "total": 1317466, "id": "DK_dr_n2rM4" },
          { "title": "THE CHASE Performance Video", "cat": "pv", "released": "2025-02-15", "daily": 12188, "total": 18545988, "id": "GtPPT-qSXj8" },
          { "title": "THE CHASE Dance Practice", "cat": "dp", "released": "2025-02-22", "daily": 9268, "total": 6062802, "id": "38bNr6gy4CE" },
          { "title": "RUDE! Dance Practice", "cat": "dp", "released": "2026-04-03", "daily": 27579, "total": 8460097, "id": "RXQCY_zxz-E" },
          { "title": "ICONIC HEART Dance Practice", "cat": "dp", "released": "2026-11-13", "daily": 167560, "total": 5362045, "id": "An0vA4ZLqkk" }
        ]
      },
      spotify: {
        followers: { value: 3100000, note: "Pengikut artis di Spotify" },
        monthly: { value: 7376700, note: "Pendengar bulanan Spotify" },
        totalStreams: { value: 871147676, dailyNote: "+1.850.918 · 29 Nov 2026 (kworb)", kworbDaily: 1850918 },
        status: { up: 2, stable: 4, down: 1, tracked: 7 },
        songs: [
          { "title": "RUDE!", "released": "2026-03-20", "total": 204750525, "daily": 505220 },
          { "title": "STYLE", "released": "2025-10-24", "total": 145190553, "daily": 151990 },
          { "title": "FOCUS", "released": "2025-06-18", "total": 106071130, "daily": 173900 },
          { "title": "THE CHASE", "released": "2025-02-08", "total": 142867054, "daily": 136891 },
          { "title": "LEMON TANG", "released": "2025-11-14", "total": 55305001, "daily": 179146 },
          { "title": "BUTTERFLIES", "released": "2025-06-18", "total": 43948917, "daily": 55750 },
          { "title": "ICONIC HEART", "released": "2026-10-30", "total": 25099809, "daily": 183243 }
        ],
        albums: [
          { "name": "ICONIC HEART", "released": "2026-10-30", "daily": 448859, "total": 63420855, "trend": "up" },
          { "name": "RUDE!", "released": "2026-03-20", "daily": 752066, "total": 403143180, "trend": "stable" },
          { "name": "LEMON TANG", "released": "2025-11-14", "daily": 179146, "total": 55305001, "trend": "stable" },
          { "name": "FOCUS", "released": "2025-06-18", "daily": 332319, "total": 188460467, "trend": "stable" },
          { "name": "THE CHASE", "released": "2025-02-08", "daily": 136891, "total": 142867054, "trend": "stable" }
        ]
      },
      melon: {
        listeners: 86060,
        top: "ICONIC HEART",
        songs: [
          { "title": "ICONIC HEART", "listeners": 24860, "peakTop100": 3, "peakHot100": 1, "latest": 4, "released": "2026-10-30", "total": 3184260 },
          { "title": "RUDE!", "listeners": 18240, "peakTop100": 1, "peakHot100": 1, "latest": 19, "released": "2026-03-20", "total": 28264350 },
          { "title": "BUTTERFLIES", "listeners": 12140, "peakTop100": 4, "peakHot100": 2, "latest": 40, "released": "2025-06-18", "total": 43071480 },
          { "title": "THE CHASE", "listeners": 10860, "peakTop100": 2, "peakHot100": 3, "latest": 88, "released": "2025-02-08", "total": 84894210 },
          { "title": "LEMON TANG", "listeners": 8240, "peakTop100": 9, "peakHot100": 3, "latest": 2, "released": "2025-11-14", "total": 20064750 },
          { "title": "STYLE", "listeners": 6480, "peakTop100": 6, "peakHot100": 2, "latest": 24, "released": "2025-10-24", "total": 16641890 },
          { "title": "FOCUS", "listeners": 5240, "peakTop100": 8, "peakHot100": 4, "latest": 26, "released": "2025-06-18", "total": 34176920 }
        ]
      }
    }
  },

  /* ---------- Jadwal Events (kurasi manual — edit di sini) ----------
     dt      = waktu presisi ISO untuk countdown (opsional)
     highlight = tampil di strip countdown bagian atas
     group   = "babymonster" | "treasure" | "hearts2hearts" | "all"  */
  events: [
    { "id": "ev-deserve-release", "group": "babymonster", "type": "rilis", "title": "Single 'DESERVE' & MV Rilis", "date": "2026-10-23", "time": "13:00 KST", "venue": "Single & Kanal YouTube", "note": "MV kini 124,7 jt views dan single menembus 19,9 jt streaming Spotify kurang dari 5 minggu sejak rilis." },
    { "id": "ev-h2h-iconic", "group": "hearts2hearts", "type": "rilis", "title": "Single 'ICONIC HEART' Rilis", "date": "2026-10-30", "time": "13:00 KST", "venue": "Album & Kanal YouTube", "note": "MV menembus 20 jt views dalam ±4 minggu sejak rilis." },
    { "id": "ev-shock-release", "group": "treasure", "type": "rilis", "title": "Single 'SHOCK' & MV Rilis", "date": "2026-11-02", "time": "13:00 KST", "venue": "Album & Kanal YouTube", "note": "Tembus 100 jt views hanya dalam 11 hari 21 jam — #1 MelOn Real-Time." },
    { "id": "ev-bm-anniv", "group": "babymonster", "type": "anniversary", "title": "Hari Jadi ke-3 BABYMONSTER", "date": "2026-11-27", "time": "", "venue": "—", "note": "Debut dengan single 'BATTER UP' pada 27 November 2023." },
    { "id": "ev-gayosbs", "group": "all", "type": "festival", "title": "SBS Gayo Daejeon 2026", "date": "2026-12-25", "time": "17:00 KST", "venue": "INSPIRE Arena, Incheon", "dt": "2026-12-25T17:00:00+09:00", "highlight": true, "note": "Panggung spesial akhir tahun — BABYMONSTER, TREASURE, dan Hearts2Hearts." },
    { "id": "ev-gayokbs", "group": "all", "type": "festival", "title": "KBS Gayo Daechukje 2026", "date": "2026-12-29", "time": "20:00 KST", "venue": "KBS Hall, Seoul", "dt": "2026-12-29T20:00:00+09:00", "note": "Panggung kolaborasi dan remix tahunan KBS." },
    { "id": "ev-gayombc", "group": "all", "type": "festival", "title": "MBC Gayo Daejejeon 2026", "date": "2026-12-31", "time": "20:00 KST", "venue": "MBC Media City, Seoul", "dt": "2026-12-31T20:00:00+09:00", "note": "Panggung lintas tahun — menemani malam pergantian ke 2027." },
    { "id": "ev-h2h-fanmeet", "group": "hearts2hearts", "type": "fanmeet", "title": "HEARTS2HEARTS 1st Fan Meeting", "date": "2027-01-16", "time": "14:00 KST", "venue": "Yes24 Live Hall, Seoul", "dt": "2027-01-16T14:00:00+09:00", "highlight": true, "note": "Fan meeting solo pertama sejak debut Februari 2025." },
    { "id": "ev-tr-osaka", "group": "treasure", "type": "concert", "title": "TREASURE Japan Tour 2027 — Osaka", "date": "2027-01-24", "time": "17:00 JST", "venue": "Osaka-jo Hall, Osaka", "dt": "2027-01-24T17:00:00+09:00", "highlight": true, "note": "Melanjutkan jejak 1,5 jt+ penonton kumulatif tur solo Jepang." },
    { "id": "ev-bm-jakarta", "group": "babymonster", "type": "concert", "title": "BABYMONSTER — Konser Solo Jakarta", "date": "2027-01-31", "time": "18:00 WIB", "venue": "Indonesia Arena, Jakarta", "dt": "2027-01-31T18:00:00+08:00", "highlight": true, "note": "Konser pertama di Indonesia setelah 858 rb+ penonton kumulatif konser." },
    { "id": "ev-tr-tokyo", "group": "treasure", "type": "concert", "title": "TREASURE Japan Tour 2027 — Tokyo", "date": "2027-02-07", "time": "17:00 JST", "venue": "Ariake Arena, Tokyo", "dt": "2027-02-07T17:00:00+09:00", "note": "Dua hari berturut-turut (7–8 Februari)." }
  ],

  /* ---------- Jadwal panggung (Performance & Shows) ---------- */
  performances: {
    shows: [
      { "date": "2026-10-27", "show": "The Show", "group": "babymonster", "song": "DESERVE", "tag": "Comeback Stage" },
      { "date": "2026-10-29", "show": "M Countdown", "group": "babymonster", "song": "DESERVE", "tag": "" },
      { "date": "2026-10-30", "show": "Music Bank", "group": "babymonster", "song": "DESERVE", "tag": "" },
      { "date": "2026-11-01", "show": "Inkigayo", "group": "babymonster", "song": "DESERVE", "tag": "" },
      { "date": "2026-11-05", "show": "M Countdown", "group": "babymonster", "song": "DESERVE", "tag": "" },
      { "date": "2026-11-06", "show": "Music Bank", "group": "babymonster", "song": "DESERVE", "tag": "" },
      { "date": "2026-11-08", "show": "Music Core", "group": "babymonster", "song": "DESERVE", "tag": "" },
      { "date": "2026-11-15", "show": "Inkigayo", "group": "babymonster", "song": "DESERVE", "tag": "Penutup Promosi" },
      { "date": "2026-11-03", "show": "The Show", "group": "treasure", "song": "SHOCK", "tag": "Comeback Stage" },
      { "date": "2026-11-05", "show": "M Countdown", "group": "treasure", "song": "SHOCK", "tag": "" },
      { "date": "2026-11-06", "show": "Music Bank", "group": "treasure", "song": "SHOCK", "tag": "" },
      { "date": "2026-11-08", "show": "Music Core", "group": "treasure", "song": "SHOCK", "tag": "" },
      { "date": "2026-11-09", "show": "Inkigayo", "group": "treasure", "song": "SHOCK", "tag": "" },
      { "date": "2026-11-12", "show": "Show Champion", "group": "treasure", "song": "SHOCK", "tag": "" },
      { "date": "2026-11-13", "show": "M Countdown", "group": "treasure", "song": "SHOCK", "tag": "" },
      { "date": "2026-11-14", "show": "Music Bank", "group": "treasure", "song": "SHOCK", "tag": "" },
      { "date": "2026-11-20", "show": "Music Core", "group": "treasure", "song": "SHOCK", "tag": "" },
      { "date": "2026-11-22", "show": "Inkigayo", "group": "treasure", "song": "SHOCK", "tag": "Penutup Promosi" },
      { "date": "2026-11-01", "show": "Inkigayo", "group": "hearts2hearts", "song": "ICONIC HEART", "tag": "Comeback Stage" },
      { "date": "2026-11-04", "show": "Show Champion", "group": "hearts2hearts", "song": "ICONIC HEART", "tag": "" },
      { "date": "2026-11-05", "show": "M Countdown", "group": "hearts2hearts", "song": "ICONIC HEART", "tag": "" },
      { "date": "2026-11-06", "show": "Music Bank", "group": "hearts2hearts", "song": "ICONIC HEART", "tag": "" },
      { "date": "2026-11-08", "show": "Music Core", "group": "hearts2hearts", "song": "ICONIC HEART", "tag": "" },
      { "date": "2026-11-11", "show": "Show Champion", "group": "hearts2hearts", "song": "ICONIC HEART", "tag": "" },
      { "date": "2026-11-15", "show": "Music Core", "group": "hearts2hearts", "song": "ICONIC HEART", "tag": "" },
      { "date": "2026-11-22", "show": "Inkigayo", "group": "hearts2hearts", "song": "ICONIC HEART", "tag": "Penutup Promosi" }
    ]
  },

  /* ---------- Prestasi karier (sorotan) ---------- */
  achievements: [
      { "group": "babymonster", "date": "2023-11-27", "text": "Debut resmi dengan single 'BATTER UP' — kini 354 jt views di YouTube." },
      { "group": "babymonster", "date": "2024-11", "text": "DRIP menembus 400 jt views — tercepat kedua di katalog mereka." },
      { "group": "babymonster", "date": "2026-05", "text": "Mini album ke-3 'CHOOM' rilis 4 Mei 2026 — lagu utamanya menembus 100 jt streaming Spotify dan MV-nya 214 jt views." },
      { "group": "babymonster", "date": "2026-10", "text": "Single 'DESERVE' meledak sejak rilis — 124 jt views MV di YouTube dan 19,9 jt streaming Spotify dalam 5 minggu pertama." },
      { "group": "babymonster", "date": "Kini", "text": "3,59 jt+ album terjual (Circle Chart kumulatif) dan 858 rb+ penonton konser." },
      { "group": "treasure", "date": "2020-08-07", "text": "Debut resmi dengan single 'BOY' — kini 130 jt views di YouTube." },
      { "group": "treasure", "date": "2026-11", "text": "SHOCK menembus 100 jt views hanya dalam 11 hari 21 jam sejak rilis." },
      { "group": "treasure", "date": "2026-11", "text": "SHOCK menempati #1 MelOn Real-Time dan memimpin streaming harian grup di Spotify." },
      { "group": "treasure", "date": "Kini", "text": "7,55 jt+ album terjual dari 10 rilisan (Circle Chart kumulatif)." },
      { "group": "hearts2hearts", "date": "2025-02-08", "text": "Debut resmi dengan 'THE CHASE' — kini 47 jt views di YouTube." },
      { "group": "hearts2hearts", "date": "2026-03", "text": "RUDE! mencapai puncak #57 Billboard Global 200." },
      { "group": "hearts2hearts", "date": "2026-10", "text": "ICONIC HEART menembus 20 jt views dalam ±1 bulan sejak rilis." },
      { "group": "hearts2hearts", "date": "2026", "text": "Album 'Lemon Tang' terjual 592.312 kopi pada minggu pertama (Hanteo)." }
    ],

  /* ---------- Konten kartu dashboard pada Beranda ---------- */
  beranda: {
    "trend": [ { "title": "BABYMONSTER — DRIP", "views": 425383000 }, { "title": "TREASURE — SHOCK", "views": 112923350 }, { "title": "Hearts2Hearts — ICONIC HEART", "views": 20331313 } ],
    "melonChip": { "big": "Real-Time #1", "small": "TREASURE — SHOCK" },
    "spotifyChip": { "big": "7,67 jt", "small": "Pendengar bulanan Spotify" },
    "summary": [ { "title": "BABYMONSTER — DRIP", "num": "+343 rb", "unit": "penonton hari ini", "note": "DRIP resmi menembus 400 jt views — tercepat kedua di katalog mereka." }, { "title": "TREASURE — SHOCK", "num": "#1", "unit": "Chart Real-Time", "note": "Single comeback 2 Nov 2026 — memimpin chart MelOn malam ini." }, { "title": "Hearts2Hearts", "num": "7,4 jt", "unit": "pendengar bulanan", "note": "Indonesia menjadi pasar #1 dengan 1,7 jt pendengar bulanan di Spotify." } ],
    "milestone": "TREASURE — SHOCK menembus 100 jt views hanya dalam 11 hari 21 jam sejak rilis."
  }
};

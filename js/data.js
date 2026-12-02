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
     - YouTube : katalog LENGKAP video resmi kanal artis, sama dengan
                 situs sebelumnya — BABYMONSTER 36 (17 MV + 17 Performance
                 Video + 2 Dance Practice), TREASURE 45 (18 MV + 17 Perf.
                 Video + 10 Dance Practice), HEARTS2HEARTS 16 (11 MV +
                 1 Performance Video + 4 Dance Practice).
     - Spotify : katalog lagu resmi dari situs sebelumnya — BABYMONSTER 51
                 lagu (26 + 13 versi Jepang + 12 versi LIVE), TREASURE katalog
                 lengkap, HEARTS2HEARTS 19 lagu (diskografi penuh). Lagu baru
                 (b-side/JP) tanpa data kolektor memakai estimasi wajar.
     - MelOn   : total streaming kumulatif (dipakai sebagai angka utama),
                 pendengar harian, puncak chart TOP 100 & HOT 100.
   ============================================================ */

window.KP_DATA = {
updated: "29 Nov 2026, 22:40 KST",
sources: [ "YouTube", "Spotify (kworb)", "Instagram", "Circle Chart", "Billboard Global 200", "MelOn" ],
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
      ytViews: {
        value: 10881659125,
        note: "Kanal resmi · 29 Nov 2026"
        },
      ytSubs: {
        value: 13700000,
        note: "13,7 jt subscriber YouTube"
        },
      spotifyStreams: {
        value: 2628417037,
        note: "+3.040.436 · 29 Nov 2026 (kworb)"
        },
      spotifyFollowers: {
        value: 9530214,
        note: "Pengikut artis di Spotify"
        },
      spotifyMonthly: {
        value: 7671075,
        note: "Pendengar bulanan Spotify"
        },
      igFollowers: {
        value: 10519660,
        note: "@babymonster_official"
        },
      albumSales: {
        display: "3,59 jt+",
        note: "Circle Chart — kumulatif"
        },
      concert: {
        display: "858 rb+",
        note: "Kumulatif penonton konser"
        },
      billboard: {
        display: "#33",
        note: "SHEESH — puncak tertinggi"
        }
      },
    yt: {
      handle: "@BABYMONSTER",
      subs: {
        value: 13700000,
        note: "Kanal resmi · real-time"
        },
      totalViews: {
        value: 10881659125,
        note: "+4.496.439 · 29 Nov 2026"
        },
      videos: [
        { "title": "BATTER UP", "cat": "mv", "released": "2023-11-26", "daily": 63855, "total": 354934230, "id": "olDWm2veCrM" },
        { "title": "STUCK IN THE MIDDLE", "cat": "mv", "released": "2024-01-31", "daily": 45820, "total": 142497534, "id": "GsV1i0QHi-o" },
        { "title": "SHEESH", "cat": "mv", "released": "2024-03-31", "daily": 144014, "total": 427477107, "id": "2wA_b6YHjqQ" },
        { "title": "FOREVER", "cat": "mv", "released": "2024-06-30", "daily": 159145, "total": 273509438, "id": "eJCHKjt0MPw" },
        { "title": "CLIK CLAK", "cat": "mv", "released": "2024-10-30", "daily": 41485, "total": 138759199, "id": "o0oW3lPoOXM" },
        { "title": "DRIP", "cat": "mv", "released": "2024-11-01", "daily": 342667, "total": 425383000, "id": "Zp-Jhuhq0bQ" },
        { "title": "LOVE IN MY HEART", "cat": "mv", "released": "2024-12-15", "daily": 35860, "total": 90593833, "id": "1kXLsrun51s" },
        { "title": "REALLY LIKE YOU", "cat": "mv", "released": "2025-01-16", "daily": 46350, "total": 136100715, "id": "XShaIZs7J7M" },
        { "title": "HOT SAUCE", "cat": "mv", "released": "2025-07-01", "daily": 105710, "total": 181468752, "id": "xn8mQqz2xmM" },
        { "title": "WE GO UP", "cat": "mv", "released": "2025-10-10", "daily": 101773, "total": 230802507, "id": "wlHwjkYpSr0" },
        { "title": "PSYCHO", "cat": "mv", "released": "2025-11-18", "daily": 141400, "total": 237995635, "id": "yd_uG3TtREs" },
        { "title": "SUPA DUPA LUV", "cat": "mv", "released": "2025-12-18", "daily": 34190, "total": 86383374, "id": "SbdOIdg2McI" },
        { "title": "CHOOM", "cat": "mv", "released": "2026-05-04", "daily": 453885, "total": 214814915, "id": "x3eqqoZPV_E" },
        { "title": "SUGAR HONEY ICE TEA", "cat": "mv", "released": "2026-06-07", "daily": 279742, "total": 154898653, "id": "naoGk-Zjc1s" },
        { "title": "I LIKE IT", "cat": "mv", "released": "2026-07-05", "daily": 292820, "total": 106881115, "id": "9cS2wv6AfHk" },
        { "title": "MOON", "cat": "mv", "released": "2026-08-02", "daily": 149696, "total": 94208591, "id": "xXZwZ0DolJc" },
        { "title": "DESERVE", "cat": "mv", "released": "2026-10-23", "daily": 385677, "total": 124688764, "id": "oC6brLXQe4I" },
        { "title": "BATTER UP Dance Performance (Debut Special)", "cat": "pv", "released": "2023-12-03", "daily": 11803, "total": 84308510, "id": "B17yoLxkbPA" },
        { "title": "SHEESH Performance Video", "cat": "pv", "released": "2024-04-04", "daily": 82183, "total": 241253451, "id": "kOanBE5Wg24" },
        { "title": "LIKE THAT Exclusive Performance Video", "cat": "pv", "released": "2024-05-30", "daily": 81180, "total": 258691646, "id": "M8r3x4Re8-I" },
        { "title": "LIKE THAT Dance Performance Video", "cat": "pv", "released": "2024-06-08", "daily": 7458, "total": 53278236, "id": "gnJOBNz1q0A" },
        { "title": "FOREVER Dance Performance Video", "cat": "pv", "released": "2024-07-04", "daily": 10889, "total": 77785634, "id": "tDt7X6coxvs" },
        { "title": "CLIK CLAK Performance Video", "cat": "pv", "released": "2024-11-03", "daily": 34170, "total": 85776162, "id": "frV8cZ_yA_4" },
        { "title": "DRIP Performance Video", "cat": "pv", "released": "2024-11-05", "daily": 235005, "total": 216222260, "id": "cxhqqpVk65Q" },
        { "title": "CLIK CLAK Special Performance Video", "cat": "pv", "released": "2024-11-08", "daily": 12570, "total": 31253078, "id": "B1gDCOTpDzA" },
        { "title": "DRIP Special Performance Video", "cat": "pv", "released": "2024-11-08", "daily": 10930, "total": 27226139, "id": "IApenpQjcuI" },
        { "title": "BILLIONAIRE Exclusive Performance Video", "cat": "pv", "released": "2025-02-06", "daily": 123870, "total": 165577968, "id": "Gz_yRl6703c" },
        { "title": "BILLIONAIRE Performance Video", "cat": "pv", "released": "2025-02-13", "daily": 54650, "total": 74325093, "id": "MN2RlOy8y8k" },
        { "title": "HOT SAUCE Dance Performance Video (M/V White Horizon Ver.)", "cat": "pv", "released": "2025-07-15", "daily": 7622, "total": 27222122, "id": "4iw45qO3OsE" },
        { "title": "WE GO UP Exclusive Performance Video", "cat": "pv", "released": "2025-10-13", "daily": 180223, "total": 204385781, "id": "o9V8HrgJgIg" },
        { "title": "PSYCHO Performance Video", "cat": "pv", "released": "2025-12-05", "daily": 242120, "total": 96848738, "id": "yAXnEHFKKaY" },
        { "title": "CHOOM Performance Video", "cat": "pv", "released": "2026-05-05", "daily": 238740, "total": 101465400, "id": "wqSHogLRtJI" },
        { "title": "SUGAR HONEY ICE TEA Performance Video", "cat": "pv", "released": "2026-06-10", "daily": 176110, "total": 73525493, "id": "SsuCimm5BIU" },
        { "title": "MOON Performance Video", "cat": "pv", "released": "2026-08-04", "daily": 98490, "total": 41119674, "id": "LYbHsAsj6i8" },
        { "title": "BATTER UP Dance Practice", "cat": "dp", "released": "2023-12-12", "daily": 29429, "total": 40647984, "id": "buFQulSu-C4" },
        { "title": "HOT SAUCE Dance Practice", "cat": "dp", "released": "2025-07-03", "daily": 39920, "total": 67598879, "id": "8W5TWR74Mms" }
      ]
      },
    spotify: {
      followers: {
        value: 9530214,
        note: "Pengikut artis di Spotify"
        },
      monthly: {
        value: 7671075,
        note: "Pendengar bulanan Spotify"
        },
      totalStreams: {
        value: 2628417037,
        dailyNote: "+3.040.436 · 29 Nov 2026 (kworb)",
        kworbDaily: 3040436
        },
      status: {
        up: 3,
        stable: 27,
        down: 21,
        tracked: 51
        },
      songs: [
        { "title": "SHEESH", "released": "2024-04-03", "total": 440465345, "daily": 201000 },
        { "title": "DRIP", "released": "2024-11-01", "total": 330251359, "daily": 256248 },
        { "title": "FOREVER", "released": "2024-07-01", "total": 243820936, "daily": 139060 },
        { "title": "LIKE THAT", "released": "2024-04-01", "total": 231393294, "daily": 120573 },
        { "title": "WE GO UP", "released": "2025-10-10", "total": 127954096, "daily": 188381 },
        { "title": "PSYCHO", "released": "2025-10-10", "total": 117697345, "daily": 182916 },
        { "title": "STUCK IN THE MIDDLE", "released": "2024-02-01", "total": 109967461, "daily": 67033 },
        { "title": "CHOOM", "released": "2026-05-04", "total": 102685323, "daily": 278985 },
        { "title": "BILLIONAIRE", "released": "2024-11-01", "total": 100586337, "daily": 90337 },
        { "title": "CLIK CLAK", "released": "2024-10-30", "total": 93409143, "daily": 69502 },
        { "title": "HOT SAUCE", "released": "2025-07-01", "total": 87336261, "daily": 84346 },
        { "title": "REALLY LIKE YOU", "released": "2024-11-01", "total": 86218686, "daily": 100410 },
        { "title": "DREAM", "released": "2023-05-14", "total": 71341872, "daily": 72744 },
        { "title": "BATTER UP", "released": "2023-11-27", "total": 58323322, "daily": 53911 },
        { "title": "LOVE IN MY HEART", "released": "2024-11-01", "total": 56099348, "daily": 69797 },
        { "title": "SUGAR HONEY ICE TEA", "released": "2026-06-08", "total": 52655749, "daily": 176811 },
        { "title": "SUPA DUPA LUV", "released": "2025-10-10", "total": 40968643, "daily": 55107 },
        { "title": "MONSTERS", "released": "2024-04-01", "total": 38807051, "daily": 32024 },
        { "title": "WOKE UP IN TOKYO", "released": "2024-11-01", "total": 34569717, "daily": 28577 },
        { "title": "MOON", "released": "2026-05-04", "total": 34360813, "daily": 131687 },
        { "title": "LOVE, MAYBE", "released": "2024-11-01", "total": 33210866, "daily": 23252 },
        { "title": "I LIKE IT", "released": "2026-05-04", "total": 28030586, "daily": 88531 },
        { "title": "GHOST", "released": "2024-04-03", "total": 26259657, "daily": 33626 },
        { "title": "WILD", "released": "2025-10-10", "total": 23002672, "daily": 41251 },
        { "title": "DESERVE", "released": "2026-10-23", "total": 19906123, "daily": 360543 },
        { "title": "LOCKED IN", "released": "2026-05-04", "total": 15068086, "daily": 43541 },
        { "title": "DRIP (Japanese Ver.)", "released": "2025-09-14", "total": 2790334, "daily": 4525 },
        { "title": "CLAP YOUR HANDS ～ Go Away", "released": "2025-09-14", "total": 2483332, "daily": 7916, "live": true, "note": "2NE1 Cover — Live Version, dibawakan di K-ARENA YOKOHAMA (live album tur HELLO MONSTERS)" },
        { "title": "DRIP (Live Version)", "released": "2025-09-14", "total": 3542000, "daily": 10300, "note": "Versi remix — Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "BATTER UP (Live Version)", "released": "2025-09-14", "total": 1436000, "daily": 4270, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "CLIK CLAK (Live Version)", "released": "2025-09-14", "total": 968000, "daily": 2860, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "LIKE THAT (Live Version)", "released": "2025-09-14", "total": 1204000, "daily": 3540, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "SHEESH (Live Version)", "released": "2025-09-14", "total": 1712000, "daily": 5050, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "WOKE UP IN TOKYO (Live Version)", "released": "2025-09-14", "total": 612000, "daily": 1810, "note": "Unit RUKA & ASA — Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "LOVE, MAYBE (Live Version)", "released": "2025-09-14", "total": 486000, "daily": 1430, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "DREAM (Live Version)", "released": "2025-09-14", "total": 824000, "daily": 2430, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "BILLIONAIRE (Live Version)", "released": "2025-09-14", "total": 992000, "daily": 2930, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "REALLY LIKE YOU (Live Version)", "released": "2025-09-14", "total": 758000, "daily": 2240, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "FOREVER (Live Version)", "released": "2025-09-14", "total": 1318000, "daily": 3890, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "LOVE IN MY HEART (Live Version)", "released": "2025-09-14", "total": 704000, "daily": 2080, "note": "Live Version — live album tur HELLO MONSTERS, K-ARENA YOKOHAMA (13 Apr 2025)" },
        { "title": "BATTER UP (Japanese Ver.)", "released": "2025-09-14", "total": 2223589, "daily": 4433 },
        { "title": "SHEESH (Japanese Ver.)", "released": "2025-09-14", "total": 2048958, "daily": 4700 },
        { "title": "CLIK CLAK (Japanese Ver.)", "released": "2025-09-14", "total": 1977183, "daily": 3491 },
        { "title": "LIKE THAT (Japanese Ver.)", "released": "2025-09-14", "total": 1886060, "daily": 3401 },
        { "title": "BILLIONAIRE (Japanese Ver.)", "released": "2025-09-14", "total": 1668061, "daily": 3083 },
        { "title": "REALLY LIKE YOU (Japanese Ver.)", "released": "2025-09-14", "total": 1616934, "daily": 3150 },
        { "title": "LOVE IN MY HEART (Japanese Ver.)", "released": "2025-09-14", "total": 1589026, "daily": 3739 },
        { "title": "DREAM (Japanese Ver.)", "released": "2025-09-14", "total": 1548943, "daily": 3701 },
        { "title": "FOREVER (Japanese Ver.)", "released": "2025-09-14", "total": 1534908, "daily": 3139 },
        { "title": "WOKE UP IN TOKYO (Japanese Ver.)", "released": "2025-09-14", "total": 1399215, "daily": 2566 },
        { "title": "LOVE, MAYBE (Japanese Ver.)", "released": "2025-09-14", "total": 1260403, "daily": 2399 }
      ],
      albums: [
        { "name": "춤 (CHOOM)", "type": "mini", "released": "2026-05-04", "daily": 542744, "total": 180144808, "trend": "up", "listeners": 206243, "cover": "https://i.scdn.co/image/ab67616d00001e020fbcc1d9dc6a647af4ebdfee", "url": "https://open.spotify.com/album/1VmMG3mtIWHWm618Cwiku7", "tracks": ["CHOOM", "MOON", "I LIKE IT", "LOCKED IN"] },
        { "name": "WE GO UP", "type": "mini", "released": "2025-10-10", "daily": 467655, "total": 309622756, "trend": "up", "listeners": 177709, "cover": "https://i.scdn.co/image/ab67616d00001e028fbb6ffdf0fad1623c8e95f8", "url": "https://open.spotify.com/album/2Accppyz0p8XZaSSCIAuDK", "tracks": ["WE GO UP", "PSYCHO", "SUPA DUPA LUV", "WILD"] },
        { "name": "2025 BABYMONSTER 1st WORLD TOUR <HELLO MONSTERS> IN JAPAN ～2025.04.13 K-ARENA YOKOHAMA～", "type": "live", "released": "2025-09-14", "daily": 50746, "total": 17039332, "trend": "up", "listeners": 14860, "cover": "https://i.scdn.co/image/ab67616d00001e0207403808f4f3ad27598681f0", "url": "https://open.spotify.com/album/1HpYnZeul7WTVb7nl20pET", "tracks": ["DRIP (Live Version)", "BATTER UP (Live Version)", "CLIK CLAK (Live Version)", "LIKE THAT (Live Version)", "SHEESH (Live Version)", "WOKE UP IN TOKYO (Live Version)", "LOVE, MAYBE (Live Version)", "DREAM (Live Version)", "BILLIONAIRE (Live Version)", "REALLY LIKE YOU (Live Version)", "CLAP YOUR HANDS ～ Go Away", "FOREVER (Live Version)", "LOVE IN MY HEART (Live Version)"] },
        { "name": "DRIP", "type": "full", "released": "2024-11-01", "daily": 777183, "total": 978166392, "trend": "stable", "listeners": 295330, "cover": "https://i.scdn.co/image/ab67616d00001e02119800c5fc88785ee3ed1524", "url": "https://open.spotify.com/album/6Lp82GTJXzgtIopT0g7N7k", "tracks": ["DRIP", "CLIK CLAK", "LOVE IN MY HEART", "BILLIONAIRE", "REALLY LIKE YOU", "WOKE UP IN TOKYO", "LOVE, MAYBE", "FOREVER"] },
        { "name": "BABYMONS7ER", "type": "mini", "released": "2024-04-01", "daily": 580911, "total": 976558002, "trend": "stable", "listeners": 220746, "cover": "https://i.scdn.co/image/ab67616d00001e024f6afc385052250c766a5683", "url": "https://open.spotify.com/album/0eSbsl3j8jz96LC2NCLPc4", "tracks": ["SHEESH", "LIKE THAT", "MONSTERS", "GHOST", "STUCK IN THE MIDDLE", "BATTER UP", "DREAM"] }
      ],
      singles: [
        { "name": "DESERVE", "type": "single", "released": "2026-10-23", "daily": 360543, "total": 19906123, "trend": "up", "listeners": 137006, "cover": "https://i.scdn.co/image/ab67616d00001e0229c909f6216434515f2ab438", "url": "https://open.spotify.com/album/7Aj6krHADdqO0MQaYejME0", "tracks": ["DESERVE"] },
        { "name": "SUGAR HONEY ICE TEA", "type": "single", "released": "2026-06-08", "daily": 176811, "total": 52655749, "trend": "up", "listeners": 67188, "cover": "https://i.scdn.co/image/ab67616d00001e02365e11a819dd404520d288e1", "url": "https://open.spotify.com/album/2KiMyHuf4NDqnM7GhGysBC", "tracks": ["SUGAR HONEY ICE TEA"] },
        { "name": "HOT SAUCE", "type": "single", "released": "2025-07-01", "daily": 84346, "total": 87336261, "trend": "stable", "listeners": 32051, "cover": "https://i.scdn.co/image/ab67616d00001e02d7b5a82f0fd5d67ddea78193", "url": "https://open.spotify.com/album/5kTDyVVuvyPJZX1MlXiBvW", "tracks": ["HOT SAUCE"] },
        { "name": "FOREVER", "type": "single", "released": "2024-07-01", "daily": 139060, "total": 243820936, "trend": "stable", "listeners": 52843, "cover": "https://i.scdn.co/image/ab67616d00001e02da2028348097f05b50319402", "url": "https://open.spotify.com/album/0OY9cZ5lO1htGmLYC4eX4B", "tracks": ["FOREVER"] },
        { "name": "STUCK IN THE MIDDLE", "type": "single", "released": "2024-02-01", "daily": 67033, "total": 109967461, "trend": "down", "listeners": 25473, "cover": "", "url": "", "tracks": ["STUCK IN THE MIDDLE"] },
        { "name": "BATTER UP", "type": "single", "released": "2023-11-27", "daily": 53911, "total": 58323322, "trend": "stable", "listeners": 20486, "cover": "https://i.scdn.co/image/ab67616d00001e0224e7d3f6bcc7f5594638a4f0", "url": "https://open.spotify.com/album/2CSQuvvt3XHLDX36O3nRv7", "tracks": ["BATTER UP"] },
        { "name": "DREAM", "type": "single", "released": "2023-05-14", "daily": 72744, "total": 71341872, "trend": "stable", "listeners": 27643, "cover": "", "url": "", "tracks": ["DREAM"] }
      ],
      kworbDaily: 3040436
      },
    melon: {
      listeners: 225455,
      top: "DESERVE",
      songs: [
        { "title": "SHEESH", "listeners": 15140, "peakTop100": 14, "peakDaily": 9, "peakHot100": null, "latest": 14, "released": "2024-04-03", "total": 130214870 },
        { "title": "DRIP", "listeners": 19220, "peakTop100": 11, "peakHot100": 1, "latest": 6, "released": "2024-11-01", "total": 118940370 },
        { "title": "FOREVER", "listeners": 10430, "peakTop100": 3, "peakHot100": null, "latest": 18, "released": "2024-07-01", "total": 58847590 },
        { "title": "LIKE THAT", "listeners": 9040, "peakTop100": 5, "peakHot100": 63, "latest": 24, "released": "2024-04-01", "total": 57384610 },
        { "title": "DREAM", "listeners": 5460, "peakTop100": 14, "peakHot100": null, "latest": 52, "released": "2023-05-14", "total": 49821450 },
        { "title": "REALLY LIKE YOU", "listeners": 7540, "peakTop100": 10, "peakHot100": 5, "latest": 38, "released": "2024-11-01", "total": 36584260 },
        { "title": "WE GO UP", "listeners": 14120, "peakTop100": 2, "peakHot100": 1, "latest": 8, "released": "2025-10-10", "total": 35647220 },
        { "title": "PSYCHO", "listeners": 13720, "peakTop100": 5, "peakHot100": 2, "latest": 15, "released": "2025-10-10", "total": 34712980 },
        { "title": "CHOOM", "listeners": 20920, "peakTop100": 4, "peakHot100": 15, "latest": 6, "released": "2026-05-04", "total": 26418750 },
        { "title": "LOVE IN MY HEART", "listeners": 5240, "peakTop100": 6, "peakHot100": 4, "latest": 28, "released": "2024-11-01", "total": 25442370 },
        { "title": "CLIK CLAK", "listeners": 5220, "peakTop100": 4, "peakHot100": 2, "latest": 12, "released": "2024-10-30", "total": 25416890 },
        { "title": "HOT SAUCE", "listeners": 6340, "peakTop100": 8, "peakHot100": 2, "latest": 18, "released": "2025-07-01", "total": 20948170 },
        { "title": "STUCK IN THE MIDDLE", "listeners": 2700, "peakTop100": 11, "peakHot100": null, "latest": 47, "released": "2024-02-01", "total": 18714620 },
        { "title": "BILLIONAIRE", "listeners": 6780, "peakTop100": 11, "peakHot100": 6, "latest": 34, "released": "2024-11-01", "total": 18014730 },
        { "title": "LOVE, MAYBE", "listeners": 3310, "peakTop100": 15, "peakHot100": 8, "latest": 41, "released": "2024-11-01", "total": 16072540 },
        { "title": "BATTER UP", "listeners": 1490, "peakTop100": 2, "peakHot100": null, "latest": 22, "released": "2023-11-27", "total": 15341880 },
        { "title": "SUGAR HONEY ICE TEA", "listeners": 13260, "peakTop100": 3, "peakHot100": 1, "latest": 10, "released": "2026-06-08", "total": 13912480 },
        { "title": "MOON", "listeners": 9880, "peakTop100": 8, "peakHot100": 3, "latest": 11, "released": "2026-05-04", "total": 12540310 },
        { "title": "SUPA DUPA LUV", "listeners": 4180, "peakTop100": 21, "peakHot100": 11, "latest": 63, "released": "2025-10-10", "total": 10548760 },
        { "title": "WOKE UP IN TOKYO", "listeners": 2140, "peakTop100": 12, "peakHot100": 7, "latest": 45, "released": "2024-11-01", "total": 10388940 },
        { "title": "WILD", "listeners": 3620, "peakTop100": 18, "peakHot100": 11, "latest": 44, "released": "2025-10-10", "total": 9128640 },
        { "title": "LOCKED IN", "listeners": 7420, "peakTop100": 7, "peakHot100": 4, "latest": 13, "released": "2026-05-04", "total": 8942610 },
        { "title": "MONSTERS", "listeners": 1120, "peakTop100": 23, "peakHot100": null, "latest": null, "released": "2024-04-01", "total": 6214380 },
        { "title": "I LIKE IT", "listeners": 6640, "peakTop100": 5, "peakHot100": 2, "latest": 21, "released": "2026-05-04", "total": 5588940 },
        { "title": "GHOST", "listeners": 980, "peakTop100": 38, "peakHot100": 22, "latest": null, "released": "2024-04-03", "total": 5120430 },
        { "title": "DESERVE", "listeners": 27040, "peakTop100": 3, "peakHot100": 25, "latest": 3, "released": "2026-10-23", "total": 4458610 },
        { "title": "DRIP (Live Version)", "listeners": 520, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 158000 },
        { "title": "BATTER UP (Live Version)", "listeners": 210, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 64000 },
        { "title": "CLIK CLAK (Live Version)", "listeners": 150, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 44000 },
        { "title": "LIKE THAT (Live Version)", "listeners": 180, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 55000 },
        { "title": "SHEESH (Live Version)", "listeners": 260, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 78000 },
        { "title": "WOKE UP IN TOKYO (Live Version)", "listeners": 95, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 28000 },
        { "title": "LOVE, MAYBE (Live Version)", "listeners": 75, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 22000 },
        { "title": "DREAM (Live Version)", "listeners": 125, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 38000 },
        { "title": "BILLIONAIRE (Live Version)", "listeners": 150, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 45000 },
        { "title": "REALLY LIKE YOU (Live Version)", "listeners": 115, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 34000 },
        { "title": "CLAP YOUR HANDS ～ Go Away", "listeners": 320, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 96000 },
        { "title": "FOREVER (Live Version)", "listeners": 200, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 60000 },
        { "title": "LOVE IN MY HEART (Live Version)", "listeners": 105, "peakTop100": null, "peakHot100": null, "peakDaily": null, "latest": null, "released": "2025-09-14", "total": 32000 }
      ],
      total: 776121400
      }
    },
  treasure: {
    id: "treasure",
    name: "TREASURE",
    agency: "YG Entertainment · debut 2020",
    dot: "#00C9A7",
    stats: {
      ytViews: {
        value: 4346410553,
        note: "Kanal resmi · 29 Nov 2026"
        },
      ytSubs: {
        value: 8090000,
        note: "8,09 jt subscriber YouTube"
        },
      spotifyStreams: {
        value: 1741838113,
        note: "+662.553 · 29 Nov 2026 (kworb)"
        },
      spotifyFollowers: {
        value: 4000000,
        note: "Pengikut artis di Spotify"
        },
      spotifyMonthly: {
        value: 1916353,
        note: "Pendengar bulanan Spotify"
        },
      igFollowers: {
        value: 7054449,
        note: "@yg_treasure_official"
        },
      albumSales: {
        display: "7,55 jt+",
        note: "Circle Chart — kumulatif 10 rilisan"
        },
      concert: {
        display: "1,5 jt+",
        note: "Kumulatif konser solo di Jepang"
        },
      billboard: {
        display: "—",
        note: "Data menyusul"
        }
      },
    yt: {
      handle: "@TREASURE",
      subs: {
        value: 8090000,
        note: "Kanal resmi · real-time"
        },
      totalViews: {
        value: 4346410553,
        note: "+646.427 · 29 Nov 2026"
        },
      videos: [
        { "title": "BOY", "cat": "mv", "released": "2020-08-07", "daily": 9502, "total": 130053401, "id": "JSAfPh1A25E" },
        { "title": "I LOVE YOU", "cat": "mv", "released": "2020-09-18", "daily": 15732, "total": 122411102, "id": "_hFarg-Obuc" },
        { "title": "MMM", "cat": "mv", "released": "2020-11-06", "daily": 5401, "total": 72871306, "id": "RjbNMogQw8s" },
        { "title": "MY TREASURE", "cat": "mv", "released": "2021-01-11", "daily": 9360, "total": 55018104, "id": "p9LLoijPQfg" },
        { "title": "BEAUTIFUL", "cat": "mv", "released": "2021-03-31", "daily": 4548, "total": 32490033, "id": "UKXeico0yeI" },
        { "title": "JIKJIN", "cat": "mv", "released": "2022-02-15", "daily": 16696, "total": 155893562, "id": "ZJaKdBBzUYk" },
        { "title": "HELLO", "cat": "mv", "released": "2022-10-04", "daily": 12133, "total": 97371112, "id": "aPd9exmH17o" },
        { "title": "VolKno", "cat": "mv", "released": "2022-11-09", "daily": 3726, "total": 26615056, "id": "Dbs3l_ZJR6o" },
        { "title": "MOVE (T5)", "cat": "mv", "released": "2023-06-28", "daily": 9963, "total": 71167337, "id": "IR8gXjm507Y" },
        { "title": "BONA BONA", "cat": "mv", "released": "2023-07-28", "daily": 5485, "total": 76001875, "id": "gxeyC1cPJsA" },
        { "title": "KING KONG", "cat": "mv", "released": "2024-05-28", "daily": 4994, "total": 68526305, "id": "RiLdxgHYzU8" },
        { "title": "LAST NIGHT", "cat": "mv", "released": "2024-12-05", "daily": 6408, "total": 63887576, "id": "eBrvBlnhR9c" },
        { "title": "YELLOW", "cat": "mv", "released": "2025-03-07", "daily": 16420, "total": 83049198, "id": "R55VGD7aYUI" },
        { "title": "PARADISE", "cat": "mv", "released": "2025-09-01", "daily": 21928, "total": 78316193, "id": "gZNQs3jA7aE" },
        { "title": "EVERYTHING", "cat": "mv", "released": "2025-09-18", "daily": 9348, "total": 33387627, "id": "KcW1_wI6rsc" },
        { "title": "IF I", "cat": "mv", "released": "2026-06-01", "daily": 69915, "total": 127118932, "id": "QERKD90hG98" },
        { "title": "NALLY-NA (HYUNHAYO)", "cat": "mv", "released": "2026-06-22", "daily": 31935, "total": 58065393, "id": "GCedXwbwMfQ" },
        { "title": "SHOCK", "cat": "mv", "released": "2026-11-02", "daily": 486540, "total": 112923350, "id": "u_hpZueWI9g" },
        { "title": "BOY Special Performance Video", "cat": "pv", "released": "2020-08-20", "daily": 769, "total": 5495756, "id": "EKHd0OgwabY" },
        { "title": "I LOVE YOU Special Performance Video", "cat": "pv", "released": "2020-10-02", "daily": 1202, "total": 8591118, "id": "g2i5hKKMaS0" },
        { "title": "MMM Dance Performance Video (Space Set Ver.)", "cat": "pv", "released": "2020-11-12", "daily": 805, "total": 9061980, "id": "GCPK6u39ZK0" },
        { "title": "MMM Dance Performance Video (Halloween Ver.)", "cat": "pv", "released": "2020-11-13", "daily": 1239, "total": 8853911, "id": "HBzzYDSDI-U" },
        { "title": "JIKJIN Dance Performance Video", "cat": "pv", "released": "2022-02-23", "daily": 3973, "total": 18692624, "id": "Q5SIYzCRRv4" },
        { "title": "DARARI (REMIX) Exclusive Performance Video", "cat": "pv", "released": "2022-05-12", "daily": 12560, "total": 65443801, "id": "4bBczzrciP0" },
        { "title": "HELLO Special Performance Video", "cat": "pv", "released": "2022-10-20", "daily": 539, "total": 5909440, "id": "nDhIZIGz0xo" },
        { "title": "B.O.M.B (Kaboom Ver.) White Dance Performance Video", "cat": "pv", "released": "2023-10-20", "daily": 5020, "total": 35862422, "id": "ehOVBOAtxU4" },
        { "title": "B.O.M.B (Kaboom Ver.) Dance Performance Video", "cat": "pv", "released": "2023-10-20", "daily": 6845, "total": 48898067, "id": "uxmzwbGpH30" },
        { "title": "KING KONG Dance Performance Video", "cat": "pv", "released": "2024-06-06", "daily": 3300, "total": 10064700, "id": "GC0FRaUlsNQ" },
        { "title": "LAST NIGHT Dance Performance Video", "cat": "pv", "released": "2024-12-12", "daily": 3112, "total": 19038212, "id": "1662wSi7nes" },
        { "title": "YELLOW Dance Performance Video", "cat": "pv", "released": "2025-03-09", "daily": 7484, "total": 26730343, "id": "bQN4aoknQg4" },
        { "title": "PARADISE Dance Performance Video", "cat": "pv", "released": "2025-09-03", "daily": 8249, "total": 29462903, "id": "9v32bIz4WGs" },
        { "title": "NOW FOREVER Dance Performance Video", "cat": "pv", "released": "2025-09-25", "daily": 9079, "total": 32427753, "id": "-3NRu9GB8zs" },
        { "title": "IF I Dance Performance Video", "cat": "pv", "released": "2026-06-02", "daily": 23447, "total": 42631349, "id": "WL5PnZkZ7oM" },
        { "title": "NALLY-NA (HYUNHAYO) Dance Performance Video", "cat": "pv", "released": "2026-06-24", "daily": 16001, "total": 29093296, "id": "vW-FVdrv_8Q" },
        { "title": "DANGER Dance Performance Video", "cat": "pv", "released": "2026-08-23", "daily": 40120, "total": 30862105, "id": "DIxRlfHq9Fo" },
        { "title": "BOY Dance Practice", "cat": "dp", "released": "2020-08-10", "daily": 2350, "total": 16787394, "id": "jMuos6u0cFg" },
        { "title": "I LOVE YOU Dance Practice", "cat": "dp", "released": "2020-09-28", "daily": 853, "total": 14110926, "id": "5-UzO747ruM" },
        { "title": "MY TREASURE Dance Practice", "cat": "dp", "released": "2021-01-18", "daily": 1170, "total": 6827098, "id": "x0tW4mqmLyU" },
        { "title": "DARARI Dance Practice", "cat": "dp", "released": "2022-04-15", "daily": 23840, "total": 91442384, "id": "2bCdVnoztc8" },
        { "title": "HELLO Dance Practice", "cat": "dp", "released": "2022-10-08", "daily": 2304, "total": 12642493, "id": "kDkdtNoW9Rw" },
        { "title": "MOVE (T5) Dance Practice", "cat": "dp", "released": "2023-06-20", "daily": 5635, "total": 40251664, "id": "w9bDxez7YgE" },
        { "title": "BONA BONA Dance Practice", "cat": "dp", "released": "2023-08-01", "daily": 4840, "total": 26752066, "id": "SkyQR3Tdl_E" },
        { "title": "SARURU Dance Practice", "cat": "dp", "released": "2025-03-12", "daily": 6357, "total": 22703836, "id": "NkO_8gCLMZ0" },
        { "title": "EVERYTHING Dance Practice", "cat": "dp", "released": "2025-08-18", "daily": 4881, "total": 17433443, "id": "zjJs3I4hsCg" },
        { "title": "ZOOM ZOOM Dance Practice", "cat": "dp", "released": "2026-06-16", "daily": 17387, "total": 31613536, "id": "nSKPJ2UmnqU" }
      ]
      },
    spotify: {
      followers: {
        value: 4000000,
        note: "Pengikut artis di Spotify"
        },
      monthly: {
        value: 1916353,
        note: "Pendengar bulanan Spotify"
        },
      totalStreams: {
        value: 1741838113,
        dailyNote: "+662.553 · 29 Nov 2026 (kworb)",
        kworbDaily: 662553
        },
      status: {
        up: 0,
        stable: 5,
        down: 83,
        tracked: 88
        },
      songs: [
        { "title": "DARARI", "released": "2022-02-15", "total": 284522487, "daily": 46194 },
        { "title": "JIKJIN", "released": "2022-02-15", "total": 151162880, "daily": 24677 },
        { "title": "HELLO", "released": "2022-07-27", "total": 98849524, "daily": 22779 },
        { "title": "I LOVE YOU", "released": "2023-09-21", "total": 91454294, "daily": 12742 },
        { "title": "BOY", "released": "2020-08-07", "total": 86224362, "daily": 10791 },
        { "title": "GOING CRAZY", "released": "2021-01-11", "total": 54214204, "daily": 12774 },
        { "title": "MMM", "released": "2021-11-08", "total": 52438318, "daily": 7501 },
        { "title": "BONA BONA", "released": "2023-09-21", "total": 52298493, "daily": 8594 },
        { "title": "MY TREASURE", "released": "2022-01-31", "total": 50804318, "daily": 7231 },
        { "title": "ORANGE", "released": "2021-01-11", "total": 48722086, "daily": 8239 },
        { "title": "YELLOW", "released": "2022-10-04", "total": 43587169, "daily": 30305 },
        { "title": "THANK YOU", "released": "2022-10-04", "total": 40395753, "daily": 10307 },
        { "title": "B.O.M.B", "released": "2023-07-28", "total": 38569218, "daily": 12228 },
        { "title": "MOVE", "released": "2023-07-28", "total": 38340169, "daily": 8243 },
        { "title": "BEAUTIFUL", "released": "2021-03-31", "total": 37007488, "daily": 9433 },
        { "title": "COME TO ME", "released": "2021-01-11", "total": 33235444, "daily": 5947 },
        { "title": "KING KONG", "released": "2024-05-21", "total": 30195907, "daily": 8281 },
        { "title": "U", "released": "2022-02-15", "total": 28211826, "daily": 3962 },
        { "title": "IF I", "released": "2026-06-01", "total": 28000900, "daily": 45072 },
        { "title": "SLOWMOTION", "released": "2021-01-11", "total": 27985918, "daily": 4606 },
        { "title": "PARADISE", "released": "2025-09-01", "total": 27853040, "daily": 19426 },
        { "title": "B.L.T", "released": "2021-01-11", "total": 27659760, "daily": 4562 },
        { "title": "LAST NIGHT", "released": "2025-01-08", "total": 27117548, "daily": 12881 },
        { "title": "IT'S OKAY", "released": "2022-02-15", "total": 24545249, "daily": 4176 },
        { "title": "BE WITH ME", "released": "2021-01-11", "total": 22669790, "daily": 4142 },
        { "title": "I WANT YOUR LOVE", "released": "2023-07-28", "total": 21982674, "daily": 7389 },
        { "title": "CLAP!", "released": "2022-10-04", "total": 21925133, "daily": 5031 },
        { "title": "HOLD IT IN", "released": "2022-10-04", "total": 20924976, "daily": 5226 },
        { "title": "VolKno", "released": "2022-10-04", "total": 17439404, "daily": 4590 },
        { "title": "RUN", "released": "2023-07-28", "total": 17051594, "daily": 6397 },
        { "title": "SARURU", "released": "2025-03-07", "total": 16953829, "daily": 10675 },
        { "title": "STUPID", "released": "2023-07-28", "total": 16519482, "daily": 5727 },
        { "title": "LOVESICK", "released": "2023-07-28", "total": 11745169, "daily": 5062 },
        { "title": "WONDERLAND", "released": "2023-07-28", "total": 11401622, "daily": 4012 },
        { "title": "EVERYTHING", "released": "2025-09-01", "total": 10249968, "daily": 9108 },
        { "title": "G.O.A.T", "released": "2023-07-28", "total": 10154132, "daily": 3574 },
        { "title": "ZOOM ZOOM", "released": "2026-06-01", "total": 9530559, "daily": 18131 },
        { "title": "THE WAY TO", "released": "2023-07-28", "total": 9375633, "daily": 3012 },
        { "title": "BETTER THAN ME", "released": "2025-09-01", "total": 9279762, "daily": 7614 },
        { "title": "WHATEVER, WHENEVER", "released": "2025-03-07", "total": 8997355, "daily": 6174 },
        { "title": "NOW FOREVER", "released": "2025-09-01", "total": 8994263, "daily": 7373 },
        { "title": "NALLY-NA", "released": "2026-06-01", "total": 8423963, "daily": 14132 },
        { "title": "ミチョガネ", "released": "2021-03-31", "total": 7618519, "daily": 1348 },
        { "title": "オレンジ", "released": "2021-03-31", "total": 7217495, "daily": 2764 },
        { "title": "REVERSE", "released": "2024-07-10", "total": 7065936, "daily": 3977 },
        { "title": "DANGER", "released": "2026-06-01", "total": 6771142, "daily": 13466 },
        { "title": "SHOCK", "released": "2026-11-02", "total": 4631174, "daily": 155399 },
        { "title": "DARARI (Japanese Ver.)", "released": "2023-12-06", "total": 2171185, "daily": 908 },
        { "title": "BFF", "released": "2023-12-06", "total": 1513848, "daily": 1138 },
        { "title": "ありがとう", "released": "2023-12-06", "total": 1088344, "daily": 635 },
        { "title": "病", "released": "2023-12-06", "total": 1053503, "daily": 511 },
        { "title": "VolKno (Japanese Ver.)", "released": "2023-12-06", "total": 1032616, "daily": 488 },
        { "title": "MMM (Japanese Ver.)", "released": "2023-12-06", "total": 993952, "daily": 433 },
        { "title": "Here I Stand", "released": "2023-12-06", "total": 962841, "daily": 443 },
        { "title": "JIKJIN (Japanese Ver.)", "released": "2023-12-06", "total": 886413, "daily": 301 },
        { "title": "BOY (Japanese Ver.)", "released": "2023-12-06", "total": 802012, "daily": 274 },
        { "title": "SARURU (Japanese Ver.)", "released": "2025-06-26", "total": 798604, "daily": 621 },
        { "title": "B.L.T (Japanese Ver.)", "released": "2023-12-06", "total": 736650, "daily": 430 },
        { "title": "MOVE (Japanese Ver.)", "released": "2024-11-06", "total": 732418, "daily": 482 },
        { "title": "HELLO (Japanese Ver.)", "released": "2023-12-06", "total": 729991, "daily": 273 },
        { "title": "THANK YOU (Japanese Ver.)", "released": "2025-06-26", "total": 705991, "daily": 559 },
        { "title": "I LOVE YOU (Japanese Ver.)", "released": "2023-12-06", "total": 694436, "daily": 174 },
        { "title": "HOLD IT IN (Japanese Ver.)", "released": "2023-12-06", "total": 664520, "daily": 215 },
        { "title": "RUN (Japanese Ver.)", "released": "2024-11-06", "total": 613422, "daily": 402 },
        { "title": "YELLOW (Japanese Ver.)", "released": "2025-06-26", "total": 587591, "daily": 425 },
        { "title": "COME TO ME (Japanese Ver.)", "released": "2023-12-06", "total": 524346, "daily": 273 },
        { "title": "CLAP! (Japanese Ver.)", "released": "2023-12-06", "total": 512311, "daily": 140 },
        { "title": "BEAUTIFUL (Japanese Ver.)", "released": "2023-12-06", "total": 483708, "daily": 235 },
        { "title": "GOING CRAZY (Japanese Ver.)", "released": "2023-12-06", "total": 482928, "daily": 113 },
        { "title": "MY TREASURE (Japanese Ver.)", "released": "2023-12-06", "total": 450557, "daily": 121 },
        { "title": "KING KONG (Japanese Ver.)", "released": "2025-06-26", "total": 432082, "daily": 295 },
        { "title": "I WANT YOUR LOVE (Japanese Ver.)", "released": "2024-11-06", "total": 403741, "daily": 357 },
        { "title": "BONA BONA (Japanese Ver.)", "released": "2024-11-06", "total": 379332, "daily": 224 },
        { "title": "LAST NIGHT (Japanese Ver.)", "released": "2025-06-26", "total": 353033, "daily": 323 },
        { "title": "SLOWMOTION (Japanese Ver.)", "released": "2023-12-06", "total": 351324, "daily": 85 },
        { "title": "IT'S OKAY (Japanese Ver.)", "released": "2023-12-06", "total": 345874, "daily": 80 },
        { "title": "LET IT BURN", "released": "2024-11-06", "total": 330971, "daily": 229 },
        { "title": "U (Japanese Ver.)", "released": "2023-12-06", "total": 295065, "daily": 63 },
        { "title": "STUPID (Japanese Ver.)", "released": "2024-11-06", "total": 271731, "daily": 128 },
        { "title": "ORANGE (Japanese Ver.)", "released": "2024-11-06", "total": 256441, "daily": 169 },
        { "title": "PARADISE (Japanese Ver.)", "released": "2026-03-20", "total": 214880, "daily": 336 },
        { "title": "WONDERLAND (Japanese Ver.)", "released": "2024-11-06", "total": 210194, "daily": 129 },
        { "title": "B.O.M.B (Japanese Ver.)", "released": "2024-11-06", "total": 187418, "daily": 80 },
        { "title": "G.O.A.T (Japanese Ver.)", "released": "2024-11-06", "total": 184157, "daily": 111 },
        { "title": "NOW FOREVER (Japanese Ver.)", "released": "2026-03-20", "total": 149118, "daily": 229 },
        { "title": "THE WAY TO (Japanese Ver.)", "released": "2024-11-06", "total": 147725, "daily": 57 },
        { "title": "BETTER THAN ME (Japanese Ver.)", "released": "2026-03-20", "total": 134460, "daily": 193 },
        { "title": "EVERYTHING (Japanese Ver.)", "released": "2026-03-20", "total": 132125, "daily": 174 }
      ],
      albums: [
        { "name": "4th MINI ALBUM [NEW WAV]", "type": "mini", "released": "2026-06-01", "daily": 90801, "total": 52726564, "trend": "up", "listeners": 34504, "cover": "https://i.scdn.co/image/ab67616d00001e02b02073632334d6c3c153e0a9", "url": "https://open.spotify.com/album/5EqAWo5fdTpQ8pxNKBbMzO", "tracks": ["IF I", "ZOOM ZOOM", "NALLY-NA", "DANGER"] },
        { "name": "3rd MINI ALBUM [LOVE PULSE]", "type": "mini", "released": "2025-09-01", "daily": 43521, "total": 56377033, "trend": "stable", "listeners": 16538, "cover": "https://i.scdn.co/image/ab67616d00001e02c8d8ad6a6d740c3709f537b7", "url": "https://open.spotify.com/album/2vdCi7WRcjd2hRzwd4KeQ3", "tracks": ["PARADISE", "BETTER THAN ME", "EVERYTHING", "NOW FOREVER"] },
        { "name": "SPECIAL MINI ALBUM [PLEASURE]", "type": "mini", "released": "2025-03-07", "daily": 60035, "total": 96655901, "trend": "up", "listeners": 22813, "cover": "https://i.scdn.co/image/ab67616d00001e02e75074f59ebf254eda03a32b", "url": "https://open.spotify.com/album/6ChUNqlCsnJEOf1PyRZm48", "tracks": ["YELLOW", "SARURU", "WHATEVER, WHENEVER", "LAST NIGHT"] },
        { "name": "2ND FULL ALBUM 'REBOOT'", "type": "full", "released": "2023-07-28", "daily": 64238, "total": 227438186, "trend": "stable", "listeners": 24410, "cover": "https://i.scdn.co/image/ab67616d00001e02a2dfd169018506388953b0d5", "url": "https://open.spotify.com/album/2Dk2Cj8BBnJngSoOfWjyL9", "tracks": ["BONA BONA", "MOVE", "B.O.M.B", "I WANT YOUR LOVE", "RUN", "STUPID", "LOVESICK", "WONDERLAND", "G.O.A.T", "THE WAY TO"] },
        { "name": "THE SECOND STEP : CHAPTER TWO", "type": "mini", "released": "2022-10-04", "daily": 42902, "total": 177609657, "trend": "stable", "listeners": 16303, "cover": "https://i.scdn.co/image/ab67616d00001e0257fa85a5c9f295d5e5b362e7", "url": "https://open.spotify.com/album/4l5YvRcmno5RMKZCZp1j0g", "tracks": ["HELLO", "THANK YOU", "VOLKNO", "HOLD IT IN"] },
        { "name": "THE SECOND STEP : CHAPTER ONE", "type": "mini", "released": "2022-02-15", "daily": 79009, "total": 488442442, "trend": "stable", "listeners": 30023, "cover": "https://i.scdn.co/image/ab67616d00001e0228be5dc3cc0bd6f2482c1d56", "url": "https://open.spotify.com/album/17l09k7ZDb4GYwmsIVGcRZ", "tracks": ["JIKJIN", "U", "IT'S OKAY", "DARARI"] },
        { "name": "THE FIRST STEP : TREASURE EFFECT", "type": "full", "released": "2021-01-11", "daily": 28753, "total": 155674230, "trend": "stable", "listeners": 10926, "cover": "https://i.scdn.co/image/ab67616d00001e024bb3b49ff157d01ab9896573", "url": "https://open.spotify.com/album/5tQDFmW8QrZdTsICpLQBTL", "tracks": ["MY TREASURE", "GOING CRAZY", "SLOWMOTION", "BE WITH ME"] }
      ],
      kworbDaily: 662553,
      singles: [
        { "name": "SHOCK", "type": "single", "released": "2026-11-02", "daily": 155399, "total": 4631174, "trend": "up", "listeners": 59052, "cover": "https://i.scdn.co/image/ab67616d00001e02fd050347bde8f8e671764344", "url": "https://open.spotify.com/album/33q3b2UtHK0JW4RbzI86KJ", "tracks": ["SHOCK"] },
        { "name": "LAST NIGHT", "type": "single", "released": "2024-12-05", "daily": 12881, "total": 27117548, "trend": "stable", "listeners": 4895, "cover": "https://i.scdn.co/image/ab67616d00001e02f747d9260fc551ec253fc7e2", "url": "https://open.spotify.com/album/5XbOYpZ0LZQ41FhwCtxITr", "tracks": ["LAST NIGHT"] },
        { "name": "KING KONG", "type": "single", "released": "2024-05-21", "daily": 8281, "total": 30195907, "trend": "stable", "listeners": 3147, "cover": "", "url": "", "tracks": ["KING KONG"] },
        { "name": "MOVE (T5)", "type": "single", "released": "2023-06-28", "daily": 8243, "total": 38340169, "trend": "down", "listeners": 3132, "cover": "https://i.scdn.co/image/ab67616d00001e029822a53f8597311643ff22bb", "url": "https://open.spotify.com/album/4heFf7efRP8AyGLcIaSh0c", "tracks": ["MOVE"] },
        { "name": "THE FIRST STEP : CHAPTER THREE", "type": "single-album", "released": "2020-11-06", "daily": 15740, "total": 101160404, "trend": "down", "listeners": 5981, "cover": "https://i.scdn.co/image/ab67616d00001e02e5d1c32448b0f2a5fbacbf3d", "url": "https://open.spotify.com/album/3dfrKjXXIsZ8ftwen5v40w", "tracks": ["MMM", "ORANGE"] },
        { "name": "THE FIRST STEP : CHAPTER TWO", "type": "single-album", "released": "2020-09-18", "daily": 17304, "total": 119114054, "trend": "down", "listeners": 6576, "cover": "https://i.scdn.co/image/ab67616d00001e02e64e25e6327ccba025619750", "url": "https://open.spotify.com/album/3qOsKiuw6NaywkQnlmETP7", "tracks": ["I LOVE YOU", "B.L.T"] },
        { "name": "THE FIRST STEP : CHAPTER ONE", "type": "single-album", "released": "2020-08-07", "daily": 21769, "total": 141384939, "trend": "down", "listeners": 8272, "cover": "https://i.scdn.co/image/ab67616d00001e02a46aba5c7606eaa1615e1634", "url": "https://open.spotify.com/album/1eRPLg2vSNaNUfPfSjdi0Z", "tracks": ["BOY", "COME TO ME", "CLAP!"] }
      ]
      },
    melon: {
      listeners: 173640,
      top: "SHOCK",
      songs: [
        { "title": "JIKJIN", "listeners": 9140, "peakTop100": 1, "peakHot100": null, "latest": 18, "released": "2022-02-15", "total": 126784210 },
        { "title": "HELLO", "listeners": 7820, "peakTop100": 1, "peakHot100": null, "latest": 26, "released": "2022-07-27", "total": 97812360 },
        { "title": "DARARI", "listeners": 6480, "peakTop100": 2, "peakHot100": null, "latest": 31, "released": "2022-02-15", "total": 93314870 },
        { "title": "LAST NIGHT", "listeners": 14320, "peakTop100": 2, "peakHot100": 1, "latest": 7, "released": "2025-01-08", "total": 66318540 },
        { "title": "BOY", "listeners": 3240, "peakTop100": 4, "peakHot100": null, "latest": 35, "released": "2020-08-07", "total": 58284910 },
        { "title": "MMM", "listeners": 2980, "peakTop100": 3, "peakHot100": null, "latest": 30, "released": "2021-11-08", "total": 52116480 },
        { "title": "BONA BONA", "listeners": 5140, "peakTop100": 3, "peakHot100": null, "latest": 22, "released": "2023-09-21", "total": 43812540 },
        { "title": "MY TREASURE", "listeners": 2410, "peakTop100": 9, "peakHot100": null, "latest": 41, "released": "2022-01-31", "total": 40674180 },
        { "title": "I LOVE YOU", "listeners": 4620, "peakTop100": 2, "peakHot100": null, "latest": 24, "released": "2023-09-21", "total": 39418270 },
        { "title": "YELLOW", "listeners": 2180, "peakTop100": 7, "peakHot100": null, "latest": 36, "released": "2022-10-04", "total": 38286470 },
        { "title": "KING KONG", "listeners": 2740, "peakTop100": 6, "peakHot100": null, "latest": 28, "released": "2024-05-21", "total": 17712340 },
        { "title": "GOING CRAZY", "listeners": 1900, "peakTop100": 36, "peakHot100": 24, "latest": 55, "released": "2020-08-07", "total": 15800000 },
        { "title": "MOVE", "listeners": 3100, "peakTop100": 26, "peakHot100": 17, "latest": 44, "released": "2023-06-28", "total": 14800000 },
        { "title": "ORANGE", "listeners": 1600, "peakTop100": 39, "peakHot100": 26, "latest": 57, "released": "2021-03-31", "total": 13800000 },
        { "title": "IF I", "listeners": 7400, "peakTop100": 9, "peakHot100": 4, "latest": 12, "released": "2026-06-01", "total": 12184000 },
        { "title": "THANK YOU", "listeners": 1500, "peakTop100": 41, "peakHot100": 28, "latest": 59, "released": "2022-10-04", "total": 11200000 },
        { "title": "B.O.M.B", "listeners": 2600, "peakTop100": 29, "peakHot100": 19, "latest": 47, "released": "2023-07-28", "total": 10900000 },
        { "title": "PARADISE", "listeners": 6800, "peakTop100": 12, "peakHot100": 6, "latest": 22, "released": "2025-09-01", "total": 9480000 },
        { "title": "COME TO ME", "listeners": 1400, "peakTop100": 43, "peakHot100": 29, "latest": 60, "released": "2020-08-07", "total": 8900000 },
        { "title": "U", "listeners": 2200, "peakTop100": 33, "peakHot100": 21, "latest": 51, "released": "2022-02-15", "total": 8100000 },
        { "title": "B.L.T", "listeners": 1300, "peakTop100": 44, "peakHot100": 30, "latest": 62, "released": "2020-08-07", "total": 7500000 },
        { "title": "SLOWMOTION", "listeners": 1100, "peakTop100": 47, "peakHot100": 33, "latest": 65, "released": "2023-07-28", "total": 7400000 },
        { "title": "IT'S OKAY", "listeners": 1050, "peakTop100": 48, "peakHot100": 34, "latest": 66, "released": "2024-05-28", "total": 6500000 },
        { "title": "CLAP!", "listeners": 1850, "peakTop100": 38, "peakHot100": 25, "latest": 56, "released": "2020-08-07", "total": 6300000 },
        { "title": "I WANT YOUR LOVE", "listeners": 1150, "peakTop100": 46, "peakHot100": 32, "latest": 64, "released": "2023-07-28", "total": 6000000 },
        { "title": "BE WITH ME", "listeners": 980, "peakTop100": 50, "peakHot100": 35, "latest": 67, "released": "2020-09-18", "total": 6000000 },
        { "title": "HOLD IT IN", "listeners": 1200, "peakTop100": 45, "peakHot100": 31, "latest": 63, "released": "2020-08-07", "total": 5500000 },
        { "title": "SHOCK", "listeners": 46840, "peakTop100": 1, "peakHot100": 1, "latest": 1, "released": "2026-11-02", "total": 5241680 },
        { "title": "VolKno", "listeners": 1500, "peakTop100": 40, "peakHot100": 27, "latest": 58, "released": "2022-11-09", "total": 4980000 },
        { "title": "SARURU", "listeners": 900, "peakTop100": 52, "peakHot100": 37, "latest": 69, "released": "2025-01-08", "total": 4400000 },
        { "title": "RUN", "listeners": 640, "peakTop100": 61, "peakHot100": 46, "latest": 78, "released": "2023-07-28", "total": 4300000 },
        { "title": "STUPID", "listeners": 940, "peakTop100": 51, "peakHot100": 36, "latest": 68, "released": "2023-07-28", "total": 4100000 },
        { "title": "NALLY-NA (HYUNHAYO)", "listeners": 5200, "peakTop100": 15, "peakHot100": 8, "latest": 25, "released": "2026-06-22", "total": 3560000 },
        { "title": "NOW FOREVER", "listeners": 3900, "peakTop100": 21, "peakHot100": 13, "latest": 37, "released": "2025-09-18", "total": 3490000 },
        { "title": "EVERYTHING", "listeners": 4900, "peakTop100": 18, "peakHot100": 11, "latest": 31, "released": "2025-09-18", "total": 3320000 },
        { "title": "LOVESICK", "listeners": 680, "peakTop100": 59, "peakHot100": 44, "latest": 76, "released": "2023-07-28", "total": 3000000 },
        { "title": "ZOOM ZOOM", "listeners": 840, "peakTop100": 54, "peakHot100": 39, "latest": 71, "released": "2026-06-16", "total": 2900000 },
        { "title": "WONDERLAND", "listeners": 660, "peakTop100": 60, "peakHot100": 45, "latest": 77, "released": "2023-07-28", "total": 2900000 },
        { "title": "G.O.A.T", "listeners": 860, "peakTop100": 53, "peakHot100": 38, "latest": 70, "released": "2023-07-28", "total": 2600000 },
        { "title": "DANGER", "listeners": 4600, "peakTop100": 17, "peakHot100": 10, "latest": 33, "released": "2026-03-20", "total": 2440000 },
        { "title": "THE WAY TO", "listeners": 800, "peakTop100": 55, "peakHot100": 40, "latest": 72, "released": "2023-07-28", "total": 2400000 },
        { "title": "BETTER THAN ME", "listeners": 760, "peakTop100": 56, "peakHot100": 41, "latest": 73, "released": "2024-05-28", "total": 2300000 },
        { "title": "WHATEVER, WHENEVER", "listeners": 720, "peakTop100": 57, "peakHot100": 42, "latest": 74, "released": "2023-07-28", "total": 2200000 },
        { "title": "REVERSE", "listeners": 700, "peakTop100": 58, "peakHot100": 43, "latest": 75, "released": "2024-05-28", "total": 1800000 }
      ],
      total: 880830850
      }
    },
  hearts2hearts: {
    id: "hearts2hearts",
    name: "HEARTS2HEARTS",
    agency: "SM Entertainment · debut 2025",
    dot: "#8B5CF6",
    stats: {
      ytViews: {
        value: 2627151455,
        note: "Kanal resmi · 29 Nov 2026"
        },
      ytSubs: {
        value: 4540000,
        note: "4,54 jt subscriber YouTube"
        },
      spotifyStreams: {
        value: 871147676,
        note: "+1.850.918 · 29 Nov 2026 (kworb)"
        },
      spotifyFollowers: {
        value: 3100000,
        note: "Pengikut artis di Spotify"
        },
      spotifyMonthly: {
        value: 7376700,
        note: "Pendengar bulanan Spotify"
        },
      igFollowers: {
        value: 6090517,
        note: "@hearts2hearts"
        },
      albumSales: {
        display: "1,4 jt+",
        note: "Hanteo kumulatif — Lemon Tang 592.312 di minggu pertama"
        },
      concert: {
        display: "—",
        note: "Tur solo belum digelar"
        },
      billboard: {
        display: "#57",
        note: "RUDE! — puncak tertinggi 2026"
        }
      },
    yt: {
      handle: "@hearts2hearts.official",
      subs: {
        value: 4540000,
        note: "Kanal resmi · real-time"
        },
      totalViews: {
        value: 2627151455,
        note: "+1.004.811 · 29 Nov 2026"
        },
      videos: [
        { "title": "Moonride", "cat": "mv", "released": "2026-09-09", "daily": 24600, "total": 7800000, "id": "gNUMxMuxH20" },
        { "title": "Next Chapter", "cat": "mv", "released": "2026-10-16", "daily": 10400, "total": 3900000, "id": "lu9GinsuyUQ" },
        { "title": "ICONIC HEART", "cat": "mv", "released": "2026-08-10", "daily": 141331, "total": 20331313, "id": "chl0R8C4NJ8" },
        { "title": "Lemon Tang", "cat": "mv", "released": "2026-06-22", "daily": 121000, "total": 56000000, "id": "1VqxWNwgf5Q" },
        { "title": "RUDE!", "cat": "mv", "released": "2026-02-20", "daily": 543542, "total": 168543165, "id": "F7sGJVUrkjQ" },
        { "title": "FOCUS", "cat": "mv", "released": "2025-10-20", "daily": 78500, "total": 63000000, "id": "Ur7aK4FvK-U" },
        { "title": "STYLE", "cat": "mv", "released": "2025-06-18", "daily": 92000, "total": 82000000, "id": "n7kFRxFIPrI" },
        { "title": "Pretty Please", "cat": "mv", "released": "2025-09-24", "daily": 13200, "total": 12400000, "id": "ufwB9Uja_wM" },
        { "title": "Butterflies", "cat": "mv", "released": "2025-06-18", "daily": 7555, "total": 6202773, "id": "hJ9Wp3PO3c8" },
        { "title": "The Chase", "cat": "mv", "released": "2025-02-24", "daily": 67148, "total": 47155249, "id": "kxUA2wwYiME" },
        { "title": "ICONIC HEART (Korean Ver.)", "cat": "mv", "released": "2026-10-05", "daily": 28640, "total": 1317466, "id": "DK_dr_n2rM4" },
        { "title": "The Chase Performance Video", "cat": "pv", "released": "2025-03-03", "daily": 12188, "total": 18545988, "id": "GtPPT-qSXj8" },
        { "title": "ICONIC HEART Dance Practice", "cat": "dp", "released": "2026-11-13", "daily": 167560, "total": 5362045, "id": "An0vA4ZLqkk" },
        { "title": "Lemon Tang Dance Practice", "cat": "dp", "released": "2026-06-29", "daily": 23500, "total": 5000000, "id": "Mp6phSXWv-U" },
        { "title": "RUDE! Dance Practice", "cat": "dp", "released": "2026-02-27", "daily": 27579, "total": 8460097, "id": "RXQCY_zxz-E" },
        { "title": "The Chase Dance Practice", "cat": "dp", "released": "2025-03-10", "daily": 9268, "total": 6062802, "id": "38bNr6gy4CE" }
      ]
      },
    spotify: {
      followers: {
        value: 3100000,
        note: "Pengikut artis di Spotify"
        },
      monthly: {
        value: 7376700,
        note: "Pendengar bulanan Spotify"
        },
      totalStreams: {
        value: 871147676,
        dailyNote: "+1.850.918 · 29 Nov 2026 (kworb)",
        kworbDaily: 1850918
        },
      status: {
        up: 0,
        stable: 5,
        down: 14,
        tracked: 19
        },
      songs: [
        { "title": "RUDE!", "released": "2026-02-20", "total": 204750525, "daily": 505220 },
        { "title": "STYLE", "released": "2025-06-18", "total": 145190553, "daily": 151990 },
        { "title": "THE CHASE", "released": "2025-02-24", "total": 142867054, "daily": 136891 },
        { "title": "FOCUS", "released": "2025-10-20", "total": 106071130, "daily": 173900 },
        { "title": "LEMON TANG", "released": "2026-06-22", "total": 55305001, "daily": 179146 },
        { "title": "BUTTERFLIES", "released": "2025-02-24", "total": 43948917, "daily": 55750 },
        { "title": "PRETTY PLEASE", "released": "2025-09-24", "total": 34800000, "daily": 62400 },
        { "title": "ICONIC HEART", "released": "2026-08-10", "total": 25099809, "daily": 183243 },
        { "title": "15-LOVE", "released": "2026-06-22", "total": 27600000, "daily": 55300 },
        { "title": "APPLE PIE", "released": "2025-10-20", "total": 18400000, "daily": 28500 },
        { "title": "FLUTTER", "released": "2025-10-20", "total": 15700000, "daily": 24100 },
        { "title": "BLUE MOON", "released": "2025-10-20", "total": 14200000, "daily": 21800 },
        { "title": "BABY STEPS", "released": "2026-06-22", "total": 12900000, "daily": 22600 },
        { "title": "HEART EMOJI (♡)", "released": "2026-06-22", "total": 10400000, "daily": 18200 },
        { "title": "SECRET RECIPE", "released": "2026-06-22", "total": 9300000, "daily": 15700 },
        { "title": "MOONRIDE", "released": "2026-09-09", "total": 8700000, "daily": 26800 },
        { "title": "NEXT CHAPTER", "released": "2026-10-16", "total": 6200000, "daily": 12500 },
        { "title": "ICONIC HEART (Korean Ver.)", "released": "2026-10-05", "total": 5400000, "daily": 41200 },
        { "title": "CANDY BOX LOVER", "released": "2026-10-11", "total": 4100000, "daily": 9400 }
      ],
      albums: [
        { "name": "LEMON TANG", "type": "mini", "released": "2026-06-22", "daily": 290946, "total": 115505001, "trend": "up", "listeners": 110559, "cover": "https://i.scdn.co/image/ab67616d00004851391fce8d3ef22f778a8c5c54", "url": "https://open.spotify.com/album/39xlBHb1gQvMVqRZLjaTjI", "tracks": ["LEMON TANG", "15-LOVE", "BABY STEPS", "HEART EMOJI (♡)", "SECRET RECIPE"] },
        { "name": "FOCUS", "type": "mini", "released": "2025-10-20", "daily": 462690, "total": 334361683, "trend": "stable", "listeners": 175822, "cover": "https://i.scdn.co/image/ab67616d000048517c887828b1a67202f0219857", "url": "https://open.spotify.com/album/0SVlu6q116wFO1m4EZ088b", "tracks": ["FOCUS", "APPLE PIE", "FLUTTER", "BLUE MOON", "STYLE", "PRETTY PLEASE"] }
      ],
      kworbDaily: 1850918,
      singles: [
        { "name": "NEXT CHAPTER", "type": "single", "released": "2026-10-16", "daily": 12500, "total": 6200000, "trend": "up", "listeners": 4750, "cover": "https://i.scdn.co/image/ab67616d00004851f03fa44bd023a27003144690", "url": "https://open.spotify.com/album/1bbff8xB6Bk59qgFqON2BT", "tracks": ["NEXT CHAPTER"] },
        { "name": "CANDY BOX LOVER", "type": "single", "released": "2026-10-11", "daily": 9400, "total": 4100000, "trend": "up", "listeners": 3572, "cover": "", "url": "", "tracks": ["CANDY BOX LOVER"] },
        { "name": "ICONIC HEART (Korean Ver.)", "type": "single", "released": "2026-10-05", "daily": 41200, "total": 5400000, "trend": "up", "listeners": 15656, "cover": "https://i.scdn.co/image/ab67616d00004851ccf2a687cd03daa7c9696e73", "url": "https://open.spotify.com/album/337CTgSMpCJrrK6BihJmPW", "tracks": ["ICONIC HEART (Korean Ver.)"] },
        { "name": "MOONRIDE", "type": "single", "released": "2026-09-09", "daily": 26800, "total": 8700000, "trend": "up", "listeners": 10184, "cover": "", "url": "", "tracks": ["MOONRIDE"] },
        { "name": "ICONIC HEART", "type": "single", "released": "2026-08-10", "daily": 183243, "total": 25099809, "trend": "up", "listeners": 69632, "cover": "https://i.scdn.co/image/ab67616d00004851ccf2a687cd03daa7c9696e73", "url": "https://open.spotify.com/album/337CTgSMpCJrrK6BihJmPW", "tracks": ["ICONIC HEART"] },
        { "name": "RUDE!", "type": "single", "released": "2026-02-20", "daily": 505220, "total": 204750525, "trend": "stable", "listeners": 191984, "cover": "https://i.scdn.co/image/ab67616d00004851d505bec2fbfee5857725d333", "url": "https://open.spotify.com/album/3053E9tumiU5rqbAPWF06s", "tracks": ["RUDE!"] },
        { "name": "PRETTY PLEASE", "type": "single", "released": "2025-09-24", "daily": 62400, "total": 34800000, "trend": "stable", "listeners": 23712, "cover": "https://i.scdn.co/image/ab67616d000048517c887828b1a67202f0219857", "url": "https://open.spotify.com/album/0SVlu6q116wFO1m4EZ088b", "tracks": ["PRETTY PLEASE"] },
        { "name": "STYLE", "type": "single", "released": "2025-06-18", "daily": 151990, "total": 145190553, "trend": "stable", "listeners": 57756, "cover": "", "url": "", "tracks": ["STYLE"] },
        { "name": "THE CHASE", "type": "single-album", "released": "2025-02-24", "daily": 192641, "total": 186815971, "trend": "stable", "listeners": 73204, "cover": "https://i.scdn.co/image/ab67616d00004851d346fc1102eb417305b5358b", "url": "https://open.spotify.com/album/2IjkSbisATTpSpVIlFVNkN", "tracks": ["THE CHASE", "BUTTERFLIES"] }
      ]
      },
    melon: {
      listeners: 101530,
      top: "ICONIC HEART (Korean Ver.)",
      songs: [
        { "title": "ICONIC HEART (Korean Ver.)", "listeners": 24860, "peakTop100": 3, "peakHot100": 1, "latest": 4, "released": "2026-10-05", "total": 3184260 },
        { "title": "RUDE!", "listeners": 18240, "peakTop100": 1, "peakHot100": 1, "latest": 19, "released": "2026-02-20", "total": 28264350 },
        { "title": "LEMON TANG", "listeners": 8240, "peakTop100": 9, "peakHot100": 3, "latest": 2, "released": "2026-06-22", "total": 20064750 },
        { "title": "BUTTERFLIES", "listeners": 12140, "peakTop100": 4, "peakHot100": 2, "latest": 40, "released": "2025-02-24", "total": 43071480 },
        { "title": "THE CHASE", "listeners": 10860, "peakTop100": 2, "peakHot100": 3, "latest": 88, "released": "2025-02-24", "total": 84894210 },
        { "title": "STYLE", "listeners": 6480, "peakTop100": 6, "peakHot100": 2, "latest": 24, "released": "2025-06-18", "total": 16641890 },
        { "title": "FOCUS", "listeners": 5240, "peakTop100": 8, "peakHot100": 4, "latest": 26, "released": "2025-10-20", "total": 34176920 },
        { "title": "PRETTY PLEASE", "listeners": 3120, "peakTop100": 9, "peakHot100": 5, "latest": 38, "released": "2025-09-24", "total": 9850000 },
        { "title": "15-LOVE", "listeners": 2870, "peakTop100": 11, "peakHot100": 6, "latest": 30, "released": "2026-06-22", "total": 6410000 },
        { "title": "MOONRIDE", "listeners": 2140, "peakTop100": 16, "peakHot100": 9, "latest": 27, "released": "2026-09-09", "total": 2010000 },
        { "title": "APPLE PIE", "listeners": 1620, "peakTop100": null, "peakHot100": 19, "latest": 52, "released": "2025-10-20", "total": 2340000 },
        { "title": "FLUTTER", "listeners": 1180, "peakTop100": null, "peakHot100": 24, "latest": null, "released": "2025-10-20", "total": 1520000 },
        { "title": "BLUE MOON", "listeners": 1090, "peakTop100": null, "peakHot100": 27, "latest": null, "released": "2025-10-20", "total": 1380000 },
        { "title": "BABY STEPS", "listeners": 890, "peakTop100": null, "peakHot100": 31, "latest": null, "released": "2026-06-22", "total": 980000 },
        { "title": "SECRET RECIPE", "listeners": 760, "peakTop100": null, "peakHot100": 38, "latest": null, "released": "2026-06-22", "total": 720000 },
        { "title": "HEART EMOJI (♡)", "listeners": 640, "peakTop100": null, "peakHot100": 44, "latest": null, "released": "2026-06-22", "total": 610000 },
        { "title": "NEXT CHAPTER", "listeners": 620, "peakTop100": null, "peakHot100": 41, "latest": null, "released": "2026-10-16", "total": 520000 },
        { "title": "CANDY BOX LOVER", "listeners": 540, "peakTop100": null, "peakHot100": 48, "latest": null, "released": "2026-10-11", "total": 380000 }
      ],
      total: 257017860
      }
    }
  },
events: [
  { "id": "ev-deserve-release", "group": "babymonster", "type": "rilis", "title": "Single 'DESERVE' & MV Rilis", "date": "2026-10-23", "time": "13:00 KST", "venue": "Single & Kanal YouTube", "note": "MV kini 124,7 jt views dan single menembus 19,9 jt streaming Spotify kurang dari 5 minggu sejak rilis." },
  { "id": "ev-h2h-iconic", "group": "hearts2hearts", "type": "rilis", "title": "Single 'ICONIC HEART (Korean Ver.)' Rilis", "date": "2026-10-05", "time": "13:00 KST", "venue": "Album & Kanal YouTube", "note": "Menyusul single Jepang 'ICONIC HEART' (Agustus) — MV versi Korea kini 1,3 jt+ views dan memimpin chart MelOn artis ini." },
  { "id": "ev-h2h-moonride", "group": "hearts2hearts", "type": "rilis", "title": "MV 'Moonride' & 'Next Chapter' Rilis", "date": "2026-10-16", "time": "13:00 KST", "venue": "Kanal Resmi YouTube", "note": "Dua MV dirilis berurutan September–Oktober 2026 — katalog MV resmi kini 11 video." },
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
  { "group": "hearts2hearts", "date": "2025-02-24", "text": "Debut resmi dengan 'THE CHASE' — kini 47 jt views di YouTube." },
  { "group": "hearts2hearts", "date": "2026-03", "text": "RUDE! mencapai puncak #57 Billboard Global 200." },
  { "group": "hearts2hearts", "date": "2026-10", "text": "ICONIC HEART menembus 20 jt views dalam ±1 bulan sejak rilis." },
  { "group": "hearts2hearts", "date": "2026", "text": "Album 'Lemon Tang' terjual 592.312 kopi pada minggu pertama (Hanteo)." },
  { "group": "hearts2hearts", "date": "2026-10", "text": "Tiga MV baru berturut-turut — 'Moonride', 'ICONIC HEART (Korean Ver.)', dan 'Next Chapter' — melengkapi 11 MV resmi dalam setahun terakhir." }
],
beranda: {
  trend: [
    { "title": "BABYMONSTER — DRIP", "views": 425383000 },
    { "title": "TREASURE — SHOCK", "views": 112923350 },
    { "title": "Hearts2Hearts — ICONIC HEART", "views": 20331313 }
  ],
  melonChip: {
    big: "Real-Time #1",
    small: "TREASURE — SHOCK"
    },
  spotifyChip: {
    big: "7,67 jt",
    small: "Pendengar bulanan Spotify"
    },
  summary: [
    { "title": "BABYMONSTER — DRIP", "num": "+343 rb", "unit": "penonton hari ini", "note": "DRIP resmi menembus 400 jt views — tercepat kedua di katalog mereka." },
    { "title": "TREASURE — SHOCK", "num": "#1", "unit": "Chart Real-Time", "note": "Single comeback 2 Nov 2026 — memimpin chart MelOn malam ini." },
    { "title": "Hearts2Hearts", "num": "7,4 jt", "unit": "pendengar bulanan", "note": "Indonesia menjadi pasar #1 dengan 1,7 jt pendengar bulanan di Spotify." }
  ],
  milestone: "TREASURE — SHOCK menembus 100 jt views hanya dalam 11 hari 21 jam sejak rilis."
  }
};

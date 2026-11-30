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
     - Spotify : katalog lagu resmi dari situs sebelumnya — BABYMONSTER 39
                 lagu (26 + 13 versi Jepang), TREASURE katalog lengkap,
                 HEARTS2HEARTS 19 lagu (diskografi penuh). Lagu baru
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
        stable: 21,
        down: 15,
        tracked: 39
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
        { "name": "2025 BABYMONSTER 1st WORLD TOUR <HELLO MONSTERS> IN JAPAN ～2025.04.13 K-ARENA YOKOHAMA～", "type": "live", "released": "2025-09-14", "daily": 7916, "total": 2483332, "trend": "stable", "listeners": 3008, "cover": "https://i.scdn.co/image/ab67616d00001e0207403808f4f3ad27598681f0", "url": "https://open.spotify.com/album/1HpYnZeul7WTVb7nl20pET", "tracks": ["CLAP YOUR HANDS ～ Go Away"] },
        { "name": "DRIP", "type": "full", "released": "2024-11-01", "daily": 777183, "total": 978166392, "trend": "stable", "listeners": 295330, "cover": "https://i.scdn.co/image/ab67616d00001e02119800c5fc88785ee3ed1524", "url": "https://open.spotify.com/album/6Lp82GTJXzgtIopT0g7N7k", "tracks": ["DRIP", "CLIK CLAK", "LOVE IN MY HEART", "BILLIONAIRE", "REALLY LIKE YOU", "WOKE UP IN TOKYO", "LOVE, MAYBE", "FOREVER"] },
        { "name": "BABYMONS7ER", "type": "mini", "released": "2024-04-01", "daily": 580911, "total": 976558002, "trend": "stable", "listeners": 220746, "cover": "https://i.scdn.co/image/ab67616d00001e024f6afc385052250c766a5683", "url": "https://open.spotify.com/album/0eSbsl3j8jz96LC2NCLPc4", "tracks": ["SHEESH", "LIKE THAT", "MONSTERS", "GHOST", "STUCK IN THE MIDDLE", "BATTER UP", "DREAM"] }
      ],
      singles: [
        { "name": "DESERVE", "type": "single", "released": "2026-10-23", "daily": 360543, "total": 19906123, "trend": "up", "listeners": 137006, "cover": "https://i.scdn.co/image/ab67616d00001e0229c909f6216434515f2ab438", "url": "https://open.spotify.com/album/7Aj6krHADdqO0MQaYejME0", "tracks": ["DESERVE"] },
        { "name": "SUGAR HONEY ICE TEA", "type": "single", "released": "2026-06-08", "daily": 176811, "total": 52655749, "trend": "up", "listeners": 67188, "cover": "https://i.scdn.co/image/ab67616d00001e02365e11a819dd404520d288e1", "url": "https://open.spotify.com/album/2KiMyHuf4NDqnM7GhGysBC", "tracks": ["SUGAR HONEY ICE TEA"] },
        { "name": "HOT SAUCE", "type": "single", "released": "2025-07-01", "daily": 84346, "total": 87336261, "trend": "stable", "listeners": 32051, "cover": "https://i.scdn.co/image/ab67616d00001e02d7b5a82f0fd5d67ddea78193", "url": "https://open.spotify.com/album/5kTDyVVuvyPJZX1MlXiBvW", "tracks": ["HOT SAUCE"] },
        { "name": "FOREVER", "type": "single", "released": "2024-07-01", "daily": 139060, "total": 243820936, "trend": "stable", "listeners": 52843, "cover": "https://i.scdn.co/image/ab67616d00001e02da2028348097f05b50319402", "url": "https://open.spotify.com/album/0OY9cZ5lO1htGmLYC4eX4B", "tracks": ["FOREVER"] },
        { "name": "STUCK IN THE MIDDLE", "type": "single", "released": "2024-02-01", "daily": 67033, "total": 109967461, "trend": "down", "listeners": 25473, "cover": "", "url": "", "tracks": ["STUCK IN THE MIDDLE"] },
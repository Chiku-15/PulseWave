/* =====================================================================
   PULSEWAVE — DATA ACARA & JADWAL MUSIM 2027 (data-events.js)
   =====================================================================
   Berisi: BIG_EVENTS (acara penghargaan & festival besar), CARD_KEYS +
   EV_COLORS (grid kartu Events), STAGES + COLLABS (Stage Chart),
   RELEASES (kalender acara musim di Charts) dan TOURS (jadwal tur).

   CARA UPDATE: cukup ubah file ini. Setiap acara/artis memanggil `key`
   atau `name` artis yang WAJIB sama dengan `name` di data-artists.js.

   MUSIM 2027 (Grand Launch 1 Jan 2027) — acara pembuka tahun yang
   PASTI: 1 Jan Pembukaan Musim 2027 & PWMA 2027 · 3 Jan Penutupan
   Voting Most Popular Artist GDA 2027 (CHOEAEDOL) · 9–10 Jan 41st
   Golden Disc Awards di Vietnam Exposition Center (VEC), Hanoi.
   Angka views klip panggung = 0 (status awal bersih, tanpa angka demo).
   ===================================================================== */

/* ---------- 1) DATA ACARA PENGHARGAAAN & FESTIVAL BESAR (2026–2027) ----------
   Urutan kronologis: MAMA (selesai) → SBS 24–25 Des (terdekat → hero)
   → MMA 26 Des → Grand Launch 1 Jan → Tutup Voting GDA 3 Jan
   → GDA 9–10 Jan (Hanoi) → SMA 18 Jan → HMA 13 Feb → Coachella 16–18 Apr
   → MAMA Nov 2027. */
var BIG_EVENTS = [
  { key: "mama2026",      name: "MAMA Awards 2026",           short: "MAMA 2026",   date: "2026-11-28", dateEnd: "2026-11-29", time: "17.00 KST", dt: "2026-11-28T17:00:00+09:00", venue: "Kyocera Dome Osaka",           city: "Osaka, Jepang",          channel: "Mnet K-POP",          lineup: ["BLACKPINK","aespa","BABYMONSTER","SEVENTEEN","Stray Kids","G-DRAGON","JENNIE","LISA","ROSÉ","NewJeans","LE SSERAFIM","TREASURE","BIGBANG","CL","Hearts2Hearts"] },
  { key: "sbs2026",       name: "SBS Gayo Daejeon 2026",      short: "SBS 2026",    date: "2026-12-24", dateEnd: "2026-12-25", time: "16.30 KST", dt: "2026-12-24T16:30:00+09:00", venue: "KINTEX Exhibition Center 1",   city: "Ilsan (Goyang), Korea Selatan", channel: "SBS K-POP",    mc: "Day 1: Yeonjun, An Yu-jin & Sungchan · Day 2: JISOO, Woonhak & Shinyu", lineup: ["BoA","U-KNOW","NAYEON","NCT 127","MIYEON & MINNIE","TOMORROW X TOGETHER","Yeonjun","ENHYPEN","IVE","NMIXX","&TEAM","xikers","RIIZE","NCT WISH","RESCENE","NEXZ","izna","KickFlip","Hearts2Hearts","Baby DONT Cry","XngHan&Xoul","IDID","SHINee","CL","T-ARA","JISOO","Stray Kids","Soyeon","ATEEZ","ITZY","TREASURE","BOYNEXTDOOR","ZEROBASEONE","TWS","BABYMONSTER","MEOVV","KiiiKiii","ALLDAY PROJECT","CORTIS","ALPHA DRIVE ONE","AND2BLE","EVAN","TUIDE","A2O SOUL","A2O LITE"] },
  { key: "mma2026",       name: "Melon Music Awards 2026",    short: "MMA 2026",    date: "2026-12-26", time: "18.00 KST", dt: "2026-12-26T18:00:00+09:00", venue: "Gocheok Sky Dome",             city: "Seoul, Korea Selatan",   channel: "Melon Music Awards",  lineup: ["aespa","BABYMONSTER","SEVENTEEN","Stray Kids","NewJeans","TREASURE","LE SSERAFIM"] },
  { key: "launch2027",    name: "Pembukaan Musim 2027 PulseWave & PWMA 2027", short: "Grand Launch", date: "2027-01-01", time: "00.00 WIB", dt: "2027-01-01T00:00:00+07:00", venue: "PulseWave (Online)",      city: "Seluruh Dunia",          channel: "PulseWave",           lineup: [] },
  { key: "gdavote2027",   name: "Penutupan Voting GDA 2027 Most Popular Artist (CHOEAEDOL)", short: "Vote GDA 2027", date: "2027-01-03", time: "23.59 WIB", dt: "2027-01-03T23:59:00+07:00", venue: "Voting CHOEAEDOL (Online)", city: "Seluruh Dunia",     channel: "CHOEAEDOL",           lineup: [] },
  { key: "gda2027",       name: "41st Golden Disc Awards (GDA 2027)", short: "GDA 2027", date: "2027-01-09", dateEnd: "2027-01-10", time: "17.30 ICT", dt: "2027-01-09T17:30:00+07:00", venue: "Vietnam Exposition Center (VEC)", city: "Hanoi, Vietnam",  channel: "Golden Disc Awards",  mc: "Sung Si-kyung & Mun Ka-young", lineup: ["BTS","BLACKPINK","SEVENTEEN","aespa","Stray Kids","NewJeans","IVE","LE SSERAFIM","BABYMONSTER","ILLIT","RIIZE","TREASURE","TWS","BOYNEXTDOOR","NCT WISH","PLAVE","KiiiKiii","CORTIS","Hearts2Hearts","fromis_9"] },
  { key: "sma2027",       name: "Seoul Music Awards 2027",    short: "SMA 2027",    date: "2027-01-18", time: "18.00 KST", dt: "2027-01-18T18:00:00+09:00", venue: "Kyung Hee Grand Peace Palace", city: "Seoul, Korea Selatan",   channel: "Seoul Music Awards",  lineup: ["TREASURE","Hearts2Hearts","BABYMONSTER","aespa"] },
  { key: "hma2027",       name: "Hanteo Music Awards 2027",   short: "HMA 2027",    date: "2027-02-13", time: "18.00 KST", dt: "2027-02-13T18:00:00+09:00", venue: "KINTEX Hall",                  city: "Seoul, Korea Selatan",   channel: "Hanteo Music Awards", lineup: ["BTS","Stray Kids","NewJeans"] },
  { key: "coachella2027", name: "Coachella 2027",             short: "Coachella",   date: "2027-04-16", dateEnd: "2027-04-18", time: "23.30 PDT", dt: "2027-04-16T23:30:00-07:00", venue: "Empire Polo Club",        city: "Indio, California, AS",  channel: "Coachella",           lineup: ["BLACKPINK","ROSÉ","aespa","Stray Kids","NewJeans"] },
  { key: "mama2027",      name: "MAMA Awards 2027",           short: "MAMA 2027",   date: "2027-11-28", time: "17.00 JST", dt: "2027-11-28T17:00:00+09:00", venue: "Kyocera Dome",                 city: "Osaka, Jepang",          channel: "Mnet K-POP",          lineup: ["BLACKPINK","SEVENTEEN","aespa"] }
];
/* Urutan kartu pada grid — 5 acara awards & festival 2026–2027
   (Grand Launch & Penutupan Voting tampil di strip hitung mundur &
   kalender Musim, bukan grid Stage Chart). */
var CARD_KEYS = ["mama2026","sbs2026","mma2026","gda2027","coachella2027"];
/* Warna identitas tiap acara (kartu, badge status & aksen detail) */
var EV_COLORS = {
  mama2026: "#FF4E9B", sbs2026: "#0EA5E9", mma2026: "#00C549",
  gda2027: "#F59E0B",  coachella2027: "#FB7185",
  launch2027: "#7C3AED", gdavote2027: "#EC4899",
  sma2027: "#8B5CF6",  hma2027: "#22D3EE", mama2027: "#EC4899"
};

/* ---------- 2) DATA STAGE CHART (live stage — hanya acara yang sudah Selesai) ----------
   ev    = key acara (BIG_EVENTS) · day = 1/2 · ord = urutan tampil
           (1 = Tampil Pertama, angka terbesar mendekati Penutup Acara)
   role  = sesi panggung · theme = judul tema panggung
   songs = setlist lagu berurutan
   vids  = daftar klip video resmi: k = jenis badge (Full stage, Fancam,
           Stage Cut, 4K Multi Cam, Reply Cam, Encore) · t = judul klip ·
           dur = durasi · v = views per video (Musim 2027: 0 — bersih).
   Total akumulasi views & jumlah klip dihitung otomatis dari vids. */
var STAGES = [
  { ev: "mama2026", artist: "BLACKPINK",   day: 2, ord: 9, role: "Closing Stage",  date: "2026-11-29", theme: "Fireworks Finale — Pink Dominion",
    songs: ["Intro: Kill This Love Fanfare", "JUMP", "PINK VENOM (Fireworks Ver.)"],
    vids: [
      { k: "Full Stage",   t: "BLACKPINK — JUMP + PINK VENOM | Full Stage @ MAMA Awards 2026", dur: "12:48", v: 0 },
      { k: "4K Multi Cam", t: "BLACKPINK Closing Stage 4K Multi Cam | MAMA Awards 2026",       dur: "12:52", v: 0 },
      { k: "Fancam",       t: "LISA Fancam — PINK VENOM @ MAMA Awards 2026",                  dur: "3:42",  v: 0 },
      { k: "Fancam",       t: "JENNIE Fancam — JUMP @ MAMA Awards 2026",                      dur: "3:18",  v: 0 },
      { k: "Stage Cut",    t: "PINK VENOM Fireworks Moment | Stage Cut",                      dur: "1:56",  v: 0 },
      { k: "Encore",       t: "Encore Ceremony — BLACKPINK Finale @ MAMA 2026",               dur: "8:24",  v: 0 }
    ] },
  { ev: "mama2026", artist: "aespa",       day: 1, ord: 1, role: "Opening Stage",  date: "2026-11-28", theme: "Orchestral Overture — Synk Unleashed",
    songs: ["Supernova (Orchestral Intro)", "Whiplash", "Next Level"],
    vids: [
      { k: "Full Stage",   t: "aespa — Supernova + Whiplash | Full Stage Opening @ MAMA 2026", dur: "11:34", v: 0 },
      { k: "4K Multi Cam", t: "aespa Opening Stage 4K Multi Cam | MAMA Awards 2026",           dur: "11:40", v: 0 },
      { k: "Fancam",       t: "KARINA Fancam — Supernova @ MAMA Awards 2026",                  dur: "3:26",  v: 0 },
      { k: "Fancam",       t: "WINTER Fancam — Next Level @ MAMA Awards 2026",                 dur: "3:11",  v: 0 },
      { k: "Stage Cut",    t: "Supernova Orchestral Intro Moment | Stage Cut",                 dur: "1:48",  v: 0 }
    ] },
  { ev: "mama2026", artist: "BABYMONSTER", day: 1, ord: 3, role: "Main Stage",     date: "2026-11-28", theme: "Drip Ignition — Babymonster Rising",
    songs: ["Intro", "DRIP", "SHEESH"],
    vids: [
      { k: "Full Stage", t: "BABYMONSTER — Intro + DRIP + SHEESH | Full Stage @ MAMA 2026", dur: "9:57",  v: 0 },
      { k: "Fancam",     t: "AHYEON Fancam — DRIP @ MAMA Awards 2026",                      dur: "3:33",  v: 0 },
      { k: "Fancam",     t: "RUKA Fancam — SHEESH @ MAMA Awards 2026",                      dur: "3:05",  v: 0 },
      { k: "Stage Cut",  t: "DRIP Dance Break | Performance Cut",                           dur: "1:37",  v: 0 }
    ] },
  { ev: "mama2026", artist: "SEVENTEEN",   day: 2, ord: 4, role: "Special Unit",   date: "2026-11-29", theme: "Carat Symphony — 13 Voices Unity",
    songs: ["Super (13-Member Formation)", "Don't Wanna Cry", "VERY NICE"],
    vids: [
      { k: "Full Stage", t: "SEVENTEEN — Super + VERY NICE | Full Stage @ MAMA Awards 2026", dur: "12:06", v: 0 },
      { k: "4K Multi Cam", t: "SEVENTEEN Special Unit 4K — 13-Member Formation",             dur: "12:15", v: 0 },
      { k: "Fancam",     t: "HOSHI Fancam — Super @ MAMA Awards 2026",                       dur: "3:49",  v: 0 },
      { k: "Stage Cut",  t: "Don't Wanna Cry Unit Moment | Stage Cut",                       dur: "2:14",  v: 0 },
      { k: "Reply Cam",  t: "VERY NICE Encore — Audience Reply Cam",                         dur: "4:03",  v: 0 }
    ] },
  { ev: "mama2026", artist: "Stray Kids",  day: 2, ord: 3, role: "Band Session",   date: "2026-11-29", theme: "Rock Band Session — Maniac Unleashed",
    songs: ["MANIAC (Rock Band Ver.)", "S-Class", "God's Menu"],
    vids: [
      { k: "Full Stage", t: "Stray Kids — MANIAC (Rock Band Ver.) | Full Stage @ MAMA 2026", dur: "11:22", v: 0 },
      { k: "Fancam",     t: "FELIX Fancam — God's Menu @ MAMA Awards 2026",                  dur: "3:02",  v: 0 },
      { k: "Fancam",     t: "HAN Fancam — S-Class @ MAMA Awards 2026",                       dur: "2:58",  v: 0 },
      { k: "4K Multi Cam", t: "Stray Kids Band Session 4K Multi Cam | MAMA Awards 2026",     dur: "11:30", v: 0 }
    ] },
  { ev: "mama2026", artist: "G-DRAGON",    day: 1, ord: 7, role: "Comeback Stage", date: "2026-11-28", theme: "Comeback Anthem — Power Reimagined",
    songs: ["POWER", "HOME SWEET HOME", "BANG BANG BANG"],
    vids: [
      { k: "Full Stage", t: "G-DRAGON — POWER + BANG BANG BANG | Full Stage @ MAMA 2026",   dur: "10:44", v: 0 },
      { k: "4K Multi Cam", t: "G-DRAGON Comeback Stage 4K Multi Cam | MAMA Awards 2026",    dur: "10:51", v: 0 },
      { k: "Fancam",     t: "G-DRAGON Fancam — POWER @ MAMA Awards 2026",                   dur: "3:27",  v: 0 },
      { k: "Stage Cut",  t: "HOME SWEET HOME Moment | Stage Cut",                           dur: "1:44",  v: 0 },
      { k: "Encore",     t: "Encore — BANG BANG BANG Sing-Along @ MAMA 2026",               dur: "6:12",  v: 0 }
    ] },
  { ev: "mama2026", artist: "JENNIE",      day: 2, ord: 5, role: "Solo Stage",     date: "2026-11-29", theme: "Ruby Hour — Solo Spotlight",
    songs: ["MANTRA", "like JENNIE", "SOLO"],
    vids: [
      { k: "Full Stage", t: "JENNIE — MANTRA + like JENNIE | Full Stage @ MAMA Awards 2026", dur: "8:36",  v: 0 },
      { k: "Fancam",     t: "JENNIE Fancam — MANTRA @ MAMA Awards 2026",                    dur: "3:08",  v: 0 },
      { k: "Stage Cut",  t: "SOLO Finale Moment | Stage Cut",                               dur: "1:29",  v: 0 }
    ] },
  { ev: "mama2026", artist: "LISA",        day: 1, ord: 6, role: "Solo Stage",     date: "2026-11-28", theme: "Rockstar Night — Solo Spotlight",
    songs: ["ROCKSTAR", "Moonlit Floor", "NEW WOMAN"],
    vids: [
      { k: "Full Stage", t: "LISA — ROCKSTAR + NEW WOMAN | Full Stage @ MAMA Awards 2026",  dur: "8:52", v: 0 },
      { k: "Fancam",     t: "LISA Fancam — ROCKSTAR @ MAMA Awards 2026",                    dur: "3:15",  v: 0 },
      { k: "Stage Cut",  t: "Moonlit Floor Moment | Stage Cut",                             dur: "1:41",  v: 0 }
    ] },
  { ev: "mama2026", artist: "ROSÉ",        day: 2, ord: 6, role: "Golden Hour",    date: "2026-11-29", theme: "Golden Hour — Rosie Live Session",
    songs: ["APT.", "Number One Girl", "toxic till the end"],
    vids: [
      { k: "Full Stage", t: "ROSÉ — APT. + toxic till the end | Full Stage @ MAMA 2026",    dur: "9:04",  v: 0 },
      { k: "Fancam",     t: "ROSÉ Fancam — APT. @ MAMA Awards 2026",                        dur: "3:21",  v: 0 },
      { k: "Stage Cut",  t: "Number One Girl Ballad Moment | Stage Cut",                    dur: "2:02",  v: 0 }
    ] },
  { ev: "mama2026", artist: "NewJeans",    day: 1, ord: 5, role: "Remix Stage",    date: "2026-11-28", theme: "Y2K Rewind — Jersey Club Remix",
    songs: ["Supernatural (Jersey Club Remix)", "How Sweet", "Hype Boy"],
    vids: [
      { k: "Full Stage", t: "NewJeans — Supernatural (Remix) + Hype Boy | Full Stage @ MAMA 2026", dur: "9:18", v: 0 },
      { k: "4K Multi Cam", t: "NewJeans Remix Stage 4K Multi Cam | MAMA Awards 2026",       dur: "9:26",  v: 0 },
      { k: "Fancam",     t: "HAERIN Fancam — How Sweet @ MAMA Awards 2026",                 dur: "3:14",  v: 0 },
      { k: "Stage Cut",  t: "Supernatural Jersey Club Break | Stage Cut",                   dur: "1:33",  v: 0 }
    ] },
  { ev: "mama2026", artist: "LE SSERAFIM", day: 2, ord: 2, role: "Fire & Water",   date: "2026-11-29", theme: "Dual Element — Fire & Water Stage",
    songs: ["HOT (Fire & Water Stage)", "CRAZY", "ANTIFRAGILE"],
    vids: [
      { k: "Full Stage", t: "LE SSERAFIM — HOT + CRAZY | Full Stage Fire & Water @ MAMA 2026", dur: "9:41", v: 0 },
      { k: "Fancam",     t: "KIM CHAEWON Fancam — CRAZY @ MAMA Awards 2026",                dur: "3:09",  v: 0 },
      { k: "Stage Cut",  t: "ANTIFRAGILE Water Finale | Stage Cut",                         dur: "1:52",  v: 0 },
      { k: "4K Multi Cam", t: "LE SSERAFIM Fire & Water Stage 4K | MAMA Awards 2026",       dur: "9:47",  v: 0 }
    ] },
  { ev: "mama2026", artist: "TREASURE",    day: 1, ord: 4, role: "Fan Song Stage", date: "2026-11-28", theme: "Treasure Map — Fan Song Serenade",
    songs: ["HELLO", "BONA BONA", "I LOVE YOU"],
    vids: [
      { k: "Full Stage", t: "TREASURE — HELLO + I LOVE YOU | Full Stage @ MAMA Awards 2026", dur: "9:12", v: 0 },
      { k: "4K Multi Cam", t: "TREASURE Fan Song Stage 4K Multi Cam | MAMA Awards 2026",    dur: "9:20",  v: 0 },
      { k: "Fancam",     t: "HYUNSUK Fancam — BONA BONA @ MAMA Awards 2026",                dur: "3:04",  v: 0 }
    ] },
  { ev: "mama2026", artist: "Hearts2Hearts", day: 1, ord: 2, role: "Rookie Showcase", date: "2026-11-28", theme: "First Pulse — Rookie Showcase",
    songs: ["Intro : Hearts Open", "The Chase", "Bubblegum"],
    vids: [
      { k: "Full Stage",   t: "Hearts2Hearts — The Chase + Bubblegum | Rookie Showcase @ MAMA 2026", dur: "8:14", v: 0 },
      { k: "Fancam",       t: "CARMEN Fancam — Bubblegum @ MAMA Awards 2026",                        dur: "3:05", v: 0 },
      { k: "Stage Cut",    t: "Bubblegum Point Choreo | Stage Cut",                                  dur: "1:28", v: 0 },
      { k: "4K Multi Cam", t: "Hearts2Hearts Showcase 4K Multi Cam | MAMA Awards 2026",              dur: "8:20", v: 0 }
    ] },
  { ev: "mama2026", artist: "CL",          day: 2, ord: 1, role: "Solo Stage",      date: "2026-11-29", theme: "Queen Card — Solo Ignition",
    songs: ["MTBD", "HELLO BITCHES", "LIFTED"],
    vids: [
      { k: "Full Stage",   t: "CL — MTBD + HELLO BITCHES | Solo Stage @ MAMA Awards 2026", dur: "9:26", v: 0 },
      { k: "Fancam",       t: "CL Fancam — HELLO BITCHES @ MAMA Awards 2026",              dur: "3:12", v: 0 },
      { k: "Stage Cut",    t: "CL Dance Break Moment | Stage Cut",                         dur: "1:41", v: 0 },
      { k: "4K Multi Cam", t: "CL Solo Stage 4K Multi Cam | MAMA Awards 2026",             dur: "9:31", v: 0 }
    ] },
  { ev: "mama2026", artist: "BIGBANG",     day: 2, ord: 7, role: "Legend Reunion",  date: "2026-11-29", theme: "Crown Encore — Kings Return",
    songs: ["Still Life (Orchestral Intro)", "BANG BANG BANG", "HOME SWEET HOME"],
    vids: [
      { k: "Full Stage",   t: "BIGBANG — BANG BANG BANG + HOME SWEET HOME | Legend Stage @ MAMA 2026", dur: "11:52", v: 0 },
      { k: "Fancam",       t: "TAEYANG Fancam — HOME SWEET HOME @ MAMA Awards 2026",                   dur: "3:31",  v: 0 },
      { k: "4K Multi Cam", t: "BIGBANG Legend Stage 4K Multi Cam | MAMA Awards 2026",                  dur: "11:58", v: 0 },
      { k: "Stage Cut",    t: "Still Life Orchestral Moment | Stage Cut",                              dur: "1:58",  v: 0 }
    ] }
];
/* ---------- 3) DATA PANGGUNG KOLABORASI (stage spesial gabungan 2–3 artis) ----------
   Saat toggle "Sertakan Artis Kolaborasi" diaktifkan, total views &
   daftar penampilan tiap artis yang berkolaborasi ikut menambahkan
   panggung di bawah. artists = peserta kolaborasi · ord = urutan tampil.
   Views klip = 0 (status awal bersih Musim 2027). */
var COLLABS = [
  { ev: "mama2026", day: 1, date: "2026-11-28", ord: 8, role: "Special Collaboration",
    artists: ["aespa", "Hearts2Hearts"], theme: "Synk : Bubble Rush — SM Sisters Unite",
    songs: ["Supernova × Bubblegum Mashup", "Next Level (H2H Remix)", "Better Off Alone (Unit Ver.)"],
    vids: [
      { k: "Full Stage", t: "aespa × Hearts2Hearts — Synk : Bubble Rush | Collab Stage @ MAMA 2026", dur: "10:02", v: 0 },
      { k: "Stage Cut",  t: "Supernova × Bubblegum Mashup Moment | Stage Cut",                       dur: "1:47",  v: 0 },
      { k: "Fancam",     t: "KARINA & JIWOO Fancam — Better Off Alone @ MAMA Awards 2026",            dur: "3:18",  v: 0 }
    ] },
  { ev: "mama2026", day: 1, date: "2026-11-28", ord: 9, role: "Special Collaboration",
    artists: ["BABYMONSTER", "TREASURE"], theme: "YG Prism — Monster × Treasure",
    songs: ["DRIP × HELLO (Remix Bridge)", "Sticker (BABYMONSTER Ver.)", "BONA BONA Dance Break"],
    vids: [
      { k: "Full Stage",   t: "BABYMONSTER × TREASURE — YG Prism | Collab Stage @ MAMA Awards 2026", dur: "11:15", v: 0 },
      { k: "4K Multi Cam", t: "YG Prism Collab Stage 4K Multi Cam | MAMA Awards 2026",               dur: "11:22", v: 0 },
      { k: "Stage Cut",    t: "BONA BONA Dance Break Moment | Stage Cut",                            dur: "1:52",  v: 0 }
    ] },
  { ev: "mama2026", day: 2, date: "2026-11-29", ord: 8, role: "Special Collaboration",
    artists: ["G-DRAGON", "CL"], theme: "The Leaders — YG Dynasty Reunion",
    songs: ["THE LEADERS", "BANG BANG BANG (Unit Ver.)", "LIFTED (GD Remix)"],
    vids: [
      { k: "Full Stage", t: "G-DRAGON × CL — The Leaders Reunion | Collab Stage @ MAMA 2026", dur: "12:07", v: 0 },
      { k: "Fancam",     t: "G-DRAGON & CL Fancam — THE LEADERS @ MAMA Awards 2026",          dur: "3:44",  v: 0 },
      { k: "Stage Cut",  t: "LIFTED (GD Remix) Moment | Stage Cut",                           dur: "2:03",  v: 0 }
    ] }
];

/* ---------- 4) KALENDER ACARA & RILIS MUSIM (kartu Kalender di Charts) ----------
   date = YYYY-MM-DD · artist = penanggung jawab entri · type = kelas warna
   chip: t-album · t-mini · t-single · t-special · label & time bebas.
   Berisi acara pembuka Musim 2027 yang PASTI (tanpa jadwal comeback
   karangan — masukkan setelah diumumkan resmi oleh agensi). */
var RELEASES = [
  { date: "2027-01-01", artist: "PulseWave",  type: "t-special", label: "Grand Launch",    title: "Pembukaan Musim 2027 PulseWave & PWMA 2027",              time: "00.00 WIB" },
  { date: "2027-01-03", artist: "GDA 2027",   type: "t-single",  label: "Deadline Voting", title: "Penutupan Voting Most Popular Artist GDA 2027 (CHOEAEDOL)", time: "23.59 WIB" },
  { date: "2027-01-09", artist: "GDA 2027",   type: "t-special", label: "Awards Day 1",    title: "41st Golden Disc Awards — Vietnam Exposition Center, Hanoi", time: "17.30 WIB" },
  { date: "2027-01-10", artist: "GDA 2027",   type: "t-special", label: "Awards Day 2",    title: "41st Golden Disc Awards — Vietnam Exposition Center, Hanoi", time: "17.30 WIB" }
];

/* ---------- 5) JADWAL TUR DUNIA & KONSER MENDATANG ----------
   status: on = Tiket Dijual · soon = Segera Dijual · ann = Coming Soon ·
   out = Sold Out. Musim 2027 dibuka bersih — jadwal tur akan diisi
   setelah diumumkan resmi oleh agensi (tanpa jadwal karangan). */
var TOURS = [];

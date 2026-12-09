/* =====================================================================
   PULSEWAVE — DATA AWARDS & NOMINASI MUSIM 2027 (data-awards.js)
   =====================================================================
   Berisi: PRED_EVENTS (fitur Prediksi Piala Awards — satu-satunya
   penghasil poin), POOL (pool nominasi bersama Polling Tahunan/PWMA),
   CATS_DAE + CATS_BON (33 kategori final PWMA 2027), WEEK_QS +
   MONTH_QS (polling mingguan & bulanan).

   CARA UPDATE: cukup ubah file ini. Nominasi memanggil nama artis
   (artistId) yang WAJIB sama dengan `name` di data-artists.js agar
   Sistem Fokus Artis & pohon silsilah terhubung sempurna antar halaman.

   STATUS GDA 2027: Upcoming — belum ada pemenang (tanpa win/wins/demo),
   tebakan terbuka sampai 1 jam sebelum acara. Setelah malam
   penganugerahan, isi `win`/`wins` + `demo: true` untuk membuka
   penilaian & klaim poin.
   ===================================================================== */

/* ---------- ACARA PREDIKSI AWARDS 2027 ----------
   Divisi resmi 41st Golden Disc Awards (GDA 2027):
   · Digital Song Division Bonsang — 20 nomine → 10 Bonsang + 1 Daesang
     Digital Song of the Year (🔥 jackpot +100 bila 10/10 benar);
   · Album Division Bonsang — 20 nomine → 10 Bonsang + 1 Daesang Album
     of the Year (poin reguler);
   · Rookie Artist of the Year — 15 nomine → 2 Piala Rookie (+25 per tebakan);
   · Most Popular Artist — 1 Pemenang (+50), voting CHOEAEDOL ditutup 3 Jan 2027.
   soon = belum dibuka (menunggu nominasi resmi). */
var PRED_EVENTS = [
  { id: "gda2027", name: "41st Golden Disc Awards (GDA 2027)", short: "GDA 2027",
    when: "9–10 Jan 2027", venue: "Vietnam Exposition Center (VEC), Hanoi, Vietnam",
    dt: "2027-01-09T17:30:00+07:00", mc: "Sung Si-kyung & Mun Ka-young", opener: true,
    note: "Acara Pembuka Musim 2027 · MC: Sung Si-kyung & Mun Ka-young · Lokasi: Vietnam Exposition Center (VEC), Hanoi, Vietnam · Digital Song Division — 20 nomine memperebutkan 10 Bonsang + 1 Daesang Song of the Year · Album Division — 20 nomine memperebutkan 10 Bonsang + 1 Daesang Album of the Year · Rookie Artist of the Year — 15 nomine memperebutkan 2 Piala Rookie · Most Popular Artist — 1 Pemenang (voting CHOEAEDOL ditutup 3 Jan 2027). Status: Upcoming — belum ada pemenang; poin dinilai otomatis setelah malam penganugerahan. 🔥 Bonus Jackpot Sapu Bersih +100 dipasangkan HANYA pada kategori tersulit — Bonsang — Digital Song Division (syarat 10/10 Benar); Album Division memakai poin reguler.",
    /* Daesang resmi GDA — masing-masing 1 Pemenang (+100 poin per tebakan tepat).
       20 nomine Digital Song & Album memperebutkan 10 Bonsang + 1 Daesang per divisi. */
    daesang: [
      { id: "dsoty", name: "Digital Song of the Year (Daesang)",
        noms: ["LEMONADE — aespa", "AKMU", "ALLDAY PROJECT", "ATEEZ", "SWIM — BTS", "CORTIS", "fromis_9", "Hearts2Hearts", "I.O.I", "ILLIT", "BANG BANG — IVE", "KiiiKiii", "NMIXX", "PLAVE", "RESCENE", "Soyeon ((G)I-DLE)", "Taeyeon", "Yena", "SoonSoonHee", "LE SSERAFIM"] },
      { id: "daoty", name: "Album of the Year (Daesang)",
        noms: ["&TEAM", "LEMONADE — aespa", "ALPHA DRIVE ONE", "BOYNEXTDOOR", "ARIRANG — BTS", "CLOSE YOUR EYES", "CORTIS", "ENHYPEN", "EXO", "IVE", "JxJ", "LE SSERAFIM", "NCT 127", "NCT DREAM", "NCT WISH", "RIIZE", "Stray Kids", "TOMORROW X TOGETHER (TXT)", "TWS", "Yeonjun"] }
    ],
    /* Bonsang divisi resmi GDA — masing-masing 10 Pemenang (+10 poin per tebakan benar),
       pilih sampai 10 dari Top 20 nominasi (aturan kategori 10 pemenang).
       Aturan 🔥 Bonus Jackpot Sapu Bersih: HANYA 1 kategori 10-Pemenang tersulit per
       acara awards yang membawa bonus +100 bila disapu 10/10 Benar (di luar poin
       reguler), ditandai properti isJackpotCategory: true. Untuk GDA 2027 jackpot
       dipasangkan pada Digital Song Division (persaingan paling ketat); Album
       Division tetap memakai poin reguler tanpa jackpot. */
    bonsang: [
      { id: "bdsd", name: "Bonsang — Digital Song Division", multi: 10, ptsEach: 10, isJackpotCategory: true,
        noms: ["LEMONADE — aespa", "AKMU", "ALLDAY PROJECT", "ATEEZ", "SWIM — BTS", "CORTIS", "fromis_9", "Hearts2Hearts", "I.O.I", "ILLIT", "BANG BANG — IVE", "KiiiKiii", "NMIXX", "PLAVE", "RESCENE", "Soyeon ((G)I-DLE)", "Taeyeon", "Yena", "SoonSoonHee", "LE SSERAFIM"] },
      { id: "bald", name: "Bonsang — Album Division", multi: 10, ptsEach: 10,
        noms: ["&TEAM", "LEMONADE — aespa", "ALPHA DRIVE ONE", "BOYNEXTDOOR", "ARIRANG — BTS", "CLOSE YOUR EYES", "CORTIS", "ENHYPEN", "EXO", "IVE", "JxJ", "LE SSERAFIM", "NCT 127", "NCT DREAM", "NCT WISH", "RIIZE", "Stray Kids", "TOMORROW X TOGETHER (TXT)", "TWS", "Yeonjun"] }
    ],
    /* Kategori spesial resmi GDA — Rookie Artist of the Year (2 Pemenang, +25 per
       tebakan benar dari 15 nomine) & Most Popular Artist (1 Pemenang, +50 poin —
       gabungan kandidat utama GDA 2027, voting CHOEAEDOL ditutup 3 Jan 2027). */
    fixed: [
      { id: "rookie", name: "Rookie Artist of the Year", multi: 2, ptsEach: 25,
        noms: ["A2O LITE", "AEN", "ALPHA DRIVE ONE", "AND2BLE", "CHUEI LI YU", "EVAN", "FLARE U", "KEYVITUP", "LNGSHOT", "MODYSSEY", "NAZE", "OURBIRTHDAY", "TUIDE", "TUNEXX", "VAYONN"] },
      { id: "mpa", name: "Most Popular Artist", pts: 50,
        noms: ["BTS", "BLACKPINK", "SEVENTEEN", "aespa", "Stray Kids", "NewJeans", "IVE", "LE SSERAFIM", "BABYMONSTER", "ILLIT", "RIIZE", "TREASURE"] }
    ]
  },
  { id: "sma2027",  name: "Seoul Music Awards 2027",         short: "SMA 2027",  when: "Jan 2027", venue: "Seoul · jadwal resmi menyusul",  soon: true },
  { id: "mkma2027", name: "Mnet K-POP Music Awards 2027",    short: "MKMA 2027", when: "2027", venue: "Jadwal resmi menyusul",              soon: true },
  { id: "kgma2027", name: "Korea Grand Music Awards 2027",   short: "KGMA 2027", when: "2027", venue: "Jadwal resmi menyusul",              soon: true },
  { id: "mama2027", name: "MAMA Awards 2027",                short: "MAMA 2027", when: "28–29 Nov 2027", venue: "Kyocera Dome, Osaka",      soon: true },
  { id: "mma2027",  name: "Melon Music Awards 2027",         short: "MMA 2027",  when: "Des 2027", venue: "Gocheok Sky Dome, Seoul",        soon: true },
  { id: "aaa2027",  name: "Asia Artist Awards 2027",         short: "AAA 2027",  when: "Des 2027", venue: "Jadwal resmi menyusul",          soon: true }
];

/* ---------- POOL NOMINASI BERSAMA (Polling Tahunan & PWMA) ----------
   Aturan jumlah nominasi WAJIB:
   · kategori pemenang tunggal/ganda (semua Daesang & Spesial/Genre) = Top 10 nominasi;
   · kategori berpemenang 10 orang (3 Top 10 Bonsang) = Top 20 nominasi.
   Panggung & penampilan HANYA memakai data Penampilan Panggung Acara Besar,
   Awards & Festival (Stage Chart events.html) — tanpa music show mingguan. */
var POOL = {
  all:      ["BTS", "BLACKPINK", "SEVENTEEN", "Stray Kids", "aespa", "NewJeans", "BABYMONSTER", "TREASURE", "LE SSERAFIM", "Hearts2Hearts"],
  top20:    ["BTS", "BLACKPINK", "SEVENTEEN", "Stray Kids", "aespa", "NewJeans", "BABYMONSTER", "TREASURE", "LE SSERAFIM", "Hearts2Hearts", "ROSÉ", "G-DRAGON", "JENNIE", "LISA", "HUNTR/X", "CL", "BIGBANG", "IVE", "ENHYPEN", "ATEEZ"],
  girl:     ["BLACKPINK", "aespa", "NewJeans", "LE SSERAFIM", "BABYMONSTER", "Hearts2Hearts", "TWICE", "IVE", "(G)I-DLE", "ITZY"],
  boy:      ["BTS", "SEVENTEEN", "Stray Kids", "TREASURE", "ENHYPEN", "ATEEZ", "ZEROBASEONE", "BIGBANG", "RIIZE", "TWS"],
  solof:    ["ROSÉ", "JENNIE", "LISA", "Taeyeon", "KARINA", "IU", "WENDY", "SOLAR", "HYOLYN", "SOMI"],
  solom:    ["G-DRAGON", "JUNG KOOK", "ZICO", "V", "j-hope", "RM", "Agust D", "B.I", "CRUSH", "DEAN"],
  rookf:    ["BABYMONSTER", "Hearts2Hearts", "ILLIT", "KiiiKiii", "MEOVV", "UNIS", "IZNA", "tripleS", "QWER", "Badvillain"],
  rookm:    ["ZEROBASEONE", "BOYNEXTDOOR", "RIIZE", "TWS", "NCT WISH", "POW", "ARrC", "n.SSign", "82MAJOR", "ALL(H)OURS"],
  albums:   ["Whiplash — aespa", "ARMAGEDDON — aespa", "Get Up — NewJeans", "5-STAR — Stray Kids", "FML — SEVENTEEN", "DRIP — BABYMONSTER", "rosie — ROSÉ", "Ruby — JENNIE", "HOT — LE SSERAFIM", "GOLDEN — HUNTR/X"],
  albums20: ["Whiplash — aespa", "ARMAGEDDON — aespa", "Get Up — NewJeans", "5-STAR — Stray Kids", "FML — SEVENTEEN", "DRIP — BABYMONSTER", "rosie — ROSÉ", "Ruby — JENNIE", "HOT — LE SSERAFIM", "GOLDEN — HUNTR/X", "How Sweet — NewJeans", "The Chase — Hearts2Hearts", "BORN PINK — BLACKPINK", "ODDINARY — Stray Kids", "Map of the Soul: Persona — BTS", "MADE — BIGBANG", "Al1 — SEVENTEEN", "Coup D'etat — G-DRAGON", "SOLO — JENNIE", "The First Step : Chapter One — TREASURE"],
  songs:    ["Golden — HUNTR/X", "JUMP — BLACKPINK", "DRIP — BABYMONSTER", "Whiplash — aespa", "Supernova — aespa", "HOT — LE SSERAFIM", "MANTRA — JENNIE", "toxic till the end — ROSÉ", "like JENNIE — JENNIE", "POWER — G-DRAGON"],
  songs20:  ["Golden — HUNTR/X", "JUMP — BLACKPINK", "DRIP — BABYMONSTER", "Whiplash — aespa", "Supernova — aespa", "HOT — LE SSERAFIM", "MANTRA — JENNIE", "toxic till the end — ROSÉ", "like JENNIE — JENNIE", "POWER — G-DRAGON", "APT. — ROSÉ", "The Chase — Hearts2Hearts", "BATTER UP — BABYMONSTER", "SUPERNATURAL — NewJeans", "ROCKSTAR — LISA", "Moonlit Floor — LISA", "Soda Pop — Saja Boys", "Your Idol — Saja Boys", "How It's Done — HUNTR/X", "HOME SWEET HOME — G-DRAGON"],
  mvs:      ["JUMP — BLACKPINK", "Whiplash — aespa", "DRIP — BABYMONSTER", "MANTRA — JENNIE", "HOT — LE SSERAFIM", "The Chase — Hearts2Hearts", "toxic till the end — ROSÉ", "SUPERNATURAL — NewJeans", "APT. — ROSÉ", "ROCKSTAR — LISA"],
  collabs:  ["APT. — ROSÉ × Bruno Mars", "My Universe — Coldplay × BTS", "That That — PSY × SUGA of BTS", "TOPLINE — Stray Kids × A$AP Ferg", "SPOT! — ZICO × JENNIE", "Eight — IU × SUGA of BTS", "Chicken Noodle Soup — j-hope × Becky G", "Smoke — Dynamicduo × LEE YOUNG JI", "HOME SWEET HOME — G-DRAGON × TAEYANG", "Love Hangover — JENNIE × Dominic Fike"],
  tours:    ["BLACKPINK WORLD TOUR [BORN PINK]", "Stray Kids World Tour [dominATE]", "SEVENTEEN 'RIGHT HERE' World Tour", "TWICE 'READY TO BE' World Tour", "aespa SYNK : LINE UP", "TREASURE HELLO Tour", "TOMORROW X TOGETHER WORLD TOUR 'ACT : PROMISE'", "ENHYPEN WORLD TOUR 'FATE PLUS'", "ITZY WORLD TOUR 'BORN TO BE'", "G-DRAGON WORLD TOUR 'Übermensch'"],
  bands:    ["DAY6", "Xdinary Heroes", "The Rose", "CNBLUE", "FTISLAND", "N.Flying", "ONEWE", "QWER", "Jaurim", "hyukoh"],
  osts:     ["Golden — HUNTR/X (KPop Demon Hunters)", "Soda Pop — Saja Boys", "Your Idol — Saja Boys", "Love, Maybe — MeloMance", "How It's Done — HUNTR/X", "Takedown — HUNTR/X", "Stay With Me — CHANYEOL & Punch", "Sweet Night — V", "Christmas Tree — V", "Everytime — CHEN & Punch"],
  units:    ["BSS — SEVENTEEN", "3RACHA — Stray Kids", "NCT 127", "NCT DREAM", "WayV", "HUNTR/X", "GOT the beat", "DoJaeJung — NCT", "MISAMO", "SuperM"],
  musicians:["IU", "G-DRAGON", "Taeyeon", "ZICO", "RM", "CRUSH", "WENDY", "DEAN", "JUNG KOOK", "SOMI"],
  fandoms:  ["ARMY", "BLINK", "CARAT", "STAY", "TEUME", "MY", "BUNNIES", "MONSTIEZ", "S2U", "ONCE"],
  dancef:   ["Whiplash — aespa", "DRIP — BABYMONSTER", "Supernova — aespa", "HOT — LE SSERAFIM", "How Sweet — NewJeans", "MANTRA — JENNIE", "like JENNIE — JENNIE", "The Chase — Hearts2Hearts", "Golden — HUNTR/X", "CRAZY — LE SSERAFIM"],
  dancem:   ["JUMP — BLACKPINK", "POWER — G-DRAGON", "BATTER UP — BABYMONSTER", "S-Class — Stray Kids", "Super (손오공) — SEVENTEEN", "Bounce — CHANYEOL", "Fog — TOMORROW X TOGETHER", "Kick It — NCT 127", "Gucci — ATEEZ", "HOT — (fever) SEVENTEEN"],
  vocalf:   ["toxic till the end — ROSÉ", "Golden — HUNTR/X", "number one girl — ROSÉ", "Fearless — LE SSERAFIM", "Spicy — aespa", "Welcome to my world — aespa", "IU — Love wins all", "Hold My Hand — Taeyeon", "WENDY — When The Rain Stops", "SOLAR — But I"],
  vocalm:   ["Stand Next To You — JUNG KOOK", "Home — RM", "People — Agust D", "Seven — JUNG KOOK", "Cliche — CRUSH", "Wine — DEAN", "Still Life — BIGBANG", "Untitled, 2014 — G-DRAGON", "Circle — j-hope", "Miss Right — BTS"],
  raps:     ["POWER — G-DRAGON", "3D — JUNG KOOK × Jack Harlow", "Smoke — Dynamicduo × LEE YOUNG JI", "TOPLINE — Stray Kids × A$AP Ferg", "Agust D — Haegeum", "j-hope — NEURON", "RM — Groin", "B.I — Cosmo", "ZICO — SPOT!", "LISA — ROCKSTAR"],
  stages:   ["MAMA 2026 — BLACKPINK Opening Stage", "SBS Gayo 2026 — BABYMONSTER Debut Stage", "MMA 2026 — aespa Whiplash Remix", "Coachella 2027 — BLACKPINK Headliner Set", "GDA 2027 — G-DRAGON Comeback Stage", "Coachella 2027 — aespa Special Set", "MMA 2026 — G-DRAGON Return Stage", "SBS Gayo 2026 — SEVENTEEN Medley", "SBS Gayo 2026 — NewJeans Surprise Stage", "MAMA 2026 — SEVENTEEN unit Stage"],
  /* TikTok Viral terpadu (Kartu 9) — SATU daftar peringkat gabungan tanpa
     pemisahan Dance/Sound, urutan = peringkat Top TikTok Viral (total video kreasi).
     Daftar yang sama dipakai kategori Final "TikTok Viral Impact of the Year". */
  tiktok: ["Golden — HUNTR/X", "JUMP — BLACKPINK", "Whiplash — aespa", "DRIP — BABYMONSTER", "MANTRA — JENNIE", "POWER — G-DRAGON", "The Chase — Hearts2Hearts", "HOT — LE SSERAFIM", "APT. — ROSÉ", "BATTER UP — BABYMONSTER"]
};

/* ---------- 33 KATEGORI PENGHARGAAN FINAL MUSIM 2027
   (👑 15 Daesang + 🏅 3 Top 10 Bonsang + 🌟 15 Spesial & Genre)
   — dipakai Polling Tahunan 2027 (Fitur 3); PWMA 2027 (Fitur 8) menarik
   hasilnya otomatis untuk komponen Fan Voting tanpa halaman voting sendiri.
   desc = penjelasan singkat tiap piala ·
   w    = formula bobot PWMA: "umum" | "album" | "song" | "stage" ·
   grp  = grup filter cepat Bonsang: "top10" | "genre". ---------- */
var CATS_DAE = [
  /* --- 👑 15 Kategori Daesang (Top 10 nominasi sesuai jenis kategori) --- */
  { id: "d-artist",  name: "Artist of the Year",                        pool: "all",       w: "umum",  type: "Artis",
    desc: "Piala tertinggi untuk artis dengan keseluruhan performa terbaik sepanjang Musim 2027 — musik, panggung, dan pengaruh global." },
  { id: "d-song",    name: "Song of the Year",                          pool: "songs",     w: "song",  type: "Lagu",
    desc: "Lagu dengan dampak terbesar tahun ini: streaming, viralitas, dan kekuatan chart yang bertahan paling lama." },
  { id: "d-album",   name: "Album of the Year",                         pool: "albums",    w: "album", type: "Album",
    desc: "Album paling menonjol secara kualitas, penjualan fisik, dan penerimaan publik sepanjang musim." },
  { id: "d-record",  name: "Record of the Year",                        pool: "albums",    w: "album", type: "Album",
    desc: "Karya rekaman terbaik — perpaduan produksi, vokal, dan hasil komersial paling mengesankan." },
  { id: "d-perf",    name: "Performance of the Year",                   pool: "all",       w: "stage", type: "Artis",
    desc: "Penampilan panggung dan koreografi paling memukau dari seluruh artis di tahun berjalan." },
  { id: "d-stage",   name: "Stage of the Year",                         pool: "stages",    w: "stage", type: "Panggung",
    desc: "Satu panggung terbaik di Acara Besar, Awards & Festival — data langsung dari Stage Chart halaman Events." },
  { id: "d-fans",    name: "Fans’ Choice of the Year",                  pool: "all",       w: "umum",  type: "Artis",
    desc: "Artis pilihan fans — sepenuhnya ditentukan oleh suara penggemar di seluruh platform PulseWave." },
  { id: "d-icon",    name: "Worldwide Icon of the Year",                pool: "all",       w: "umum",  type: "Artis",
    desc: "Ikon global tahun ini — artis yang paling luas pengaruhnya di panggung dunia dan budaya pop." },
  { id: "d-mv",      name: "Music Video of the Year",                   pool: "mvs",       w: "song",  type: "Lagu",
    desc: "MV dengan produksi, sinematografi, dan storytelling paling mengesankan sepanjang musim." },
  { id: "d-global",  name: "Global Artist / Global Streaming of the Year", pool: "all",    w: "umum",  type: "Artis",
    desc: "Artis dengan performa streaming global terkuat — penonton YouTube, pemutar Spotify, dan chart internasional." },
  { id: "d-digital", name: "Best Digital Song / Digital Ruler of the Year", pool: "songs",  w: "song",  type: "Lagu",
    desc: "Raja lagu digital — download & streaming domestik tertinggi, ditambah ketahanan di chart harian." },
  { id: "d-physical",name: "Best Album / Physical Ruler of the Year",   pool: "albums",    w: "album", type: "Album",
    desc: "Raja album fisik — penjualan album terbesar tahun ini di Hanteo & Circle Chart." },
  { id: "d-trend",   name: "Trend / Viral of the Year",                 pool: "songs",     w: "song",  type: "Lagu",
    desc: "Momen & lagu paling viral — dominasi TikTok, challenge, dan percakapan fandom sepanjang tahun." },
  { id: "d-musician",name: "Musician of the Year",                      pool: "musicians", w: "umum",  type: "Artis",
    desc: "Musisi/soloist dengan keberanian musikal dan kualitas karya paling dihargai juri & fans." },
  { id: "d-fandom",  name: "Fandom of the Year",                        pool: "fandoms",   w: "umum",  type: "Fandom",
    desc: "Fandom paling solid — dukungan terorganisir, kerja tim voting, dan loyalitas tertinggi sepanjang musim." }
];
var CATS_BON = [
  /* --- 🏅 3 Kategori Top 10 (Bonsang — 10 pemenang per kategori · Top 20 nominasi) --- */
  { id: "b-art10",  name: "Top 10 Artists (Bonsang)",        pool: "top20",    w: "umum",  type: "Artis", multi: 3, grp: "top10",
    desc: "Sepuluh artis terbaik tahun ini — 10 pemenang dipilih dari 20 nominasi dengan skor tertinggi." },
  { id: "b-song10", name: "Top 10 Digital Songs (Bonsang)",  pool: "songs20",  w: "song",  type: "Lagu",  multi: 3, grp: "top10",
    desc: "Sepuluh lagu digital paling berhasil — 10 pemenang dari 20 nominasi berdasarkan performa chart." },
  { id: "b-alb10",  name: "Top 10 Albums (Bonsang)",         pool: "albums20", w: "album", type: "Album", multi: 3, grp: "top10",
    desc: "Sepuluh album terlaris & terbaik tahun ini — 10 pemenang dari 20 nominasi." },
  /* --- 🌟 16 Kategori Spesial & Genre (Top 10 nominasi) ---
       10 kategori terpisah Male/Female + 6 kategori terbuka --- */
  { id: "b-groupf", name: "Best Group (Female)",             pool: "girl",    w: "umum",  type: "Artis", grp: "genre",
    desc: "Girl group terbaik musim ini — musik, penampilan, dan hasil terkuat di kategorinya." },
  { id: "b-groupm", name: "Best Group (Male)",               pool: "boy",     w: "umum",  type: "Artis", grp: "genre",
    desc: "Boy group terbaik musim ini — musik, penampilan, dan hasil terkuat di kategorinya." },
  { id: "b-solof",  name: "Best Solo Artist (Female)",       pool: "solof",   w: "umum",  type: "Artis", grp: "genre",
    desc: "Solois wanita dengan karya dan penampilan solo paling menonjol tahun ini." },
  { id: "b-solom",  name: "Best Solo Artist (Male)",         pool: "solom",   w: "umum",  type: "Artis", grp: "genre",
    desc: "Solois pria dengan karya dan penampilan solo paling menonjol tahun ini." },
  { id: "b-rookf",  name: "Best New Artist / Rookie (Female)", pool: "rookf", w: "umum",  type: "Artis", grp: "genre",
    desc: "Debut terbaik dari girl group/solois baru — awal karier paling mengesankan." },
  { id: "b-rookm",  name: "Best New Artist / Rookie (Male)",   pool: "rookm", w: "umum",  type: "Artis", grp: "genre",
    desc: "Debut terbaik dari boy group/solois baru — awal karier paling mengesankan." },
  { id: "b-dancef", name: "Best Dance Performance (Female)", pool: "dancef",  w: "stage", type: "Lagu",  grp: "genre",
    desc: "Koreografi & penampilan dansa terbaik dari sisi female — presisi, energik, dan ikonik." },
  { id: "b-dancem", name: "Best Dance Performance (Male)",   pool: "dancem",  w: "stage", type: "Lagu",  grp: "genre",
    desc: "Koreografi & penampilan dansa terbaik dari sisi male — presisi, energik, dan ikonik." },
  { id: "b-vocalf", name: "Best Vocal Performance (Female)", pool: "vocalf",  w: "umum",  type: "Lagu",  grp: "genre",
    desc: "Penampilan vokal wanita terbaik — teknik, emosi, dan kesan hidup di lagu maupun panggung." },
  { id: "b-vocalm", name: "Best Vocal Performance (Male)",   pool: "vocalm",  w: "umum",  type: "Lagu",  grp: "genre",
    desc: "Penampilan vokal pria terbaik — teknik, emosi, dan kesan hidup di lagu maupun panggung." },
  { id: "b-rap",    name: "Best Rap / Hip-Hop",              pool: "raps",    w: "song",  type: "Lagu",  grp: "genre",
    desc: "Lagu atau penampilan rap/hip-hop terbaik — flow, lirik, dan karakter paling kuat." },
  { id: "b-mv",     name: "Best Music Video",                pool: "mvs",     w: "song",  type: "Lagu",  grp: "genre",
    desc: "MV spesial & genre terbaik — visual, arahan artistik, dan eksekusi paling berkesan." },
  { id: "b-ost",    name: "Best OST",                        pool: "osts",    w: "song",  type: "Lagu",  grp: "genre",
    desc: "Lagu latar film/drama terbaik — menyatu dengan cerita dan bersinar di chart sendiri." },
  { id: "b-collab", name: "Best Collaboration",              pool: "collabs", w: "song",  type: "Lagu",  grp: "genre",
    desc: "Kolaborasi terbaik antar-artis — kimia duet dan hasil yang lebih besar dari jumlah bagian." },
  { id: "b-ttviral", name: "TikTok Viral Impact of the Year", pool: "tiktok", w: "song", type: "Lagu", grp: "genre",
    desc: "Dampak TikTok terbesar tahun ini — satu daftar terpadu Top TikTok Viral (Kartu 9) berdasarkan total video kreasi fandom." }
];

/* ---------- 6 PERTANYAAN POLLING MINGGUAN (Fitur 1 — otomatis dari Charts) ----------
   base (angka awal suara) dihitung di script.js — Musim 2027 mulai dari 0. */
var WEEK_QS = [
  { id: "q1", group: "Lagu / MV", q: "Lagu Terbaik Minggu Ini?",
    opts: [{ n: "Golden", a: "HUNTR/X" }, { n: "JUMP", a: "BLACKPINK" }, { n: "DRIP", a: "BABYMONSTER" }, { n: "Whiplash", a: "aespa" }, { n: "HOT", a: "LE SSERAFIM" }, { n: "MANTRA", a: "JENNIE" }] },
  { id: "q2", group: "Lagu / MV", q: "MV Terbaik Minggu Ini?",
    opts: [{ n: "JUMP", a: "BLACKPINK" }, { n: "DRIP", a: "BABYMONSTER" }, { n: "Whiplash", a: "aespa" }, { n: "HOT", a: "LE SSERAFIM" }, { n: "The Chase", a: "Hearts2Hearts" }, { n: "POWER", a: "G-DRAGON" }] },
  { id: "q3", group: "Lagu / MV", q: "Lagu Paling Ramai Diputar Minggu Ini?",
    opts: [{ n: "Golden", a: "HUNTR/X" }, { n: "JUMP", a: "BLACKPINK" }, { n: "Whiplash", a: "aespa" }, { n: "HOT", a: "LE SSERAFIM" }, { n: "The Chase", a: "Hearts2Hearts" }, { n: "BATTER UP", a: "BABYMONSTER" }] },
  { id: "q4", group: "Artis", q: "Artis / Grup Paling Bersinar Minggu Ini?",
    opts: [{ n: "BLACKPINK", a: "Comeback JUMP" }, { n: "BABYMONSTER", a: "Promo DRIP" }, { n: "aespa", a: "Stage Whiplash" }, { n: "ROSÉ", a: "Era APT." }, { n: "JENNIE", a: "Era MANTRA" }, { n: "Stray Kids", a: "Tur dominATE" }] },
  { id: "q5", group: "Artis", q: "Girl Group Terbaik Minggu Ini?",
    opts: [{ n: "aespa", a: "SM Entertainment" }, { n: "BABYMONSTER", a: "YG Entertainment" }, { n: "LE SSERAFIM", a: "Source Music" }, { n: "NewJeans", a: "ADOR" }, { n: "Hearts2Hearts", a: "SM Entertainment" }] },
  { id: "q6", group: "Artis", q: "Boy Group Terbaik Minggu Ini?",
    opts: [{ n: "Stray Kids", a: "JYP Entertainment" }, { n: "SEVENTEEN", a: "PLEDIS Entertainment" }, { n: "TREASURE", a: "YG Entertainment" }, { n: "BTS", a: "BigHit Music" }, { n: "BIGBANG", a: "YG Entertainment" }] }
];

/* ---------- 6 KATEGORI POLLING BULANAN (Fitur 2 — 100% suara fans) ----------
   Artist of the Month · Song of the Month · MV of the Month ·
   Best Comeback / Concept of the Month · Best Performance of the Month
   · Best Fandom Teamwork — hitung mundur akhir bulan.
   Penampilan hanya dari panggung Acara Besar, Awards & Festival (tanpa music show).
   base (angka awal suara) dihitung di script.js — Musim 2027 mulai dari 0. */
var MONTH_QS = [
  { id: "m1", group: "Artis", q: "Artist of the Month?",
    opts: [{ n: "BLACKPINK", a: "Comeback era JUMP" }, { n: "BTS", a: "Reuni & aktivitas solo" }, { n: "aespa", a: "Promo Whiplash" }, { n: "SEVENTEEN", a: "Tur RIGHT HERE" }, { n: "Stray Kids", a: "Tur dominATE" }, { n: "NewJeans", a: "Era Get Up" }] },
  { id: "m2", group: "Lagu", q: "Song of the Month?",
    opts: [{ n: "Golden", a: "HUNTR/X" }, { n: "JUMP", a: "BLACKPINK" }, { n: "Whiplash", a: "aespa" }, { n: "DRIP", a: "BABYMONSTER" }, { n: "MANTRA", a: "JENNIE" }, { n: "POWER", a: "G-DRAGON" }] },
  { id: "m3", group: "Lagu / MV", q: "MV of the Month?",
    opts: [{ n: "JUMP", a: "BLACKPINK" }, { n: "Whiplash", a: "aespa" }, { n: "DRIP", a: "BABYMONSTER" }, { n: "The Chase", a: "Hearts2Hearts" }, { n: "HOT", a: "LE SSERAFIM" }, { n: "like JENNIE", a: "JENNIE" }] },
  { id: "m4", group: "Comeback", q: "Best Comeback / Concept of the Month?",
    opts: [{ n: "JUMP", a: "BLACKPINK · World-tour comeback" }, { n: "DRIP", a: "BABYMONSTER · Hip-hop classy" }, { n: "Whiplash", a: "aespa · Sleek cyber" }, { n: "HOT", a: "LE SSERAFIM · Summer pop" }, { n: "The Chase", a: "Hearts2Hearts · Fresh romantic" }, { n: "MANTRA", a: "JENNIE · Bold chic" }] },
  { id: "m5", group: "Panggung", q: "Best Performance of the Month?",
    opts: [{ n: "BLACKPINK Opening Stage", a: "MAMA 2026" }, { n: "aespa Whiplash Remix", a: "MMA 2026" }, { n: "BABYMONSTER Debut Stage", a: "SBS Gayo" }, { n: "SEVENTEEN Medley", a: "SBS Gayo" }, { n: "G-DRAGON Comeback", a: "GDA 2027" }, { n: "NewJeans Surprise Stage", a: "SBS Gayo" }] },
  { id: "m6", group: "Fandom", q: "Best Fandom Teamwork?",
    opts: [{ n: "ARMY", a: "BTS" }, { n: "BLINK", a: "BLACKPINK" }, { n: "CARAT", a: "SEVENTEEN" }, { n: "STAY", a: "Stray Kids" }, { n: "MONSTIEZ", a: "BABYMONSTER" }, { n: "S2U", a: "Hearts2Hearts" }] }
];

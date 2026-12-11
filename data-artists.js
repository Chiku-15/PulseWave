/* =====================================================================
   PULSEWAVE — DATA ARTIS MUSIM 2027 (data-artists.js)
   =====================================================================
   Master database artis YG Entertainment + katalog lagu + silsilah agensi
   + tren lagu. Dipisahkan dari script.js agar mudah di-update tanpa
   menyentuh logika.

   STATUS MUSIM 2027 (Grand Launch 1 Jan 2027):
   · Semua angka stream/views/pertumbuhan = 0 (status awal bersih &
     netral sebelum acara & rilisan musim berjalan) — tanpa angka dummy.
   · Kolom yt/sp/me pada ARTISTS = "—" (akan terisi otomatis oleh
     data-yt-live.json setelah workflow Update YouTube Stats berjalan).
   · Profil fakta (debut, agensi asli, generasi, member, fandom) tetap
     diisi dan terhubung ke Pohon Silsilah Agensi di halaman Fandom.
   ===================================================================== */

/* ---------- 1) DIREKTORI ARTIS UTAMA (kartu Direktori di artis.html) ----------
   Kolom yt/sp/me = string tampilan kartu; total karier numerik per platform
   untuk profil artis ada di ARTIST_TOTALS di bawah. */
var ARTISTS = [
  { name: "BLACKPINK",   ini: "BP",  gen: 3, debut: "8 Agustus 2016",  agency: "YG Entertainment", members: 4,  fandom: "BLINK",    ac: "#FF4E9B", ac2: "#FFC2E0", yt: "—", sp: "—", me: "—", img: "https://ygfamily.com/contents/images/2026/02/profile%282560x1480%29_1.jpg" },
  { name: "BABYMONSTER", ini: "BM",  gen: 5, debut: "1 April 2024",    agency: "YG Entertainment", members: 7,  fandom: "MONSTIEZ", ac: "#FF5E7A", ac2: "#FF9E9E", yt: "—", sp: "—", me: "—", img: "https://ygfamily.com/contents/images/2026/10/profile%282560x1480%29.jpg" },
  { name: "TREASURE",    ini: "TRS", gen: 4, debut: "7 Agustus 2020",  agency: "YG Entertainment", members: 10, fandom: "TEUME",    ac: "#38BDF8", ac2: "#6366F1", yt: "—", sp: "—", me: "—", img: "https://www.yg-treasure.com/music/2026/SHOCK/release/img/main_img_m.jpg" },
  { name: "AKMU",        ini: "AKM", gen: 3, debut: "7 April 2014",    agency: "YG Entertainment", members: 2,  fandom: "AKKADEMY", ac: "#F59E0B", ac2: "#FDE68A", yt: "—", sp: "—", me: "—", img: "https://yg-life.com/wp-content/uploads/2023/08/8f8b203d95b1ece44d5bdb0c328d4b5c-e1692696056352.jpg" },
  { name: "WINNER",      ini: "WIN", gen: 3, debut: "17 Agustus 2014", agency: "YG Entertainment", members: 4,  fandom: "INNER CIRCLE", ac: "#3B82F6", ac2: "#93C5FD", yt: "—", sp: "—", me: "—", img: "https://ygfamily.com/contents/images/2023/04/winner-main-image.jpg" },
  { name: "BIGBANG",     ini: "BB",  gen: 2, debut: "19 Agustus 2006", agency: "YG Entertainment", members: 4,  fandom: "VIP",      ac: "#FACC15", ac2: "#EA580C", yt: "—", sp: "—", me: "—", img: "https://ygfamily.com/contents/images/2026/08/profile%282560x1480%29.jpg" },
  { name: "2NE1",        ini: "21",  gen: 2, debut: "17 Mei 2009",     agency: "YG Entertainment", members: 4,  fandom: "BLACKJACK", ac: "#EC4899", ac2: "#A855F7", yt: "—", sp: "—", me: "—", img: "https://yg-life.com/wp-content/uploads/2024/08/a5c320a1f3b6420195e71bf4d3370b10.jpg" }
];

/* ---------- 2) ARTIS SOLO YG ENTERTAINMENT ----------
   Dipakai Pohon Silsilah (lencana 📊), Halaman Profil Artis
   (artis.html#profil=Nama) & Song Tracker. */
var EXTRA_ARTISTS = [
  { name: "ROSÉ",     ini: "RS", gen: 3, debut: "8 Agustus 2016",  agency: "YG Entertainment",        members: 1, fandom: "BLINK", ac: "#F472B6", ac2: "#FDBA74", img: "https://yg-life.com/wp-content/uploads/2016/06/c20d1c164e342ec9b4a0dddf121de461-e1466556939780.jpg" },
  { name: "JENNIE",   ini: "JN", gen: 3, debut: "8 Agustus 2016",  agency: "YG Entertainment",        members: 1, fandom: "BLINK", ac: "#E11D48", ac2: "#F97316" },
  { name: "LISA",     ini: "LI", gen: 3, debut: "8 Agustus 2016",  agency: "YG Entertainment",        members: 1, fandom: "BLINK", ac: "#F59E0B", ac2: "#FDE047", img: "https://imgnews.pstatic.net/image/311/2021/09/12/0001347318_001_20210912145815310.jpg?type=w430" },
  { name: "G-DRAGON", ini: "GD", gen: 2, debut: "19 Agustus 2006", agency: "YG Entertainment",        members: 1, fandom: "VIP",   ac: "#A3E635", ac2: "#FACC15", img: "https://ygfamily.com/contents/images/2023/04/gd-album-coupdetat.jpg" },
  { name: "CL",       ini: "CL", gen: 2, debut: "21 Mei 2009",     agency: "YG Entertainment (2NE1)", members: 1, fandom: "GZB",   ac: "#F43F5E", ac2: "#A855F7", img: "https://yg-life.com/wp-content/uploads/2024/08/b69d55785df3a3a08b8001117bf554c7-e1723884101280.png" }
];

/* ---------- 3) TOTAL KARIER NUMERIK PER PLATFORM ----------
   Musim 2027 dibuka bersih: seluruh total = 0 sampai data musim resmi
   atau data-yt-live.json terisi. */
var ARTIST_TOTALS = {
  "BLACKPINK":   { yt: 0, sp: 0, me: 0 },
  "BABYMONSTER": { yt: 0, sp: 0, me: 0 },
  "TREASURE":    { yt: 0, sp: 0, me: 0 },
  "AKMU":        { yt: 0, sp: 0, me: 0 },
  "WINNER":      { yt: 0, sp: 0, me: 0 },
  "BIGBANG":     { yt: 0, sp: 0, me: 0 },
  "2NE1":        { yt: 0, sp: 0, me: 0 },
  "ROSÉ":        { yt: 0, sp: 0, me: 0 },
  "JENNIE":      { yt: 0, sp: 0, me: 0 },
  "LISA":        { yt: 0, sp: 0, me: 0 },
  "G-DRAGON":    { yt: 0, sp: 0, me: 0 },
  "CL":          { yt: 0, sp: 0, me: 0 }
};

/* ---------- 4) KATALOG LAGU GLOBAL (tabel peringkat Charts) ---------- */
var CHART_SONGS = [
  { song: "APT.",              artist: "ROSÉ",        stype: "collab",  unit: "single", vid: "MV", rel: "2025-10-18", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "How You Like That", artist: "BLACKPINK",   stype: "digital", unit: "single", vid: "MV", rel: "2020-06-26", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Pink Venom",        artist: "BLACKPINK",   stype: "pre",     unit: "single", vid: "MV", rel: "2022-08-19", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "JUMP",              artist: "BLACKPINK",   stype: "digital", unit: "single", vid: "MV", rel: "2025-07-11", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "MANTRA",            artist: "JENNIE",      stype: "digital", unit: "single", vid: "MV", rel: "2024-10-11", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "DRIP",              artist: "BABYMONSTER", stype: "title",   unit: "album",  vid: "MV", rel: "2024-11-01", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "POWER",             artist: "G-DRAGON",    stype: "digital", unit: "single", vid: "MV", rel: "2024-10-29", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Moonlit Floor",     artist: "LISA",        stype: "remake",  unit: "single", vid: "MV", rel: "2024-10-03", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "BATTER UP",         artist: "BABYMONSTER", stype: "debut",   unit: "single", vid: "MV", rel: "2023-11-27", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "BOY",               artist: "TREASURE",    stype: "debut",   unit: "single", vid: "PV", rel: "2020-08-07", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "HELLO",             artist: "TREASURE",    stype: "title",   unit: "album",  vid: "MV", rel: "2022-02-15", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 }
];

/* Tambahan katalog lagu artis YG Entertainment (solo, Gen 2, & unit) */
var EXTRA_SONGS = [
  { song: "toxic till the end", artist: "ROSÉ",     stype: "title",   unit: "album",  vid: "MV", rel: "2024-12-06", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "number one girl",    artist: "ROSÉ",     stype: "pre",     unit: "album",  vid: "MV", rel: "2024-11-26", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "like JENNIE",        artist: "JENNIE",   stype: "title",   unit: "album",  vid: "MV", rel: "2025-03-07", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "SOLO",               artist: "JENNIE",   stype: "debut",   unit: "single", vid: "MV", rel: "2018-11-12", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "ROCKSTAR",           artist: "LISA",     stype: "title",   unit: "single", vid: "MV", rel: "2024-09-27", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "NEW WOMAN",          artist: "LISA",     stype: "digital", unit: "single", vid: "MV", rel: "2024-08-16", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "HOME SWEET HOME",    artist: "G-DRAGON", stype: "digital", unit: "single", vid: "MV", rel: "2024-10-30", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "CROOKED",            artist: "G-DRAGON", stype: "title",   unit: "album",  vid: "MV", rel: "2013-09-13", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "BANG BANG BANG",     artist: "BIGBANG",  stype: "title",   unit: "album",  vid: "MV", rel: "2015-06-01", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "LOSER",              artist: "BIGBANG",  stype: "title",   unit: "album",  vid: "MV", rel: "2015-05-01", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Still Life",         artist: "BIGBANG",  stype: "digital", unit: "single", vid: "MV", rel: "2022-04-05", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "I AM THE BEST",      artist: "2NE1",     stype: "digital", unit: "single", vid: "MV", rel: "2011-06-24", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "COME BACK HOME",     artist: "2NE1",     stype: "title",   unit: "album",  vid: "MV", rel: "2014-02-27", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "REALLY REALLY",      artist: "WINNER",   stype: "title",   unit: "single", vid: "MV", rel: "2017-04-04", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "EVERYDAY",           artist: "WINNER",   stype: "title",   unit: "album",  vid: "MV", rel: "2018-04-04", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "200%",               artist: "AKMU",     stype: "debut",   unit: "album",  vid: "MV", rel: "2014-04-07", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Love Lee",           artist: "AKMU",     stype: "digital", unit: "single", vid: "MV", rel: "2023-08-21", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "LIFTED",             artist: "CL",       stype: "digital", unit: "single", vid: "MV", rel: "2016-08-19", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Hello Bitches",      artist: "CL",       stype: "special", unit: "single", vid: "PV", rel: "2015-11-20", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 }
];

/* Nama album/single untuk header Song Tracker — tambah entri lagu baru di sini. */
var SONG_ALBUMS = {
  "APT.": "rosie — The 1st Studio Album", "toxic till the end": "rosie — The 1st Studio Album",
  "number one girl": "rosie — The 1st Studio Album",
  "How You Like That": "BORN PINK — The 2nd Album", "Pink Venom": "BORN PINK — The 2nd Album",
  "JUMP": "JUMP — Digital Single", "MANTRA": "MANTRA — Digital Single",
  "like JENNIE": "Ruby — The 1st Album", "SOLO": "SOLO — Debut Single",
  "DRIP": "DRIP — The 1st Mini Album", "BATTER UP": "DRIP — The 1st Mini Album",
  "POWER": "POWER — Digital Single", "HOME SWEET HOME": "HOME SWEET HOME — Digital Single",
  "CROOKED": "Coup D'etat", "Moonlit Floor": "Moonlit Floor — Single",
  "ROCKSTAR": "ROCKSTAR — Single", "NEW WOMAN": "NEW WOMAN — Single",
  "BANG BANG BANG": "MADE — The Full Album", "LOSER": "MADE — The Full Album",
  "Still Life": "Still Life — Digital Single",
  "I AM THE BEST": "2NE1 2nd Mini Album", "COME BACK HOME": "CRUSH — The 2nd Album",
  "REALLY REALLY": "FATE NUMBER FOR", "EVERYDAY": "EVERYD4Y — The 2nd Album",
  "200%": "PLAY — The 1st Album", "Love Lee": "Love Lee — Single",
  "LIFTED": "LIFTED — Debut Single", "Hello Bitches": "Hello Bitches — Performance Single",
  "BOY": "The First Step : Chapter One", "HELLO": "TRACK : HELLO"
};

/* ---------- 5) POLLING CEPAT & TOP 10 LONJAKAN (Beranda) ----------
   Sumber tunggal lagu utk kartu Top 10 Lonjakan & polling Beranda.
   Musim 2027 bersih: seluruh votes/total/gain mulai dari 0. */
var pollOptions = [
  { id: "apt",           song: "APT.",              artist: "ROSÉ",        votes: 0 },
  { id: "drip",          song: "DRIP",              artist: "BABYMONSTER", votes: 0 },
  { id: "jump",          song: "JUMP",              artist: "BLACKPINK",   votes: 0 },
  { id: "mantra",        song: "MANTRA",            artist: "JENNIE",      votes: 0 },
  { id: "likejennie",    song: "like JENNIE",       artist: "JENNIE",      votes: 0 },
  { id: "power",         song: "POWER",             artist: "G-DRAGON",    votes: 0 },
  { id: "moonlitfloor",  song: "Moonlit Floor",     artist: "LISA",        votes: 0 },
  { id: "rockstar",      song: "ROCKSTAR",          artist: "LISA",        votes: 0 },
  { id: "howyoulikethat",song: "How You Like That", artist: "BLACKPINK",   votes: 0 },
  { id: "boy",           song: "BOY",               artist: "TREASURE",    votes: 0 }
];
var PLATFORMS = {
  youtube: {
    cap: "tayangan minggu ini",
    rows: [
      { id: "apt",           total: "0", gain: "+0" },
      { id: "drip",          total: "0", gain: "+0" },
      { id: "jump",          total: "0", gain: "+0" },
      { id: "mantra",        total: "0", gain: "+0" },
      { id: "likejennie",    total: "0", gain: "+0" },
      { id: "power",         total: "0", gain: "+0" },
      { id: "moonlitfloor",  total: "0", gain: "+0" },
      { id: "rockstar",      total: "0", gain: "+0" },
      { id: "howyoulikethat",total: "0", gain: "+0" },
      { id: "boy",           total: "0", gain: "+0" }
    ]
  },
  spotify: {
    cap: "streaming minggu ini",
    rows: [
      { id: "apt",           total: "0", gain: "+0" },
      { id: "mantra",        total: "0", gain: "+0" },
      { id: "drip",          total: "0", gain: "+0" },
      { id: "likejennie",    total: "0", gain: "+0" },
      { id: "power",         total: "0", gain: "+0" },
      { id: "jump",          total: "0", gain: "+0" },
      { id: "moonlitfloor",  total: "0", gain: "+0" },
      { id: "rockstar",      total: "0", gain: "+0" },
      { id: "howyoulikethat",total: "0", gain: "+0" },
      { id: "boy",           total: "0", gain: "+0" }
    ]
  },
  melon: {
    cap: "pendengar minggu ini",
    rows: [
      { id: "power",         total: "0", gain: "+0" },
      { id: "apt",           total: "0", gain: "+0" },
      { id: "drip",          total: "0", gain: "+0" },
      { id: "jump",          total: "0", gain: "+0" },
      { id: "mantra",        total: "0", gain: "+0" },
      { id: "likejennie",    total: "0", gain: "+0" },
      { id: "moonlitfloor",  total: "0", gain: "+0" },
      { id: "rockstar",      total: "0", gain: "+0" },
      { id: "howyoulikethat",total: "0", gain: "+0" },
      { id: "boy",           total: "0", gain: "+0" }
    ]
  }
};

/* ---------- 6) DATA ALBUM (Fitur 5 Ulasan & Rating di Fandom) ---------- */
var ALBUMS = [
  { id: "drip",     title: "DRIP",                         artist: "BABYMONSTER", type: "Mini Album", rel: "1 Nov 2024",
    tracks: ["DRIP", "Clik Clak", "Love In My Heart", "Billionaire", "Batter Up"] },
  { id: "rosie",    title: "rosie — The 1st Studio Album", artist: "ROSÉ",        type: "Full Album", rel: "6 Des 2024",
    tracks: ["number one girl", "toxic till the end", "3am", "two years", "APT.", "gameboy", "stay a little longer", "call it the end"] },
  { id: "ruby",     title: "Ruby — The 1st Album",         artist: "JENNIE",      type: "Full Album", rel: "7 Mar 2025",
    tracks: ["like JENNIE", "zen", "ExtraL", "Mantra", "Filter", "Seesaw", "Handlebars", "Starlight"] },
  { id: "bornpink", title: "BORN PINK — The 2nd Album",    artist: "BLACKPINK",   type: "Full Album", rel: "16 Sep 2022",
    tracks: ["Pink Venom", "Shut Down", "Typa Girl", "Yeah Yeah Yeah", "Hard to Love", "The Happiest Girl", "Tally", "Ready For Love"] }
];

/* ---------- 7) SILSILAH AGENSI (Fitur 6 Pohon Silsilah di Fandom) ---------- */
var STAT_ART = {
  "BLACKPINK": 1, "BABYMONSTER": 1, "TREASURE": 1, "AKMU": 1, "WINNER": 1,
  "BIGBANG": 1, "2NE1": 1, "ROSÉ": 1, "JENNIE": 1, "LISA": 1, "G-DRAGON": 1, "CL": 1
};
var TREE = [
  { name: "YG Entertainment", color: "#F43F5E",
    founded: 1996, founder: "Yang Hyun-suk",
    iconic: ["BIGBANG", "2NE1", "BLACKPINK", "BABYMONSTER"],
    history: "Berdiri 1996 oleh Yang Hyun-suk (mantan anggota Seo Taiji and Boys), YG membangun reputasi lewat idol rap-vokal: didukung duo Jinusean & 1TYM sebagai pembuka jalan, lalu BIGBANG (2006) dan 2NE1 (2009) menetapkan formula hip-hop idol modern yang berpengaruh luas. Kesuksesan global datang lewat BLACKPINK (2016) yang kini jadi girl group paling banyak disubscribe di YouTube, disusul AKMU (2014), WINNER (2014), TREASURE (2020), dan BABYMONSTER (2024). Cabang debut solo member sangat aktif — G-DRAGON, CL, JENNIE, ROSÉ, dan LISA semuanya membuka karier solo di bawah YG.",
    style: "Gaya musik khas “YG beat” — hip-hop & urban pop yang tegas, tempo agresif, dan swag karisma panggung. MV YG dikenal sinematik gelap-elegan dengan produksi mahal, sementara koreografinya mengutamakan attitude dan stage presence dibanding format besar.",
    survival: "Asal proyek survival: WIN: Who Is Next (2013) menentukan line-up WINNER · Mix & Match (2014) melahirkan iKON · YG Treasure Box (2018–2019) menyeleksi TREASURE · evaluasi pra-debut BABYMONSTER (2023) memilih 7 member final.",
    groups: [
      { name: "BIGBANG",     gen: 2, debut: 2006, data: true, subs: [{ n: "G-DRAGON", data: true, img: "https://ygfamily.com/contents/images/2026/08/profile%282560x1480%29.jpg" }, { n: "TAEYANG", data: false, img: "https://ygfamily.com/contents/images/2026/08/profile%282560x1480%29.jpg" }, { n: "DAESUNG", data: false, img: "https://ygfamily.com/contents/images/2026/08/profile%282560x1480%29.jpg" }], img: "https://ygfamily.com/contents/images/2026/08/profile%282560x1480%29.jpg" },
      { name: "2NE1",        gen: 2, debut: 2009, data: true, subs: [{ n: "CL", data: true, img: "https://yg-life.com/wp-content/uploads/2024/08/a5c320a1f3b6420195e71bf4d3370b10.jpg" }, { n: "BOM", data: false, img: "https://yg-life.com/wp-content/uploads/2024/08/a5c320a1f3b6420195e71bf4d3370b10.jpg" }, { n: "DARA", data: false, img: "https://yg-life.com/wp-content/uploads/2024/08/a5c320a1f3b6420195e71bf4d3370b10.jpg" }], img: "https://yg-life.com/wp-content/uploads/2024/08/a5c320a1f3b6420195e71bf4d3370b10.jpg" },
      { name: "AKMU",        gen: 3, debut: 2014, data: true, subs: [], img: "https://yg-life.com/wp-content/uploads/2023/08/8f8b203d95b1ece44d5bdb0c328d4b5c-e1692696056352.jpg" },
      { name: "WINNER",      gen: 3, debut: 2014, data: true, subs: [], img: "https://ygfamily.com/contents/images/2023/04/winner-main-image.jpg" },
      { name: "BLACKPINK",   gen: 3, debut: 2016, data: true, subs: [{ n: "JENNIE", data: true, img: "https://ygfamily.com/contents/images/2026/02/profile%282560x1480%29_1.jpg" }, { n: "ROSÉ", data: true, img: "https://ygfamily.com/contents/images/2026/02/profile%282560x1480%29_1.jpg" }, { n: "LISA", data: true, img: "https://ygfamily.com/contents/images/2026/02/profile%282560x1480%29_1.jpg" }], img: "https://ygfamily.com/contents/images/2026/02/profile%282560x1480%29_1.jpg" },
      { name: "TREASURE",    gen: 4, debut: 2020, data: true, subs: [], img: "https://www.yg-treasure.com/music/2026/SHOCK/release/img/main_img_m.jpg" },
      { name: "BABYMONSTER", gen: 5, debut: 2024, data: true, subs: [], img: "https://ygfamily.com/contents/images/2026/10/profile%282560x1480%29.jpg" }
    ] }
];

/* ---------- 8) DATA TOP TIKTOK VIRAL (Kartu 9 Fandom & Hall of Records Charts) ---------- */
var TIKTOK_CONFIG = { mode: "embed", url: "data.json" };
var TIKTOK_EMBED = {
  meta: { source: "embed (menunggu data Musim 2027)", updated: "1 Jan 2027", unit: "video" },
  songs: [
    { id: "tt-apt",        title: "APT.",              artist: "ROSÉ",        videos: 0, pct: 0, type: "sound" },
    { id: "tt-jump",       title: "JUMP",              artist: "BLACKPINK",   videos: 0, pct: 0, type: "dance" },
    { id: "tt-drip",       title: "DRIP",              artist: "BABYMONSTER", videos: 0, pct: 0, type: "dance" },
    { id: "tt-mantra",     title: "MANTRA",            artist: "JENNIE",      videos: 0, pct: 0, type: "sound" },
    { id: "tt-likejennie", title: "like JENNIE",       artist: "JENNIE",      videos: 0, pct: 0, type: "dance" },
    { id: "tt-power",      title: "POWER",             artist: "G-DRAGON",    videos: 0, pct: 0, type: "sound" },
    { id: "tt-rockstar",   title: "ROCKSTAR",          artist: "LISA",        videos: 0, pct: 0, type: "dance" },
    { id: "tt-moonlit",    title: "Moonlit Floor",     artist: "LISA",        videos: 0, pct: 0, type: "sound" },
    { id: "tt-batterup",   title: "BATTER UP",         artist: "BABYMONSTER", videos: 0, pct: 0, type: "dance" },
    { id: "tt-boy",        title: "BOY",               artist: "TREASURE",    videos: 0, pct: 0, type: "dance" }
  ]
};

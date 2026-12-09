/* =====================================================================
   PULSEWAVE — DATA ARTIS MUSIM 2027 (data-artists.js)
   =====================================================================
   Master database artis + katalog lagu + silsilah agensi + tren lagu.
   Dipisahkan dari script.js agar mudah di-update tanpa menyentuh logika.

   CARA UPDATE: cukup ubah file ini — script.js & 5 halaman HTML tidak
   perlu diubah sama sekali. Semua artis direferensikan lewat `name`
   (dipakai sebagai artistId antar halaman: Beranda, Artis, Charts,
   Events, Fandom).

   STATUS MUSIM 2027 (Grand Launch 1 Jan 2027):
   · Semua angka stream/views/pertumbuhan = 0 (status awal bersih &
     netral sebelum acara & rilisan musim berjalan) — tanpa angka dummy.
   · Kolom yt/sp/me pada ARTISTS = "—" (belum ada data musim).
   · Profil fakta (debut, agensi asli, generasi, member, fandom) tetap
     diisi dan terhubung ke Pohon Silsilah Agensi di halaman Fandom.
   ===================================================================== */

/* ---------- 1) DIREKTORI ARTIS UTAMA (kartu Direktori di artis.html) ----------
   Kolom yt/sp/me = string tampilan kartu; total karier numerik per platform
   untuk profil artis ada di ARTIST_TOTALS di bawah. */
var ARTISTS = [
  { name: "BTS",                  ini: "BTS", gen: 3, debut: "13 Juni 2013",      agency: "BigHit Music (HYBE)",                members: 7,  fandom: "ARMY",     ac: "#8B5CF6", ac2: "#C4B5FD", yt: "—", sp: "—", me: "—" },
  { name: "SEVENTEEN",            ini: "SVT", gen: 3, debut: "26 Mei 2015",       agency: "PLEDIS Entertainment (HYBE)",        members: 13, fandom: "CARAT",    ac: "#FB7BB2", ac2: "#7FB3F5", yt: "—", sp: "—", me: "—" },
  { name: "TWICE",                ini: "TWI", gen: 3, debut: "20 Oktober 2015",   agency: "JYP Entertainment",                  members: 9,  fandom: "ONCE",     ac: "#FF8FA3", ac2: "#FFC2D1", yt: "—", sp: "—", me: "—" },
  { name: "Stray Kids",           ini: "SKZ", gen: 4, debut: "25 Maret 2018",     agency: "JYP Entertainment",                  members: 8,  fandom: "STAY",     ac: "#EF4444", ac2: "#FCA5A5", yt: "—", sp: "—", me: "—" },
  { name: "EXO",                  ini: "EXO", gen: 3, debut: "8 April 2012",      agency: "SM Entertainment",                   members: 9,  fandom: "EXO-L",    ac: "#818CF8", ac2: "#C7D2FE", yt: "—", sp: "—", me: "—" },
  { name: "NCT 127",              ini: "127", gen: 3, debut: "7 Juli 2016",       agency: "SM Entertainment",                   members: 9,  fandom: "NCTzen",   ac: "#22C55E", ac2: "#86EFAC", yt: "—", sp: "—", me: "—" },
  { name: "NCT DREAM",            ini: "DRM", gen: 3, debut: "24 Agustus 2016",   agency: "SM Entertainment",                   members: 7,  fandom: "NCTzen",   ac: "#34D399", ac2: "#A7F3D0", yt: "—", sp: "—", me: "—" },
  { name: "Red Velvet",           ini: "RV",  gen: 3, debut: "1 Agustus 2014",    agency: "SM Entertainment",                   members: 5,  fandom: "ReVeluv",  ac: "#F43F5E", ac2: "#FDA4AF", yt: "—", sp: "—", me: "—" },
  { name: "BLACKPINK",            ini: "BP",  gen: 3, debut: "8 Agustus 2016",    agency: "YG Entertainment",                   members: 4,  fandom: "BLINK",    ac: "#FF4E9B", ac2: "#FFC2E0", yt: "—", sp: "—", me: "—" },
  { name: "AKMU",                 ini: "AKM", gen: 3, debut: "7 April 2014",      agency: "YG Entertainment",                   members: 2,  fandom: "—",        ac: "#F59E0B", ac2: "#FDE68A", yt: "—", sp: "—", me: "—" },
  { name: "I.O.I",                ini: "IOI", gen: 3, debut: "4 Mei 2016",        agency: "YMC Entertainment (projek Produce 101)", members: 11, fandom: "—",   ac: "#F472B6", ac2: "#FBCFE8", yt: "—", sp: "—", me: "—" },
  { name: "DAY6",                 ini: "D6",  gen: 3, debut: "7 September 2015",  agency: "JYP Entertainment",                  members: 4,  fandom: "My Day",   ac: "#FACC15", ac2: "#FEF08A", yt: "—", sp: "—", me: "—" },
  { name: "THE BOYZ",             ini: "TBZ", gen: 3, debut: "6 Desember 2017",   agency: "ONE HUNDRED Label (eks IST)",        members: 11, fandom: "THE B",    ac: "#3B82F6", ac2: "#93C5FD", yt: "—", sp: "—", me: "—" },
  { name: "ATEEZ",                ini: "ATZ", gen: 4, debut: "24 Oktober 2018",   agency: "KQ Entertainment",                   members: 8,  fandom: "ATINY",    ac: "#EF4444", ac2: "#F87171", yt: "—", sp: "—", me: "—" },
  { name: "(G)I-DLE",             ini: "GID", gen: 4, debut: "2 Mei 2018",        agency: "CUBE Entertainment",                 members: 5,  fandom: "NEVERLAND", ac: "#A855F7", ac2: "#D8B4FE", yt: "—", sp: "—", me: "—" },
  { name: "ITZY",                 ini: "ITZ", gen: 4, debut: "12 Februari 2019",  agency: "JYP Entertainment",                  members: 5,  fandom: "MIDZY",    ac: "#EC4899", ac2: "#F9A8D4", yt: "—", sp: "—", me: "—" },
  { name: "TOMORROW X TOGETHER",  ini: "TXT", gen: 4, debut: "4 Maret 2019",      agency: "BigHit Music (HYBE)",                members: 5,  fandom: "MOA",      ac: "#38BDF8", ac2: "#7DD3FC", yt: "—", sp: "—", me: "—" },
  { name: "TREASURE",             ini: "TRS", gen: 4, debut: "7 Agustus 2020",    agency: "YG Entertainment",                   members: 10, fandom: "TEUME",    ac: "#38BDF8", ac2: "#6366F1", yt: "—", sp: "—", me: "—" },
  { name: "aespa",                ini: "AE",  gen: 4, debut: "17 November 2020",  agency: "SM Entertainment",                   members: 4,  fandom: "MY",       ac: "#22D3EE", ac2: "#818CF8", yt: "—", sp: "—", me: "—" },
  { name: "ENHYPEN",              ini: "ENH", gen: 4, debut: "30 November 2020",  agency: "BELIFT LAB (HYBE)",                  members: 7,  fandom: "ENGENE",   ac: "#F59E0B", ac2: "#FDE68A", yt: "—", sp: "—", me: "—" },
  { name: "IVE",                  ini: "IVE", gen: 4, debut: "1 Desember 2021",   agency: "STARSHIP Entertainment",             members: 6,  fandom: "DIVE",     ac: "#E11D48", ac2: "#FDA4AF", yt: "—", sp: "—", me: "—" },
  { name: "NewJeans",             ini: "NJ",  gen: 4, debut: "22 Juli 2022",      agency: "ADOR (HYBE)",                        members: 5,  fandom: "BUNNIES",  ac: "#60A5FA", ac2: "#93C5FD", yt: "—", sp: "—", me: "—" },
  { name: "LE SSERAFIM",          ini: "LSF", gen: 4, debut: "2 Mei 2022",        agency: "SOURCE Music (HYBE)",                members: 5,  fandom: "FEARNOT",  ac: "#0EA5E9", ac2: "#67E8F9", yt: "—", sp: "—", me: "—" },
  { name: "NMIXX",                ini: "NM",  gen: 4, debut: "22 Februari 2022",  agency: "JYP Entertainment",                  members: 6,  fandom: "NSWER",    ac: "#14B8A6", ac2: "#99F6E4", yt: "—", sp: "—", me: "—" },
  { name: "fromis_9",             ini: "F9",  gen: 4, debut: "24 Januari 2018",   agency: "ASND Entertainment (eks PLEDIS)",    members: 9,  fandom: "flover",   ac: "#F9A8D4", ac2: "#FBCFE8", yt: "—", sp: "—", me: "—" },
  { name: "&TEAM",                ini: "TM",  gen: 4, debut: "7 Desember 2022",   agency: "HYBE LABELS JAPAN",                  members: 9,  fandom: "LUNÉ",     ac: "#6366F1", ac2: "#A5B4FC", yt: "—", sp: "—", me: "—" },
  { name: "ZEROBASEONE",          ini: "ZB1", gen: 5, debut: "10 Juli 2023",      agency: "WAKEONE",                            members: 9,  fandom: "ZEROSE",   ac: "#A78BFA", ac2: "#DDD6FE", yt: "—", sp: "—", me: "—" },
  { name: "KISS OF LIFE",         ini: "KOL", gen: 5, debut: "5 Juli 2023",       agency: "S2 Entertainment",                   members: 4,  fandom: "KISSY",    ac: "#FB7185", ac2: "#FECDD3", yt: "—", sp: "—", me: "—" },
  { name: "BOYNEXTDOOR",          ini: "BND", gen: 5, debut: "30 Mei 2023",       agency: "KOZ Entertainment (HYBE)",           members: 6,  fandom: "ONEDOOR",  ac: "#60A5FA", ac2: "#BFDBFE", yt: "—", sp: "—", me: "—" },
  { name: "RIIZE",                ini: "RII", gen: 5, debut: "4 September 2023",  agency: "SM Entertainment",                   members: 6,  fandom: "BRIIZE",   ac: "#F97316", ac2: "#FDBA74", yt: "—", sp: "—", me: "—" },
  { name: "PLAVE",                ini: "PLV", gen: 5, debut: "12 Maret 2023",     agency: "VLAST",                              members: 5,  fandom: "—",        ac: "#8B5CF6", ac2: "#C4B5FD", yt: "—", sp: "—", me: "—" },
  { name: "TWS",                  ini: "TWS", gen: 5, debut: "22 Januari 2024",   agency: "PLEDIS Entertainment (HYBE)",        members: 6,  fandom: "42",       ac: "#22D3EE", ac2: "#A5F3FC", yt: "—", sp: "—", me: "—" },
  { name: "ILLIT",                ini: "ILT", gen: 5, debut: "25 Maret 2024",     agency: "BELIFT LAB (HYBE)",                  members: 5,  fandom: "GLLIT",    ac: "#C084FC", ac2: "#E9D5FF", yt: "—", sp: "—", me: "—" },
  { name: "BABYMONSTER",          ini: "BM",  gen: 5, debut: "1 April 2024",      agency: "YG Entertainment",                   members: 7,  fandom: "MONSTIEZ", ac: "#FF5E7A", ac2: "#FF9E9E", yt: "—", sp: "—", me: "—" },
  { name: "NCT WISH",             ini: "WSH", gen: 5, debut: "21 Februari 2024",  agency: "SM Entertainment",                   members: 6,  fandom: "NCTzen",   ac: "#4ADE80", ac2: "#BBF7D0", yt: "—", sp: "—", me: "—" },
  { name: "RESCENE",              ini: "RSC", gen: 5, debut: "27 November 2024",  agency: "MUDE Entertainment",                 members: 5,  fandom: "—",        ac: "#FB923C", ac2: "#FED7AA", yt: "—", sp: "—", me: "—" },
  { name: "KiiiKiii",             ini: "KIK", gen: 5, debut: "24 Maret 2025",     agency: "Starship Entertainment",             members: 5,  fandom: "—",        ac: "#F472B6", ac2: "#C4B5FD", yt: "—", sp: "—", me: "—" },
  { name: "Hearts2Hearts",        ini: "H2H", gen: 5, debut: "24 Februari 2025",  agency: "SM Entertainment",                   members: 8,  fandom: "S2U",      ac: "#FF4D6D", ac2: "#FFB37F", yt: "—", sp: "—", me: "—" },
  { name: "CORTIS",               ini: "CRT", gen: 5, debut: "18 Agustus 2025",   agency: "BigHit Music (HYBE)",                members: 5,  fandom: "—",        ac: "#10B981", ac2: "#6EE7B7", yt: "—", sp: "—", me: "—" },
  { name: "ALLDAY PROJECT",       ini: "ADP", gen: 5, debut: "23 Juni 2025",      agency: "THEBLACKLABEL",                      members: 5,  fandom: "—",        ac: "#64748B", ac2: "#94A3B8", yt: "—", sp: "—", me: "—" }
];

/* ---------- 2) ARTIS SOLO/UNIT & NOMINEE ROOKIE TAMBAHAN ----------
   Dipakai Pohon Silsilah (lencana 📊), Halaman Profil Artis
   (artis.html#profil=Nama) & Song Tracker. Rookies Musim 2027
   (nominee Rookie GDA 2027) berstatus profil awal — agensi menyusul
   setelah diumumkan resmi (tanpa data karangan). */
var EXTRA_ARTISTS = [
  { name: "ROSÉ",          ini: "RS",  gen: 3, debut: "8 Agustus 2016",                    agency: "YG Entertainment",            members: 1, fandom: "BLINK",     ac: "#F472B6", ac2: "#FDBA74" },
  { name: "JENNIE",        ini: "JN",  gen: 3, debut: "8 Agustus 2016",                    agency: "YG Entertainment",            members: 1, fandom: "BLINK",     ac: "#E11D48", ac2: "#F97316" },
  { name: "LISA",          ini: "LI",  gen: 3, debut: "8 Agustus 2016",                    agency: "YG Entertainment",            members: 1, fandom: "BLINK",     ac: "#F59E0B", ac2: "#FDE047" },
  { name: "G-DRAGON",      ini: "GD",  gen: 2, debut: "19 Agustus 2006",                   agency: "YG Entertainment",            members: 1, fandom: "VIP",       ac: "#A3E635", ac2: "#FACC15" },
  { name: "BIGBANG",       ini: "BB",  gen: 2, debut: "19 Agustus 2006",                   agency: "YG Entertainment",            members: 4, fandom: "VIP",       ac: "#FACC15", ac2: "#EA580C" },
  { name: "CL",            ini: "CL",  gen: 2, debut: "21 Mei 2009",                       agency: "YG Entertainment (2NE1)",     members: 1, fandom: "GZB",       ac: "#F43F5E", ac2: "#A855F7" },
  { name: "Taeyeon",       ini: "TY",  gen: 2, debut: "5 Agustus 2007 (Girls’ Generation)", agency: "SM Entertainment",           members: 1, fandom: "SONE",      ac: "#C4B5FD", ac2: "#818CF8" },
  { name: "IU",            ini: "IU",  gen: 2, debut: "18 September 2008",                 agency: "EDAM Entertainment (Kakao)",  members: 1, fandom: "UAENA",     ac: "#34D399", ac2: "#A7F3D0" },
  { name: "HUNTR/X",       ini: "HX",  gen: 0, debut: "4 Juli 2025",                       agency: "Proyek Film KPop Demon Hunters", members: 3, fandom: "HUNTERS", ac: "#7C3AED", ac2: "#EC4899" },
  { name: "Soyeon",        ini: "SY",  gen: 4, debut: "2 Mei 2018 ((G)I-DLE)",             agency: "CUBE Entertainment",          members: 1, fandom: "NEVERLAND", ac: "#A855F7", ac2: "#E9D5FF" },
  { name: "Yena",          ini: "YN",  gen: 4, debut: "29 Oktober 2018 (IZ*ONE)",          agency: "Yuehua Entertainment",        members: 1, fandom: "—",         ac: "#FB7185", ac2: "#FECDD3" },
  { name: "Yeonjun",       ini: "YJ",  gen: 4, debut: "4 Maret 2019 (TOMORROW X TOGETHER)", agency: "BigHit Music (HYBE)",        members: 1, fandom: "MOA",       ac: "#38BDF8", ac2: "#BAE6FD" },
  { name: "SoonSoonHee",   ini: "SS",  gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "JxJ",           ini: "JXJ", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "CLOSE YOUR EYES", ini: "CYE", gen: 5, debut: "2024",                            agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "ALPHA DRIVE ONE", ini: "AD1", gen: 5, debut: "2026",                            agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "A2O LITE",      ini: "A2O", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "AEN",           ini: "AEN", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "AND2BLE",       ini: "A2B", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "CHUEI LI YU",   ini: "CLY", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "EVAN",          ini: "EVN", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "FLARE U",       ini: "FLU", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "KEYVITUP",      ini: "KVT", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "LNGSHOT",       ini: "LNG", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "MODYSSEY",      ini: "MDY", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "NAZE",          ini: "NZ",  gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "OURBIRTHDAY",   ini: "OB",  gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "TUIDE",         ini: "TUD", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "TUNEXX",        ini: "TNX", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" },
  { name: "VAYONN",        ini: "VAY", gen: 5, debut: "2026",                              agency: "Belum dikonfirmasi",          members: 0, fandom: "—",         ac: "#94A3B8", ac2: "#CBD5E1" }
];

/* ---------- 3) TOTAL KARIER NUMERIK PER PLATFORM ----------
   Musim 2027 dibuka bersih: seluruh total = 0 sampai data musim resmi
   terisi. (yt = Total Tayangan YouTube · sp = Total Streaming Spotify
   · me = Total Stream MelOn — skala karier keseluruhan.) */
var ARTIST_TOTALS = {
  "BTS":           { yt: 0, sp: 0, me: 0 },
  "SEVENTEEN":     { yt: 0, sp: 0, me: 0 },
  "TWICE":         { yt: 0, sp: 0, me: 0 },
  "Stray Kids":    { yt: 0, sp: 0, me: 0 },
  "EXO":           { yt: 0, sp: 0, me: 0 },
  "NCT 127":       { yt: 0, sp: 0, me: 0 },
  "NCT DREAM":     { yt: 0, sp: 0, me: 0 },
  "Red Velvet":    { yt: 0, sp: 0, me: 0 },
  "BLACKPINK":     { yt: 0, sp: 0, me: 0 },
  "AKMU":          { yt: 0, sp: 0, me: 0 },
  "I.O.I":         { yt: 0, sp: 0, me: 0 },
  "DAY6":          { yt: 0, sp: 0, me: 0 },
  "THE BOYZ":      { yt: 0, sp: 0, me: 0 },
  "ATEEZ":         { yt: 0, sp: 0, me: 0 },
  "(G)I-DLE":      { yt: 0, sp: 0, me: 0 },
  "ITZY":          { yt: 0, sp: 0, me: 0 },
  "TOMORROW X TOGETHER": { yt: 0, sp: 0, me: 0 },
  "TREASURE":      { yt: 0, sp: 0, me: 0 },
  "aespa":         { yt: 0, sp: 0, me: 0 },
  "ENHYPEN":       { yt: 0, sp: 0, me: 0 },
  "IVE":           { yt: 0, sp: 0, me: 0 },
  "NewJeans":      { yt: 0, sp: 0, me: 0 },
  "LE SSERAFIM":   { yt: 0, sp: 0, me: 0 },
  "NMIXX":         { yt: 0, sp: 0, me: 0 },
  "fromis_9":      { yt: 0, sp: 0, me: 0 },
  "&TEAM":         { yt: 0, sp: 0, me: 0 },
  "ZEROBASEONE":   { yt: 0, sp: 0, me: 0 },
  "KISS OF LIFE":  { yt: 0, sp: 0, me: 0 },
  "BOYNEXTDOOR":   { yt: 0, sp: 0, me: 0 },
  "RIIZE":         { yt: 0, sp: 0, me: 0 },
  "PLAVE":         { yt: 0, sp: 0, me: 0 },
  "TWS":           { yt: 0, sp: 0, me: 0 },
  "ILLIT":         { yt: 0, sp: 0, me: 0 },
  "BABYMONSTER":   { yt: 0, sp: 0, me: 0 },
  "NCT WISH":      { yt: 0, sp: 0, me: 0 },
  "RESCENE":       { yt: 0, sp: 0, me: 0 },
  "KiiiKiii":      { yt: 0, sp: 0, me: 0 },
  "Hearts2Hearts": { yt: 0, sp: 0, me: 0 },
  "CORTIS":        { yt: 0, sp: 0, me: 0 },
  "ALLDAY PROJECT":{ yt: 0, sp: 0, me: 0 },
  "ROSÉ":          { yt: 0, sp: 0, me: 0 },
  "JENNIE":        { yt: 0, sp: 0, me: 0 },
  "LISA":          { yt: 0, sp: 0, me: 0 },
  "G-DRAGON":      { yt: 0, sp: 0, me: 0 },
  "BIGBANG":       { yt: 0, sp: 0, me: 0 },
  "CL":            { yt: 0, sp: 0, me: 0 },
  "Taeyeon":       { yt: 0, sp: 0, me: 0 },
  "IU":            { yt: 0, sp: 0, me: 0 },
  "HUNTR/X":       { yt: 0, sp: 0, me: 0 },
  "Soyeon":        { yt: 0, sp: 0, me: 0 },
  "Yena":          { yt: 0, sp: 0, me: 0 },
  "Yeonjun":       { yt: 0, sp: 0, me: 0 }
};

/* ---------- 4) KATALOG LAGU GLOBAL (tabel peringkat Charts) ----------
   stype = jenis lagu (kunci STYPES di script.js) · unit = album|single
   · vid = MV|PV|DP · rel = tanggal rilis · yt/ytl/ytg = views, likes &
   pertumbuhan mingguan YouTube · sp/spd/spChg = streaming, pertumbuhan
   harian & perubahan % Spotify · me/mew/meTop/meHot/meDly/meDlt/meLikes
   = statistik MelOn · target/spTarget/meTarget = milestone berikutnya.
   MUSIM 2027: seluruh metrik = 0 (status awal bersih sebelum musim
   berjalan). Lagu nominee Digital Song GDA 2027 (LEMONADE · SWIM ·
   BANG BANG) ikut katalog agar prediksi terhubung 1:1. */
var CHART_SONGS = [
  { song: "APT.",              artist: "ROSÉ",          stype: "collab",  unit: "single", vid: "MV", rel: "2025-10-18", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Dynamite",          artist: "BTS",           stype: "digital", unit: "single", vid: "MV", rel: "2020-08-21", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Boy With Luv",      artist: "BTS",           stype: "title",   unit: "album",  vid: "MV", rel: "2019-04-12", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "How You Like That", artist: "BLACKPINK",     stype: "digital", unit: "single", vid: "MV", rel: "2020-06-26", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Pink Venom",        artist: "BLACKPINK",     stype: "pre",     unit: "single", vid: "MV", rel: "2022-08-19", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Golden",            artist: "HUNTR/X",       stype: "ost",     unit: "single", vid: "MV", rel: "2025-07-04", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "JUMP",              artist: "BLACKPINK",     stype: "digital", unit: "single", vid: "MV", rel: "2025-07-11", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "MANTRA",            artist: "JENNIE",        stype: "digital", unit: "single", vid: "MV", rel: "2024-10-11", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "DRIP",              artist: "BABYMONSTER",   stype: "title",   unit: "album",  vid: "MV", rel: "2024-11-01", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "S-Class",           artist: "Stray Kids",    stype: "title",   unit: "album",  vid: "PV", rel: "2023-06-02", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Super",             artist: "SEVENTEEN",     stype: "title",   unit: "album",  vid: "DP", rel: "2023-04-24", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "POWER",             artist: "G-DRAGON",      stype: "digital", unit: "single", vid: "MV", rel: "2024-10-29", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "MANIAC",            artist: "Stray Kids",    stype: "title",   unit: "album",  vid: "DP", rel: "2022-03-18", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Whiplash",          artist: "aespa",         stype: "title",   unit: "album",  vid: "PV", rel: "2024-10-21", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "HOT",               artist: "LE SSERAFIM",   stype: "title",   unit: "album",  vid: "PV", rel: "2025-03-14", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Supernova",         artist: "aespa",         stype: "dtitle",  unit: "album",  vid: "DP", rel: "2024-05-27", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Don't Wanna Cry",   artist: "SEVENTEEN",     stype: "title",   unit: "album",  vid: "DP", rel: "2017-05-22", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Super Shy",         artist: "NewJeans",      stype: "pre",     unit: "single", vid: "MV", rel: "2023-07-06", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Moonlit Floor",     artist: "LISA",          stype: "remake",  unit: "single", vid: "MV", rel: "2024-10-03", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Ditto",             artist: "NewJeans",      stype: "pre",     unit: "single", vid: "MV", rel: "2022-12-19", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "SUPERNATURAL",      artist: "NewJeans",      stype: "dtitle",  unit: "single", vid: "MV", rel: "2024-06-21", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "BATTER UP",         artist: "BABYMONSTER",   stype: "debut",   unit: "single", vid: "MV", rel: "2023-11-27", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "The Chase",         artist: "Hearts2Hearts", stype: "debut",   unit: "single", vid: "PV", rel: "2025-02-24", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "BOY",               artist: "TREASURE",      stype: "debut",   unit: "single", vid: "PV", rel: "2020-08-07", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "HELLO",             artist: "TREASURE",      stype: "title",   unit: "album",  vid: "MV", rel: "2022-02-15", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Butterflies",       artist: "Hearts2Hearts", stype: "bside",   unit: "album",  vid: "DP", rel: "2025-02-24", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "LEMONADE",          artist: "aespa",         stype: "digital", unit: "single", vid: "MV", rel: "2026-05-15", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "BANG BANG",         artist: "IVE",           stype: "digital", unit: "single", vid: "MV", rel: "2026-06-19", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "SWIM",              artist: "BTS",           stype: "digital", unit: "single", vid: "MV", rel: "2026-10-30", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 }
];

/* Tambahan katalog utk artis dengan baris tipis di Charts (solo YG, Gen 2 & proyek)
   — dipakai katalog profil artis & Song Tracker dengan format sama persis. */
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
  { song: "LIFTED",             artist: "CL",       stype: "digital", unit: "single", vid: "MV", rel: "2016-08-19", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "Hello Bitches",      artist: "CL",       stype: "special", unit: "single", vid: "PV", rel: "2015-11-20", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 },
  { song: "How It's Done",      artist: "HUNTR/X",  stype: "ost",     unit: "single", vid: "MV", rel: "2025-06-20", yt: 0, ytl: 0, ytg: 0, sp: 0, spd: 0, spChg: 0, spTarget: 0, me: 0, mew: 0, meTop: 0, meHot: 0, meDly: 0, meDlt: 0, meLikes: 0, meTarget: 0, target: 0 }
];

/* Nama album/single untuk header Song Tracker — tambah entri lagu baru di sini. */
var SONG_ALBUMS = {
  "APT.": "rosie — The 1st Studio Album", "toxic till the end": "rosie — The 1st Studio Album",
  "number one girl": "rosie — The 1st Studio Album", "Dynamite": "Dynamite — Digital Single",
  "Boy With Luv": "Map of the Soul: Persona", "How You Like That": "BORN PINK — The 2nd Album",
  "Pink Venom": "BORN PINK — The 2nd Album", "Golden": "GOLDEN — KPop Demon Hunters OST", "How It's Done": "GOLDEN — KPop Demon Hunters OST",
  "JUMP": "JUMP — Digital Single", "MANTRA": "MANTRA — Digital Single", "like JENNIE": "Ruby — The 1st Album",
  "SOLO": "SOLO — Debut Single", "DRIP": "DRIP — The 1st Mini Album", "BATTER UP": "DRIP — The 1st Mini Album",
  "S-Class": "★★★★★ (5-STAR)", "MANIAC": "ODDINARY", "Super": "FML — 10th Mini Album",
  "Don't Wanna Cry": "Al1 — 4th Mini Album", "POWER": "POWER — Digital Single",
  "HOME SWEET HOME": "HOME SWEET HOME — Digital Single", "CROOKED": "Coup D'etat",
  "Whiplash": "Whiplash — The 5th Mini Album", "Supernova": "Armageddon — The 1st Album",
  "HOT": "HOT — 5th Mini Album", "Super Shy": "Get Up — The 2nd EP", "Ditto": "Ditto — Pre-Release Single",
  "SUPERNATURAL": "How Sweet — Single Album", "Moonlit Floor": "Moonlit Floor — Single",
  "ROCKSTAR": "ROCKSTAR — Single", "NEW WOMAN": "NEW WOMAN — Single",
  "BANG BANG BANG": "MADE — The Full Album", "LOSER": "MADE — The Full Album", "Still Life": "Still Life — Digital Single",
  "LIFTED": "LIFTED — Debut Single", "Hello Bitches": "Hello Bitches — Performance Single",
  "The Chase": "The Chase — Single Album", "Butterflies": "The Chase — Single Album",
  "BOY": "The First Step : Chapter One", "HELLO": "TRACK : HELLO",
  "LEMONADE": "LEMONADE — Single Album", "SWIM": "SWIM — Digital Single", "BANG BANG": "BANG BANG — Digital Single"
};

/* ---------- 5) POLLING CEPAT & TOP 10 LONJAKAN (Beranda) ----------
   Sumber tunggal lagu utk kartu Top 10 Lonjakan & polling Beranda.
   Musim 2027 bersih: seluruh votes/total/gain mulai dari 0. */
var pollOptions = [
  { id: "apt",          song: "APT.",          artist: "ROSÉ",        votes: 0 },
  { id: "golden",       song: "Golden",        artist: "HUNTR/X",     votes: 0 },
  { id: "drip",         song: "DRIP",          artist: "BABYMONSTER", votes: 0 },
  { id: "whiplash",     song: "Whiplash",      artist: "aespa",       votes: 0 },
  { id: "hot",          song: "HOT",           artist: "LE SSERAFIM", votes: 0 },
  { id: "jump",         song: "JUMP",          artist: "BLACKPINK",   votes: 0 },
  { id: "mantra",       song: "MANTRA",        artist: "JENNIE",      votes: 0 },
  { id: "power",        song: "POWER",         artist: "G-DRAGON",    votes: 0 },
  { id: "moonlitfloor", song: "Moonlit Floor", artist: "LISA",        votes: 0 },
  { id: "supernatural", song: "SUPERNATURAL",  artist: "NewJeans",    votes: 0 }
];
var PLATFORMS = {
  youtube: {
    cap: "tayangan minggu ini",
    rows: [
      { id: "apt",          total: "0", gain: "+0" },
      { id: "golden",       total: "0", gain: "+0" },
      { id: "drip",         total: "0", gain: "+0" },
      { id: "jump",         total: "0", gain: "+0" },
      { id: "whiplash",     total: "0", gain: "+0" },
      { id: "mantra",       total: "0", gain: "+0" },
      { id: "power",        total: "0", gain: "+0" },
      { id: "hot",          total: "0", gain: "+0" },
      { id: "moonlitfloor", total: "0", gain: "+0" },
      { id: "supernatural", total: "0", gain: "+0" }
    ]
  },
  spotify: {
    cap: "streaming minggu ini",
    rows: [
      { id: "golden",       total: "0", gain: "+0" },
      { id: "apt",          total: "0", gain: "+0" },
      { id: "whiplash",     total: "0", gain: "+0" },
      { id: "mantra",       total: "0", gain: "+0" },
      { id: "drip",         total: "0", gain: "+0" },
      { id: "hot",          total: "0", gain: "+0" },
      { id: "power",        total: "0", gain: "+0" },
      { id: "jump",         total: "0", gain: "+0" },
      { id: "moonlitfloor", total: "0", gain: "+0" },
      { id: "supernatural", total: "0", gain: "+0" }
    ]
  },
  melon: {
    cap: "pendengar minggu ini",
    rows: [
      { id: "whiplash",     total: "0", gain: "+0" },
      { id: "golden",       total: "0", gain: "+0" },
      { id: "hot",          total: "0", gain: "+0" },
      { id: "drip",         total: "0", gain: "+0" },
      { id: "apt",          total: "0", gain: "+0" },
      { id: "power",        total: "0", gain: "+0" },
      { id: "jump",         total: "0", gain: "+0" },
      { id: "mantra",       total: "0", gain: "+0" },
      { id: "supernatural", total: "0", gain: "+0" },
      { id: "moonlitfloor", total: "0", gain: "+0" }
    ]
  }
};

/* ---------- 6) DATA ALBUM (Fitur 5 Ulasan & Rating di Fandom) ---------- */
var ALBUMS = [
  { id: "drip",       title: "DRIP",                    artist: "BABYMONSTER",  type: "Mini Album",      rel: "1 Nov 2024",
    tracks: ["DRIP", "Clik Clak", "Love In My Heart", "Billionaire", "Batter Up"] },
  { id: "armageddon", title: "ARMAGEDDON — The 1st Album", artist: "aespa",     type: "Full Album",      rel: "27 Mei 2024",
    tracks: ["Supernova", "Armageddon", "Set The Tone", "Mine", "Licorice", "Breathe", "Chaconne", "Live My Life"] },
  { id: "getup",      title: "Get Up — The 1st EP",     artist: "NewJeans",     type: "Mini Album / EP", rel: "7 Jul 2023",
    tracks: ["New Jeans", "Super Shy", "ETA", "Cool With You", "Get Up", "ASAP"] },
  { id: "fivestar",   title: "5-STAR — The 3rd Album",  artist: "Stray Kids",   type: "Full Album",      rel: "2 Jun 2023",
    tracks: ["Hall of Fame", "S-Class", "TOPLINE", "Super Board", "GET LIT", "Collision", "DLC", "Youtopia"] },
  { id: "fml",        title: "FML — 10th Mini Album",   artist: "SEVENTEEN",    type: "Mini Album",      rel: "24 Apr 2023",
    tracks: ["F*ck My Life", "Super (손오공)", "Fire", "Dust", "Yawn", "Dream"] },
  { id: "hot",        title: "HOT — 5th Mini Album",    artist: "LE SSERAFIM",  type: "Mini Album",      rel: "14 Mar 2025",
    tracks: ["HOT", "So Cynical (Bad News)", "Come Over"] },
  { id: "rosie",      title: "rosie — The 1st Studio Album", artist: "ROSÉ",   type: "Full Album",      rel: "6 Des 2024",
    tracks: ["number one girl", "toxic till the end", "3am", "two years", "APT.", "gameboy", "stay a little longer", "call it the end"] },
  { id: "ruby",       title: "Ruby — The 1st Album",    artist: "JENNIE",       type: "Full Album",      rel: "7 Mar 2025",
    tracks: ["like JENNIE", "zen", "ExtraL", "Mantra", "Filter", "Seesaw", "Handlebars", "Starlight"] }
];

/* ---------- 7) SILSILAH AGENSI (Fitur 6 Pohon Silsilah di Fandom) ----------
   data=true → badge 📊 Data Tersedia (klik → profil artis di artis.html).
   Seluruh artis database PulseWave (ARTISTS + EXTRA_ARTISTS) berstatus
   data=true lewat STAT_ART. */
var STAT_ART = {
  "BTS": 1, "SEVENTEEN": 1, "TWICE": 1, "Stray Kids": 1, "EXO": 1, "NCT 127": 1, "NCT DREAM": 1,
  "Red Velvet": 1, "BLACKPINK": 1, "AKMU": 1, "I.O.I": 1, "DAY6": 1, "THE BOYZ": 1, "ATEEZ": 1,
  "(G)I-DLE": 1, "ITZY": 1, "TOMORROW X TOGETHER": 1, "TREASURE": 1, "aespa": 1, "ENHYPEN": 1,
  "IVE": 1, "NewJeans": 1, "LE SSERAFIM": 1, "NMIXX": 1, "fromis_9": 1, "&TEAM": 1,
  "ZEROBASEONE": 1, "KISS OF LIFE": 1, "BOYNEXTDOOR": 1, "RIIZE": 1, "PLAVE": 1, "TWS": 1,
  "ILLIT": 1, "BABYMONSTER": 1, "NCT WISH": 1, "RESCENE": 1, "KiiiKiii": 1, "Hearts2Hearts": 1,
  "CORTIS": 1, "ALLDAY PROJECT": 1, "ROSÉ": 1, "JENNIE": 1, "LISA": 1, "G-DRAGON": 1,
  "BIGBANG": 1, "CL": 1, "Taeyeon": 1, "IU": 1, "HUNTR/X": 1, "Soyeon": 1, "Yena": 1, "Yeonjun": 1
};
var TREE = [
  { name: "YG Entertainment", color: "#F43F5E",
    founded: 1996, founder: "Yang Hyun-suk",
    iconic: ["BIGBANG", "2NE1", "BLACKPINK", "TREASURE"],
    history: "Berdiri 1996 oleh Yang Hyun-suk (mantan anggota Seo Taiji and Boys), YG membangun reputasi lewat idol rap-vokal: didukung duo Jinusean & 1TYM sebagai pembuka jalan, lalu BIGBANG (2006) dan 2NE1 (2009) menetapkan formula hip-hop idol modern yang berpengaruh luas. Kesuksesan global datang lewat BLACKPINK (2016) yang kini jadi girl group paling banyak disubscribe di YouTube, disusul generasi belia TREASURE (2020) dan BABYMONSTER (2024). Cabang debut solo member sangat aktif — G-DRAGON, TAEYANG, CL, JENNIE, ROSÉ, dan LISA semuanya membuka karier solo di bawah YG.",
    style: "Gaya musik khas “YG beat” — hip-hop & urban pop yang tegas, tempo agresif, dan swag karisma panggung. MV YG dikenal sinematik gelap-elegan dengan produksi mahal, sementara koreografinya mengutamakan attitude dan stage presence dibanding format besar.",
    survival: "Asal proyek survival: WIN: Who Is Next (2013) menentukan line-up WINNER · Mix & Match (2014) melahirkan iKON · YG Treasure Box (2018–2019) menyeleksi TREASURE · evaluasi pra-debut BABYMONSTER (2023) memilih 7 member final.",
    groups: [
      { name: "BIGBANG",     gen: 2, debut: 2006, data: true,  subs: [{ n: "G-DRAGON", data: true }, { n: "TAEYANG", data: false }, { n: "DAESUNG", data: false }] },
      { name: "2NE1",        gen: 2, debut: 2009, data: true,  subs: [{ n: "CL", data: true }, { n: "BOM", data: false }, { n: "DARA", data: false }] },
      { name: "AKMU",        gen: 3, debut: 2014, data: true,  subs: [] },
      { name: "WINNER",      gen: 3, debut: 2014, data: false, subs: [] },
      { name: "BLACKPINK",   gen: 3, debut: 2016, data: true,  subs: [{ n: "JENNIE", data: true }, { n: "ROSÉ", data: true }, { n: "LISA", data: true }] },
      { name: "TREASURE",    gen: 4, debut: 2020, data: true,  subs: [] },
      { name: "BABYMONSTER", gen: 5, debut: 2024, data: true,  subs: [] }
    ] },
  { name: "SM Entertainment", color: "#22D3EE",
    founded: 1995, founder: "Lee Soo-man",
    iconic: ["TVXQ", "Girls’ Generation", "EXO", "aespa"],
    history: "Pionir sistem idol modern Korea, berdiri 1995 oleh Lee Soo-man. BoA dan TVXQ membuka pasar Jepang, Girls’ Generation (2007) & SHINee (2008) menyatukan generasi ke-2, lalu EXO (2012) dan Red Velvet (2014) memimpin generasi ke-3. NCT (2016) memperkenalkan konsep “unlimited members” dengan sub-unit yang terus bertambah, aespa (2020) membawa narasi metaverse kwangya, RIIZE (2023) dan Hearts2Hearts (2025) melanjutkan pipeline generasi ke-5. Cabang solo & unit ramai: TAEYEON, sub-unit NCT 127/NCT Dream/WayV, GOT the beat, hingga proyek kolaborasi SM Station.",
    style: "Gaya musik khas SMP (SM Music Performance) — pop eksperimental berorientasi koreografi besar, produksi synth futuristik, dan “worldview” sinematik yang menghubungkan tiap comeback dengan semesta cerita (mis. kwangya milik aespa).",
    survival: "Jalur debut: SM Rookies (pra-debut Red Velvet, NCT, aespa) · audisi global tahunan · sistem NCT yang menambah member/sub-unit bertahap tanpa survival show klasik.",
    groups: [
      { name: "TVXQ",              gen: 2, debut: 2003, data: false, subs: [] },
      { name: "Girls’ Generation", gen: 2, debut: 2007, data: false, subs: [{ n: "TAEYEON", data: true }] },
      { name: "SHINee",            gen: 2, debut: 2008, data: false, subs: [] },
      { name: "EXO",               gen: 3, debut: 2012, data: true,  subs: [] },
      { name: "Red Velvet",        gen: 3, debut: 2014, data: true,  subs: [] },
      { name: "NCT 127",           gen: 3, debut: 2016, data: true,  subs: [] },
      { name: "NCT DREAM",         gen: 3, debut: 2016, data: true,  subs: [] },
      { name: "aespa",             gen: 4, debut: 2020, data: true,  subs: [] },
      { name: "RIIZE",             gen: 5, debut: 2023, data: true,  subs: [] },
      { name: "NCT WISH",          gen: 5, debut: 2024, data: true,  subs: [] },
      { name: "Hearts2Hearts",     gen: 5, debut: 2025, data: true,  subs: [] }
    ] },
  { name: "HYBE — dikelompokkan per sub-label", color: "#8B5CF6",
    founded: 2005, founder: "Bang Si-hyuk (BigHit → HYBE, 2021)",
    iconic: ["BTS", "SEVENTEEN", "NewJeans", "LE SSERAFIM"],
    history: "Berawal sebagai BigHit Entertainment (2005) yang nyaris bangkrut, lalu BTS (2013, BigHit Music) meledak menjadi boyband terbesar dunia dan mengubah nama induk menjadi HYBE pada 2021. Arsitektur HYBE unik: multi-label dengan otonomi kreatif — BigHit Music (BTS, TXT, CORTIS), Source Music (LE SSERAFIM), PLEDIS (SEVENTEEN, TWS), Belift Lab (ENHYPEN, ILLIT), ADOR (NewJeans), KOZ (BOYNEXTDOOR), dan HYBE LABELS JAPAN (&TEAM). Ekspansi sub-unit & solo berjalan deras: BSS dari SEVENTEEN, j-hope/RM/V/JUNG KOOK/Agust D dari BTS, hingga unit gabungan antar-label.",
    style: "Gaya musik HYBE menonjolkan storytelling semesta (BTS Universe), lirik personal yang jujur, dan performa rap-vokal seimbang; tiap sub-label punya warna sendiri — dari pop funk NewJeans di ADOR sampai dance-pop presisi SEVENTEEN di PLEDIS.",
    survival: "Asal proyek survival: I-LAND (2020) membentuk ENHYPEN di Belift Lab · R U Next? (2023) melahirkan ILLIT di Belift Lab · PLEDIS memakai “SEVENTEEN TV” pra-debut · ADOR & KOZ menyeleksi via audisi internal. Pengelompokan per sub-label tampil penuh di pohon di bawah.",
    labels: [
      { name: "BigHit Music", groups: [
        { name: "BTS", gen: 3, debut: 2013, data: true, subs: [{ n: "j-hope", data: false }, { n: "RM", data: false }, { n: "V", data: false }, { n: "JUNG KOOK", data: false }, { n: "Agust D", data: false }] },
        { name: "TOMORROW X TOGETHER", gen: 4, debut: 2019, data: true, subs: [] },
        { name: "CORTIS", gen: 5, debut: 2025, data: true, subs: [] } ] },
      { name: "Source Music", groups: [
        { name: "LE SSERAFIM", gen: 4, debut: 2022, data: true, subs: [] } ] },
      { name: "PLEDIS Entertainment", groups: [
        { name: "SEVENTEEN", gen: 3, debut: 2015, data: true, subs: [{ n: "BSS (sub-unit)", data: false }] },
        { name: "TWS",       gen: 5, debut: 2024, data: true, subs: [] } ] },
      { name: "Belift Lab", groups: [
        { name: "ENHYPEN", gen: 4, debut: 2020, data: true, subs: [] },
        { name: "ILLIT",   gen: 5, debut: 2024, data: true, subs: [] } ] },
      { name: "ADOR", groups: [
        { name: "NewJeans", gen: 4, debut: 2022, data: true, subs: [] } ] },
      { name: "KOZ Entertainment", groups: [
        { name: "BOYNEXTDOOR", gen: 5, debut: 2023, data: true, subs: [] } ] },
      { name: "HYBE LABELS JAPAN", groups: [
        { name: "&TEAM", gen: 4, debut: 2022, data: true, subs: [] } ] }
  ] },
  { name: "JYP Entertainment", color: "#F59E0B",
    founded: 1997, founder: "Park Jin-young",
    iconic: ["2PM", "TWICE", "Stray Kids", "ITZY"],
    history: "Berdiri 1997 oleh penyanyi-produser Park Jin-young, JYP meledak lewat god-tier generasi ke-2: Rain, Wonder Girls, 2PM (2008) dan Miss A. TWICE (2015) menjadi girl group nasional Korea-Jepang, disusul gelombang 4th-gen yang produktif — Stray Kids (2018) dan ITZY (2019) — serta NMIXX (2022). Ekspansi sub-unit & solo tetap hidup: 3RACHA (unit produksi Stray Kids), solo member, dan divisi Jepang lewat NiziU. Band DAY6 (2015) menjadi tulang punggung divisi band JYP.",
    style: "Gaya musik khas “JYP style” — pop natural yang punchy, hook mudah nyanyi, vokal berlapis, dan pesan positif; agensi ini juga terkenal memperhatikan kesehatan & karakter artist saat debut.",
    survival: "Asal proyek survival: Hot Blood (2006) untuk 2PM · SIXTEEN (2015) menentukan line-up TWICE · Stray Kids (2017) membentuk Stray Kids sendiri · Nizi Project (2020) melahirkan NiziU untuk pasar Jepang.",
    groups: [
      { name: "2PM",        gen: 2, debut: 2008, data: false, subs: [] },
      { name: "TWICE",      gen: 3, debut: 2015, data: true,  subs: [] },
      { name: "DAY6",       gen: 3, debut: 2015, data: true,  subs: [] },
      { name: "Stray Kids", gen: 4, debut: 2018, data: true,  subs: [{ n: "3RACHA (sub-unit)", data: false }] },
      { name: "ITZY",       gen: 4, debut: 2019, data: true,  subs: [] },
      { name: "NMIXX",      gen: 4, debut: 2022, data: true,  subs: [] }
    ] },
  { name: "Agensi Lainnya (Gen 2 → Gen 5)", color: "#64748B",
    founded: 1995, founder: "jaringan agensi menengah (beragam)",
    iconic: ["IVE", "ATEEZ", "(G)I-DLE", "ZEROBASEONE"],
    history: "Di luar Empat Besar, jaringan agensi menengah tumbuh dari generasi ke-2 (Cube dengan BTOB, 2012; Starship dengan MONSTA X, 2015) hingga generasi ke-4/5 yang sangat kompetitif: (G)I-DLE (Cube, 2018), ATEEZ (KQ, 2018), IVE (Starship, 2021), dan ZEROBASEONE (WAKEONE, 2023) yang dibentuk lewat survival nasional Boys Planet. Musim 2027 memperluas peta ini: THEBLACKLABEL menurunkan ALLDAY PROJECT (2025), VLAST memopulerkan grup virtual PLAVE (2023), Starship menambah KiiiKiii (2025), dan MUDE Entertainment meluncurkan RESCENE (2024).",
    style: "Gaya musik beragam mengikuti identitas tiap agensi — dari synth-pop menyala ATEEZ, retro-dance IVE, girl-crush self-produced (G)I-DLE, sampai EDM-heavy KiiiKiii; banyak memakai formula “one take performance” untuk viral.",
    survival: "Asal proyek survival: Boys Planet (2023) → ZEROBASEONE · Produce 101 season berbeda memberi seluruh X1/IZ*ONE/I.O.I era · fromis_9 lahir dari Idol School (2017) · sebagian besar agensi lain memakai audisi internal & pra-debut trainee.",
    groups: [
      { name: "BTOB",            gen: 2, debut: 2012, data: false, subs: [], agency: "Cube" },
      { name: "MONSTA X",        gen: 3, debut: 2015, data: false, subs: [], agency: "Starship" },
      { name: "I.O.I",           gen: 3, debut: 2016, data: true,  subs: [], agency: "YMC (projek Produce 101)" },
      { name: "THE BOYZ",        gen: 3, debut: 2017, data: true,  subs: [], agency: "ONE HUNDRED (eks IST)" },
      { name: "fromis_9",        gen: 4, debut: 2018, data: true,  subs: [], agency: "ASND (eks PLEDIS)" },
      { name: "(G)I-DLE",        gen: 4, debut: 2018, data: true,  subs: [], agency: "Cube" },
      { name: "ATEEZ",           gen: 4, debut: 2018, data: true,  subs: [], agency: "KQ" },
      { name: "IVE",             gen: 4, debut: 2021, data: true,  subs: [], agency: "Starship" },
      { name: "PLAVE",           gen: 5, debut: 2023, data: true,  subs: [], agency: "VLAST" },
      { name: "ZEROBASEONE",     gen: 5, debut: 2023, data: true,  subs: [], agency: "WAKEONE" },
      { name: "KISS OF LIFE",    gen: 5, debut: 2023, data: true,  subs: [], agency: "S2 Entertainment" },
      { name: "RESCENE",         gen: 5, debut: 2024, data: true,  subs: [], agency: "MUDE Entertainment" },
      { name: "CLOSE YOUR EYES", gen: 5, debut: 2024, data: true,  subs: [], agency: "Belum dikonfirmasi" },
      { name: "KiiiKiii",        gen: 5, debut: 2025, data: true,  subs: [], agency: "Starship" },
      { name: "ALLDAY PROJECT",  gen: 5, debut: 2025, data: true,  subs: [], agency: "THEBLACKLABEL" },
      { name: "ALPHA DRIVE ONE", gen: 5, debut: 2026, data: true,  subs: [], agency: "Belum dikonfirmasi" }
    ] }
];

/* ---------- 8) DATA TOP TIKTOK VIRAL (Kartu 9 Fandom & Hall of Records Charts) ----------
   Skema JSON modular: { meta, songs: [ { id, title, artist, videos, pct, type } ] }.
   Set TIKTOK_CONFIG.mode = "url" untuk memuat TIKTOK_CONFIG.url (data.json/API).
   Musim 2027 bersih: videos & pct mulai dari 0. */
var TIKTOK_CONFIG = { mode: "embed", url: "data.json" };
var TIKTOK_EMBED = {
  meta: { source: "embed (menunggu data Musim 2027)", updated: "1 Jan 2027", unit: "video" },
  songs: [
    { id: "tt-golden",   title: "Golden",      artist: "HUNTR/X",       videos: 0, pct: 0, type: "dance" },
    { id: "tt-jump",     title: "JUMP",        artist: "BLACKPINK",     videos: 0, pct: 0, type: "dance" },
    { id: "tt-whiplash", title: "Whiplash",    artist: "aespa",         videos: 0, pct: 0, type: "dance" },
    { id: "tt-drip",     title: "DRIP",        artist: "BABYMONSTER",   videos: 0, pct: 0, type: "dance" },
    { id: "tt-mantra",   title: "MANTRA",      artist: "JENNIE",        videos: 0, pct: 0, type: "sound" },
    { id: "tt-power",    title: "POWER",       artist: "G-DRAGON",      videos: 0, pct: 0, type: "sound" },
    { id: "tt-chase",    title: "The Chase",   artist: "Hearts2Hearts", videos: 0, pct: 0, type: "dance" },
    { id: "tt-hot",      title: "HOT",         artist: "LE SSERAFIM",   videos: 0, pct: 0, type: "sound" },
    { id: "tt-apt",      title: "APT.",        artist: "ROSÉ",          videos: 0, pct: 0, type: "sound" },
    { id: "tt-batterup", title: "BATTER UP",   artist: "BABYMONSTER",   videos: 0, pct: 0, type: "dance" }
  ]
};

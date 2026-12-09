/* =====================================================
   PULSEWAVE — script.js
   Satu file JS untuk seluruh halaman (index, artis, charts, ...).
   Ubah data/logika di sini -> semua halaman otomatis ikut.

   DAFTAR ISI
   1) Tema 3 mode (Terang / Gelap / Otomatis) — semua halaman
   2) Chip fokus artis (tanpa tombol silang)  — semua halaman
   3) Utilitas UI (menu mobile, pencarian, tahun footer)
   4) Modul per halaman — dijalankan otomatis sesuai
      atribut <body data-page="...">:
      - "beranda" → grafik live + polling + Top 10  (initBeranda)
      - "artis"   → direktori artis + pilih fokus   (initArtis)
      - "charts"  → tabel peringkat lengkap per platform + prediksi milestone
                    + slot iklan 970×90 + kalender rilis & comeback (initCharts)
      - "events"  → hero & hitung mundur real-time acara terdekat (SBS Gayo
                    Daejeon 2026 — 24–25 Des) + grid kartu Awards & Festival
                    2026–2027 dengan tampilan detail stage chart 2 kolom ala
                    kpop-shows.com + jadwal tur dunia & konser (initEvents)
      - "fandom"  → bar status pemain (username · fandom · poin real-time)
                    + grid 7 fitur komunitas: polling mingguan, polling
                    tahunan, prediksi awards (satu-satunya penghasil poin),
                    klasemen pemain & fandom, ulasan & rating album + kartu
                    PNG (html2canvas), silsilah agensi, PWMA formula bobot
                    (initFandom)
      Semua modul mengikuti Sistem Fokus Artis (localStorage.selectedArtist):
      indikator fokus tampil sebagai chip kecil 🎯 di dekat menu Artis pada
      Navbar — tanpa panel status besar di badan halaman.
===================================================== */
(function(){
"use strict";

/* ---------- 1) PENGATURAN TEMA: Terang / Gelap / Otomatis ---------- */
var THEME_KEY = "pulsewave-theme";           // pilihan tersimpan: light | dark | auto
var root = document.documentElement;
var themeBtns = document.querySelectorAll(".theme-btn");
var prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

var chart = null;   /* instance Chart.js — hanya terisi di halaman Beranda */
var chartThemeHooks = [];  /* grafik halaman lain (mis. Grafik Titik Besar Events) mendaftar di sini */
function cssVar(name){
  return getComputedStyle(root).getPropertyValue(name).trim() || "#94A3B8";
}
/* Grafik Beranda ikut berganti tema; halaman lain mendaftarkan hook-nya sendiri */
function refreshChartTheme(){
  if(chart){
    chart.options.scales.x.ticks.color = cssVar("--text-muted");
    chart.options.scales.y.ticks.color = cssVar("--text-muted");
    chart.options.scales.y.grid.color = cssVar("--border-color");
    chart.update("none");
  }
  for(var i = 0; i < chartThemeHooks.length; i++){ try{ chartThemeHooks[i](); }catch(e){} }
}

function applyTheme(mode, persist){
  root.dataset.theme = mode;                 // CSS membaca data-theme (auto = ikuti sistem)
  if(persist){ try{ localStorage.setItem(THEME_KEY, mode); }catch(e){} }
  themeBtns.forEach(function(btn){
    var on = btn.dataset.mode === mode;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  if(typeof refreshChartTheme === "function") refreshChartTheme();
}

var savedMode = "auto";
try{ savedMode = localStorage.getItem(THEME_KEY) || "auto"; }catch(e){}
applyTheme(savedMode, false);

themeBtns.forEach(function(btn){
  btn.addEventListener("click", function(){ applyTheme(btn.dataset.mode, true); });
});
/* Jika mode otomatis, grafik ikut menyesuaikan saat sistem pengunjung ganti tema */
if(prefersDark.addEventListener){
  prefersDark.addEventListener("change", function(){
    var cur = "auto";
    try{ cur = localStorage.getItem(THEME_KEY) || "auto"; }catch(e){}
    if(cur === "auto" && typeof refreshChartTheme === "function") refreshChartTheme();
  });
}

/* ---------- 2) SISTEM ARTIS: indikator tanpa tombol silang ---------- */
/* Bawaan: "Semua Artis". Jika pengunjung memilih 1 artis di halaman Artis
   (localStorage.selectedArtist), tampilkan chip 🎯 di dekat menu Artis.
   Tidak ada tombol ✕ — ganti/kembali lewat menu Artis di header. */
var artistChip = document.getElementById("artistChip");
var selectedArtist = null;
try{ selectedArtist = localStorage.getItem("selectedArtist"); }catch(e){}
if(selectedArtist && selectedArtist.trim()){
  artistChip.innerHTML = "🎯 <b></b>";
  artistChip.querySelector("b").textContent = selectedArtist.trim().toUpperCase();
  artistChip.hidden = false;
  document.title = selectedArtist.trim().toUpperCase() + " · PulseWave";
}

/* ---------- 3) UTILITAS UI (semua halaman) ---------- */
/* Menu mobile */
var navbar = document.getElementById("navbar");
var burger = document.getElementById("hamburger");
burger.addEventListener("click", function(){
  var open = navbar.classList.toggle("open");
  burger.setAttribute("aria-expanded", open ? "true" : "false");
});
document.addEventListener("click", function(e){
  if(navbar.classList.contains("open") && !navbar.contains(e.target)){
    navbar.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }
});
/* Pencarian navbar (UI saja di fase ini) */
document.getElementById("searchForm").addEventListener("submit", function(e){
  e.preventDefault();
  document.getElementById("searchInput").blur();
});
/* Tahun footer */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- 3b) DATA & HELPER BERSAMA (dipakai lintas halaman) ----------
   Thumbnail artis, registri jenis lagu (badge), formatter angka & tanggal.
   Dipakai oleh initCharts (tabel peringkat) dan initEvents (penampilan
   panggung + lineup acara + tur). Menambah artis/jenis baru cukup di sini. */

/* Thumbnail katalog (gaya kartu artis di Direktori): inisial + gradasi warna artis */
var THUMB = {
  "ROSÉ":          { ini: "RS",  c1: "#F472B6", c2: "#FDBA74" },
  "BTS":           { ini: "BTS", c1: "#8B5CF6", c2: "#C4B5FD" },
  "BLACKPINK":     { ini: "BP",  c1: "#FF4E9B", c2: "#FF9EC4" },
  "HUNTR/X":       { ini: "HX",  c1: "#7C3AED", c2: "#EC4899" },
  "JENNIE":        { ini: "JN",  c1: "#E11D48", c2: "#F97316" },
  "BABYMONSTER":   { ini: "BM",  c1: "#FF5E7A", c2: "#FF9E9E" },
  "Stray Kids":    { ini: "SKZ", c1: "#EF4444", c2: "#FCA5A5" },
  "SEVENTEEN":     { ini: "SVT", c1: "#FB7BB2", c2: "#7FB3F5" },
  "G-DRAGON":      { ini: "GD",  c1: "#A3E635", c2: "#FACC15" },
  "aespa":         { ini: "AE",  c1: "#22D3EE", c2: "#818CF8" },
  "LE SSERAFIM":   { ini: "LSF", c1: "#0EA5E9", c2: "#67E8F9" },
  "NewJeans":      { ini: "NJ",  c1: "#60A5FA", c2: "#93C5FD" },
  "LISA":          { ini: "LI",  c1: "#F59E0B", c2: "#FDE047" },
  "TREASURE":      { ini: "TRS", c1: "#38BDF8", c2: "#6366F1" },
  "Hearts2Hearts": { ini: "H2H", c1: "#FF4D6D", c2: "#FFB37F" },
  "BIGBANG":       { ini: "BB",  c1: "#FACC15", c2: "#EA580C" },
  "CL":            { ini: "CL",  c1: "#F43F5E", c2: "#A855F7" }
};

/* ====== REGISTRI JENIS LAGU — badge warna di samping judul (semua platform) ======
   lbl = label lengkap (tooltip) · short = teks badge · c = warna identitas.
   Mendukung 29 jenis lagu; menambah jenis baru cukup menambah entri di sini. */
var STYPES = {
  title:       { lbl: "Title Track",                   short: "Title Track",    c: "#7C3AED" },
  dtitle:      { lbl: "Double Title Track",            short: "Double Title",   c: "#A855F7" },
  pre:         { lbl: "Pre-Release Single",            short: "Pre-Release",    c: "#E11D48" },
  bside:       { lbl: "B-Side Track",                  short: "B-Side",         c: "#64748B" },
  pbside:      { lbl: "Promoted B-Side",               short: "Promo B-Side",   c: "#0891B2" },
  debut:       { lbl: "Debut Song",                    short: "Debut",          c: "#059669" },
  digital:     { lbl: "Digital Single",                short: "Digital Single", c: "#2563EB" },
  ost:         { lbl: "OST (Original Soundtrack)",     short: "OST",            c: "#D97706" },
  fan:         { lbl: "Fan Song",                      short: "Fan Song",       c: "#DB2777" },
  solo:        { lbl: "Solo Track",                    short: "Solo",           c: "#EA580C" },
  unit:        { lbl: "Unit Track",                    short: "Unit",           c: "#0D9488" },
  intro:       { lbl: "Intro",                         short: "Intro",          c: "#6366F1" },
  interlude:   { lbl: "Interlude",                     short: "Interlude",      c: "#8B5CF6" },
  outro:       { lbl: "Outro",                         short: "Outro",          c: "#4F46E5" },
  skit:        { lbl: "Skit",                          short: "Skit",           c: "#94A3B8" },
  hidden:      { lbl: "Hidden Track",                  short: "Hidden",         c: "#52525B" },
  bonus:       { lbl: "Bonus Track",                   short: "Bonus",          c: "#65A30D" },
  unofficial:  { lbl: "Unofficial/SoundCloud Release", short: "SoundCloud",     c: "#71717A" },
  remake:      { lbl: "Remake/Cover Song",             short: "Remake",         c: "#CA8A04" },
  collab:      { lbl: "Collaboration/Featuring",       short: "Collab",         c: "#16A34A" },
  special:     { lbl: "Special/Project Single",        short: "Special",        c: "#C026D3" },
  remix:       { lbl: "Remix",                         short: "Remix",          c: "#4F46E5" },
  engjp:       { lbl: "English/Japanese Version",      short: "ENG/JP Ver.",    c: "#0284C7" },
  acoustic:    { lbl: "Acoustic Version",              short: "Acoustic",       c: "#92400E" },
  spdup:       { lbl: "Sped Up Version",               short: "Sped Up",        c: "#8B5CF6" },
  instrumental:{ lbl: "Instrumental",                  short: "Instrumental",   c: "#78716C" },
  acapella:    { lbl: "Acapella",                      short: "Acapella",       c: "#BE123C" },
  demo:        { lbl: "Demo Version",                  short: "Demo",           c: "#C2410C" },
  live:        { lbl: "Live Version",                  short: "Live",           c: "#DC2626" }
};
/* hex → rgba transparan utk latar badge (ikon dari warna yang sama) */
function tint(hex, a){
  return "rgba(" + parseInt(hex.slice(1, 3), 16) + "," + parseInt(hex.slice(3, 5), 16) + "," +
         parseInt(hex.slice(5, 7), 16) + "," + a + ")";
}
/* Badge jenis lagu: teks pendek + label lengkap saat kursor diarahkan */
function stypeBadge(key){
  var t = STYPES[key] || { lbl: key, short: String(key).toUpperCase(), c: "#64748B" };
  return '<i class="stype-badge" title="Jenis lagu: ' + t.lbl + '" style="color:' + t.c +
         ';background:' + tint(t.c, .12) + '">' + t.short + '</i>';
}

var MONTHS = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function fmtDate(iso){
  var d = new Date(iso + "T00:00:00");
  return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
}

/* Formatter angka gaya Indonesia: 1,23 M (miliar) · 45,6 Jt (juta) · 789 rb */
function fmtBig(n){
  function part(x){
    var s = x >= 100 ? x.toFixed(0) : (x >= 10 ? x.toFixed(1) : x.toFixed(2));
    /* Hapus nol tak berguna HANYA di belakang desimal ("2,10" -> "2,1",
       "30,0" -> "30") — nol di belakang bilangan bulat tetap utuh ("890"). */
    s = s.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "").replace(".", ",");
    return s;
  }
  if(n >= 1e9) return part(n / 1e9) + " M";
  if(n >= 1e6) return part(n / 1e6) + " Jt";
  if(n >= 1e3) return part(n / 1e3) + " rb";
  return String(Math.round(n));
}

/* ---------- 3b-bis) TOMBOL ← KEMBALI DI NAVBAR (semua tampilan detail) ----------
   Detail Profil Artis · Detail Album · Song Tracker · Detail Stage Chart Events
   · Detail Fitur Fandom · Detail Agensi: tombol kembali di dalam kartu/konten
   dihapus dan digantikan SATU tombol rapi di pojok kiri atas Navbar tepat di
   sebelah logo K-POP PULSE. Tombol hanya muncul saat tampilan detail terbuka
   dan hilang kembali saat berada di halaman utama. */
var navBackBtn = null;
function ensureNavBack(){
  if(navBackBtn) return navBackBtn;
  var inner = navbar.querySelector(".nav-inner");
  if(!inner) return null;
  navBackBtn = document.createElement("button");
  navBackBtn.type = "button";
  navBackBtn.className = "nav-back";
  navBackBtn.id = "navBack";
  navBackBtn.hidden = true;
  navBackBtn.setAttribute("aria-label", "Kembali ke tampilan sebelumnya");
  inner.insertBefore(navBackBtn, inner.firstChild);
  return navBackBtn;
}
function setNavBack(label, fn){
  var b = ensureNavBack();
  if(!b) return;
  b.textContent = label;
  b.hidden = false;
  b.onclick = fn;
}
function clearNavBack(){
  if(navBackBtn){ navBackBtn.hidden = true; navBackBtn.onclick = null; }
}
/* Probe per halaman (diisi modul halaman): mengembalikan {label, fn} untuk
   tampilan detail yang terbuka DI BAWAH Song Tracker, atau null bila tidak ada. */
var NAVBACK_PROBE = null;
function refreshNavBack(){
  var r = null;
  try{ r = NAVBACK_PROBE ? NAVBACK_PROBE() : null; }catch(e){ r = null; }
  if(r && r.fn) setNavBack(r.label, r.fn);
  else clearNavBack();
}

/* ---------- 3b-ter) DROPDOWN RENTANG WAKTU SERAGAM (semua grafik) ----------
   Tepat 6 pilihan di SEMUA grafik website: 1 Hari · 1 Minggu · 1 Bulan ·
   6 Bulan · 1 Tahun · Semua. Setiap pilihan memperbarui kurva & label sumbu
   waktu secara interaktif (lihat tiap modul grafik di bawah). */
var RANGE_OPTS = [
  ["1H",  "1 Hari"],
  ["1M",  "1 Minggu"],
  ["1B",  "1 Bulan"],
  ["6B",  "6 Bulan"],
  ["1T",  "1 Tahun"],
  ["all", "Semua"]
];
function rangeSelectHTML(id, cur, aria){
  var html = '<label class="range-dd" for="' + id + '"><span>Rentang Waktu</span>' +
    '<select class="range-select" id="' + id + '"' + (aria ? ' aria-label="' + aria + '"' : "") + '>';
  RANGE_OPTS.forEach(function(o){
    html += '<option value="' + o[0] + '"' + (cur === o[0] ? " selected" : "") + '>' + o[1] + '</option>';
  });
  return html + '</select></label>';
}
/* Label sumbu waktu per jenis titik: jam (1H) · tanggal (1M/1B/6B) · bulan (1T/all) */
function axisHourLabels(n){
  var out = [], d, i;
  for(i = n - 1; i >= 0; i--){
    d = new Date(Date.now() - i * 3600000);
    out.push(String(d.getHours()).padStart(2, "0") + ":00");
  }
  return out;
}
function axisDateLabels(n, stepMs){
  var out = [], d, i;
  for(i = n - 1; i >= 0; i--){
    d = new Date(Date.now() - i * stepMs);
    out.push(d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear());
  }
  return out;
}
function axisMonthLabels(n){
  var out = [], d, i, now = new Date();
  for(i = 0; i < n; i++){
    d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    out.push(d.toLocaleDateString("id-ID", { month: "short", year: "numeric" }));
  }
  return out;
}
/* Label sumbu untuk satu kunci rentang (dipakai grafik profil, song tracker,
   tren charts): 1H per jam · 1M/1B per hari · 6B per minggu · 1T/all per bulan */
function axisLabelsForRange(key, n){
  if(key === "1H") return axisHourLabels(n);
  if(key === "1M" || key === "1B") return axisDateLabels(n, 86400000);
  if(key === "6B") return axisDateLabels(n, 7 * 86400000);
  return axisMonthLabels(n);
}

/* ---------- 3b-quater) SELISIH GABUNGAN: ANGKA PASTI + PERSENTASE ----------
   Contoh tampilan: ▲ +125.400 (+4,2%) hijau saat naik · ▼ −12.300 (−1,1%)
   merah saat turun. Dipakai daftar lagu, tabel chart, katalog platform &
   tabel album di seluruh halaman. */
function deltaNumOf(daily, pct){
  /* Angka pasti = kenaikan harian × |%| — konsisten dgn formula Album Tracker */
  var n = Math.round(Math.max(0, daily) * Math.abs(pct) / 100);
  return pct < 0 ? -n : n;
}
function deltaPctHTML(num, pct, fmtFn){
  var f = fmtFn || fmtBig;
  var n = Math.round(Math.abs(num));
  var p = Math.round(pct * 10) / 10;
  if(!n || Math.abs(p) < 0.05) return '<span class="tdelta flat">– tetap</span>';
  var up = num > 0;                              /* naik = ▲ hijau · turun = ▼ merah */
  var numTxt = (num > 0 ? "+" : "−") + f(n);
  var pctTxt = (p > 0 ? "+" : "−") + String(Math.abs(p)).replace(".", ",") + "%";
  return '<span class="tdelta ' + (up ? "up" : "down") + '">' + (up ? "▲" : "▼") + " " +
         numTxt + ' <small>(' + pctTxt + ')</small></span>';
}

/* =====================================================
   3c) DATA GLOBAL ARTIS + KATALOG LAGU (dipakai lintas halaman)
   Sebelumnya data artis & lagu hanya hidup di modul artis/charts; kini
   dinaikkan ke skop global agar Halaman Profil Artis (artis.html) dan
   Song Tracker di SEMUA halaman memakai satu sumber angka yang sama.
   Angka merupakan estimasi agregat simulasi demo.
===================================================== */

/* Direktori artis utama (kartu Direktori di artis.html). Kolom yt/sp/me =
   string tampilan kartu (M = miliar · Jt = juta); total karier numerik per
   platform untuk profil artis ada di ARTIST_TOTALS di bawah. */
var ARTISTS = [
  { name: "BTS",           ini: "BTS", gen: 3, debut: "13 Juni 2013",     agency: "BigHit Music (HYBE)",  members: 7,  fandom: "ARMY",     ac: "#8B5CF6", ac2: "#C4B5FD", yt: "36,8 M", sp: "40,2 Jt", me: "4,1 M"   },
  { name: "SEVENTEEN",     ini: "SVT", gen: 3, debut: "26 Mei 2015",      agency: "PLEDIS Entertainment", members: 13, fandom: "CARAT",    ac: "#FB7BB2", ac2: "#7FB3F5", yt: "12,7 M", sp: "17,8 Jt", me: "2,3 M"   },
  { name: "BLACKPINK",     ini: "BP",  gen: 3, debut: "8 Agustus 2016",   agency: "YG Entertainment",     members: 4,  fandom: "BLINK",    ac: "#FF4E9B", ac2: "#FFC2E0", yt: "43,4 M", sp: "31,6 Jt", me: "1,4 M"   },
  { name: "Stray Kids",    ini: "SKZ", gen: 4, debut: "25 Maret 2018",    agency: "JYP Entertainment",    members: 8,  fandom: "STAY",     ac: "#EF4444", ac2: "#FCA5A5", yt: "14,2 M", sp: "23,5 Jt", me: "940 Jt"  },
  { name: "TREASURE",      ini: "TRS", gen: 4, debut: "7 Agustus 2020",   agency: "YG Entertainment",     members: 10, fandom: "TEUME",    ac: "#38BDF8", ac2: "#6366F1", yt: "2,4 M",  sp: "5,1 Jt",  me: "338 Jt"  },
  { name: "aespa",         ini: "AE",  gen: 4, debut: "17 November 2020", agency: "SM Entertainment",     members: 4,  fandom: "MY",       ac: "#22D3EE", ac2: "#818CF8", yt: "5,6 M",  sp: "13,4 Jt", me: "1,2 M"   },
  { name: "NewJeans",      ini: "NJ",  gen: 5, debut: "22 Juli 2022",     agency: "ADOR (HYBE)",          members: 5,  fandom: "BUNNIES",  ac: "#60A5FA", ac2: "#93C5FD", yt: "5,2 M",  sp: "12,6 Jt", me: "2,9 M"   },
  { name: "BABYMONSTER",   ini: "BM",  gen: 5, debut: "1 April 2024",     agency: "YG Entertainment",     members: 7,  fandom: "MONSTIEZ", ac: "#FF5E7A", ac2: "#FF9E9E", yt: "2,1 M",  sp: "6,8 Jt",  me: "210 Jt"  },
  { name: "Hearts2Hearts", ini: "H2H", gen: 5, debut: "24 Februari 2025", agency: "SM Entertainment",     members: 8,  fandom: "S2U",      ac: "#FF4D6D", ac2: "#FFB37F", yt: "412 Jt", sp: "3,2 Jt",  me: "120 Jt"  }
];

/* Artis solo/unit tambahan dengan profil lengkap — dipakai Pohon Silsilah
   (lencana 📊), Halaman Profil Artis (artis.html#profil=Nama) & Song Tracker. */
var EXTRA_ARTISTS = [
  { name: "ROSÉ",     ini: "RS",  gen: 3, debut: "8 Agustus 2016",        agency: "YG Entertainment",            members: 1,  fandom: "BLINK",   ac: "#F472B6", ac2: "#FDBA74" },
  { name: "JENNIE",   ini: "JN",  gen: 3, debut: "8 Agustus 2016",        agency: "YG Entertainment",            members: 1,  fandom: "BLINK",   ac: "#E11D48", ac2: "#F97316" },
  { name: "LISA",     ini: "LI",  gen: 3, debut: "8 Agustus 2016",        agency: "YG Entertainment",            members: 1,  fandom: "BLINK",   ac: "#F59E0B", ac2: "#FDE047" },
  { name: "G-DRAGON", ini: "GD",  gen: 2, debut: "19 Agustus 2006",       agency: "YG Entertainment",            members: 1,  fandom: "VIP",     ac: "#A3E635", ac2: "#FACC15" },
  { name: "BIGBANG",  ini: "BB",  gen: 2, debut: "19 Agustus 2006",       agency: "YG Entertainment",            members: 4,  fandom: "VIP",     ac: "#FACC15", ac2: "#EA580C" },
  { name: "CL",       ini: "CL",  gen: 2, debut: "21 Mei 2009",           agency: "YG Entertainment (2NE1)",     members: 1,  fandom: "GZB",     ac: "#F43F5E", ac2: "#A855F7" },
  { name: "HUNTR/X",  ini: "HX",  gen: 0, debut: "4 Juli 2025",           agency: "Proyek Film KPop Demon Hunters", members: 3, fandom: "HUNTERS", ac: "#7C3AED", ac2: "#EC4899" }
];

/* Total karier numerik per platform utk Halaman Profil Artis:
   yt = Total Tayangan YouTube (seluruh MV resmi) · sp = Total Streaming Spotify
   · me = Total Stream MelOn (estimasi kumulatif) — skala karier keseluruhan. */
var ARTIST_TOTALS = {
  "BTS":           { yt: 36.8e9, sp: 6.4e9,  me: 4.1e9  },
  "SEVENTEEN":     { yt: 12.7e9, sp: 2.9e9,  me: 2.3e9  },
  "BLACKPINK":     { yt: 43.4e9, sp: 5.2e9,  me: 1.4e9  },
  "Stray Kids":    { yt: 14.2e9, sp: 3.8e9,  me: 0.94e9 },
  "TREASURE":      { yt: 2.4e9,  sp: 0.82e9, me: 0.338e9},
  "aespa":         { yt: 5.6e9,  sp: 2.2e9,  me: 1.2e9  },
  "NewJeans":      { yt: 5.2e9,  sp: 2.1e9,  me: 2.9e9  },
  "BABYMONSTER":   { yt: 2.1e9,  sp: 1.1e9,  me: 0.21e9 },
  "Hearts2Hearts": { yt: 0.412e9,sp: 0.5e9,  me: 0.12e9 },
  "ROSÉ":          { yt: 3.4e9,  sp: 3.9e9,  me: 0.62e9 },
  "JENNIE":        { yt: 2.4e9,  sp: 2.6e9,  me: 0.48e9 },
  "LISA":          { yt: 2.1e9,  sp: 2.4e9,  me: 0.41e9 },
  "G-DRAGON":      { yt: 3.1e9,  sp: 3.1e9,  me: 0.72e9 },
  "BIGBANG":       { yt: 5.4e9,  sp: 4.6e9,  me: 0.88e9 },
  "CL":            { yt: 0.9e9,  sp: 0.8e9,  me: 0.18e9 },
  "HUNTR/X":       { yt: 1.1e9,  sp: 1.2e9,  me: 0.31e9 }
};

/* ====== KATALOG LAGU GLOBAL (26 lagu tabel peringkat Charts) ======
   stype = jenis lagu (kunci STYPES) · unit = album|single · vid = MV|PV|DP
   · rel = tanggal rilis · yt/ytl/ytg = views, likes & pertumbuhan mingguan
   YouTube · sp/spd/spChg = streaming, pertumbuhan harian & perubahan %
   Spotify · me/mew/meTop/meHot/meDly/meDlt/meLikes = statistik MelOn
   · target/spTarget/meTarget = milestone berikutnya per platform. */
var CHART_SONGS = [
  { song: "APT.",              artist: "ROSÉ",          stype: "collab",  unit: "single", vid: "MV", rel: "2025-10-18", yt: 3.05e9, ytl: 33.5e6, ytg: 6.2e6, sp: 1.62e9, spd: 4.2e5,  spChg: 0.8,  spTarget: 2e9,   me: 2.92e8, mew: 1.83e5, meTop: 3,  meHot: 22, meDly: 18, meDlt: 4,  meLikes: 244e3, meTarget: 3e8,   target: 3.5e9 },
  { song: "Dynamite",          artist: "BTS",           stype: "digital", unit: "single", vid: "MV", rel: "2020-08-21", yt: 2.10e9, ytl: 34.0e6, ytg: 3.4e6, sp: 1.86e9, spd: 3.1e5,  spChg: -0.4, spTarget: 2e9,   me: 3.84e8, mew: 9.6e4,  meTop: 1,  meHot: 58, meDly: 21, meDlt: 3,  meLikes: 655e3, meTarget: 4e8,   target: 2.5e9 },
  { song: "Boy With Luv",      artist: "BTS",           stype: "title",   unit: "album",  vid: "MV", rel: "2019-04-12", yt: 1.35e9, ytl: 21.0e6, ytg: 1.2e6, sp: 1.12e9, spd: 1.4e5,  spChg: -0.6, spTarget: 1.2e9, me: 4.06e8, mew: 8.8e4,  meTop: 1,  meHot: 46, meDly: 15, meDlt: -2, meLikes: 712e3, meTarget: 4.5e8, target: 1.5e9 },
  { song: "How You Like That", artist: "BLACKPINK",     stype: "digital", unit: "single", vid: "MV", rel: "2020-06-26", yt: 1.31e9, ytl: 28.0e6, ytg: 2.2e6, sp: 8.9e8,  spd: 1.6e5,  spChg: -0.8, spTarget: 1e9,   me: 2.62e8, mew: 6.2e4,  meTop: 1,  meHot: 63, meDly: 26, meDlt: -3, meLikes: 578e3, meTarget: 3e8,   target: 1.5e9 },
  { song: "Pink Venom",        artist: "BLACKPINK",     stype: "pre",     unit: "single", vid: "MV", rel: "2022-08-19", yt: 9.85e8, ytl: 19.8e6, ytg: 2.6e6, sp: 6.8e8,  spd: 1.9e5,  spChg: -0.3, spTarget: 7e8,   me: 2.24e8, mew: 7.4e4,  meTop: 1,  meHot: 66, meDly: 29, meDlt: -4, meLikes: 389e3, meTarget: 2.5e8, target: 1e9   },
  { song: "Golden",            artist: "HUNTR/X",       stype: "ost",     unit: "single", vid: "MV", rel: "2025-07-04", yt: 9.2e8,  ytl: 16.2e6, ytg: 8.9e6, sp: 7.45e8, spd: 5.6e5,  spChg: 2.1,  spTarget: 1e9,   me: 1.84e8, mew: 2.26e5, meTop: 1,  meHot: 7,  meDly: 5,  meDlt: 1,  meLikes: 96e3,  meTarget: 2e8,   target: 1e9   },
  { song: "JUMP",              artist: "BLACKPINK",     stype: "digital", unit: "single", vid: "MV", rel: "2025-07-11", yt: 6.1e8,  ytl: 8.9e6,  ytg: 3.8e6, sp: 4.15e8, spd: 3.6e5,  spChg: 1.2,  spTarget: 5e8,   me: 1.41e8, mew: 1.42e5, meTop: 4,  meHot: 23, meDly: 19, meDlt: 2,  meLikes: 87e3,  meTarget: 1.5e8, target: 7e8   },
  { song: "MANTRA",            artist: "JENNIE",        stype: "digital", unit: "single", vid: "MV", rel: "2024-10-11", yt: 4.9e8,  ytl: 6.8e6,  ytg: 2.9e6, sp: 4.68e8, spd: 2.4e5,  spChg: 0.5,  spTarget: 5e8,   me: 1.33e8, mew: 8.2e4,  meTop: 5,  meHot: 29, meDly: 25, meDlt: 1,  meLikes: 118e3, meTarget: 1.5e8, target: 5e8   },
  { song: "DRIP",              artist: "BABYMONSTER",   stype: "title",   unit: "album",  vid: "MV", rel: "2024-11-01", yt: 4.6e8,  ytl: 5.6e6,  ytg: 5.1e6, sp: 2.88e8, spd: 2.2e5,  spChg: 1.4,  spTarget: 3e8,   me: 1.62e8, mew: 2.04e5, meTop: 2,  meHot: 12, meDly: 7,  meDlt: 3,  meLikes: 183e3, meTarget: 2e8,   target: 5e8   },
  { song: "S-Class",           artist: "Stray Kids",    stype: "title",   unit: "album",  vid: "PV", rel: "2023-06-02", yt: 4.4e8,  ytl: 6.1e6,  ytg: 1.9e6, sp: 3.96e8, spd: 1.1e5,  spChg: -0.2, spTarget: 4e8,   me: 1.91e8, mew: 6.4e4,  meTop: 1,  meHot: 44, meDly: 23, meDlt: -1, meLikes: 267e3, meTarget: 2e8,   target: 5e8   },
  { song: "Super",             artist: "SEVENTEEN",     stype: "title",   unit: "album",  vid: "DP", rel: "2023-04-24", yt: 4.2e8,  ytl: 5.9e6,  ytg: 2.8e6, sp: 3.48e8, spd: 1.3e5,  spChg: 0.3,  spTarget: 4e8,   me: 2.43e8, mew: 7.8e4,  meTop: 1,  meHot: 21, meDly: 8,  meDlt: 2,  meLikes: 362e3, meTarget: 2.5e8, target: 5e8   },
  { song: "POWER",             artist: "G-DRAGON",      stype: "digital", unit: "single", vid: "MV", rel: "2024-10-29", yt: 3.9e8,  ytl: 4.7e6,  ytg: 3.4e6, sp: 3.02e8, spd: 2.6e5,  spChg: 1.8,  spTarget: 4e8,   me: 1.28e8, mew: 1.16e5, meTop: 3,  meHot: 15, meDly: 13, meDlt: 5,  meLikes: 134e3, meTarget: 1.5e8, target: 4e8   },
  { song: "MANIAC",            artist: "Stray Kids",    stype: "title",   unit: "album",  vid: "DP", rel: "2022-03-18", yt: 3.6e8,  ytl: 4.4e6,  ytg: 1.6e6, sp: 2.84e8, spd: 0.9e5,  spChg: -0.5, spTarget: 3e8,   me: 1.31e8, mew: 5.4e4,  meTop: 2,  meHot: 77, meDly: 38, meDlt: -2, meLikes: 231e3, meTarget: 1.5e8, target: 4e8   },
  { song: "Whiplash",          artist: "aespa",         stype: "title",   unit: "album",  vid: "PV", rel: "2024-10-21", yt: 3.4e8,  ytl: 4.6e6,  ytg: 4.2e6, sp: 2.54e8, spd: 1.8e5,  spChg: 0.9,  spTarget: 3e8,   me: 2.68e8, mew: 1.72e5, meTop: 2,  meHot: 19, meDly: 11, meDlt: 1,  meLikes: 208e3, meTarget: 3e8,   target: 4e8   },
  { song: "HOT",               artist: "LE SSERAFIM",   stype: "title",   unit: "album",  vid: "PV", rel: "2025-03-14", yt: 3.2e8,  ytl: 3.9e6,  ytg: 1.8e6, sp: 2.46e8, spd: 1.5e5,  spChg: 0.6,  spTarget: 3e8,   me: 2.14e8, mew: 8.4e4,  meTop: 4,  meHot: 20, meDly: 14, meDlt: 2,  meLikes: 149e3, meTarget: 2.5e8, target: 3.5e8 },
  { song: "Supernova",         artist: "aespa",         stype: "dtitle",  unit: "album",  vid: "DP", rel: "2024-05-27", yt: 3.15e8, ytl: 4.8e6,  ytg: 2.4e6, sp: 2.97e8, spd: 1.7e5,  spChg: 0.7,  spTarget: 3.5e8, me: 3.31e8, mew: 9.2e4,  meTop: 1,  meHot: 18, meDly: 6,  meDlt: 2,  meLikes: 356e3, meTarget: 3.5e8, target: 4e8   },
  { song: "Don't Wanna Cry",   artist: "SEVENTEEN",     stype: "title",   unit: "album",  vid: "DP", rel: "2017-05-22", yt: 3.1e8,  ytl: 3.6e6,  ytg: 0.9e6, sp: 3.52e8, spd: 0.8e5,  spChg: -0.5, spTarget: 4e8,   me: 2.83e8, mew: 5.8e4,  meTop: 1,  meHot: 71, meDly: 34, meDlt: -5, meLikes: 421e3, meTarget: 3e8,   target: 4e8   },
  { song: "Super Shy",         artist: "NewJeans",      stype: "pre",     unit: "single", vid: "MV", rel: "2023-07-06", yt: 2.9e8,  ytl: 3.2e6,  ytg: 1.1e6, sp: 4.52e8, spd: 1.2e5,  spChg: -0.1, spTarget: 5e8,   me: 2.96e8, mew: 6.6e4,  meTop: 2,  meHot: 24, meDly: 12, meDlt: -1, meLikes: 297e3, meTarget: 3e8,   target: 3e8   },
  { song: "Moonlit Floor",     artist: "LISA",          stype: "remake",  unit: "single", vid: "MV", rel: "2024-10-03", yt: 2.7e8,  ytl: 2.9e6,  ytg: 2.1e6, sp: 2.08e8, spd: 1.4e5,  spChg: 0.4,  spTarget: 2.5e8, me: 1.18e8, mew: 7.6e4,  meTop: 6,  meHot: 38, meDly: 31, meDlt: -3, meLikes: 74e3,  meTarget: 1.5e8, target: 3e8   },
  { song: "Ditto",             artist: "NewJeans",      stype: "pre",     unit: "single", vid: "MV", rel: "2022-12-19", yt: 2.6e8,  ytl: 3.1e6,  ytg: 0.8e6, sp: 4.15e8, spd: 1.0e5,  spChg: -0.2, spTarget: 5e8,   me: 3.58e8, mew: 5.2e4,  meTop: 1,  meHot: 31, meDly: 9,  meDlt: 1,  meLikes: 388e3, meTarget: 4e8,   target: 3e8   },
  { song: "SUPERNATURAL",      artist: "NewJeans",      stype: "dtitle",  unit: "single", vid: "MV", rel: "2024-06-21", yt: 2.5e8,  ytl: 2.7e6,  ytg: 1.2e6, sp: 2.62e8, spd: 1.3e5,  spChg: 0.2,  spTarget: 3e8,   me: 2.46e8, mew: 5.6e4,  meTop: 3,  meHot: 27, meDly: 16, meDlt: -2, meLikes: 176e3, meTarget: 2.5e8, target: 3e8   },
  { song: "BATTER UP",         artist: "BABYMONSTER",   stype: "debut",   unit: "single", vid: "MV", rel: "2023-11-27", yt: 1.65e8, ytl: 1.7e6,  ytg: 0.9e6, sp: 1.28e8, spd: 0.7e5,  spChg: 0.9,  spTarget: 1.5e8, me: 8.9e7,  mew: 3.8e4,  meTop: 7,  meHot: 48, meDly: 42, meDlt: 2,  meLikes: 92e3,  meTarget: 1e8,   target: 2e8   },
  { song: "The Chase",         artist: "Hearts2Hearts", stype: "debut",   unit: "single", vid: "PV", rel: "2025-02-24", yt: 1.42e8, ytl: 1.6e6,  ytg: 2.1e6, sp: 6.2e7,  spd: 0.5e5,  spChg: 3.2,  spTarget: 1e8,   me: 3.4e7,  mew: 2.4e4,  meTop: 5,  meHot: 10, meDly: 10, meDlt: 6,  meLikes: 39e3,  meTarget: 5e7,   target: 1.5e8 },
  { song: "BOY",               artist: "TREASURE",      stype: "debut",   unit: "single", vid: "PV", rel: "2020-08-07", yt: 1.2e8,  ytl: 1.1e6,  ytg: 0.7e6, sp: 9.6e7,  spd: 0.4e5,  spChg: -0.3, spTarget: 1e8,   me: 6.1e7,  mew: 1.9e4,  meTop: 9,  meHot: 88, meDly: 57, meDlt: -4, meLikes: 66e3,  meTarget: 7.5e7, target: 1.5e8 },
  { song: "HELLO",             artist: "TREASURE",      stype: "title",   unit: "album",  vid: "MV", rel: "2022-02-15", yt: 1.05e8, ytl: 1.05e6, ytg: 0.6e6, sp: 8.4e7,  spd: 0.35e5, spChg: -0.1, spTarget: 1e8,   me: 5.8e7,  mew: 1.7e4,  meTop: 8,  meHot: 81, meDly: 47, meDlt: 1,  meLikes: 71e3,  meTarget: 7.5e7, target: 1.5e8 },
  { song: "Butterflies",       artist: "Hearts2Hearts", stype: "bside",   unit: "album",  vid: "DP", rel: "2025-02-24", yt: 8.9e7,  ytl: 0.86e6, ytg: 1.4e6, sp: 4.8e7,  spd: 0.3e5,  spChg: 0.3,  spTarget: 5e7,   me: 2.6e7,  mew: 1.6e4,  meTop: 22, meHot: 92, meDly: 64, meDlt: -1, meLikes: 18e3,  meTarget: 3e7,   target: 1e8   }
];

/* Tambahan katalog utk artis dengan baris tipis di Charts (solo YG, Gen 2 & proyek)
   — dipakai katalog profil artis & Song Tracker dengan format sama persis. */
var EXTRA_SONGS = [
  { song: "toxic till the end", artist: "ROSÉ",     stype: "title",   unit: "album",  vid: "MV", rel: "2024-12-06", yt: 3.2e8,  ytl: 3.4e6, ytg: 1.9e6, sp: 4.8e8, spd: 2.1e5, spChg: 1.1, spTarget: 5e8,   me: 9.4e7,  mew: 5.2e4, meTop: 4,  meHot: 26, meDly: 17, meDlt: 2, meLikes: 128e3, meTarget: 1e8,   target: 5e8   },
  { song: "number one girl",    artist: "ROSÉ",     stype: "pre",     unit: "album",  vid: "MV", rel: "2024-11-26", yt: 1.1e8,  ytl: 1.2e6, ytg: 0.7e6, sp: 2.4e8, spd: 0.9e5, spChg: 0.4, spTarget: 3e8,   me: 4.6e7,  mew: 1.8e4, meTop: 11, meHot: 45, meDly: 36, meDlt: -2, meLikes: 52e3, meTarget: 5e7,  target: 1.5e8 },
  { song: "like JENNIE",        artist: "JENNIE",   stype: "title",   unit: "album",  vid: "MV", rel: "2025-03-07", yt: 3.9e8,  ytl: 4.2e6, ytg: 2.6e6, sp: 3.6e8, spd: 1.9e5, spChg: 1.5, spTarget: 4e8,   me: 1.24e8, mew: 6.1e4, meTop: 2,  meHot: 16, meDly: 12, meDlt: 3, meLikes: 146e3, meTarget: 1.5e8, target: 5e8   },
  { song: "SOLO",               artist: "JENNIE",   stype: "debut",   unit: "single", vid: "MV", rel: "2018-11-12", yt: 1.05e9, ytl: 11.2e6, ytg: 0.8e6, sp: 8.6e8, spd: 0.7e5, spChg: -0.2, spTarget: 1e9,  me: 2.1e8,  mew: 2.6e4, meTop: 1,  meHot: 52, meDly: 44, meDlt: -3, meLikes: 388e3, meTarget: 2.5e8, target: 1.2e9 },
  { song: "ROCKSTAR",           artist: "LISA",     stype: "title",   unit: "single", vid: "MV", rel: "2024-09-27", yt: 3.4e8,  ytl: 3.6e6, ytg: 1.7e6, sp: 3.9e8, spd: 1.6e5, spChg: 0.9, spTarget: 4.5e8, me: 8.8e7,  mew: 4.4e4, meTop: 3,  meHot: 21, meDly: 15, meDlt: 1, meLikes: 111e3, meTarget: 1e8,   target: 4e8   },
  { song: "NEW WOMAN",          artist: "LISA",     stype: "digital", unit: "single", vid: "MV", rel: "2024-08-16", yt: 1.2e8,  ytl: 1.1e6, ytg: 0.6e6, sp: 2.2e8, spd: 0.8e5, spChg: 0.3, spTarget: 3e8,   me: 3.9e7,  mew: 1.2e4, meTop: 9,  meHot: 40, meDly: 33, meDlt: -1, meLikes: 44e3,  meTarget: 5e7,   target: 1.5e8 },
  { song: "HOME SWEET HOME",    artist: "G-DRAGON", stype: "digital", unit: "single", vid: "MV", rel: "2024-10-30", yt: 4.1e8,  ytl: 4.4e6, ytg: 2.2e6, sp: 3.4e8, spd: 1.8e5, spChg: 1.3, spTarget: 4e8,   me: 1.12e8, mew: 5.4e4, meTop: 3,  meHot: 18, meDly: 14, meDlt: 2, meLikes: 139e3, meTarget: 1.5e8, target: 5e8   },
  { song: "CROOKED",            artist: "G-DRAGON", stype: "title",   unit: "album",  vid: "MV", rel: "2013-09-13", yt: 2.3e8,  ytl: 2.4e6, ytg: 0.5e6, sp: 3.1e8, spd: 0.6e5, spChg: -0.3, spTarget: 3.5e8, me: 9.6e7,  mew: 1.1e4, meTop: 5,  meHot: 60, meDly: 55, meDlt: -2, meLikes: 198e3, meTarget: 1e8,   target: 3e8   },
  { song: "BANG BANG BANG",     artist: "BIGBANG",  stype: "title",   unit: "album",  vid: "MV", rel: "2015-06-01", yt: 1.02e9, ytl: 9.8e6, ytg: 1.1e6, sp: 6.9e8, spd: 0.9e5, spChg: -0.1, spTarget: 8e8,   me: 2.4e8,  mew: 3.1e4, meTop: 1,  meHot: 64, meDly: 61, meDlt: -4, meLikes: 342e3, meTarget: 3e8,   target: 1.2e9 },
  { song: "LOSER",              artist: "BIGBANG",  stype: "title",   unit: "album",  vid: "MV", rel: "2015-05-01", yt: 5.4e8,  ytl: 5.1e6, ytg: 0.6e6, sp: 4.7e8, spd: 0.5e5, spChg: -0.4, spTarget: 5e8,   me: 1.86e8, mew: 1.8e4, meTop: 2,  meHot: 68, meDly: 66, meDlt: -3, meLikes: 288e3, meTarget: 2e8,   target: 6e8   },
  { song: "Still Life",         artist: "BIGBANG",  stype: "digital", unit: "single", vid: "MV", rel: "2022-04-05", yt: 2.2e8,  ytl: 2.6e6, ytg: 0.7e6, sp: 2.9e8, spd: 0.6e5, spChg: 0.2,  spTarget: 3.5e8, me: 7.2e7,  mew: 0.9e4, meTop: 6,  meHot: 58, meDly: 52, meDlt: -1, meLikes: 154e3, meTarget: 1e8,   target: 3e8   },
  { song: "LIFTED",             artist: "CL",       stype: "digital", unit: "single", vid: "MV", rel: "2016-08-19", yt: 1.4e8,  ytl: 1.3e6, ytg: 0.3e6, sp: 1.6e8, spd: 0.3e5, spChg: -0.2, spTarget: 2e8,   me: 3.8e7,  mew: 0.6e4, meTop: 14, meHot: 74, meDly: 70, meDlt: -2, meLikes: 38e3,  meTarget: 5e7,   target: 2e8   },
  { song: "Hello Bitches",      artist: "CL",       stype: "special", unit: "single", vid: "PV", rel: "2015-11-20", yt: 1.9e8,  ytl: 1.6e6, ytg: 0.4e6, sp: 1.9e8, spd: 0.4e5, spChg: 0.1,  spTarget: 2.5e8, me: 4.4e7,  mew: 0.8e4, meTop: 12, meHot: 69, meDly: 63, meDlt: 1, meLikes: 51e3,  meTarget: 5e7,   target: 2.5e8 },
  { song: "How It's Done",      artist: "HUNTR/X",  stype: "ost",     unit: "single", vid: "MV", rel: "2025-06-20", yt: 2.1e8,  ytl: 2.3e6, ytg: 2.8e6, sp: 2.6e8, spd: 2.4e5, spChg: 1.9, spTarget: 3e8,   me: 6.4e7,  mew: 6.8e4, meTop: 6,  meHot: 14, meDly: 9,  meDlt: 4, meLikes: 58e3,  meTarget: 8e7,   target: 3e8   }
];

/* Gabungan katalog global + helper lintas halaman */
var ALL_SONGS = CHART_SONGS.concat(EXTRA_SONGS);
function numFromID(s){                        /* "36,8 M" -> 36.8e9 · "940 Jt" -> 940e6 */
  var m = String(s).replace(/\s/g, "").match(/^([\d,\.]+)(M|Jt|rb)?$/);
  if(!m) return 0;
  var v = parseFloat(m[1].replace(",", "."));
  if(m[2] === "M") return v * 1e9;
  if(m[2] === "Jt") return v * 1e6;
  if(m[2] === "rb") return v * 1e3;
  return v;
}
function artistAll(){ return ARTISTS.concat(EXTRA_ARTISTS); }
function artistByName(n){
  var list = artistAll();
  for(var i = 0; i < list.length; i++) if(list[i].name === n) return list[i];
  return null;
}
function artistTotals(n){
  if(ARTIST_TOTALS[n]) return ARTIST_TOTALS[n];
  var songs = songsOfArtist(n), t = { yt: 0, sp: 0, me: 0 };
  songs.forEach(function(s){ t.yt += s.yt; t.sp += s.sp; t.me += s.me; });
  if(!t.yt) t = { yt: 5e8, sp: 4e8, me: 8e7 };
  return t;
}
function songsOfArtist(n){ return ALL_SONGS.filter(function(s){ return s.artist === n; }); }

/* Hash deterministik global (angka demo konsisten di semua halaman) */
function hash32(s){
  var h = 2166136261;
  for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0);
}
/* Escape HTML global (profil artis, tracker) — initFandom punya salinan lokal bernama sama */
function esc(s){ return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
/* Avatar gradient global (tracker) — initEvents punya salinan lokal bernama sama */
function avatarHTML(name, cls){
  var t = THUMB[name] || { ini: name.slice(0, 2).toUpperCase(), c1: "#7C3AED", c2: "#EC4899" };
  return '<i class="' + cls + '" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')">' + t.ini + '</i>';
}
/* Helper acara global (tracker Live Stage) — initEvents punya salinan lokal bernama sama */
function bigEventOf(key){
  for(var i = 0; i < BIG_EVENTS.length; i++){
    if(BIG_EVENTS[i].key === key) return BIG_EVENTS[i];
  }
  return null;
}
function stageTotal(s){
  var t = 0;
  for(var i = 0; i < s.vids.length; i++) t += s.vids[i].v;
  return t;
}
function pad2(n){ return String(n).padStart(2, "0"); }
/* "13 Juni 2013" -> Date · "8 Agustus 2016" -> Date */
var MONTH_FULL = { "Januari":0,"Februari":1,"Maret":2,"April":3,"Mei":4,"Juni":5,"Juli":6,"Agustus":7,"September":8,"Oktober":9,"November":10,"Desember":11 };
function parseDebutDate(str){
  try{
    var m = String(str).match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
    if(!m) return null;
    var mo = MONTH_FULL[m[2]];
    if(mo === undefined) return null;
    return new Date(Number(m[3]), mo, Number(m[1]));
  }catch(e){ return null; }
}
/* Katalog video YouTube per lagu (dipakai profil artis & Song Tracker):
   1 video utama (MV/PV/DP dari data) + tambahan Performance Video / Dance
   Practice deterministik ber-hash. Views total = yt (dibagi antar video). */
function catalogVideos(rec){
  var h = hash32("cat|" + rec.artist + "|" + rec.song);
  var out = [{ kind: rec.vid, title: rec.song + " — Official " + (rec.vid === "MV" ? "MV" : (rec.vid === "PV" ? "Performance Video" : "Dance Practice Video")), dur: (3 + h % 3) + ":" + pad2(h % 60), views: rec.yt, likes: rec.ytl, main: true }];
  if(rec.vid !== "PV" && h % 100 < 62){
    out.push({ kind: "PV", title: rec.song + " — Performance Video", dur: (3 + (h >> 3) % 2) + ":" + pad2((h >> 5) % 60), views: Math.round(rec.yt * 0.22), likes: Math.round(rec.ytl * 0.24), main: false });
  }
  if(rec.vid !== "DP" && (h >> 7) % 100 < 44){
    out.push({ kind: "DP", title: rec.song + " — Dance Practice Video", dur: (3 + (h >> 9) % 4) + ":" + pad2((h >> 11) % 60), views: Math.round(rec.yt * 0.09), likes: Math.round(rec.ytl * 0.11), main: false });
  }
  return out;
}
/* Nama album/single untuk header Song Tracker */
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
  "BOY": "The First Step : Chapter One", "HELLO": "TRACK : HELLO"
};
function albumOfSong(rec){ return SONG_ALBUMS[rec.song] || (rec.unit === "album" ? rec.song + " — Album" : rec.song + " — Digital Single"); }

/* ====== KATALOG PROFIL ARTIS: jenis rilisan, album & metrik platform ======
   Dipakai katalog profil (artis.html), dropdown filter/urutkan & Album Tracker.
   relClass: "title" (title/double title track) · "album" (lagu dari album)
   · "single" (single) — dasar badge TITLE TRACK / ALBUM / SINGLE & filter. */
function relClassOf(rec){
  if(rec.stype === "title" || rec.stype === "dtitle") return "title";
  return rec.unit === "single" ? "single" : "album";
}
function relBadgeOf(rec){
  var c = relClassOf(rec);
  if(c === "title")  return '<i class="ap-relbadge rb-title" title="Title Track — lagu utama rilisan">TITLE TRACK</i>';
  if(c === "album")  return '<i class="ap-relbadge rb-album" title="Lagu dari album/mini album">ALBUM</i>';
  return '<i class="ap-relbadge rb-single" title="Single rilisan mandiri">SINGLE</i>';
}
/* Album milik satu artis: kelompokkan lagu berdasar nama album (SONG_ALBUMS);
   hanya kelompok dengan ≥2 lagu yang dianggap baris album agar single mandiri
   tidak menjadi "album 1 lagu". Urut rel paling awal = tanggal rilis album. */
function albumsOfArtist(name){
  var map = {}, out = [];
  songsOfArtist(name).forEach(function(s){
    var key = albumOfSong(s);
    if(!map[key]){ map[key] = { album: key, artist: name, rel: s.rel, tracks: [] }; out.push(map[key]); }
    if(s.rel < map[key].rel) map[key].rel = s.rel;
    map[key].tracks.push(s);
  });
  return out.filter(function(al){ return al.tracks.length >= 2; });
}
/* Metrik harian & perubahan % per lagu per platform tab (yt | sp | me) */
function trackDaily(rec, tab){
  if(tab === "yt") return (rec.ytg || 0) / 7;
  if(tab === "sp") return rec.spd || 0;
  return (rec.mew || 0) / 7;
}
function trackPct(rec, tab){
  if(tab === "yt"){ var h = hash32("ychg|" + rec.artist + "|" + rec.song); return ((h % 130) - 45) / 10; }
  if(tab === "sp") return rec.spChg || 0;
  if(rec.meDlt) return rec.meDlt * (0.6 + (hash32("mepct|" + rec.song) % 60) / 100);
  var h2 = hash32("mepct0|" + rec.artist + "|" + rec.song);
  return ((h2 % 90) - 35) / 10;
}
/* Agregat album per platform: total kumulatif, harian, & perubahan % berbobot */
function albumMetric(al, tab){
  var total = 0, daily = 0, wsum = 0, w = 0;
  al.tracks.forEach(function(s){
    var t = tab === "yt" ? s.yt : (tab === "sp" ? s.sp : s.me);
    total += t; daily += trackDaily(s, tab);
    wsum += trackPct(s, tab) * t; w += t;
  });
  return { total: total, daily: daily, chg: w ? wsum / w : 0 };
}
/* Metrik gabungan 3 platform utk Album Tracker (TOTAL & DAILY STREAMS) */
function albumAllTotal(al){ var t = 0; al.tracks.forEach(function(s){ t += s.yt + s.sp + s.me; }); return t; }
function albumAllDaily(al){ var d = 0; al.tracks.forEach(function(s){ d += (s.ytg || 0) / 7 + (s.spd || 0) + (s.mew || 0) / 7; }); return d; }
function albumAllPct(al){
  var wsum = 0, w = 0;
  al.tracks.forEach(function(s){ wsum += (s.spChg || 0) * s.sp; w += s.sp; });
  return w ? wsum / w : 0;
}
/* ====== DATA KARTU RINGKASAN PLATFORM (katalog profil artis) ======
   Estimasi deterministik — konsisten antar-refresh & antar halaman. */
function artistMonthlyListeners(name){
  var a = artistByName(name);
  if(a && a.sp) return numFromID(a.sp);                    /* kartu direktori: "40,2 Jt" */
  var t = artistTotals(name);
  return Math.round(Math.sqrt(t.sp) * 400 * (0.9 + (hash32("ml|" + name) % 21) / 100));
}
function ytSubscribers(name){
  var t = artistTotals(name);
  return Math.round(t.yt / 500 * (0.9 + (hash32("sub|" + name) % 21) / 100));
}
function spFollowers(name){
  return Math.round(artistMonthlyListeners(name) * (0.28 + (hash32("fow|" + name) % 38) / 100));
}
function melonListeners(name){
  var t = artistTotals(name);
  return Math.round(Math.sqrt(t.me) * 450 * (0.9 + (hash32("mll|" + name) % 21) / 100));
}
function ytDailyViews(name){ var v = 0; songsOfArtist(name).forEach(function(s){ v += (s.ytg || 0) / 7; }); return Math.round(v); }
function spDailyStreams(name){ var v = 0; songsOfArtist(name).forEach(function(s){ v += s.spd || 0; }); return Math.round(v); }
/* Sel yang dipakai bersama tabel katalog: harian (+) & selisih % (▲/▼) */
function dailyHTML(d){
  return '<span class="tdelta up">+' + fmtBig(Math.max(1, Math.round(d))) + '</span>';
}
function pctHTML(chg){
  var v = Math.round(chg * 10) / 10;
  if(Math.abs(v) < 0.05) return '<span class="tdelta flat">– tetap</span>';
  return v > 0
    ? '<span class="tdelta up">▲ +' + String(v).replace(".", ",") + '%</span>'
    : '<span class="tdelta down">▼ −' + String(Math.abs(v)).replace(".", ",") + '%</span>';
}

/* =====================================================
   3d) DATA ACARA & PANGGUNG GLOBAL (BIG_EVENTS · STAGES · COLLABS)
   Dipindah dari skop initEvents ke skop global agar Song Tracker di SEMUA
   halaman bisa mencocokkan penampilan Live Stage Events per lagu.
===================================================== */

/* ====== DATA ACARA PENGHARGAAAN & FESTIVAL BESAR (2026–2027) ======
   dt = tanggal-jam mulai acara dengan offset zona asli (WIB +07:00 ·
   KST +09:00 · JST +09:00 · PDT -07:00) — dasar hitung mundur akurat.
   dateEnd (opsional) = hari terakhir utk acara multi-hari: MAMA 28–29
   Nov, SBS 24–25 Des, Coachella 16–18 Apr. lineup = artis tampil.
   channel = kanal YouTube resmi penyelenggara — satu-satunya sumber
   views yang dihitung (Official Channel Only).
   Urutan kronologis: MAMA (selesai) → SBS 24–25 Des (terdekat → hero)
   → MMA 26 Des → GDA 10 Jan (Jakarta) → Coachella 16–18 Apr 2027. */
var BIG_EVENTS = [
  { key: "mama2026",      name: "MAMA Awards 2026",           short: "MAMA 2026",   date: "2026-11-28", dateEnd: "2026-11-29", time: "17.00 KST", dt: "2026-11-28T17:00:00+09:00", venue: "Kyocera Dome Osaka",           city: "Osaka, Jepang",          channel: "Mnet K-POP",          lineup: ["BLACKPINK","aespa","BABYMONSTER","SEVENTEEN","Stray Kids","G-DRAGON","JENNIE","LISA","ROSÉ","NewJeans","LE SSERAFIM","TREASURE","BIGBANG","CL","Hearts2Hearts"] },
  { key: "sbs2026",       name: "SBS Gayo Daejeon 2026",      short: "SBS 2026",    date: "2026-12-24", dateEnd: "2026-12-25", time: "17.00 KST", dt: "2026-12-24T17:00:00+09:00", venue: "INSPIRE Arena",                city: "Incheon, Korea Selatan", channel: "SBS K-POP",           lineup: ["aespa","LE SSERAFIM","NewJeans","Stray Kids","TREASURE","Hearts2Hearts"] },
  { key: "mma2026",       name: "Melon Music Awards 2026",    short: "MMA 2026",    date: "2026-12-26", time: "18.00 KST", dt: "2026-12-26T18:00:00+09:00", venue: "Gocheok Sky Dome",             city: "Seoul, Korea Selatan",   channel: "Melon Music Awards",  lineup: ["aespa","BABYMONSTER","SEVENTEEN","Stray Kids","NewJeans","TREASURE","LE SSERAFIM"] },
  { key: "gda2027",       name: "Golden Disc Awards 2027",    short: "GDA 2027",    date: "2027-01-10", time: "17.30 WIB", dt: "2027-01-10T17:30:00+07:00", venue: "Gelora Bung Karno Stadium",    city: "Jakarta, Indonesia",     channel: "Golden Disc Awards",  lineup: ["ROSÉ","G-DRAGON","LE SSERAFIM","aespa","BABYMONSTER"] },
  { key: "sma2027",       name: "Seoul Music Awards 2027",    short: "SMA 2027",    date: "2027-01-18", time: "18.00 KST", dt: "2027-01-18T18:00:00+09:00", venue: "Kyung Hee Grand Peace Palace", city: "Seoul, Korea Selatan",   channel: "Seoul Music Awards",  lineup: ["TREASURE","Hearts2Hearts","BABYMONSTER","aespa"] },
  { key: "hma2027",       name: "Hanteo Music Awards 2027",   short: "HMA 2027",    date: "2027-02-13", time: "18.00 KST", dt: "2027-02-13T18:00:00+09:00", venue: "KINTEX Hall",                  city: "Seoul, Korea Selatan",   channel: "Hanteo Music Awards", lineup: ["BTS","Stray Kids","NewJeans"] },
  { key: "coachella2027", name: "Coachella 2027",             short: "Coachella",   date: "2027-04-16", dateEnd: "2027-04-18", time: "23.30 PDT", dt: "2027-04-16T23:30:00-07:00", venue: "Empire Polo Club",        city: "Indio, California, AS",  channel: "Coachella",           lineup: ["BLACKPINK","ROSÉ","aespa","Stray Kids","NewJeans"] },
  { key: "mama2027",      name: "MAMA Awards 2027",           short: "MAMA 2027",   date: "2027-11-28", time: "17.00 JST", dt: "2027-11-28T17:00:00+09:00", venue: "Kyocera Dome",                 city: "Osaka, Jepang",          channel: "Mnet K-POP",          lineup: ["BLACKPINK","SEVENTEEN","aespa"] }
];
/* Urutan kartu pada grid — persis 5 acara awards & festival 2026–2027 */
var CARD_KEYS = ["mama2026","sbs2026","mma2026","gda2027","coachella2027"];
/* Warna identitas tiap acara (kartu, badge status & aksen detail) */
var EV_COLORS = {
  mama2026: "#FF4E9B", sbs2026: "#0EA5E9", mma2026: "#00C549",
  gda2027: "#F59E0B",  coachella2027: "#FB7185",
  sma2027: "#8B5CF6",  hma2027: "#22D3EE", mama2027: "#EC4899"
};
/* ====== DATA STAGE CHART (live stage — hanya acara yang sudah Selesai) ======
   ev    = key acara (BIG_EVENTS) · day = 1/2 · ord = urutan tampil
           (1 = Tampil Pertama, angka terbesar mendekati Penutup Acara)
   role  = sesi panggung · theme = judul tema panggung
   songs = setlist lagu berurutan
   vids  = daftar klip video resmi: k = jenis badge (Full stage, Fancam,
           Stage Cut, 4K Multi Cam, Reply Cam, Encore) · t = judul klip ·
           dur = durasi · v = views per video.
   Total akumulasi views & jumlah klip dihitung otomatis dari vids.
   Angka merupakan simulasi demo. */
var STAGES = [
  { ev: "mama2026", artist: "BLACKPINK",   day: 2, ord: 9, role: "Closing Stage",  date: "2026-11-29", theme: "Fireworks Finale — Pink Dominion",
    songs: ["Intro: Kill This Love Fanfare", "JUMP", "PINK VENOM (Fireworks Ver.)"],
    vids: [
      { k: "Full Stage",   t: "BLACKPINK — JUMP + PINK VENOM | Full Stage @ MAMA Awards 2026", dur: "12:48", v: 34102576 },
      { k: "4K Multi Cam", t: "BLACKPINK Closing Stage 4K Multi Cam | MAMA Awards 2026",       dur: "12:52", v: 19584203 },
      { k: "Fancam",       t: "LISA Fancam — PINK VENOM @ MAMA Awards 2026",                  dur: "3:42",  v: 12307458 },
      { k: "Fancam",       t: "JENNIE Fancam — JUMP @ MAMA Awards 2026",                      dur: "3:18",  v: 11893012 },
      { k: "Stage Cut",    t: "PINK VENOM Fireworks Moment | Stage Cut",                      dur: "1:56",  v: 8340995 },
      { k: "Encore",       t: "Encore Ceremony — BLACKPINK Finale @ MAMA 2026",               dur: "8:24",  v: 5209966 }
    ] },
  { ev: "mama2026", artist: "aespa",       day: 1, ord: 1, role: "Opening Stage",  date: "2026-11-28", theme: "Orchestral Overture — Synk Unleashed",
    songs: ["Supernova (Orchestral Intro)", "Whiplash", "Next Level"],
    vids: [
      { k: "Full Stage",   t: "aespa — Supernova + Whiplash | Full Stage Opening @ MAMA 2026", dur: "11:34", v: 30848112 },
      { k: "4K Multi Cam", t: "aespa Opening Stage 4K Multi Cam | MAMA Awards 2026",           dur: "11:40", v: 20453880 },
      { k: "Fancam",       t: "KARINA Fancam — Supernova @ MAMA Awards 2026",                  dur: "3:26",  v: 14720556 },
      { k: "Fancam",       t: "WINTER Fancam — Next Level @ MAMA Awards 2026",                 dur: "3:11",  v: 11204377 },
      { k: "Stage Cut",    t: "Supernova Orchestral Intro Moment | Stage Cut",                 dur: "1:48",  v: 7476125 }
    ] },
  { ev: "mama2026", artist: "BABYMONSTER", day: 1, ord: 3, role: "Main Stage",     date: "2026-11-28", theme: "Drip Ignition — Babymonster Rising",
    songs: ["Intro", "DRIP", "SHEESH"],
    vids: [
      { k: "Full Stage", t: "BABYMONSTER — Intro + DRIP + SHEESH | Full Stage @ MAMA 2026", dur: "9:57",  v: 31220914 },
      { k: "Fancam",     t: "AHYEON Fancam — DRIP @ MAMA Awards 2026",                      dur: "3:33",  v: 16893207 },
      { k: "Fancam",     t: "RUKA Fancam — SHEESH @ MAMA Awards 2026",                      dur: "3:05",  v: 12410338 },
      { k: "Stage Cut",  t: "DRIP Dance Break | Performance Cut",                           dur: "1:37",  v: 15678996 }
    ] },
  { ev: "mama2026", artist: "SEVENTEEN",   day: 2, ord: 4, role: "Special Unit",   date: "2026-11-29", theme: "Carat Symphony — 13 Voices Unity",
    songs: ["Super (13-Member Formation)", "Don't Wanna Cry", "VERY NICE"],
    vids: [
      { k: "Full Stage", t: "SEVENTEEN — Super + VERY NICE | Full Stage @ MAMA Awards 2026", dur: "12:06", v: 26113842 },
      { k: "4K Multi Cam", t: "SEVENTEEN Special Unit 4K — 13-Member Formation",             dur: "12:15", v: 15402219 },
      { k: "Fancam",     t: "HOSHI Fancam — Super @ MAMA Awards 2026",                       dur: "3:49",  v: 12884567 },
      { k: "Stage Cut",  t: "Don't Wanna Cry Unit Moment | Stage Cut",                       dur: "2:14",  v: 9205338 },
      { k: "Reply Cam",  t: "VERY NICE Encore — Audience Reply Cam",                         dur: "4:03",  v: 6194377 }
    ] },
  { ev: "mama2026", artist: "Stray Kids",  day: 2, ord: 3, role: "Band Session",   date: "2026-11-29", theme: "Rock Band Session — Maniac Unleashed",
    songs: ["MANIAC (Rock Band Ver.)", "S-Class", "God's Menu"],
    vids: [
      { k: "Full Stage", t: "Stray Kids — MANIAC (Rock Band Ver.) | Full Stage @ MAMA 2026", dur: "11:22", v: 24507118 },
      { k: "Fancam",     t: "FELIX Fancam — God's Menu @ MAMA Awards 2026",                  dur: "3:02",  v: 14883204 },
      { k: "Fancam",     t: "HAN Fancam — S-Class @ MAMA Awards 2026",                       dur: "2:58",  v: 10924665 },
      { k: "4K Multi Cam", t: "Stray Kids Band Session 4K Multi Cam | MAMA Awards 2026",     dur: "11:30", v: 7985441 }
    ] },
  { ev: "mama2026", artist: "G-DRAGON",    day: 1, ord: 7, role: "Comeback Stage", date: "2026-11-28", theme: "Comeback Anthem — Power Reimagined",
    songs: ["POWER", "HOME SWEET HOME", "BANG BANG BANG"],
    vids: [
      { k: "Full Stage", t: "G-DRAGON — POWER + BANG BANG BANG | Full Stage @ MAMA 2026",   dur: "10:44", v: 22637425 },
      { k: "4K Multi Cam", t: "G-DRAGON Comeback Stage 4K Multi Cam | MAMA Awards 2026",    dur: "10:51", v: 13208516 },
      { k: "Fancam",     t: "G-DRAGON Fancam — POWER @ MAMA Awards 2026",                   dur: "3:27",  v: 9884702 },
      { k: "Stage Cut",  t: "HOME SWEET HOME Moment | Stage Cut",                           dur: "1:44",  v: 4203879 },
      { k: "Encore",     t: "Encore — BANG BANG BANG Sing-Along @ MAMA 2026",               dur: "6:12",  v: 2665725 }
    ] },
  { ev: "mama2026", artist: "JENNIE",      day: 2, ord: 5, role: "Solo Stage",     date: "2026-11-29", theme: "Ruby Hour — Solo Spotlight",
    songs: ["MANTRA", "like JENNIE", "SOLO"],
    vids: [
      { k: "Full Stage", t: "JENNIE — MANTRA + like JENNIE | Full Stage @ MAMA Awards 2026", dur: "8:36",  v: 16204338 },
      { k: "Fancam",     t: "JENNIE Fancam — MANTRA @ MAMA Awards 2026",                    dur: "3:08",  v: 10932807 },
      { k: "Stage Cut",  t: "SOLO Finale Moment | Stage Cut",                               dur: "1:29",  v: 6263129 }
    ] },
  { ev: "mama2026", artist: "LISA",        day: 1, ord: 6, role: "Solo Stage",     date: "2026-11-28", theme: "Rockstar Night — Solo Spotlight",
    songs: ["ROCKSTAR", "Moonlit Floor", "NEW WOMAN"],
    vids: [
      { k: "Full Stage", t: "LISA — ROCKSTAR + NEW WOMAN | Full Stage @ MAMA Awards 2026",  dur: "8:52",  v: 15302446 },
      { k: "Fancam",     t: "LISA Fancam — ROCKSTAR @ MAMA Awards 2026",                    dur: "3:15",  v: 9845221 },
      { k: "Stage Cut",  t: "Moonlit Floor Moment | Stage Cut",                             dur: "1:41",  v: 6052610 }
    ] },
  { ev: "mama2026", artist: "ROSÉ",        day: 2, ord: 6, role: "Golden Hour",    date: "2026-11-29", theme: "Golden Hour — Rosie Live Session",
    songs: ["APT.", "Number One Girl", "toxic till the end"],
    vids: [
      { k: "Full Stage", t: "ROSÉ — APT. + toxic till the end | Full Stage @ MAMA 2026",    dur: "9:04",  v: 14113829 },
      { k: "Fancam",     t: "ROSÉ Fancam — APT. @ MAMA Awards 2026",                        dur: "3:21",  v: 8930445 },
      { k: "Stage Cut",  t: "Number One Girl Ballad Moment | Stage Cut",                    dur: "2:02",  v: 5856116 }
    ] },
  { ev: "mama2026", artist: "NewJeans",    day: 1, ord: 5, role: "Remix Stage",    date: "2026-11-28", theme: "Y2K Rewind — Jersey Club Remix",
    songs: ["Supernatural (Jersey Club Remix)", "How Sweet", "Hype Boy"],
    vids: [
      { k: "Full Stage", t: "NewJeans — Supernatural (Remix) + Hype Boy | Full Stage @ MAMA 2026", dur: "9:18", v: 12304518 },
      { k: "4K Multi Cam", t: "NewJeans Remix Stage 4K Multi Cam | MAMA Awards 2026",       dur: "9:26",  v: 6883207 },
      { k: "Fancam",     t: "HAERIN Fancam — How Sweet @ MAMA Awards 2026",                 dur: "3:14",  v: 4205316 },
      { k: "Stage Cut",  t: "Supernatural Jersey Club Break | Stage Cut",                   dur: "1:33",  v: 3307282 }
    ] },
  { ev: "mama2026", artist: "LE SSERAFIM", day: 2, ord: 2, role: "Fire & Water",   date: "2026-11-29", theme: "Dual Element — Fire & Water Stage",
    songs: ["HOT (Fire & Water Stage)", "CRAZY", "ANTIFRAGILE"],
    vids: [
      { k: "Full Stage", t: "LE SSERAFIM — HOT + CRAZY | Full Stage Fire & Water @ MAMA 2026", dur: "9:41", v: 11204987 },
      { k: "Fancam",     t: "KIM CHAEWON Fancam — CRAZY @ MAMA Awards 2026",                dur: "3:09",  v: 5984215 },
      { k: "Stage Cut",  t: "ANTIFRAGILE Water Finale | Stage Cut",                         dur: "1:52",  v: 4306583 },
      { k: "4K Multi Cam", t: "LE SSERAFIM Fire & Water Stage 4K | MAMA Awards 2026",       dur: "9:47",  v: 2804615 }
    ] },
  { ev: "mama2026", artist: "TREASURE",    day: 1, ord: 4, role: "Fan Song Stage", date: "2026-11-28", theme: "Treasure Map — Fan Song Serenade",
    songs: ["HELLO", "BONA BONA", "I LOVE YOU"],
    vids: [
      { k: "Full Stage", t: "TREASURE — HELLO + I LOVE YOU | Full Stage @ MAMA Awards 2026", dur: "9:12", v: 9504213 },
      { k: "4K Multi Cam", t: "TREASURE Fan Song Stage 4K Multi Cam | MAMA Awards 2026",    dur: "9:20",  v: 5306044 },
      { k: "Fancam",     t: "HYUNSUK Fancam — BONA BONA @ MAMA Awards 2026",                dur: "3:04",  v: 3790155 }
    ] },
  { ev: "mama2026", artist: "Hearts2Hearts", day: 1, ord: 2, role: "Rookie Showcase", date: "2026-11-28", theme: "First Pulse — Rookie Showcase",
    songs: ["Intro : Hearts Open", "The Chase", "Bubblegum"],
    vids: [
      { k: "Full Stage",   t: "Hearts2Hearts — The Chase + Bubblegum | Rookie Showcase @ MAMA 2026", dur: "8:14", v: 4102766 },
      { k: "Fancam",       t: "CARMEN Fancam — Bubblegum @ MAMA Awards 2026",                        dur: "3:05", v: 1688412 },
      { k: "Stage Cut",    t: "Bubblegum Point Choreo | Stage Cut",                                  dur: "1:28", v: 786542 },
      { k: "4K Multi Cam", t: "Hearts2Hearts Showcase 4K Multi Cam | MAMA Awards 2026",              dur: "8:20", v: 522280 }
    ] },
  { ev: "mama2026", artist: "CL",          day: 2, ord: 1, role: "Solo Stage",      date: "2026-11-29", theme: "Queen Card — Solo Ignition",
    songs: ["MTBD", "HELLO BITCHES", "LIFTED"],
    vids: [
      { k: "Full Stage",   t: "CL — MTBD + HELLO BITCHES | Solo Stage @ MAMA Awards 2026", dur: "9:26", v: 6412208 },
      { k: "Fancam",       t: "CL Fancam — HELLO BITCHES @ MAMA Awards 2026",              dur: "3:12", v: 2587114 },
      { k: "Stage Cut",    t: "CL Dance Break Moment | Stage Cut",                         dur: "1:41", v: 1452373 },
      { k: "4K Multi Cam", t: "CL Solo Stage 4K Multi Cam | MAMA Awards 2026",             dur: "9:31", v: 548305 }
    ] },
  { ev: "mama2026", artist: "BIGBANG",     day: 2, ord: 7, role: "Legend Reunion",  date: "2026-11-29", theme: "Crown Encore — Kings Return",
    songs: ["Still Life (Orchestral Intro)", "BANG BANG BANG", "HOME SWEET HOME"],
    vids: [
      { k: "Full Stage",   t: "BIGBANG — BANG BANG BANG + HOME SWEET HOME | Legend Stage @ MAMA 2026", dur: "11:52", v: 12850418 },
      { k: "Fancam",       t: "TAEYANG Fancam — HOME SWEET HOME @ MAMA Awards 2026",                   dur: "3:31",  v: 5208337 },
      { k: "4K Multi Cam", t: "BIGBANG Legend Stage 4K Multi Cam | MAMA Awards 2026",                  dur: "11:58", v: 3741206 },
      { k: "Stage Cut",    t: "Still Life Orchestral Moment | Stage Cut",                              dur: "1:58",  v: 1200039 }
    ] }
];
/* ====== DATA PANGGUNG KOLABORASI (stage spesial gabungan 2–3 artis) ======
   Saat toggle "Sertakan Artis Kolaborasi" diaktifkan, total views &
   daftar penampilan tiap artis yang berkolaborasi ikut menambahkan
   panggung di bawah (views, klip, dan setlist-nya). artists = peserta
   kolaborasi · ord = urutan tampil panggung kolaborasi pada hari itu.
   Angka merupakan simulasi demo. */
var COLLABS = [
  { ev: "mama2026", day: 1, date: "2026-11-28", ord: 8, role: "Special Collaboration",
    artists: ["aespa", "Hearts2Hearts"], theme: "Synk : Bubble Rush — SM Sisters Unite",
    songs: ["Supernova × Bubblegum Mashup", "Next Level (H2H Remix)", "Better Off Alone (Unit Ver.)"],
    vids: [
      { k: "Full Stage", t: "aespa × Hearts2Hearts — Synk : Bubble Rush | Collab Stage @ MAMA 2026", dur: "10:02", v: 5208443 },
      { k: "Stage Cut",  t: "Supernova × Bubblegum Mashup Moment | Stage Cut",                       dur: "1:47",  v: 2146882 },
      { k: "Fancam",     t: "KARINA & JIWOO Fancam — Better Off Alone @ MAMA Awards 2026",            dur: "3:18",  v: 1644675 }
    ] },
  { ev: "mama2026", day: 1, date: "2026-11-28", ord: 9, role: "Special Collaboration",
    artists: ["BABYMONSTER", "TREASURE"], theme: "YG Prism — Monster × Treasure",
    songs: ["DRIP × HELLO (Remix Bridge)", "Sticker (BABYMONSTER Ver.)", "BONA BONA Dance Break"],
    vids: [
      { k: "Full Stage",   t: "BABYMONSTER × TREASURE — YG Prism | Collab Stage @ MAMA Awards 2026", dur: "11:15", v: 6447113 },
      { k: "4K Multi Cam", t: "YG Prism Collab Stage 4K Multi Cam | MAMA Awards 2026",               dur: "11:22", v: 2880442 },
      { k: "Stage Cut",    t: "BONA BONA Dance Break Moment | Stage Cut",                            dur: "1:52",  v: 1672445 }
    ] },
  { ev: "mama2026", day: 2, date: "2026-11-29", ord: 8, role: "Special Collaboration",
    artists: ["G-DRAGON", "CL"], theme: "The Leaders — YG Dynasty Reunion",
    songs: ["THE LEADERS", "BANG BANG BANG (Unit Ver.)", "LIFTED (GD Remix)"],
    vids: [
      { k: "Full Stage", t: "G-DRAGON × CL — The Leaders Reunion | Collab Stage @ MAMA 2026", dur: "12:07", v: 8904226 },
      { k: "Fancam",     t: "G-DRAGON & CL Fancam — THE LEADERS @ MAMA Awards 2026",          dur: "3:44",  v: 3214508 },
      { k: "Stage Cut",  t: "LIFTED (GD Remix) Moment | Stage Cut",                           dur: "2:03",  v: 1881266 }
    ] }
];

/* =====================================================
   4) MODUL PER HALAMAN
===================================================== */

/* ---------- 4a) BERANDA — index.html ----------
   Grafik tayangan live + filter rentang waktu + polling + Top 10 */
function initBeranda(){

var fmt = function(n){ return Math.round(n).toLocaleString("id-ID"); };
var fmtCompact = new Intl.NumberFormat("id-ID", { notation:"compact", maximumFractionDigits:2 });
var labels = [], data = [];

/* Generator deret waktu: ramp start→end + gelombang & noise acak (simulasi) */
function genSeries(n, start, end, vol, exp){
  var arr = [], i, t, v;
  for(i = 0; i < n; i++){
    t = n === 1 ? 1 : i / (n - 1);
    v = start + (end - start) * Math.pow(t, exp || 1);
    v += Math.sin(i / 2.4) * v * .045 + Math.sin(i / 6.3) * v * .05;
    arr.push(Math.max(Math.round(start * .55), Math.round(v + (Math.random() - .5) * v * vol)));
  }
  return arr;
}
function dateLabels(n, stepMs){
  var out = [], d, i;
  for(i = 0; i < n; i++){
    d = new Date(Date.now() - (n - 1 - i) * stepMs);
    out.push(d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }));
  }
  return out;
}
function monthLabels(n){
  var out = [], now = new Date(), d, i;
  for(i = 0; i < n; i++){
    d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    out.push(d.toLocaleDateString("id-ID", { month: "short", year: "numeric" }));
  }
  return out;
}

/* Konfigurasi tiap rentang waktu: kurva, label sumbu-X, dan ringkasan metrik */
var RANGES = {
  "1H": {
    sub: "Tayangan MV per jam · 24 jam terakhir",
    m1: "Tayangan / Jam", m2: "Total 24 Jam",
    growth: "+18,2%", m3: "vs 24 jam lalu",
    make: function(){ return genSeries(24, 88000, 118000, .10); },
    xAxis: function(n){
      var out = [], d, i;
      for(i = 0; i < n; i++){
        d = new Date(Date.now() - (n - 1 - i) * 3600000);
        out.push(String(d.getHours()).padStart(2,"0") + ":00");
      }
      return out;
    }
  },
  "1M": {
    sub: "Tayangan MV per hari · 7 hari terakhir",
    m1: "Tayangan / Hari", m2: "Total 7 Hari",
    growth: "+9,4%", m3: "vs minggu lalu",
    make: function(){ return genSeries(7, 2.2e6, 2.9e6, .12); },
    xAxis: function(n){ return dateLabels(n, 86400000); }
  },
  "1B": {
    sub: "Tayangan MV per hari · 30 hari terakhir",
    m1: "Tayangan / Hari", m2: "Total 30 Hari",
    growth: "+12,7%", m3: "vs bulan lalu",
    make: function(){ return genSeries(30, 2.3e6, 3.1e6, .14); },
    xAxis: function(n){ return dateLabels(n, 86400000); }
  },
  "6B": {
    sub: "Tayangan MV per minggu · 6 bulan terakhir",
    m1: "Tayangan / Minggu", m2: "Total 6 Bulan",
    growth: "+24,1%", m3: "vs 6 bulan lalu",
    make: function(){ return genSeries(26, 14e6, 24e6, .15); },
    xAxis: function(n){ return dateLabels(n, 7 * 86400000); }
  },
  "1T": {
    sub: "Tayangan MV per bulan · 12 bulan terakhir",
    m1: "Tayangan / Bulan", m2: "Total 1 Tahun",
    growth: "+31,5%", m3: "vs tahun lalu",
    make: function(){ return genSeries(12, 62e6, 112e6, .12); },
    xAxis: function(n){ return monthLabels(n); }
  },
  "all": {
    sub: "Tayangan MV per bulan · sejak debut artis terlama (2016)",
    m1: "Tayangan / Bulan", m2: "Total Sejak 2016",
    growth: "+18,9%", m3: "vs tahun lalu",
    make: function(){ return genSeries(112, 7e6, 112e6, .18, 1.7); },
    xAxis: function(n){ return monthLabels(n); }
  }
};

var currentRange = "1H";
var elSub    = document.getElementById("liveSub");
var elAvg    = document.getElementById("mAvg");
var elAvgLbl = document.getElementById("mAvgLabel");
var elTotal  = document.getElementById("mTotal");
var elTotLbl = document.getElementById("mTotalLabel");
var elGrowth = document.getElementById("mGrowth");
var elGrtLbl = document.getElementById("mGrowthLabel");

var canvas = document.getElementById("liveChart");

function initChart(){
  if(canvas && typeof Chart !== "undefined"){
    Chart.defaults.font.family = "'Plus Jakarta Sans','Segoe UI',sans-serif";
    var ctx2d = canvas.getContext("2d");
    var grad = ctx2d.createLinearGradient(0, 0, 0, 215);
    grad.addColorStop(0, "rgba(124,58,237,.30)");
    grad.addColorStop(1, "rgba(124,58,237,0)");
    chart = new Chart(ctx2d, {
      type: "line",
      data: { labels: labels, datasets: [{
        data: data, borderColor: "#7C3AED", borderWidth: 2.5,
        backgroundColor: grad, fill: true,
        pointRadius: 0, pointHoverRadius: 4.5,
        pointHoverBackgroundColor: "#7C3AED", pointHoverBorderColor: "#fff",
        pointHoverBorderWidth: 2, tension: 0.45
      }]},
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 550, easing: "easeOutQuart" },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0F1222", titleColor: "#fff", bodyColor: "#E2E8F0",
            padding: 10, displayColors: false, cornerRadius: 9,
            titleFont: { weight: "700" }, bodyFont: { weight: "600" },
            callbacks: { title: function(items){ return pwTipTitle(items, currentRange); }, label: function(c){ return fmt(c.parsed.y) + " tayangan"; } }
          }
        },
        scales: {
          x: {
            grid: { display: false }, border: { display: false },
            ticks: { color: cssVar("--text-muted"), font: { size: 10, weight: "600" }, maxTicksLimit: 6, maxRotation: 0 }
          },
          y: {
            border: { display: false },
            grid: { color: cssVar("--border-color") },
            ticks: {
              color: cssVar("--text-muted"), font: { size: 10, weight: "600" }, maxTicksLimit: 5,
              callback: function(v){ return fmtCompact.format(v); }
            }
          }
        },
        interaction: { intersect: false, mode: "index" }
      }
    });
  } else {
    /* Fallback: kurva halus manual bila CDN Chart.js tidak termuat */
    drawFallbackCurve();
  }
}
function drawFallbackCurve(){
  if(!canvas || !data.length) return;
  var w = canvas.width = canvas.parentElement.clientWidth * 2 || 800;
  var h = canvas.height = 430;
  var min = Math.min.apply(null, data), max = Math.max.apply(null, data);
  var pts = data.map(function(v, i){
    return [ i * (w / (data.length - 1)), h - 40 - ((v - min) / (max - min || 1)) * (h - 110) ];
  });
  var c = canvas.getContext("2d");
  c.clearRect(0, 0, w, h);
  var path = function(){
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for(var i = 1; i < pts.length; i++){
      var xc = (pts[i-1][0] + pts[i][0]) / 2, yc = (pts[i-1][1] + pts[i][1]) / 2;
      c.quadraticCurveTo(pts[i-1][0], pts[i-1][1], xc, yc);
    }
  };
  path(); c.lineTo(w, h); c.lineTo(0, h); c.closePath();
  var g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(124,58,237,.30)"); g.addColorStop(1, "rgba(124,58,237,0)");
  c.fillStyle = g; c.fill();
  path(); c.strokeStyle = "#7C3AED"; c.lineWidth = 5; c.lineJoin = "round"; c.stroke();
}

/* Terapkan rentang waktu: kurva + ringkasan metrik ikut berganti */
function renderRange(key){
  var cfg = RANGES[key];
  data = cfg.make();
  labels = cfg.xAxis(data.length);
  var sum = data.reduce(function(s, v){ return s + v; }, 0);
  elAvg.textContent = fmtCompact.format(sum / data.length);
  elAvgLbl.textContent = cfg.m1;
  elTotal.textContent = fmtCompact.format(sum);
  elTotLbl.textContent = cfg.m2;
  elGrowth.textContent = cfg.growth;
  elGrtLbl.textContent = cfg.m3;
  elSub.textContent = cfg.sub;
  pwSetPeriod("livePeriodBadge", currentRange, 2016);
  if(chart){
    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.update();
  } else if(canvas){ drawFallbackCurve(); }
}

initChart();
renderRange(currentRange);

/* Detak "live" tiap 2,5 detik: titik jam berjalan (rentang 1H) bergerak halus */
setInterval(function(){
  if(currentRange !== "1H") return;
  data[data.length - 1] = Math.max(80000, Math.round(data[data.length - 1] + (Math.random() - .42) * 9000));
  if(chart){
    chart.data.datasets[0].data = data;
    chart.update();
  } else if(canvas){ drawFallbackCurve(); }
  var sum = data.reduce(function(s, v){ return s + v; }, 0);
  elAvg.textContent = fmtCompact.format(sum / data.length);
  elTotal.textContent = fmtCompact.format(sum);
}, 2500);

/* Dropdown Rentang Waktu Seragam (6 pilihan: 1 Hari · 1 Minggu · 1 Bulan ·
   6 Bulan · 1 Tahun · Semua) — menggantikan tombol rentang lama. Setiap
   pilihan langsung memperbarui kurva, label sumbu waktu & metrik ringkasan. */
var liveRangeSelect = document.getElementById("liveRangeSelect");
if(liveRangeSelect){
  liveRangeSelect.addEventListener("change", function(){
    currentRange = liveRangeSelect.value;
    renderRange(currentRange);
  });
}

/* ---------- POLLING FANDOM (simulasi, persist di localStorage) ----------
   Pilihan polling OTOMATIS mengikuti 10 lagu Top 10 Lonjakan:
   array di bawah ini = satu-satunya sumber lagu untuk kartu Top 10 & polling. */
var POLL_KEY = "pulsewave-poll-vote";
var pollOptions = [
  { id: "apt",          song: "APT.",          artist: "ROSÉ",        votes: 5631 },
  { id: "golden",       song: "Golden",        artist: "HUNTR/X",     votes: 5218 },
  { id: "drip",         song: "DRIP",          artist: "BABYMONSTER", votes: 4876 },
  { id: "whiplash",     song: "Whiplash",      artist: "aespa",       votes: 4392 },
  { id: "hot",          song: "HOT",           artist: "LE SSERAFIM", votes: 4105 },
  { id: "jump",         song: "JUMP",          artist: "BLACKPINK",   votes: 3748 },
  { id: "mantra",       song: "MANTRA",        artist: "JENNIE",      votes: 3412 },
  { id: "power",        song: "POWER",         artist: "G-DRAGON",    votes: 3108 },
  { id: "moonlitfloor", song: "Moonlit Floor", artist: "LISA",        votes: 2876 },
  { id: "supernatural", song: "SUPERNATURAL",  artist: "NewJeans",    votes: 2611 }
];
var songById = {};
pollOptions.forEach(function(o){ songById[o.id] = o; });
var wrap = document.getElementById("pollWrap");
var listEl = document.getElementById("pollOptions");
var metaEl = document.getElementById("pollMeta");
var noteEl = document.getElementById("pollNote");
var myVote = null;
try{ myVote = localStorage.getItem(POLL_KEY); }catch(e){}

function totalVotes(){ return pollOptions.reduce(function(s, o){ return s + o.votes; }, 0); }
function pct(o){
  /* Bulatkan 1 desimal; opsi terakhir menutup selisih agar total pas 100% */
  var t = totalVotes();
  var idx = pollOptions.indexOf(o);
  if(idx < pollOptions.length - 1){
    return Math.round((o.votes / t) * 1000) / 10;
  }
  var rest = pollOptions.slice(0, -1).reduce(function(s, x){ return s + Math.round((x.votes / t) * 1000) / 10; }, 0);
  return Math.round((100 - rest) * 10) / 10;
}
function fmtPct(p){ return String(p).replace(".", ",") + "%"; }
function renderMeta(){
  metaEl.textContent = fmt(totalVotes()) + " suara · Berakhir dalam 2 hari";
}
function buildOptions(){
  listEl.innerHTML = "";
  pollOptions.forEach(function(o){
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "poll-option"; btn.dataset.id = o.id;
    btn.innerHTML =
      '<span class="poll-fill"></span>' +
      '<span class="poll-row">' +
        '<span class="poll-song"><span class="check">✓</span><span>' + o.song +
          '<span class="poll-artist">' + o.artist + "</span></span></span>" +
        '<span class="poll-pct"></span>' +
      "</span>";
    btn.addEventListener("click", function(){ vote(o.id); });
    listEl.appendChild(btn);
  });
}
function paint(animate){
  var t = totalVotes();
  pollOptions.forEach(function(o){
    var btn = listEl.querySelector('[data-id="' + o.id + '"]');
    var fill = btn.querySelector(".poll-fill");
    var pctEl = btn.querySelector(".poll-pct");
    btn.classList.toggle("selected", o.id === myVote);
    pctEl.textContent = fmtPct(pct(o));
    var w = (o.votes / t * 100).toFixed(2) + "%";
    if(animate){
      fill.style.width = "0%";
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ fill.style.width = w; }); });
    } else {
      fill.style.width = w;
    }
  });
  wrap.classList.add("voted");
  var chosen = pollOptions.filter(function(o){ return o.id === myVote; })[0];
  noteEl.textContent = "Suara Anda tercatat untuk " + chosen.song + " — " + chosen.artist +
    ". Untuk berganti pilihan, klik opsi lain di bawah.";
  renderMeta();
}
function vote(id){
  if(myVote === id) return;
  if(myVote){
    pollOptions.filter(function(o){ return o.id === myVote; })[0].votes -= 1;
    paint(false);                                   /* pindah suara: bar bergerak mulus */
  }
  pollOptions.filter(function(o){ return o.id === id; })[0].votes += 1;
  myVote = id;
  try{ localStorage.setItem(POLL_KEY, myVote); }catch(e){}
  var firstVote = !wrap.classList.contains("voted");
  paint(firstVote);                                 /* suara pertama: bar muncul & bertambah */
}
buildOptions();
renderMeta();
if(myVote && pollOptions.some(function(o){ return o.id === myVote; })){
  paint(true);
}

/* ---------- TOP 10 LONJAKAN MINGGU INI — YouTube / Spotify Weekly / MelOn Weekly ----------
   total = akumulasi 7 hari terakhir · gain = badge hijau pertumbuhan mingguan.
   Nama lagu & artis diambil dari pollOptions (sumber tunggal, sama dgn polling). */
var PLATFORMS = {
  youtube: {
    cap: "tayangan minggu ini",
    rows: [
      { id: "apt",          total: "48,3 Jt",  gain: "+6,2 Jt"  },
      { id: "golden",       total: "41,7 Jt",  gain: "+8,9 Jt"  },
      { id: "drip",         total: "18,4 Jt",  gain: "+5,1 Jt"  },
      { id: "jump",         total: "15,2 Jt",  gain: "+3,8 Jt"  },
      { id: "whiplash",     total: "12,9 Jt",  gain: "+4,2 Jt"  },
      { id: "mantra",       total: "11,6 Jt",  gain: "+2,9 Jt"  },
      { id: "power",        total: "9,8 Jt",   gain: "+3,4 Jt"  },
      { id: "hot",          total: "8,7 Jt",   gain: "+1,8 Jt"  },
      { id: "moonlitfloor", total: "6,3 Jt",   gain: "+2,1 Jt"  },
      { id: "supernatural", total: "5,9 Jt",   gain: "+1,2 Jt"  }
    ]
  },
  spotify: {
    cap: "streaming minggu ini",
    rows: [
      { id: "golden",       total: "24,6 Jt",  gain: "+3,1 Jt"  },
      { id: "apt",          total: "22,8 Jt",  gain: "+2,4 Jt"  },
      { id: "whiplash",     total: "9,4 Jt",   gain: "+1,6 Jt"  },
      { id: "mantra",       total: "8,9 Jt",   gain: "+1,1 Jt"  },
      { id: "drip",         total: "7,8 Jt",   gain: "+1,9 Jt"  },
      { id: "hot",          total: "6,2 Jt",   gain: "+0,8 Jt"  },
      { id: "power",        total: "5,7 Jt",   gain: "+1,3 Jt"  },
      { id: "jump",         total: "5,1 Jt",   gain: "+1,5 Jt"  },
      { id: "moonlitfloor", total: "4,4 Jt",   gain: "+0,9 Jt"  },
      { id: "supernatural", total: "3,8 Jt",   gain: "+0,6 Jt"  }
    ]
  },
  melon: {
    cap: "pendengar minggu ini",
    rows: [
      { id: "whiplash",     total: "412,3 rb", gain: "+38,4 rb" },
      { id: "golden",       total: "387,1 rb", gain: "+52,6 rb" },
      { id: "hot",          total: "341,8 rb", gain: "+21,2 rb" },
      { id: "drip",         total: "296,5 rb", gain: "+44,7 rb" },
      { id: "apt",          total: "288,2 rb", gain: "+18,3 rb" },
      { id: "power",        total: "241,6 rb", gain: "+27,5 rb" },
      { id: "jump",         total: "226,9 rb", gain: "+31,8 rb" },
      { id: "mantra",       total: "198,4 rb", gain: "+14,6 rb" },
      { id: "supernatural", total: "174,2 rb", gain: "+12,9 rb" },
      { id: "moonlitfloor", total: "158,7 rb", gain: "+19,4 rb" }
    ]
  }
};
var trendList = document.getElementById("trendList");
var tabBtns = document.querySelectorAll(".tab-btn");
/* Persentase kenaikan mingguan per lagu (deterministik) — tampil bersama
   angka pasti di badge hijau: contoh "+6,2 Jt (+14,7%) / minggu". */
function trendPct(plat, id){
  return ((hash32("tpct|" + plat + "|" + id) % 260) + 40) / 10;   /* 4,0–29,9 % */
}
function fmtPct(p){ return String(p).replace(".", ",") + "%"; }
function renderTrend(plat){
  var cfg = PLATFORMS[plat];
  trendList.innerHTML = "";
  cfg.rows.forEach(function(r, i){
    var info = songById[r.id] || { song: "—", artist: "" };
    var rankCls = i === 0 ? " top1" : i === 1 ? " top2" : i === 2 ? " top3" : "";
    var row = document.createElement("div");
    row.className = "trow songlink";
    row.dataset.song = info.song;
    row.dataset.artist = info.artist;
    row.title = "Buka Song Tracker — " + info.song + " (" + info.artist + ")";
    row.style.animationDelay = (i * 45) + "ms";
    row.innerHTML =
      '<span class="rank' + rankCls + '">' + (i + 1) + '</span>' +
      '<span class="tinfo"><span class="tsong"></span><span class="tartist"></span></span>' +
      '<span class="tdelta up"></span>' +
      '<span class="tval"><b></b><span></span></span>';
    row.querySelector(".tsong").textContent = info.song;
    row.querySelector(".tartist").textContent = info.artist;
    row.querySelector(".tdelta").innerHTML =
      r.gain + " <i>(+" + fmtPct(trendPct(plat, r.id)) + ")</i> <i>/ minggu</i>";
    row.querySelector(".tval b").textContent = r.total;
    row.querySelector(".tval span").textContent = cfg.cap;
    trendList.appendChild(row);
  });
}
tabBtns.forEach(function(btn){
  btn.addEventListener("click", function(){
    if(btn.classList.contains("active")) return;
    tabBtns.forEach(function(b){ b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
    btn.classList.add("active"); btn.setAttribute("aria-selected", "true");
    renderTrend(btn.dataset.plat);
  });
});
renderTrend("youtube");

} /* akhir initBeranda */

/* ---------- 4b) DIREKTORI ARTIS — artis.html ----------
   Pemisahan 2 aksi klik pada kartu artis:
   · Tombol bawah "Pilih Fokus Artis Ini →" = khusus mengunci/melepas fokus
     artis secara global ke seluruh halaman website (localStorage) — tanpa
     navigasi & tanpa membuka profil.
   · Klik area kartu / nama artis = membuka Halaman Profil & Statistik Lengkap
     Artis (Totals 3 Platform + grafik pertumbuhan + katalog YouTube/Spotify/
     MelOn) TANPA mengubah filter global.
   Profil juga bisa dibuka langsung lewat tautan artis.html#profil=NamaArtis
   (dipakai badge 📊 di Pohon Silsilah fandom & link artis di Song Tracker). */
function initArtis(){

var grid      = document.getElementById("artistGrid");
var emptyEl   = document.getElementById("emptyState");
var metaEl    = document.getElementById("resultMeta");
var stateEl   = document.getElementById("comboState");
var comboCard = document.getElementById("comboCard");
var filterForm   = document.getElementById("filterForm");
var filterInput  = document.getElementById("filterInput");
var genBtns   = document.querySelectorAll(".gen-btn");
var curGen    = "all";
var apSection  = document.getElementById("aprofileSection");
var apBody     = document.getElementById("apBody");
var apBackBtn  = null;   /* tombol kembali dipindah ke Navbar (nav-back) */
var apChart    = null;   /* grafik pertumbuhan 3 platform profil */
var apTab      = "yt";   /* tab katalog aktif: yt | sp | me */
var apVt       = "all";  /* filter tag video YouTube */
var apRels     = "lagu"; /* filter jenis rilisan katalog: lagu | album | single (tanpa "Semua") */
var apSort     = "total";/* urutan katalog: total | daily | new */
var apRange    = "all";  /* rentang waktu grafik profil (dropdown seragam 6 pilihan) */
var apCurName  = null;   /* artis yang profilnya sedang terbuka */
var pageHeadEl = document.querySelector(".page-head");
var comboSecEl = document.querySelector(".combo-section");
var dirSecEl   = document.querySelector(".dir-section");

function currentFocus(){
  var v = null;
  try{ v = localStorage.getItem("selectedArtist"); }catch(e){}
  return (v && v.trim()) ? v.trim() : null;
}

/* ---------- KARTU DIREKTORI: 2 aksi klik terpisah ---------- */
function buildCards(){
  ARTISTS.forEach(function(a, i){
    var card = document.createElement("article");
    card.className = "artist-card";
    card.style.setProperty("--ac", a.ac);
    card.style.setProperty("--ac2", a.ac2);
    card.dataset.name = a.name;
    card.dataset.fandom = a.fandom.toLowerCase();
    card.dataset.gen = String(a.gen);
    card.style.animationDelay = (i * 55) + "ms";
    card.innerHTML =
      '<div class="ac-head">' +
        '<span class="ac-avatar">' + a.ini + '</span>' +
        '<div class="ac-id"><h3 class="ac-name"></h3>' +
          '<span class="ac-gen">Gen ' + a.gen + '</span></div>' +
      '</div>' +
      '<p class="ac-meta">Debut resmi <b>' + a.debut + '</b> · ' + a.agency + '</p>' +
      '<p class="ac-meta ac-meta2">' + a.members + ' member · Fandom ' + a.fandom + '</p>' +
      '<div class="ac-stats">' +
        '<span class="ac-stat"><i class="ac-plat">YouTube</i><b></b><span title="Total tayangan seluruh MV resmi di YouTube — skala karier keseluruhan">Total Views</span></span>' +
        '<span class="ac-stat"><i class="ac-plat">Spotify</i><b></b><span title="Pendengar Bulanan Spotify (Monthly Listeners)">Pendengar Bulanan</span></span>' +
        '<span class="ac-stat"><i class="ac-plat">MelOn</i><b></b><span title="Total akumulasi streaming kumulatif di MelOn — skala karier keseluruhan">Total Stream</span></span>' +
      '</div>' +
      '<button type="button" class="ac-btn" data-act="focus">Pilih Fokus Artis Ini →</button>' +
      '<span class="ac-hint" title="Klik area kartu / nama artis untuk membuka Profil &amp; Statistik Lengkap">👤 Klik kartu = Profil Lengkap · tombol = Fokus</span>';
    card.querySelector(".ac-name").textContent = a.name;
    var vals = card.querySelectorAll(".ac-stat b");
    vals[0].textContent = a.yt;
    vals[1].textContent = a.sp;
    vals[2].textContent = a.me;
    /* AKSI 2 — klik area kartu / nama artis: buka profil lengkap (tanpa mengubah fokus global) */
    card.addEventListener("click", function(){ openArtistProfile(a.name); });
    /* AKSI 1 — tombol bawah: khusus kunci/lepas fokus artis global (localStorage) */
    var btn = card.querySelector(".ac-btn");
    btn.addEventListener("click", function(e){
      e.stopPropagation();
      toggleFocusArtist(a.name);
    });
    grid.appendChild(card);
  });
  refreshFocusButtons();
}

function refreshFocusButtons(){
  var cur = currentFocus();
  grid.querySelectorAll(".artist-card").forEach(function(card){
    var btn = card.querySelector(".ac-btn");
    if(!btn) return;
    var mine = cur === card.dataset.name;
    btn.textContent = mine ? "✓ Fokus Aktif — Lepas Fokus Ini" : "Pilih Fokus Artis Ini →";
    btn.classList.toggle("focused", mine);
    card.classList.toggle("is-focus", mine);
  });
}

/* AKSI TOMBOL: kunci/lepas fokus artis secara global (1 klik, tanpa navigasi) */
function toggleFocusArtist(name){
  var cur = currentFocus();
  if(cur === name){
    try{ localStorage.removeItem("selectedArtist"); }catch(e){}
  } else {
    try{ localStorage.setItem("selectedArtist", name); }catch(e){}
  }
  refreshFocusButtons();
  paintComboState();
  paintFocusChip();
}

/* Sinkronkan chip 🎯 di Navbar secara live saat fokus diganti */
function paintFocusChip(){
  var cur = currentFocus();
  if(artistChip){
    if(cur){
      artistChip.innerHTML = "🎯 <b></b>";
      artistChip.querySelector("b").textContent = cur.toUpperCase();
      artistChip.hidden = false;
    } else {
      artistChip.hidden = true;
      artistChip.innerHTML = "";
    }
  }
}

/* Filter gabungan: kata kunci (nama/fandom) AND generasi */
function applyFilter(){
  var q = filterInput.value.trim().toLowerCase();
  var shown = 0;
  grid.querySelectorAll(".artist-card").forEach(function(card){
    var okQ = !q || card.dataset.name.toLowerCase().indexOf(q) !== -1 || card.dataset.fandom.indexOf(q) !== -1;
    var okG = curGen === "all" || card.dataset.gen === curGen;
    var show = okQ && okG;
    card.style.display = show ? "" : "none";
    if(show){ shown++; }
  });
  metaEl.textContent = "Menampilkan " + shown + " dari " + ARTISTS.length + " artis";
  emptyEl.classList.toggle("show", shown === 0);
}

genBtns.forEach(function(btn){
  btn.addEventListener("click", function(){
    if(btn.classList.contains("active")) return;
    genBtns.forEach(function(b){ b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
    btn.classList.add("active"); btn.setAttribute("aria-pressed", "true");
    curGen = btn.dataset.gen;
    applyFilter();
  });
});
filterInput.addEventListener("input", applyFilter);
filterForm.addEventListener("submit", function(e){
  e.preventDefault();
  filterInput.blur();
});

/* Kartu "Semua Artis": hapus fokus, kembali ke mode gabungan, buka Charts */
function paintComboState(){
  var cur = currentFocus();
  if(cur){
    stateEl.textContent = "🎯 Fokus saat ini: " + cur;
  } else {
    stateEl.textContent = "✓ Mode gabungan sedang aktif";
  }
}
comboCard.addEventListener("click", function(){
  try{ localStorage.removeItem("selectedArtist"); }catch(e){}
  refreshFocusButtons();
  paintComboState();
  paintFocusChip();
  window.location.href = "charts.html";
});
comboCard.addEventListener("keydown", function(e){
  if(e.key === "Enter" || e.key === " "){
    e.preventDefault();
    comboCard.click();
  }
});

/* =====================================================
   HALAMAN PROFIL & STATISTIK LENGKAP ARTIS
   (tanpa mengubah fokus global — dibuka lewat klik kartu / #profil=Nama)
===================================================== */
function genLabel(a){
  return a.gen >= 2 ? "Gen " + a.gen : "Proyek Khusus";
}
/* Deret karier bulanan deterministik dari debut → hari ini (total = nilai akhir) */
function careerSeries(total, months, salt){
  var arr = [], i;
  for(i = 0; i < months; i++){
    var t = i / (months - 1);
    var v = total * Math.pow(t, 1.45) * (0.9 + (hash32(salt + "|" + i) % 11) / 100);
    if(i === months - 1) v = total;
    arr.push(Math.max(0, Math.round(v)));
  }
  return arr;
}
function monthLabelsBetween(from, months){
  var out = [], d = new Date(from.getTime()), i;
  for(i = 0; i < months; i++){
    out.push(d.toLocaleDateString("id-ID", { month: "short", year: "numeric" }));
    d.setMonth(d.getMonth() + 1);
  }
  return out;
}
function buildProfileChart(a){
  var canvas = document.getElementById("apChartCanvas");
  if(!canvas || typeof Chart === "undefined") return;
  if(apChart){ apChart.destroy(); apChart = null; }
  var tot = artistTotals(a.name);
  var debut = parseDebutDate(a.debut) || new Date(2013, 0, 1);
  var now = new Date();
  var months = Math.max(6, (now.getFullYear() - debut.getFullYear()) * 12 + (now.getMonth() - debut.getMonth()) + 1);
  months = Math.min(months, 200);
  /* Dropdown Rentang Waktu Seragam — 6 pilihan memperbarui kurva & label
     sumbu waktu: 1H per jam · 1M/1B per hari · 6B per minggu · 1T/all per
     bulan. Rentang pendek = estimasi TOTAL 3 platform pada jendela tsb
     (berakhir di angka total hari ini); "Semua" = kurva karier dari debut. */
  var labels, seriesYt, seriesSp, seriesMe;
  if(apRange === "all"){
    labels = monthLabelsBetween(debut, months);
    seriesYt = careerSeries(tot.yt, months, "yt|" + a.name);
    seriesSp = careerSeries(tot.sp, months, "sp|" + a.name);
    seriesMe = careerSeries(tot.me, months, "me|" + a.name);
  } else {
    var cfg = AP_RANGE_CFG[apRange];
    labels = axisLabelsForRange(apRange, cfg.n);
    seriesYt = apRangeSeries(a, "yt", apRange);
    seriesSp = apRangeSeries(a, "sp", apRange);
    seriesMe = apRangeSeries(a, "me", apRange);
  }
  pwSetPeriod("apPeriodBadge", apRange, debut.getFullYear());
  Chart.defaults.font.family = "'Plus Jakarta Sans','Segoe UI',sans-serif";
  apChart = new Chart(canvas.getContext("2d"), {
    type: "line",
    data: { labels: labels, datasets: [
      { label: "YouTube — Total Views",       data: seriesYt, borderColor: "#FF4E45", backgroundColor: "rgba(255,78,69,.10)", borderWidth: 2.4, pointRadius: 0, pointHoverRadius: 4, tension: .4, fill: true },
      { label: "Spotify — Total Streaming",   data: seriesSp, borderColor: "#1DB954", backgroundColor: "rgba(29,185,84,.10)",  borderWidth: 2.4, pointRadius: 0, pointHoverRadius: 4, tension: .4, fill: false },
      { label: "MelOn — Total Stream",        data: seriesMe, borderColor: "#22D3EE", backgroundColor: "rgba(34,211,238,.10)", borderWidth: 2.4, pointRadius: 0, pointHoverRadius: 4, tension: .4, fill: false }
    ]},
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 600, easing: "easeOutQuart" },
      plugins: {
        legend: { position: "bottom", labels: { color: cssVar("--text-muted"), boxWidth: 10, boxHeight: 10, font: { size: 10.5, weight: "700" }, usePointStyle: true, pointStyle: "line" } },
        tooltip: {
          backgroundColor: cssVar("--card-bg"), titleColor: cssVar("--text-color"), bodyColor: cssVar("--text-muted"),
          borderColor: cssVar("--border-color"), borderWidth: 1, padding: 10, displayColors: false, cornerRadius: 9,
          callbacks: { title: function(items){ return pwTipTitle(items, apRange); }, label: function(c){ return " " + c.dataset.label + ": " + fmtBig(c.parsed.y); } }
        }
      },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { color: cssVar("--text-muted"), font: { size: 9.5, weight: "600" }, maxTicksLimit: 8, maxRotation: 0 } },
        y: { border: { display: false }, grid: { color: cssVar("--border-color") }, ticks: { color: cssVar("--text-muted"), font: { size: 10, weight: "600" }, maxTicksLimit: 6, callback: function(v){ return fmtBig(v); } } }
      },
      interaction: { intersect: false, mode: "index" }
    }
  });
  apChart.$kind = "artistProfile";
}
function refreshApChartTheme(){
  if(!apChart) return;
  var muted = cssVar("--text-muted"), border = cssVar("--border-color");
  apChart.options.scales.x.ticks.color = muted;
  apChart.options.scales.y.ticks.color = muted;
  apChart.options.scales.y.grid.color = border;
  apChart.options.plugins.legend.labels.color = muted;
  apChart.options.plugins.tooltip.backgroundColor = cssVar("--card-bg");
  apChart.options.plugins.tooltip.titleColor = cssVar("--text-color");
  apChart.options.plugins.tooltip.bodyColor = muted;
  apChart.options.plugins.tooltip.borderColor = border;
  apChart.update("none");
}
chartThemeHooks.push(refreshApChartTheme);

/* ---------- Dropdown Rentang Waktu grafik profil (6 pilihan seragam) ---------- */
var AP_RANGE_CFG = {
  "1H":  { n: 24, days: 1,   sub: "24 jam terakhir · titik per jam" },
  "1M":  { n: 7,  days: 7,   sub: "7 hari terakhir · titik per hari" },
  "1B":  { n: 30, days: 30,  sub: "30 hari terakhir · titik per hari" },
  "6B":  { n: 26, days: 182, sub: "6 bulan terakhir · titik per minggu" },
  "1T":  { n: 12, days: 365, sub: "12 bulan terakhir · titik per bulan" },
  "all": { n: 0,  days: 0,   sub: "dari debut hingga hari ini · titik per bulan" }
};
/* Kenaikan harian per platform utk artis (fallback bila katalog kosong) */
function apDailyRate(a, plat){
  var d = 0;
  songsOfArtist(a.name).forEach(function(s){
    d += plat === "yt" ? (s.ytg || 0) / 7 : (plat === "sp" ? (s.spd || 0) : (s.mew || 0) / 7);
  });
  var T = artistTotals(a.name);
  var tot = plat === "yt" ? T.yt : (plat === "sp" ? T.sp : T.me);
  if(d <= 0) d = tot * 0.0006;                 /* fallback estimasi wajar */
  if(d > tot * 0.02) d = tot * 0.02;           /* jaga kurva tetap masuk akal */
  return d;
}
/* Deret TOTAL 3 platform pada jendela rentang (berakhir di total hari ini) */
function apRangeSeries(a, plat, key){
  var T = artistTotals(a.name);
  var tot = plat === "yt" ? T.yt : (plat === "sp" ? T.sp : T.me);
  var cfg = AP_RANGE_CFG[key];
  var d = apDailyRate(a, plat) * cfg.days;
  var arr = [], n = cfg.n, i;
  for(i = 0; i < n; i++){
    var f = 1 - i / (n - 1);                    /* 1 = titik terakhir (hari ini) */
    var j = 0.92 + (hash32("apr|" + key + "|" + plat + "|" + a.name + "|" + i) % 17) / 100;
    var v = tot - d * f * j;
    arr.push(Math.max(0, Math.round(i === n - 1 ? tot : v)));
  }
  return arr;
}
function paintApRange(){
  var sub = document.getElementById("apRangeSub");
  if(sub) sub.textContent = AP_RANGE_CFG[apRange].sub;
  var a = apCurName ? artistByName(apCurName) : null;
  if(a) buildProfileChart(a);
}

/* ---------- Katalog profil: kartu ringkasan platform (3 kartu per tab) ---------- */
function apSummaryCards(a){
  var tot = artistTotals(a.name);
  var songs = songsOfArtist(a.name);
  var html = '<div class="ap-totals ap-scards">';
  if(apTab === "yt"){
    html +=
      '<div class="ap-total-card yt"><i class="dot dot-yt"></i><span class="apl">Subscriber</span><b>' + fmtBig(ytSubscribers(a.name)) + '</b><small>estimasi subscriber kanal resmi</small></div>' +
      '<div class="ap-total-card yt"><i class="dot dot-yt"></i><span class="apl">Total Views</span><b>' + fmtBig(tot.yt) + '</b><small>seluruh MV &amp; video resmi</small></div>' +
      '<div class="ap-total-card yt"><i class="dot dot-yt"></i><span class="apl">Views 24 Jam</span><b>+' + fmtBig(ytDailyViews(a.name)) + '</b><small>kenaikan 24 jam terakhir</small></div>';
  } else if(apTab === "sp"){
    html +=
      '<div class="ap-total-card sp"><i class="dot dot-sp"></i><span class="apl">Pengikut</span><b>' + fmtBig(spFollowers(a.name)) + '</b><small>estimasi pengikut profil Spotify</small></div>' +
      '<div class="ap-total-card sp"><i class="dot dot-sp"></i><span class="apl">Pendengar Bulanan</span><b>' + fmtBig(artistMonthlyListeners(a.name)) + '</b><small>Monthly Listeners</small></div>' +
      '<div class="ap-total-card sp"><i class="dot dot-sp"></i><span class="apl">Total Streaming</span><b>' + fmtBig(tot.sp) + '</b><small><span class="tdelta up">+' + fmtBig(spDailyStreams(a.name)) + '</span> per hari</small></div>';
  } else {
    var inChart = songs.filter(function(s){ return (s.meTop || 999) <= 100 || (s.meHot || 999) <= 100; }).length;
    html +=
      '<div class="ap-total-card me"><i class="dot dot-me"></i><span class="apl">Listeners</span><b>' + fmtBig(melonListeners(a.name)) + '</b><small>pendengar unik bulan ini (estimasi)</small></div>' +
      '<div class="ap-total-card me"><i class="dot dot-me"></i><span class="apl">Total Streams</span><b>' + fmtBig(tot.me) + '</b><small>akumulasi seluruh lagu</small></div>' +
      '<div class="ap-total-card me"><i class="dot dot-me"></i><span class="apl">Lagu di Chart</span><b>' + inChart + '</b><small>masuk TOP 100 &amp; HOT 100 MelOn</small></div>';
  }
  html += '</div>';
  return html;
}

/* ---------- Katalog profil: bar filter jenis rilisan + dropdown urutkan ----------
   Jenis Rilisan TANPA pilihan "Semua" — hanya 3 pilihan: Lagu (default),
   Album, dan Single. */
function apFilterBar(){
  var sortLbl = apTab === "yt" ? "Total Views" : (apTab === "me" ? "Total Streams" : "Total Streaming");
  var rels = [["lagu", "Lagu"], ["album", "Album"], ["single", "Single"]];
  var html = '<div class="ap-fbar">' +
    '<span class="vt-label">Jenis Rilisan</span>' +
    '<div class="vt-btns" role="group" aria-label="Filter jenis rilisan">';
  rels.forEach(function(r){
    html += '<button type="button" class="vt-btn' + (apRels === r[0] ? " active" : "") + '" data-aprel="' + r[0] + '" aria-pressed="' + (apRels === r[0]) + '">' + r[1] + '</button>';
  });
  html += '</div>' +
    '<label class="ap-sortwrap"><span class="vt-label">Urutkan:</span>' +
      '<select class="ap-sort" data-apsort aria-label="Urutkan daftar katalog">' +
        '<option value="total"' + (apSort === "total" ? " selected" : "") + '>' + sortLbl + '</option>' +
        '<option value="daily"' + (apSort === "daily" ? " selected" : "") + '>Harian</option>' +
        '<option value="new"'   + (apSort === "new"   ? " selected" : "") + '>Terbaru</option>' +
      '</select>' +
    '</label>' +
  '</div>';
  return html;
}

/* ---------- Katalog profil: baris album (klik → Album Tracker) & lagu ---------- */
function apAlbumRowHTML(al, i, met){
  var t = THUMB[al.artist] || { ini: al.artist.slice(0, 2).toUpperCase(), c1: "#7C3AED", c2: "#EC4899" };
  return '<tr class="ap-row ap-albrow" data-artist="' + esc(al.artist) + '" data-album="' + esc(al.album) + '" title="Buka Album Tracker — detail &amp; tracklist album">' +
    '<td class="ap-idx">' + i + '</td>' +
    '<td class="ap-song"><span class="rk-thumb sm alb-thumb" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')"><b>📀</b></span>' +
      '<span><b class="ap-tname">' + esc(al.album) + '</b><i class="ap-relbadge rb-album" title="Rilisan album — klik utk buka Album Tracker">ALBUM</i>' +
      '<small class="alb-count">' + al.tracks.length + ' lagu · klik utk buka Album Tracker →</small></span></td>' +
    '<td class="ap-date">' + fmtDate(al.rel) + '</td>' +
    '<td class="ap-num">' + dailyHTML(met.daily) + '</td>' +
    '<td class="ap-num">' + deltaPctHTML(deltaNumOf(met.daily, met.chg), met.chg) + '</td>' +
    '<td class="ap-num"><b>' + fmtBig(met.total) + '</b></td>' +
  '</tr>';
}
function apSongRowHTML(s, i, met){
  var t = THUMB[s.artist] || { ini: s.artist.slice(0, 2).toUpperCase(), c1: "#7C3AED", c2: "#EC4899" };
  return '<tr class="ap-row songlink" data-song="' + esc(s.song) + '" data-artist="' + esc(s.artist) + '" title="Buka Song Tracker">' +
    '<td class="ap-idx">' + i + '</td>' +
    '<td class="ap-song"><span class="rk-thumb sm" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')"><b>' + t.ini + '</b></span>' +
      '<span><b class="ap-tname" title="Jenis lagu: ' + esc((STYPES[s.stype] || { lbl: s.stype }).lbl) + '">' + esc(s.song) + '</b>' + relBadgeOf(s) + '</span></td>' +
    '<td class="ap-date">' + fmtDate(s.rel) + '</td>' +
    '<td class="ap-num">' + dailyHTML(met.daily) + '</td>' +
    '<td class="ap-num">' + deltaPctHTML(deltaNumOf(met.daily, met.chg), met.chg) + '</td>' +
    '<td class="ap-num"><b>' + fmtBig(met.total) + '</b></td>' +
  '</tr>';
}
/* Filter & urutan bersama utk daftar baris katalog (album + lagu/video).
   Tanpa "Semua": lagu = seluruh lagu/video (default) · album = baris album
   · single = hanya lagu berjenis single mandiri. */
function apApplyFilterSort(rows){
  var out = rows.filter(function(r){
    if(r.kind === "album") return apRels === "album";
    if(apRels === "album") return false;
    if(apRels === "single") return r.rec.unit === "single";
    return true; /* lagu (default) */
  });
  out.sort(function(x, y){
    if(apSort === "daily") return y.daily - x.daily;
    if(apSort === "new") return y.rel < x.rel ? -1 : (y.rel > x.rel ? 1 : 0);
    return y.total - x.total;
  });
  return out;
}

/* Tab katalog profil — tiap platform: kartu ringkasan + filter/urutkan +
   tabel rapi (# · Judul+badge · Rilis · Harian · Selisih angka+% · Total). */
function apCatalogHTML(a){
  var songs = songsOfArtist(a.name);
  var albums = albumsOfArtist(a.name);
  var html = '<div class="ap-tabs" role="tablist" aria-label="Pilih Data — katalog 3 platform">' +
    '<button class="ap-tab yt' + (apTab === "yt" ? " active" : "") + '" data-apt="yt" role="tab" aria-selected="' + (apTab === "yt") + '"><i class="dot dot-yt"></i>YouTube — Katalog Video</button>' +
    '<button class="ap-tab sp' + (apTab === "sp" ? " active" : "") + '" data-apt="sp" role="tab" aria-selected="' + (apTab === "sp") + '"><i class="dot dot-sp"></i>Spotify — Lagu, Album &amp; Single</button>' +
    '<button class="ap-tab me' + (apTab === "me" ? " active" : "") + '" data-apt="me" role="tab" aria-selected="' + (apTab === "me") + '"><i class="dot dot-me"></i>MelOn — Chart Harian</button>' +
  '</div>';
  html += '<div class="ap-tabpanel" id="apPanel">';
  if(!songs.length){
    html += '<div class="empty-state show">Belum ada lagu ' + esc(a.name) + ' di katalog demo ini. Cek artis lain di Direktori Artis. 🎧</div>';
  } else {
    /* Kartu ringkasan platform + bar filter & urutkan (semua tab) */
    html += apSummaryCards(a);
    html += apFilterBar();
    if(apTab === "yt"){
      /* Filter tag video (khas YouTube) */
      var tags = [["all", "Semua Tag"], ["MV", "Official MV"], ["PV", "Performance Video"], ["DP", "Dance Practice"]];
      html += '<div class="vt-bar" style="margin-bottom:12px"><span class="vt-label">Filter Tag</span><div class="vt-btns" role="group" aria-label="Filter tag video">';
      tags.forEach(function(tg){
        html += '<button type="button" class="vt-btn' + (apVt === tg[0] ? " active" : "") + '" data-apvt="' + tg[0] + '" aria-pressed="' + (apVt === tg[0]) + '">' + tg[1] + '</button>';
      });
      html += '</div></div>';
      /* Baris: album (agregat) + video (MV/PV/DP) */
      var rows = [];
      albums.forEach(function(al){
        var m = albumMetric(al, "yt");
        rows.push({ kind: "album", rel: al.rel, total: m.total, daily: m.daily, chg: m.chg, al: al });
      });
      songs.forEach(function(s){
        catalogVideos(s).forEach(function(v){
          if(apVt !== "all" && v.kind !== apVt) return;
          rows.push({ kind: "song", rel: s.rel, total: v.views, daily: (s.ytg || 0) / 7 * (v.main ? 1 : 0.25), chg: trackPct(s, "yt"), rec: s, vid: v });
        });
      });
      rows = apApplyFilterSort(rows);
      html += '<table class="ap-table"><thead><tr><th style="width:40px">#</th><th>Video</th><th>Rilis</th><th style="text-align:right">Harian</th><th style="text-align:right">Selisih (± / %)</th><th style="text-align:right">Total Views</th></tr></thead><tbody>';
      rows.forEach(function(r, i){
        if(r.kind === "album"){ html += apAlbumRowHTML(r.al, i + 1, r); return; }
        var v = r.vid;
        var t = THUMB[r.rec.artist] || { ini: r.rec.artist.slice(0, 2).toUpperCase(), c1: "#7C3AED", c2: "#EC4899" };
        html += '<tr class="ap-row songlink" data-song="' + esc(r.rec.song) + '" data-artist="' + esc(r.rec.artist) + '" title="Buka Song Tracker">' +
          '<td class="ap-idx">' + (i + 1) + '</td>' +
          '<td class="ap-song"><span class="rk-thumb sm" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')"><b>' + t.ini + '</b></span>' +
            '<span><b class="ap-tname">' + esc(v.title) + '</b>' + relBadgeOf(r.rec) + '<i class="vt-badge vt-' + v.kind + '" title="Jenis video">' + v.kind + '</i></span></td>' +
          '<td class="ap-date">' + fmtDate(r.rel) + '</td>' +
          '<td class="ap-num">' + dailyHTML(r.daily) + '</td>' +
          '<td class="ap-num">' + deltaPctHTML(deltaNumOf(r.daily, r.chg), r.chg) + '</td>' +
          '<td class="ap-num"><b>' + fmtBig(r.total) + '</b></td>' +
        '</tr>';
      });
      if(!rows.length) html += '<tr><td colspan="6" class="ap-empty">Tidak ada rilisan pada kategori/filter ini untuk ' + esc(a.name) + '.</td></tr>';
      html += '</tbody></table>';
    } else if(apTab === "sp"){
      var rows2 = [];
      albums.forEach(function(al){
        var m = albumMetric(al, "sp");
        rows2.push({ kind: "album", rel: al.rel, total: m.total, daily: m.daily, chg: m.chg, al: al });
      });
      songs.forEach(function(s){
        rows2.push({ kind: "song", rel: s.rel, total: s.sp, daily: trackDaily(s, "sp"), chg: trackPct(s, "sp"), rec: s });
      });
      rows2 = apApplyFilterSort(rows2);
      html += '<table class="ap-table"><thead><tr><th style="width:40px">#</th><th>Lagu / Album</th><th>Rilis</th><th style="text-align:right">Harian</th><th style="text-align:right">Selisih (± / %)</th><th style="text-align:right">Total Streaming</th></tr></thead><tbody>';
      rows2.forEach(function(r, i){
        html += r.kind === "album" ? apAlbumRowHTML(r.al, i + 1, r) : apSongRowHTML(r.rec, i + 1, r);
      });
      if(!rows2.length) html += '<tr><td colspan="6" class="ap-empty">Tidak ada rilisan pada kategori/filter ini untuk ' + esc(a.name) + '.</td></tr>';
      html += '</tbody></table>';
    } else {
      var rows3 = [];
      albums.forEach(function(al){
        var m = albumMetric(al, "me");
        rows3.push({ kind: "album", rel: al.rel, total: m.total, daily: m.daily, chg: m.chg, al: al });
      });
      songs.forEach(function(s){
        rows3.push({ kind: "song", rel: s.rel, total: s.me, daily: trackDaily(s, "me"), chg: trackPct(s, "me"), rec: s });
      });
      rows3 = apApplyFilterSort(rows3);
      html += '<table class="ap-table ap-me"><thead><tr><th style="width:40px">#</th><th>Lagu / Album</th><th>Rilis</th><th style="text-align:right">Harian</th><th style="text-align:right">Selisih (± / %)</th><th style="text-align:right">Total Streams</th></tr></thead><tbody>';
      var nSong = 0, sumDaily = 0, sumTotal = 0, wsum = 0;
      rows3.forEach(function(r, i){
        if(r.kind === "song"){ nSong++; sumDaily += r.daily; sumTotal += r.total; wsum += r.chg * r.total; }
        html += r.kind === "album" ? apAlbumRowHTML(r.al, i + 1, r) : apSongRowHTML(r.rec, i + 1, r);
      });
      if(!rows3.length){
        html += '<tr><td colspan="6" class="ap-empty">Tidak ada rilisan pada kategori/filter ini untuk ' + esc(a.name) + '.</td></tr>';
      } else {
        /* Baris TOTAL — menjumlahkan baris lagu (tanpa album agar tak dobel hitung) */
        var avg = sumTotal ? wsum / sumTotal : 0;
        html += '<tr class="ap-total"><td>—</td><td>TOTAL (' + nSong + ' lagu)</td><td class="ap-date">—</td>' +
          '<td class="ap-num"><b>+' + fmtBig(Math.max(0, Math.round(sumDaily))) + '</b></td>' +
          '<td class="ap-num">' + deltaPctHTML(deltaNumOf(sumDaily, avg), avg) + '</td>' +
          '<td class="ap-num"><b>' + fmtBig(sumTotal) + '</b></td></tr>';
      }
      html += '</tbody></table>';
    }
  }
  html += '</div>';
  return html;
}

/* Wiring kontrol katalog profil (tab, filter tag, filter rilisan, urutkan) */
function bindCatalogControls(scope){
  scope.querySelectorAll(".ap-tab").forEach(function(b){
    b.addEventListener("click", function(){
      if(apTab === b.dataset.apt) return;
      apTab = b.dataset.apt;
      apVt = "all"; apRels = "lagu"; apSort = "total";
      paintProfileTabs();
    });
  });
  scope.querySelectorAll(".vt-btn[data-apvt]").forEach(function(b){
    b.addEventListener("click", function(){
      if(apVt === b.dataset.apvt) return;
      apVt = b.dataset.apvt;
      paintProfileTabs();
    });
  });
  scope.querySelectorAll(".vt-btn[data-aprel]").forEach(function(b){
    b.addEventListener("click", function(){
      if(apRels === b.dataset.aprel) return;
      apRels = b.dataset.aprel;
      paintProfileTabs();
    });
  });
  scope.querySelectorAll("select[data-apsort]").forEach(function(sel){
    sel.addEventListener("change", function(){
      apSort = sel.value;
      paintProfileTabs();
    });
  });
}

function paintProfileTabs(){
  if(!apCurName) return;
  var a = artistByName(apCurName);
  if(!a) return;
  var wrap = document.getElementById("apCatalog");
  if(!wrap) return;
  wrap.innerHTML = apCatalogHTML(a);
  bindCatalogControls(wrap);
  bindSongLinks(wrap);
}

function openArtistProfile(name){
  var a = artistByName(name);
  if(!a) return;
  apCurName = name;
  var tot = artistTotals(a.name);
  var songs = songsOfArtist(a.name);
  var topSong = songs.slice().sort(function(x, y){ return y.yt - x.yt; })[0];
  var t = THUMB[a.name] || { ini: a.ini || a.name.slice(0, 2).toUpperCase(), c1: a.ac || "#7C3AED", c2: a.ac2 || "#EC4899" };
  var html =
    '<div class="ap-hero" style="--ac:' + (a.ac || t.c1) + '">' +
      '<span class="ap-cover" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')"><b>' + (a.ini || t.ini) + '</b><i class="rk-play">▶</i></span>' +
      '<div class="ap-id">' +
        '<span class="fd-chip">Halaman Profil &amp; Statistik Lengkap — filter global tidak berubah</span>' +
        '<h2 class="ap-name">' + esc(a.name) + ' <span class="ac-gen">' + genLabel(a) + '</span></h2>' +
        '<p class="ap-bio">Grup: <b>' + a.members + ' member' + (a.members === 1 ? ' (solo)' : '') + '</b> · Fandom: <b>' + esc(a.fandom) + '</b> · Debut resmi: <b>' + esc(a.debut) + '</b> · Agensi: <b>' + esc(a.agency) + '</b></p>' +
        (topSong ? '<p class="ap-top">🎵 Lagu terpopuler: <button class="ap-songbtn songlink" data-song="' + esc(topSong.song) + '" data-artist="' + esc(a.name) + '">' + esc(topSong.song) + ' — buka Song Tracker →</button></p>' : "") +
      '</div>' +
    '</div>' +
    '<div class="ap-totals">' +
      '<div class="ap-total-card yt"><i class="dot dot-yt"></i><span class="apl">Total Tayangan YouTube</span><b>' + fmtBig(tot.yt) + '</b><small>' + songs.length + ' lagu di katalog demo</small></div>' +
      '<div class="ap-total-card sp"><i class="dot dot-sp"></i><span class="apl">Total Streaming Spotify</span><b>' + fmtBig(tot.sp) + '</b><small>estimasi akumulasi seluruh lagu</small></div>' +
      '<div class="ap-total-card me"><i class="dot dot-me"></i><span class="apl">Total Streaming MelOn</span><b>' + fmtBig(tot.me) + '</b><small>estimasi kumulatif</small></div>' +
    '</div>' +
    '<div class="fd-block ap-block"><div class="ap-chart-head"><div class="fd-block-h">📈 Grafik Pertumbuhan Total 3 Platform <span class="ap-range-sub" id="apRangeSub"></span><span class="period-badge" id="apPeriodBadge"></span></div>' +
      rangeSelectHTML("apRangeSelect", apRange, "Rentang waktu grafik pertumbuhan") + '</div>' +
      '<div class="ap-chartwrap"><canvas id="apChartCanvas" role="img" aria-label="Grafik pertumbuhan total YouTube, Spotify, dan MelOn ' + esc(a.name) + '"></canvas></div>' +
    '</div>' +
    '<div class="fd-block ap-block"><div class="fd-block-h">🗂️ Pilih Data — Katalog Data ' + esc(a.name) + '</div><div id="apCatalog">' + apCatalogHTML(a) + '</div></div>';
  apBody.innerHTML = html;
  pageHeadEl.hidden = true;
  comboSecEl.hidden = true;
  dirSecEl.hidden = true;
  apSection.hidden = false;
  /* wiring katalog (tab, filter rilisan, urutkan, filter tag) */
  bindCatalogControls(apBody);
  bindSongLinks(apBody);
  /* dropdown rentang waktu seragam grafik profil (6 pilihan) */
  paintApRange();
  var apRangeSel = document.getElementById("apRangeSelect");
  if(apRangeSel){
    apRangeSel.addEventListener("change", function(){
      apRange = apRangeSel.value;
      paintApRange();
    });
  }
  buildProfileChart(a);
  setNavBack("← Kembali ke Direktori Artis", closeArtistProfile);
  try{ history.replaceState(null, "", "#profil=" + encodeURIComponent(name)); }catch(e){}
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeArtistProfile(){
  apCurName = null;
  if(apChart){ apChart.destroy(); apChart = null; }
  /* tutup juga Album Tracker bila masih terbuka di atas profil */
  if(albSection && !albSection.hidden){ albSection.hidden = true; albBody.innerHTML = ""; albCur = null; }
  apSection.hidden = true;
  apBody.innerHTML = "";
  pageHeadEl.hidden = false;
  comboSecEl.hidden = false;
  dirSecEl.hidden = false;
  try{ history.replaceState(null, "", location.pathname + location.search); }catch(e){}
  clearNavBack();
  pageHeadEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* =====================================================
   ALBUM TRACKER — Tampilan Detail Pelacak Album (artis.html)
   Layer ketiga navigasi: Direktori → Profil Artis (#profil=Nama)
   → Album Tracker (klik baris album 📀 di katalog platform)
   → Song Tracker (klik judul lagu di tracklist).
   Tombol kembali ke profil artis = tombol ← Kembali di Navbar.
   Berisi: header cover album besar +
   judul + nama artis (avatar kecil, klik → profil) + tanggal update data ·
   2 kartu ringkasan (DAILY STREAMS & CHANGE %) · Tracklist Lengkap
   (# / TRACK / TOTAL / DAILY / CHANGE ↑↓ / %) + baris TOTAL album.
===================================================== */
var albSection = document.getElementById("albSection");
var albBody    = document.getElementById("albBody");
var albCur     = null;   /* { artist, album } yang sedang terbuka */

function openAlbumTracker(artistName, albumName){
  var a = artistByName(artistName);
  if(!a) return;
  var al = null;
  albumsOfArtist(artistName).forEach(function(x){ if(x.album === albumName) al = x; });
  if(!al) return;
  albCur = { artist: artistName, album: albumName };
  apSection.hidden = true;                       /* profil disembunyikan sementara */
  renderAlbumTracker(a, al);
  albSection.hidden = false;
  setNavBack("← Kembali ke Profil Artis", closeAlbumTracker);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAlbumTracker(a, al){
  var t = THUMB[a.name] || { ini: a.ini || a.name.slice(0, 2).toUpperCase(), c1: a.ac || "#7C3AED", c2: a.ac2 || "#EC4899" };
  var todayISO = new Date().toISOString().slice(0, 10);
  var daily = albumAllDaily(al);
  var pct = albumAllPct(al);
  var pctStr = (pct >= 0 ? "▲ +" : "▼ −") + String(Math.abs(Math.round(pct * 10) / 10)).replace(".", ",") + "%";
  var html = "";

  /* --- 1) HEADER ALBUM: cover besar + judul + artis + tanggal update --- */
  html += '<div class="ap-hero alb-hero" style="--ac:' + (a.ac || t.c1) + '">' +
    '<span class="ap-cover alb-cover" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')"><b>📀</b><i class="rk-play">▶</i></span>' +
    '<div class="ap-id">' +
      '<span class="fd-chip">📀 Album Tracker — Pelacak Detail Album</span>' +
      '<h2 class="ap-name">' + esc(al.album) + ' <i class="ap-relbadge rb-album" title="Rilisan album">ALBUM</i></h2>' +
      '<button type="button" class="trk-artistlink" id="albArtistLink" title="Kembali ke Profil &amp; Statistik Lengkap Artis">' +
        avatarHTML(a.name, "ev-ava") + '<b>' + esc(a.name) + '</b><span class="trk-alink-hint">kembali ke profil artis →</span></button>' +
      '<p class="ap-bio">Rilis: <b>' + fmtDate(al.rel) + '</b> · <b>' + al.tracks.length + ' lagu</b> terdata di katalog demo · agensi: <b>' + esc(a.agency) + '</b></p>' +
      '<p class="alb-upd">🗓️ Data diperbarui: <b>' + fmtDate(todayISO) + '</b> <span class="fd-chip ok">angka estimasi simulasi demo</span></p>' +
    '</div>' +
  '</div>';

  /* --- 2) 2 KARTU RINGKASAN: DAILY STREAMS & CHANGE % --- */
  html += '<div class="ap-totals two">' +
    '<div class="ap-total-card sp"><i class="dot dot-sp"></i><span class="apl">Daily Streams</span><b>+' + fmtBig(Math.max(1, Math.round(daily))) + '</b><small>YouTube + Spotify + MelOn per hari (estimasi)</small></div>' +
    '<div class="ap-total-card me"><i class="dot dot-me"></i><span class="apl">Change %</span><b>' + pctStr + '</b><small>perubahan streaming 24 jam terakhir</small></div>' +
  '</div>';

  /* --- 3) TRACKLIST LENGKAP + baris TOTAL --- */
  html += '<div class="fd-block ap-block"><div class="fd-block-h">💽 Tracklist Lengkap Album — klik judul lagu utk membuka Song Tracker</div>' +
    '<table class="ap-table alb-table"><thead><tr><th style="width:40px">#</th><th>Track</th>' +
      '<th style="text-align:right">Total</th><th style="text-align:right">Daily</th>' +
      '<th style="text-align:right">Change</th><th style="text-align:right">%</th></tr></thead><tbody>';
  var sumTotal = 0, sumDaily = 0, sumChg = 0;
  al.tracks.forEach(function(s, i){
    var total = s.yt + s.sp + s.me;
    var dly = (s.ytg || 0) / 7 + (s.spd || 0) + (s.mew || 0) / 7;
    var p = s.spChg || 0;
    var chg = Math.round(dly * Math.abs(p) / 100) * (p < 0 ? -1 : 1);
    sumTotal += total; sumDaily += dly; sumChg += chg;
    var th = THUMB[s.artist] || { ini: s.artist.slice(0, 2).toUpperCase(), c1: "#7C3AED", c2: "#EC4899" };
    html += '<tr class="ap-row songlink" data-song="' + esc(s.song) + '" data-artist="' + esc(s.artist) + '" title="Buka Song Tracker">' +
      '<td class="ap-idx">' + (i + 1) + '</td>' +
      '<td class="ap-song"><span class="rk-thumb sm" style="background:linear-gradient(135deg,' + th.c1 + ',' + th.c2 + ')"><b>' + th.ini + '</b></span>' +
        '<span><b class="ap-tname" title="Jenis lagu: ' + esc((STYPES[s.stype] || { lbl: s.stype }).lbl) + '">' + esc(s.song) + '</b>' + relBadgeOf(s) + '</span></td>' +
      '<td class="ap-num"><b>' + fmtBig(total) + '</b></td>' +
      '<td class="ap-num">' + dailyHTML(dly) + '</td>' +
      '<td class="ap-num">' + (chg > 0 ? '<span class="tdelta up">↑ +' + fmtBig(chg) + '</span>' : (chg < 0 ? '<span class="tdelta down">↓ −' + fmtBig(Math.abs(chg)) + '</span>' : '<span class="tdelta flat">– tetap</span>')) + '</td>' +
      '<td class="ap-num">' + pctHTML(p) + '</td>' +
    '</tr>';
  });
  /* Baris TOTAL — menjumlahkan seluruh angka album */
  html += '<tr class="ap-total"><td>—</td><td>TOTAL (' + al.tracks.length + ' lagu)</td>' +
    '<td class="ap-num"><b>' + fmtBig(sumTotal) + '</b></td>' +
    '<td class="ap-num"><b>+' + fmtBig(Math.max(0, Math.round(sumDaily))) + '</b></td>' +
    '<td class="ap-num">' + (sumChg > 0 ? '<span class="tdelta up">↑ +' + fmtBig(sumChg) + '</span>' : (sumChg < 0 ? '<span class="tdelta down">↓ −' + fmtBig(Math.abs(sumChg)) + '</span>' : '<span class="tdelta flat">– tetap</span>')) + '</td>' +
    '<td class="ap-num">' + pctStr + '</td>' +
  '</tr>';
  html += '</tbody></table>' +
    '<p class="tagency-note">📌 TOTAL = YouTube Views + Spotify Streaming + MelOn Stream per lagu (kumulatif, estimasi simulasi demo). Daily = kenaikan per hari; Change &amp; % = perubahan 24 jam terakhir.</p>' +
    '</div>';

  albBody.innerHTML = html;
  albBody.querySelector("#albArtistLink").addEventListener("click", closeAlbumTracker);
}

function closeAlbumTracker(){
  albSection.hidden = true;
  albBody.innerHTML = "";
  albCur = null;
  apSection.hidden = false;                      /* kembali ke Profil Artis */
  setNavBack("← Kembali ke Direktori Artis", closeArtistProfile);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* Probe tampilan detail aktif di halaman Artis (dipakai setelah Song Tracker
   ditutup): Album Tracker di atas profil, atau Profil Artis langsung. */
NAVBACK_PROBE = function(){
  if(albSection && !albSection.hidden) return { label: "← Kembali ke Profil Artis", fn: closeAlbumTracker };
  if(apSection && !apSection.hidden)   return { label: "← Kembali ke Direktori Artis", fn: closeArtistProfile };
  return null;
};

/* Delegasi 1x: klik baris album (📀) di katalog profil → Album Tracker */
apBody.addEventListener("click", function(e){
  var row = e.target.closest ? e.target.closest(".ap-albrow") : null;
  if(row && row.dataset.artist && row.dataset.album) openAlbumTracker(row.dataset.artist, row.dataset.album);
});

/* Escape: tutup Album Tracker dulu (jika terbuka), baru Profil Artis */
document.addEventListener("keydown", function(e){
  if(e.key !== "Escape") return;
  if(albSection && !albSection.hidden){ closeAlbumTracker(); return; }
  if(!apSection.hidden) closeArtistProfile();
});

buildCards();
applyFilter();
paintComboState();
paintFocusChip();

/* Dukungan tautan langsung: artis.html#profil=NamaArtis (dari Pohon Silsilah / Song Tracker) */
var apHash = location.hash.match(/profil=([^&]+)/);
if(apHash){
  var apName = decodeURIComponent(apHash[1]).replace(/[+]/g, " ").trim();
  if(artistByName(apName)){
    openArtistProfile(apName);
  } else {
    try{ history.replaceState(null, "", location.pathname + location.search); }catch(e){}
  }
}

} /* akhir initArtis */

/* ---------- 4c-bis) SONG TRACKER — Tampilan Detail Pelacak Lagu (semua halaman) ----------
   Gaya BM Tracker: setiap judul lagu / video musik yang diklik di halaman mana
   pun (Beranda · Artis termasuk katalognya · Charts · Events) membuka Tampilan
   Detail Pelacak Lagu dengan tombol ← Kembali di Navbar (pojok kiri atas,
   sebelah logo — kembali ke halaman sebelumnya):
   1) Header lagu — sampul, judul, artis (klik → profil artis), album, tanggal
      rilis, usia rilis ("Rilis 38 hari lalu"), tombol pintas YouTube & Spotify.
   2) 4 Kartu Statistik Utama — YouTube Views (+kenaikan 24 jam & likes),
      Spotify Streams (+kenaikan harian & posisi chart), MelOn Chart (peringkat
      & Unique Listeners), dan Progress Bar Milestone Berikutnya.
   3) Grafik Pertumbuhan (Chart.js) + dropdown Rentang Waktu seragam (6 pilihan)
      + pengalih platform (Semua Platform · YouTube · Spotify · MelOn).
   4) Tabel Riwayat Statistik Harian (Daily Tracking Log) 14 hari.
   5) Daftar Video & Panggung Terkait (Official MV/PV/DP + Live Stage Events). */
var trkSec = null, trkBody = null, trkChart = null, trkPlat = "all";
var trkRange = "1B";               /* rentang waktu grafik: 1H|1M|1B|6B|1T|all */
var trkHiddenState = [], trkCur = null;

function ensureTracker(){
  if(trkSec) return;
  trkSec = document.createElement("section");
  trkSec.className = "tracker-sec";
  trkSec.hidden = true;
  trkSec.innerHTML =
    '<div class="container"><div class="tracker-card">' +
      '<div id="trkBody" aria-live="polite"></div>' +
    '</div></div>';
  var main = document.querySelector("main");
  main.insertBefore(trkSec, main.firstChild);
  trkBody = trkSec.querySelector("#trkBody");
}
/* Dropdown Rentang Waktu seragam grafik Song Tracker: 6 pilihan memperbarui
   kurva & label sumbu waktu (1H per jam · 1M/1B per hari · 6B per minggu ·
   1T/all per bulan). */
var TRK_RANGE_CFG = {
  "1H":  { n: 24, mult: 1 / 24, sub: "kenaikan per jam · 24 jam terakhir",   tip: " / jam" },
  "1M":  { n: 7,  mult: 1,      sub: "kenaikan per hari · 7 hari terakhir",   tip: " / hari" },
  "1B":  { n: 30, mult: 1,      sub: "kenaikan per hari · 30 hari terakhir",  tip: " / hari" },
  "6B":  { n: 26, mult: 7,      sub: "kenaikan per minggu · 6 bulan terakhir", tip: " / minggu" },
  "1T":  { n: 12, mult: 30,     sub: "kenaikan per bulan · 12 bulan terakhir", tip: " / bulan" },
  "all": { n: 0,  mult: 30,     sub: "kenaikan per bulan · sejak lagu dirilis", tip: " / bulan" }
};
function trkRangeCount(rec){
  var n = TRK_RANGE_CFG[trkRange].n;
  if(n) return n;
  return Math.min(48, Math.max(3, Math.round(songAgeDays(rec) / 30) || 3)); /* "Semua" */
}
/* Deret kenaikan per titik waktu sesuai rentang aktif (deterministik) */
function trkSeriesForRange(rec, plat){
  var cfg = TRK_RANGE_CFG[trkRange];
  var daily = plat === "yt" ? rec.ytg / 7 : plat === "sp" ? rec.spd : rec.mew / 7;
  var base = Math.max(1, daily * cfg.mult);
  var n = trkRangeCount(rec);
  var arr = [];
  for(var i = 0; i < n; i++){
    var j = 0.72 + (hash32("d|" + trkRange + "|" + plat + "|" + rec.song + "|" + i) % 51) / 100;
    arr.push(Math.round(base * j));
  }
  return arr;
}
function fmtFull(n){ return Math.round(n).toLocaleString("id-ID"); }
/* Cari lagu di katalog global; kalau tidak ada, buat record demo deterministik */
function songRecord(song, artist){
  var i;
  for(i = 0; i < ALL_SONGS.length; i++){
    if(ALL_SONGS[i].song === song && (!artist || ALL_SONGS[i].artist === artist)) return ALL_SONGS[i];
  }
  for(i = 0; i < ALL_SONGS.length; i++){
    if(ALL_SONGS[i].song === song) return ALL_SONGS[i];
  }
  var h = hash32("gen|" + (artist || "") + "|" + song);
  var yt = (18 + h % 220) * 1e6;
  var sp = Math.round(yt * 0.55);
  var me = Math.round(yt * 0.12);
  var days = 20 + h % 300;
  var rel = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  return {
    song: song, artist: artist || "—",
    stype: ["title","digital","bside","ost","live"][h % 5],
    unit: (h >> 3) % 2 ? "album" : "single",
    vid: ["MV","PV","DP"][h % 3], rel: rel, generated: true,
    yt: yt, ytl: Math.round(yt * 0.011), ytg: Math.round(yt * 0.004),
    sp: sp, spd: Math.max(2000, Math.round(sp * 0.0004)), spChg: ((h >> 5) % 40 - 15) / 10, spTarget: Math.ceil(sp * 1.3 / 1e8) * 1e8,
    me: me, mew: Math.max(900, Math.round(me * 0.0007)), meTop: 2 + h % 30, meHot: 10 + h % 85,
    meDly: 5 + h % 80, meDlt: (h >> 7) % 12 - 5, meLikes: Math.round(me * 0.001),
    meTarget: Math.ceil(me * 1.4 / 1e7) * 1e7, target: Math.ceil(yt * 1.15 / 1e8) * 1e8
  };
}
/* Pencocokan Live Stage Events untuk lagu (dari data global STAGES/COLLABS) */
function stageMatches(song, artist){
  var out = [];
  var norm = function(x){ return String(x).toLowerCase().replace(/\s*\(.*?\)/g, "").replace(/[^a-z0-9 ]/g, "").trim(); };
  var needle = norm(song);
  if(!needle) return out;
  function push(list){
    list.forEach(function(st){
      var hit = false;
      (st.songs || []).forEach(function(t){
        var s = norm(t);
        if(s && (s.indexOf(needle) >= 0 || needle.indexOf(s) >= 0)) hit = true;
      });
      if(hit && (!artist || st.artist === artist)) out.push(st);
    });
  }
  push(STAGES);
  push(COLLABS);
  return out;
}
function songAgeDays(rec){
  var d = new Date(rec.rel + "T00:00:00");
  return Math.max(0, Math.round((Date.now() - d.getTime()) / 86400000));
}
/* Riwayat harian 14 hari (deterministik) */
function trkDailyLog(rec){
  var out = [];
  var total = rec.yt + rec.sp + rec.me;
  var gain = rec.ytg / 7 + rec.spd + rec.mew / 7;
  for(var i = 13; i >= 0; i--){
    var d = new Date(Date.now() - i * 86400000);
    var j = 0.85 + (hash32("log|" + rec.artist + "|" + rec.song + "|" + i) % 31) / 100;
    var g = gain * j;
    out.push({
      date: d.toISOString().slice(0, 10),
      cum: Math.max(0, Math.round(total - g * i)),
      gain: Math.max(0, Math.round(g)),
      rank: Math.max(1, rec.meDly + Math.round(hash32("rk|" + rec.song + "|" + i) % 13) - 6)
    });
  }
  return out;
}
/* Deret kenaikan harian per platform (30 titik) */
function trkDailySeries(rec, plat){
  var base = plat === "yt" ? rec.ytg / 7 : plat === "sp" ? rec.spd : rec.mew / 7;
  var arr = [];
  for(var i = 0; i < 30; i++){
    var j = 0.75 + (hash32("d|" + plat + "|" + rec.song + "|" + i) % 51) / 100;
    arr.push(Math.round(base * j));
  }
  return arr;
}
function spotifyChartPos(rec){
  return Math.max(1, Math.min(100, Math.round(150 / (1 + rec.sp / 2e8))));
}
function melonUniqueListeners(rec){
  return Math.round(rec.me / (30 + hash32("ul|" + rec.artist + "|" + rec.song) % 25));
}

function trkPaintChart(){
  var canvas = document.getElementById("trkChartCanvas");
  if(!canvas || typeof Chart === "undefined") return;
  if(trkChart){ trkChart.destroy(); trkChart = null; }
  var rec = trkCur.rec;
  var cfg = TRK_RANGE_CFG[trkRange];
  var n = trkRangeCount(rec);
  /* Label sumbu waktu mengikuti rentang aktif (dropdown seragam 6 pilihan) */
  var labels = axisLabelsForRange(trkRange, n);
  var ds = [];
  if(trkPlat === "all" || trkPlat === "yt"){
    ds.push({ label: "YouTube", data: trkSeriesForRange(rec, "yt"), borderColor: "#FF4E45", borderWidth: 2.2, pointRadius: 0, pointHoverRadius: 4, tension: .4, backgroundColor: "rgba(255,78,69,.08)", fill: trkPlat !== "all" });
  }
  if(trkPlat === "all" || trkPlat === "sp"){
    ds.push({ label: "Spotify", data: trkSeriesForRange(rec, "sp"), borderColor: "#1DB954", borderWidth: 2.2, pointRadius: 0, pointHoverRadius: 4, tension: .4, backgroundColor: "rgba(29,185,84,.08)", fill: trkPlat !== "all" });
  }
  if(trkPlat === "all" || trkPlat === "me"){
    ds.push({ label: "MelOn", data: trkSeriesForRange(rec, "me"), borderColor: "#22D3EE", borderWidth: 2.2, pointRadius: 0, pointHoverRadius: 4, tension: .4, backgroundColor: "rgba(34,211,238,.08)", fill: trkPlat !== "all" });
  }
  Chart.defaults.font.family = "'Plus Jakarta Sans','Segoe UI',sans-serif";
  trkChart = new Chart(canvas.getContext("2d"), {
    type: "line",
    data: { labels: labels, datasets: ds },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 500, easing: "easeOutQuart" },
      plugins: {
        legend: { display: trkPlat === "all", position: "bottom", labels: { color: cssVar("--text-muted"), usePointStyle: true, pointStyle: "line", font: { size: 10.5, weight: "700" } } },
        tooltip: {
          backgroundColor: cssVar("--card-bg"), titleColor: cssVar("--text-color"), bodyColor: cssVar("--text-muted"),
          borderColor: cssVar("--border-color"), borderWidth: 1, padding: 10, displayColors: false, cornerRadius: 9,
          callbacks: { title: function(items){ return pwTipTitle(items, trkRange); }, label: function(c){ return " " + c.dataset.label + ": +" + fmtBig(c.parsed.y) + cfg.tip; } }
        }
      },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { color: cssVar("--text-muted"), font: { size: 9.5, weight: "600" }, maxTicksLimit: 8, maxRotation: 0 } },
        y: { border: { display: false }, grid: { color: cssVar("--border-color") }, ticks: { color: cssVar("--text-muted"), font: { size: 10, weight: "600" }, maxTicksLimit: 6, callback: function(v){ return fmtBig(v); } } }
      },
      interaction: { intersect: false, mode: "index" }
    }
  });
}
function refreshTrkChartTheme(){
  if(!trkChart) return;
  var muted = cssVar("--text-muted"), border = cssVar("--border-color");
  trkChart.options.scales.x.ticks.color = muted;
  trkChart.options.scales.y.ticks.color = muted;
  trkChart.options.scales.y.grid.color = border;
  trkChart.options.plugins.legend.labels.color = muted;
  trkChart.options.plugins.tooltip.backgroundColor = cssVar("--card-bg");
  trkChart.options.plugins.tooltip.titleColor = cssVar("--text-color");
  trkChart.options.plugins.tooltip.bodyColor = muted;
  trkChart.options.plugins.tooltip.borderColor = border;
  trkChart.update("none");
}
chartThemeHooks.push(refreshTrkChartTheme);

function renderTracker(){
  var rec = trkCur.rec;
  var th = THUMB[rec.artist] || { ini: rec.artist.slice(0, 2).toUpperCase(), c1: "#7C3AED", c2: "#EC4899" };
  var artist = artistByName(rec.artist);
  var age = songAgeDays(rec);
  var total = rec.yt + rec.sp + rec.me;
  var pct = Math.min(100, rec.yt / (rec.target || 1) * 100);
  var remain = Math.max(0, rec.target - rec.yt);
  var etaDays = rec.ytg ? Math.ceil(remain / (rec.ytg / 7)) : null;
  var etaStr = etaDays && etaDays > 0 && etaDays < 1200
    ? "≈ " + etaDays + " hari lagi (" + fmtDate(new Date(Date.now() + etaDays * 86400000).toISOString().slice(0, 10)) + ")"
    : "estimasi mengikuti pertumbuhan terkini";
  var log = trkDailyLog(rec);
  var stages = stageMatches(rec.song, null);
  var html = "";

  /* --- 1) HEADER LAGU --- */
  html += '<div class="trk-head" style="--thc:' + th.c1 + '">' +
    '<span class="trk-cover" style="background:linear-gradient(135deg,' + th.c1 + ',' + th.c2 + ')"><b>' + th.ini + '</b><i class="rk-play">▶</i></span>' +
    '<div class="trk-id">' +
      '<span class="fd-chip">🎵 Song Tracker — Pelacak Detail Lagu</span>' +
      '<h2 class="trk-title">' + esc(rec.song) + '</h2>' +
      '<div class="trk-artist">' + (artist
        ? '<a class="trk-artistlink" href="artis.html#profil=' + encodeURIComponent(rec.artist) + '" title="Buka Profil & Statistik Lengkap Artis">' + avatarHTML(rec.artist, "ev-ava") + '<b>' + esc(rec.artist) + '</b><span class="trk-alink-hint">buka profil artis →</span></a>'
        : avatarHTML(rec.artist, "ev-ava") + '<b>' + esc(rec.artist) + '</b>') + '</div>' +
      '<p class="trk-meta">💿 <b>' + esc(albumOfSong(rec)) + '</b> · 🗓️ Rilis <b>' + fmtDate(rec.rel) + '</b> · <b>' + age + ' hari lalu</b> (' + stypeBadge(rec.stype) + ')</p>' +
      '<div class="trk-links">' +
        '<a class="trk-ext yt" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(rec.artist + " " + rec.song) + '">▶ Tonton di YouTube</a>' +
        '<a class="trk-ext sp" target="_blank" rel="noopener" href="https://open.spotify.com/search/' + encodeURIComponent(rec.artist + " " + rec.song) + '">🎧 Buka di Spotify</a>' +
      '</div>' +
    '</div>' +
  '</div>';

  /* --- 2) 4 KARTU STATISTIK UTAMA --- */
  html += '<div class="trk-stats">' +
    '<div class="trk-stat yt"><span class="trk-stat-l"><i class="dot dot-yt"></i>YouTube Views</span><b>' + fmtBig(rec.yt) + '</b>' +
      '<small><span class="tdelta up">+' + fmtBig(Math.round(rec.ytg / 7)) + '</span> 24 jam · ♥ ' + fmtBig(rec.ytl) + ' likes</small></div>' +
    '<div class="trk-stat sp"><span class="trk-stat-l"><i class="dot dot-sp"></i>Spotify Streams</span><b>' + fmtBig(rec.sp) + '</b>' +
      '<small><span class="tdelta up">+' + fmtBig(rec.spd) + '</span> harian · Global Chart #' + spotifyChartPos(rec) + '</small></div>' +
    '<div class="trk-stat me"><span class="trk-stat-l"><i class="dot dot-me"></i>MelOn Chart</span><b>Daily #' + rec.meDly + ' · Peak #' + rec.meTop + '</b>' +
      '<small>' + fmtBig(melonUniqueListeners(rec)) + ' Unique Listeners · ♥ ' + fmtBig(rec.meLikes) + ' likes</small></div>' +
    '<div class="trk-stat ms"><span class="trk-stat-l">🎯 Milestone Berikutnya</span><b>' + fmtBig(rec.target) + ' Views</b>' +
      '<span class="trk-msbar"><i style="width:' + pct.toFixed(1) + '%"></i></span>' +
      '<small>' + pct.toFixed(1) + '% · sisa ' + fmtBig(remain) + ' · ' + etaStr + '</small></div>' +
  '</div>';

  /* --- 3) GRAFIK PERTUMBUHAN + DROPDOWN RENTANG + PENGALIH PLATFORM --- */
  html += '<div class="fd-block trk-block"><div class="trk-chart-head">' +
      '<span class="trk-block-h">📈 Grafik Pertumbuhan — <span class="trk-range-sub" id="trkRangeSub"></span><span class="period-badge" id="trkPeriodBadge"></span></span>' +
      '<div class="trk-chart-ctl">' +
        rangeSelectHTML("trkRangeSelect", trkRange, "Rentang waktu grafik pertumbuhan") +
        '<div class="trk-platbtns" role="group" aria-label="Pengalih platform grafik">' +
          [["all", "Semua Platform"], ["yt", "YouTube"], ["sp", "Spotify"], ["me", "MelOn"]].map(function(p){
            return '<button type="button" class="trk-platbtn' + (trkPlat === p[0] ? " active" : "") + '" data-trkplat="' + p[0] + '" aria-pressed="' + (trkPlat === p[0]) + '">' + p[1] + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="trk-chartwrap"><canvas id="trkChartCanvas" role="img" aria-label="Grafik pertumbuhan ' + esc(rec.song) + ' — kenaikan per rentang waktu"></canvas></div>' +
  '</div>';

  /* --- 4) TABEL RIWAYAT STATISTIK HARIAN --- */
  html += '<div class="fd-block trk-block"><span class="trk-block-h">🗒️ Riwayat Statistik Harian (Daily Tracking Log · 14 hari terakhir)</span>' +
    '<table class="ap-table trk-log"><thead><tr><th>Tanggal</th><th style="text-align:right">Total Views + Streams</th><th style="text-align:right">Kenaikan Harian (+)</th><th style="text-align:right">Peringkat MelOn</th></tr></thead><tbody>';
  log.forEach(function(r, i){
    html += '<tr' + (i === 0 ? ' class="today"' : '') + '>' +
      '<td class="ap-date">' + fmtDate(r.date) + (i === 0 ? ' <span class="fd-chip ok">hari ini</span>' : '') + '</td>' +
      '<td class="ap-num"><b>' + fmtFull(r.cum) + '</b></td>' +
      '<td class="ap-num"><span class="tdelta up">+' + fmtFull(r.gain) + '</span></td>' +
      '<td class="ap-num">#' + r.rank + '</td>' +
    '</tr>';
  });
  html += '</tbody></table></div>';

  /* --- 5) VIDEO & PANGGUNG TERKAIT --- */
  var vids = catalogVideos(rec);
  html += '<div class="fd-block trk-block"><span class="trk-block-h">🎬 Video &amp; Panggung Terkait Lagu Ini</span>' +
    '<p class="ag-sub">Video resmi di kanal artis dan penampilan Live Stage di Events (angka views simulasi demo):</p>' +
    '<div class="trk-vidgrid">';
  vids.forEach(function(v){
    var kCls = v.kind === "MV" ? "vt-MV" : (v.kind === "PV" ? "vt-PV" : "vt-DP");
    html += '<div class="trk-vid">' +
      '<span class="trk-vthumb" style="background:linear-gradient(135deg,' + th.c1 + ',' + th.c2 + ')">' +
        '<i class="vid-kind ' + kCls + '">' + (v.kind === "MV" ? "Official MV" : (v.kind === "PV" ? "Performance" : "Dance Practice")) + '</i><i class="vid-play">▶</i><i class="vid-dur">' + v.dur + '</i>' +
      '</span>' +
      '<b class="trk-vtitle">' + esc(v.title) + '</b>' +
      '<span class="trk-vviews">' + fmtFull(v.views) + ' views · ♥ ' + fmtFull(v.likes) + '</span>' +
    '</div>';
  });
  html += '</div>';
  if(stages.length){
    html += '<div class="trk-stages"><span class="trk-block-h" style="margin-top:14px">🎤 Live Stage di Events (' + stages.length + ' panggung terdata)</span>';
    stages.forEach(function(st){
      var ev = bigEventOf(st.ev);
      html += '<div class="trk-stage">' +
        '<span class="trk-st-date"><b>' + fmtDate(st.date) + '</b><small>' + esc(ev ? ev.short : st.ev) + ' · Day ' + st.day + ' · ' + esc(st.role) + '</small></span>' +
        '<span class="trk-st-info"><b class="trk-st-theme">' + esc(st.theme) + '</b>' +
          '<small>Setlist: ' + st.songs.map(function(x){ return esc(x); }).join(" · ") + '</small></span>' +
        '<span class="trk-st-views"><b>' + fmtFull(stageTotal(st)) + '</b><small>views · ' + st.vids.length + ' videos</small></span>' +
      '</div>';
    });
    html += '</div>';
  } else {
    html += '<p class="tagency-note">Belum ada penampilan Live Stage Events yang terdata untuk lagu ini di data demo.</p>';
  }
  html += '</div>';

  trkBody.innerHTML = html;
  var trkSub = document.getElementById("trkRangeSub");
  if(trkSub) trkSub.textContent = TRK_RANGE_CFG[trkRange].sub;
  pwSetPeriod("trkPeriodBadge", trkRange);
  var trkRangeSel = document.getElementById("trkRangeSelect");
  if(trkRangeSel){
    trkRangeSel.addEventListener("change", function(){
      trkRange = trkRangeSel.value;
      if(trkSub) trkSub.textContent = TRK_RANGE_CFG[trkRange].sub;
  pwSetPeriod("trkPeriodBadge", trkRange);
      trkPaintChart();
    });
  }
  trkBody.querySelectorAll("[data-trkplat]").forEach(function(b){
    b.addEventListener("click", function(){
      if(trkPlat === b.dataset.trkplat) return;
      trkPlat = b.dataset.trkplat;
      trkBody.querySelectorAll(".trk-platbtn").forEach(function(x){
        x.classList.toggle("active", x.dataset.trkplat === trkPlat);
        x.setAttribute("aria-pressed", x.dataset.trkplat === trkPlat ? "true" : "false");
      });
      trkPaintChart();
    });
  });
  trkPaintChart();
}

function openSongTracker(song, artist){
  ensureTracker();
  trkCur = { song: song, artist: artist, rec: songRecord(song, artist) };
  trkPlat = "all";
  trkRange = "1B";
  /* simpan kondisi section halaman & sembunyikan semuanya kecuali tracker */
  var main = document.querySelector("main");
  trkHiddenState = [];
  Array.prototype.forEach.call(main.children, function(sec){
    trkHiddenState.push({ el: sec, hidden: !!sec.hidden });
    if(sec !== trkSec) sec.hidden = true;
  });
  renderTracker();
  trkSec.hidden = false;
  setNavBack("← Kembali ke Halaman Sebelumnya", closeSongTracker);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function closeSongTracker(){
  if(trkChart){ trkChart.destroy(); trkChart = null; }
  trkSec.hidden = true;
  trkBody.innerHTML = "";
  trkHiddenState.forEach(function(x){ x.el.hidden = x.hidden; });
  trkHiddenState = [];
  trkCur = null;
  /* kembalikan tombol ← Kembali Navbar utk tampilan detail di bawah tracker
     (Detail Album / Profil Artis / Detail Acara / Detail Fandom) bila masih
     terbuka, atau sembunyikan bila sudah kembali ke halaman utama. */
  refreshNavBack();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.addEventListener("keydown", function(e){
  if(e.key === "Escape" && trkSec && !trkSec.hidden) closeSongTracker();
});
/* Delegasi klik global: semua .songlink (kartu lagu di halaman mana pun) → Song Tracker */
document.addEventListener("click", function(e){
  var el = e.target.closest ? e.target.closest(".songlink") : null;
  if(el && el.dataset && el.dataset.song){
    e.preventDefault();
    e.stopPropagation();
    openSongTracker(el.dataset.song, el.dataset.artist);
  }
});
/* binding manual (dipakai profil artis setelah re-render) — delegasi global sudah menangani klik */
function bindSongLinks(container){ /* no-op: delegasi global di atas menangani semua .songlink */ }

/* ---------- 4c) CHARTS — charts.html ----------
   KATALOG TABEL PERINGKAT PER PLATFORM (dropdown YouTube / Spotify / MelOn +
   filter per platform + prediksi milestone) + slot iklan horizontal 970×90
   (statis di HTML) + KALENDER RILIS & COMEBACK MENDATANG.
   Semua modul mengikuti Sistem Fokus Artis (localStorage.selectedArtist):
   jika pengunjung memilih 1 artis di Direktori Artis, tabel hanya
   menampilkan lagu artis itu dan kalender hanya jadwal comeback artis itu.
   Tanpa panel status fokus besar — indikator aktif cukup lewat chip kecil
   🎯 di dekat menu Artis pada Navbar, sehingga tabel langsung terlihat. */
function initCharts(){

/* Fokus artis (dari localStorage) — dipakai untuk memfilter tabel & kalender */
var hasFocus  = !!(selectedArtist && selectedArtist.trim());
var focusName = hasFocus ? selectedArtist.trim() : null;

/* ====== DATA LAGU — kini GLOBAL di seksi 3c (CHART_SONGS + EXTRA_SONGS) ======
   Satu sumber angka untuk tabel peringkat charts.html, katalog profil artis
   (artis.html) & Song Tracker di semua halaman — angka selalu konsisten. */

/* Metadata tampilan per platform: warna dot + label dropdown Urutkan */
var PLAT_META = {
  yt: { dot: "dot-yt", totalLbl: "Total Views",          growthLbl: "Pertumbuhan Harian"   },
  sp: { dot: "dot-sp", totalLbl: "Total Streaming",      growthLbl: "Pertumbuhan Harian"   },
  me: { dot: "dot-me", totalLbl: "Total Streams (Est.)", growthLbl: "Pertumbuhan Mingguan" }
};

/* ====== DATA JADWAL RILIS & COMEBACK (12 entri, semua artis direktori) ======
   type = kelas warna chip: t-album · t-mini · t-single · t-special.
   Hitung mundur dihitung otomatis dari tanggal rilis vs hari ini. */
var RELEASES = [
  { date: "2026-12-09", artist: "BABYMONSTER",  type: "t-single",  label: "Single",         title: "STORM",               time: "13.00 WIB" },
  { date: "2026-12-13", artist: "NewJeans",      type: "t-special", label: "Special Single", title: "Snow Halcyon",        time: "14.00 WIB" },
  { date: "2026-12-18", artist: "aespa",         type: "t-mini",    label: "Mini Album",     title: "Winter Code",         time: "13.00 WIB" },
  { date: "2026-12-24", artist: "SEVENTEEN",     type: "t-special", label: "Special Album",  title: "Carat Wonderland",    time: "12.00 WIB" },
  { date: "2027-01-02", artist: "BTS",           type: "t-single",  label: "Single",         title: "Re:Birth",            time: "13.00 WIB" },
  { date: "2027-01-09", artist: "Stray Kids",    type: "t-mini",    label: "Mini Album",     title: "SKZ-TAPE 2027",       time: "13.00 WIB" },
  { date: "2027-01-16", artist: "BLACKPINK",     type: "t-single",  label: "Single",         title: "Vibrate",             time: "14.00 WIB" },
  { date: "2027-01-23", artist: "TREASURE",      type: "t-mini",    label: "Mini Album",     title: "Treasure Box Vol. 2", time: "13.00 WIB" },
  { date: "2027-01-30", artist: "Hearts2Hearts", type: "t-single",  label: "Single",         title: "Snowflakes",          time: "14.00 WIB" },
  { date: "2027-02-06", artist: "BABYMONSTER",   type: "t-mini",    label: "Mini Album",     title: "DRIP Vol. 2",         time: "13.00 WIB" },
  { date: "2027-02-14", artist: "NewJeans",      type: "t-album",   label: "Album",          title: "New Roots",           time: "12.00 WIB" },
  { date: "2027-02-20", artist: "aespa",         type: "t-single",  label: "Single",         title: "Echo",                time: "13.00 WIB" }
];

/* Prediksi milestone per platform: target berikutnya ÷ pertumbuhan terkini
   (yt = mingguan · sp = harian ×7 · me = mingguan). weeks ≤ 4 -> badge hijau
   "soon" (tembus sudah dekat). */
function milestoneHTML(s, plat){
  var total  = plat === "yt" ? s.yt : plat === "sp" ? s.sp : s.me;
  var target = plat === "yt" ? s.target : plat === "sp" ? s.spTarget : s.meTarget;
  var wk     = plat === "yt" ? s.ytg : plat === "sp" ? s.spd * 7 : s.mew;
  var weeks = (target - total) / wk;
  if(!(weeks > 0)) weeks = 1;
  var d = new Date(Date.now() + weeks * 7 * 86400000);
  var mon = d.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
  return '<span class="ms-badge' + (weeks <= 4 ? ' soon' : '') + '">' +
         '<i>🎯</i><span class="ms-txt"><b>Est. Tembus ' + fmtBig(target) + '</b>' +
         '<small>pada ' + mon + '</small></span></span>';
}

/* Badge pertumbuhan: yt/sp per hari · me per minggu — plus estimasi kecil di bawahnya */
function growthHTML(s, plat){
  if(plat === "yt"){
    return '<span class="tdelta up">+' + fmtBig(s.ytg / 7) + ' <i>/ hari</i></span>' +
           '<small class="rk-sub">≈ +' + fmtBig(s.ytg) + ' / minggu</small>';
  }
  if(plat === "sp"){
    return '<span class="tdelta up">+' + fmtBig(s.spd) + ' <i>/ hari</i></span>' +
           '<small class="rk-sub">≈ +' + fmtBig(s.spd * 7) + ' / minggu</small>';
  }
  return '<span class="tdelta up">+' + fmtBig(s.mew) + ' <i>/ minggu</i></span>' +
         '<small class="rk-sub">≈ +' + fmtBig(s.mew / 7) + ' / hari</small>';
}

/* ====== TABEL PERINGKAT KATALOG: platform · render · pencarian · urutkan ====== */
var rankHead   = document.getElementById("rankHead");
var tbody      = document.getElementById("rankBody");
var rankMeta   = document.getElementById("rankMeta");
var chartEmpty = document.getElementById("chartEmpty");
var tableScope = document.getElementById("tableScope");
var filterBar  = document.getElementById("filterBar");
var filterLbl  = document.getElementById("filterLbl");
var filterBtns = document.getElementById("filterBtns");
var platWrap   = document.getElementById("platWrap");
var platDot    = document.getElementById("platDot");
var platSelect = document.getElementById("platformSelect");
var sortSelect = document.getElementById("sortSelect");
var songSearch = document.getElementById("songSearch");
var state = { q: "", plat: "yt", vt: "all", sort: "total" };

/* Tab filter dinamis per platform — konten tombol dirender ulang saat platform
   diganti: YouTube = jenis video (Semua · MV · PV · DP), Spotify & MelOn =
   kategori rilis (Lagu · Album · Single; "Lagu" = tampilkan semua). */
var FILTERS = {
  yt: { lbl: "Jenis Video",    opts: [
    { v: "all",    l: "Semua" },
    { v: "MV",     l: "Music Video" },
    { v: "PV",     l: "Performance Video" },
    { v: "DP",     l: "Dance Practice" }
  ]},
  sp: { lbl: "Kategori Rilis", opts: [
    { v: "all",    l: "Lagu" },
    { v: "album",  l: "Album" },
    { v: "single", l: "Single" }
  ]},
  me: { lbl: "Kategori Rilis", opts: [
    { v: "all",    l: "Lagu" },
    { v: "album",  l: "Album" },
    { v: "single", l: "Single" }
  ]}
};
function filterMatch(s){
  if(state.vt === "all") return true;
  return state.plat === "yt" ? s.vid === state.vt : s.unit === state.vt;
}
function filterOptLbl(){
  var f = FILTERS[state.plat];
  for(var i = 0; i < f.opts.length; i++){
    if(f.opts[i].v === state.vt) return f.opts[i].l;
  }
  return "";
}
function buildFilters(){
  var f = FILTERS[state.plat];
  filterLbl.textContent = f.lbl;
  var html = "";
  f.opts.forEach(function(o){
    html += '<button type="button" class="vt-btn' + (o.v === state.vt ? " active" : "") +
            '" data-v="' + o.v + '" aria-pressed="' + (o.v === state.vt ? "true" : "false") + '">' +
            o.l + '</button>';
  });
  filterBtns.innerHTML = html;
}

/* Nilai pengurutan per platform: yt = views · sp = stream Spotify · me = stream
   MelOn; key "date" = tanggal rilis terbaru di atas. */
function sortValue(s, key){
  if(key === "total")  return state.plat === "yt" ? s.yt : state.plat === "sp" ? s.sp : s.me;
  if(key === "growth") return state.plat === "yt" ? s.ytg : state.plat === "sp" ? s.spd : s.mew;
  return new Date(s.rel + "T00:00:00").getTime();
}

function currentRows(){
  var q = state.q.toLowerCase();
  var rows = CHART_SONGS.filter(function(s){
    if(focusName && s.artist !== focusName) return false;
    if(!filterMatch(s)) return false;
    if(q && (s.song + " " + s.artist).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  return rows.slice().sort(function(a, b){ return sortValue(b, state.sort) - sortValue(a, state.sort); });
}

/* Header tabel berganti penuh mengikuti platform aktif:
   YouTube → # · VIDEO · RILIS · HARIAN · TOTAL VIEWS · LIKES · ESTIMASI MILESTONE
   Spotify → # · LAGU · RILIS · HARIAN · SELISIH (± / % — angka & persen) ·
             TOTAL STREAMING · ESTIMASI MILESTONE
   MelOn   → # · LAGU · RILIS · TOP 100 · HOT 100 · DAILY CHART · LIKES (♥) ·
             TOTAL STREAMS (EST.) */
function buildThead(plat){
  var h = '<th scope="col">#</th>' +
          '<th scope="col">' + (plat === "yt" ? "Video" : "Lagu") + '</th>' +
          '<th scope="col">Rilis</th>';
  if(plat === "yt"){
    h += '<th scope="col" class="rk-h-num">Harian</th>' +
         '<th scope="col" class="rk-h-num"><i class="dot dot-yt"></i>Total Views</th>' +
         '<th scope="col" class="rk-h-num">Likes</th>' +
         '<th scope="col">Estimasi Milestone</th>';
  }else if(plat === "sp"){
    h += '<th scope="col" class="rk-h-num">Harian</th>' +
         '<th scope="col" class="rk-h-num">Selisih (± / %)</th>' +
         '<th scope="col" class="rk-h-num"><i class="dot dot-sp"></i>Total Streaming</th>' +
         '<th scope="col">Estimasi Milestone</th>';
  }else{
    h += '<th scope="col" class="rk-h-num">Top 100</th>' +
         '<th scope="col" class="rk-h-num">Hot 100</th>' +
         '<th scope="col" class="rk-h-num">Daily Chart</th>' +
         '<th scope="col" class="rk-h-num">Likes (♥)</th>' +
         '<th scope="col" class="rk-h-num"><i class="dot dot-me"></i>Total Streams (Est.)</th>';
  }
  return '<tr>' + h + '</tr>';
}

/* Sel lagu — seragam di SEMUA platform: cover katalog + judul + badge jenis
   lagu; khusus YouTube ditambah badge jenis video (MV/PV/DP). */
function songCellHTML(s, plat){
  var t = THUMB[s.artist] || { ini: s.artist.slice(0, 2).toUpperCase(), c1: "#7C3AED", c2: "#EC4899" };
  var vtBadge = plat === "yt" ? '<i class="vt-badge vt-' + s.vid + '">' + s.vid + '</i>' : "";
  var att = ' data-song="' + s.song.replace(/"/g, "&quot;") + '" data-artist="' + s.artist.replace(/"/g, "&quot;") + '"';
  return '<div class="rk-swrap songlink" title="Buka Song Tracker — ' + s.song.replace(/"/g, "&quot;") + ' (' + s.artist.replace(/"/g, "&quot;") + ')"' + att + '>' +
    '<div class="rk-thumb" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')">' +
      '<b>' + t.ini + '</b><i class="rk-play">▶</i>' +
    '</div>' +
    '<div class="rk-stxt">' +
      '<div class="rk-trow"><b class="rk-tname"></b>' + vtBadge + stypeBadge(s.stype) + '</div>' +
      '<span class="rk-tartist"></span>' +
    '</div>' +
  '</div>';
}

/* Angka bertanda utk kolom Selisih (± / %): gabungan angka pasti & persen —
   hijau ▲ naik · merah ▼ turun · netral kalau nol. */
function deltaHTML(v, unit){
  if(!v) return '<span class="tdelta flat">– 0' + (unit || "") + '</span>';
  var num = Math.abs(v);
  var txt = unit === "%" ? (num >= 10 ? num.toFixed(0) : num.toFixed(1)).replace(".", ",") : fmtBig(num);
  return '<span class="tdelta ' + (v > 0 ? "up" : "down") + '">' + (v > 0 ? "▲" : "▼") + " " +
         (v > 0 ? "+" : "−") + txt + (unit || "") + '</span>';
}
/* Panah pergerakan posisi Daily Chart MelOn: ▲ naik · ▼ turun · – tetap */
function mvHTML(d){
  if(d > 0) return '<i class="mv up">▲' + d + '</i>';
  if(d < 0) return '<i class="mv down">▼' + Math.abs(d) + '</i>';
  return '<i class="mv flat">– tetap</i>';
}

function renderTable(){
  var rows = currentRows();
  var plat = state.plat;
  rankHead.innerHTML = buildThead(plat);
  tbody.innerHTML = "";
  chartEmpty.classList.toggle("show", rows.length === 0);
  var fTxt = state.vt !== "all" ? " · " + filterOptLbl() : "";
  rankMeta.textContent = "Menampilkan " + rows.length + " lagu" +
    (focusName ? " · Fokus " + focusName : " · Semua Artis") + fTxt;
  tableScope.textContent = focusName ? "🎯 " + focusName : "🌐 Semua Artis";
  rows.forEach(function(s, i){
    var tr = document.createElement("tr");
    tr.className = "rk-row";
    tr.style.animationDelay = Math.min(i, 14) * 40 + "ms";
    var rk = i === 0 ? " top1" : i === 1 ? " top2" : i === 2 ? " top3" : "";
    var tds =
      '<td class="rk-num"><span class="rank' + rk + '">' + (i + 1) + '</span></td>' +
      '<td class="rk-song">' + songCellHTML(s, plat) + '</td>' +
      '<td class="rk-date">' + fmtDate(s.rel) + '</td>';
    if(plat === "yt"){
      tds +=
        '<td class="rk-val rk-gr">' + growthHTML(s, "yt") + '</td>' +
        '<td class="rk-val rk-main"><b>' + fmtBig(s.yt) + '</b></td>' +
        '<td class="rk-val"><b>' + fmtBig(s.ytl) + '</b>' +
          '<small class="rk-sub">≈ ' + (s.ytl / s.yt * 100).toFixed(1).replace(".", ",") + '% dari views</small></td>' +
        '<td class="rk-ms">' + milestoneHTML(s, "yt") + '</td>';
    }else if(plat === "sp"){
      var chg = s.spChg || 0;
      var sel = s.spd * chg / (100 + chg); /* hari ini − kemarin, konsisten dgn % */
      tds +=
        '<td class="rk-val rk-gr">' + growthHTML(s, "sp") + '</td>' +
        '<td class="rk-val">' + deltaPctHTML(sel, chg) + '<small class="rk-sub">vs kemarin · angka &amp; %</small></td>' +
        '<td class="rk-val rk-main"><b>' + fmtBig(s.sp) + '</b>' +
          '<small class="rk-sub">≈ ' + fmtBig(s.spd * 24) + ' pendengar bulanan</small></td>' +
        '<td class="rk-ms">' + milestoneHTML(s, "sp") + '</td>';
    }else{
      tds +=
        '<td class="rk-val"><b class="rk-pos">#' + s.meTop + '</b><small class="rk-sub">puncak</small></td>' +
        '<td class="rk-val"><b>#' + s.meHot + '</b></td>' +
        '<td class="rk-val"><b>#' + s.meDly + '</b>' + mvHTML(s.meDlt) + '</td>' +
        '<td class="rk-val"><b class="rk-heart">♥ ' + fmtBig(s.meLikes) + '</b></td>' +
        '<td class="rk-val rk-main"><b>' + fmtBig(s.me) + '</b><small class="rk-sub">estimasi kumulatif</small></td>';
    }
    tr.innerHTML = tds;
    tr.querySelector(".rk-tname").textContent = s.song;
    tr.querySelector(".rk-tartist").textContent = s.artist;
    tbody.appendChild(tr);
  });
}

/* Label dropdown Urutkan mengikuti platform aktif */
function syncSortLabels(){
  var m = PLAT_META[state.plat];
  sortSelect.options[0].textContent = m.totalLbl;
  sortSelect.options[1].textContent = m.growthLbl;
  sortSelect.options[2].textContent = "Terbaru Rilis";
}

document.getElementById("songSearchForm").addEventListener("submit", function(e){
  e.preventDefault();
  songSearch.blur();
});
songSearch.addEventListener("input", function(){
  state.q = songSearch.value.trim();
  renderTable();
});
sortSelect.addEventListener("change", function(){
  state.sort = this.value;
  renderTable();
});
platSelect.addEventListener("change", function(){
  state.plat = this.value;
  state.vt = "all"; /* reset tab filter saat berganti platform */
  platWrap.dataset.plat = state.plat;
  platDot.className = "dot " + PLAT_META[state.plat].dot;
  buildFilters();
  syncSortLabels();
  renderTable();
});
/* Tab filter dinamis (YouTube: jenis video · Spotify/MelOn: kategori rilis) —
   event delegation, tak perlu bind ulang saat tombol dirender ulang */
filterBtns.addEventListener("click", function(e){
  var btn = e.target.closest ? e.target.closest(".vt-btn") : null;
  if(!btn || !filterBtns.contains(btn)) return;
  if(btn.classList.contains("active")) return;
  filterBtns.querySelectorAll(".vt-btn").forEach(function(b){
    b.classList.remove("active"); b.setAttribute("aria-pressed", "false");
  });
  btn.classList.add("active"); btn.setAttribute("aria-pressed", "true");
  state.vt = btn.dataset.v;
  renderTable();
});

buildFilters();
syncSortLabels();
renderTable();

/* ====== GRAFIK TREN STREAMING 3 PLATFORM (dropdown rentang seragam) ======
   Kurva agregat estimasi seluruh lagu di katalog peringkat per platform
   (YouTube · Spotify · MelOn) dengan dropdown Rentang Waktu 6 pilihan yang
   sama dengan grafik lain: setiap pilihan memperbarui kurva & label sumbu. */
var trendCanvas = document.getElementById("trendChartCanvas");
var trendChart  = null;
var trendRange  = "1B";
var TRD_CFG = {
  "1H":  { n: 24, mult: 1 / 24, sub: "rata-rata per jam · 24 jam terakhir" },
  "1M":  { n: 7,  mult: 1,      sub: "total per hari · 7 hari terakhir" },
  "1B":  { n: 30, mult: 1,      sub: "total per hari · 30 hari terakhir" },
  "6B":  { n: 26, mult: 7,      sub: "total per minggu · 6 bulan terakhir" },
  "1T":  { n: 12, mult: 30,     sub: "total per bulan · 12 bulan terakhir" },
  "all": { n: 24, mult: 30,     sub: "total per bulan · 24 bulan terakhir" }
};
function trendBase(plat){
  var s = 0;
  CHART_SONGS.forEach(function(r){
    s += plat === "yt" ? (r.ytg || 0) / 7 : (plat === "sp" ? (r.spd || 0) : (r.mew || 0) / 7);
  });
  return Math.max(1000, s);
}
function trendSeries(plat, cfg){
  var base = trendBase(plat) * cfg.mult;
  var out = [];
  for(var i = 0; i < cfg.n; i++){
    var j = 0.72 + (hash32("trd|" + trendRange + "|" + plat + "|" + i) % 56) / 100;
    out.push(Math.round(base * j));
  }
  return out;
}
function paintTrendSub(){
  var el = document.getElementById("trendRangeSub");
  if(el) el.textContent = TRD_CFG[trendRange].sub;
  pwSetPeriod("trendPeriodBadge", trendRange);
}
function buildTrendChart(){
  if(!trendCanvas || typeof Chart === "undefined") return;
  if(trendChart){ trendChart.destroy(); trendChart = null; }
  var cfg = TRD_CFG[trendRange];
  var labels = axisLabelsForRange(trendRange, cfg.n);
  Chart.defaults.font.family = "'Plus Jakarta Sans','Segoe UI',sans-serif";
  trendChart = new Chart(trendCanvas.getContext("2d"), {
    type: "line",
    data: { labels: labels, datasets: [
      { label: "YouTube", data: trendSeries("yt", cfg), borderColor: "#FF4E45", backgroundColor: "rgba(255,78,69,.10)", borderWidth: 2.2, pointRadius: 0, pointHoverRadius: 4, tension: .4, fill: true },
      { label: "Spotify", data: trendSeries("sp", cfg), borderColor: "#1DB954", backgroundColor: "rgba(29,185,84,.10)", borderWidth: 2.2, pointRadius: 0, pointHoverRadius: 4, tension: .4, fill: false },
      { label: "MelOn",   data: trendSeries("me", cfg), borderColor: "#22D3EE", backgroundColor: "rgba(34,211,238,.10)", borderWidth: 2.2, pointRadius: 0, pointHoverRadius: 4, tension: .4, fill: false }
    ]},
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 550, easing: "easeOutQuart" },
      plugins: {
        legend: { position: "bottom", labels: { color: cssVar("--text-muted"), usePointStyle: true, pointStyle: "line", boxWidth: 10, boxHeight: 10, font: { size: 10.5, weight: "700" } } },
        tooltip: {
          backgroundColor: cssVar("--card-bg"), titleColor: cssVar("--text-color"), bodyColor: cssVar("--text-muted"),
          borderColor: cssVar("--border-color"), borderWidth: 1, padding: 10, displayColors: false, cornerRadius: 9,
          callbacks: { title: function(items){ return pwTipTitle(items, trendRange); }, label: function(c){ return " " + c.dataset.label + ": " + fmtBig(c.parsed.y); } }
        }
      },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { color: cssVar("--text-muted"), font: { size: 9.5, weight: "600" }, maxTicksLimit: 8, maxRotation: 0 } },
        y: { border: { display: false }, grid: { color: cssVar("--border-color") }, ticks: { color: cssVar("--text-muted"), font: { size: 10, weight: "600" }, maxTicksLimit: 6, callback: function(v){ return fmtBig(v); } } }
      },
      interaction: { intersect: false, mode: "index" }
    }
  });
}
function refreshTrendChartTheme(){
  if(!trendChart) return;
  var muted = cssVar("--text-muted"), border = cssVar("--border-color");
  trendChart.options.scales.x.ticks.color = muted;
  trendChart.options.scales.y.ticks.color = muted;
  trendChart.options.scales.y.grid.color = border;
  trendChart.options.plugins.legend.labels.color = muted;
  trendChart.options.plugins.tooltip.backgroundColor = cssVar("--card-bg");
  trendChart.options.plugins.tooltip.titleColor = cssVar("--text-color");
  trendChart.options.plugins.tooltip.bodyColor = muted;
  trendChart.options.plugins.tooltip.borderColor = border;
  trendChart.update("none");
}
chartThemeHooks.push(refreshTrendChartTheme);
paintTrendSub();
buildTrendChart();
var trendRangeSel = document.getElementById("trendRangeSelect");
if(trendRangeSel){
  trendRangeSel.addEventListener("change", function(){
    trendRange = trendRangeSel.value;
    paintTrendSub();
    buildTrendChart();
  });
}

/* ====== KALENDER RILIS: render + hitung mundur + filter fokus ====== */
var calList  = document.getElementById("calList");
var calEmpty = document.getElementById("calEmpty");
var calMeta  = document.getElementById("calMeta");
var calScope = document.getElementById("calScope");

function countdownText(days){
  if(days < 0)   return { t: "Sudah rilis",      c: "past" };
  if(days === 0) return { t: "Rilis hari ini!",  c: "soon" };
  if(days === 1) return { t: "Rilis besok!",     c: "soon" };
  return { t: "Rilis dalam " + days + " Hari", c: days <= 7 ? "soon" : "" };
}
function renderCalendar(){
  var items = RELEASES.filter(function(r){ return !focusName || r.artist === focusName; })
                      .slice().sort(function(a, b){ return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  calList.innerHTML = "";
  calEmpty.classList.toggle("show", items.length === 0);
  calScope.textContent = focusName ? "🎯 " + focusName : "🌐 Semua Artis";
  calMeta.textContent = items.length + " jadwal mendatang — mengikuti filter artis yang aktif" + (focusName ? " (Fokus: " + focusName + ")" : " (Semua Artis)");
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  items.forEach(function(r, i){
    var d = new Date(r.date + "T00:00:00");
    var days = Math.round((d - today) / 86400000);
    var st = countdownText(days);
    var el = document.createElement("div");
    el.className = "cal-item";
    el.style.animationDelay = Math.min(i, 14) * 45 + "ms";
    el.innerHTML =
      '<span class="cal-date"><b>' + d.getDate() + '</b><span>' + MONTHS[d.getMonth()] + '</span></span>' +
      '<span class="cal-info">' +
        '<span class="cal-artist"><span class="cal-aname"></span><span class="cal-type ' + r.type + '">' + r.label + '</span></span>' +
        '<span class="cal-title-s"></span>' +
        '<span class="cal-when"></span>' +
      '</span>' +
      '<span class="cal-count ' + st.c + '"></span>';
    el.querySelector(".cal-aname").textContent = r.artist;
    el.querySelector(".cal-title-s").textContent = r.title;
    el.querySelector(".cal-when").textContent =
      d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " · " + r.time;
    el.querySelector(".cal-count").textContent = st.t;
    calList.appendChild(el);
  });
}

renderCalendar();

} /* akhir initCharts */

/* ---------- 4d) EVENTS — events.html ----------
   1) Hero & Live Countdown acara besar terdekat: SBS Gayo Daejeon 2026
      (24–25 Des 2026) dengan detik yang berjalan otomatis (real-time).
      Nama acara, venue, dan tanggal SUDAH DITULIS STATIS di HTML agar
      langsung tampil tanpa pesan "Memuat..." sekalipun JS belum jalan;
      JS hanya menyegarkan datanya, mengisi chip lineup, dan menjalankan
      hitung mundur per detik.
   2) Grid Kartu Awards & Festival 2026–2027 (TANPA dropdown & TANPA
      tabel lama): MAMA Awards · SBS Gayo Daejeon · Melon Music Awards ·
      Golden Disc Awards · Coachella. Tiap kartu memuat nama acara,
      tanggal, status (Selesai / Upcoming), jumlah artis tampil, dan
      tombol "Lihat Stage Chart →".
   3) Tampilan detail gaya kpop-shows.com saat kartu diklik: tombol
      "← Kembali ke Daftar Acara", filter Semua Hari | Day 1 | Day 2,
      toggle "Sertakan Artis Kolaborasi" (MATI = views panggung kolab
      hanya dihitung ke artis pertama, tanpa garis; AKTIF = views ikut
      ditambahkan ke SEMUA artis yang berkolaborasi + garis tipis
      putus-putus otomatis menghubungkan titik artis yang tampil
      bersama di panggung kolaborasi), dan Grafik Titik Besar — bubble
      Chart.js TANPA tombol Log/Linear: x = urutan tampil (kiri Tampil
      Pertama → kanan Penutup Acara), tinggi & ukuran titik mengikuti
      total views, titik bisa diklik untuk menggulir ke detail artis.
      Di bawah grafik: header daftar dengan dropdown pengurutan
      ("Urutkan: Views Terbanyak" | "Urutkan: Urutan Tampil"), lalu
      tata letak 2 kolom — kolom kiri: peringkat (01, 02, ...), nama
      artis, total akumulasi views besar (contoh "22.637.425 views ·
      5 videos"), judul tema panggung, dan daftar setlist lagu
      berurutan (01, 02, 03...); kolom kanan: grid thumbnail video
      (badge Full stage, durasi video, judul klip, label kanal resmi,
      views per video). Catatan "Official Channel Only" ditampilkan di
      bawah daftar: seluruh views hanya dihitung dari kanal YouTube
      resmi penyelenggara (channel di BIG_EVENTS) — tidak termasuk
      YouTube Shorts atau unggahan ulang tidak resmi.
      Acara yang belum tayang menampilkan panel penantian berisi lineup
      terkonfirmasi.
   4) Jadwal tur dunia & konser mendatang (termasuk Jakarta/Asia).
   5) Slot iklan 970×90 (statis di HTML, sebelum footer).
   Semua modul mengikuti Sistem Fokus Artis (localStorage.selectedArtist):
   mengunci 1 artis otomatis menyaring tampilan detail stage chart agar
   hanya menyoroti panggung milik artis tersebut (begitu pula daftar tur).
   Tanpa panel status fokus besar — indikator aktif cukup lewat chip
   kecil 🎯 di dekat menu Artis pada Navbar. */
function initEvents(){

var hasFocus  = !!(selectedArtist && selectedArtist.trim());
var focusName = hasFocus ? selectedArtist.trim() : null;





/* ====== DATA TUR DUNIA & KONSER MENDATANG ======
   status: on = Tiket Dijual · soon = Segera Dijual · ann = Coming Soon ·
   out = Sold Out. Jadwal & venue merupakan simulasi demo. */
var TSTATUS = { on: "Tiket Dijual", soon: "Segera Dijual", ann: "Coming Soon", out: "Sold Out" };
var TOURS = [
  { date: "2026-12-19", artist: "SEVENTEEN",     tour: "SEVENTEEN WORLD TOUR [NEW_] IN JAKARTA",              venue: "Gelora Bung Karno Main Stadium", city: "Jakarta 🇮🇩",   status: "out"  },
  { date: "2026-12-27", artist: "Stray Kids",    tour: "Stray Kids World Tour [dominATE] — Seoul Finale",     venue: "KSPO Dome",                      city: "Seoul 🇰🇷",     status: "out"  },
  { date: "2027-01-24", artist: "BABYMONSTER",   tour: "2027 BABYMONSTER PRIME CONCERT IN SEOUL",             venue: "Olympic Hall",                   city: "Seoul 🇰🇷",     status: "soon" },
  { date: "2027-02-06", artist: "aespa",         tour: "2027 aespa LIVE TOUR — SYNK: PARALLEL LINE — IN BANGKOK", venue: "IMPACT Arena",               city: "Bangkok 🇹🇭",   status: "on"   },
  { date: "2027-02-21", artist: "TREASURE",      tour: "2027 TREASURE CONCERT [PULSE] IN MANILA",             venue: "SM Mall of Asia Arena",          city: "Manila 🇵🇭",    status: "soon" },
  { date: "2027-02-27", artist: "BLACKPINK",     tour: "BLACKPINK WORLD TOUR [DEADLINE] IN JAKARTA — Encore", venue: "Gelora Bung Karno Main Stadium", city: "Jakarta 🇮🇩",   status: "on"   },
  { date: "2027-03-21", artist: "G-DRAGON",      tour: "G-DRAGON WORLD TOUR [ÜBERMENSCH] IN TAIPEI",          venue: "Taipei Arena",                   city: "Taipei 🇹🇼",    status: "on"   },
  { date: "2027-04-03", artist: "NewJeans",      tour: "NewJeans BUNNIES CAMP 2027 IN TOKYO",                 venue: "Tokyo Dome",                     city: "Tokyo 🇯🇵",     status: "on"   },
  { date: "2027-05-15", artist: "Hearts2Hearts", tour: "2027 Hearts2Hearts 1st CONCERT TOUR [CHASE] IN SINGAPORE", venue: "The Star Theatre",         city: "Singapore 🇸🇬", status: "soon" },
  { date: "2027-06-12", artist: "BTS",           tour: "BTS WORLD TOUR [RE:BIRTH] IN SEOUL",                  venue: "Jamsil Olympic Stadium",         city: "Seoul 🇰🇷",     status: "ann"  },
  { date: "2027-07-11", artist: "LE SSERAFIM",   tour: "2027 LE SSERAFIM TOUR 'EASY CRAZY HOT' IN JAKARTA",   venue: "Indonesia Arena",                city: "Jakarta 🇮🇩",   status: "ann"  }
];

/* ---------- util kecil khusus Events ---------- */
function pad2(n){ return String(n).padStart(2, "0"); }
function fmtID(n){ return n.toLocaleString("id-ID"); }
function avatarHTML(name, cls){
  var t = THUMB[name] || { ini: name.slice(0, 2).toUpperCase(), c1: "#7C3AED", c2: "#EC4899" };
  return '<i class="' + cls + '" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')">' + t.ini + '</i>';
}
function bigEventOf(key){
  for(var i = 0; i < BIG_EVENTS.length; i++){
    if(BIG_EVENTS[i].key === key) return BIG_EVENTS[i];
  }
  return null;
}
function stageTotal(s){
  var t = 0;
  for(var i = 0; i < s.vids.length; i++) t += s.vids[i].v;
  return t;
}
function isDone(e){ return new Date((e.dateEnd || e.date) + "T23:59:59").getTime() < Date.now(); }
/* Rentang tanggal panjang ber-weekday: "Kamis–Jumat, 24–25 Desember 2026" */
function weekdayRange(e){
  var d1 = new Date(e.date + "T00:00:00");
  var w1 = d1.toLocaleDateString("id-ID", { weekday: "long" });
  if(!e.dateEnd) return w1 + ", " + fmtDate(e.date);
  var d2 = new Date(e.dateEnd + "T00:00:00");
  var w2 = d2.toLocaleDateString("id-ID", { weekday: "long" });
  if(d1.getMonth() === d2.getMonth()){
    return w1 + "–" + w2 + ", " + d1.getDate() + "–" + d2.getDate() + " " +
           MONTHS[d1.getMonth()] + " " + d1.getFullYear();
  }
  return w1 + ", " + fmtDate(e.date) + " – " + w2 + ", " + fmtDate(e.dateEnd);
}
/* Rentang tanggal pendek utk kartu: "24–25 Des 2026" */
function evDateRange(e){
  if(!e.dateEnd) return fmtDate(e.date);
  var d1 = new Date(e.date + "T00:00:00");
  var d2 = new Date(e.dateEnd + "T00:00:00");
  if(d1.getMonth() === d2.getMonth()){
    return d1.getDate() + "–" + d2.getDate() + " " + MONTHS[d1.getMonth()] + " " + d1.getFullYear();
  }
  return fmtDate(e.date) + " – " + fmtDate(e.dateEnd);
}
/* Jam tayang setara WIB (utk sub hitung mundur) */
function wibStr(e){
  if(e.time.indexOf("WIB") !== -1) return "";
  try{
    var t = new Date(e.dt).toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" });
    return " (" + t + " WIB)";
  }catch(err){ return ""; }
}

/* ====== HERO: ACARA BESAR TERDEKAT + HITUNG MUNDUR REAL-TIME ======
   Nama & meta sudah statis di HTML (SBS Gayo Daejeon 2026 — 24–25 Des).
   JS menyegarkan nilainya, mengisi chip lineup, dan menjalankan detik. */
var evNameEl    = document.getElementById("evName");
var evMetaEl    = document.getElementById("evMeta");
var evLineupEl  = document.getElementById("evLineup");
var lineupNote  = document.getElementById("lineupNote");
var cdGrid      = document.getElementById("cdGrid");
var cdSub       = document.getElementById("cdSub");
var cdEls = { d: document.getElementById("cdD"), h: document.getElementById("cdH"),
              m: document.getElementById("cdM"), s: document.getElementById("cdS") };

var heroEv = null, heroIdx = -1;
for(var i = 0; i < BIG_EVENTS.length; i++){
  if(new Date(BIG_EVENTS[i].dt).getTime() > Date.now()){ heroEv = BIG_EVENTS[i]; heroIdx = i; break; }
}

function fillLineup(ev, target){
  var luHTML = '<span class="ev-lineup-label">Lineup Tampil · ' + ev.lineup.length + ' Artis</span>';
  ev.lineup.forEach(function(name){
    luHTML += '<span class="ev-chip' + (focusName === name ? ' hit' : '') + '">' +
              avatarHTML(name, "ev-ava") + '<span class="ev-chip-name"></span></span>';
  });
  target.innerHTML = luHTML;
  target.querySelectorAll(".ev-chip-name").forEach(function(el, idx){
    el.textContent = ev.lineup[idx];
  });
}

if(heroEv){
  evNameEl.textContent = heroEv.name;
  evMetaEl.textContent = "📍 " + heroEv.venue + " — " + heroEv.city + "   ·   " + weekdayRange(heroEv) + " · " + heroEv.time;
  fillLineup(heroEv, evLineupEl);
  if(focusName){
    lineupNote.hidden = false;
    lineupNote.textContent = heroEv.lineup.indexOf(focusName) !== -1
      ? "🎯 " + focusName + " terkonfirmasi masuk lineup acara ini!"
      : "Fokus artis " + focusName + " aktif — stage chart & daftar tur di bawah hanya menampilkan artis ini.";
  }
  cdSub.textContent = "Tayang " + weekdayRange(heroEv) + " · mulai " + heroEv.time + wibStr(heroEv);
  var cdTarget = new Date(heroEv.dt).getTime();
  function tickCountdown(){
    var diff = Math.max(0, cdTarget - Date.now());
    var s = Math.floor(diff / 1000);
    cdEls.d.textContent = pad2(Math.floor(s / 86400));
    cdEls.h.textContent = pad2(Math.floor(s / 3600) % 24);
    cdEls.m.textContent = pad2(Math.floor(s / 60) % 60);
    cdEls.s.textContent = pad2(s % 60);
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);   /* detik berjalan otomatis (real-time) */
}else{
  evNameEl.textContent = "Jadwal Acara Besar Berikutnya Segera Diumumkan";
  evMetaEl.textContent = "Pengumuman lineup & lokasi untuk musim penghargaan selanjutnya akan hadir di halaman ini.";
  cdGrid.hidden = true;
  cdSub.textContent = "Pantau terus halaman Events untuk jadwal terbaru. 🗓️";
}

/* ====== STRIP: 3 ACARA BESAR BERIKUTNYA (setelah hero) ====== */
var evStrip = document.getElementById("evStrip");
var nexts = BIG_EVENTS.slice(heroIdx + 1).filter(function(e){
  return new Date(e.dt).getTime() > Date.now();
}).slice(0, 3);
nexts.forEach(function(e, idx){
  var days = Math.ceil((new Date(e.dt).getTime() - Date.now()) / 86400000);
  var el = document.createElement("div");
  el.className = "ev-mini";
  el.style.animationDelay = (120 + idx * 55) + "ms";
  el.innerHTML =
    '<span class="ev-mini-info">' +
      '<span class="ev-mini-name"></span>' +
      '<span class="ev-mini-sub"></span>' +
    '</span>' +
    '<span class="cal-count"></span>';
  el.querySelector(".ev-mini-name").textContent = e.name;
  el.querySelector(".ev-mini-sub").textContent = e.venue + " · " + e.city;
  el.querySelector(".cal-count").textContent = days <= 0 ? "Hari Ini!" : days + " Hari Lagi";
  evStrip.appendChild(el);
});
if(nexts.length === 0) evStrip.hidden = true;

/* ====== GRID KARTU ACARA (tanpa dropdown & tanpa tabel) ====== */
var stageScope = document.getElementById("stageScope");
var evGridWrap = document.getElementById("evGridWrap");
var evGrid     = document.getElementById("evGrid");
var evDetail   = document.getElementById("evDetail");
var edTitle    = document.getElementById("edTitle");
var edMeta     = document.getElementById("edMeta");
var edStatus   = document.getElementById("edStatus");
var edFocus    = document.getElementById("edFocus");
var edFilter   = document.getElementById("edFilter");
var edCount    = document.getElementById("edCount");
var edBlocks   = document.getElementById("edBlocks");
var edEmpty    = document.getElementById("edEmpty");

function renderCards(){
  stageScope.textContent = focusName ? "🎯 " + focusName : "🌐 Semua Artis";
  evGrid.innerHTML = "";
  CARD_KEYS.forEach(function(key, idx){
    var e = bigEventOf(key);
    if(!e) return;
    var c    = EV_COLORS[key] || "#7C3AED";
    var done = isDone(e);
    var d1   = new Date(e.date + "T00:00:00");
    var focusStage = focusName && STAGES.some(function(s){ return s.ev === key && s.artist === focusName; });
    var focusLineup = focusName && !focusStage && e.lineup.indexOf(focusName) !== -1;

    var el = document.createElement("button");
    el.type = "button";
    el.className = "ev-card";
    el.style.setProperty("--ev-c", c);
    el.style.animationDelay = Math.min(idx, 10) * 50 + "ms";
    el.setAttribute("aria-label", "Buka detail stage chart " + e.name);
    el.innerHTML =
      '<span class="ev-card-top">' +
        '<span class="ev-card-date"><b>' + d1.getDate() + '</b><span>' + MONTHS[d1.getMonth()] + '</span></span>' +
        '<span class="ev-st ' + (done ? "st-done" : "st-up") + '"></span>' +
      '</span>' +
      '<span class="ev-card-name"></span>' +
      '<span class="ev-card-venue"></span>' +
      '<span class="ev-card-meta">🎤 <b></b> Artis Tampil</span>' +
      (focusStage  ? '<span class="ev-card-focus">🎯 Panggung ' + focusName + ' tersedia</span>' : "") +
      (focusLineup ? '<span class="ev-card-focus">🎯 ' + focusName + ' masuk lineup</span>' : "") +
      '<span class="ev-card-btn">Lihat Stage Chart <b>→</b></span>';
    el.querySelector(".ev-st").textContent = done ? "Selesai" : "Upcoming";
    el.querySelector(".ev-card-name").textContent = e.name;
    el.querySelector(".ev-card-venue").textContent = "📍 " + e.venue + " · " + evDateRange(e);
    el.querySelector(".ev-card-meta b").textContent = e.lineup.length;
    el.addEventListener("click", function(){ openDetail(key); });
    evGrid.appendChild(el);
  });
}
renderCards();

/* ====== DETAIL ACARA (gaya kpop-shows.com + Grafik Sebaran) ====== */
var curDetail = null, curDay = 0;   /* curDay 0 = Semua Hari */
var collabOn = false;               /* toggle "Sertakan Artis Kolaborasi" */
var curRows = [];                   /* baris peringkat (urut total views) — sinkron dgn blok detail */
var curChartRows = [];              /* baris urut tampil (urut ord) — sinkron dgn titik grafik */
var evChart = null;                 /* instance Chart.js Grafik Sebaran */
var evRange = "all";                /* rentang waktu views: 1H|1M|1B|6B|1T|all (dropdown seragam) */
var bubbleWrap   = document.getElementById("bubbleWrap");
var bubbleCanvas = document.getElementById("bubbleChart");
var collabToggle = document.getElementById("collabToggle");
var allCache = [];                  /* semua panggung acara aktif (urut views) */
var sortMode = "views";             /* dropdown Urutkan: "views" | "order" */
var edListHead = document.getElementById("edListHead");
var edlhTitle  = document.getElementById("edlhTitle");
var sortSelect = document.getElementById("sortSelect");
var srcNote    = document.getElementById("srcNote");

/* Dropdown Rentang Waktu seragam Grafik Sebaran: 6 pilihan memperbarui angka
   views tiap panggung (estimasi views pada jendela waktu tsb), judul sumbu Y,
   tooltip & label blok peringkat. "Semua" = total akumulasi penuh. */
var EV_RANGE_CFG = {
  "1H":  { pct: 0.9,  jit: .38, y: "Views — 24 Jam Terakhir",       lbl: "YouTube Stage Views · 24 Jam Terakhir",       tip: "views 24 jam terakhir" },
  "1M":  { pct: 2.6,  jit: .32, y: "Views — 7 Hari Terakhir",        lbl: "YouTube Stage Views · 7 Hari Terakhir",       tip: "views 7 hari terakhir" },
  "1B":  { pct: 7.5,  jit: .26, y: "Views — 30 Hari Terakhir",       lbl: "YouTube Stage Views · 30 Hari Terakhir",      tip: "views 30 hari terakhir" },
  "6B":  { pct: 22,   jit: .18, y: "Views — 6 Bulan Terakhir",       lbl: "YouTube Stage Views · 6 Bulan Terakhir",      tip: "views 6 bulan terakhir" },
  "1T":  { pct: 48,   jit: .12, y: "Views — 12 Bulan Terakhir",      lbl: "YouTube Stage Views · 12 Bulan Terakhir",     tip: "views 12 bulan terakhir" },
  "all": { pct: 100,  jit: 0,   y: "Total Views — Akumulasi Semua Waktu", lbl: "Total Akumulasi YouTube Stage Views",    tip: "total akumulasi views" }
};
function evRangeCfg(){ return EV_RANGE_CFG[evRange] || EV_RANGE_CFG.all; }
/* Views panggung pada rentang aktif (deterministik per panggung) */
function evViewTotal(s){
  var cfg = evRangeCfg();
  if(cfg.pct >= 100) return stageTotal(s);
  var j = 1 - cfg.jit + ((hash32("evr|" + curDetail + "|" + s.ev + "|" + s.ord + "|" + s.artist) % 100) / 100) * cfg.jit * 2;
  return Math.max(1, Math.round(stageTotal(s) * cfg.pct / 100 * j));
}

/* Panel penantian: acara yang belum tayang — venue, tanggal, lineup */
function fillUpcomingPanel(e){
  var html = '<div class="up-wait">' +
    '<span class="up-ico">⏳</span>' +
    '<b class="up-title">Panggung ' + e.name + ' Belum Tayang</b>' +
    '<p class="up-p">Acara berlangsung <b>' + weekdayRange(e) + '</b> pukul <b>' + e.time +
      '</b> di <b>' + e.venue + '</b> — ' + e.city + '. Peringkat penampilan, judul tema panggung, ' +
      'setlist lagu, dan grid klip video akan masuk otomatis begitu penampilan tayang.</p>';
  if(e.lineup.length){
    html += '<span class="up-label">Lineup Terkonfirmasi · ' + e.lineup.length + ' Artis</span>' +
            '<div class="up-lineup">';
    e.lineup.forEach(function(name){
      html += '<span class="ev-chip' + (focusName === name ? ' hit' : '') + '">' +
              avatarHTML(name, "ev-ava") + '<span class="ev-chip-name"></span></span>';
    });
    html += '</div>';
    if(focusName && e.lineup.indexOf(focusName) !== -1){
      html += '<p class="up-focus">🎯 ' + focusName +
              ' terkonfirmasi tampil — penampilannya akan langsung masuk peringkat setelah acara selesai.</p>';
    }
  }
  html += '</div>';
  edEmpty.innerHTML = html;
  var nameEls = edEmpty.querySelectorAll(".up-lineup .ev-chip-name");
  e.lineup.forEach(function(name, i2){
    if(nameEls[i2]) nameEls[i2].textContent = name;
  });
}

function renderDetail(){
  var e = bigEventOf(curDetail);
  var c = EV_COLORS[curDetail] || "#7C3AED";
  var done = isDone(e);

  edTitle.textContent = e.name;
  edMeta.textContent = "📍 " + e.venue + " — " + e.city + "  ·  " + weekdayRange(e) + " · " + e.time;
  edStatus.textContent = done ? "Selesai" : "Upcoming";
  edStatus.className = "ev-st " + (done ? "st-done" : "st-up");
  edStatus.style.setProperty("--ev-c", c);
  evDetail.style.setProperty("--ev-c", c);

  if(focusName){
    edFocus.hidden = false;
    edFocus.textContent = "🎯 Fokus artis aktif: hanya panggung milik " + focusName + " yang ditampilkan di detail ini.";
  }else{
    edFocus.hidden = true;
  }

  allCache = STAGES.filter(function(s){ return s.ev === curDetail; })
                   .slice().sort(function(a, b){ return stageTotal(b) - stageTotal(a); });
  var all = allCache;

  /* Catatan "Official Channel Only": seluruh views hanya dihitung dari
     kanal YouTube resmi penyelenggara acara ini — tampil di bawah
     grafik & daftar klip video. */
  if(srcNote){
    if(all.length){
      srcNote.hidden = false;
      srcNote.innerHTML = '<span class="sn-ico">🔒</span>' +
        '<span class="sn-text"><b>Sumber Video Resmi — Official Channel Only:</b> ' +
        'seluruh views pada Grafik Sebaran &amp; daftar di bawah hanya dihitung dari ' +
        '<b>Kanal resmi ' + e.channel + '</b> — tidak termasuk YouTube Shorts atau ' +
        'unggahan ulang tidak resmi dari pihak ketiga. Rentang waktu views mengikuti ' +
        'dropdown <b>Rentang Waktu</b> di atas grafik.</span>';
    }else{
      srcNote.hidden = true;
    }
  }

  /* Filter hari: tombol Semua Hari | Day 1 | Day 2 (hanya utk acara multi-hari).
     Hapus hanya tombol lamanya — span #edCount di dalam .df-bar harus tetap
     ada di DOM agar keterangan jumlah penampilan selalu bisa tampil. */
  var days = [];
  all.forEach(function(s){ if(days.indexOf(s.day) === -1) days.push(s.day); });
  days.sort(function(a, b){ return a - b; });
  edFilter.querySelectorAll(".df-btn").forEach(function(x){ x.remove(); });
  if(all.length && days.length >= 2){
    edFilter.hidden = false;
    [["0", "Semua Hari"]].concat(days.map(function(d){ return [String(d), "Day " + d]; })).forEach(function(pair){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "df-btn" + (curDay === Number(pair[0]) ? " active" : "");
      b.dataset.day = pair[0];
      b.textContent = pair[1];
      b.addEventListener("click", function(){
        curDay = Number(b.dataset.day);
        edFilter.querySelectorAll(".df-btn").forEach(function(x){ x.classList.toggle("active", x === b); });
        renderBlocks(e, all);
      });
      edFilter.appendChild(b);
    });
    edCount.hidden = false;
  }else{
    edFilter.hidden = true;
    edCount.hidden = true;
  }

  renderBlocks(e, all);
}

/* Komponen panggung kolaborasi milik satu artis pada acara aktif */
function collabOfArtist(evKey, name){
  var out = [];
  for(var i = 0; i < COLLABS.length; i++){
    var c = COLLABS[i];
    if(c.ev === evKey && c.artists.indexOf(name) !== -1) out.push(c);
  }
  return out;
}

/* Baris detail utk state saat ini (filter hari + toggle kolaborasi + fokus artis).
   Tiap baris = satu artis: stage solonya + panggung kolaborasi (saat toggle on).
   - Toggle AKTIF  : views panggung kolaborasi ditambahkan ke SEMUA artis
                     yang berkolaborasi (views, klip & setlist ikut masuk).
   - Toggle MATI   : views panggung kolaborasi HANYA dihitung ke artis
                     pertama (pemilik panggung kolab), peserta lain tetap
                     memakai views stage solonya sendiri. */
function buildRows(all){
  var names = [], seen = {};
  function add(n){ if(!seen[n]){ seen[n] = 1; names.push(n); } }
  all.forEach(function(s){ add(s.artist); });
  COLLABS.forEach(function(c){
    if(c.ev !== curDetail) return;
    if(collabOn){ c.artists.forEach(add); }
    else if(c.artists.length){ add(c.artists[0]); }   /* MATI: hanya artis pertama */
  });
  if(focusName) names = names.filter(function(n){ return n === focusName; });

  var rows = [];
  names.forEach(function(name){
    var solo = null;
    all.forEach(function(s){ if(s.artist === name) solo = s; });
    var cols = collabOfArtist(curDetail, name);
    if(!collabOn) cols = cols.filter(function(c){ return c.artists[0] === name; });
    var incSolo = !!solo && (curDay === 0 || solo.day === curDay);
    var incCols = cols.filter(function(c){ return curDay === 0 || c.day === curDay; });
    if(!incSolo && incCols.length === 0) return;
    var total = incSolo ? evViewTotal(solo) : 0;
    var vids  = incSolo ? solo.vids.length : 0;
    incCols.forEach(function(c){ total += evViewTotal(c); vids += c.vids.length; });
    rows.push({
      name: name,
      solo: incSolo ? solo : null,
      cols: incCols,
      total: total,
      vids: vids,
      day: incSolo ? solo.day : (incCols.length ? incCols[0].day : 0),
      ord: incSolo ? solo.ord : (incCols.length ? incCols[0].ord : 0)
    });
  });
  rows.sort(function(a, b){ return b.total - a.total; });   /* peringkat default: total views terbesar dulu */
  return rows;
}

/* Kartu klip video (badge jenis, durasi, judul, label kanal resmi, views).
   ch = nama kanal YouTube resmi penyelenggara acara (Official Channel Only).
   song/artist = lagu utama panggung — klik kartu membuka Song Tracker lagu tsb. */
function appendVid(grid, v, t, collab, ch, song, artist){
  var fig = document.createElement("figure");
  fig.className = "vid-card songlink" + (collab ? " vid-collab" : "");
  if(song) fig.dataset.song = song;
  if(artist) fig.dataset.artist = artist;
  fig.title = song ? "Buka Song Tracker — " + song : "";
  fig.innerHTML =
    '<span class="vid-thumb" style="background:linear-gradient(135deg,' + t.c1 + ',' + t.c2 + ')">' +
      '<i class="vid-kind">' + v.k + '</i>' +
      '<i class="vid-play">▶</i>' +
      '<i class="vid-dur">' + v.dur + '</i>' +
    '</span>' +
    '<figcaption><span class="vid-title"></span>' +
      '<span class="vid-ch" title="Video diunggah kanal YouTube resmi penyelenggara — bukan Shorts atau reupload">✔ ' + ch + '</span>' +
      '<span class="vid-views">' + fmtID(v.v) + ' views</span></figcaption>';
  fig.querySelector(".vid-title").textContent = v.t;
  grid.appendChild(fig);
}

function renderBlocks(ev, all){
  var evCh = (bigEventOf(curDetail) || {}).channel || "Penyelenggara Acara";
  var rows = buildRows(all);
  /* Dropdown "Urutkan": views = peringkat views terbanyak (default),
     order = urutan tampil dari penampil pertama hingga penutup acara */
  if(sortMode === "order") rows.sort(function(a, b){ return (a.day - b.day) || (a.ord - b.ord); });
  curRows = rows;
  edBlocks.innerHTML = "";
  edEmpty.classList.remove("show");
  edEmpty.innerHTML = "";

  if(edListHead) edListHead.hidden = rows.length === 0;
  if(edlhTitle){
    edlhTitle.textContent = sortMode === "order"
      ? "📋 Daftar Penampilan — Urutan Tampil"
      : "📋 Peringkat Penampilan — Views Terbanyak";
  }
  edCount.textContent = rows.length
    ? rows.length + " penampilan · " +
      (sortMode === "order"
        ? "diurutkan sesuai urutan tampil (Tampil Pertama → Penutup Acara)"
        : "diurutkan dari total akumulasi views terbesar") +
      (collabOn ? " · termasuk panggung kolaborasi" : "")
    : "";

  if(rows.length === 0){
    buildBubble([]);
    if(all.length === 0)          fillUpcomingPanel(ev);
    else                          fillNoMatchPanel(ev);
    edEmpty.classList.add("show");
    return;
  }

  rows.forEach(function(s, idx){
    var t  = THUMB[s.name] || { ini: s.name.slice(0, 2).toUpperCase(), c1: "#7C3AED", c2: "#EC4899" };
    var src = s.solo || s.cols[0] || null;
    var wd = "";
    if(src){ wd = new Date(src.date + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long" }); }
    var isCollabOnly = !s.solo && s.cols.length > 0;
    var themeTxt = s.solo ? s.solo.theme : (isCollabOnly ? s.cols[0].theme : "");
    var roleTxt  = s.solo ? s.solo.role  : (isCollabOnly ? "Panggung Kolaborasi" : "");
    var dayTxt   = s.solo ? s.solo.day   : (isCollabOnly ? s.cols[0].day : 0);
    var mainVids = s.solo ? s.solo.vids : (isCollabOnly ? s.cols[0].vids : []);

    var el = document.createElement("article");
    el.className = "stg-block";
    el.style.setProperty("--ev-c", EV_COLORS[curDetail] || "#7C3AED");
    el.style.animationDelay = Math.min(idx, 12) * 45 + "ms";
    el.setAttribute("data-sti", String(idx));

    /* --- Kolom kiri: peringkat, artis, views besar, tema, setlist --- */
    var leftHTML =
      '<div class="sb-left">' +
        '<div class="sb-top">' +
          '<span class="sb-rank">' + pad2(idx + 1) + '</span>' +
          '<span class="sb-awrap">' + avatarHTML(s.name, "ev-ava sb-ava") +
            '<b class="sb-artist"></b></span>' +
        '</div>' +
        '<p class="sb-views"><span class="sb-label">' + evRangeCfg().lbl + '</span>' +
          '<b>' + fmtID(s.total) + '</b><span class="sb-vsub">views · ' + s.vids + ' videos</span></p>' +
        '<p class="sb-theme"><span class="sb-label">Tema Panggung</span><b class="sb-theme-t"></b></p>' +
        '<span class="sb-daychip">Day ' + dayTxt + ' · ' + roleTxt + '</span>' +
        (wd ? '<span class="sb-dayline">Tayang ' + wd + ', ' + fmtDate(src.date) + '</span>' : "") +
        '<div class="sb-setlist"><span class="sb-label">Setlist Lagu</span><ol></ol></div>' +
      '</div>';
    var rightHTML = '<div class="sb-right"><span class="sb-label vid-label">Klip Video Resmi · ' +
                    mainVids.length + ' Video</span><div class="vid-grid"></div></div>';
    el.innerHTML = leftHTML + rightHTML;

    el.querySelector(".sb-artist").textContent = s.name;
    el.querySelector(".sb-theme-t").textContent = themeTxt;
    var ol = el.querySelector(".sb-setlist ol");
    var songs = s.solo ? s.solo.songs : (isCollabOnly ? s.cols[0].songs : []);
    songs.forEach(function(song, si){
      var li = document.createElement("li");
      li.className = "songlink";
      li.dataset.song = song;
      li.dataset.artist = s.name;
      li.title = "Buka Song Tracker — " + song;
      li.innerHTML = '<i>' + pad2(si + 1) + '</i><span></span>';
      li.querySelector("span").textContent = song;
      ol.appendChild(li);
    });

    /* --- Kolom kanan: grid thumbnail video (badge, durasi, judul, kanal resmi, views) --- */
    var grid = el.querySelector(".vid-grid");
    mainVids.forEach(function(v){ appendVid(grid, v, t, false, evCh, songs[0], s.name); });

    /* --- Panel panggung kolaborasi (muncul saat toggle diaktifkan) --- */
    if(s.solo){
      s.cols.forEach(function(c){
        var ct = THUMB[c.artists[0]] || { c1: "#7C3AED", c2: "#EC4899" };
        var others = c.artists.filter(function(a){ return a !== s.name; }).join(" & ");
        var pc = document.createElement("div");
        pc.className = "sb-collab";
        pc.innerHTML =
          '<div class="sbc-head">' +
            '<span class="sbc-badge">🤝 Panggung Kolaborasi</span>' +
            '<b class="sbc-theme"></b>' +
            '<span class="sbc-meta">+' + fmtID(evViewTotal(c)) + ' views · ' + c.vids.length +
              ' videos · bersama ' + others + '</span>' +
            '<span class="sbc-attr"></span>' +
          '</div>' +
          '<div class="sbc-body">' +
            '<div class="sbc-setlist"><span class="sb-label">Setlist Panggung Kolaborasi</span><ol></ol></div>' +
            '<div class="sbc-vids"><span class="sb-label vid-label">Klip Video Kolaborasi · ' +
              c.vids.length + ' Video</span><div class="vid-grid"></div></div>' +
          '</div>';
        pc.querySelector(".sbc-theme").textContent = c.theme;
        /* Chip atribusi: ke mana views panggung kolaborasi ini dihitung */
        pc.querySelector(".sbc-attr").textContent = collabOn
          ? "views dihitung ke semua artis yang berkolaborasi"
          : "views dihitung ke artis utama saja";
        var col = pc.querySelector(".sbc-setlist ol");
        c.songs.forEach(function(song, si){
          var li = document.createElement("li");
          li.className = "songlink";
          li.dataset.song = song;
          li.dataset.artist = c.artists[0];
          li.title = "Buka Song Tracker — " + song;
          li.innerHTML = '<i>' + pad2(si + 1) + '</i><span></span>';
          li.querySelector("span").textContent = song;
          col.appendChild(li);
        });
        var cg = pc.querySelector(".sbc-vids .vid-grid");
        c.vids.forEach(function(v){ appendVid(cg, v, ct, true, evCh, c.songs[0], c.artists[0]); });
        el.appendChild(pc);
      });
    }

    edBlocks.appendChild(el);
  });

  buildBubble(rows);
}

function fillNoMatchPanel(ev){
  edEmpty.innerHTML = '<div class="up-wait"><span class="up-ico">🎤</span>' +
    '<b class="up-title"></b><p class="up-p"></p></div>';
  edEmpty.querySelector(".up-title").textContent = focusName
    ? "Belum ada panggung " + focusName + " di " + ev.name
    : "Tidak ada penampilan yang cocok dengan filter ini";
  edEmpty.querySelector(".up-p").textContent = focusName
    ? "Ganti hari pada filter di atas, buka kartu acara lain, atau lepas fokus artis lewat menu Artis untuk melihat seluruh peringkat panggung."
    : "Coba kombinasi filter hari atau kartu acara yang lain. 🎤";
}

/* ====== GRAFIK SEBARAN (bubble Chart.js — ukuran titik seragam) ======
   X = urutan tampil (kiri Tampil Pertama → kanan Penutup Acara)
   Y = total views pada rentang waktu terpilih · SEMUA titik berukuran
   sama rata (seragam) agar bersih & mudah dibaca · titik bisa diklik →
   gulir ke detail artis */
function fmtCompact(v){
  if(v >= 1e6) return (Math.round(v / 1e5) / 10) + " Jt";
  if(v >= 1e3) return Math.round(v / 1e3) + " Rb";
  return String(v);
}

/* Plugin: gambar garis tipis putus-putus penghubung antar artis yang tampil
   bersama di panggung kolaborasi — hanya saat toggle "Sertakan Artis
   Kolaborasi" aktif (pairs diisi di buildBubble). Digambar di bawah lapisan
   titik agar titik & label tetap terbaca; warna garis = gradasi warna
   identitas kedua artis yang terhubung. */
var collabLines = {
  id: "collabLines",
  beforeDatasetsDraw: function(chart){
    var pairs = chart.$pairs || [];
    if(!pairs.length) return;
    var meta = chart.getDatasetMeta(0);
    if(!meta || !meta.data) return;
    var ctx = chart.ctx;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    pairs.forEach(function(p){
      var ea = meta.data[p.a], eb = meta.data[p.b];
      if(!ea || !eb || ea.skip || eb.skip) return;
      var rawA = chart.data.datasets[0].data[p.a] || {};
      var rawB = chart.data.datasets[0].data[p.b] || {};
      var ra = (rawA.r || 10) + 4, rb = (rawB.r || 10) + 4;
      var dx = eb.x - ea.x, dy = eb.y - ea.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if(dist <= ra + rb + 6) return;              /* titik terlalu rapat — garis dilewati */
      var nx = dx / dist, ny = dy / dist;
      var x1 = ea.x + nx * ra, y1 = ea.y + ny * ra;   /* potong tepi luar bubble */
      var x2 = eb.x - nx * rb, y2 = eb.y - ny * rb;
      var ca = (THUMB[p.nameA] || { c1: "#7C3AED" }).c1;
      var cb = (THUMB[p.nameB] || { c1: "#EC4899" }).c1;
      var grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, tint(ca, .70));
      grad.addColorStop(1, tint(cb, .70));
      ctx.beginPath();
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = grad;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;     /* penanda kecil di tengah garis */
      ctx.beginPath();
      ctx.arc(mx, my, 3, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = chart.$halo || "#ffffff";
      ctx.stroke();
    });
    ctx.restore();
  }
};

/* Plugin: gambar nama artis di dekat tiap titik agar grafik mudah dibaca */
var bubbleLabels = {
  id: "bubbleLabels",
  afterDatasetsDraw: function(chart){
    var rows = chart.$rows || [];
    var meta = chart.getDatasetMeta(0);
    if(!meta || !meta.data) return;
    var ctx = chart.ctx;
    meta.data.forEach(function(el, i){
      var r = rows[i];
      if(!r || el.skip) return;
      var t = THUMB[r.name] || { c1: "#7C3AED" };
      var raw = chart.data.datasets[0].data[i] || {};
      var rr = raw.r || 10;
      var label = r.name.length > 14 ? r.name.slice(0, 13) + "…" : r.name;
      var y = el.y - rr - 8;
      if(y < 16) y = el.y + rr + 15;
      ctx.save();
      ctx.font = "800 9.5px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.lineJoin = "round";
      ctx.strokeStyle = chart.$halo || "#ffffff";
      ctx.lineWidth = 3.5;
      ctx.strokeText(label, el.x, y);
      ctx.fillStyle = t.c1;
      ctx.fillText(label, el.x, y);
      ctx.restore();
    });
  }
};

function buildBubble(rows){
  if(evChart){ evChart.destroy(); evChart = null; }
  curChartRows = [];
  if(!rows.length || typeof Chart === "undefined"){ bubbleWrap.hidden = true; return; }
  bubbleWrap.hidden = false;

  /* Urutan tampil: Day 1 dulu, lalu Day 2 — dari Tampil Pertama ke Penutup Acara */
  var ordered = rows.slice().sort(function(a, b){ return (a.day - b.day) || (a.ord - b.ord); });
  curChartRows = ordered;
  /* Ukuran titik SERAGAM (r = 12) — tidak ada titik yang dibuat membesar
     berbeda-beda; tinggi titik (sumbu Y) tetap mengikuti total views. */
  var pts = ordered.map(function(r, i){
    return { x: i + 1, y: r.total, r: 12 };
  });
  var cols = ordered.map(function(r){
    return THUMB[r.name] || { c1: "#7C3AED", c2: "#EC4899" };
  });
  var muted = cssVar("--text-muted"), border = cssVar("--border-color");
  var cardBg = cssVar("--card-bg"), textColor = cssVar("--text-color");

  /* Pasangan titik utk garis penghubung panggung kolaborasi — hanya saat
     toggle AKTIF. Tiap panggung kolab dihubungkan berurutan antar pesertanya
     (artis 0 → artis 1 → ...). Segmen dilewati jika salah satu artis tak
     ada di grafik (mis. tersembunyi oleh fokus artis / filter hari). */
  var pairs = [];
  if(collabOn){
    COLLABS.forEach(function(c){
      if(c.ev !== curDetail) return;
      if(curDay !== 0 && c.day !== curDay) return;
      var idxs = [];
      for(var ai = 0; ai < c.artists.length; ai++){
        var fi = -1;
        for(var ri = 0; ri < ordered.length; ri++){
          if(ordered[ri].name === c.artists[ai]){ fi = ri; break; }
        }
        if(fi < 0){ idxs = []; break; }
        idxs.push(fi);
      }
      for(var k = 1; k < idxs.length; k++){
        pairs.push({ a: idxs[k - 1], b: idxs[k],
                     nameA: c.artists[k - 1], nameB: c.artists[k], theme: c.theme });
      }
    });
  }

  evChart = new Chart(bubbleCanvas, {
    type: "bubble",
    data: {
      datasets: [{
        data: pts,
        backgroundColor: cols.map(function(t){ return tint(t.c1, .32); }),
        borderColor:     cols.map(function(t){ return t.c1; }),
        borderWidth: 2,
        hoverBackgroundColor: cols.map(function(t){ return tint(t.c1, .58); }),
        hoverBorderColor:     cols.map(function(t){ return t.c2; }),
        hoverBorderWidth: 2.5,
        hoverRadius: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 26, right: 30, bottom: 2, left: 26 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: cardBg,
          titleColor: textColor,
          bodyColor: muted,
          borderColor: border,
          borderWidth: 1,
          padding: 11,
          displayColors: false,
          titleFont: { weight: "800", size: 12.5 },
          bodyFont: { weight: "600", size: 11.5 },
          callbacks: {
            title: function(items){
              var r = curChartRows[items[0].dataIndex];
              return r ? r.name : "";
            },
            label: function(item){
              var r = curChartRows[item.dataIndex];
              if(!r) return "";
              var rcfg = evRangeCfg();
              var role = r.solo ? r.solo.role : "Panggung Kolaborasi";
              var day  = r.solo ? r.solo.day : (r.cols[0] ? r.cols[0].day : 0);
              var lines = [
                "Tampil ke-" + (item.dataIndex + 1) + " · " + role + " (Day " + day + ")",
                fmtID(r.total) + " " + rcfg.tip + " · " + r.vids + " videos"
              ];
              var colSum = 0;
              r.cols.forEach(function(c){ colSum += evViewTotal(c); });
              if(colSum > 0){
                lines.push("+" + fmtID(colSum) + " " + rcfg.tip + " dari panggung kolaborasi (" +
                  (collabOn ? "dihitung ke semua artis kolaborasi" : "dihitung ke artis utama") + ")");
              }
              lines.push("Klik titik untuk menuju detail artis");
              return lines;
            }
          }
        }
      },
      scales: {
        x: {
          min: 0.4, max: ordered.length + 0.6,
          title: { display: true, text: "Urutan Tampil — Tampil Pertama → Penutup Acara",
                   color: muted, font: { size: 10, weight: "800" } },
          grid: { color: border },
          border: { color: border },
          ticks: {
            color: muted, stepSize: 1, autoSkip: false,
            font: { size: 9.5, weight: "700" },
            callback: function(v){
              return (Number.isInteger(v) && v >= 1 && v <= ordered.length) ? pad2(v) : "";
            }
          }
        },
        y: {
          beginAtZero: true,
          title: { display: true, text: evRangeCfg().y, color: muted, font: { size: 10, weight: "800" } },
          grid: { color: border },
          border: { color: border },
          ticks: { color: muted, font: { size: 9.5, weight: "700" }, callback: function(v){ return fmtCompact(Number(v)); } }
        }
      },
      onHover: function(evt, els){ bubbleCanvas.style.cursor = els.length ? "pointer" : "default"; }
    },
    plugins: [collabLines, bubbleLabels]
  });
  evChart.$rows = ordered;
  evChart.$pairs = pairs;
  evChart.$halo = cssVar("--card-bg-soft");
}

/* Titik diklik → menggulir ke blok detail artis tersebut + sorot sesaat */
bubbleCanvas.addEventListener("click", function(evt){
  if(!evChart) return;
  var els = evChart.getElementsAtEventForMode(evt, "nearest", { intersect: true }, true);
  if(!els.length) return;
  var di = (typeof els[0].index === "number") ? els[0].index : els[0].dataIndex;
  var row = curChartRows[di];
  if(!row) return;
  var i = curRows.indexOf(row);
  if(i < 0) return;
  var blk = edBlocks.querySelector('[data-sti="' + i + '"]');
  if(blk){
    blk.scrollIntoView({ behavior: "smooth", block: "center" });
    blk.classList.remove("stg-flash");
    void blk.offsetWidth;
    blk.classList.add("stg-flash");
    setTimeout(function(){ blk.classList.remove("stg-flash"); }, 1900);
  }
});

/* Dropdown "Urutkan" di atas daftar peringkat (bawah Grafik Titik Besar):
   Views Terbanyak (default) | Urutan Tampil (penampil pertama → penutup) */
if(sortSelect){
  sortSelect.addEventListener("change", function(){
    sortMode = sortSelect.value === "order" ? "order" : "views";
    if(curDetail) renderBlocks(bigEventOf(curDetail), allCache);
  });
}

/* Toggle "Sertakan Artis Kolaborasi": MATI = views kolab hanya dihitung ke
   artis pertama (tanpa garis); AKTIF = views dihitung ke semua artis yang
   berkolaborasi + garis penghubung muncul di Grafik Titik Besar */
collabToggle.addEventListener("change", function(){
  collabOn = collabToggle.checked;
  if(!curDetail) return;
  renderBlocks(bigEventOf(curDetail), allCache);
});

/* Grafik Titik Besar ikut berganti tema (terang/gelap/otomatis) */
function refreshEvChartTheme(){
  if(!evChart) return;
  var muted = cssVar("--text-muted"), border = cssVar("--border-color");
  var s = evChart.options.scales;
  s.x.ticks.color = muted;   s.y.ticks.color = muted;
  s.x.grid.color = border;   s.y.grid.color = border;
  s.x.border.color = border; s.y.border.color = border;
  s.x.title.color = muted;   s.y.title.color = muted;
  evChart.options.plugins.tooltip.backgroundColor = cssVar("--card-bg");
  evChart.options.plugins.tooltip.borderColor = border;
  evChart.options.plugins.tooltip.titleColor = cssVar("--text-color");
  evChart.$halo = cssVar("--card-bg-soft");
  evChart.update("none");
}
chartThemeHooks.push(refreshEvChartTheme);

/* Saat detail acara dibuka: sembunyikan sementara section "Acara Besar
   Terdekat (Countdown)" dan "Jadwal Tur Dunia & Konser" agar layar fokus
   hanya menampilkan Stage Chart acara tersebut — keduanya dikembalikan
   saat tombol Kembali ditekan (atau Esc). */
var evHeroSection = document.querySelector(".ev-section");
var evTourSection = document.querySelector(".tour-section");

function openDetail(key){
  curDetail = key;
  curDay = 0;
  collabOn = false;
  sortMode = "views";
  evRange = "all";
  if(collabToggle) collabToggle.checked = false;
  if(sortSelect) sortSelect.value = "views";
  var evRangeSel = document.getElementById("evRangeSelect");
  if(evRangeSel) evRangeSel.value = "all";
  evGridWrap.hidden = true;
  evDetail.hidden = false;
  if(evHeroSection) evHeroSection.hidden = true;
  if(evTourSection) evTourSection.hidden = true;
  renderDetail();
  setNavBack("← Kembali ke Daftar Acara", closeDetail);
  evDetail.scrollIntoView({ behavior: "smooth", block: "start" });
}
function closeDetail(){
  curDetail = null;
  curDay = 0;
  collabOn = false;
  if(evChart){ evChart.destroy(); evChart = null; }
  curRows = [];
  curChartRows = [];
  evDetail.hidden = true;
  evGridWrap.hidden = false;
  if(evHeroSection) evHeroSection.hidden = false;
  if(evTourSection) evTourSection.hidden = false;
  clearNavBack();
  evGridWrap.scrollIntoView({ behavior: "smooth", block: "start" });
}
/* Tombol ← Kembali tampil di Navbar (pojok kiri atas, sebelah logo). */
document.addEventListener("keydown", function(e){
  if(e.key === "Escape" && !evDetail.hidden) closeDetail();
});
/* Dropdown Rentang Waktu seragam Grafik Sebaran — memperbarui angka views,
   judul sumbu Y, tooltip & blok peringkat secara interaktif. */
var evRangeSelEl = document.getElementById("evRangeSelect");
if(evRangeSelEl){
  evRangeSelEl.addEventListener("change", function(){
    evRange = evRangeSelEl.value;
    if(curDetail) renderBlocks(bigEventOf(curDetail), allCache);
  });
}
/* Probe tampilan detail aktif di halaman Events (dipakai setelah Song Tracker
tutup): Detail Stage Chart yang masih terbuka. */
NAVBACK_PROBE = function(){
  if(evDetail && !evDetail.hidden) return { label: "← Kembali ke Daftar Acara", fn: closeDetail };
  return null;
};

/* ====== JADWAL TUR DUNIA & KONSER MENDATANG ====== */
var tourList  = document.getElementById("tourList");
var tourEmpty = document.getElementById("tourEmpty");
var tourMeta  = document.getElementById("tourMeta");
var tourScope = document.getElementById("tourScope");

function daysChip(days){
  if(days < 0)   return { t: "Berlangsung", c: "past" };
  if(days === 0) return { t: "Hari Ini!",   c: "soon" };
  if(days === 1) return { t: "Besok!",      c: "soon" };
  return { t: days + " Hari Lagi", c: days <= 7 ? "soon" : "" };
}

function renderTours(){
  var items = TOURS.filter(function(t2){ return !focusName || t2.artist === focusName; })
                   .slice().sort(function(a, b){ return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  tourList.innerHTML = "";
  tourEmpty.classList.toggle("show", items.length === 0);
  tourScope.textContent = focusName ? "🎯 " + focusName : "🌐 Semua Artis";
  tourMeta.textContent = items.length + " jadwal konser mendatang — termasuk Jakarta & Asia — mengikuti filter artis yang aktif.";
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  items.forEach(function(t2, idx){
    var d = new Date(t2.date + "T00:00:00");
    var days = Math.round((d - today) / 86400000);
    var st = daysChip(days);
    var el = document.createElement("div");
    el.className = "tour-item";
    el.style.animationDelay = Math.min(idx, 14) * 45 + "ms";
    el.innerHTML =
      '<span class="cal-date"><b>' + d.getDate() + '</b><span>' + MONTHS[d.getMonth()] + '</span></span>' +
      '<span class="tour-info">' +
        '<span class="tour-artist">' + avatarHTML(t2.artist, "ev-ava") + '<span class="ta-name"></span></span>' +
        '<span class="tour-name"></span>' +
        '<span class="tour-meta"><b class="tour-venue"></b> · <span class="tour-city"></span></span>' +
      '</span>' +
      '<span class="tour-right">' +
        '<span class="tstat ' + t2.status + '"></span>' +
        '<span class="cal-count ' + st.c + '"></span>' +
      '</span>';
    el.querySelector(".ta-name").textContent = t2.artist;
    el.querySelector(".tour-name").textContent = t2.tour;
    el.querySelector(".tour-venue").textContent = t2.venue;
    el.querySelector(".tour-city").textContent = t2.city;
    el.querySelector(".tstat").textContent = TSTATUS[t2.status] || t2.status;
    el.querySelector(".cal-count").textContent = st.t;
    tourList.appendChild(el);
  });
}
renderTours();

} /* akhir initEvents */


/* =====================================================
   4e) FANDOM — fandom.html (MUSIM 2027)
   Bar status pemain (username · fandom · poin prediksi real-time),
   grid 9 fitur komunitas, dan tampilan detail per fitur:
   1 polling mingguan (100% suara) · 2 polling bulanan · 3 polling tahunan
   2027 (33 kategori final) · 4 prediksi piala awards resmi 2027
   (SATU-SATUNYA penghasil poin) · 5 klasemen prediksi + arsip pemenang ·
   6 ulasan album + kartu PNG · 7 silsilah agensi · 8 PWMA 2027 formula
   bobot · 9 TikTok fandom & dance challenge.
===================================================== */
function initFandom(){

/* ---------- KUNCI LOCALSTORAGE ---------- */
var PLAYER_KEY = "pulsewave-fandom-player";   // { username, fandom, confirmed }
var PTS_KEY    = "pulsewave-points";          // { claimed: { eventId: { pts, dae, ts, rows } } } — HANYA poin prediksi
var WEEK_KEY   = "pulsewave-poll-week";       // { qid: indexPilihan } — 100% suara, tanpa poin
var MONTH_KEY  = "pulsewave-poll-month";      // { qid: indexPilihan } — 100% suara, tanpa poin
var YEAR_KEY   = "pulsewave-poll-year";       // { catId: [indexPilihan] } — suara tahunan (juga Fan Voting PWMA)
var PRED_KEY   = "pulsewave-predict";         // { eventId: { catId: idx untuk kategori tunggal, [idx…] untuk kategori multi (Bonsang 10, Rookie 2) } }
var RATE_KEY   = "pulsewave-album-rating";    // { albumId: { stars:{i:1-5}, best:idx|null, note:"" } }
var TTJOIN_KEY = "pulsewave-tt-challenge";    // { week: id, on: true } — partisipasi tantangan (tanpa poin)

function loadJSON(key, fb){
  try{ var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fb; }catch(e){ return fb; }
}
function saveJSON(key, val){
  /* [OPT GRAND LAUNCH 2027] Kelola localStorage secara efisien — tulisan
     frekuensi tinggi (rating bintang, Best Track & kesan ulasan ditulis ulang
     pada tiap klik bintang / tiap ketikan) di-debounce 400 ms per kunci:
     isi terbaru tetap yang tersimpan, jumlah operasi I/O turun drastis, dan
     tulisan tertunda di-flush otomatis saat tab ditutup/berpindah (flushLazySaves).
     Kunci lain (suara polling, prediksi, profil) tetap ditulis langsung
     karena berfrekuensi rendah — satu klik = satu tulisan. */
  if(key === RATE_KEY){
    if(!saveJSON._lazy) saveJSON._lazy = {};
    clearTimeout(saveJSON._lazy[key]);
    saveJSON._lazy[key] = setTimeout(function(){
      try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){}
    }, 400);
    return;
  }
  try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){}
}

/* ---------- HELPER ---------- */
function h32(s){                               /* hash deterministik utk angka demo konsisten */
  var h = 2166136261;
  for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0);
}
function fmtID(n){ return Math.round(n).toLocaleString("id-ID"); }
function fmtDec(n, d){ return n.toFixed(d === undefined ? 1 : d).replace(".", ","); }
function fmtPct(n){ return n.toFixed(1).replace(".", ",") + "%"; }
function starGlyphs(avg){
  var n = Math.round(avg), s = "";
  for(var i = 1; i <= 5; i++) s += (i <= n) ? "★" : "☆";
  return s;
}
function esc(s){ return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

/* ---------- HELPER TAMBAHAN v2 (toast · avatar · chip nominasi) ---------- */
function fdToast(msg, type){
  var wrap = document.getElementById("fdToastWrap");
  if(!wrap){
    wrap = document.createElement("div");
    wrap.id = "fdToastWrap";
    wrap.className = "fd-toastwrap";
    document.body.appendChild(wrap);
  }
  var t = document.createElement("div");
  t.className = "fd-toast " + (type || "info");
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(function(){
    t.classList.add("out");
    setTimeout(function(){ if(t.parentNode) t.parentNode.removeChild(t); }, 400);
  }, 3600);
}
var AV_COLORS = [
  ["#7C3AED", "#C4B5FD"], ["#EC4899", "#FBCFE8"], ["#F59E0B", "#FDE68A"], ["#10B981", "#A7F3D0"],
  ["#3B82F6", "#93C5FD"], ["#EF4444", "#FCA5A5"], ["#06B6D4", "#A5F3FC"], ["#8B5CF6", "#DDD6FE"],
  ["#D4A017", "#FFE9A8"], ["#14B8A6", "#99F6E4"]
];
function avLetters(name){
  var s = String(name), m = s.split("—");
  var core = (m.length > 1 ? m[m.length - 1] : s).trim().replace(/[’']/g, "").replace(/\(.*?\)/g, "");
  var parts = core.split(/[\s×&/+]+/).filter(Boolean);
  if(!parts.length) return "♪";
  if(parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}
function pwAvatar(name, extraCls){
  var c = AV_COLORS[h32("av|" + name) % AV_COLORS.length];
  return '<span class="pw-avatar ' + (extraCls || "") + '" style="background:linear-gradient(135deg,' + c[0] + ',' + c[1] + ')" aria-hidden="true">' + esc(avLetters(name)) + '</span>';
}
function nomCountChip(c){
  var n = (POOL[c.pool] || POOL.all).length;
  return n >= 20
    ? '<span class="fd-chip gold">Top 20 nominasi · kategori 10 pemenang</span>'
    : '<span class="fd-chip">Top 10 nominasi</span>';
}

/* ---------- DATA PEMAIN & FANDOM ---------- */
var FANDOMS = ["ARMY", "BLINK", "CARAT", "STAY", "TEUME", "MY", "BUNNIES", "MONSTIEZ", "S2U", "ONCE"];
var player   = loadJSON(PLAYER_KEY, { username: "", fandom: "" });
var ptsData  = loadJSON(PTS_KEY, { claimed: {} });   /* poin prediksi saja (Fitur 4) */
if(!ptsData.claimed) ptsData.claimed = {};
var weekVotes  = loadJSON(WEEK_KEY, {});             /* 100% suara fans — tanpa poin */
var monthVotes = loadJSON(MONTH_KEY, {});            /* 100% suara fans — tanpa poin */
var yearVotes  = loadJSON(YEAR_KEY, {});             /* suara tahunan — juga dipakai Fan Voting PWMA */
var predVotes  = loadJSON(PRED_KEY, {});
var rateData   = loadJSON(RATE_KEY, {});
var ttJoin     = loadJSON(TTJOIN_KEY, null);         /* partisipasi tantangan TikTok mingguan (tanpa poin) */

/* [MULTI-FANDOM 0–3] Normalisasi profil ke format fandoms[] — data lama
   (fandom tunggal string) dipindahkan utuh menjadi 1 fandom tanpa kehilangan
   data; maksimal 3 fandom disimpan. player.fandom tetap di-sync sebagai
   fandom utama agar kompatibel dengan tampilan lama. */
if(!Array.isArray(player.fandoms)){
  player.fandoms = player.fandom ? [player.fandom] : [];
  saveJSON(PLAYER_KEY, player);
}
if(player.fandoms.length > 3) player.fandoms = player.fandoms.slice(0, 3);

/* GDA 2027 distrukturisasi sesuai divisi resmi GDA (3 Daesang · 2 Bonsang Divisi 10
   Pemenang · Rookie Artist 2 Pemenang · Most Popular Artist 1 Pemenang). Klaim ronde
   demo dari struktur lama direset (ver 3) agar poin selalu konsisten dengan aturan
   baru: +100 Daesang · +10 Bonsang · +25 Rookie · +50 Most Popular Artist ·
   🔥 +100 Bonus Jackpot Sapu Bersih — hanya 1 kategori 10-Pemenang tersulit per
   acara (GDA 2027: Digital Song Division), syarat 10/10 Benar (maks. +700). */
if(ptsData.claimed.gda2027 && ptsData.claimed.gda2027.ver !== 3){
  delete ptsData.claimed.gda2027;
  saveJSON(PTS_KEY, ptsData);
}
if(predVotes.gda2027 && predVotes.gda2027.top10 !== undefined){
  delete predVotes.gda2027.top10;   /* kategori Fans’ Choice Top 10 lama sudah dihapus */
  saveJSON(PRED_KEY, predVotes);
}

/* Pemain simulasi (klasemen prediksi) — poin HANYA berasal dari fitur
   Prediksi Piala Awards Resmi 2027. dae = tebakan Daesang tepat (tie-breaker).
   Musim 2027 dibuka GDA (Jan 2027); acara lain menyusul setelah nominasi resmi. */
var BOTS = [
  { name: "SeoulSister",  fandom: "ARMY",     dae: 2, pts: { gda2027: 520 } },
  { name: "BlinkAtlas",   fandom: "BLINK",    dae: 2, pts: { gda2027: 450 } },
  { name: "MyAura99",     fandom: "MY",       dae: 2, pts: { gda2027: 440 } },
  { name: "KimiCarat",    fandom: "CARAT",    dae: 2, pts: { gda2027: 420 } },
  { name: "ARMY4LIFE",    fandom: "ARMY",     dae: 1, pts: { gda2027: 410 } },
  { name: "StayHive_08",  fandom: "STAY",     dae: 1, pts: { gda2027: 390 } },
  { name: "MonstiezUp",   fandom: "MONSTIEZ", dae: 1, pts: { gda2027: 380 } },
  { name: "TeumeLine",    fandom: "TEUME",    dae: 1, pts: { gda2027: 360 } },
  { name: "PinkVenomX",   fandom: "BLINK",    dae: 1, pts: { gda2027: 340 } },
  { name: "BunnyHop",     fandom: "BUNNIES",  dae: 1, pts: { gda2027: 330 } },
  { name: "CaratLand_13", fandom: "CARAT",    dae: 1, pts: { gda2027: 310 } },
  { name: "MyWorldAe",    fandom: "MY",       dae: 1, pts: { gda2027: 290 } },
  { name: "S2UHeart",     fandom: "S2U",      dae: 0, pts: { gda2027: 250 } },
  { name: "OnceAgain7",   fandom: "ONCE",     dae: 0, pts: { gda2027: 210 } }
];

/* ---------- DATA ACARA PREDIKSI (Fitur 4 — SATU-SATUNYA penghasil poin) ----------
   MUSIM 2027 — semua acara awards 2026 telah dihapus. Acara pembuka aktif:
   41st Golden Disc Awards (GDA 2027 · 9–10 Jan 2027) memakai divisi resmi GDA
   (Digital Song Division · Album Division · Rookie Artist of the Year) dengan
   nominasi yang terhubung ke data artis/lagu/album di website PulseWave.
   Acara lain (MKMA, SMA, KGMA, MAMA, MMA, AAA) tampil dengan badge
   🔒 Belum Dibuka / Segera Hadir (Menunggu Nominasi Resmi).
   soon = belum dibuka; demo = ronde demo (hasil simulasi) siap diklaim. */
var PRED_EVENTS = [
  { id: "gda2027", name: "41st Golden Disc Awards (GDA 2027)", short: "GDA 2027",
    when: "9–10 Jan 2027", venue: "Gelora Bung Karno, Jakarta", dt: "2027-01-09T17:30:00+07:00",
    demo: true, opener: true,
    note: "Acara Pembuka Musim 2027 · divisi resmi GDA: Song/Album/Artist of the Year (Daesang · 1 Pemenang), Bonsang Digital Song & Album Division (10 Pemenang), Rookie Artist of the Year (2 Pemenang) & Most Popular Artist (1 Pemenang) — nominasi terhubung ke data PulseWave. 🔥 Bonus Jackpot Sapu Bersih +100 dipasangkan HANYA pada kategori tersulit — Bonsang — Digital Song Division (syarat 10/10 Benar); Album Division memakai poin reguler.",
    /* Daesang resmi GDA — masing-masing 1 Pemenang (+100 poin per tebakan tepat) */
    daesang: [
      { id: "dsoty", name: "Song of the Year (Daesang)",
        noms: ["Golden — HUNTR/X", "JUMP — BLACKPINK", "Whiplash — aespa", "DRIP — BABYMONSTER", "MANTRA — JENNIE", "toxic till the end — ROSÉ", "like JENNIE — JENNIE", "POWER — G-DRAGON", "Supernova — aespa", "HOT — LE SSERAFIM"], win: "Golden — HUNTR/X" },
      { id: "daoty", name: "Album of the Year (Daesang)",
        noms: ["Whiplash — aespa", "Get Up — NewJeans", "5-STAR — Stray Kids", "FML — SEVENTEEN", "DRIP — BABYMONSTER", "rosie — ROSÉ", "Ruby — JENNIE", "HOT — LE SSERAFIM", "ARMAGEDDON — aespa", "GOLDEN — HUNTR/X"], win: "Whiplash — aespa" },
      { id: "dartist", name: "Artist of the Year (Daesang)",
        noms: ["BTS", "BLACKPINK", "SEVENTEEN", "Stray Kids", "aespa", "NewJeans", "BABYMONSTER", "LE SSERAFIM", "ROSÉ", "G-DRAGON"], win: "BLACKPINK" }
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
        noms: ["Golden — HUNTR/X", "JUMP — BLACKPINK", "DRIP — BABYMONSTER", "Whiplash — aespa", "Supernova — aespa", "HOT — LE SSERAFIM", "MANTRA — JENNIE", "toxic till the end — ROSÉ", "like JENNIE — JENNIE", "POWER — G-DRAGON", "APT. — ROSÉ", "The Chase — Hearts2Hearts", "BATTER UP — BABYMONSTER", "How Sweet — NewJeans", "rockstar — LISA", "zen — JENNIE", "Soda Pop — Saja Boys", "Your Idol — Saja Boys", "How It's Done — HUNTR/X", "Smart — LE SSERAFIM"],
        wins: ["Golden — HUNTR/X", "JUMP — BLACKPINK", "Whiplash — aespa", "DRIP — BABYMONSTER", "MANTRA — JENNIE", "APT. — ROSÉ", "like JENNIE — JENNIE", "POWER — G-DRAGON", "Supernova — aespa", "toxic till the end — ROSÉ"] },
      { id: "bald", name: "Bonsang — Album Division", multi: 10, ptsEach: 10,
        noms: ["Whiplash — aespa", "ARMAGEDDON — aespa", "Get Up — NewJeans", "5-STAR — Stray Kids", "FML — SEVENTEEN", "DRIP — BABYMONSTER", "rosie — ROSÉ", "Ruby — JENNIE", "HOT — LE SSERAFIM", "GOLDEN — HUNTR/X", "How Sweet — NewJeans", "Supernova — aespa", "CRAVITY — deja-vu", "CHESHIRE — ITZY", "BATTER UP — BABYMONSTER", "The Chase — Hearts2Hearts", "maniac — Stray Kids", "face the sun — SEVENTEEN", "IM HERO — IM ChangKyun", "2024 SG — bigbang"],
        wins: ["Whiplash — aespa", "Get Up — NewJeans", "5-STAR — Stray Kids", "FML — SEVENTEEN", "DRIP — BABYMONSTER", "rosie — ROSÉ", "Ruby — JENNIE", "HOT — LE SSERAFIM", "ARMAGEDDON — aespa", "GOLDEN — HUNTR/X"] }
    ],
    /* Kategori spesial resmi GDA — Rookie Artist of the Year (2 Pemenang, +25 per
       tebakan benar) & Most Popular Artist (1 Pemenang, +50 poin). */
    fixed: [
      { id: "rookie", name: "Rookie Artist of the Year", multi: 2, ptsEach: 25,
        noms: ["Hearts2Hearts", "ILLIT", "BOYNEXTDOOR", "TWS", "MEOVV", "KIKI", "NCT WISH", "RIIZE"], wins: ["Hearts2Hearts", "TWS"] },
      { id: "mpa", name: "Most Popular Artist", pts: 50,
        noms: ["BLACKPINK", "BTS", "aespa", "SEVENTEEN", "Stray Kids", "BABYMONSTER", "NewJeans", "ROSÉ", "JENNIE", "G-DRAGON"], win: "ROSÉ" }
    ]
  },
  { id: "sma2027",  name: "Seoul Music Awards 2027",         short: "SMA 2027",  when: "Jan 2027", venue: "Seoul · jadwal resmi menyusul",  soon: true },
  { id: "mkma2027", name: "Mnet K-POP Music Awards 2027",    short: "MKMA 2027", when: "2027", venue: "Jadwal resmi menyusul",              soon: true },
  { id: "kgma2027", name: "Korea Grand Music Awards 2027",   short: "KGMA 2027", when: "2027", venue: "Jadwal resmi menyusul",              soon: true },
  { id: "mama2027", name: "MAMA Awards 2027",                short: "MAMA 2027", when: "28–29 Nov 2027", venue: "Kyocera Dome, Osaka",      soon: true },
  { id: "mma2027",  name: "Melon Music Awards 2027",         short: "MMA 2027",  when: "Des 2027", venue: "Gocheok Sky Dome, Seoul",        soon: true },
  { id: "aaa2027",  name: "Asia Artist Awards 2027",         short: "AAA 2027",  when: "Des 2027", venue: "Jadwal resmi menyusul",          soon: true }
];
function predEvById(id){
  for(var i = 0; i < PRED_EVENTS.length; i++) if(PRED_EVENTS[i].id === id) return PRED_EVENTS[i];
  return PRED_EVENTS[0];
}

/* ---------- POOL NOMINASI BERSAMA (Fitur 3 & 8) ----------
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
  solof:    ["ROSÉ", "JENNIE", "LISA", "TAEYEON", "KARINA", "IU", "WENDY", "SOLAR", "HYOLYN", "SOMI"],
  solom:    ["G-DRAGON", "JUNG KOOK", "ZICO", "V", "j-hope", "RM", "Agust D", "B.I", "CRUSH", "DEAN"],
  rookf:    ["BABYMONSTER", "Hearts2Hearts", "ILLIT", "KIKI", "MEOVV", "UNIS", "IZNA", "tripleS", "QWER", "Badvillain"],
  rookm:    ["ZEROBASEONE", "BOYNEXTDOOR", "RIIZE", "TWS", "NCT WISH", "POW", "ARrC", "n.SSign", "82MAJOR", "ALL(H)OURS"],
  albums:   ["Whiplash — aespa", "ARMAGEDDON — aespa", "Get Up — NewJeans", "5-STAR — Stray Kids", "FML — SEVENTEEN", "DRIP — BABYMONSTER", "rosie — ROSÉ", "Ruby — JENNIE", "HOT — LE SSERAFIM", "GOLDEN — HUNTR/X"],
  albums20: ["Whiplash — aespa", "ARMAGEDDON — aespa", "Get Up — NewJeans", "5-STAR — Stray Kids", "FML — SEVENTEEN", "DRIP — BABYMONSTER", "rosie — ROSÉ", "Ruby — JENNIE", "HOT — LE SSERAFIM", "GOLDEN — HUNTR/X", "How Sweet — NewJeans", "Supernova — aespa", "CRAVITY — deja-vu", "CHESHIRE — ITZY", "BATTER UP — BABYMONSTER", "The Chase — Hearts2Hearts", "maniac — Stray Kids", "face the sun — SEVENTEEN", "IM HERO — IM ChangKyun", "2024 SG — bigbang"],
  songs:    ["Golden — HUNTR/X", "JUMP — BLACKPINK", "DRIP — BABYMONSTER", "Whiplash — aespa", "Supernova — aespa", "HOT — LE SSERAFIM", "MANTRA — JENNIE", "toxic till the end — ROSÉ", "like JENNIE — JENNIE", "POWER — G-DRAGON"],
  songs20:  ["Golden — HUNTR/X", "JUMP — BLACKPINK", "DRIP — BABYMONSTER", "Whiplash — aespa", "Supernova — aespa", "HOT — LE SSERAFIM", "MANTRA — JENNIE", "toxic till the end — ROSÉ", "like JENNIE — JENNIE", "POWER — G-DRAGON", "APT. — ROSÉ", "The Chase — Hearts2Hearts", "BATTER UP — BABYMONSTER", "How Sweet — NewJeans", "rockstar — LISA", "zen — JENNIE", "Soda Pop — Saja Boys", "Your Idol — Saja Boys", "How It's Done — HUNTR/X", "Smart — LE SSERAFIM"],
  mvs:      ["JUMP — BLACKPINK", "Whiplash — aespa", "DRIP — BABYMONSTER", "MANTRA — JENNIE", "HOT — LE SSERAFIM", "The Chase — Hearts2Hearts", "toxic till the end — ROSÉ", "How Sweet — NewJeans", "APT. — ROSÉ", "rockstar — LISA"],
  collabs:  ["APT. — ROSÉ × Bruno Mars", "My Universe — Coldplay × BTS", "That That — PSY × SUGA of BTS", "TOPLINE — Stray Kids × A$AP Ferg", "SPOT! — ZICO × JENNIE", "Eight — IU × SUGA of BTS", "Chicken Noodle Soup — j-hope × Becky G", "Smoke — Dynamicduo × LEE YOUNG JI", "HOME SWEET HOME — G-DRAGON × TAEYANG", "Love Hangover — JENNIE × Dominic Fike"],
  tours:    ["BLACKPINK WORLD TOUR [BORN PINK]", "Stray Kids World Tour [dominATE]", "SEVENTEEN 'RIGHT HERE' World Tour", "TWICE 'READY TO BE' World Tour", "aespa SYNK : LINE UP", "TREASURE HELLO Tour", "TOMORROW X TOGETHER WORLD TOUR 'ACT : PROMISE'", "ENHYPEN WORLD TOUR 'FATE PLUS'", "ITZY WORLD TOUR 'BORN TO BE'", "G-DRAGON WORLD TOUR 'Übermensch'"],
  bands:    ["DAY6", "Xdinary Heroes", "The Rose", "CNBLUE", "FTISLAND", "N.Flying", "ONEWE", "QWER", "Jaurim", "hyukoh"],
  osts:     ["Golden — HUNTR/X (KPop Demon Hunters)", "Soda Pop — Saja Boys", "Your Idol — Saja Boys", "Love, Maybe — MeloMance", "How It's Done — HUNTR/X", "Takedown — HUNTR/X", "Stay With Me — CHANYEOL & Punch", "Sweet Night — V", "Christmas Tree — V", "Everytime — CHEN & Punch"],
  units:    ["BSS — SEVENTEEN", "3RACHA — Stray Kids", "NCT 127", "NCT Dream", "WayV", "HUNTR/X", "GOT the beat", "DoJaeJung — NCT", "MISAMO", "SuperM"],
  musicians:["IU", "G-DRAGON", "TAEYEON", "ZICO", "RM", "CRUSH", "WENDY", "DEAN", "JUNG KOOK", "SOMI"],
  fandoms:  ["ARMY", "BLINK", "CARAT", "STAY", "TEUME", "MY", "BUNNIES", "MONSTIEZ", "S2U", "ONCE"],
  dancef:   ["Whiplash — aespa", "DRIP — BABYMONSTER", "Supernova — aespa", "HOT — LE SSERAFIM", "How Sweet — NewJeans", "MANTRA — JENNIE", "like JENNIE — JENNIE", "The Chase — Hearts2Hearts", "Golden — HUNTR/X", "CRAZY — LE SSERAFIM"],
  dancem:   ["JUMP — BLACKPINK", "POWER — G-DRAGON", "BATTER UP — BABYMONSTER", "S-Class — Stray Kids", "Super (손오공) — SEVENTEEN", "Bounce — CHANYEOL", "Fog — TOMORROW X TOGETHER", "Kick It — NCT 127", "Gucci — ATEEZ", "HOT —(fever) SEVENTEEN"],
  vocalf:   ["toxic till the end — ROSÉ", "Golden — HUNTR/X", "number one girl — ROSÉ", "Fearless — LE SSERAFIM", "Spicy — aespa", "Welcome to my world — aespa", "IU — Love wins all", "Hold My Hand — TAEYEON", "WENDY — When The Rain Stops", "SOLAR — But I"],
  vocalm:   ["Stand Next To You — JUNG KOOK", "Home — RM", "People — Agust D", "Seven — JUNG KOOK", "Cliche — CRUSH", "Wine — DEAN", "Still Life — BIGBANG", "Untitled, 2014 — G-DRAGON", "Circle — j-hope", "Miss Right — BTS"],
  raps:     ["POWER — G-DRAGON", "3D — JUNG KOOK × Jack Harlow", "Smoke — Dynamicduo × LEE YOUNG JI", "TOPLINE — Stray Kids × A$AP Ferg", "Agust D — Haegeum", "j-hope — NEURON", "RM — Groin", "B.I — Cosmo", "ZICO —SPOT!", "LISA — rockstar"],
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

/* ---------- 6 PERTANYAAN POLLING MINGGUAN (Fitur 1 — otomatis dari Charts) ---------- */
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
WEEK_QS.forEach(function(q){
  q.base = q.opts.map(function(o, i){ return 900 + h32("wk|" + q.id + "|" + i) % 4200; });
});

/* ---------- 6 KATEGORI POLLING BULANAN (Fitur 2 — 100% suara fans) ----------
   Artist of the Month · Song of the Month · MV of the Month ·
   Best Comeback / Concept of the Month · Best Performance of the Month
   · Best Fandom Teamwork — hitung mundur akhir bulan.
   Penampilan hanya dari panggung Acara Besar, Awards & Festival (tanpa music show). */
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
MONTH_QS.forEach(function(q){
  q.base = q.opts.map(function(o, i){ return 1200 + h32("mo|" + q.id + "|" + i) % 5200; });
});

/* ---------- DATA ALBUM (Fitur 5) ---------- */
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
/* Skor komunitas per lagu (demo, konsisten via hash): 3,30–4,90.
   Setelah pengguna menekan Kirim & Konfirmasi Ulasan ✔️ (Fitur 5), rating
   terkonfirmasinya ikut dihitung ke rata-rata komunitas secara resmi —
   bobot 1 ulasan pengguna : 9 ulasan komunitas (1 pengguna = 1 ulasan per album). */
function commAvg(albumId, i){
  var base = 3.3 + (h32(albumId + "#" + i) % 161) / 100;
  var r = rateData[albumId];
  if(r && r.confirmed && r.finalStars && r.finalStars[i]){
    return (base * 9 + r.finalStars[i]) / 10;
  }
  return base;
}
function albumAvg(alb){
  var t = 0;
  for(var i = 0; i < alb.tracks.length; i++) t += commAvg(alb.id, i);
  return t / alb.tracks.length;
}
function albumBest(alb){
  var bi = 0;
  for(var i = 1; i < alb.tracks.length; i++) if(commAvg(alb.id, i) > commAvg(alb.id, bi)) bi = i;
  return bi;
}

/* ---------- DATA SILSILAH (Fitur 6) ---------- */
/* data=true → badge 📊 Data Tersedia (klik → profil artis di artis.html). */
var STAT_ART = { "BTS": 1, "SEVENTEEN": 1, "BLACKPINK": 1, "Stray Kids": 1, "TREASURE": 1, "aespa": 1, "NewJeans": 1, "BABYMONSTER": 1, "Hearts2Hearts": 1, "ROSÉ": 1, "JENNIE": 1, "LISA": 1, "G-DRAGON": 1, "BIGBANG": 1, "CL": 1, "HUNTR/X": 1 };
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
      { name: "Girls’ Generation", gen: 2, debut: 2007, data: false, subs: [{ n: "TAEYEON", data: false }] },
      { name: "SHINee",            gen: 3, debut: 2008, data: false, subs: [] },
      { name: "EXO",               gen: 3, debut: 2012, data: false, subs: [] },
      { name: "Red Velvet",        gen: 3, debut: 2014, data: false, subs: [] },
      { name: "NCT",               gen: 3, debut: 2016, data: false, subs: [{ n: "NCT 127", data: false }, { n: "NCT Dream", data: false }, { n: "WayV", data: false }] },
      { name: "aespa",             gen: 4, debut: 2020, data: true,  subs: [] },
      { name: "RIIZE",             gen: 5, debut: 2023, data: false, subs: [] },
      { name: "Hearts2Hearts",     gen: 5, debut: 2025, data: true,  subs: [] }
    ] },
  { name: "HYBE — dikelompokkan per sub-label", color: "#8B5CF6",
    founded: 2005, founder: "Bang Si-hyuk (BigHit → HYBE, 2021)",
    iconic: ["BTS", "SEVENTEEN", "NewJeans", "LE SSERAFIM"],
    history: "Berawal sebagai BigHit Entertainment (2005) yang nyaris bangkrut, lalu BTS (2013, BigHit Music) meledak menjadi boyband terbesar dunia dan mengubah nama induk menjadi HYBE pada 2021. Arsitektur HYBE unik: multi-label dengan otonomi kreatif — BigHit Music (BTS, TXT), Source Music (LE SSERAFIM), PLEDIS (SEVENTEEN), Belift Lab (ENHYPEN, ILLIT), ADOR (NewJeans), dan KOZ (BOYNEXTDOOR). Ekspansi sub-unit & solo berjalan deras: BSS dari SEVENTEEN, j-hope/RM/V/JUNG KOOK/Agust D dari BTS, hingga unit gabungan antar-label.",
    style: "Gaya musik HYBE menonjolkan storytelling semesta (BTS Universe), lirik personal yang jujur, dan performa rap-vokal seimbang; tiap sub-label punya warna sendiri — dari pop funk NewJeans di ADOR sampai dance-pop presisi SEVENTEEN di PLEDIS.",
    survival: "Asal proyek survival: I-LAND (2020) membentuk ENHYPEN di Belift Lab · R U Next? (2023) melahirkan ILLIT di Belift Lab · PLEDIS memakai “SEVENTEEN TV” pra-debut · ADOR & KOZ menyeleksi via audisi internal. Pengelompokan per sub-label tampil penuh di pohon di bawah.",
    labels: [
      { name: "BigHit Music", groups: [
        { name: "BTS", gen: 3, debut: 2013, data: true, subs: [{ n: "j-hope", data: false }, { n: "RM", data: false }, { n: "V", data: false }, { n: "JUNG KOOK", data: false }, { n: "Agust D", data: false }] },
        { name: "TXT", gen: 4, debut: 2019, data: false, subs: [] } ] },
      { name: "Source Music", groups: [
        { name: "LE SSERAFIM", gen: 4, debut: 2022, data: true, subs: [] } ] },
      { name: "PLEDIS Entertainment", groups: [
        { name: "SEVENTEEN", gen: 3, debut: 2015, data: true, subs: [{ n: "BSS (sub-unit)", data: false }] } ] },
      { name: "Belift Lab", groups: [
        { name: "ENHYPEN", gen: 4, debut: 2020, data: false, subs: [] },
        { name: "ILLIT",   gen: 5, debut: 2024, data: false, subs: [] } ] },
      { name: "ADOR", groups: [
        { name: "NewJeans", gen: 4, debut: 2022, data: true, subs: [] } ] },
      { name: "KOZ Entertainment", groups: [
        { name: "BOYNEXTDOOR", gen: 4, debut: 2023, data: false, subs: [] } ] }
  ] },
  { name: "JYP Entertainment", color: "#F59E0B",
    founded: 1997, founder: "Park Jin-young",
    iconic: ["2PM", "TWICE", "Stray Kids", "ITZY"],
    history: "Berdiri 1997 oleh penyanyi-produser Park Jin-young, JYP meledak lewat god-tier generasi ke-2: Rain, Wonder Girls, 2PM (2008) dan Miss A. TWICE (2015) menjadi girl group nasional Korea-Jepang, disusul gelombang 4th-gen yang produktif — Stray Kids (2018) dan ITZY (2019) — serta NMIXX (2022). Ekspansi sub-unit & solo tetap hidup: 3RACHA (unit produksi Stray Kids), solo member, dan divisi Jepang lewat NiziU.",
    style: "Gaya musik khas “JYP style” — pop natural yang punchy, hook mudah nyanyi, vokal berlapis, dan pesan positif; agensi ini juga terkenal memperhatikan kesehatan & karakter artist saat debut.",
    survival: "Asal proyek survival: Hot Blood (2006) untuk 2PM · SIXTEEN (2015) menentukan line-up TWICE · Stray Kids (2017) membentuk Stray Kids sendiri · Nizi Project (2020) melahirkan NiziU untuk pasar Jepang.",
    groups: [
      { name: "2PM",       gen: 2, debut: 2008, data: false, subs: [] },
      { name: "TWICE",     gen: 3, debut: 2015, data: false, subs: [] },
      { name: "DAY6",      gen: 3, debut: 2015, data: false, subs: [] },
      { name: "Stray Kids",gen: 4, debut: 2018, data: true,  subs: [{ n: "3RACHA (sub-unit)", data: false }] },
      { name: "ITZY",      gen: 4, debut: 2019, data: false, subs: [] },
      { name: "NMIXX",     gen: 4, debut: 2022, data: false, subs: [] }
    ] },
  { name: "Agensi Lainnya (Gen 2 → Gen 5)", color: "#64748B",
    founded: 1995, founder: "jaringan agensi menengah (beragam)",
    iconic: ["IVE", "ATEEZ", "(G)I-DLE", "ZEROBASEONE"],
    history: "Di luar Empat Besar, jaringan agensi menengah tumbuh dari generasi ke-2 (Cube dengan BTOB, 2012; Starship dengan MONSTA X, 2015) hingga generasi ke-4/5 yang sangat kompetitif: (G)I-DLE (Cube, 2018), ATEEZ (KQ, 2019), IVE (Starship, 2021), dan ZEROBASEONE (WAKEONE, 2023) yang dibentuk lewat survival nasional Boys Planet. Pola umumnya sama: produksi fokus satu-dua grup unggulan, lalu ekspansi ke sub-unit dan cabang solo member.",
    style: "Gaya musik beragam mengikuti identitas tiap agensi — dari synth-pop menyala ATEEZ, retro-dance IVE, sampai girl-crush self-produced (G)I-DLE; banyak memakai formula “one take performance” untuk viral.",
    survival: "Asal proyek survival: Boys Planet (2023) → ZEROBASEONE · Produce 101 season berbeda memberi seluruh X1/IZ*ONE era · sebagian besar agensi lain memakai audisi internal & pra-debut trainee.",
    groups: [
      { name: "BTOB",          gen: 2, debut: 2012, data: false, subs: [], agency: "Cube" },
      { name: "MONSTA X",      gen: 3, debut: 2015, data: false, subs: [], agency: "Starship" },
      { name: "(G)I-DLE",      gen: 4, debut: 2018, data: false, subs: [], agency: "Cube" },
      { name: "ATEEZ",         gen: 4, debut: 2019, data: false, subs: [], agency: "KQ" },
      { name: "IVE",           gen: 4, debut: 2021, data: false, subs: [], agency: "Starship" },
      { name: "ZEROBASEONE",   gen: 4, debut: 2023, data: false, subs: [], agency: "WAKEONE" }
    ] }
];

/* ---------- BOBOT PWMA 2027 (Fitur 8) ----------
   4 FORMULA BOBOT ADIL sesuai jenis kategori — terhubung otomatis ke data website:
   d  = Digital Streaming (MelOn + Spotify) ·
   p  = Penjualan Album Fisik (0% untuk kategori khusus lagu/digital) ·
   st = Stage Impact — Penampilan Panggung Acara Besar, Awards & Festival
        (data Stage Chart halaman events.html, TANPA music show mingguan) ·
   tt = TikTok Viral Impact — terhubung ke Kartu 9 (TikTok Fandom & Dance
        Challenge): kandidat yang ada di daftar viral TikTok dapat bonus raw ·
   f  = Fan Voting — terhubung ke Kartu 3 (Polling Tahunan 2027): kandidat yang
        kamu voting di polling tahunan mendapat +3 raw per kategori terkonfirmasi. */
var PWM_W = {
  umum:  { d: 0.30, p: 0.20, st: 0.20, tt: 0.15, f: 0.15, lbl: "Formula 1 · Umum" },
  album: { d: 0.25, p: 0.40, st: 0.10, tt: 0.05, f: 0.20, lbl: "Formula 2 · Album" },
  song:  { d: 0.50, p: 0.00, st: 0.15, tt: 0.20, f: 0.15, lbl: "Formula 3 · Lagu (Fisik 0%)" },
  stage: { d: 0.10, p: 0.05, st: 0.50, tt: 0.20, f: 0.15, lbl: "Formula 4 · Panggung" }
};
function PWM_W_GET(cat){ return PWM_W[cat.w] || PWM_W.umum; }
/* TikTok viral impact: kandidat yang cocok dengan daftar Top TikTok (Kartu 9)
   mendapat bonus raw sesuai jumlah video kreasinya (maks +12). */
function ttImpactBonus(name){
  var s = TIKTOK_EMBED.songs, i;
  for(i = 0; i < s.length; i++){
    if(name.indexOf(s[i].title) >= 0){
      return Math.min(12, Math.round(s[i].videos / 40000));   /* 482,5 rb → +12 */
    }
  }
  return 0;
}
/* Skor objektif PWMA — satu fungsi kanonik (raw 0–99 per komponen, Total 0,00–100,00) */
function pwmScores(cat){
  var w = PWM_W_GET(cat);
  var pool = POOL[cat.pool] || POOL.all;
  var conf = yearCatVote(cat);                               /* Fan Voting dari Kartu 3 */
  var rows = pool.map(function(name, i){
    var s = h32(cat.id + "|" + name);
    var base = 50 + (s % 50);                                /* 50–99 */
    function comp(k){
      var j = ((s >> (k * 4)) & 15) - 8;                     /* −8..+7 */
      return Math.max(15, Math.min(99, base + j));
    }
    var d = comp(1), p = comp(2), st = comp(3), f = comp(5);
    var tt = Math.min(99, comp(4) + ttImpactBonus(name));    /* TikTok Viral Impact */
    if(conf.indexOf(i) >= 0) f = Math.min(99, f + 3);        /* efek voting Kartu 3 */
    var total = d * w.d + p * w.p + st * w.st + tt * w.tt + f * w.f;
    return { name: name, i: i, d: d, p: p, st: st, tt: tt, f: f, voted: conf.indexOf(i) >= 0, total: total };
  });
  rows.sort(function(a, b){ return b.total - a.total; });
  return { rows: rows, w: w };
}

/* ---------- STATUS POIN PEMAIN (bar real-time) ----------
   ATURAN POIN RESMI MUSIM 2027: HANYA Prediksi Piala Awards Resmi 2027
   (Kartu 4) yang menghasilkan poin klasemen. Semua polling (Mingguan,
   Bulanan, Tahunan) maupun ulasan komunitas murni menghitung suara
   (+1 suara per pengguna) tanpa menambah poin — dan tidak ada klasemen
   poin di dalam halaman polling. */
function userPredPts(){
  var t = 0, c = ptsData.claimed, k;
  for(k in c) t += (c[k] && c[k].pts) || 0;
  return t;
}
function userTotal(){ return userPredPts(); }
function userRank(){
  var rows = sortPlayers(playerRows()), r = 1, i;
  for(i = 0; i < rows.length; i++) if(rows[i].me){ r = i + 1; break; }
  return r;
}
function userLast(){
  var best = null, c = ptsData.claimed, k;
  for(k in c) if(c[k] && (!best || c[k].ts > best.ts)) best = { pts: c[k].pts, ts: c[k].ts, src: "pred" };
  return best;
}
function userLastEvent(){
  var best = null, bestTs = -1, c = ptsData.claimed;
  for(var k in c) if(c[k] && c[k].ts > bestTs){ bestTs = c[k].ts; best = k; }
  return best;
}
function userDae(){
  var d = 0, c = ptsData.claimed;
  for(var k in c) d += (c[k] && c[k].dae) || 0;
  return d;
}
function sumPts(o){ var t = 0; for(var k in o) t += o[k] || 0; return t; }

/* Awal periode untuk filter klasemen: Senin pekan ini & tanggal 1 bulan ini */
function weekStartTime(){
  var d = new Date(), day = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - day).getTime();
}
function monthStartTime(){
  var d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

/* Riwayat poin pemain simulasi — HANYA prediksi awards (Musim 2027 dibuka GDA). */
function botPredTs(name, ev){
  if(ev === "gda2027") return Date.now() - (1 + h32(name + "|ts|" + ev) % 20) * 86400000;
  return Date.now() - (1 + h32(name + "|tsb|" + ev) % 38) * 86400000;
}
function botEntries(b){
  var out = [], ev;
  for(ev in b.pts){
    if(!b.pts[ev]) continue;
    out.push({ src: "pred", ev: ev, pts: b.pts[ev], ts: botPredTs(b.name, ev) });
  }
  return out;
}
function playerRows(){
  var rows = BOTS.map(function(b){
    var entries = botEntries(b), pred = 0, per = {}, i;
    for(i = 0; i < entries.length; i++){ pred += entries[i].pts; per[entries[i].ev] = entries[i].pts; }
    return { name: b.name, fandom: b.fandom, fanList: [b.fandom], dae: b.dae, entries: entries, predPts: pred, perEvent: per, pts: pred, me: false };
  });
  var claimed = ptsData.claimed, entries = [], k;
  for(k in claimed) if(claimed[k]) entries.push({ src: "pred", ev: k, pts: claimed[k].pts, ts: claimed[k].ts, dae: claimed[k].dae || 0 });
  var pred = 0, per = {};
  entries.forEach(function(en){ pred += en.pts; per[en.ev] = en.pts; });
  rows.push({ name: player.username || "Tamu", fandom: fandomsOf()[0] || "", fanList: fandomsOf(), dae: userDae(), entries: entries, predPts: pred, perEvent: per, pts: pred, me: true });
  return rows;
}
function sortPlayers(rows){
  return rows.slice().sort(function(a, b){
    if(b.pts !== a.pts) return b.pts - a.pts;
    if(b.dae !== a.dae) return b.dae - a.dae;
    return a.name < b.name ? -1 : 1;
  });
}
function refreshPlayerBar(){
  var last = userLast(), lastEv = userLastEvent();
  var elLast = document.getElementById("pbLastPts");
  var elTot  = document.getElementById("pbTotalPts");
  var elRank = document.getElementById("pbRank");
  var elAva  = document.getElementById("pbAvatar");
  if(elLast){
    elLast.textContent = last ? fmtID(last.pts) : "0";
    elLast.title = lastEv ? predEvById(lastEv).name : "Belum ada poin yang diklaim";
  }
  if(elTot) elTot.textContent = fmtID(userTotal());
  if(elRank){
    var rows = sortPlayers(playerRows()), rank = 1;
    for(var i = 0; i < rows.length; i++) if(rows[i].me){ rank = i + 1; break; }
    elRank.textContent = "#" + rank;
    elRank.title = "Dari " + rows.length + " pemain · tie-breaker: tebakan Daesang terbanyak";
  }
  if(elAva) elAva.textContent = fandomsOf().length ? fandomsOf()[0].charAt(0) : "🎧";
  /* sinkronkan lencana mini pojok atas — satu baris rapi:
     "🎵 Nama · Fandom · 123 pts" (Tanpa Fandom sebelum profil disimpan) */
  var mName = document.getElementById("pbmName");
  var mFan  = document.getElementById("pbmFandom");
  var mPts  = document.getElementById("pbmPts");
  var mAva  = document.getElementById("pbmAvatar");
  if(mName) mName.textContent = player.username || "Tamu";
  /* [MULTI-FANDOM] daftar fandom pilihan rapi di lencana — 🎵 Chiku · TEUME · MY · 0 pts */
  if(mFan)  mFan.textContent = fandomsLabel();
  if(mAva)  mAva.textContent = fandomsOf().length ? fandomsOf()[0].charAt(0) : "🎧";
  if(mPts){
    mPts.textContent = fmtID(userTotal()) + " pts";
    mPts.title = "Peringkat #" + userRank() + " dari " + sortPlayers(playerRows()).length + " pemain";
  }
}



/* =====================================================
   RENDERER TAMPILAN DETAIL + WIRING (dilanjutkan)
===================================================== */
var elSecGrid   = document.getElementById("fdGridSection");
var elSecDetail = document.getElementById("fdDetailSection");
var elDetail    = document.getElementById("fdDetail");
var elStatusSec = document.getElementById("fdStatusSection");   /* bar pemain — disembunyikan saat detail terbuka */
var elMiniBadge = document.getElementById("pbMini");            /* lencana mini pojok atas */
var curFeat     = null;

/* Tombol ← Kembali tampil di Navbar (pojok kiri atas, sebelah logo):
   saat detail fitur terbuka → "Kembali ke Menu Fandom". */
function openFeat(id){
  curFeat = id;
  elSecGrid.hidden = true;
  elSecDetail.hidden = false;
  if(elStatusSec) elStatusSec.hidden = true;    /* layar detail lebih bersih & lega */
  if(elMiniBadge) elMiniBadge.hidden = false;   /* lencana nama kecil di pojok atas */
  if(id === "week")    renderWeek();
  if(id === "month")   renderMonth();
  if(id === "year")    renderYear();
  if(id === "predict") renderPredict();
  if(id === "board")   renderBoard();
  if(id === "album")   renderAlbum();
  if(id === "tree")    renderTree();
  if(id === "pwma")    renderPWMA();
  if(id === "tiktok")  renderTikTok();
  setNavBack("← Kembali ke Menu Fandom", closeFeat);
  elSecDetail.scrollIntoView({ behavior: "smooth", block: "start" });
}
function closeFeat(){
  curFeat = null;
  elSecDetail.hidden = true;
  elSecGrid.hidden = false;
  if(elStatusSec) elStatusSec.hidden = false;
  if(elMiniBadge) elMiniBadge.hidden = true;
  if(ttChart){ ttChart.destroy(); ttChart = null; }   /* grafik tren TikTok ikut ditutup */
  elDetail.innerHTML = "";
  clearNavBack();
  elSecGrid.scrollIntoView({ behavior: "smooth", block: "start" });
}
document.addEventListener("keydown", function(e){
  if(e.key === "Escape" && !elSecDetail.hidden) closeFeat();
});

/* Kartu grid → detail (klik + keyboard) */
document.querySelectorAll(".fd-card").forEach(function(card, i){
  card.style.animationDelay = (i * 60) + "ms";
  card.addEventListener("click", function(){ openFeat(card.dataset.feat); });
  card.addEventListener("keydown", function(e){
    if(e.key === "Enter" || e.key === " "){ e.preventDefault(); openFeat(card.dataset.feat); }
  });
});

/* ---------- FITUR 1: POLLING MINGGUAN (100% suara fans — tanpa poin klasemen)
   Pilih → konfirmasi ✔️ → tetap bisa diubah · peringkat otomatis #1 ke terakhir
   · Tabel Pemenang & Arsip 1 Tahun (Mingguan) di bagian bawah. ---------- */
var wkDraft = {};    /* { qid: idx } pilihan sementara (belum dikonfirmasi) */
var wkEditing = {};  /* { qid: true } mode ubah setelah konfirmasi */
function wkState(q){
  var conf = weekVotes[q.id] !== undefined;
  var draft = wkDraft[q.id];
  return { conf: conf, editing: !!wkEditing[q.id], draft: (draft !== undefined ? draft : (conf ? weekVotes[q.id] : null)) };
}
function renderWeek(){
  var answered = WEEK_QS.filter(function(q){ return weekVotes[q.id] !== undefined; }).length;
  elDetail.innerHTML =
    '<h2 class="fd-h">🗳️ Polling Fandom Mingguan</h2>' +
    '<span class="fd-sub">6 pertanyaan otomatis dari data Charts mingguan — 3 kategori Lagu/MV dan 3 kategori Artis. Kandidat diurutkan otomatis dari suara terbanyak (#1) ke terendah dengan lencana <b>👑 #1 Memimpin</b>. Alur anti salah-pencet: klik pilihan → status <b>◉ pilihan sementara</b> → tekan <b>Konfirmasi Pilihan ✔️</b> untuk mengunci suara (sistem adil <b>1 perangkat = 1 suara</b>; suara kandidat lama otomatis −1 saat kamu mengganti). Murni 100% suara fans — <b>tanpa poin klasemen</b>, dan pilihan tetap bisa diubah selama masa voting dibuka.</span>' +
    '<div class="fd-chiprow">' +
      '<span class="fd-chip">📅 Periode: minggu ini</span>' +
      '<span class="fd-chip">🔁 Pilihan otomatis dari Top Charts</span>' +
      '<span class="fd-chip hot">✔️ Konfirmasi dulu, baru terkunci</span>' +
      '<span class="fd-chip">💙 Murni suara · tanpa poin</span>' +
      focusChipHTML() +
      '<span class="fd-chip ok" id="wkChip">' + answered + '/6 pertanyaan terjawab</span>' +
    '</div>' +
    '<div class="fd-block" id="wkList"></div>' +
    '<div class="fd-block" id="wkWinners"></div>';
  paintWeek();
}
var WK_BOOST = 1;     /* 💜 +1 suara per pengguna (1 perangkat = 1 suara) saat pilihan terkonfirmasi */
function paintWeek(){
  var list = document.getElementById("wkList");
  var html = "";
  WEEK_QS.forEach(function(q, qi){
    if(fdFocusOnly && !pwQHasFocus(q)) return;
    var st = wkState(q);
    var votes = q.opts.map(function(o, i){ return q.base[i] + (weekVotes[q.id] === i ? WK_BOOST : 0); });
    var total = 0;
    votes.forEach(function(v){ total += v; });
    /* peringkat otomatis: urut suara terbanyak → terendah (tie: urut asli) */
    var order = votes.map(function(v, i){ return i; }).sort(function(a, b){ return votes[b] - votes[a] || a - b; });
    var locked = st.conf && !st.editing;
    var status = locked ? '<span class="fd-chip ok">✅ Terkonfirmasi</span>'
              : (st.draft !== null ? '<span class="fd-chip hot">◉ Pilihan sementara</span>'
              : '<span class="fd-chip">Belum memilih</span>');
    html += '<div class="fpq' + (locked ? " done" : "") + '">' +
      '<div class="fpq-head"><span class="fpq-q">' + (WEEK_QS.indexOf(q) + 1) + '. ' + esc(q.q) + '</span><span class="fpq-tag">' + esc(q.group) + '</span>' + status + '</div>' +
      '<div class="fp-opts">';
    var wkMaxV = votes[order[0]] || 1;
    order.forEach(function(i, pos){
      var o = q.opts[i];
      var rank = pos + 1;
      var mine = st.draft === i;
      var boosted = weekVotes[q.id] === i;
      var mk = (mine && !locked) ? "◉" : ((locked && weekVotes[q.id] === i) ? "✅" : (mine ? "✅" : "○"));
      /* [UNIFY] kartu nominasi seragam — tata letak sama dengan kartu Prediksi Awards */
      html += nomCardUni({ act: "wk", qid: q.id, i: i, rank: rank, name: o.n, sub: o.a,
        votes: votes[i], total: total, maxV: wkMaxV,
        sel: mine || mk === "✅", dis: locked, locked: locked, boosted: boosted, mark: mk });
    });
    html += '</div>';
    /* bar konfirmasi per pertanyaan */
    html += '<div class="y-confirmbar">';
    if(locked){
      html += '<span class="pe-msg ok">✅ Suaramu terkunci: <b>' + esc(q.opts[weekVotes[q.id]].n) + '</b> — ingin ganti? Tekan Ubah Pilihan.</span>' +
        '<button class="btn-pb ghost" data-act="wkedit" data-q="' + q.id + '">Ubah Pilihan</button>';
    } else {
      html += '<span class="pe-msg">' + (st.draft !== null
        ? '◉ Pilihan sementara: <b>' + esc(q.opts[st.draft].n) + '</b> — kunci dengan tombol di samping agar tidak salah pencet.'
        : 'Klik salah satu pilihan di atas untuk mulai memilih.') + '</span>' +
        '<button class="btn-pb" data-act="wkconfirm" data-q="' + q.id + '"' + (st.draft === null ? " disabled" : "") + '>Konfirmasi Pilihan ✔️</button>';
    }
    html += '</div></div>';
  });
  if(!html) html = '<div class="fd-empty">⭐ Tidak ada kategori yang memuat <b>' + esc(focusArtistName() || "artis fokus") + '</b> — matikan filter ⭐ Artis Fokus Saya untuk melihat semua kategori.</div>';
  list.innerHTML = html;
  var answered = WEEK_QS.filter(function(q){ return weekVotes[q.id] !== undefined; }).length;
  var chip = document.getElementById("wkChip");
  if(chip) chip.textContent = answered + "/6 pertanyaan terjawab";
  paintWeekWinners();
}
function wkPick(qid, i){
  var q = null;
  WEEK_QS.forEach(function(x){ if(x.id === qid) q = x; });
  if(!q) return;
  var locked = weekVotes[qid] !== undefined && !wkEditing[qid];
  if(locked){ fdToast("Suara sudah terkunci — tekan tombol Ubah Pilihan dulu untuk mengganti.", "info"); return; }
  wkDraft[qid] = i;
  paintWeek();
}
function wkConfirm(qid){
  if(wkDraft[qid] === undefined) return;
  var q = null;
  WEEK_QS.forEach(function(x){ if(x.id === qid) q = x; });
  weekVotes[qid] = wkDraft[qid];
  saveJSON(WEEK_KEY, weekVotes);
  delete wkDraft[qid];
  delete wkEditing[qid];
  fdToast("✅ Suara “" + (q ? q.q : qid) + "” terkonfirmasi — 💜 +1 suara untuk kandidat pilihanmu (1 perangkat = 1 suara), peringkat dihitung ulang otomatis. Polling murni 100% suara fans — tanpa poin klasemen.", "ok");
  paintWeek();
}
function wkEdit(qid){
  if(weekVotes[qid] === undefined) return;
  wkDraft[qid] = weekVotes[qid];
  wkEditing[qid] = true;
  paintWeek();
}

/* ---------- TABEL PEMENANG & ARSIP (Mingguan · Bulanan · Tahunan) ----------
   Semua hasil arsip deterministik dari hash (tanpa efek suara pengguna) —
   pemenang minggu/bulan berjalan mengikuti tally live termasuk +1 suaramu. */
function wkWinnerAt(q, weekAgo){
  var votes = q.opts.map(function(o, i){
    return q.base[i] - ((weekAgo * 37 + i * 11 + h32(q.id + "|wk" + weekAgo)) % 23) + (weekAgo === 0 && weekVotes[q.id] === i ? WK_BOOST : 0);
  });
  var bi = 0;
  votes.forEach(function(v, i){ if(v > votes[bi]) bi = i; });
  return { o: q.opts[bi], votes: votes[bi] };
}
function wkMondayLabel(weekAgo){
  var d = new Date(), day = (d.getDay() + 6) % 7;
  var m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day - weekAgo * 7);
  return m.getDate() + " " + MONTHS[m.getMonth()];
}
function winnersGridHTML(rows){
  var html = '<div class="win-grid">';
  rows.forEach(function(r){
    html += '<div class="win-row"><span class="win-k">' + esc(r.k) + '</span><span class="win-v">🏆 ' + esc(r.v) + '</span></div>';
  });
  return html + '</div>';
}
/* [OPT GRAND LAUNCH 2027] Tabel pemenang mingguan dirender LAZY:
   · shell (kartu status musim + judul + toggle) hanya dibangun sekali per fitur
     terbuka — dipilih/konfirmasi suara TIDAK memicu render ulang arsip;
   · tabel arsip 52 minggu (312 sel, konten deterministik — tidak berubah oleh
     suara) hanya dirender saat pertama kali dibuka, lalu dipakai ulang;
   · bagian live (6 baris) tetap diperbarui setiap suara masuk. */
var wkArchiveOpen = false, wkArchiveBuilt = false;
function paintWeekWinners(){
  var box = document.getElementById("wkWinners");
  if(!box) return;
  if(!box.dataset.shell){
    box.innerHTML = fdSeasonCard("mingguan") +
      '<div class="fd-block-h">🥇 Tabel Pemenang Minggu Ini (live)</div><div id="wkLive"></div>' +
      '<div class="fd-block-h arc-head">🗂️ Arsip Pemenang 1 Tahun (Mingguan)' +
      '<button type="button" class="arc-toggle" data-act="wkarc">' + (wkArchiveOpen ? "📂 Tutup Arsip" : "📁 Tampilkan Arsip 52 Minggu") + '</button></div>' +
      '<div id="wkArcBox"' + (wkArchiveOpen ? "" : " hidden") + '></div>';
    box.dataset.shell = "1";
    wkArchiveBuilt = false;
  }
  var liveEl = document.getElementById("wkLive");
  if(liveEl){
    var live = WEEK_QS.map(function(q){
      var l = wkWinnerAt(q, 0);
      return { k: q.q, v: l.o.n + " — " + l.o.a + " (" + fmtID(l.votes) + " suara)" };
    });
    liveEl.innerHTML = winnersGridHTML(live);
  }
  var arcBtn = box.querySelector(".arc-toggle");
  if(arcBtn) arcBtn.textContent = wkArchiveOpen ? "📂 Tutup Arsip" : "📁 Tampilkan Arsip 52 Minggu";
  var arcBox = document.getElementById("wkArcBox");
  if(arcBox){
    if(wkArchiveOpen){
      if(!wkArchiveBuilt){
        var tbl = '<div class="win-tbl-wrap"><table class="win-tbl"><thead><tr><th>Minggu</th>';
        WEEK_QS.forEach(function(q, i){ tbl += '<th>' + esc(q.q.replace(" Minggu Ini?", "").replace("Paling ", "")) + '</th>'; });
        tbl += '</tr></thead><tbody>';
        for(var w = 1; w <= 52; w++){
          tbl += '<tr><td class="win-wk">' + wkMondayLabel(w) + '</td>';
          WEEK_QS.forEach(function(q){ tbl += '<td>' + esc(wkWinnerAt(q, w).o.n) + '</td>'; });
          tbl += '</tr>';
        }
        tbl += '</tbody></table><span class="win-note">📅 Arsip 52 minggu terakhir · tanggal = awal minggu (Senin) · pemenang berdasarkan tally minggu tersebut.</span></div>';
        arcBox.innerHTML = tbl;
        wkArchiveBuilt = true;
      }
      arcBox.hidden = false;
    } else {
      arcBox.hidden = true;
    }
  }
}

/* ---------- FITUR 2: POLLING BULANAN (100% suara fans — tanpa poin klasemen)
   6 kategori: Artist of the Month · Song of the Month · MV of the Month ·
   Best Comeback / Concept of the Month · Best Performance of the Month ·
   Best Fandom Teamwork. Hitung mundur akhir bulan + Tabel Pemenang & Arsip
   1 Tahun (Bulanan). Voting ditutup otomatis akhir bulan. */
var moDraft = {};    /* { qid: idx } pilihan sementara */
var moEditing = {};  /* { qid: true } mode ubah setelah konfirmasi */
var MO_BOOST = 1;    /* 💜 +1 suara per pengguna (1 perangkat = 1 suara) */
function moEndOfMonth(){
  var d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).getTime();
}
function moCountdownTxt(){
  var end = moEndOfMonth(), diff = end - Date.now();
  if(diff <= 0) return "🔒 Voting bulanan telah ditutup";
  var days = Math.floor(diff / 86400000);
  var hrs = Math.floor((diff % 86400000) / 3600000);
  var dEnd = new Date(end);
  var s = dEnd.getDate() + " " + MONTHS[dEnd.getMonth()] + " " + dEnd.getFullYear() + " 23.59";
  if(days > 0) return "⏳ Tutup " + s + " — " + days + " hari " + hrs + " jam lagi";
  return "⏳ Tutup " + s + " — " + hrs + " jam lagi";
}
function moClosed(){ return Date.now() > moEndOfMonth(); }
function moState(q){
  var conf = monthVotes[q.id] !== undefined;
  var draft = moDraft[q.id];
  return { conf: conf, editing: !!moEditing[q.id], draft: (draft !== undefined ? draft : (conf ? monthVotes[q.id] : null)) };
}
function renderMonth(){
  var answered = MONTH_QS.filter(function(q){ return monthVotes[q.id] !== undefined; }).length;
  elDetail.innerHTML =
    '<h2 class="fd-h">📅 Polling Fandom Bulanan</h2>' +
    '<span class="fd-sub">Enam kategori bulanan: <b>Artist of the Month</b>, <b>Song of the Month</b>, <b>MV of the Month</b>, <b>Best Comeback / Concept of the Month</b>, <b>Best Performance of the Month</b> (dari panggung Acara Besar, Awards &amp; Festival — tanpa music show), dan <b>Best Fandom Teamwork</b>. Kandidat diurutkan otomatis dari suara terbanyak (#1) ke terendah dengan lencana <b>👑 #1 Memimpin</b>. Alur: klik pilihan → <b>◉ pilihan sementara</b> → <b>Konfirmasi Pilihan ✔️</b> (1 perangkat = 1 suara). Murni 100% suara fans — <b>tanpa poin klasemen</b>. Voting ditutup otomatis akhir bulan dan pilihan tetap bisa diubah sampai saat itu.</span>' +
    '<div class="fd-chiprow">' +
      '<span class="fd-chip" id="moCount">' + moCountdownTxt() + '</span>' +
      '<span class="fd-chip hot">✔️ Konfirmasi dulu, baru terkunci</span>' +
      '<span class="fd-chip">💙 Murni suara · tanpa poin</span>' +
      focusChipHTML() +
      '<span class="fd-chip ok" id="moChip">' + answered + '/6 kategori terjawab</span>' +
    '</div>' +
    '<div class="fd-block" id="moList"></div>' +
    '<div class="fd-block" id="moWinners"></div>';
  paintMonth();
}
function paintMonth(){
  var list = document.getElementById("moList");
  var closed = moClosed();
  var html = "";
  MONTH_QS.forEach(function(q, qi){
    if(fdFocusOnly && !pwQHasFocus(q)) return;
    var st = moState(q);
    var votes = q.opts.map(function(o, i){ return q.base[i] + (monthVotes[q.id] === i ? MO_BOOST : 0); });
    var total = 0;
    votes.forEach(function(v){ total += v; });
    var order = votes.map(function(v, i){ return i; }).sort(function(a, b){ return votes[b] - votes[a] || a - b; });
    var locked = st.conf && !st.editing;
    var status = closed ? '<span class="fd-chip">🔒 Ditutup</span>'
              : locked ? '<span class="fd-chip ok">✅ Terkonfirmasi</span>'
              : (st.draft !== null ? '<span class="fd-chip hot">◉ Pilihan sementara</span>'
              : '<span class="fd-chip">Belum memilih</span>');
    html += '<div class="fpq' + (locked ? " done" : "") + '">' +
      '<div class="fpq-head"><span class="fpq-q">' + (MONTH_QS.indexOf(q) + 1) + '. ' + esc(q.q) + '</span><span class="fpq-tag">' + esc(q.group) + '</span>' + status + '</div>' +
      '<div class="fp-opts">';
    var moMaxV = votes[order[0]] || 1;
    order.forEach(function(i, pos){
      var o = q.opts[i];
      var rank = pos + 1;
      var mine = st.draft === i;
      var boosted = monthVotes[q.id] === i;
      var mk = (mine && !locked && !closed) ? "◉" : ((locked && monthVotes[q.id] === i) ? "✅" : (mine ? "✅" : "○"));
      /* [UNIFY] kartu nominasi seragam — tata letak sama dengan kartu Prediksi Awards */
      html += nomCardUni({ act: "mo", qid: q.id, i: i, rank: rank, name: o.n, sub: o.a,
        votes: votes[i], total: total, maxV: moMaxV,
        sel: mine || mk === "✅", dis: locked || closed, locked: locked || closed, boosted: boosted, mark: mk });
    });
    html += '</div>';
    html += '<div class="y-confirmbar">';
    if(closed){
      html += '<span class="pe-msg">🔒 Voting bulanan sudah ditutup — pilihanmu tampil sebagai rekap. Bulan depan buka lagi, ya!</span>';
    } else if(locked){
      html += '<span class="pe-msg ok">✅ Suaramu terkunci: <b>' + esc(q.opts[monthVotes[q.id]].n) + '</b> — ingin ganti? Tekan Ubah Pilihan.</span>' +
        '<button class="btn-pb ghost" data-act="moedit" data-q="' + q.id + '">Ubah Pilihan</button>';
    } else {
      html += '<span class="pe-msg">' + (st.draft !== null
        ? '◉ Pilihan sementara: <b>' + esc(q.opts[st.draft].n) + '</b> — kunci dengan tombol di samping agar suaramu resmi terhitung.'
        : 'Klik salah satu pilihan di atas untuk mulai memilih.') + '</span>' +
        '<button class="btn-pb" data-act="moconfirm" data-q="' + q.id + '"' + (st.draft === null ? " disabled" : "") + '>Konfirmasi Pilihan ✔️</button>';
    }
    html += '</div></div>';
  });
  if(!html) html = '<div class="fd-empty">⭐ Tidak ada kategori yang memuat <b>' + esc(focusArtistName() || "artis fokus") + '</b> — matikan filter ⭐ Artis Fokus Saya untuk melihat semua kategori.</div>';
  list.innerHTML = html;
  var answered = MONTH_QS.filter(function(q){ return monthVotes[q.id] !== undefined; }).length;
  var chip = document.getElementById("moChip");
  if(chip) chip.textContent = answered + "/6 kategori terjawab";
  var cd = document.getElementById("moCount");
  if(cd) cd.textContent = moCountdownTxt();
  paintMonthWinners();
}
function moPick(qid, i){
  var q = null;
  MONTH_QS.forEach(function(x){ if(x.id === qid) q = x; });
  if(!q || moClosed()) return;
  var locked = monthVotes[qid] !== undefined && !moEditing[qid];
  if(locked){ fdToast("Suara sudah terkunci — tekan tombol Ubah Pilihan dulu untuk mengganti.", "info"); return; }
  moDraft[qid] = i;
  paintMonth();
}
function moConfirm(qid){
  if(moDraft[qid] === undefined || moClosed()) return;
  var q = null;
  MONTH_QS.forEach(function(x){ if(x.id === qid) q = x; });
  monthVotes[qid] = moDraft[qid];
  saveJSON(MONTH_KEY, monthVotes);
  delete moDraft[qid];
  delete moEditing[qid];
  fdToast("✅ Suara “" + (q ? q.q : qid) + "” terkonfirmasi — 💜 +1 suara untuk kandidat pilihanmu, peringkat dihitung ulang otomatis. Polling murni 100% suara fans — tanpa poin klasemen.", "ok");
  paintMonth();
}
function moEdit(qid){
  if(monthVotes[qid] === undefined) return;
  moDraft[qid] = monthVotes[qid];
  moEditing[qid] = true;
  paintMonth();
}
/* ---------- Tabel Pemenang Bulan Ini & Arsip 1 Tahun (Bulanan) ---------- */
function moWinnerAt(q, monthAgo){
  var votes = q.opts.map(function(o, i){
    return q.base[i] - ((monthAgo * 53 + i * 17 + h32(q.id + "|mo" + monthAgo)) % 31) + (monthAgo === 0 && monthVotes[q.id] === i ? MO_BOOST : 0);
  });
  var bi = 0;
  votes.forEach(function(v, i){ if(v > votes[bi]) bi = i; });
  return q.opts[bi];
}
function moLabel(monthAgo){
  var d = new Date();
  var m = new Date(d.getFullYear(), d.getMonth() - monthAgo, 1);
  return MONTHS[m.getMonth()] + " " + m.getFullYear();
}
/* [OPT GRAND LAUNCH 2027] Tabel pemenang bulanan dirender LAZY (pola sama
   dengan arsip mingguan): shell + kartu status musim sekali bangun, arsip
   12 bulan dirender saat pertama dibuka, bagian live selalu segar. */
var moArchiveOpen = false, moArchiveBuilt = false;
function paintMonthWinners(){
  var box = document.getElementById("moWinners");
  if(!box) return;
  if(!box.dataset.shell){
    box.innerHTML = fdSeasonCard("bulanan") +
      '<div class="fd-block-h">🥇 Tabel Pemenang Bulan Ini (live)</div><div id="moLive"></div>' +
      '<div class="fd-block-h arc-head">🗂️ Arsip Pemenang 1 Tahun (Bulanan)' +
      '<button type="button" class="arc-toggle" data-act="moarc">' + (moArchiveOpen ? "📂 Tutup Arsip" : "📁 Tampilkan Arsip 12 Bulan") + '</button></div>' +
      '<div id="moArcBox"' + (moArchiveOpen ? "" : " hidden") + '></div>';
    box.dataset.shell = "1";
    moArchiveBuilt = false;
  }
  var liveEl = document.getElementById("moLive");
  if(liveEl){
    var live = MONTH_QS.map(function(q){
      var l = moWinnerAt(q, 0);
      return { k: q.q, v: l.n + " — " + l.a };
    });
    liveEl.innerHTML = winnersGridHTML(live);
  }
  var arcBtn = box.querySelector(".arc-toggle");
  if(arcBtn) arcBtn.textContent = moArchiveOpen ? "📂 Tutup Arsip" : "📁 Tampilkan Arsip 12 Bulan";
  var arcBox = document.getElementById("moArcBox");
  if(arcBox){
    if(moArchiveOpen){
      if(!moArchiveBuilt){
        var tbl = '<div class="win-tbl-wrap"><table class="win-tbl"><thead><tr><th>Bulan</th>';
        MONTH_QS.forEach(function(q){
          tbl += '<th>' + esc(q.q.replace(" of the Month?", "").replace("Best ", "").replace("?", "")) + '</th>';
        });
        tbl += '</tr></thead><tbody>';
        for(var m = 1; m <= 12; m++){
          tbl += '<tr><td class="win-wk">' + moLabel(m) + '</td>';
          MONTH_QS.forEach(function(q){ tbl += '<td>' + esc(moWinnerAt(q, m).n) + '</td>'; });
          tbl += '</tr>';
        }
        tbl += '</tbody></table><span class="win-note">📅 Arsip 12 bulan terakhir · pemenang bulanan berdasarkan tally bulan tersebut.</span></div>';
        arcBox.innerHTML = tbl;
        moArchiveBuilt = true;
      }
      arcBox.hidden = false;
    } else {
      arcBox.hidden = true;
    }
  }
}
/* hitung mundur akhir bulan diperbarui otomatis tiap menit selama halaman terbuka */
setInterval(function(){
  var cd = document.getElementById("moCount");
  if(cd) cd.textContent = moCountdownTxt();
}, 60000);

/* ---------- FITUR 2: POLLING TAHUNAN (2 tab terpisah · kartu voting lega · konfirmasi ✔️) ---------- */
var yearTab = "dae", yearQ = "", yearGrp = "all";
var yCat = { dae: "d-artist", bon: "b-art10" };
var yDraft = {};     /* { catId: [idx] } pilihan sementara */
var yEditing = {};   /* { catId: true } mode ubah setelah konfirmasi */
var YEAR_CLOSE = new Date("2027-12-31T23:59:00+07:00").getTime();
var YR_BOOST = 1;     /* 💜 +1 suara per pengguna (1 perangkat = 1 suara) per pilihan terkonfirmasi */
function yearClosed(){ return Date.now() > YEAR_CLOSE; }
function yearAllCats(){ return CATS_DAE.concat(CATS_BON); }
function yearCatById(id){
  var c = null;
  yearAllCats().forEach(function(x){ if(x.id === id) c = x; });
  return c;
}
function yearCatVote(cat){
  var arr = yearVotes[cat.id] || [];
  return Array.isArray(arr) ? arr : [];
}
function yearSel(cat){           /* pilihan efektif: draft saat memilih/mengubah, kalau tidak pakai terkonfirmasi */
  return yDraft[cat.id] ? yDraft[cat.id].slice() : yearCatVote(cat);
}
function yearConfirmed(cat){ return yearCatVote(cat).length > 0; }
function yearLocked(cat){ return yearConfirmed(cat) && !yEditing[cat.id]; }
function yearFiltered(){
  var cats = (yearTab === "dae" ? CATS_DAE : CATS_BON);
  var q = yearQ.trim().toLowerCase();
  return cats.filter(function(c){
    if(yearTab === "bon" && yearGrp !== "all" && c.grp !== yearGrp) return false;
    if(fdFocusOnly && !pwCatHasFocus(c, POOL[c.pool] || POOL.all)) return false;
    if(!q) return true;
    if(c.name.toLowerCase().indexOf(q) >= 0) return true;
    return (POOL[c.pool] || POOL.all).some(function(n){ return n.toLowerCase().indexOf(q) >= 0; });
  });
}
/* Chips filter cepat grup kategori (tab BONSANG: 3 Top 10 + 15 Spesial/Genre) */
function paintYearGrp(){
  var el = document.getElementById("yGrpChips");
  if(!el) return;
  var chips = '<button class="qf-chip' + (yearGrp === "all" ? " active" : "") + '" data-act="ygrp" data-v="all">Semua (' + (yearTab === "dae" ? CATS_DAE.length : CATS_BON.length) + ')</button>';
  if(yearTab === "bon"){
    chips += '<button class="qf-chip' + (yearGrp === "top10" ? " active" : "") + '" data-act="ygrp" data-v="top10">🏅 Top 10 Bonsang (3)</button>' +
             '<button class="qf-chip' + (yearGrp === "genre" ? " active" : "") + '" data-act="ygrp" data-v="genre">🌟 Spesial &amp; Genre (15)</button>';
  }
  el.innerHTML = chips;
}
function renderYear(){
  yearGrp = "all"; yearQ = "";   /* reset filter saat fitur dibuka */
  var days = Math.max(0, Math.ceil((YEAR_CLOSE - Date.now()) / 86400000));
  elDetail.innerHTML =
    '<h2 class="fd-h">🏆 Polling Fandom Tahunan 2027</h2>' +
    '<span class="fd-sub">Murni 100% suara fans atas <b>33 Kategori Penghargaan Final Musim 2027</b>. Navigasi dua tab terpisah: <b>👑 DAESANG (15 kategori)</b> dan <b>🏅 BONSANG (18 kategori — 3 Top 10 Bonsang + 15 Spesial &amp; Genre)</b>. Setiap kategori tampil sebagai satu kartu voting lega lengkap dengan <b>penjelasan singkat piala</b>, kandidat diurutkan otomatis dari suara terbanyak (#1) ke terendah, dan <b>badge selisih #1 vs #2</b>. Aturan nominasi: kategori pemenang tunggal memuat <b>Top 10 nominasi</b>; kategori berpemenang 10 orang (3 Top 10 Bonsang) memuat <b>Top 20 nominasi</b> dengan maksimal 3 pilihan jagoan. Alur: klik nominasi → <b>Konfirmasi Pilihan ✔️</b> (1 perangkat = 1 suara) → tetap bisa <b>Ubah Pilihan</b> sampai voting ditutup. Murni suara fans — <b>tanpa poin klasemen</b>, dan pemimpin tiap kategori tampil di <b>Tabel Pemenang Polling Tahunan 2027</b> di bawah.</span>' +
    '<div class="fd-chiprow">' +
      '<span class="fd-chip">🗓️ Periode kelayakan: 1 Des 2026 – 30 Nov 2027</span>' +
      '<span class="fd-chip ' + (yearClosed() ? "" : "ok") + '">' + (yearClosed() ? "🔒 Voting telah ditutup" : "⏳ Tutup otomatis 31 Des 2027 23.59 — " + days + " hari lagi") + '</span>' +
      '<span class="fd-chip hot">✔️ Konfirmasi per kategori</span>' +
      '<span class="fd-chip">💙 Murni suara · tanpa poin</span>' +
      '<span class="fd-chip gold">🥇 Tabel Pemenang otomatis</span>' +
      focusChipHTML() +
    '</div>' +
    '<div class="fd-block">' +
      '<div class="y-seg" role="tablist" aria-label="Pemisah tab Daesang dan Bonsang">' +
        '<button class="y-seg-tab dae' + (yearTab === "dae" ? " active" : "") + '" data-act="ytab" data-v="dae" role="tab"><b>👑 DAESANG</b><span>15 kategori utama · Top 10 nominasi</span></button>' +
        '<button class="y-seg-tab bon' + (yearTab === "bon" ? " active" : "") + '" data-act="ytab" data-v="bon" role="tab"><b>🏅 BONSANG</b><span>18 kategori · 3 Top 10 + 15 Spesial/Genre</span></button>' +
      '</div>' +
      '<div class="qf-chips y-grpchips" id="yGrpChips" role="group" aria-label="Filter grup kategori"></div>' +
      '<div class="y-nav">' +
        '<button class="y-navbtn" data-act="yprev" aria-label="Kategori sebelumnya">←</button>' +
        '<select id="ySel" aria-label="Pilih kategori voting tahunan"></select>' +
        '<button class="y-navbtn" data-act="ynext" aria-label="Kategori berikutnya">→</button>' +
        '<label class="fy-search">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>' +
          '<input id="fySearch" type="text" placeholder="Cari kategori / nominasi cepat..." aria-label="Cari kategori polling tahunan">' +
        '</label>' +
      '</div>' +
      '<div id="yCard"></div>' +
      '<div class="y-progress" id="yProg"></div>' +
    '</div>' +
    '<div class="fd-block" id="yWinners"></div>';
  paintYear();
  document.getElementById("fySearch").addEventListener("input", function(){ yearQ = this.value; paintYear(); });
  document.getElementById("ySel").addEventListener("change", function(){ yCat[yearTab] = this.value; paintYear(); });
}
function paintYear(){
  paintYearGrp();      /* chips filter cepat grup kategori */
  var cats = (yearTab === "dae" ? CATS_DAE : CATS_BON);
  var filtered = yearFiltered();
  var card = document.getElementById("yCard");
  var ySel = document.getElementById("ySel");
  var q = yearQ.trim().toLowerCase();

  /* hasil pencarian kosong */
  if(!filtered.length){
    ySel.innerHTML = '<option value="">— tidak ada hasil —</option>';
    card.innerHTML = '<div class="empty-state show">Tidak ada kategori atau nominasi yang cocok dengan pencarian “' + esc(yearQ) + '”. Coba kata kunci lain. 🔍</div>';
    paintYearProgress();
    paintYearWinners();
    return;
  }
  if(filtered.every(function(c){ return c.id !== yCat[yearTab]; })) yCat[yearTab] = filtered[0].id;
  var cur = yearCatById(yCat[yearTab]) || filtered[0];

  /* dropdown kategori (khusus tab aktif) */
  var selHtml = "";
  filtered.forEach(function(c){ selHtml += '<option value="' + c.id + '">' + esc(c.name) + '</option>'; });
  ySel.innerHTML = selHtml;
  ySel.value = cur.id;

  /* kartu voting modern — tally termasuk 💜 +1 suara per pilihan terkonfirmasi */
  var pool = POOL[cur.pool] || POOL.all;
  var sel = yearSel(cur);
  var locked = yearLocked(cur);
  var confirmed = yearConfirmed(cur);
  var conf = yearCatVote(cur);
  var maxV = 0;
  var votesArr = pool.map(function(n, i){
    var v = 700 + h32("yr|" + cur.id + "|" + i) % 5200;
    if(conf.indexOf(i) >= 0) v += YR_BOOST;
    if(v > maxV) maxV = v;
    return v;
  });
  /* peringkat otomatis: urut suara terbanyak → terendah (tie: urut asli) */
  var order = votesArr.map(function(v, i){ return i; }).sort(function(a, b){ return votesArr[b] - votesArr[a] || a - b; });
  var votesSum = 0;
  votesArr.forEach(function(v){ votesSum += v; });
  /* badge selisih #1 vs #2 (suara) — seberapa ketat papan atas kategori ini */
  var gapV = votesArr[order[0]] - votesArr[order[1]];
  var gapP = votesArr[order[1]] ? (gapV / votesArr[order[1]] * 100) : 0;
  var gapTxt = gapV <= 150 ? "🔥 super ketat — bisa berbalik kapan pun!" : gapV <= 800 ? "⚡ papan atas masih bisa bergeser." : "🛡️ #1 cukup aman untuk saat ini.";
  var isTop20 = pool.length >= 20;   /* kategori berpemenang 10 orang → zona pemenang #1–#10 */
  var idxInTab = 0;
  cats.forEach(function(c, i){ if(c.id === cur.id) idxInTab = i; });

  var html = '<div class="ycc' + (confirmed ? " done" : "") + '">' +
    '<div class="ycc-head">' +
      '<div><span class="ycc-idx">' + (yearTab === "dae" ? "👑 Daesang" : "🏅 Bonsang") + ' — kategori #' + (idxInTab + 1) + ' dari ' + cats.length + (cur.type ? ' · jenis ' + esc(cur.type) : '') + '</span>' +
        '<div class="ycc-title">' + esc(cur.name) + '</div>' +
        '<div class="ycc-desc">🏆 ' + esc(cur.desc || "") + '</div></div>' +
      '<div class="ycc-chips">' + nomCountChip(cur) +
        (cur.multi ? '<span class="fd-chip hot">maks ' + cur.multi + ' pilihan jagoan</span>' : '<span class="fd-chip">1 pilihan</span>') +
        (confirmed ? '<span class="fd-chip ok">✅ terkonfirmasi</span>' : '') +
      '</div>' +
    '</div>' +
    '<div class="y-gap">📊 Selisih <b>#1 ' + esc(pool[order[0]]) + '</b> vs <b>#2 ' + esc(pool[order[1]]) + '</b>: <b class="y-gap-n">+' + fmtID(gapV) + ' suara (+' + fmtDec(gapP, 1) + '%)</b> — ' + gapTxt + '</div>' +
    '<div class="ycc-noms">';
  if(isTop20) html += '<div class="ynom-zone win"><span>🥇 ZONA PEMENANG · PERINGKAT #1–#10</span><i class="zl"></i><span class="zn">kategori 10 pemenang · badge 🏅 Top 10</span></div>';
  order.forEach(function(i, pos){
    var n = pool[i];
    var rank = pos + 1;
    var votes = votesArr[i];
    var boosted = conf.indexOf(i) >= 0;
    var isSel = sel.indexOf(i) >= 0;
    var dis = yearClosed() || (cur.multi && !isSel && sel.length >= cur.multi);
    if(isTop20 && rank === 11) html += '<div class="ynom-zone out"><span>PERINGKAT #11–#20 · DI LUAR ZONA PEMENANG</span><i class="zl"></i></div>';
    var badge = isTop20
      ? (rank <= 10 ? '<span class="rk-badge top10">🏅 Top 10</span>' : '')
      : (rank === 1 ? '<span class="rk-badge lead">👑 #1 Memimpin</span>' : '');
    html += '<button class="ynom' + (isSel ? " sel" : "") + (dis ? " dis" : "") + (locked ? " locked" : "") + '" data-act="ynom" data-cat="' + cur.id + '" data-i="' + i + '" aria-label="Peringkat #' + rank + ' — Pilih ' + esc(n) + '">' +
      '<span class="ynom-pos' + (rank === 1 ? " lead" : (isTop20 && rank <= 10 ? " winzone" : "")) + '">#' + rank + '</span>' +
      pwAvatar(n) +
      '<span class="ynom-main"><span class="ynom-name"><span class="ynom-nmt">' + esc(n) + '</span>' + badge + (boosted ? '<span class="rk-badge boost">💜 +1 suaramu</span>' : '') + '</span>' +
        '<span class="ynom-bar"><i style="width:' + (votes / maxV * 100).toFixed(1) + '%"></i></span></span>' +
      '<span class="ynom-votes"><b>' + fmtID(votes) + '</b> suara<span class="uv-pct">' + fmtPct(votesSum > 0 ? votes / votesSum * 100 : 0) + '</span></span>' +
      '<span class="fp-mark">' + (isSel ? (locked ? "✅" : "◉") : "○") + '</span>' +
    '</button>';
  });
  html += '</div>';

  /* bar konfirmasi per kategori */
  html += '<div class="y-confirmbar">';
  if(yearClosed()){
    html += '<span class="pe-msg">🔒 Voting tahunan sudah ditutup (31 Des 2027 23.59). Pilihanmu tampil sebagai rekap.</span>';
  } else if(locked){
    html += '<span class="pe-msg ok">✅ Pilihan terkunci: <b>' + esc(sel.map(function(i){ return pool[i]; }).join(" · ")) + '</b> — masih bisa diganti sampai masa voting berakhir.</span>' +
      '<button class="btn-pb ghost" data-act="yedit" data-cat="' + cur.id + '">Ubah Pilihan</button>';
  } else {
    html += '<span class="pe-msg">' + (sel.length
      ? '◉ Pilihan sementara: <b>' + esc(sel.map(function(i){ return pool[i]; }).join(" · ")) + '</b>' + (cur.multi ? ' (' + sel.length + '/' + cur.multi + ')' : '') + ' — kunci dengan tombol di samping.'
      : 'Klik nominasi di atas untuk memilih' + (cur.multi ? ' (maks ' + cur.multi + ' jagoan)' : '') + ', lalu tekan Konfirmasi.') + '</span>' +
      '<button class="btn-pb" data-act="yconfirm" data-cat="' + cur.id + '"' + (sel.length ? "" : " disabled") + '>Konfirmasi Pilihan ✔️</button>';
  }
  html += '</div></div>';
  card.innerHTML = html;
  paintYearProgress();
  paintYearWinners();

  /* status tab aktif */
  var seg = document.querySelector(".y-seg");
  if(seg) seg.querySelectorAll(".y-seg-tab").forEach(function(b){ b.classList.toggle("active", b.dataset.v === yearTab); });
}
function paintYearProgress(){
  var done = yearAllCats().filter(function(c){ return yearCatVote(c).length > 0; }).length;
  var el = document.getElementById("yProg");
  if(el) el.innerHTML = '<span>Progress votingmu: <b>' + done + ' / ' + yearAllCats().length + '</b> kategori terkonfirmasi</span>' +
    '<span class="bar"><i style="width:' + (done / yearAllCats().length * 100).toFixed(1) + '%"></i></span>';
}
function yearNav(dir){
  var list = yearFiltered();
  if(!list.length) return;
  var at = -1;
  list.forEach(function(c, i){ if(c.id === yCat[yearTab]) at = i; });
  var next = (at < 0 ? 0 : (at + dir + list.length) % list.length);
  yCat[yearTab] = list[next].id;
  paintYear();
}
function toggleYearDraft(catId, i){
  var cat = yearCatById(catId);
  if(!cat || yearClosed() || yearLocked(cat)) return;
  var cur = (yDraft[cat.id] || yearCatVote(cat)).slice();
  var at = cur.indexOf(i);
  if(at >= 0) cur.splice(at, 1);
  else if(cat.multi){ if(cur.length < cat.multi) cur.push(i); }
  else cur = [i];
  yDraft[cat.id] = cur;
  paintYear();
}
function confirmYear(catId){
  var cat = yearCatById(catId);
  if(!cat || yearClosed()) return;
  var draft = yDraft[cat.id] || yearCatVote(cat);
  if(!draft.length){ fdToast("Pilih minimal 1 nominasi dulu sebelum menekan Konfirmasi.", "err"); return; }
  yearVotes[catId] = draft.slice();
  saveJSON(YEAR_KEY, yearVotes);
  delete yDraft[catId];
  delete yEditing[catId];
  fdToast("✅ Kategori “" + cat.name + "” terkonfirmasi — 💜 +1 suara per pengguna (1 perangkat = 1 suara; pilihan lama otomatis −1 saat kamu mengganti), peringkat dihitung ulang otomatis. Polling murni 100% suara fans — tanpa poin klasemen. Tombol Ubah Pilihan tetap tersedia sampai voting ditutup.", "ok");
  paintYear();
}
function editYear(catId){
  var cat = yearCatById(catId);
  if(!cat || yearClosed()) return;
  yDraft[catId] = yearCatVote(cat).slice();
  yEditing[catId] = true;
  paintYear();
}
/* ---------- Tabel Pemenang Tahunan 2027 (pemimpin voting live per kategori) ---------- */
function yearLeader(cat){
  var pool = POOL[cat.pool] || POOL.all;
  var conf = yearCatVote(cat);
  var votes = pool.map(function(n, i){ return 700 + h32("yr|" + cat.id + "|" + i) % 5200 + (conf.indexOf(i) >= 0 ? YR_BOOST : 0); });
  var bi = 0;
  votes.forEach(function(v, i){ if(v > votes[bi]) bi = i; });
  return { name: pool[bi], votes: votes[bi] };
}
/* [OPT GRAND LAUNCH 2027] Tabel Pemimpin Voting Tahunan (33 baris) hanya
   dirender ulang bila suara terkonfirmasi benar-benar berubah (signature
   yearVotes). Klik draf pilihan tanpa konfirmasi tidak memicu render ulang,
   dan kartu status Musim 2027 selalu tampil di atasnya. */
function paintYearWinners(){
  var box = document.getElementById("yWinners");
  if(!box) return;
  var sig = "";
  try{ sig = JSON.stringify(yearVotes); }catch(e){ sig = String(Date.now()); }
  if(box.dataset.built === "1" && box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.dataset.built = "1";
  var html = fdSeasonCard("tahunan") +
    '<div class="fd-block-h">🥇 Tabel Pemenang Polling Tahunan 2027 — pemimpin voting live (33 Kategori Final)</div>';
  html += '<div class="win-tbl-wrap"><table class="win-tbl"><thead><tr><th style="min-width:230px">Kategori</th><th>Pemimpin Saat Ini</th><th style="text-align:right">Suara</th></tr></thead><tbody>';
  CATS_DAE.forEach(function(c){
    var l = yearLeader(c);
    html += '<tr><td class="win-wk">👑 ' + esc(c.name) + '</td><td>🏆 ' + esc(l.name) + '</td><td class="win-num">' + fmtID(l.votes) + '</td></tr>';
  });
  CATS_BON.forEach(function(c){
    var l = yearLeader(c);
    html += '<tr><td class="win-wk">' + (c.grp === "top10" ? "🏅" : "🌟") + ' ' + esc(c.name) + '</td><td>🏆 ' + esc(l.name) + '</td><td class="win-num">' + fmtID(l.votes) + '</td></tr>';
  });
  html += '</tbody></table><span class="win-note">📊 Diperbarui otomatis dari tally live — kategori Top 10 Bonsang menampilkan pemimpin; 10 besar final ditentukan saat voting ditutup 31 Des 2027. Murni 100% suara fans, tanpa poin klasemen.</span></div>';
  box.innerHTML = html;
}

/* ---------- FITUR 4: PREDIKSI PERAIH PIALA AWARDS RESMI 2027 (SATU-SATUNYA penghasil poin) ----------
   Acara pembuka aktif: 41st Golden Disc Awards (GDA 2027 · 9–10 Jan 2027) memakai
   divisi resmi GDA — 3 Daesang (1 Pemenang) · Bonsang Digital Song & Album Division
   (10 Pemenang) · Rookie Artist of the Year (2 Pemenang) · Most Popular Artist (1 Pemenang).
   Acara lain tampil terkunci (Menunggu Nominasi Resmi).
   Poin: +100 per Daesang tepat · +10 per tebakan benar di Bonsang Divisi ·
   🔥 +100 Bonus Jackpot (1 Kategori 10-Pemenang Tersulit · 10/10 Benar —
   GDA 2027: Digital Song Division; di luar poin reguler) ·
   +25 per Rookie Artist tepat · +50 Most Popular Artist (maks. +700 per acara).
   Badge jumlah pemenang (1 · 2 · 10 Pemenang) tampil di header tiap kategori. */
var peEv = "gda2027";
var peOpen = "dsoty";   /* [OPT GRAND LAUNCH 2027] kategori prediksi yang terbuka (render lazy per kategori) · null = semua terlipat */
function evStatus(e){
  if(e.soon) return { cls: "soon", txt: "🔒 Segera Hadir", tip: "Belum dibuka — menunggu nominasi resmi diumumkan" };
  if(e.demo) return { cls: "demo", txt: "🟢 Aktif · Ronde Demo", tip: "Acara pembuka Musim 2027 — tebak & klaim poin" };
  var lockAt = new Date(e.dt).getTime() - 3600000;   /* kunci 1 jam sebelum mulai */
  if(Date.now() >= lockAt) return { cls: "lock", txt: "🔒 Terkunci", tip: "Tebakan tutup 1 jam sebelum acara" };
  return { cls: "open", txt: "🔓 Aktif · Tebakan Terbuka", tip: "Tebakan terbuka sampai 1 jam sebelum acara" };
}
function renderPredict(){
  elDetail.innerHTML =
    '<h2 class="fd-h">🔮 Prediksi Peraih Piala Awards Resmi 2027</h2>' +
    '<span class="fd-sub"><b>Satu-satunya fitur penghasil poin klasemen</b> di PulseWave. Musim 2027 dibuka oleh <b>41st Golden Disc Awards (GDA 2027 · 9–10 Jan 2027)</b> dengan divisi resmi GDA terhubung ke data artis/lagu/album PulseWave. Aturan poin: <b>+100</b> per Daesang tepat (3 × 1 Pemenang) · <b>+10</b> per tebakan benar di Bonsang Divisi (10 Pemenang) · <b>🔥 +100 Bonus Jackpot (1 Kategori 10-Pemenang Tersulit · 10/10 Benar)</b> — bonus di luar poin reguler; untuk GDA 2027 dipasangkan pada <b>Bonsang — Digital Song Division</b> (persaingan paling ketat), sementara <b>Bonsang — Album Division</b> tetap memakai poin reguler · <b>+25</b> per Rookie Artist tepat (2 Pemenang) · <b>+50</b> Most Popular Artist (1 Pemenang). Badge jumlah pemenang tampil di header tiap kategori — kunci semua pilihan sebelum menyimpan prediksi. Acara lain (MKMA, SMA, KGMA, MAMA, MMA, AAA) terbuka otomatis begitu nominasi resmi diumumkan.</span>' +
    '<div class="fd-chiprow">' +
      '<span class="fd-chip hot">🏆 Satu-Satunya Penghasil Poin Klasemen</span>' +
      '<span class="fd-chip">+100 / Daesang tepat · 1 Pemenang</span>' +
      '<span class="fd-chip jackpot">🔥 +100 Bonus Jackpot (1 Kategori 10-Pemenang Tersulit · 10/10 Benar)</span>' +
      '<span class="fd-chip">+10 / tebakan Bonsang Divisi · 10 Pemenang</span>' +
      '<span class="fd-chip">+25 / Rookie tepat · 2 Pemenang</span>' +
      '<span class="fd-chip">+50 / Most Popular Artist · 1 Pemenang</span>' +
      focusChipHTML() +
      '<span class="fd-chip">🔒 Kunci otomatis −1 jam</span>' +
    '</div>' +
    '<div class="fd-block"><div class="pe-events" id="peEvents"></div></div>' +
    '<div id="peBody"></div>';
  paintPredict();
}
function nomPickBtn(catId, i, name, sel, extra){
  return '<button class="pe-nom' + (sel ? " sel" : "") + '" data-act="penom" data-cat="' + catId + '" data-i="' + i + '"' + (extra || "") + '>' +
    '<span class="fp-mark">' + (sel ? "✅" : "○") + '</span><span style="min-width:0">' + esc(name) + '</span></button>';
}
function paintPredict(){
  var ev = predEvById(peEv);
  var claimed = ptsData.claimed[ev.id];
  var st = evStatus(ev);

  /* chip acara — nama + badge sejajar di baris pertama, tanggal ringkas di bawah */
  var evsHtml = "";
  PRED_EVENTS.forEach(function(e){
    var s = evStatus(e);
    evsHtml += '<button class="pe-ev' + (e.id === peEv ? " active" : "") + (e.soon ? " locked" : "") + '" data-act="peev" data-ev="' + e.id + '">' +
      '<span class="pe-ev-top">' +
        '<span class="pe-ev-name">' + esc(e.short) + '</span>' +
        '<span class="pe-status ' + s.cls + '"' + (s.tip ? ' title="' + esc(s.tip) + '"' : "") + '>' + s.txt + '</span>' +
      '</span>' +
      '<span class="pe-ev-meta">📅 ' + esc(e.when) + '</span>' +
    '</button>';
  });
  document.getElementById("peEvents").innerHTML = evsHtml;

  /* acara belum dibuka → panel info, tanpa kategori */
  if(ev.soon){
    document.getElementById("peBody").innerHTML =
      '<div class="pe-soonbox">' +
        '<div class="pe-soon-icon">🔒</div>' +
        '<div class="pe-soon-title">' + esc(ev.name) + ' — Belum Dibuka</div>' +
        '<div class="pe-soon-sub">Menunggu Nominasi Resmi · jadwal: ' + esc(ev.when) + (ev.venue ? ' · ' + esc(ev.venue) : '') + '</div>' +
        '<p class="pe-soon-note">Tebakan untuk acara ini terbuka otomatis begitu daftar nominasi resmi diumumkan dan terhubung ke data artis, lagu, serta album PulseWave. Sementara itu, ronde aktif ada di <b>' + esc(PRED_EVENTS[0].short) + '</b> (acara pembuka musim).</p>' +
        '<button class="btn-pb" data-act="peev" data-ev="' + PRED_EVENTS[0].id + '">↩️ Kembali ke ' + esc(PRED_EVENTS[0].short) + '</button>' +
      '</div>';
    return;
  }

  var my = predVotes[ev.id] || {};
  var html = "";

  if(ev.note) html += '<div class="pe-note">' + esc(ev.note) + '</div>';

  /* [OPT GRAND LAUNCH 2027] RENDER LAZY PER KATEGORI — hanya kategori yang
     sedang dibuka user yang merender daftar nominasinya ke DOM (hemat memori
     & repaint di HP maupun laptop saat Musim 2027 terisi penuh). Kategori lain
     tampil sebagai header ringkas: nama + badge jumlah pemenang + progres. */
  html += '<div class="pe-lazynote">⚡ Mode hemat render: daftar nominasi dibuka lewat header kategori (satu kategori aktif) — progres tebakanmu tetap terlihat di tiap header.</div>';

  /* helper — badge jumlah pemenang resmi di header tiap kategori prediksi
     (1 Pemenang · 2 Pemenang · 10 Pemenang, sesuai divisi resmi GDA) */
  function winCountBadge(c){
    var n = c.multi || 1;
    /* 🔥 badge khusus — hanya 1 kategori tersulit per acara (isJackpotCategory) */
    var jack = c.isJackpotCategory
      ? '<span class="pe-jack-badge" title="Kategori tantangan jackpot satu-satunya di acara ini — sapu 10/10 pemenang untuk +100 Bonus Jackpot (di luar poin reguler)">🔥 Kategori Tantangan Jackpot (+100 pts jika 10/10 Benar)</span>'
      : "";
    return '<span class="pe-win-badge" title="Jumlah pemenang resmi kategori ini — kunci semua pilihan sebelum menyimpan prediksi">' + n + ' Pemenang</span>' + jack;
  }
  /* helper — pilihan kategori multi (data lama satu pilihan diabaikan aman) */
  function picksOf(catId){
    return Array.isArray(my[catId]) ? my[catId] : [];
  }
  /* helper — progres ringkas di header (tetap terlihat saat kategori terlipat) */
  function catProgTxt(c){
    if(c.multi) return picksOf(c.id).length + "/" + c.multi + " dipilih";
    return my[c.id] !== undefined ? "1/1 dipilih" : "0/1 dipilih";
  }
  function catDone(c){
    if(c.multi) return picksOf(c.id).length >= c.multi;
    return my[c.id] !== undefined;
  }

  /* meta kategori terurut sesuai struktur resmi acara (Daesang → Bonsang → Spesial) */
  var catList = [];
  ev.daesang.forEach(function(c){ catList.push({ c: c, cls: " pe-cat-dae", sec: "daesang" }); });
  (ev.bonsang || []).forEach(function(c){ catList.push({ c: c, cls: "", sec: "bonsang" }); });
  (ev.fixed || []).forEach(function(c){ catList.push({ c: c, cls: "", sec: "fixed" }); });
  if(fdFocusOnly) catList = catList.filter(function(m){ return pwPredCatHasFocus(m.c); });
  function secHeadHTML(sec){
    if(sec === "daesang") return '<div class="pe-sec-h">🏆 Daesang <span class="pe-sec-note">+100 poin per tebakan tepat · 1 Pemenang per kategori</span></div>';
    if(sec === "bonsang") return '<div class="pe-sec-h">🏅 Bonsang Divisi Resmi <span class="pe-sec-note">10 Pemenang per divisi · +10 poin per tebakan benar · pilih sampai 10 dari 20 nominasi · 🔥 1 divisi tersulit membawa +100 Bonus Jackpot (10/10 Benar)</span></div>';
    return '<div class="pe-sec-h">🌟 Rookie Artist &amp; Most Popular Artist <span class="pe-sec-note">+25 poin per Rookie tepat · +50 poin Most Popular Artist</span></div>';
  }
  if(peOpen !== null && !predCatById(ev, peOpen)) peOpen = catList.length ? catList[0].c.id : null;

  html += '<div class="pe-cats">';
  if(!catList.length) html += '<div class="fd-empty">⭐ Tidak ada kategori prediksi yang memuat ' + esc(focusArtistName() || "artis fokus") + ' — matikan filter untuk melihat semua kategori.</div>';
  catList.forEach(function(m, idx){
    if(idx === 0 || catList[idx - 1].sec !== m.sec) html += secHeadHTML(m.sec);
    var c = m.c;
    var isOpen = peOpen === c.id;
    html += '<div class="pe-cat' + m.cls + (isOpen ? " open" : " folded") + '">' +
      '<button type="button" class="pe-cat-btn" data-act="pecat" data-cat="' + c.id + '" aria-expanded="' + (isOpen ? "true" : "false") + '" aria-label="Buka atau tutup kategori ' + esc(c.name) + '">' +
        '<span class="pe-chev">▸</span>' +
        '<span class="fy-cat-name">' + esc(c.name) + '</span>' +
        winCountBadge(c) +
        '<span class="pe-cat-prog' + (catDone(c) ? " ok" : "") + '">' + (catDone(c) ? "✅ " : "") + catProgTxt(c) + '</span>' +
      '</button>';
    if(isOpen){
      var picks = picksOf(c.id);
      html += '<div class="pe-noms">';
      c.noms.forEach(function(n, i){ html += nomPickBtn(c.id, i, n, c.multi ? picks.indexOf(i) >= 0 : my[c.id] === i); });
      html += '</div>';
      if(c.multi){
        var jackNote = c.isJackpotCategory ? ' · 🔥 sapu ' + c.multi + '/' + c.multi + ' Benar = +100 Bonus Jackpot' : "";
        html += m.sec === "bonsang"
          ? '<span class="fy-cat-status">' + picks.length + '/' + c.multi + ' dipilih — maksimal ' + c.multi + ' pilihan · +' + c.ptsEach + ' per tebakan benar' + jackNote + '</span>'
          : '<span class="fy-cat-status">' + picks.length + '/' + c.multi + ' dipilih — pilih ' + c.multi + ' rookie · +' + c.ptsEach + ' per tebakan benar (' + c.multi + '/' + c.multi + ' = +' + (c.ptsEach * c.multi) + ')</span>';
      }
    }
    html += '</div>';
  });
  html += '</div>';

  html += '<div class="pe-actions">' +
    '<button class="btn-fd ghost" data-act="pesave">💾 Simpan Tebakan</button>' +
    '<button class="btn-fd ghost" data-act="predpng">📸 Unduh Kartu Prediksi (PNG)</button>' +
    (ev.demo && !claimed ? '<button class="btn-fd" data-act="peclaim">🎁 Klaim Poin Ronde Demo</button>' : "") +
    '<span class="pe-msg" id="peMsg">' +
      (claimed ? "✅ Ronde ini sudah diklaim — poin masuk ke Klasemen Prediksi Awards 2027." :
       (st.cls === "lock" ? "🔒 Tebakan untuk acara ini sudah terkunci." :
        (st.cls === "open" ? "Tebakan tersimpan otomatis setiap kali kamu memilih. Ronde demo memakai hasil simulasi." : ""))) +
    '</span>' +
  '</div>' +
  '<div id="predPngHolder"></div>';

  if(claimed) html += breakdownHTML(ev, claimed);
  document.getElementById("peBody").innerHTML = html;
}
function breakdownHTML(ev, claim){
  var html = '<div class="pe-breakdown"><div class="fd-block-h">🎁 Rincian Poin — ' + esc(ev.short) + '</div>';
  (claim.rows || []).forEach(function(r){
    html += '<div class="pe-bd-row"><span>' + (r.ok ? "✅" : "❌") + ' ' + esc(r.label) + '</span><b>' + (r.pts > 0 ? "+" + fmtID(r.pts) : "+0") + '</b></div>';
  });
  html += '<div class="pe-bd-row"><span class="pe-total">Total Poin Acara Ini</span><b class="pe-total">+' + fmtID(claim.pts) + '</b></div>' +
    '<div class="pe-bd-row"><span style="color:var(--text-muted)">Klaim ke klasemen: ' + new Date(claim.ts).toLocaleString("id-ID") + '</span><b></b></div>' +
  '</div>';
  return html;
}
function predCatById(ev, catId){
  var lists = [].concat(ev.daesang || [], ev.bonsang || [], ev.fixed || []);
  for(var i = 0; i < lists.length; i++) if(lists[i].id === catId) return lists[i];
  return null;
}
function savePredictPick(catId, i){
  var ev = predEvById(peEv);
  var cat = predCatById(ev, catId);
  if(!predVotes[ev.id]) predVotes[ev.id] = {};
  if(cat && cat.multi){
    /* kategori multi-pemenang (Bonsang Divisi 10 Pemenang · Rookie 2 Pemenang) —
       toggle pilihan, maksimal sebanyak jumlah pemenang resmi kategorinya */
    var arr = Array.isArray(predVotes[ev.id][catId]) ? predVotes[ev.id][catId].slice() : [];
    var at = arr.indexOf(i);
    if(at >= 0) arr.splice(at, 1);
    else if(arr.length < cat.multi) arr.push(i);
    else { fdToast("Maksimal " + cat.multi + " pilihan untuk " + cat.name + " — hapus salah satu dulu.", "err"); return; }
    predVotes[ev.id][catId] = arr;
  } else {
    predVotes[ev.id][catId] = i;
  }
  saveJSON(PRED_KEY, predVotes);
  paintPredict();
}
function pesave(){
  var ev = predEvById(peEv);
  saveJSON(PRED_KEY, predVotes);
  var msg = document.getElementById("peMsg");
  if(msg){ msg.textContent = "💾 Semua tebakan " + ev.short + " tersimpan di perangkatmu."; msg.className = "pe-msg ok"; }
}
function peclaim(){
  var ev = predEvById(peEv);
  if(!ev.demo) return;
  if(ptsData.claimed[ev.id]){ paintPredict(); return; }
  var my = predVotes[ev.id] || {};
  var rows = [], total = 0, daeOk = 0;

  /* Daesang resmi (Song/Album/Artist of the Year) — 1 Pemenang, +100 per tebakan tepat */
  (ev.daesang || []).forEach(function(c){
    var pick = my[c.id], ok = pick !== undefined && c.noms[pick] === c.win;
    if(ok) daeOk++;
    rows.push({ label: "Daesang · " + c.name + (ok ? " — " + c.win : ""), ok: ok, pts: ok ? 100 : 0 });
  });
  /* Bonsang divisi resmi — 10 Pemenang, +10 poin per tebakan benar.
     🔥 Bonus Jackpot Sapu Bersih: hanya kategori tersulit (isJackpotCategory) —
     10/10 Benar = +100 di luar poin reguler; selain itu 0. */
  (ev.bonsang || []).forEach(function(c){
    var picks = Array.isArray(my[c.id]) ? my[c.id] : [], okN = 0;
    picks.forEach(function(i){ if(c.wins.indexOf(c.noms[i]) >= 0) okN++; });
    rows.push({ label: "Bonsang · " + c.name + " — " + okN + "/" + c.multi + " tebakan tepat", ok: okN > 0, pts: okN * (c.ptsEach || 10) });
    if(c.isJackpotCategory){
      var full = okN === c.multi;
      rows.push({ label: "🔥 Bonus Jackpot Sapu Bersih · " + c.name + " (" + okN + "/" + c.multi + " Benar" + (full ? " — JACKPOT!)" : ")"), ok: full, pts: full ? 100 : 0 });
    }
  });
  /* Kategori spesial resmi — Rookie Artist of the Year (2 Pemenang, +25 per tebakan
     benar · 2/2 tepat = +50) & Most Popular Artist (1 Pemenang, +50 poin) */
  (ev.fixed || []).forEach(function(c){
    if(c.multi){
      var picks = Array.isArray(my[c.id]) ? my[c.id] : [], okN = 0;
      picks.forEach(function(i){ if(c.wins.indexOf(c.noms[i]) >= 0) okN++; });
      rows.push({ label: c.name + " — " + okN + "/" + c.multi + " tebakan tepat", ok: okN > 0, pts: okN * (c.ptsEach || 25) });
    } else {
      var pick = my[c.id], ok = pick !== undefined && c.noms[pick] === c.win;
      rows.push({ label: c.name + (ok ? " — " + c.win : ""), ok: ok, pts: ok ? (c.pts || 50) : 0 });
    }
  });
  total = rows.reduce(function(s, r){ return s + r.pts; }, 0);

  ptsData.claimed[ev.id] = { pts: total, dae: daeOk, ver: 3, ts: Date.now(), rows: rows };
  saveJSON(PTS_KEY, ptsData);
  refreshPlayerBar();
  paintPredict();
}

/* ---------- FITUR 5: KLASMEN PREDIKSI AWARDS 2027 + ARSIP PEMENANG PREDIKSI ----------
   Papan peringkat KHUSUS Poin Prediksi Piala Awards Resmi (Fitur 4) — satu-satunya
   sumber poin Musim 2027. Kolom: Tebakan Daesang (tie-breaker) + Poin Prediksi.
   Filter periode: Minggu Ini · Bulan Ini · Per Acara Awards · Akumulasi Musim 2027.
   3 tab: 👤 Pemain · 🔥 Fandom · 🏛 Arsip Pemenang Prediksi. */
var boardTab = "player", boardPeriod = "all", boardEv = "gda2027";
function rowSplitFor(r, period, evId){
  if(period === "event") return { pred: r.perEvent[evId] || 0 };
  var pred = 0;
  r.entries.forEach(function(en){
    var ok = period === "week" ? en.ts >= weekStartTime()
           : period === "month" ? en.ts >= monthStartTime()
           : true;
    if(ok) pred += en.pts;
  });
  return { pred: pred };
}
function periodLabel(){
  if(boardPeriod === "week")  return "Minggu Ini";
  if(boardPeriod === "month") return "Bulan Ini";
  if(boardPeriod === "event") return predEvById(boardEv).short;
  return "Akumulasi Musim 2027";
}
function renderBoard(){
  var perOpts =
    '<option value="week"'  + (boardPeriod === "week"  ? " selected" : "") + '>Minggu Ini</option>' +
    '<option value="month"' + (boardPeriod === "month" ? " selected" : "") + '>Bulan Ini</option>' +
    '<option value="event"' + (boardPeriod === "event" ? " selected" : "") + '>Per Acara Awards</option>' +
    '<option value="all"'   + (boardPeriod === "all"   ? " selected" : "") + '>Akumulasi Musim 2027</option>';
  var evOpts = "";
  PRED_EVENTS.forEach(function(e){
    evOpts += '<option value="' + e.id + '"' + (boardEv === e.id ? " selected" : "") + '>' + esc(e.name) + (e.soon ? " (Belum Dibuka)" : "") + '</option>';
  });
  elDetail.innerHTML =
    '<h2 class="fd-h">📊 Klasemen Prediksi Awards 2027</h2>' +
    '<span class="fd-sub">Papan peringkat khusus <b>Poin Prediksi Piala Awards Resmi</b> (Fitur 4) untuk Pemain &amp; Fandom sepanjang Musim 2027 — poin hanya datang dari tebakan awards yang tepat. Tie-breaker: tebakan Daesang terbanyak. Tab 🏛 menyimpan <b>Arsip Pemenang Prediksi</b> tiap acara.</span>' +
    '<div class="fd-block">' +
      '<div class="fy-bar">' +
        '<div class="lb-tabs" id="lbTabs">' +
          '<button class="fy-tab' + (boardTab === "player" ? " active" : "") + '" data-act="lbtab" data-v="player">👤 Klasemen Pemain</button>' +
          '<button class="fy-tab' + (boardTab === "fandom" ? " active" : "") + '" data-act="lbtab" data-v="fandom">🔥 Klasemen Fandom</button>' +
          '<button class="fy-tab' + (boardTab === "hof" ? " active" : "") + '" data-act="lbtab" data-v="hof">🏛 Arsip Pemenang Prediksi</button>' +
        '</div>' +
        '<div class="lb-filters" id="lbFilters">' +
          '<label class="lb-filter"><span class="fp-sub">Periode:</span>' +
            '<select id="lbPeriod" aria-label="Filter periode klasemen">' + perOpts + '</select></label>' +
          '<label class="lb-filter" id="lbEvWrap"' + (boardPeriod === "event" ? "" : " hidden") + '><span class="fp-sub">Acara:</span>' +
            '<select id="lbEvSel" aria-label="Pilih acara awards">' + evOpts + '</select></label>' +
        '</div>' +
      '</div>' +
      '<div id="lbList"></div>' +
    '</div>';
  var perSel = document.getElementById("lbPeriod");
  perSel.value = boardPeriod;
  perSel.addEventListener("change", function(){
    boardPeriod = this.value;
    var wrap = document.getElementById("lbEvWrap");
    if(wrap) wrap.hidden = boardPeriod !== "event";
    paintBoard();
  });
  var evSel = document.getElementById("lbEvSel");
  if(evSel) evSel.addEventListener("change", function(){ boardEv = this.value; paintBoard(); });
  paintBoard();
}
function boardHead(){
  return '<div class="lb-head pred5">' +
    '<span class="lbh-rank">#</span>' +
    '<span class="lbh-name">Pemain</span>' +
    '<span class="lbh-fan">Fandom</span>' +
    '<span class="lbh-part">Tebakan Daesang</span>' +
    '<span class="lbh-total">Poin Prediksi</span>' +
  '</div>';
}
function sortScored(rows, period, evId){
  var scored = rows.map(function(r){
    var sp = rowSplitFor(r, period, evId);
    return { r: r, sp: sp, tot: sp.pred };
  });
  scored.sort(function(a, b){
    return b.tot - a.tot || (b.r.dae - a.r.dae) || (a.r.name < b.r.name ? -1 : 1);
  });
  return scored;
}
function paintBoard(){
  var tabs = document.getElementById("lbTabs");
  if(tabs) tabs.querySelectorAll(".fy-tab").forEach(function(b){
    b.classList.toggle("active", b.dataset.v === boardTab);
  });
  var list = document.getElementById("lbList");
  if(!list) return;
  if(boardTab === "player"){
    var scored = sortScored(playerRows(), boardPeriod, boardEv);
    var html = boardHead();
    var shown = 0;
    scored.forEach(function(it){
      var r = it.r, sp = it.sp;
      if(boardPeriod !== "all" && it.tot === 0 && !r.me) return;   /* pemain tanpa poin pada periode aktif disembunyikan */
      shown++;
      var medal = shown === 1 ? " g1" : (shown === 2 ? " g2" : (shown === 3 ? " g3" : ""));
      html += '<div class="lb-row lb-merge pred5' + (r.me ? " me" : "") + '">' +
        '<span class="lb-rank' + medal + '">' + shown + '</span>' +
        '<span class="lb-name">' + esc(r.name) + (r.me ? " <span style=\"color:var(--accent)\">(kamu)</span>" : "") + '</span>' +
        '<span class="lb-fanchip">' + esc(r.fandom || "—") + '</span>' +
        '<span class="lb-part"><b>' + r.dae + '</b><i>Daesang</i></span>' +
        '<span class="lb-pts">' + fmtID(it.tot) + '</span>' +
      '</div>';
    });
    html += '<span class="fd-sub" style="margin-top:12px">💡 Periode aktif: <b>' + periodLabel() + '</b> · tie-breaker: tebakan Daesang terbanyak · poin hanya dari Prediksi Piala Awards Resmi (Fitur 4).</span>';
    if(userTotal() === 0){
      html += '<span class="fd-sub">💡 Belum punya poin? Isi tebakanmu di Prediksi Piala Awards Resmi 2027 lalu klaim Ronde Demo GDA 2027 (total s.d. +700 per acara, termasuk 🔥 Bonus Jackpot Sapu Bersih +100).</span>';
    }
    /* [GRAND LAUNCH 2027] clean empty state — tanpa tabel kosong yang terlihat seperti error */
    if(shown === 0){
      html += fdSeasonCard("board").replace("<b>✨", "<b>📊");
    }
    list.innerHTML = html;
  } else if(boardTab === "fandom"){
    /* [MULTI-FANDOM] Pembagian poin klasemen fandom yang adil — poin pemain
       dibagi rata ke fandom pilihannya (1 → 100% · 2 → 50/50 · 3 → 33,3/33,3/33,3)
       sehingga memilih banyak fandom TIDAK menggandakan poin. Pemain tanpa
       fandom (🎧 Solo Player) hanya tercatat di Klasemen Individu. */
    var agg = {};
    sortScored(playerRows(), boardPeriod, boardEv).forEach(function(it){
      var r = it.r;
      var fl = (r.fanList && r.fanList.length) ? r.fanList : (r.fandom ? [r.fandom] : []);
      if(!fl.length) return;
      var share = it.tot / fl.length;
      var sharePred = it.sp.pred / fl.length;
      fl.forEach(function(f){
        if(!agg[f]) agg[f] = { name: f, pred: 0, tot: 0, n: 0, mvp: null, me: false };
        agg[f].pred += sharePred;
        agg[f].tot += share;
        agg[f].n += 1;
        if(!agg[f].mvp || it.tot > agg[f].mvp.tot) agg[f].mvp = { name: r.name, tot: it.tot };
        if(r.me) agg[f].me = true;
      });
    });
    var fanRows = Object.keys(agg).map(function(k){ return agg[k]; })
      .filter(function(f){ return boardPeriod === "all" || f.tot > 0; })
      .sort(function(a, b){ return b.tot - a.tot; });
    var html2 = '<span class="fd-sub" style="margin-bottom:12px">Total Poin Prediksi per fandom · Rata-Rata Poin/Pemain · MVP — periode aktif: <b>' + periodLabel() + '</b>. Pembagian adil multi-fandom: 2 fandom menyumbang 50% · 50%, 3 fandom 33,3% × 3 — tanpa penggandaan poin; 🎧 Solo Player (0 fandom) hanya tercatat di klasemen individu.</span>';
    fanRows.forEach(function(f, i){
      var avg = f.n ? f.tot / f.n : 0;
      html2 += '<div class="lb-fan' + (f.me ? " me" : "") + '">' +
        '<div class="lb-fan-name">' + (i === 0 ? "👑 " : "🔥 ") + esc(f.name) + (f.me ? " <span style=\"color:var(--accent)\">(fandommu)</span>" : "") + '</div>' +
        '<div class="lb-fan-split">' +
          '<span class="lb-part pred"><b>' + fmtID(f.pred) + '</b><i>Poin Prediksi</i></span>' +
          '<span class="lb-plus">=</span>' +
          '<span class="lb-tot">' + fmtID(f.tot) + ' pts</span>' +
        '</div>' +
        '<div class="lb-fan-stats">' +
          '<span class="lb-fan-stat"><b>' + f.n + '</b>Pemain</span>' +
          '<span class="lb-fan-stat"><b>' + fmtDec(avg) + '</b>Rata-Rata Poin/Pemain</span>' +
          '<span class="lb-fan-stat"><b class="mvp">' + esc(f.mvp ? f.mvp.name : "—") + ' · ' + fmtID(f.mvp ? f.mvp.tot : 0) + ' pts</b>MVP Fandom</span>' +
        '</div></div>';
    });
    /* [GRAND LAUNCH 2027] clean empty state klasemen fandom */
    if(!fanRows.length){
      html2 += fdSeasonCard("board");
    }
    list.innerHTML = html2;
  } else {
    paintPredArchive();
  }
}

/* ---------- 🏛 ARSIP PEMENANG PREDIKSI (per acara Musim 2027) ---------- */
function paintPredArchive(){
  var list = document.getElementById("lbList");
  if(!list) return;
  var html = '<span class="fd-sub" style="margin-bottom:12px">Arsip hasil prediksi per acara awards Musim 2027 — Top 3 pemain terbaik &amp; fandom terkuat setiap acara yang sudah selesai. Acara yang belum dibuka menunggu nominasi resmi.</span>';
  PRED_EVENTS.forEach(function(e){
    if(e.soon){
      html += '<div class="hof-sec"><div class="fd-block-h">🔒 ' + esc(e.name) + '</div>' +
        '<div class="hof-fanwin">Segera Hadir — Menunggu Nominasi Resmi · jadwal: ' + esc(e.when) + (e.venue ? ' · ' + esc(e.venue) : '') + '. Arsip pemenang tampil setelah acara berjalan.</div></div>';
      return;
    }
    var scored = sortScored(playerRows(), "event", e.id).filter(function(x){ return x.tot > 0; });
    var agg = {};
    scored.forEach(function(x){
      /* [MULTI-FANDOM] share poin dibagi rata ke fandom pilihan pemain */
      var fl = (x.r.fanList && x.r.fanList.length) ? x.r.fanList : (x.r.fandom ? [x.r.fandom] : []);
      if(!fl.length) return;
      var share = x.tot / fl.length;
      fl.forEach(function(f){ agg[f] = (agg[f] || 0) + share; });
    });
    var fanRows = Object.keys(agg).map(function(k){ return { name: k, tot: agg[k] }; })
      .sort(function(a, b){ return b.tot - a.tot; });
    var topFan = fanRows[0];
    html += '<div class="hof-sec"><div class="fd-block-h">' + (e.demo ? "🎁 " : "🏅 ") + esc(e.name) + '</div>';
    if(scored.length){
      html += '<div class="hof-mvp-grid">';
      scored.slice(0, 3).forEach(function(x, i){
        html += '<div class="hof-mvp-card' + (i === 0 ? " first" : "") + (x.r.me ? " me" : "") + '">' +
          '<span class="hof-mvp-rank">Top ' + (i + 1) + '</span>' +
          pwAvatar(x.r.name, "sm") +
          '<span class="hof-mvp-name">' + esc(x.r.name) + '</span>' +
          '<span class="hof-mvp-pts">' + fmtID(x.tot) + ' pts</span>' +
        '</div>';
      });
      html += '</div>';
    } else {
      html += '<div class="hof-mvp-grid"><div class="hof-row" style="grid-column:1/-1"><span class="hof-k">Belum ada poin pada acara ini.</span></div></div>';
    }
    html += topFan
      ? '<div class="hof-fanwin">🔥 Fandom Terkuat: <b>' + esc(topFan.name) + '</b> · ' + fmtID(topFan.tot) + ' pts</div>'
      : '<div class="hof-fanwin">Fandom terkuat acara ini menyusul setelah ada poin tercatat.</div>';
    html += '</div>';
  });
  list.innerHTML = html;
}

/* ---------- FITUR 5: ULASAN & RATING ALBUM (Kirim & Konfirmasi Ulasan ✔️) ----------
   Alur 1 pengguna = 1 ulasan per album:
   · rating bintang, Best Track pribadi & kesan disimpan sebagai DRAF;
   · skor rata-rata album, skor rata-rata per lagu komunitas, dan pratinjau
     Kartu Ulasan PNG baru berubah RESMI setelah tombol "Kirim & Konfirmasi
     Ulasan ✔️" ditekan (dengan animasi + notifikasi perubahan skor);
   · setelah terkonfirmasi tombol berubah menjadi "Edit Ulasan Saya ✏️" —
     mengedit nilai tidak menambah ulasan kedua, hanya menggantikan
     kontribusi ulasan lama saat dikirim ulang. */
var albCur = "drip";
var albEditing = {};   /* { albumId: true } mode edit setelah konfirmasi */
function albById(id){
  for(var i = 0; i < ALBUMS.length; i++) if(ALBUMS[i].id === id) return ALBUMS[i];
  return ALBUMS[0];
}
function rateOf(albumId){
  if(!rateData[albumId]) rateData[albumId] = { stars: {}, best: null, note: "", confirmed: false, finalStars: {}, finalBest: null, finalNote: "" };
  var r = rateData[albumId];
  if(!r.stars) r.stars = {};
  if(!r.finalStars) r.finalStars = {};
  if(r.confirmed === undefined) r.confirmed = false;
  return r;
}
function albEditable(albumId){ return !rateOf(albumId).confirmed || !!albEditing[albumId]; }
function renderAlbum(){
  elDetail.innerHTML =
    '<h2 class="fd-h">📝 Ulasan &amp; Rating Album Komunitas</h2>' +
    '<span class="fd-sub">Mencakup semua rilisan — Full Album, Mini Album/EP, dan Single Album. Pilih album di papan Top Rated Albums, beri rating bintang 1–5 pribadi per lagu, tentukan Best Track pribadimu, tulis 1 baris kesan singkat (opsional, maks. 80 karakter), lalu tekan <b>Kirim &amp; Konfirmasi Ulasan ✔️</b> — skor rata-rata album, skor per lagu komunitas, dan pratinjau Kartu Ulasan PNG baru berubah resmi setelah ulasan terkonfirmasi (dengan animasi perubahan skor). Tombol berubah menjadi <b>Edit Ulasan Saya ✏️</b> agar tetap <b>1 pengguna = 1 ulasan per album</b>. Cetak kartu ulasan PNG ber-watermark PulseWave. Fitur ini murni komunitas — tidak menambah poin klasemen.</span>' +
    '<div class="fd-chiprow">' +
      '<span class="fd-chip">Rating 1–5 per lagu</span>' +
      '<span class="fd-chip gold">👑 Best Track Komunitas otomatis</span>' +
      '<span class="fd-chip">Best Track pribadi</span>' +
      '<span class="fd-chip hot">✔️ Kirim &amp; Konfirmasi dulu</span>' +
      '<span class="fd-chip ok">1 pengguna = 1 ulasan per album</span>' +
      '<span class="fd-chip">Kartu PNG ber-watermark</span>' +
      '<span class="fd-chip">Tanpa poin klasemen</span>' +
    '</div>' +
    '<div class="fd-block"><div class="fd-block-h">🏅 Top Rated Albums — skor komunitas <span class="pe-msg" style="font-weight:600">· skor berubah resmi setelah ulasan dikonfirmasi</span></div><div class="alb-grid" id="albGrid"></div></div>' +
    '<div class="fd-block">' +
      '<div class="fd-block-h" id="albCurH"></div>' +
      '<div class="alb-tracks" id="albTracks"></div>' +
      '<div class="alb-notebox">' +
        '<input id="albNote" maxlength="80" placeholder="Tulis 1 baris kesan singkat (opsional, maks. 80 karakter)..." aria-label="Kesan singkat">' +
        '<span class="alb-count" id="albCount">0/80</span>' +
      '</div>' +
      '<div class="y-confirmbar alb-confirmbar" id="albConfirmBar"></div>' +
      '<div class="pe-actions">' +
        '<button class="btn-fd ghost" data-act="png">🖨️ Cetak Kartu Ulasan PNG</button>' +
        '<span class="pe-msg" id="pngMsg">Kartu di-watermark PulseWave &amp; diunduh sebagai PNG.</span>' +
      '</div>' +
      '<div id="pngHolder"></div>' +
    '</div>';
  paintAlbums();
  paintTracks();
  refreshPngPreview(false);
  var noteEl = document.getElementById("albNote");
  noteEl.value = rateOf(albCur).note || "";
  document.getElementById("albCount").textContent = (noteEl.value.length) + "/80";
  noteEl.addEventListener("input", function(){
    var r = rateOf(albCur);
    r.note = this.value;
    saveJSON(RATE_KEY, rateData);
    document.getElementById("albCount").textContent = this.value.length + "/80";
  });
}
function syncConfirmBar(){
  var bar = document.getElementById("albConfirmBar");
  if(!bar) return;
  var alb = albById(albCur);
  var ur = rateOf(albCur);
  var editing = albEditing[albCur];
  var hasAny = false, k;
  for(k in ur.stars) if(ur.stars[k]) hasAny = true;
  if(ur.confirmed && !editing){
    bar.innerHTML =
      '<span class="pe-msg ok">✅ Ulasan terkonfirmasi — 1 ulasan resmi darimu untuk album ini sudah dihitung ke skor komunitas &amp; pratinjau PNG.</span>' +
      '<button class="btn-pb ghost" data-act="albedit">Edit Ulasan Saya ✏️</button>';
  } else if(editing){
    bar.innerHTML =
      '<span class="pe-msg">✏️ Mode edit ulasan — ubah rating/Best Track/kesan lalu kirim ulang. Skor komunitas tetap memakai ulasan terkonfirmasi terakhir sampai kamu menekan kirim.</span>' +
      '<button class="btn-pb" data-act="albconfirm"' + (hasAny ? "" : " disabled") + '>Kirim &amp; Konfirmasi Ulasan ✔️</button>';
  } else {
    bar.innerHTML =
      '<span class="pe-msg">◉ Draf ulasan — rating &amp; kesanmu belum terkirim, skor komunitas belum berubah. Beri minimal 1 rating bintang lalu tekan kirim.</span>' +
      '<button class="btn-pb" data-act="albconfirm"' + (hasAny ? "" : " disabled") + '>Kirim &amp; Konfirmasi Ulasan ✔️</button>';
  }
  bar.dataset.alb = alb.id;
}
function albConfirm(){
  var alb = albById(albCur);
  var ur = rateOf(albCur);
  var hasAny = false, k;
  for(k in ur.stars) if(ur.stars[k]) hasAny = true;
  if(!hasAny){ fdToast("⚠️ Beri rating minimal 1 lagu (1–5 bintang) sebelum mengirim ulasan.", "err"); return; }
  var oldAvg = albumAvg(alb);
  var oldTracks = alb.tracks.map(function(t, i){ return commAvg(alb.id, i); });
  ur.finalStars = {};
  for(k in ur.stars) ur.finalStars[k] = ur.stars[k];
  ur.finalBest = ur.best;
  ur.finalNote = ur.note || "";
  ur.confirmed = true;
  delete albEditing[albCur];
  saveJSON(RATE_KEY, rateData);
  var newAvg = albumAvg(alb);
  var diff = newAvg - oldAvg;
  paintAlbums();
  paintTracks();
  syncConfirmBar();
  refreshPngPreview(true);
  /* animasi perubahan skor yang jelas: kartu album + baris lagu yang skornya bergeser */
  if(Math.abs(diff) > 0.004){
    var card = document.querySelector('.alb-card[data-id="' + albCur + '"]');
    if(card){ card.classList.remove("score-flash"); void card.offsetWidth; card.classList.add("score-flash"); }
  }
  var rows = document.querySelectorAll("#albTracks .atr");
  alb.tracks.forEach(function(t, i){
    if(Math.abs(commAvg(alb.id, i) - oldTracks[i]) > 0.004 && rows[i]){
      rows[i].classList.remove("score-flash"); void rows[i].offsetWidth; rows[i].classList.add("score-flash");
    }
  });
  fdToast("✅ Ulasan “" + alb.title + "” terkirim & dikonfirmasi — skor rata-rata album resmi berubah: " +
    fmtDec(oldAvg, 2) + " → " + fmtDec(newAvg, 2) + " (" + (diff >= 0 ? "▲ +" : "▼ −") + fmtDec(Math.abs(diff), 2) +
    "). Pratinjau Kartu Ulasan PNG ikut diperbarui. 1 pengguna = 1 ulasan per album.", "ok");
}
function albEdit(){
  if(!rateOf(albCur).confirmed) return;
  albEditing[albCur] = true;
  syncConfirmBar();
  paintTracks();
  fdToast("✏️ Mode edit ulasan aktif — perubahan belum dihitung ke skor komunitas sampai kamu menekan Kirim & Konfirmasi Ulasan lagi (1 ulasan darimu digantikan, bukan ditambah).", "info");
}
/* Pratinjau Kartu Ulasan PNG — hanya diperbarui resmi setelah konfirmasi */
function refreshPngPreview(flash){
  var holder = document.getElementById("pngHolder");
  var msg = document.getElementById("pngMsg");
  if(!holder) return;
  var alb = albById(albCur);
  holder.innerHTML = buildPngCard(alb);
  var card = holder.firstElementChild;
  if(card && flash){
    card.classList.remove("png-flash"); void card.offsetWidth; card.classList.add("png-flash");
  }
  if(msg && flash){
    msg.textContent = "✅ Pratinjau Kartu Ulasan PNG resmi diperbarui dari ulasan terkonfirmasi.";
    msg.className = "pe-msg ok";
  }
}
function paintAlbums(){
  var sorted = ALBUMS.slice().sort(function(a, b){ return albumAvg(b) - albumAvg(a); });
  var html = "";
  sorted.forEach(function(alb, i){
    var avg = albumAvg(alb);
    html += '<div class="alb-card' + (alb.id === albCur ? " active" : "") + '" data-act="alb" data-id="' + alb.id + '" role="button" tabindex="0" aria-label="Pilih album ' + esc(alb.title) + '">' +
      '<span class="alb-type">Rank ' + (i + 1) + ' · ' + esc(alb.type) + (rateOf(alb.id).confirmed ? ' · ✅ ulasanmu terkonfirmasi' : '') + '</span>' +
      '<div class="alb-title">' + esc(alb.title) + '</div>' +
      '<div class="alb-artist">' + esc(alb.artist) + '</div>' +
      '<div class="alb-score"><span class="alb-stars">' + starGlyphs(avg) + '</span><b>' + fmtDec(avg, 2) + '</b></div>' +
    '</div>';
  });
  var g = document.getElementById("albGrid");
  g.innerHTML = html;
  g.querySelectorAll(".alb-card").forEach(function(c){
    c.addEventListener("click", function(){
      albCur = c.dataset.id;
      paintAlbums(); paintTracks(); syncNote(); syncConfirmBar();
      var ph = document.getElementById("pngHolder"); if(ph) ph.innerHTML = "";
      var pm = document.getElementById("pngMsg");
      if(pm){ pm.textContent = "Kartu di-watermark PulseWave & diunduh sebagai PNG (html2canvas)."; pm.className = "pe-msg"; }
    });
  });
}
function syncNote(){
  var noteEl = document.getElementById("albNote");
  noteEl.value = rateOf(albCur).note || "";
  document.getElementById("albCount").textContent = noteEl.value.length + "/80";
}
function paintTracks(){
  var alb = albById(albCur);
  var ur = rateOf(albCur);
  var bestC = albumBest(alb);
  var editable = albEditable(albCur);
  document.getElementById("albCurH").textContent = "💿 Tracklist — " + alb.title + " · " + alb.artist + " (" + alb.type + ", rilis " + alb.rel + ")";
  var html = "";
  alb.tracks.forEach(function(t, i){
    var ca = commAvg(alb.id, i);
    var us = ur.stars[i] || 0;
    var lockCls = editable ? "" : " locked";
    var lockTitle = editable ? "" : ' title="Terkunci — tekan tombol Edit Ulasan Saya ✏️ dulu untuk mengubah nilai"';
    html += '<div class="atr">' +
      '<span class="atr-no">' + (i + 1) + '</span>' +
      '<span class="atr-name">' + esc(t) + (i === bestC ? ' <span class="atr-best">👑 Best Track Komunitas</span>' : "") + '</span>' +
      '<span class="stars static avg" title="Skor rata-rata komunitas' + (ur.confirmed && ur.finalStars[i] ? ' — sudah termasuk ulasan terkonfirmasimu' : '') + '">' + starGlyphs(ca) + '</span>' +
      '<span class="atr-avg">⭐ ' + fmtDec(ca, 2) + '</span>' +
      '<span class="stars' + lockCls + '" title="' + (editable ? "Rating pribadimu" : "Terkunci — tekan tombol Edit Ulasan Saya ✏️ dulu untuk mengubah nilai") + '">' +
        [1, 2, 3, 4, 5].map(function(s){
          return '<button data-act="rate" data-i="' + i + '" data-s="' + s + '" class="' + (us >= s ? "on" : "") + '" aria-label="Beri ' + s + ' bintang untuk ' + esc(t) + '">★</button>';
        }).join("") +
      '</span>' +
      '<button class="atr-best' + (ur.best === i ? "" : '" style="opacity:.45') + '" data-act="best" data-i="' + i + '" aria-label="Pilih Best Track pribadi">' + (ur.best === i ? "👑 Best Track Pribadi" : "Pilih Best Pribadi") + '</button>' +
    '</div>';
  });
  document.getElementById("albTracks").innerHTML = html;
  syncConfirmBar();
}
function buildPngCard(alb){
  var ur = rateOf(alb.id);
  var bestC = albumBest(alb);
  var avg = albumAvg(alb);
  var stars = ur.confirmed ? ur.finalStars : ur.stars;
  var myBest = ur.confirmed ? ur.finalBest : ur.best;
  var myNote = ur.confirmed ? ur.finalNote : ur.note;
  var rows = "";
  alb.tracks.forEach(function(t, i){
    var us = stars[i] || 0;
    var st = us ? starGlyphs(us) : starGlyphs(commAvg(alb.id, i));
    rows += '<div class="png-tr"><span class="no">' + (i + 1) + '</span><span class="nm">' + esc(t) + '</span>' +
      (i === bestC ? '<span class="png-best">👑 Komunitas</span>' : "") +
      (myBest === i ? '<span class="png-best">👑 Pribadi</span>' : "") +
      '<span class="st">' + st + '</span></div>';
  });
  var dateStr = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  var html =
    '<div class="png-card">' +
      '<div class="png-head">' +
        '<span class="png-brand"><span class="png-logo">🎵</span>PULSEWAVE · Kartu Ulasan Komunitas</span>' +
        '<span class="png-date">' + esc(dateStr) + '</span>' +
      '</div>' +
      '<div class="png-alb">' +
        '<div class="png-alb-title">' + esc(alb.title) + '</div>' +
        '<div class="png-alb-sub">' + esc(alb.artist) + ' · ' + esc(alb.type) + ' · rilis ' + esc(alb.rel) + '</div>' +
        '<div class="png-score">Skor rata-rata komunitas: <b>' + fmtDec(avg, 2) + '</b> ' + starGlyphs(avg) +
          (ur.confirmed ? '<span class="png-status ok">✅ ulasan terkonfirmasi</span>' : '<span class="png-status">◉ draf ulasan</span>') + '</div>' +
      '</div>' +
      rows +
      (myNote ? '<div class="png-note">“' + esc(myNote) + '”</div>' : '<div class="png-note">“—”</div>') +
      '<div class="png-foot">' +
        '<span>' + esc(player.username || "Tamu") + ' · ' + esc(fandomsLabel()) + '</span>' +
        '<span class="png-wm"><span class="png-logo" style="width:22px;height:22px;font-size:11px">🎵</span>PULSEWAVE © watermark</span>' +
      '</div>' +
    '</div>';
  return html;
}
function printPng(){
  var alb = albById(albCur);
  var holder = document.getElementById("pngHolder");
  var msg = document.getElementById("pngMsg");
  if(!holder.firstElementChild) holder.innerHTML = buildPngCard(alb);
  if(typeof html2canvas !== "function"){
    msg.textContent = "⚠️ Pustaka html2canvas belum termuat — periksa koneksi internet lalu coba lagi.";
    msg.className = "pe-msg err";
    return;
  }
  msg.textContent = "⏳ Merender kartu PNG...";
  msg.className = "pe-msg";
  html2canvas(holder.firstElementChild, { scale: 2, backgroundColor: null, useCORS: true }).then(function(cv){
    var a = document.createElement("a");
    a.download = "pulsewave-ulasan-" + alb.id + ".png";
    a.href = cv.toDataURL("image/png");
    document.body.appendChild(a);
    a.click();
    a.remove();
    msg.textContent = "✅ Kartu ulasan PNG terunduh — ber-watermark PulseWave.";
    msg.className = "pe-msg ok";
  }).catch(function(){
    msg.textContent = "⚠️ Gagal merender kartu. Coba lagi.";
    msg.className = "pe-msg err";
  });
}

/* ---------- FITUR 6: SILSILAH (Grid Kartu Agensi + detail per agensi) ----------
   Tampilan awal: Grid 5 Kartu Agensi Utama (YG · SM · HYBE Labels · JYP ·
   Agensi Besar Lainnya) berisi tahun berdiri, jumlah grup utama & contoh grup
   ikonik. Klik kartu → grid disembunyikan, tombol "← Kembali ke Daftar Agensi"
   muncul, dan tampilan detail berisi sejarah, gaya musik, asal proyek survival
   (WIN · YG Treasure Box · R U Next? dll), lalu pohon silsilah Gen 2 → Gen 5
   (HYBE dikelompokkan per sub-label) dengan badge 📊 Data Tersedia yang bisa
   diklik langsung menuju profil artis di artis.html. */
var treeCur = -1;   /* indeks agensi aktif — -1 = grid daftar agensi */
function renderTree(){
  if(treeCur < 0) renderTreeGrid(); else renderTreeAgency(treeCur);
}
function renderTreeGrid(){
  var html = '<h2 class="fd-h">🧬 Pohon Silsilah &amp; Hubungan Antar Grup</h2>' +
    '<span class="fd-sub">Mulai dari <b>Grid 5 Kartu Agensi Utama</b> di bawah — klik salah satu kartu agensi untuk membuka penjelasan lengkap sejarah, gaya musik, asal proyek survival, dan pohon silsilah &amp; hubungan antar-grup Gen 2 → Gen 5 milik agensi tersebut. Badge <b>📊 Data Tersedia</b> di pohon bisa diklik langsung menuju <b>profil artis terkait di artis.html</b>.</span>' +
    '<div class="fd-chiprow">' +
      '<span class="fd-chip">5 agensi utama</span>' +
      '<span class="fd-chip">Gen 2 → Gen 5</span>' +
      '<span class="fd-chip">6 sub-label HYBE</span>' +
      '<span class="fd-chip">Cabang solo &amp; sub-unit</span>' +
      '<span class="fd-chip ok">📊 = klik ke profil artis</span>' +
    '</div>' +
    '<div class="fd-block"><div class="fd-block-h">🏢 Daftar Agensi Utama — pilih untuk membuka silsilah lengkap</div>' +
      '<div class="ag-grid" id="agGrid">';
  TREE.forEach(function(ag, i){
    html += '<button class="ag-card" data-act="agopen" data-i="' + i + '" aria-label="Buka silsilah ' + esc(ag.name) + '" style="--agc:' + ag.color + '">' +
      '<span class="ag-dot"></span>' +
      '<span class="ag-name">' + esc(ag.name) + '</span>' +
      '<span class="ag-meta">🏢 Berdiri <b>' + esc(String(ag.founded)) + '</b> · <b>' + groupCount(ag) + '</b> grup utama terdaftar</span>' +
      '<span class="ag-iconic">' + ag.iconic.map(function(n){ return '<i>' + esc(n) + '</i>'; }).join("") + '</span>' +
      '<span class="ag-cta">Jelajahi Silsilah →</span>' +
    '</button>';
  });
  html += '</div>' +
    '<p class="tagency-note">📌 Kartu agensi memuat ringkasan (tahun berdiri, jumlah grup utama, contoh grup ikonik); detail lengkap — sejarah, gaya musik, asal proyek survival seperti WIN · YG Treasure Box · R U Next?, ekspansi sub-unit &amp; cabang debut solo member — dibuka saat kartu diklik. Angka merupakan simulasi demo.</p></div>';
  elDetail.innerHTML = html;
  setNavBack("← Kembali ke Menu Fandom", closeFeat);
  elDetail.scrollIntoView({ behavior: "smooth", block: "start" });
}
function renderTreeAgency(idx){
  var ag = TREE[idx];
  if(!ag){ treeCur = -1; renderTreeGrid(); return; }
  var html =
    '<h2 class="fd-h ag-h"><span class="tagency-dot" style="background:' + ag.color + '"></span>' + esc(ag.name) + '</h2>' +
    '<div class="fd-chiprow">' +
      '<span class="fd-chip">🏢 Berdiri ' + esc(String(ag.founded)) + '</span>' +
      '<span class="fd-chip">👤 ' + esc(ag.founder) + '</span>' +
      '<span class="fd-chip gold">🎤 ' + groupCount(ag) + ' grup utama terdaftar</span>' +
      '<span class="fd-chip">Gen 2 → Gen 5</span>' +
      '<span class="fd-chip ok">📊 = klik ke profil artis</span>' +
    '</div>' +
    '<div class="fd-block ag-story">' +
      '<div class="fd-block-h">📖 Sejarah Agensi</div><p class="ag-p">' + esc(ag.history) + '</p>' +
      '<div class="fd-block-h">🎵 Gaya Musik Khas</div><p class="ag-p">' + esc(ag.style) + '</p>' +
      '<div class="fd-block-h">🎯 Proyek Survival &amp; Jalur Debut</div><p class="ag-p">' + esc(ag.survival) + '</p>' +
    '</div>' +
    '<div class="fd-block"><div class="fd-block-h">🌳 Pohon Silsilah &amp; Hubungan Antar Grup — Gen 2 → Gen 5</div><div class="tree-wrap">';
  if(ag.labels){
    html += '<p class="ag-sub">Pengelompokan per sub-label — tiap sub-label punya pipeline debut dan cabang sub-unit/solo sendiri:</p>';
    ag.labels.forEach(function(lb){
      html += '<div class="tlabel"><div class="tlabel-name">' + esc(lb.name) + '</div><div class="tree-groups">' + groupsHTML(lb.groups) + '</div></div>';
    });
  } else {
    html += '<div class="tree-groups">' + groupsHTML(ag.groups) + '</div>';
  }
  html += '</div><p class="tagency-note">📌 Tahun debut mengikuti tanggal debut resmi masing-masing artis. Badge <b>📊 Data Tersedia</b> hanya muncul untuk artis yang sudah punya dataset statistik lengkap di PulseWave — klik badge untuk membuka <b>Halaman Profil Artis</b> (Totals 3 Platform + katalog YouTube/Spotify/MelOn) tanpa mengubah Fokus Artis global; artis lain tampil <b>Menunggu data</b> dan menyusul saat dataset-nya siap. Angka statistik merupakan simulasi demo.</p></div>';
  elDetail.innerHTML = html;
  /* Tombol ← Kembali ke Daftar Agensi tampil di Navbar (sebelah logo) */
  setNavBack("← Kembali ke Daftar Agensi", function(){
    treeCur = -1;
    renderTreeGrid();
  });
  elDetail.scrollIntoView({ behavior: "smooth", block: "start" });
}
function groupCount(ag){
  var n = 0;
  if(ag.labels) ag.labels.forEach(function(lb){ n += lb.groups.length; });
  else n = ag.groups.length;
  return n;
}
function groupsHTML(groups){
  var html = "";
  groups.forEach(function(g){
    html += '<div class="tgroup">' +
      '<div class="tg-head"><span class="tg-name">' + esc(g.name) + '</span>' +
        '<span class="tg-gen">Gen ' + g.gen + '</span>' +
        (g.data ? '<button class="tdata" data-act="stat" data-art="' + esc(g.name) + '">📊 Data Tersedia</button>' : '<span class="tdata nodata">Menunggu data</span>') +
      '</div>' +
      '<div class="tg-year">Debut resmi ' + g.debut + (g.agency ? ' · ' + esc(g.agency) : "") + '</div>' +
      (g.subs && g.subs.length ? '<div class="tg-subs">' + g.subs.map(function(s){
        return s.data ? '<button class="tdata" data-act="stat" data-art="' + esc(s.n) + '">📊 ' + esc(s.n) + '</button>'
                      : '<span class="tchip solo">' + esc(s.n) + '</span>';
      }).join("") + '</div>' : "") +
    '</div>';
  });
  return html;
}

/* ---------- FITUR 8: PWMA 2027 (33 Kategori Final · 4 formula bobot adil · tabel skor objektif) ----------
   Fan Voting kolom diambil dari suara Polling Tahunan 2027 (Kartu 3) — tanpa
   voting terpisah. Stage Impact dari panggung Acara Besar/Awards & Festival
   (events.html) · TikTok Viral Impact dari Kartu 9. */
var pwmaTab = "dae";
var pwmaCat = { dae: "d-artist", bon: "b-art10" };
var pwmQ = "";          /* filter cepat PWMA: teks pencarian */
var pwmGrp = "all";     /* filter cepat PWMA: grup kategori bonsang (all | top10 | genre) */
function allCats(){ return CATS_DAE.concat(CATS_BON); }
function catById(id){
  var c = null;
  allCats().forEach(function(x){ if(x.id === id) c = x; });
  return c;
}
function pwmCurCat(){
  var c = catById(pwmaTab === "dae" ? pwmaCat.dae : pwmaCat.bon);
  return c || (pwmaTab === "dae" ? CATS_DAE[0] : CATS_BON[0]);
}
function renderPWMA(){
  pwmQ = ""; pwmGrp = "all";   /* reset filter cepat saat fitur dibuka */
  elDetail.innerHTML =
    '<h2 class="fd-h">👑 PulseWave Music Awards 2027 <span class="pwma-tag">PWMA — Official Scoreboard</span></h2>' +
    '<span class="fd-sub">Papan skor resmi PulseWave untuk <b>33 Kategori Final Musim 2027</b> — Total Score 0,00–100,00 per kandidat dihitung otomatis dari 5 komponen data website dan diurutkan dari tertinggi. Kolom <b>Fan Voting</b> ditarik otomatis dari suara <b>Polling Tahunan 2027</b> (Kartu 3).</span>' +
    '<div class="fd-block"><div class="pwm-hero">' +
      '<div class="pwm-hero-h"><span class="pwm-title">🏆 33 Kategori Final — 👑 15 Daesang + 🏅 3 Top 10 Bonsang + 🌟 15 Spesial/Genre</span>' +
        '<span class="fd-chip gold">Periode kelayakan: 1 Des 2026 – 30 Nov 2027</span>' +
        '<span class="fd-chip hot">⚡ Wildcard Desember</span>' +
        '<span class="fd-chip">♻️ Rollover ke PWMA 2028</span>' +
      '</div>' +
      '<div class="pwm-formula">' +
        '<div class="pwm-wcell"><b>Digital</b><span>Streaming<br>MelOn + Spotify</span></div>' +
        '<div class="pwm-wcell"><b>Fisik</b><span>Penjualan Album<br>(0% utk kategori lagu)</span></div>' +
        '<div class="pwm-wcell"><b>Stage</b><span>Awards &amp; Festival<br>Events (tanpa music show)</span></div>' +
        '<div class="pwm-wcell cl"><b>TikTok</b><span>Viral Impact<br>Kartu 9</span></div>' +
        '<div class="pwm-wcell"><b>Fan</b><span>Fan Voting<br>Kartu 3</span></div>' +
      '</div>' +
      '<div class="pwm-fmlbar" aria-label="4 formula bobot adil PWMA">' +
        '<span class="pwm-fml"><b>F1 · Umum</b> — 30 Digital · 20 Fisik · 20 Stage · 15 TikTok · 15 Fan</span>' +
        '<span class="pwm-fml"><b>F2 · Album</b> — 25 Digital · 40 Fisik · 10 Stage · 5 TikTok · 20 Fan</span>' +
        '<span class="pwm-fml"><b>F3 · Lagu</b> — 50 Digital · 0 Fisik · 15 Stage · 20 TikTok · 15 Fan</span>' +
        '<span class="pwm-fml"><b>F4 · Panggung</b> — 10 Digital · 5 Fisik · 50 Stage · 20 TikTok · 15 Fan</span>' +
      '</div>' +
      '<p class="pwm-note">⚖️ <b>4 Formula Bobot Adil</b> — dipilih otomatis sesuai jenis kategori: <b>F1 Umum</b> (artis &amp; fandom), <b>F2 Album</b>, <b>F3 Lagu</b> (Fisik 0%), <b>F4 Panggung</b>. Komponen terhubung otomatis: Stage Impact dari Events, TikTok Viral dari Kartu 9, Fan Voting dari Kartu 3.</p>' +
    '</div></div>' +
    '<div class="fd-block">' +
      '<div class="pwm-maintabs" role="tablist" aria-label="Tab utama PWMA">' +
        '<button class="pwm-maintab dae' + (pwmaTab === "dae" ? " active" : "") + '" data-act="pwmtab" data-v="dae" role="tab"><b>👑 DAESANG</b><span>15 kategori · Top 10 nominasi</span></button>' +
        '<button class="pwm-maintab bon' + (pwmaTab === "bon" ? " active" : "") + '" data-act="pwmtab" data-v="bon" role="tab"><b>🏅 BONSANG</b><span>18 kategori · 3 Top 10 + 15 Spesial/Genre</span></button>' +
      '</div>' +
      '<div class="pwm-qfilter" id="pwmQFilter">' +
        '<label class="fy-search pwm-qsearch">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>' +
          '<input id="pwmQ" type="text" placeholder="Filter cepat: cari kategori / kandidat PWMA..." aria-label="Filter cepat kategori PWMA">' +
        '</label>' +
        '<div class="qf-chips" id="pwmGrpChips" role="group" aria-label="Filter grup kategori"></div>' +
      '</div>' +
      '<div class="pwm-pills" id="pwmPills" aria-label="Pilihan kategori"></div>' +
      '<div class="pwm-simrow"><button type="button" class="btn-fd ghost" data-sim="toggle" aria-expanded="false">🧮 Simulasi Suara Fans</button><span class="pwm-simhint">Geser suara Fan Voting kandidat &amp; lihat perubahan Total Score &amp; peringkat real-time — Digital, Fisik, Stage &amp; TikTok tetap terkunci.</span></div>' +
      '<div class="pwm-fanlink" id="pwmFanLink"></div>' +
      '<div class="pwm-gapstrip" id="pwmGap" aria-live="polite"></div>' +
      '<p class="pwm-legend">📊 Tiap sel: <span class="pwm-raw">angka mentah 0–99</span> → <b>poin bobot</b> (× bobot kategori) · Total Score 0,00–100,00 · diurutkan dari tertinggi.</p>' +
      '<div class="table-scroll2" id="pwmTable"></div>' +
      '<div class="pwm-sim-panel" id="pwmSimPanel" hidden></div>' +
    '</div>';
  var qInp = document.getElementById("pwmQ");
  if(qInp) qInp.addEventListener("input", function(){ pwmQ = this.value; paintPwmPills(); });
  paintPwma();
}
/* ---------- Filter cepat PWMA: grup kategori (chips) + pencarian ---------- */
function pwmFilteredCats(){
  var cats = (pwmaTab === "dae" ? CATS_DAE : CATS_BON);
  var q = pwmQ.trim().toLowerCase();
  return cats.filter(function(c){
    if(pwmaTab === "bon" && pwmGrp !== "all" && c.grp !== pwmGrp) return false;
    if(!q) return true;
    if(c.name.toLowerCase().indexOf(q) >= 0) return true;
    return (POOL[c.pool] || POOL.all).some(function(n){ return n.toLowerCase().indexOf(q) >= 0; });
  });
}
function paintPwmGrp(){
  var el = document.getElementById("pwmGrpChips");
  if(!el) return;
  var chips = '<button class="qf-chip' + (pwmGrp === "all" ? " active" : "") + '" data-act="pwmgrp" data-v="all">Semua (' + (pwmaTab === "dae" ? CATS_DAE.length : CATS_BON.length) + ')</button>';
  if(pwmaTab === "bon"){
    chips += '<button class="qf-chip' + (pwmGrp === "top10" ? " active" : "") + '" data-act="pwmgrp" data-v="top10">🏅 Top 10 Bonsang (3)</button>' +
             '<button class="qf-chip' + (pwmGrp === "genre" ? " active" : "") + '" data-act="pwmgrp" data-v="genre">🌟 Spesial &amp; Genre (15)</button>';
  }
  el.innerHTML = chips;
}
function paintPwmPills(){
  var wrap = document.getElementById("pwmPills");
  if(!wrap) return;
  var cur = pwmCurCat();
  var html = "";
  pwmFilteredCats().forEach(function(c){
    var n = (POOL[c.pool] || POOL.all).length;
    html += '<button class="pwm-pill' + (c.id === cur.id ? " active" : "") + '" data-act="pwmpill" data-id="' + c.id + '">' + esc(c.name) + '<span class="cnt">· ' + n + '</span></button>';
  });
  wrap.innerHTML = html || '<span class="fd-empty">Tidak ada kategori yang cocok dengan filter — coba kata kunci atau grup lain. 🔍</span>';
}
/* ---------- Strip selisih poin #1 vs #2 (Total Score) ---------- */
function paintPwmGap(rows){
  var el = document.getElementById("pwmGap");
  if(!el) return;
  var r0 = rows[0], r1 = rows[1];
  if(!r0 || !r1){ el.innerHTML = ""; el.hidden = true; return; }
  var gap = r0.total - r1.total;
  var cls = gap <= 2 ? " tight" : (gap <= 6 ? " close" : " safe");
  el.hidden = false;
  el.innerHTML =
    '<span class="pg-ic" aria-hidden="true">📊</span>' +
    '<span class="pg-body"><b class="pg-n">#1 ' + esc(r0.name) + '</b> <span class="pg-p">' + fmtDec(r0.total, 2) + '</span>' +
    '<span class="pg-vs">memimpin</span><b class="pg-gap">+' + fmtDec(gap, 2) + ' poin</b><span class="pg-vs">atas</span>' +
    '<b class="pg-n">#2 ' + esc(r1.name) + '</b> <span class="pg-p">' + fmtDec(r1.total, 2) + '</span></span>' +
    '<span class="pg-tag">' + (gap <= 2 ? "🔥 Selisih super ketat — papan atas bisa berbalik kapan pun!" : gap <= 6 ? "⚡ Persaingan ketat di dua besar." : "🛡️ Posisi #1 relatif aman.") + '</span>';
}
function paintPwma(){
  var cat = pwmCurCat();
  if(!cat) return;
  var wLblPre = (pwmaTab === "dae" ? "👑" : "🏅");

  /* filter cepat + pil kategori khusus tab aktif */
  var flt = pwmFilteredCats();
  if(flt.length && !flt.some(function(c){ return c.id === cat.id; })){
    cat = flt[0];                                   /* kategori aktif tak masuk grup filter → geser ke pil pertama */
    if(pwmaTab === "dae") pwmaCat.dae = cat.id; else pwmaCat.bon = cat.id;
  }
  paintPwmGrp();
  paintPwmPills();

  var w = PWM_W_GET(cat);

  /* jalur Fan Voting: suara Polling Tahunan 2027 (Kartu 3) — ditarik otomatis di belakang layar,
     cukup satu tautan kecil menuju halaman voting */
  var fanLink = document.getElementById("pwmFanLink");
  if(fanLink){
    var voted = yearCatVote(cat);
    var bobotTip = "Bobot " + w.lbl + ": Digital " + Math.round(w.d * 100) + "% · Fisik " + Math.round(w.p * 100) + "% · Stage " + Math.round(w.st * 100) + "% · TikTok " + Math.round(w.tt * 100) + "% · Fan Voting " + Math.round(w.f * 100) + "%";
    fanLink.innerHTML =
      '<div class="pwm-fanbox' + (voted.length ? " done" : "") + '">' +
        '<div class="pwm-fan-head"><div><div class="pwm-vb-title">' + wLblPre + ' ' + esc(cat.name) + '</div>' +
        '<span class="fd-sub">🏆 ' + esc(cat.desc || "") + '</span></div>' +
        '<div class="pwm-vb-chips">' + nomCountChip(cat) +
          '<span class="fd-chip gold" title="' + esc(bobotTip) + '">⚖️ ' + esc(w.lbl) + '</span>' +
          (voted.length ? '<span class="fd-chip ok">✅ Fan Voting aktif</span>' : '') +
        '</div></div>' +
        '<div class="pwm-fan-cta"><span>Fan Voting di bawah otomatis dari suara <b>Polling Tahunan 2027 (Kartu 3)</b>' +
          (voted.length ? ' — pilihanmu: <b>' + esc(voted.map(function(i){ return (POOL[cat.pool] || POOL.all)[i]; }).join(" · ")) + '</b>' : '') +
        '.</span><a href="#" class="pwm-vote-link" data-act="pwmopenyear">Ikut Voting di Polling Tahunan 2027 →</a></div>' +
      '</div>';
  }

  var res = pwmScores(cat);

  /* strip selisih poin #1 vs #2 (Total Score) */
  paintPwmGap(res.rows);

  /* tabel skor gaya Awards Prediction Chart */
  function cell(raw, wgt){
    return '<td class="num"><span class="pwm-cell"><span class="pwm-raw">' + raw + '</span><b>' + fmtDec(wgt, 2) + '</b></span></td>';
  }
  var medals = ["👑", "🥈", "🥉"];
  var html = '<table class="pwm-table"><thead><tr>' +
    '<th>#</th><th>Kandidat</th>' +
    '<th style="text-align:right">Digital ' + Math.round(w.d * 100) + '%</th>' +
    '<th style="text-align:right">Album Sales ' + Math.round(w.p * 100) + '%</th>' +
    '<th style="text-align:right">Stage Impact ' + Math.round(w.st * 100) + '%</th>' +
    '<th style="text-align:right">TikTok Viral ' + Math.round(w.tt * 100) + '%</th>' +
    '<th style="text-align:right">Fan Voting ' + Math.round(w.f * 100) + '%</th>' +
    '<th style="text-align:right">Total Score 0,00–100,00</th>' +
    '</tr></thead><tbody>';
  res.rows.forEach(function(r, i){
    html += '<tr' + (i === 0 ? ' class="lead"' : '') + '>' +
      '<td class="pwm-rank">' + (medals[i] || (i + 1)) + '</td>' +
      '<td class="pwm-name"><span class="pwm-cand">' + pwAvatar(r.name, "sm") + '<span class="nm">' + esc(r.name) + '</span>' + (r.voted ? '<span class="pwm-chipvote">🗳️ pilihanmu (Kartu 3)</span>' : '') + '</span></td>' +
      cell(r.d, r.d * w.d) + cell(r.p, r.p * w.p) + cell(r.st, r.st * w.st) +
      '<td class="num"><span class="pwm-cell pwm-cellcl" title="TikTok Viral Impact — bonus dari daftar Top TikTok (Kartu 9)"><span class="pwm-raw">' + r.tt + '</span><b>' + fmtDec(r.tt * w.tt, 2) + '</b></span></td>' +
      cell(r.f, r.f * w.f) +
      '<td class="num pwm-total"><span class="pwm-cell"><span class="pwm-raw">total</span><b>' + fmtDec(r.total, 2) + '</b></span></td>' +
    '</tr>';
  });
  html += '</tbody></table>';
  document.getElementById("pwmTable").innerHTML = html;
}

/* ---------- FITUR 9: TIKTOK FANDOM & DANCE CHALLENGE (BARU) ----------
   Daftar Top lagu K-Pop paling banyak dipakai di TikTok: total video/kreasi
   (format Indonesia — 482,5 rb video), selisih angka pasti + persentase
   (contoh: ▲ +41.200 (+9,3%) hijau · ▼ −900 (−1,8%) merah), dan grafik tren
   dengan dropdown Rentang Waktu 6 pilihan yang sama dengan grafik lain.
   STRUKTUR DATA JSON MODULAR — siap disambungkan ke pengambilan data
   otomatis (data.json / API): set TIKTOK_CONFIG.mode = "url" untuk memuat
   TIKTOK_CONFIG.url (fallback otomatis ke data embed bila fetch gagal),
   atau ganti loadTiktokData() dengan endpoint API milikmu. Skema objek:
   { meta: { source, updated, unit }, songs: [ { id, title, artist,
   videos, pct, hook? } ] } — pct = kenaikan % vs periode sebelumnya. */
function ttTypeBadge(t){
  /* badge jenis dihapus — daftar TikTok kini satu peringkat terpadu tanpa label ganda */
  return "";
}
function tiktokDiff(s){ return Math.round(s.videos - s.videos / (1 + s.pct / 100)); }
function fmtExact(n){ return Math.round(n).toLocaleString("id-ID"); }   /* +41.200 (bukan 41,2 rb) */

/* ---------- 🔥 TANTANGAN MINGGUAN TIKTOK (murni komunitas — tanpa poin klasemen)
   Kartu sorotan di atas daftar viral: satu tantangan aktif per minggu (ganti
   otomatis tiap Senin), bisa diikuti maksimal 1× per minggu per perangkat. */
var TT_CHALLENGES = [
  { tag: "#GoldenGateChallenge",   song: "Golden — HUNTR/X",          brief: "Koreo hook “I’m gonna be a golden girl” dengan gerakan gerbang kipas." },
  { tag: "#JUMPFlipChallenge",     song: "JUMP — BLACKPINK",          brief: "Tantangan lompat serentak pas drop, dipadukan slow-mo kamera." },
  { tag: "#WhiplashStareDown",     song: "Whiplash — aespa",          brief: "Transition tatapan dingin + hand whip di beat kedua." },
  { tag: "#DRIPDanceOff",          song: "DRIP — BABYMONSTER",        brief: "Dance-off 2 orang bergantian, bagian terbaik dari tiap kru." },
  { tag: "#MANTRAWalkChallenge",   song: "MANTRA — JENNIE",           brief: "Catwalk pemberani + zoom-in ekspresif di akhir baris." },
  { tag: "#POWERPointChallenge",   song: "POWER — G-DRAGON",          brief: "Koreo power point dengan tanda tangan kepala G-Dragon." },
  { tag: "#ChaseHeartbeat",        song: "The Chase — Hearts2Hearts", brief: "Gerakan detak jantung yang diikuti sprint ke kamera." },
  { tag: "#HOTSummerFreeze",       song: "HOT — LE SSERAFIM",         brief: "Freeze frame di hook “hot hot” — kreasikan gayamu sendiri." }
];
function chalWeekId(){ return Math.floor(Date.now() / 604800000); }   /* berganti tiap Senin */
function curChallenge(){ return TT_CHALLENGES[chalWeekId() % TT_CHALLENGES.length]; }
function chalJoined(){ return !!(ttJoin && ttJoin.week === chalWeekId() && ttJoin.on); }
function claimChallenge(){
  if(chalJoined()){
    fdToast("✅ Tantangan minggu ini sudah kamu ikuti — sampai jumpa di tantangan baru Senin depan!", "info");
    return;
  }
  ttJoin = { week: chalWeekId(), on: true, ts: Date.now() };
  saveJSON(TTJOIN_KEY, ttJoin);
  paintTtChallenge();
  fdToast("🔥 Tantangan mingguan berhasil diikuti — video kreasimu ikut dihitung di daftar viral. Fitur ini murni komunitas, tanpa poin klasemen.", "ok");
}
function paintTtChallenge(){
  var box = document.getElementById("ttChallenge");
  if(!box) return;
  var ch = curChallenge(), done = chalJoined();
  var wkNo = chalWeekId() % TT_CHALLENGES.length + 1;
  box.innerHTML =
    '<span class="ttc-icon" aria-hidden="true">🔥</span>' +
    '<span class="ttc-main">' +
      '<span class="ttc-kicker">🔥 Sorotan Tantangan Mingguan · Minggu #' + wkNo + '</span>' +
      '<span class="ttc-title">' + esc(ch.tag) + '</span>' +
      '<span class="ttc-sub">🎵 Sound: ' + esc(ch.song) + ' · ' + esc(ch.brief) + '</span>' +
    '</span>' +
    (done
      ? '<span class="ttc-done">✅ Tantangan diikuti<br><b>sampai jumpa minggu depan</b></span>'
      : '<button class="btn-pb ttc-btn" data-act="ttchal" type="button">Ikut Tantangan Minggu Ini</button>');
}
function loadTiktokData(){
  if(TIKTOK_CONFIG.mode !== "url" || typeof fetch !== "function") return Promise.resolve(TIKTOK_EMBED);
  return fetch(TIKTOK_CONFIG.url, { cache: "no-store" })
    .then(function(r){ if(!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .catch(function(){ return TIKTOK_EMBED; });   /* fallback: data.json/API belum tersedia */
}
var ttData = null, ttRange = "1B", ttChart = null;
var TT_CFG = {
  "1H":  { n: 24, days: 1,   sub: "video per jam · 24 jam terakhir" },
  "1M":  { n: 7,  days: 7,   sub: "total video per hari · 7 hari terakhir" },
  "1B":  { n: 30, days: 30,  sub: "total video per hari · 30 hari terakhir" },
  "6B":  { n: 26, days: 182, sub: "total video per minggu · 6 bulan terakhir" },
  "1T":  { n: 12, days: 365, sub: "total video per bulan · 12 bulan terakhir" },
  "all": { n: 24, days: 730, sub: "total video per bulan · 24 bulan terakhir" }
};
function ttSeries(song, cfg){
  var dailyGain = Math.max(1, song.videos * Math.abs(song.pct) / 100 / 30);
  var gain = dailyGain * cfg.days * (song.pct < 0 ? -1 : 1);
  gain = Math.max(-song.videos * 0.9, Math.min(song.videos * 0.9, gain));
  var start = song.videos - gain;
  var out = [], i;
  for(i = 0; i < cfg.n; i++){
    var t = i / Math.max(1, cfg.n - 1);
    var j = 0.9 + (h32("tt|" + song.id + "|" + ttRange + "|" + i) % 21) / 100;   /* jitter 0,90–1,10 */
    out.push(Math.round((start + gain * t) * j));
  }
  out[cfg.n - 1] = song.videos;
  return out;
}
function paintTtRangeSub(){
  var el = document.getElementById("ttRangeSub");
  if(el) el.textContent = "· " + TT_CFG[ttRange].sub;
  pwSetPeriod("ttPeriodBadge", ttRange);
}
function renderTikTok(){
  var songs = (ttData && ttData.songs ? ttData.songs : TIKTOK_EMBED.songs);
  var totV = 0, i, topGain = null;
  for(i = 0; i < songs.length; i++){
    totV += songs[i].videos;
    if(!topGain || songs[i].pct > topGain.pct) topGain = songs[i];
  }
  elDetail.innerHTML =
    '<h2 class="fd-h">🎵 TikTok Fandom &amp; Trend Viral</h2>' +
    '<span class="fd-sub">Satu daftar peringkat terpadu <b>Top TikTok Viral</b> — semua lagu diurutkan berdasarkan <b>total video kreasi fandom</b>, dilengkapi selisih angka pasti + persentase kenaikan per lagu dan grafik tren dengan dropdown <b>Rentang Waktu 6 pilihan</b> (1 Hari · 1 Minggu · 1 Bulan · 6 Bulan · 1 Tahun · Semua). Daftar ini terhubung otomatis sebagai <b>TikTok Viral Impact</b> di PWMA 2027 dan kategori Final <b>TikTok Viral Impact of the Year</b>. Data terstruktur JSON modular — siap disambungkan ke <b>data.json / API</b>. Murni tren komunitas — tanpa poin klasemen.</span>' +
    '<div class="fd-chiprow">' +
      '<span class="fd-chip new">BARU</span>' +
      '<span class="fd-chip">🎶 Satu daftar Top TikTok Viral</span>' +
      '<span class="fd-chip">💙 Murni komunitas · tanpa poin</span>' +
      '<span class="fd-chip ok" id="ttUpdated">…</span>' +
      '<span class="fd-chip">▲ hijau naik · ▼ merah turun</span>' +
    '</div>' +
    '<div class="tt-statgrid">' +
      '<div class="tt-stat"><b>' + fmtBig(totV) + '</b><span>Total Video Kreasi (' + songs.length + ' lagu)</span></div>' +
      '<div class="tt-stat"><b>' + songs.length + '</b><span>Lagu Terdaftar · satu peringkat terpadu</span></div>' +
      '<div class="tt-stat"><b>▲ +' + String(topGain ? topGain.pct : 0).replace(".", ",") + '%</b><span>Kenaikan Tertinggi · ' + esc(topGain ? topGain.title : "—") + '</span></div>' +
    '</div>' +
    '<div class="tt-challenge" id="ttChallenge" aria-live="polite"></div>' +
    '<div class="fd-block">' +
      '<div class="tt-chart-head">' +
        '<div class="fd-block-h" style="margin-bottom:0">📈 Grafik Tren Video — Top 5 Lagu <span class="ap-range-sub" id="ttRangeSub"></span><span class="period-badge" id="ttPeriodBadge"></span></div>' +
        rangeSelectHTML("ttRangeSelect", ttRange, "Rentang waktu grafik tren TikTok") +
      '</div>' +
      '<div class="tt-chartbox"><canvas id="ttChartCanvas" aria-label="Grafik tren video TikTok" role="img"></canvas></div>' +
    '</div>' +
    '<div class="fd-block"><div class="fd-block-h">🎶 Top TikTok Viral — Peringkat Terpadu (berdasarkan total video kreasi)</div><div class="tt-list" id="ttList"><span class="fd-empty">Memuat data…</span></div></div>';
  paintTtChallenge();   /* kartu sorotan tantangan mingguan (tanpa poin) */
  paintTtRangeSub();
  var sel = document.getElementById("ttRangeSelect");
  if(sel) sel.addEventListener("change", function(){ ttRange = this.value; paintTtRangeSub(); buildTtChart(); });
  loadTiktokData().then(function(d){
    ttData = d && d.songs ? d : TIKTOK_EMBED;
    var up = document.getElementById("ttUpdated");
    if(up) up.textContent = "🗓️ Diperbarui: " + (ttData.meta && ttData.meta.updated ? ttData.meta.updated : "—");
    paintTtList();
    buildTtChart();
  });
}
function paintTtList(){
  var list = document.getElementById("ttList");
  if(!list) return;
  var songs = (ttData && ttData.songs ? ttData.songs : TIKTOK_EMBED.songs).slice()
    .sort(function(a, b){ return b.videos - a.videos; });
  var html = "";
  songs.forEach(function(s, i){
    var diff = tiktokDiff(s);
    html += '<div class="tt-row' + (i < 3 ? " top" : "") + '">' +
      '<span class="tt-rank">' + (i + 1) + '</span>' +
      pwAvatar(s.title + " — " + s.artist, "sm") +
      '<span class="tt-main"><span class="tt-name">' + esc(s.title) + '</span><span class="tt-artist">' + esc(s.artist) + '</span></span>' +
      '<span class="tt-videos"><b>' + fmtBig(s.videos) + '</b> video</span>' +
      deltaPctHTML(diff, s.pct, fmtExact) +
    '</div>';
  });
  list.innerHTML = html;
}
var TT_COLORS = ["#FF4E9B", "#7C3AED", "#22D3EE", "#F59E0B", "#10B981"];
function buildTtChart(){
  var canvas = document.getElementById("ttChartCanvas");
  if(!canvas || typeof Chart === "undefined") return;
  if(ttChart){ ttChart.destroy(); ttChart = null; }
  var cfg = TT_CFG[ttRange];
  var songs = (ttData && ttData.songs ? ttData.songs : TIKTOK_EMBED.songs).slice()
    .sort(function(a, b){ return b.videos - a.videos; }).slice(0, 5);
  var labels = axisLabelsForRange(ttRange, cfg.n);
  Chart.defaults.font.family = "'Plus Jakarta Sans','Segoe UI',sans-serif";
  ttChart = new Chart(canvas.getContext("2d"), {
    type: "line",
    data: { labels: labels, datasets: songs.map(function(s, i){
      return { label: s.title + " — " + s.artist, data: ttSeries(s, cfg),
               borderColor: TT_COLORS[i % TT_COLORS.length], backgroundColor: TT_COLORS[i % TT_COLORS.length] + "1A",
               borderWidth: 2.2, pointRadius: 0, pointHoverRadius: 4, tension: .4, fill: i === 0 };
    })},
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 550, easing: "easeOutQuart" },
      plugins: {
        legend: { position: "bottom", labels: { color: cssVar("--text-muted"), usePointStyle: true, pointStyle: "line", boxWidth: 10, boxHeight: 10, font: { size: 10.5, weight: "700" } } },
        tooltip: {
          backgroundColor: cssVar("--card-bg"), titleColor: cssVar("--text-color"), bodyColor: cssVar("--text-muted"),
          borderColor: cssVar("--border-color"), borderWidth: 1, padding: 10, displayColors: false, cornerRadius: 9,
          callbacks: { title: function(items){ return pwTipTitle(items, ttRange); }, label: function(c){ return " " + c.dataset.label + ": " + fmtBig(c.parsed.y) + " video"; } }
        }
      },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { color: cssVar("--text-muted"), font: { size: 9.5, weight: "600" }, maxTicksLimit: 8, maxRotation: 0 } },
        y: { border: { display: false }, grid: { color: cssVar("--border-color") }, ticks: { color: cssVar("--text-muted"), font: { size: 10, weight: "600" }, maxTicksLimit: 6, callback: function(v){ return fmtBig(v); } } }
      },
      interaction: { intersect: false, mode: "index" }
    }
  });
}
function refreshTtChartTheme(){
  if(!ttChart) return;
  var muted = cssVar("--text-muted"), border = cssVar("--border-color");
  ttChart.options.scales.x.ticks.color = muted;
  ttChart.options.scales.y.ticks.color = muted;
  ttChart.options.scales.y.grid.color = border;
  ttChart.options.plugins.legend.labels.color = muted;
  ttChart.options.plugins.tooltip.backgroundColor = cssVar("--card-bg");
  ttChart.options.plugins.tooltip.titleColor = cssVar("--text-color");
  ttChart.options.plugins.tooltip.bodyColor = muted;
  ttChart.options.plugins.tooltip.borderColor = border;
  ttChart.update("none");
}
chartThemeHooks.push(refreshTtChartTheme);

/* ---------- DELEGASI KLIK & PERUBAHAN ---------- */
elDetail.addEventListener("click", function(e){
  var t = e.target.closest("[data-act]");
  if(!t) return;
  var act = t.dataset.act;
  if(act === "wk")          { wkPick(t.dataset.q, parseInt(t.dataset.i, 10)); }
  if(act === "wkconfirm")   { wkConfirm(t.dataset.q); }
  if(act === "wkedit")      { wkEdit(t.dataset.q); }
  if(act === "mo")          { moPick(t.dataset.q, parseInt(t.dataset.i, 10)); }
  if(act === "moconfirm")   { moConfirm(t.dataset.q); }
  if(act === "moedit")      { moEdit(t.dataset.q); }
  if(act === "ytab")        { yearTab = t.dataset.v; yearGrp = "all"; paintYear(); }
  if(act === "ygrp")        { yearGrp = t.dataset.v; paintYear(); }
  if(act === "yprev")       { yearNav(-1); }
  if(act === "ynext")       { yearNav(1); }
  if(act === "ynom")        { toggleYearDraft(t.dataset.cat, parseInt(t.dataset.i, 10)); }
  if(act === "yconfirm")    { confirmYear(t.dataset.cat); }
  if(act === "yedit")       { editYear(t.dataset.cat); }
  if(act === "peev")        { peEv = t.dataset.ev; paintPredict(); }
  if(act === "penom")       { savePredictPick(t.dataset.cat, parseInt(t.dataset.i, 10)); }
  if(act === "pesave")      { pesave(); }
  if(act === "peclaim")     { peclaim(); }
  if(act === "lbtab")       { boardTab = t.dataset.v; paintBoard(); }
  if(act === "pwmtab")      { pwmaTab = t.dataset.v; pwmGrp = "all"; paintPwma(); }
  if(act === "pwmgrp")      { pwmGrp = t.dataset.v; paintPwma(); }
  if(act === "ttchal")      { claimChallenge(); }
  if(act === "pwmpill")     { if(pwmaTab === "dae"){ pwmaCat.dae = t.dataset.id; } else { pwmaCat.bon = t.dataset.id; } paintPwma(); }
  if(act === "pwmopenyear") { e.preventDefault(); openFeat("year"); fdToast("🗳️ Membuka halaman Polling Fandom Tahunan 2027 (Kartu 3) — 100% suara fans. Setiap suara terkonfirmasi otomatis dihitung sebagai Fan Voting di papan skor PWMA.", "info"); }
  if(act === "alb")         { albCur = t.dataset.id; paintAlbums(); paintTracks(); syncNote(); syncConfirmBar(); }
  if(act === "rate")        {
    if(!albEditable(albCur)){ fdToast("Ulasan sudah terkonfirmasi — tekan tombol Edit Ulasan Saya ✏️ dulu untuk mengubah nilai.", "info"); return; }
    var r = rateOf(albCur), i2 = parseInt(t.dataset.i, 10), s = parseInt(t.dataset.s, 10);
    if(r.stars[i2] === s) delete r.stars[i2]; else r.stars[i2] = s;   /* klik bintang sama = hapus rating */
    saveJSON(RATE_KEY, rateData);
    paintTracks();
  }
  if(act === "best")        {
    if(!albEditable(albCur)){ fdToast("Ulasan sudah terkonfirmasi — tekan tombol Edit Ulasan Saya ✏️ dulu untuk mengubah nilai.", "info"); return; }
    var rb = rateOf(albCur), ib = parseInt(t.dataset.i, 10);
    rb.best = (rb.best === ib) ? null : ib;
    saveJSON(RATE_KEY, rateData);
    paintTracks();
  }
  if(act === "albconfirm")  { albConfirm(); }
  if(act === "albedit")     { albEdit(); }
  if(act === "png")         { printPng(); }
  if(act === "agopen")      { treeCur = parseInt(t.dataset.i, 10); renderTreeAgency(treeCur); }
  if(act === "stat")        {
    /* 📊 Data Tersedia → Halaman Profil Artis lengkap di artis.html
       (Totals 3 Platform + katalog) — TIDAK mengubah Fokus Artis global. */
    window.location.href = "artis.html#profil=" + encodeURIComponent(t.dataset.art);
  }
});

/* ---------- BAR STATUS PEMAIN (Simpan & Konfirmasi Profil ✅ → terkunci · Ubah Profil ✏️)
   [MULTI-FANDOM 0–3] Username wajib (min. 2 karakter) · Fandom Pilihan OPSIONAL
   lewat chip multi-select yang rapi:
   · 1 fandom  → 100% poin prediksi masuk ke fandom tersebut;
   · 2 fandom  → poin dibagi rata otomatis 50% · 50% (tanpa penggandaan);
   · 3 fandom  → dibagi rata 33,3% · 33,3% · 33,3%;
   · 0 fandom  → 🎧 Solo Player — poin hanya tercatat di Klasemen Individu. ---------- */
var userInp   = document.getElementById("pbUsername");
var btnSave   = document.getElementById("pbSave");
var btnEdit   = document.getElementById("pbEdit");
var lockNote  = document.getElementById("pbLockNote");
var fanWrap   = document.getElementById("pbFandomSel");
function fandomsOf(){
  var f = Array.isArray(player.fandoms) ? player.fandoms : (player.fandom ? [player.fandom] : []);
  return f.slice(0, 3);
}
function fandomsLabel(){
  var f = fandomsOf();
  return f.length ? f.join(" · ") : "Solo Player";
}
function fanShareTxt(n){
  return n === 1 ? "100% poin → 1 fandom"
       : n === 2 ? "poin dibagi rata 50% · 50%"
       : n === 3 ? "poin dibagi rata 33,3% · 33,3% · 33,3%"
       : "🎧 Solo Player — poin hanya di Klasemen Individu";
}
var pendingFanSel = fandomsOf();   /* draf pilihan fandom sebelum disimpan */
function buildFandomChips(){
  if(!fanWrap) return;
  var html = "";
  FANDOMS.forEach(function(f){
    var on = pendingFanSel.indexOf(f) >= 0;
    html += '<button type="button" class="pb-fanchip' + (on ? " on" : "") + '" data-fan="' + esc(f) + '" aria-pressed="' + on + '" title="' + esc(f) + '">' + (on ? "✓ " : "") + esc(f) + '</button>';
  });
  pendingFanSel.forEach(function(f){
    if(FANDOMS.indexOf(f) < 0) html += '<button type="button" class="pb-fanchip on" data-fan="' + esc(f) + '" title="Fandom kustom">✓ ' + esc(f) + '</button>';
  });
  html += '<button type="button" class="pb-fanchip solo' + (pendingFanSel.length ? "" : " on") + '" data-fan="__solo__" title="Tanpa fandom — poin hanya tercatat di Klasemen Individu">🎧 Solo Player</button>';
  fanWrap.innerHTML = html;
}
function fanChipToggle(name){
  if(name === "__solo__"){ pendingFanSel = []; }
  else {
    var at = pendingFanSel.indexOf(name);
    if(at >= 0) pendingFanSel.splice(at, 1);
    else if(pendingFanSel.length >= 3){ fdToast("⚠️ Maksimal 3 fandom — hapus salah satu dulu sebelum menambah fandom lain.", "err"); return; }
    else pendingFanSel.push(name);
  }
  buildFandomChips();
  /* pratinjau langsung lencana pojok atas tanpa menyimpan permanen */
  player.fandoms = pendingFanSel.slice();
  player.fandom = pendingFanSel[0] || "";
  refreshPlayerBar();
}
if(fanWrap){
  fanWrap.addEventListener("click", function(e){
    var t = e.target.closest("[data-fan]");
    if(!t || t.disabled) return;
    fanChipToggle(t.dataset.fan);
  });
}
userInp.value = player.username || "";
buildFandomChips();

function applyProfileLock(){
  var locked = !!player.confirmed;
  userInp.disabled = locked;
  if(fanWrap){
    fanWrap.classList.toggle("dis", locked);
    fanWrap.querySelectorAll("[data-fan]").forEach(function(b){ b.disabled = locked; });
  }
  btnSave.hidden = locked;
  btnEdit.hidden = !locked;
  lockNote.hidden = !locked;
  var bar = document.getElementById("playerBar");
  if(bar) bar.classList.toggle("locked", locked);
}
btnSave.addEventListener("click", function(){
  var u = userInp.value.trim();
  if(u.length < 2){
    fdToast("⚠️ Isi Username dulu (minimal 2 karakter) sebelum menyimpan profil.", "err");
    userInp.focus();
    return;
  }
  player.username = u;
  player.fandoms = pendingFanSel.slice();
  player.fandom = pendingFanSel[0] || "";   /* fandom utama (kompatibilitas) */
  player.confirmed = true;
  saveJSON(PLAYER_KEY, player);
  applyProfileLock();
  refreshPlayerBar();
  fdToast("✅ Profil tersimpan & dikonfirmasi — " + u + " · " + (pendingFanSel.length ? "Fandom " + pendingFanSel.join(" · ") + " (" + fanShareTxt(pendingFanSel.length) + ")" : "🎧 Solo Player") + ". Data pemain terkunci dan tercatat di klasemen.", "ok");
});
btnEdit.addEventListener("click", function(){
  player.confirmed = false;
  saveJSON(PLAYER_KEY, player);
  applyProfileLock();
  pendingFanSel = fandomsOf();
  buildFandomChips();
  userInp.focus();
  fdToast("✏️ Mode ubah profil aktif — data baru terkunci lagi setelah kamu menekan Simpan & Konfirmasi Profil.", "info");
});
/* pratinjau langsung (avatar, nama di lencana & klasemen) tanpa menyimpan permanen */
userInp.addEventListener("input", function(){
  player.username = this.value.trim();
  refreshPlayerBar();
});
applyProfileLock();
refreshPlayerBar();

/* Probe tampilan detail aktif di halaman Fandom (dipakai setelah Song Tracker
tutup): Detail Agensi di dalam Pohon Silsilah, atau Detail Fitur Fandom. */
NAVBACK_PROBE = function(){
  if(curFeat === "tree" && treeCur >= 0){
    return { label: "← Kembali ke Daftar Agensi", fn: function(){ treeCur = -1; renderTreeGrid(); } };
  }
  if(curFeat) return { label: "← Kembali ke Menu Fandom", fn: closeFeat };
  return null;
};

/* =====================================================
   [APPEND · GRAND LAUNCH 1 JANUARI 2027] — 5 SENTUHAN AKHIR
   A) Flush tulisan localStorage tertunda (efisiensi I/O & memori)
   B) Kartu status Musim 2027 — clean empty state arsip & klasemen
   C) Modal Profil & Data (klik lencana nama) + 📦 Salin Kode Backup /
      ♻️ Pulihkan Data berbasis JSON → Base64 (pindah perangkat / hapus cache)
   D) 📸 Unduh Kartu Prediksi (PNG) Fitur 4 — watermark PulseWave · 2027
   E) Panel Helper Admin tersembunyi #admin — pilih pemenang resmi acara
      & kunci pemenang periode → potongan kode objek JS siap salin (Copy Code)
   Semua blok di bawah bersifat tambahan — tidak mengubah logika lama.
===================================================== */

/* ---------- A) FLUSH TULISAN LOCALSTORAGE TERTUNDA ----------
   saveJSON menunda tulisan rating/kesan (RATE_KEY) 400 ms. Saat tab
   disembunyikan atau halaman ditutup, tulis langsung objek memori terkini
   agar tidak ada satu pun rating yang hilang. */
function flushLazySaves(){
  try{ localStorage.setItem(RATE_KEY, JSON.stringify(rateData)); }catch(e){}
  if(saveJSON._lazy){
    for(var k in saveJSON._lazy){ clearTimeout(saveJSON._lazy[k]); }
    saveJSON._lazy = {};
  }
}
document.addEventListener("visibilitychange", function(){
  if(document.visibilityState === "hidden") flushLazySaves();
});
window.addEventListener("pagehide", flushLazySaves);

/* ---------- B) KARTU STATUS MUSIM 2027 (clean empty state) ----------
   Saat Musim 2027 baru dibuka (belum ada periode terkunci), arsip & klasemen
   menampilkan kartu status rapi ini — bukan angka kosong yang terlihat
   seperti error. */
var SEASON_START = new Date("2027-01-01T00:00:00+07:00").getTime();
function fdSeasonCard(kind){
  var now = Date.now();
  var lockTxt = kind === "mingguan" ? "di akhir pekan pertama (Senin, 4 Jan 2027 23.59)"
              : kind === "bulanan" ? "di akhir bulan pertama (31 Jan 2027 23.59)"
              : kind === "tahunan" ? "saat voting tahunan ditutup (31 Des 2027 23.59)"
              : "di akhir pekan/bulan";
  var kindLbl = kind === "mingguan" ? "mingguan" : kind === "bulanan" ? "bulanan" : kind === "tahunan" ? "tahunan" : "klasemen";
  if(now > YEAR_CLOSE){
    return '<div class="season-card live"><span class="sc-ic" aria-hidden="true">🏁</span>' +
      '<div class="sc-body"><b>🏁 Musim 2027 Telah Berakhir</b>' +
      '<span>Seluruh rekap periode terkunci otomatis dan tersimpan permanen di arsip ' + esc(kindLbl) + '.</span></div></div>';
  }
  if(now < SEASON_START){
    var days = Math.max(0, Math.ceil((SEASON_START - now) / 86400000));
    return '<div class="season-card pre"><span class="sc-ic" aria-hidden="true">✨</span>' +
      '<div class="sc-body"><b>✨ Musim 2027 Dimulai 1 Januari 2027</b>' +
      '<span>Grand launch dalam ' + days + ' hari lagi. ' + (kind === "board"
        ? "Klasemen terisi otomatis begitu ada poin prediksi tercatat — tanpa angka kosong yang terlihat seperti error."
        : "Arsip " + esc(kindLbl) + " Musim 2027 mulai terisi setelah periode pertama terkunci otomatis " + lockTxt + " — tabel di bawah memakai arsip bergulir 1 tahun terakhir, tanpa angka kosong.") + '</span></div></div>';
  }
  return '<div class="season-card live"><span class="sc-ic" aria-hidden="true">✨</span>' +
    '<div class="sc-body"><b>✨ Musim 2027 Resmi Dimulai</b>' +
    '<span>' + (kind === "board"
      ? "Rekap periode pertama akan terkunci otomatis di akhir pekan/bulan. Belum ada poin pada periode ini — klasemen terisi otomatis begitu tebakan diklaim di Prediksi Piala Awards Resmi (Fitur 4), tanpa angka kosong."
      : "Rekap periode pertama akan terkunci otomatis " + lockTxt + " — kartu status ini menjaga tampilan tetap rapi &amp; informatif tanpa angka kosong.") + '</span></div></div>';
}

/* ---------- C) MODAL PROFIL & DATA PEMAIN + BACKUP/RESTORE ----------
   Terbuka saat lencana nama/fandom (pojok kanan atas) diklik. Berisi:
   · ringkasan profil (nama · fandom · poin · peringkat · Daesang);
   · 📦 Salin Kode Backup — seluruh progres (poin prediksi, riwayat voting
     mingguan/bulanan/tahunan, tebakan awards, rating album, tantangan
     TikTok) di-encode JSON → Base64 berprefix "PW1.";
   · ♻️ Pulihkan Data — tempel kode untuk memindahkan progres antar
     perangkat atau setelah cache browser dihapus. */
var ppmEl = null;
function pwCopyText(txt, cb){
  function fallback(){
    try{
      var ta = document.createElement("textarea");
      ta.value = txt;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try{ ok = document.execCommand("copy"); }catch(e2){ ok = false; }
      document.body.removeChild(ta);
      if(cb) cb(ok);
    }catch(e){ if(cb) cb(false); }
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(function(){ if(cb) cb(true); }, fallback);
  } else fallback();
}
function pwBackupPayload(){
  return { v: 1, app: "pulsewave", ts: Date.now(),
    player: player, pts: ptsData, week: weekVotes, month: monthVotes,
    year: yearVotes, pred: predVotes, rate: rateData, tt: ttJoin };
}
function pwBackupCode(){
  return "PW1." + btoa(unescape(encodeURIComponent(JSON.stringify(pwBackupPayload()))));
}
function pwDecodeBackup(code){
  var s = String(code || "").trim().replace(/\s+/g, "");
  if(s.indexOf("PW1.") !== 0) throw new Error("format harus diawali PW1.");
  var json = decodeURIComponent(escape(atob(s.slice(4))));
  var data = JSON.parse(json);
  if(!data || data.app !== "pulsewave") throw new Error("bukan backup PulseWave");
  return data;
}
function ppmEnsure(){
  if(ppmEl) return ppmEl;
  ppmEl = document.createElement("div");
  ppmEl.className = "ppm-overlay";
  ppmEl.id = "ppmOverlay";
  ppmEl.innerHTML =
    '<div class="ppm-modal" role="dialog" aria-modal="true" aria-label="Profil dan Data Pemain">' +
      '<div class="ppm-head">' +
        '<span class="ppm-title">👤 Profil &amp; Data Pemain</span>' +
        '<button type="button" class="ppm-close" data-ppm="close" aria-label="Tutup modal">✕</button>' +
      '</div>' +
      '<div class="ppm-idrow">' +
        '<span class="ppm-avatar" id="ppmAvatar" aria-hidden="true">🎵</span>' +
        '<div class="ppm-idtxt"><b id="ppmName">Tamu</b><i id="ppmFandom">Tanpa Fandom</i></div>' +
        '<div class="ppm-chips">' +
          '<span class="fd-chip ok" id="ppmPts">0 pts</span>' +
          '<span class="fd-chip" id="ppmRank">Peringkat –</span>' +
          '<span class="fd-chip gold" id="ppmDae">0 Daesang</span>' +
        '</div>' +
      '</div>' +
      '<div class="ppm-sec">' +
        '<div class="ppm-sec-h">🪪 PULSEWAVE FAN PASS 2027</div>' +
        '<p class="ppm-note">Cetak kartu identitas fans digital bergaya <b>backstage pass</b> — username, multi-fandom pilihanmu, artis fokus, total poin &amp; peringkat prediksi 2027, plus 1 lagu favorit 2027. Tersedia 3 tema warna: <b>Neon Pulse · Gold Daesang · Midnight Holo</b>.</p>' +
        '<div class="ppm-row"><button type="button" class="btn-pb" data-fp="open">🪪 Buat Fandom ID Card (PNG)</button></div>' +
      '</div>' +
      '<div class="ppm-sec">' +
        '<div class="ppm-sec-h">📦 Cadangkan Data</div>' +
        '<p class="ppm-note">Kode backup berisi <b>poin prediksi, riwayat voting mingguan/bulanan/tahunan, tebakan awards, rating album &amp; partisipasi tantangan</b> dalam format Base64. Simpan kode di catatan/DM pribadimu, lalu tempel di perangkat lain untuk memulihkan semuanya.</p>' +
        '<div class="ppm-row">' +
          '<button type="button" class="btn-pb" data-ppm="backup">📦 Salin Kode Backup</button>' +
          '<span class="pe-msg" id="ppmBakMsg">Kode akan disalin ke clipboard.</span>' +
        '</div>' +
        '<div class="ppm-code" id="ppmCode" hidden></div>' +
      '</div>' +
      '<div class="ppm-sec">' +
        '<div class="ppm-sec-h">♻️ Pulihkan Data</div>' +
        '<p class="ppm-note">Tempel kode backup (format <b>PW1.…</b>) lalu tekan Pulihkan. Perhatian: prediksi &amp; voting di perangkat ini akan <b>ditimpa</b> oleh isi kode backup.</p>' +
        '<textarea class="ppm-paste" id="ppmPaste" rows="3" placeholder="Tempel kode backup di sini (PW1.eyJhcHAi…)" aria-label="Kode backup untuk dipulihkan"></textarea>' +
        '<div class="ppm-row">' +
          '<button type="button" class="btn-pb ghost" data-ppm="restore">♻️ Pulihkan Data</button>' +
          '<span class="pe-msg" id="ppmResMsg">Pastikan kode disalin utuh dari perangkat lama.</span>' +
        '</div>' +
      '</div>' +
      '<p class="ppm-foot">🔐 Data tersimpan lokal di perangkatmu (localStorage) — kode backup adalah cara resmi memindahkan progres antar perangkat atau setelah cache dibersihkan.</p>' +
    '</div>';
  document.body.appendChild(ppmEl);
  ppmEl.addEventListener("click", function(e){
    var t = e.target.closest("[data-ppm]");
    if(t){
      var a = t.dataset.ppm;
      if(a === "close") ppmClose();
      if(a === "backup") ppmBackup();
      if(a === "restore") ppmRestore();
      return;
    }
    if(e.target === ppmEl) ppmClose();   /* klik area gelap di luar modal = tutup */
  });
  return ppmEl;
}
function ppmOpen(){
  ppmEnsure();
  var av = document.getElementById("ppmAvatar");
  if(av) av.textContent = fandomsOf().length ? fandomsOf()[0].charAt(0) : "🎧";
  var nEl = document.getElementById("ppmName");
  if(nEl) nEl.textContent = player.username || "Tamu";
  var fEl = document.getElementById("ppmFandom");
  if(fEl) fEl.textContent = fandomsOf().length ? "Fandom " + fandomsOf().join(" · ") : "🎧 Solo Player";
  var pEl = document.getElementById("ppmPts");
  if(pEl) pEl.textContent = fmtID(userTotal()) + " pts";
  var rEl = document.getElementById("ppmRank");
  if(rEl) rEl.textContent = "Peringkat #" + userRank() + " / " + playerRows().length + " pemain";
  var dEl = document.getElementById("ppmDae");
  if(dEl) dEl.textContent = userDae() + " Daesang";
  var codeEl = document.getElementById("ppmCode");
  if(codeEl){ codeEl.hidden = true; codeEl.textContent = ""; }
  var bakMsg = document.getElementById("ppmBakMsg");
  if(bakMsg){ bakMsg.textContent = "Kode akan disalin ke clipboard."; bakMsg.className = "pe-msg"; }
  var resMsg = document.getElementById("ppmResMsg");
  if(resMsg){ resMsg.textContent = "Pastikan kode disalin utuh dari perangkat lama."; resMsg.className = "pe-msg"; }
  var paste = document.getElementById("ppmPaste");
  if(paste) paste.value = "";
  ppmEl.classList.add("show");
}
function ppmClose(){ if(ppmEl) ppmEl.classList.remove("show"); }
function ppmBackup(){
  flushLazySaves();   /* pastikan rating terbaru ikut dalam payload */
  var msg = document.getElementById("ppmBakMsg");
  var codeEl = document.getElementById("ppmCode");
  var code = "";
  try{ code = pwBackupCode(); }
  catch(e){
    if(msg){ msg.textContent = "⚠️ Gagal membuat kode backup."; msg.className = "pe-msg err"; }
    return;
  }
  pwCopyText(code, function(ok){
    if(ok){
      if(msg){ msg.textContent = "✅ Kode backup tersalin (" + code.length.toLocaleString("id-ID") + " karakter) — simpan di tempat aman."; msg.className = "pe-msg ok"; }
    } else {
      if(msg){ msg.textContent = "⚠️ Gagal menyalin otomatis — salin manual dari kotak di bawah."; msg.className = "pe-msg err"; }
      if(codeEl){ codeEl.hidden = false; codeEl.textContent = code; }
    }
  });
}
function ppmRestore(){
  var msg = document.getElementById("ppmResMsg");
  var raw = (document.getElementById("ppmPaste") || {}).value || "";
  if(!raw.trim()){
    if(msg){ msg.textContent = "⚠️ Tempel kode backup dulu sebelum memulihkan."; msg.className = "pe-msg err"; }
    return;
  }
  var data;
  try{ data = pwDecodeBackup(raw); }
  catch(e){
    if(msg){ msg.textContent = "❌ Kode tidak valid (" + e.message + ") — salin ulang kode backup yang utuh."; msg.className = "pe-msg err"; }
    return;
  }
  try{
    player  = (data.player && typeof data.player === "object") ? data.player : player;
    if(player && !Array.isArray(player.fandoms)){ player.fandoms = player.fandom ? [player.fandom] : []; }
    if(player && player.fandoms && player.fandoms.length > 3) player.fandoms = player.fandoms.slice(0, 3);
    ptsData = (data.pts && data.pts.claimed) ? data.pts : ptsData;
    if(!ptsData.claimed) ptsData.claimed = {};
    weekVotes  = (data.week  && typeof data.week  === "object") ? data.week  : {};
    monthVotes = (data.month && typeof data.month === "object") ? data.month : {};
    yearVotes  = (data.year  && typeof data.year  === "object") ? data.year  : {};
    predVotes  = (data.pred  && typeof data.pred  === "object") ? data.pred  : {};
    rateData   = (data.rate  && typeof data.rate  === "object") ? data.rate  : {};
    ttJoin     = data.tt || null;
    saveJSON(PLAYER_KEY, player);  saveJSON(PTS_KEY, ptsData);
    saveJSON(WEEK_KEY, weekVotes); saveJSON(MONTH_KEY, monthVotes);
    saveJSON(YEAR_KEY, yearVotes); saveJSON(PRED_KEY, predVotes);
    saveJSON(RATE_KEY, rateData);  saveJSON(TTJOIN_KEY, ttJoin);
  }catch(e){
    if(msg){ msg.textContent = "❌ Gagal memulihkan data — kode mungkin rusak."; msg.className = "pe-msg err"; }
    return;
  }
  /* sinkronkan seluruh UI: profil, bar poin, dan fitur yang sedang terbuka */
  userInp.value = player.username || "";
  pendingFanSel = fandomsOf();
  buildFandomChips();
  applyProfileLock();
  refreshPlayerBar();
  if(curFeat === "week")        renderWeek();
  else if(curFeat === "month")  renderMonth();
  else if(curFeat === "year")   renderYear();
  else if(curFeat === "predict")renderPredict();
  else if(curFeat === "board")  renderBoard();
  else if(curFeat === "album")  renderAlbum();
  else if(curFeat === "tree")   renderTree();
  else if(curFeat === "pwma")   renderPWMA();
  else if(curFeat === "tiktok") renderTikTok();
  ppmClose();
  fdToast("✅ Data dipulihkan dari kode backup — poin prediksi, riwayat voting & rating album sudah kembali.", "ok");
}
/* lencana nama/fandom pojok kanan atas → klik membuka modal profil & data */
if(elMiniBadge){
  elMiniBadge.classList.add("clickable");
  elMiniBadge.setAttribute("role", "button");
  elMiniBadge.setAttribute("tabindex", "0");
  elMiniBadge.title = "Profil & Data — klik untuk 📦 Salin Kode Backup / ♻️ Pulihkan Data";
  elMiniBadge.addEventListener("click", ppmOpen);
  elMiniBadge.addEventListener("keydown", function(e){
    if(e.key === "Enter" || e.key === " "){ e.preventDefault(); ppmOpen(); }
  });
}

/* ---------- D) 📸 UNDUH KARTU PREDIKSI (PNG) — FITUR 4 ----------
   Menghasilkan gambar rapi berisi seluruh daftar tebakan pengguna untuk acara
   aktif (default GDA 2027) + watermark kecil "PulseWave · 2027" — siap
   dibagikan ke media sosial. Pola sama dengan Kartu Ulasan PNG (html2canvas). */
function buildPredPngCard(ev){
  var my = predVotes[ev.id] || {};
  var dateStr = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  function picksTxt(c){
    if(c.multi){
      var p = Array.isArray(my[c.id]) ? my[c.id] : [];
      return p.length ? p.map(function(i){ return c.noms[i]; }).join(" · ") : "— belum diisi";
    }
    return my[c.id] !== undefined ? c.noms[my[c.id]] : "— belum diisi";
  }
  var rows = "";
  function catRow(c, gold){
    rows += '<div class="png-pr' + (gold ? " dae" : "") + '">' +
      '<span class="pp-k">' + esc(c.name) + ' <i>(' + (c.multi || 1) + ' Pemenang)</i></span>' +
      '<span class="pp-v">' + esc(picksTxt(c)) + '</span></div>';
  }
  (ev.daesang || []).forEach(function(c){ catRow(c, true); });
  (ev.bonsang || []).forEach(function(c){ catRow(c, false); });
  (ev.fixed || []).forEach(function(c){ catRow(c, false); });
  return '<div class="png-card pred">' +
    '<div class="png-head">' +
      '<span class="png-brand"><span class="png-logo">🔮</span>PULSEWAVE · Kartu Prediksi Awards 2027</span>' +
      '<span class="png-date">' + esc(dateStr) + '</span>' +
    '</div>' +
    '<div class="png-alb">' +
      '<div class="png-alb-title">🔮 ' + esc(ev.short) + ' — Tebakan Resmiku</div>' +
      '<div class="png-alb-sub">' + esc(ev.name) + ' · ' + esc(ev.when) + '</div>' +
      '<div class="png-score">Pemain: <b>' + esc(player.username || "Tamu") + '</b> · Fandom <b>' + esc(fandomsLabel()) + '</b></div>' +
    '</div>' +
    rows +
    '<div class="png-foot">' +
      '<span>Aturan poin: +100 Daesang · +10 Bonsang · 🔥 +100 Jackpot (10/10 Tersulit) · +25 Rookie · +50 Most Popular</span>' +
      '<span class="png-wm"><span class="png-logo" style="width:22px;height:22px;font-size:11px">🎵</span>PulseWave · 2027</span>' +
    '</div>' +
  '</div>';
}
function predPngDownload(){
  var ev = predEvById(peEv);
  var holder = document.getElementById("predPngHolder");
  if(!holder) return;
  holder.innerHTML = buildPredPngCard(ev);
  var card = holder.firstElementChild;
  if(typeof html2canvas !== "function"){
    fdToast("⚠️ Pustaka html2canvas belum termuat — periksa koneksi internet lalu coba lagi.", "err");
    return;
  }
  fdToast("⏳ Merender Kartu Prediksi PNG…", "info");
  html2canvas(card, { scale: 2, backgroundColor: null, useCORS: true }).then(function(cv){
    var a = document.createElement("a");
    a.download = "pulsewave-prediksi-" + ev.id + ".png";
    a.href = cv.toDataURL("image/png");
    document.body.appendChild(a);
    a.click();
    a.remove();
    fdToast("✅ Kartu Prediksi PNG terunduh — ber-watermark PulseWave · 2027, siap dibagikan ke media sosial.", "ok");
  }).catch(function(){
    fdToast("⚠️ Gagal merender kartu — coba lagi.", "err");
  });
}

/* ---------- E) PANEL HELPER ADMIN TERSEMBUNYI (#admin) ----------
   Hanya muncul bila URL berakhiran #admin (pengunjung biasa tidak melihatnya;
   DOM panel pun baru dibuat saat hash cocok). Dua alat cepat:
   1) Pemenang resmi acara awards (GDA 2027 dkk.) → snippet
      window.PULSEWAVE_OFFICIAL_RESULTS siap salin (Copy Code);
   2) Kunci pemenang periode polling mingguan/bulanan → snippet
      window.PULSEWAVE_PERIOD_WINNERS siap salin. */
var admEl = null, admBuiltEv = "gda2027", admLockKind = "week", admLockKey = "";
function admFindCat(ev, catId){
  var lists = [].concat(ev.daesang || [], ev.bonsang || [], ev.fixed || []);
  for(var i = 0; i < lists.length; i++) if(lists[i].id === catId) return lists[i];
  return null;
}
function admEnsure(){
  if(admEl) return admEl;
  admEl = document.createElement("div");
  admEl.className = "adm-overlay";
  admEl.id = "admOverlay";
  admEl.innerHTML =
    '<div class="adm-modal" role="dialog" aria-modal="true" aria-label="Panel Helper Admin">' +
      '<div class="ppm-head">' +
        '<span class="ppm-title">🛠️ Panel Helper Admin <span class="adm-tag">#admin</span></span>' +
        '<button type="button" class="ppm-close" data-adm="close" aria-label="Tutup panel">✕</button>' +
      '</div>' +
      '<p class="adm-note">Panel tersembunyi — hanya terbuka bila URL berakhiran <b>#admin</b> dan tidak terlihat oleh pengunjung biasa. Ubah pemenang lewat form di bawah, lalu tekan <b>Copy Code</b> untuk mendapat potongan objek JavaScript siap tempel ke berkas data resmi <b>script.js</b>.</p>' +
      '<div class="adm-sec">' +
        '<div class="ppm-sec-h">🏆 Pemenang Resmi Acara Awards</div>' +
        '<div class="adm-row">' +
          '<label class="lb-filter"><span class="fp-sub">Acara:</span>' +
            '<select id="admEvSel" aria-label="Pilih acara awards"></select></label>' +
        '</div>' +
        '<div id="admEvForm" class="adm-form"></div>' +
        '<div class="adm-coderow">' +
          '<button type="button" class="btn-pb ghost" data-adm="copyev">📋 Copy Code — Hasil Resmi</button>' +
          '<span class="pe-msg" id="admEvMsg">Snippet: window.PULSEWAVE_OFFICIAL_RESULTS</span>' +
        '</div>' +
        '<pre class="adm-code" id="admEvCode"></pre>' +
      '</div>' +
      '<div class="adm-sec">' +
        '<div class="ppm-sec-h">🔒 Kunci Pemenang Periode (Polling Mingguan/Bulanan)</div>' +
        '<div class="adm-row">' +
          '<label class="lb-filter"><span class="fp-sub">Jenis:</span>' +
            '<select id="admLockKind" aria-label="Jenis periode"><option value="week">Mingguan</option><option value="month">Bulanan</option></select></label>' +
          '<label class="lb-filter"><span class="fp-sub">Periode:</span>' +
            '<select id="admLockPeriod" aria-label="Pilih periode"></select></label>' +
        '</div>' +
        '<div id="admLockForm" class="adm-form"></div>' +
        '<div class="adm-coderow">' +
          '<button type="button" class="btn-pb ghost" data-adm="copylock">📋 Copy Code — Pemenang Periode</button>' +
          '<span class="pe-msg" id="admLockMsg">Snippet: window.PULSEWAVE_PERIOD_WINNERS</span>' +
        '</div>' +
        '<pre class="adm-code" id="admLockCode"></pre>' +
      '</div>' +
      '<p class="ppm-foot">⚠️ Panel ini hanya pembuat kode (generator) — potongan yang dihasilkan ditempel ke sumber data resmi oleh pemilik website. Angka &amp; hasil di halaman publik tidak berubah hanya dengan membuka panel.</p>' +
    '</div>';
  document.body.appendChild(admEl);
  admEl.addEventListener("click", function(e){
    var t = e.target.closest("[data-adm]");
    if(t){
      var a = t.dataset.adm;
      if(a === "close") admClose();
      if(a === "copyev") admCopy("ev");
      if(a === "copylock") admCopy("lock");
      return;
    }
    if(e.target === admEl) admClose();
  });
  document.getElementById("admEvSel").addEventListener("change", function(){
    admBuiltEv = this.value;
    admBuildEventForm();
  });
  document.getElementById("admLockKind").addEventListener("change", function(){
    admLockKind = this.value;
    admBuildLockPeriods();
  });
  document.getElementById("admLockPeriod").addEventListener("change", function(){
    admLockKey = this.value;
    admBuildLockForm();
  });
  return admEl;
}
function admOpen(){
  admEnsure();
  admBuildEvent();
  admBuildLockPeriods();
  admEl.classList.add("show");
}
function admClose(){ if(admEl) admEl.classList.remove("show"); }
function admCheck(){ if(location.hash === "#admin") admOpen(); else admClose(); }
window.addEventListener("hashchange", admCheck);
admCheck();

function admBuildEvent(){
  var sel = document.getElementById("admEvSel");
  if(!sel) return;
  var html = "";
  PRED_EVENTS.forEach(function(e){
    html += '<option value="' + e.id + '"' + (e.soon ? " disabled" : "") + '>' + esc(e.name) + (e.soon ? " (Belum Dibuka)" : "") + '</option>';
  });
  sel.innerHTML = html;
  sel.value = admBuiltEv;
  if(sel.selectedIndex < 0){ sel.selectedIndex = 0; admBuiltEv = sel.value; }
  admBuildEventForm();
}
function admSingleRow(c, perPts){
  var opts = c.noms.map(function(n){ return '<option' + (n === c.win ? " selected" : "") + '>' + esc(n) + '</option>'; }).join("");
  return '<div class="adm-q"><span class="adm-q-l">' + esc(c.name) + ' <i>(1 Pemenang · +' + perPts + ')</i></span>' +
    '<select data-adm-cat="' + c.id + '">' + opts + '</select></div>';
}
function admMultiRow(c){
  var chips = c.noms.map(function(n){
    return '<label class="adm-chk' + (c.wins.indexOf(n) >= 0 ? " on" : "") + '">' +
      '<input type="checkbox" data-adm-cat="' + c.id + '" value="' + esc(n) + '"' + (c.wins.indexOf(n) >= 0 ? " checked" : "") + '> ' + esc(n) + '</label>';
  }).join("");
  return '<div class="adm-q"><span class="adm-q-l">' + esc(c.name) + ' <i>(' + c.multi + ' Pemenang · +' + c.ptsEach + '/tebakan benar)</i>' +
    '<b class="adm-cnt" id="admCnt-' + c.id + '">' + c.wins.length + '/' + c.multi + '</b></span>' +
    '<div class="adm-chkgrid">' + chips + '</div></div>';
}
function admBuildEventForm(){
  var ev = predEvById(admBuiltEv);
  var box = document.getElementById("admEvForm");
  if(!box) return;
  if(ev.soon){
    box.innerHTML = '<div class="adm-empty">🔒 Acara ini belum dibuka — menunggu nominasi resmi. Form pemenang tersedia setelah nominasi diumumkan.</div>';
    var pre0 = document.getElementById("admEvCode");
    if(pre0) pre0.textContent = "// Belum ada nominasi resmi untuk " + ev.short + " — snippet tersedia setelah nominasi diumumkan.";
    return;
  }
  var html = "";
  (ev.daesang || []).forEach(function(c){ html += admSingleRow(c, 100); });
  (ev.bonsang || []).forEach(function(c){ html += admMultiRow(c); });
  (ev.fixed || []).forEach(function(c){ html += c.multi ? admMultiRow(c) : admSingleRow(c, c.pts || 50); });
  box.innerHTML = html;
  /* pakai onchange (bukan addEventListener) agar tidak menumpuk listener
     setiap kali form dibangun ulang saat acara/jenis periode diganti */
  box.onchange = function(e){
    var el = e.target;
    if(el && el.type === "checkbox"){
      var cat = el.getAttribute("data-adm-cat");
      var c = admFindCat(ev, cat);
      if(c){
        var checked = Array.prototype.slice.call(box.querySelectorAll('input[type="checkbox"][data-adm-cat="' + cat + '"]:checked'));
        if(checked.length > c.multi){
          el.checked = false;
          fdToast("Maksimal " + c.multi + " pemenang untuk " + c.name + " — hapus salah satu dulu.", "err");
          return;
        }
        var cnt = document.getElementById("admCnt-" + cat);
        if(cnt) cnt.textContent = checked.length + "/" + c.multi;
        var lbl = el.parentNode;
        if(lbl) lbl.classList.toggle("on", el.checked);
      }
    }
    admGenEventCode();
  };
  admGenEventCode();
}
function admGenEventCode(){
  var ev = predEvById(admBuiltEv);
  var box = document.getElementById("admEvForm");
  var pre = document.getElementById("admEvCode");
  if(!box || !pre) return;
  if(ev.soon) return;
  var obj = {};
  /* kategori tunggal: 3 Daesang (select) */
  (ev.daesang || []).forEach(function(c){
    var sel = box.querySelector('select[data-adm-cat="' + c.id + '"]');
    obj[c.id] = sel ? sel.value : c.win;
  });
  /* kategori multi & spesial: Bonsang Divisi (checkbox 10) + Rookie (checkbox 2)
     + Most Popular Artist (select) */
  (ev.bonsang || []).concat(ev.fixed || []).forEach(function(c){
    if(c.multi){
      var picks = Array.prototype.slice.call(box.querySelectorAll('input[type="checkbox"][data-adm-cat="' + c.id + '"]:checked')).map(function(el){ return el.value; });
      obj[c.id] = picks.length ? picks : c.wins.slice();
    } else {
      var sel2 = box.querySelector('select[data-adm-cat="' + c.id + '"]');
      obj[c.id] = sel2 ? sel2.value : c.win;
    }
  });
  var d = new Date();
  var code =
    '// PulseWave · Hasil Resmi ' + ev.name + '\n' +
    '// dibuat via Panel Helper Admin (#admin) · ' + d.toLocaleDateString("id-ID") + '\n' +
    '// tempel potongan ini pada sumber data resmi script.js\n' +
    'window.PULSEWAVE_OFFICIAL_RESULTS = {\n' +
    '  ' + ev.id + ': {\n' +
    Object.keys(obj).map(function(k){ return '    ' + k + ': ' + JSON.stringify(obj[k]); }).join(',\n') + '\n' +
    '  }\n' +
    '};';
  pre.textContent = code;
}
function admBuildLockPeriods(){
  var sel = document.getElementById("admLockPeriod");
  if(!sel) return;
  var html = "";
  if(admLockKind === "week"){
    for(var k = -8; k <= 0; k++){
      var d = new Date();
      var day = (d.getDay() + 6) % 7;
      var m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day - k * 7);
      var key = m.getFullYear() + "-" + pad2(m.getMonth() + 1) + "-" + pad2(m.getDate());
      html += '<option value="week:' + key + '"' + (k === 0 ? " selected" : "") + '>Minggu ' + m.getDate() + ' ' + MONTHS[m.getMonth()] + ' ' + m.getFullYear() + (k === 0 ? " (berjalan)" : "") + '</option>';
    }
  } else {
    for(var j = 0; j < 6; j++){
      var d2 = new Date(2027, j, 1);
      var key2 = d2.getFullYear() + "-" + pad2(d2.getMonth() + 1);
      html += '<option value="month:' + key2 + '"' + (j === 0 ? " selected" : "") + '>' + MONTHS[j] + ' ' + d2.getFullYear() + '</option>';
    }
  }
  sel.innerHTML = html;
  admLockKey = sel.value;
  admBuildLockForm();
}
function admBuildLockForm(){
  var box = document.getElementById("admLockForm");
  if(!box) return;
  var qs = admLockKind === "week" ? WEEK_QS : MONTH_QS;
  var html = "";
  qs.forEach(function(q){
    var opts = q.opts.map(function(o){ return '<option value="' + esc(o.n) + '">' + esc(o.n) + ' — ' + esc(o.a) + '</option>'; }).join("");
    html += '<div class="adm-q"><span class="adm-q-l">' + esc(q.q) + '</span><select data-adm-q="' + q.id + '">' + opts + '</select></div>';
  });
  box.innerHTML = html;
  box.onchange = admGenLockCode;   /* hindari listener menumpuk saat form dibangun ulang */
  admGenLockCode();
}
function admGenLockCode(){
  var qs = admLockKind === "week" ? WEEK_QS : MONTH_QS;
  var box = document.getElementById("admLockForm");
  var pre = document.getElementById("admLockCode");
  if(!box || !pre) return;
  var obj = {};
  qs.forEach(function(q){
    var s = box.querySelector('select[data-adm-q="' + q.id + '"]');
    obj[q.id] = s ? s.value : q.opts[0].n;
  });
  var key = admLockKey.split(":")[1] || "";
  var code =
    '// PulseWave · Kunci Pemenang Periode ' + (admLockKind === "week" ? "Mingguan" : "Bulanan") + ' — ' + key + '\n' +
    '// dibuat via Panel Helper Admin (#admin) · ' + new Date().toLocaleDateString("id-ID") + '\n' +
    '// tempel potongan ini pada sumber data resmi script.js\n' +
    'window.PULSEWAVE_PERIOD_WINNERS = {\n' +
    '  ' + admLockKind + ': {\n' +
    '    "' + key + '": {\n' +
    Object.keys(obj).map(function(k){ return '      ' + k + ': ' + JSON.stringify(obj[k]); }).join(',\n') + '\n' +
    '    }\n' +
    '  }\n' +
    '};';
  pre.textContent = code;
}
function admCopy(kind){
  var pre = document.getElementById(kind === "ev" ? "admEvCode" : "admLockCode");
  var msg = document.getElementById(kind === "ev" ? "admEvMsg" : "admLockMsg");
  if(!pre || !pre.textContent){
    if(msg){ msg.textContent = "⚠️ Belum ada kode untuk disalin."; msg.className = "pe-msg err"; }
    return;
  }
  pwCopyText(pre.textContent, function(ok){
    if(msg){
      if(ok){ msg.textContent = "✅ Kode tersalin — tempel ke berkas data resmi script.js."; msg.className = "pe-msg ok"; }
      else { msg.textContent = "⚠️ Gagal menyalin otomatis — blok kode bisa disalin manual."; msg.className = "pe-msg err"; }
    }
  });
}

/* ---------- Delegasi aksi baru (arsip toggle · accordion kategori · PNG) ---------- */
document.addEventListener("click", function(e){
  var t = e.target.closest("[data-act]");
  if(!t) return;
  var act = t.dataset.act;
  if(act === "wkarc")   { wkArchiveOpen = !wkArchiveOpen; paintWeekWinners(); }
  if(act === "moarc")   { moArchiveOpen = !moArchiveOpen; paintMonthWinners(); }
  if(act === "pecat")   { peOpen = (peOpen === t.dataset.cat) ? null : t.dataset.cat; paintPredict(); }
  if(act === "predpng") { predPngDownload(); }
});
/* Esc menutup modal profil/admin lebih dulu — tanpa ikut menutup fitur aktif.
   Dipasang di window (capture) agar selalu berjalan sebelum listener keydown
   lama pada document, termasuk saat event target-nya document itu sendiri. */
window.addEventListener("keydown", function(e){
  if(e.key !== "Escape") return;
  var admShown = admEl && admEl.classList.contains("show");
  var ppmShown = ppmEl && ppmEl.classList.contains("show");
  if(admShown || ppmShown){
    e.stopPropagation();
    if(admShown) admClose(); else ppmClose();
  }
}, true);

/* [APPEND GRAND LAUNCH 2027] Filter ⭐ Artis Fokus Saya — listener
   dipasang di dalam initFandom() karena elDetail/curFeat/fdToast hidup
   di skop ini; status fdFocusOnly tetap di skop luar agar renderer lama
   (paintWeek/paintMonth/paintYear/paintPredict) bisa membacanya. */
function fdFocusRepaint(){
  if(curFeat === "week") paintWeek();
  else if(curFeat === "month") paintMonth();
  else if(curFeat === "year") paintYear();
  else if(curFeat === "predict") paintPredict();
  var chip = elDetail ? elDetail.querySelector('[data-act="fdfocus"]') : null;
  if(chip){
    var f = focusArtistName();
    chip.classList.toggle("active", fdFocusOnly);
    chip.setAttribute("aria-pressed", fdFocusOnly ? "true" : "false");
    chip.textContent = f ? "⭐ Artis Fokus: " + f : "⭐ Artis Fokus Saya";
  }
}
elDetail.addEventListener("click", function(e){
  var t = e.target.closest('[data-act="fdfocus"]');
  if(!t) return;
  var f = focusArtistName();
  if(!f){
    fdToast("Pilih Artis Fokus dulu di halaman Artis (tombol ⭐ pada kartu artis), lalu kembali ke Fandom untuk menyaring kategori.", "info");
    return;
  }
  fdFocusOnly = !fdFocusOnly;
  fdToast(fdFocusOnly ? ("⭐ Filter aktif — hanya kategori yang memuat " + f + " yang ditampilkan.") : "Filter ⭐ Artis Fokus dimatikan — semua kategori tampil kembali.", fdFocusOnly ? "ok" : "info");
  fdFocusRepaint();
});
/* =====================================================
   [APPEND · MULTI-FANDOM BATCH 5]
   1) nomCardUni — kartu nominasi seragam 3 Polling Fandom (Mingguan,
      Bulanan & Tahunan 2027) — tata letak sama dengan kartu pilihan
      Prediksi Peraih Piala Awards Resmi: nomor peringkat otomatis #1 s/d
      terakhir, avatar inisial, nama lagu/album & artis, jumlah + persentase
      suara fans sejajar di kanan, bar suara, dan badge 👑/💜.
   2) 🪪 PULSEWAVE FAN PASS 2027 — generator kartu identitas fans (PNG)
      bergaya backstage pass dengan 3 tema warna.
   3) 🧮 Simulasi Suara Fans — kalkulator skor PWMA real-time.
   Semua blok bersifat tambahan — tidak mengubah logika lama.
===================================================== */

/* ---------- 1) [UNIFY] Kartu nominasi seragam ---------- */
function nomCardUni(o){
  var pctv = o.total > 0 ? (o.votes / o.total * 100) : 0;
  var barW = o.maxV > 0 ? (o.votes / o.maxV * 100) : 0;
  var badge = "";
  if(o.rank === 1) badge += '<span class="rk-badge lead">👑 #1 Memimpin</span>';
  if(o.boosted) badge += '<span class="rk-badge boost">💜 +1 suaramu</span>';
  var sub = o.sub ? '<span class="uv-sub">' + esc(o.sub) + '</span>' : "";
  return '<button class="ynom uni' + (o.sel ? " sel" : "") + (o.dis ? " dis" : "") + (o.locked ? " locked" : "") + '" data-act="' + o.act + '" data-q="' + o.qid + '" data-i="' + o.i + '" aria-label="Peringkat #' + o.rank + ' — Pilih ' + esc(o.name) + '">' +
    '<span class="ynom-pos' + (o.rank === 1 ? " lead" : "") + '">#' + o.rank + '</span>' +
    pwAvatar(o.name) +
    '<span class="ynom-main"><span class="ynom-name"><span class="ynom-nmt">' + esc(o.name) + '</span>' + badge + '</span>' +
      sub +
      '<span class="ynom-bar"><i style="width:' + barW.toFixed(1) + '%"></i></span></span>' +
    '<span class="ynom-votes"><b>' + fmtID(o.votes) + '</b> suara<span class="uv-pct">' + fmtPct(pctv) + '</span></span>' +
    '<span class="fp-mark">' + (o.mark || "○") + '</span>' +
  '</button>';
}

/* ---------- 2) 🪪 PULSEWAVE FAN PASS 2027 (PNG) ----------
   Kartu identitas fans bergaya backstage pass — memuat Username,
   Multi-Fandom Pilihan (0–3), Artis Fokus, Total Poin & Peringkat Prediksi
   2027, dan 1 Lagu Favorit 2027 (bebas diketik/dipilih). 3 tema warna:
   Neon Pulse · Gold Daesang · Midnight Holo. Diunduh via html2canvas
   (pola sama dengan Kartu Prediksi/Kartu Ulasan PNG). */
var FP_KEY = "pulsewave-fanpass";
var fpState = loadJSON(FP_KEY, { t: "neon", fav: "" });
if(!fpState || typeof fpState !== "object" || !fpState.t) fpState = { t: "neon", fav: "" };
var fpThemes = [
  { id: "neon", name: "Neon Pulse",    cls: "fpass-neon", dot: "💜" },
  { id: "gold", name: "Gold Daesang",  cls: "fpass-gold", dot: "🏆" },
  { id: "holo", name: "Midnight Holo", cls: "fpass-holo", dot: "🌌" }
];
function fpThemeCls(){
  for(var i = 0; i < fpThemes.length; i++) if(fpThemes[i].id === fpState.t) return fpThemes[i].cls;
  return "fpass-neon";
}
function fpTier(){
  var p = userTotal();
  return p >= 500 ? { t: "DIAMOND FAN", c: "dia" }
       : p >= 300 ? { t: "GOLD FAN", c: "gold" }
       : p >= 100 ? { t: "SILVER FAN", c: "sil" }
       : { t: "VIP FAN", c: "vip" };
}
function fpCardNo(){
  return "PW-" + (hash32((player.username || "Tamu") + "|" + fandomsOf().join(",")) % 9000 + 1000);
}
function fpCardHTML(){
  var fans = fandomsOf();
  var tier = fpTier();
  var fav = (fpState.fav || "").trim();
  var avaCh = fans.length ? fans[0].charAt(0) : "🎧";
  return '<div class="fpass ' + fpThemeCls() + '" id="fpCardEl">' +
    '<div class="fpass-stub">' +
      '<span class="fpass-logo" aria-hidden="true">🎵</span>' +
      '<span class="fpass-stub-txt">PULSEWAVE<br>OFFICIAL<br>FAN&nbsp;PASS</span>' +
      '<span class="fpass-year">2027</span>' +
      '<span class="fpass-barcode" aria-hidden="true"></span>' +
    '</div>' +
    '<div class="fpass-body">' +
      '<div class="fpass-head"><span class="fpass-title">PULSEWAVE · OFFICIAL FAN PASS 2027</span><span class="fpass-season">Musim 2027 · Backstage Access · 1 Jan – 31 Des 2027</span></div>' +
      '<div class="fpass-user">' +
        '<span class="fpass-avatar" aria-hidden="true">' + esc(avaCh) + '</span>' +
        '<div class="fpass-uname"><span class="fpass-un">Username</span><b class="fpass-name">' + esc(player.username || "Tamu") + '</b></div>' +
        '<span class="fpass-tier ' + tier.c + '">' + tier.t + '</span>' +
      '</div>' +
      '<div class="fpass-rows">' +
        '<div class="fpass-row"><span>Multi-Fandom Pilihan</span><b>' + (fans.length ? esc(fans.join(" · ")) : "🎧 Solo Player") + '</b></div>' +
        '<div class="fpass-row"><span>Artis Fokus</span><b>' + esc(focusArtistName() || "— belum dipilih") + '</b></div>' +
        '<div class="fpass-row"><span>Poin &amp; Peringkat Prediksi</span><b>' + fmtID(userTotal()) + ' pts · #' + userRank() + '</b></div>' +
        '<div class="fpass-row"><span>Lagu Favorit 2027</span><b>' + (fav ? esc(fav) : "— isi di panel samping") + '</b></div>' +
      '</div>' +
      '<div class="fpass-foot"><span>PulseWave · Musim 2027</span><span>No. ' + esc(fpCardNo()) + '</span></div>' +
    '</div>' +
  '</div>';
}
var fpEl = null;
function fpEnsure(){
  if(fpEl) return fpEl;
  var opts = "", seen = {};
  ALL_SONGS.forEach(function(sg){ if(!seen[sg.song]){ seen[sg.song] = 1; opts += '<option value="' + esc(sg.song) + '"></option>'; } });
  fpEl = document.createElement("div");
  fpEl.className = "ppm-overlay fpass-overlay";
  fpEl.id = "fpOverlay";
  fpEl.innerHTML =
    '<div class="ppm-modal fpass-modal" role="dialog" aria-modal="true" aria-label="Generator Fandom ID Card 2027">' +
      '<div class="ppm-head">' +
        '<span class="ppm-title">🪪 PULSEWAVE FAN PASS 2027 — Kartu Identitas Fans</span>' +
        '<button type="button" class="ppm-close" data-fp="close" aria-label="Tutup modal">✕</button>' +
      '</div>' +
      '<div class="fpass-wrap">' +
        '<div id="fpPreview" class="fpass-preview"></div>' +
        '<div class="fpass-ctrl">' +
          '<div class="ppm-sec-h">🎨 Tema Warna Kartu</div>' +
          '<div class="fpass-themes" id="fpThemes" role="group" aria-label="Pilih tema kartu"></div>' +
          '<div class="ppm-sec-h">🎶 Lagu Favorit 2027</div>' +
          '<p class="ppm-note">Ketik singkat atau pilih dari katalog lagu PulseWave — tampil di kartu (maks. 48 karakter).</p>' +
          '<input id="fpFav" class="ppm-paste" maxlength="48" list="fpSongList" placeholder="Contoh: JUMP — BLACKPINK" aria-label="Lagu favorit 2027">' +
          '<datalist id="fpSongList">' + opts + '</datalist>' +
          '<div class="ppm-row">' +
            '<button type="button" class="btn-pb" data-fp="dl">📸 Unduh Fan Pass (PNG)</button>' +
            '<span class="pe-msg">Kartu ber-watermark PULSEWAVE · 2027 &amp; diunduh sebagai PNG.</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<p class="ppm-foot">🔐 Kartu memuat profil terkunci di perangkatmu — cocok dibagikan sebagai identitas fandom di media sosial.</p>' +
    '</div>';
  document.body.appendChild(fpEl);
  var favInp = document.getElementById("fpFav");
  favInp.value = fpState.fav || "";
  favInp.addEventListener("input", function(){
    fpState.fav = this.value;
    saveJSON(FP_KEY, fpState);
    var pv = document.getElementById("fpPreview");
    if(pv) pv.innerHTML = fpCardHTML();
  });
  return fpEl;
}
function fpPaintThemes(){
  var wrap = document.getElementById("fpThemes");
  if(!wrap) return;
  var html = "";
  fpThemes.forEach(function(t){
    html += '<button type="button" class="fpass-theme-chip' + (fpState.t === t.id ? " active" : "") + '" data-fp="theme" data-v="' + t.id + '" aria-pressed="' + (fpState.t === t.id) + '"><span class="ft-dot ' + t.cls + '" aria-hidden="true">' + t.dot + '</span>' + t.name + '</button>';
  });
  wrap.innerHTML = html;
}
function fpOpen(){
  fpEnsure();
  document.getElementById("fpPreview").innerHTML = fpCardHTML();
  fpPaintThemes();
  fpEl.classList.add("show");
}
function fpClose(){ if(fpEl) fpEl.classList.remove("show"); }
function fpDownload(){
  var card = document.getElementById("fpCardEl");
  if(!card) return;
  if(typeof html2canvas !== "function"){
    fdToast("⚠️ Pustaka html2canvas belum termuat — periksa koneksi internet lalu coba lagi.", "err");
    return;
  }
  fdToast("⏳ Merender Fan Pass PNG…", "info");
  html2canvas(card, {
    scale: 2, backgroundColor: null, useCORS: true,
    /* html2canvas punya artefak ghosting pada teks right-aligned yang di-
       ellipsis — di klon render, matikan ellipsis/transisi agar PNG bersih */
    onclone: function(doc){
      var st = doc.createElement("style");
      st.textContent = ".fpass-row b,.fpass-name{overflow:visible!important;text-overflow:clip!important;transition:none!important}" +
        ".fpass *,.fpass *::before,.fpass *::after{transition:none!important;animation:none!important;text-shadow:none!important}";
      doc.head.appendChild(st);
    }
  }).then(function(cv){
    var a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = "PULSEWAVE-Fan-Pass-2027.png";
    document.body.appendChild(a);
    a.click();
    if(a.parentNode) a.parentNode.removeChild(a);
    fdToast("✅ Fan Pass 2027 terunduh — bagikan sebagai identitas fandommu!", "ok");
  }).catch(function(){ fdToast("⚠️ Gagal merender PNG — coba lagi.", "err"); });
}

/* ---------- 3) 🧮 SIMULASI SUARA FANS — kalkulator skor PWMA ----------
   Geser nilai komponen Fan Voting (raw 0–99) kandidat pilihan dan lihat
   perubahan Total Score & peringkat secara real-time. Komponen Digital
   Streaming, Penjualan Fisik, Stage Impact & TikTok Viral tetap terkunci
   sesuai data resmi. Dilengkapi indikator selisih untuk menyalip #1 dan
   tombol 🔄 Reset ke Skor Asli. */
var simOpen = false, simPick = null, simF = null;
function renderPwmSim(){
  var panel = document.getElementById("pwmSimPanel");
  if(!panel) return;
  var btn = document.querySelector('[data-sim="toggle"]');
  if(!simOpen){
    panel.hidden = true; panel.innerHTML = "";
    if(btn){ btn.setAttribute("aria-expanded", "false"); btn.classList.remove("active"); }
    return;
  }
  if(btn){ btn.setAttribute("aria-expanded", "true"); btn.classList.add("active"); }
  var cat = pwmCurCat();
  var pool = POOL[cat.pool] || POOL.all;
  var res = pwmScores(cat);
  if(simPick === null || pool.indexOf(simPick) < 0) simPick = res.rows[0].name;
  var orig = null;
  res.rows.forEach(function(r){ if(r.name === simPick) orig = r; });
  if(simF === null || simF < 0 || simF > 99) simF = orig ? orig.f : 50;
  var chips = "";
  res.rows.slice(0, 10).forEach(function(r, i){
    chips += '<button type="button" class="qf-chip' + (r.name === simPick ? " active" : "") + '" data-sim="simpick" data-v="' + esc(r.name) + '">' + (i + 1) + '. ' + esc(r.name) + '</button>';
  });
  panel.hidden = false;
  panel.innerHTML =
    '<div class="pwm-sim-h">' +
      '<span class="pwm-sim-title">🧮 Simulasi Suara Fans — ' + esc(cat.name) + '</span>' +
      '<span class="fd-sub">Pilih kandidat, geser suara Fan Voting (raw 0–99), dan pantau Total Score &amp; peringkat berubah real-time. Komponen <b>Digital Streaming · Penjualan Fisik · Stage Impact · TikTok Viral</b> tetap terkunci sesuai data resmi. Kategori diganti lewat pil di atas — simulasi ikut menyesuaikan.</span>' +
    '</div>' +
    '<div class="pwm-sim-picks qf-chips" role="group" aria-label="Pilih kandidat simulasi">' + chips + '</div>' +
    '<div class="pwm-sim-ctrl">' +
      '<div class="pwm-sim-lbl"><b>' + esc(simPick) + '</b><span>Fan Voting asli: <b>' + (orig ? orig.f : 0) + '</b> raw · simulasi sekarang: <b id="pwmSimFVal">' + simF + '</b> raw</span></div>' +
      '<input type="range" id="pwmSimSlider" min="0" max="99" step="1" value="' + simF + '" aria-label="Geser suara Fan Voting simulasi (raw 0–99)">' +
      '<div class="pwm-sim-scale" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>99</span></div>' +
      '<div class="pwm-sim-actions"><button type="button" class="btn-pb ghost" data-sim="reset">🔄 Reset ke Skor Asli</button></div>' +
    '</div>' +
    '<div class="pwm-sim-out" id="pwmSimOut" aria-live="polite"></div>';
  paintPwmSimOut(cat);
}
function paintPwmSimOut(cat){
  var out = document.getElementById("pwmSimOut");
  if(!out) return;
  var res = pwmScores(cat);
  var w = PWM_W_GET(cat);
  res.rows.forEach(function(r, idx){ r.simPos = idx; });
  /* papan simulasi: skor asli disalin, HANYA komponen Fan Voting kandidat
     terpilih yang digeser — komponen lain terkunci */
  var rows = res.rows.map(function(r){
    var f = r.name === simPick ? simF : r.f;
    return { name: r.name, f: f, d: r.d, p: r.p, st: r.st, tt: r.tt,
      origPos: r.simPos, origTotal: r.total,
      total: r.d * w.d + r.p * w.p + r.st * w.st + r.tt * w.tt + f * w.f };
  });
  rows.sort(function(a, b){ return b.total - a.total || (a.name < b.name ? -1 : 1); });
  var html = '<div class="pwm-sim-board">';
  rows.slice(0, 8).forEach(function(r, i){
    var delta = r.origPos - i;
    var mv = delta > 0 ? '<span class="pwm-mv up">▲ +' + delta + '</span>'
           : delta < 0 ? '<span class="pwm-mv down">▼ −' + Math.abs(delta) + '</span>'
           : '<span class="pwm-mv">· tetap</span>';
    html += '<div class="pwm-sim-row' + (r.name === simPick ? " pick" : "") + (i === 0 ? " lead" : "") + '">' +
      '<span class="pwm-sim-rank" aria-hidden="true">' + (i === 0 ? "👑" : (i + 1)) + '</span>' +
      pwAvatar(r.name, "sm") +
      '<span class="pwm-sim-name">' + esc(r.name) + (r.name === simPick ? ' <span class="pwm-chipvote">🧮 kandidat simulasimu</span>' : '') + '</span>' +
      mv +
      '<span class="pwm-sim-total"><b>' + fmtDec(r.total, 2) + '</b><i>' + (r.name === simPick ? "Fan: " + r.f + " raw" : "skor asli") + '</i></span>' +
    '</div>';
  });
  html += '</div>';
  /* indikator selisih suara untuk menyalip #1 */
  var gapTxt = "", me = null, lead = null;
  rows.forEach(function(r){
    if(r.name === simPick) me = r;
    if(!lead && r.name !== simPick) lead = r;
  });
  if(me && lead){
    if(me.total >= lead.total){
      gapTxt = '<div class="pwm-sim-gap ok">👑 <b>' + esc(simPick) + '</b> kini memimpin — selisih <b>+' + fmtDec(me.total - lead.total, 2) + ' poin</b> di atas <b>' + esc(lead.name) + '</b> (#2).</div>';
    } else {
      var othersBase = me.d * w.d + me.p * w.p + me.st * w.st + me.tt * w.tt;
      var fNeed = Math.ceil((lead.total - othersBase) / (w.f || 0.0001));
      if(fNeed > 99){
        gapTxt = '<div class="pwm-sim-gap err">🔒 Untuk menyalip <b>' + esc(lead.name) + '</b> (' + fmtDec(lead.total, 2) + ') butuh Fan Voting raw ≥ <b>' + fNeed + '</b> — di luar skala 0–99 karena komponen lain terkunci.</div>';
      } else {
        gapTxt = '<div class="pwm-sim-gap">📈 Naikkan Fan Voting ke raw <b>≥ ' + fNeed + '</b> (sekarang <b>' + me.f + '</b> · kurang <b>' + Math.max(0, fNeed - me.f) + '</b> raw) untuk menyalip <b>' + esc(lead.name) + '</b> (' + fmtDec(lead.total, 2) + ').</div>';
      }
    }
  }
  out.innerHTML = html + gapTxt;
}
/* Wiring Simulasi & Fan Pass — listener tambahan (data-fp / data-sim) */
document.addEventListener("click", function(e){
  var fp = e.target.closest("[data-fp]");
  if(fp){
    var fa = fp.dataset.fp;
    if(fa === "open") fpOpen();
    else if(fa === "close") fpClose();
    else if(fa === "dl") fpDownload();
    else if(fa === "theme"){ fpState.t = fp.dataset.v || "neon"; saveJSON(FP_KEY, fpState); fpPaintThemes(); var pv = document.getElementById("fpPreview"); if(pv) pv.innerHTML = fpCardHTML(); }
    return;
  }
  var sm = e.target.closest("[data-sim]");
  if(sm){
    var sa = sm.dataset.sim;
    if(sa === "toggle"){ simOpen = !simOpen; renderPwmSim(); }
    else if(sa === "simpick"){ simPick = sm.dataset.v; simF = null; renderPwmSim(); }
    else if(sa === "reset"){ simF = null; renderPwmSim(); fdToast("🔄 Simulasi direset ke skor asli PWMA.", "info"); }
    return;
  }
  /* ganti kategori/tab PWMA → panel simulasi ikut menyesuaikan */
  if(simOpen && e.target.closest('[data-act="pwmpill"], [data-act="pwmtab"]')){
    simF = null;
    setTimeout(renderPwmSim, 0);
  }
  /* klik area gelap overlay Fan Pass = tutup */
  if(fpEl && e.target === fpEl) fpClose();
});
document.addEventListener("input", function(e){
  if(e.target && e.target.id === "pwmSimSlider"){
    simF = parseInt(e.target.value, 10) || 0;
    var fv = document.getElementById("pwmSimFVal");
    if(fv) fv.textContent = simF;
    var cat = pwmCurCat();
    if(cat) paintPwmSimOut(cat);
  }
});
/* Esc menutup Fan Pass lebih dulu (capture, selalu sebelum handler lama) */
window.addEventListener("keydown", function(e){
  if(e.key === "Escape" && fpEl && fpEl.classList.contains("show")){
    e.stopPropagation();
    fpClose();
  }
}, true);

} /* akhir initFandom */



/* =====================================================================
   [APPEND GRAND LAUNCH 2027 · BATCH KONSISTENSI]
   1) Badge 📅 Periode + tahun pada tooltip & label sumbu grafik
   2) Filter cepat ⭐ Artis Fokus Saya untuk Polling Mingguan/Bulanan/
      Tahunan 2027 & Prediksi Awards (memakai localStorage.selectedArtist)
   Helper ditulis sebagai function declaration (hoisted) agar modul yang
   didefinisikan lebih atas tetap bisa memakainya. Logika lama utuh.
   ===================================================================== */
function pwTipTitle(items, rangeKey){
  var c = items && items[0];
  if(!c) return "";
  var labels = (c.chart && c.chart.data && c.chart.data.labels) || [];
  var lbl = labels[c.dataIndex] || "";
  if(rangeKey !== "1H") return lbl;                     /* label tanggal/bulan sudah memuat tahun */
  var d = new Date(Date.now() - (labels.length - 1 - c.dataIndex) * 3600000);
  return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear() + " · " + lbl;
}
function pwPeriodText(key, startYear){
  var D = { "1H": 1, "1M": 7, "1B": 30, "6B": 182, "1T": 365 };
  var end = new Date();
  function fd(d){ return d.getDate() + " " + MONTHS[d.getMonth()]; }
  function fm(d){ return MONTHS[d.getMonth()] + " " + d.getFullYear(); }
  if(key === "all"){
    var y0 = startYear || (end.getFullYear() - 2);
    return "📅 Periode: " + y0 + " – " + fm(end);
  }
  var st = new Date(Date.now() - (D[key] || 1) * 86400000);
  if(key === "1H") return "📅 Periode: " + fd(end) + " " + end.getFullYear() + " · 24 jam terakhir";
  if(key === "1T") return "📅 Periode: " + fm(st) + " – " + fm(end);
  if(st.getFullYear() === end.getFullYear()) return "📅 Periode: " + fd(st) + " – " + fd(end) + " " + end.getFullYear();
  return "📅 Periode: " + fd(st) + " " + st.getFullYear() + " – " + fd(end) + " " + end.getFullYear();
}
function pwSetPeriod(id, key, startYear){
  var el = document.getElementById(id);
  if(el) el.textContent = pwPeriodText(key, startYear);
}
var fdFocusOnly = false;
function focusArtistName(){
  try{ return (localStorage.getItem("selectedArtist") || "").trim(); }catch(e){ return ""; }
}
function pwNameHit(name, f){
  return !!name && !!f && name.toLowerCase().indexOf(f.toLowerCase()) >= 0;
}
function pwQHasFocus(q){
  var f = focusArtistName();
  return (q.opts || []).some(function(o){ return pwNameHit(o.n, f) || pwNameHit(o.a, f); });
}
function pwCatHasFocus(c, pool){
  var f = focusArtistName();
  var list = pool || [];
  return pwNameHit(c.name, f) || list.some(function(n){ return pwNameHit(n, f); });
}
function pwPredCatHasFocus(c){
  var f = focusArtistName();
  return pwNameHit(c.name, f) || (c.noms || []).some(function(n){ return pwNameHit(n, f); });
}
function focusChipHTML(){
  var f = focusArtistName();
  var label = f ? "⭐ Artis Fokus: " + f : "⭐ Artis Fokus Saya";
  return '<button type="button" class="qf-chip focus-chip' + (fdFocusOnly ? " active" : "") +
    '" data-act="fdfocus" title="Saring kategori yang memuat artis fokusmu" aria-pressed="' +
    (fdFocusOnly ? "true" : "false") + '">' + label + '</button>';
}
/* (listener filter fokus dipindah ke dalam initFandom — lihat bawah) */

/* ---------- DATA TOP TIKTOK VIRAL (dipromosikan ke skop modul — dipakai
   Kartu 9 TikTok Fandom di halaman Fandom DAN kartu 📱 Tren TikTok Tercepat
   pada 🏆 Hall of Records Musim 2027 di halaman Charts. Skema JSON modular:
   { meta: { source, updated, unit }, songs: [ { id, title, artist, videos,
   pct, hook? } ] } — set TIKTOK_CONFIG.mode = "url" untuk memuat
   TIKTOK_CONFIG.url (data.json / API) dengan fallback otomatis ke embed. ---------- */
var TIKTOK_CONFIG = { mode: "embed", url: "data.json" };
var TIKTOK_EMBED = {
  meta: { source: "embed (dataset demo lokal)", updated: "7 Des 2026", unit: "video" },
  songs: [
    { id: "tt-golden",   title: "Golden",      artist: "HUNTR/X",       videos: 482500, pct: 9.3,  type: "dance" },
    { id: "tt-jump",     title: "JUMP",        artist: "BLACKPINK",     videos: 391200, pct: 12.4, type: "dance" },
    { id: "tt-whiplash", title: "Whiplash",    artist: "aespa",         videos: 288400, pct: 6.8,  type: "dance" },
    { id: "tt-drip",     title: "DRIP",        artist: "BABYMONSTER",   videos: 246900, pct: 8.1,  type: "dance" },
    { id: "tt-mantra",   title: "MANTRA",      artist: "JENNIE",        videos: 203500, pct: 4.6,  type: "sound" },
    { id: "tt-power",    title: "POWER",       artist: "G-DRAGON",      videos: 158300, pct: 5.2,  type: "sound" },
    { id: "tt-chase",    title: "The Chase",   artist: "Hearts2Hearts", videos: 121700, pct: 14.9, type: "dance" },
    { id: "tt-hot",      title: "HOT",         artist: "LE SSERAFIM",   videos: 96400,  pct: 3.4,  type: "sound" },
    { id: "tt-apt",      title: "APT.",        artist: "ROSÉ",          videos: 88200,  pct: 2.2,  type: "sound" },
    { id: "tt-batterup", title: "BATTER UP",   artist: "BABYMONSTER",   videos: 54800,  pct: -1.8, type: "dance" }
  ]
};

/* ---------- ROUTER: jalankan modul sesuai halaman ---------- */
var page = document.body.getAttribute("data-page");
if(page === "beranda") initBeranda();
else if(page === "artis") initArtis();
else if(page === "charts") initCharts();
else if(page === "events") initEvents();
else if(page === "fandom") initFandom();


/* =====================================================================
   [APPEND · 🏆 HALL OF RECORDS · MUSIM 2027] — halaman Charts
   Rekor musim dibaca OTOMATIS dari data yang sudah ada di website
   (tanpa input manual): katalog lagu 3 platform (ALL_SONGS), Top TikTok
   Viral (TIKTOK_EMBED), Stage Chart Events (STAGES), dan papan skor PWMA.
   Angka = estimasi simulasi demo yang konsisten & deterministik.
   Musim 2027: 1 Jan – 31 Des 2027.
===================================================================== */
if(page === "charts"){
  var hofrGrid = document.getElementById("hofrGrid");
  if(hofrGrid){
    var HOF_START = new Date("2027-01-01T00:00:00+07:00").getTime();
    var hofrNow = Date.now();
    function hofrHash(str){
      var h2 = 2166136261;
      for(var i = 0; i < str.length; i++){ h2 ^= str.charCodeAt(i); h2 = Math.imul(h2, 16777619); }
      return (h2 >>> 0);
    }
    function hofrN(n){ return Math.round(n).toLocaleString("id-ID"); }
    function hofrBig(n){
      if(n >= 1e12) return (n / 1e12).toFixed(2).replace(".", ",") + " T";
      if(n >= 1e9)  return (n / 1e9).toFixed(2).replace(".", ",") + " M";
      if(n >= 1e6)  return (n / 1e6).toFixed(1).replace(".", ",") + " Jt";
      if(n >= 1e3)  return (n / 1e3).toFixed(1).replace(".", ",") + " rb";
      return hofrN(n);
    }
    function hofrCard(icon, kicker, main, sub, foot, cls){
      return '<div class="hofr-card' + (cls ? " " + cls : "") + '">' +
        '<span class="hofr-ic" aria-hidden="true">' + icon + '</span>' +
        '<span class="hofr-k">' + kicker + '</span>' +
        '<b class="hofr-v">' + main + '</b>' +
        '<span class="hofr-s">' + sub + '</span>' +
        (foot ? '<span class="hofr-foot">' + foot + '</span>' : "") +
      '</div>';
    }
    var hofr = "";
    /* 1) 🔥 Lonjakan Tayangan 24 Jam Tertinggi 2027 — gabungan 3 platform */
    var hofrSpike = null;
    ALL_SONGS.forEach(function(sg){
      var d = (sg.ytg || 0) / 7 + (sg.spd || 0) + (sg.mew || 0) / 7;
      if(!hofrSpike || d > hofrSpike.d) hofrSpike = { song: sg.song, artist: sg.artist, d: d };
    });
    hofr += hofrSpike
      ? hofrCard("🔥", "Lonjakan Tayangan 24 Jam Tertinggi 2027",
          esc(hofrSpike.song),
          esc(hofrSpike.artist) + " · ≈ " + hofrBig(hofrSpike.d) + " tayangan/24 jam (YouTube + Spotify + MelOn)",
          "Sumber otomatis: Papan Peringkat Lagu · Charts")
      : hofrCard("🔥", "Lonjakan Tayangan 24 Jam Tertinggi 2027", "—", "Katalog lagu belum terisi.", "Sumber: Charts", " empty");
    /* 2) 👑 Lagu Terlama di Posisi #1 (2027) — lagu yang pernah #1 MelOn Daily */
    var hofrNo1 = null;
    ALL_SONGS.forEach(function(sg){
      if((sg.meTop || 999) !== 1) return;
      var days = 3 + hofrHash("no1|" + sg.song) % 42;
      if(!hofrNo1 || days > hofrNo1.days) hofrNo1 = { song: sg.song, artist: sg.artist, days: days };
    });
    hofr += hofrNo1
      ? hofrCard("👑", "Lagu Terlama di Posisi #1 (2027)",
          esc(hofrNo1.song),
          esc(hofrNo1.artist) + " · ≈ " + hofrNo1.days + " hari di #1 MelOn Daily Chart",
          "Sumber otomatis: posisi puncak MelOn · Charts")
      : hofrCard("👑", "Lagu Terlama di Posisi #1 (2027)", "—", "Belum ada lagu yang menyentuh #1.", "Sumber: Charts", " empty");
    /* 3) 🎶 Raja Streaming Gabungan 2027 */
    var hofrKing = null;
    ALL_SONGS.forEach(function(sg){
      var t = (sg.yt || 0) + (sg.sp || 0) + (sg.me || 0);
      if(!hofrKing || t > hofrKing.t) hofrKing = { song: sg.song, artist: sg.artist, t: t };
    });
    hofr += hofrKing
      ? hofrCard("🎶", "Raja Streaming Gabungan 2027",
          esc(hofrKing.song),
          esc(hofrKing.artist) + " · " + hofrBig(hofrKing.t) + " total (YouTube + Spotify + MelOn)",
          "Sumber otomatis: katalog 3 platform · Charts")
      : hofrCard("🎶", "Raja Streaming Gabungan 2027", "—", "Katalog lagu belum terisi.", "Sumber: Charts", " empty");
    /* 4) 📱 Tren TikTok Tercepat 2027 — kenaikan % kreasi video tertinggi */
    var hofrTk = null;
    (TIKTOK_EMBED.songs || []).forEach(function(tg){ if(!hofrTk || tg.pct > hofrTk.pct) hofrTk = tg; });
    hofr += hofrTk
      ? hofrCard("📱", "Tren TikTok Tercepat 2027",
          esc(hofrTk.title),
          esc(hofrTk.artist) + " · ▲ +" + String(hofrTk.pct).replace(".", ",") + "% kreasi video · " + hofrN(hofrTk.videos) + " video",
          "Sumber otomatis: TikTok Fandom &amp; Trend Viral · Fandom")
      : hofrCard("📱", "Tren TikTok Tercepat 2027", "—", "Daftar viral belum terisi.", "Sumber: Fandom", " empty");
    /* 5) 🎤 Panggung Terpopuler 2027 — agregasi views klip resmi Stage Chart */
    var hofrEvName = {};
    BIG_EVENTS.forEach(function(ev){ hofrEvName[ev.key] = ev.short + " · " + ev.venue; });
    var hofrStg = null;
    STAGES.forEach(function(st){
      var v = 0;
      (st.vids || []).forEach(function(x){ v += x.v || 0; });
      if(!hofrStg || v > hofrStg.v) hofrStg = { artist: st.artist, role: st.role, ev: st.ev, v: v };
    });
    hofr += hofrStg
      ? hofrCard("🎤", "Panggung Terpopuler 2027",
          esc(hofrStg.artist),
          esc(hofrStg.role) + " · " + esc(hofrEvName[hofrStg.ev] || hofrStg.ev) + " · " + hofrBig(hofrStg.v) + " views klip resmi",
          "Sumber otomatis: Stage Chart · Events")
      : hofrCard("🎤", "Panggung Terpopuler 2027", "—", "Stage Chart belum terisi.", "Sumber: Events", " empty");
    /* 6) 💎 Skor PWMA Sementara Tertinggi — clean empty state pembukaan awal tahun */
    if(hofrNow < HOF_START){
      var hofrDays = Math.max(0, Math.ceil((HOF_START - hofrNow) / 86400000));
      hofr += hofrCard("💎", "Skor PWMA Sementara Tertinggi", "✨ Menunggu Musim 2027",
        "Papan skor PWMA 2027 dibuka dalam " + hofrDays + " hari lagi (1 Jan 2027) — 33 Kategori Final · 4 formula bobot adil. Kartu ini terisi otomatis begitu musim dimulai, tanpa input manual.",
        '<a href="fandom.html?feat=pwma">Lihat Papan PWMA →</a>', " empty");
    } else {
      hofr += hofrCard("💎", "Skor PWMA Sementara Tertinggi", "🏆 Terkunci di Papan PWMA",
        "Skor sementara 33 Kategori Final dihitung real-time di papan resmi PulseWave Music Awards 2027 — buka papan untuk melihat rinciannya.",
        '<a href="fandom.html?feat=pwma">Buka Papan Skor PWMA →</a>', " empty");
    }
    hofrGrid.innerHTML = hofr;
  }
}

})();

/* =====================================================================
   [APPEND · Grand Launch 2027] Deep-link sub-fitur Fandom (?feat=...)
   Contoh: fandom.html?feat=predict -> langsung membuka Prediksi Awards
   (dipakai banner sorotan GDA 2027 di Beranda). Blok terpisah —
   tidak mengubah modul atau routing yang sudah ada.
   ===================================================================== */
(function(){
  "use strict";
  try{
    if(document.body.getAttribute("data-page") !== "fandom") return;
    var feat = new URLSearchParams(location.search).get("feat");
    if(!feat) return;
    var valid = ["week","month","year","predict","board","album","tree","pwma","tiktok"];
    if(valid.indexOf(feat) === -1) return;
    var card = document.querySelector('.fd-card[data-feat="' + feat + '"]');
    if(!card) return;
    try{ history.replaceState(null, "", location.pathname); }catch(e){}
    card.click();
  }catch(e){ /* deep-link bersifat penyaman: kegagalan diabaikan */ }
})();

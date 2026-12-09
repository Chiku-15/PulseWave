# PulseWave — Struktur File (Musim 2027 · Grand Launch 1 Januari 2027)

Kode dipisah menjadi HTML / CSS / logika JS / data JS agar mudah di-update.
**Data metrik kini TERUPDATE OTOMATIS dari tanggal & jam nyata — tanpa edit
manual saat musim berjalan.**

## Daftar file (10 file)

| File | Isi |
|---|---|
| `index.html` | Beranda (hero, banner GDA 2027, grafik live, Top 10 Lonjakan, polling cepat) |
| `artis.html` | Direktori Artis (pencarian, filter generasi, fokus artis, profil lengkap) |
| `charts.html` | Charts (tabel peringkat 3 platform, milestone, kalender Musim 2027, Hall of Records) |
| `events.html` | Events (hitung mundur real-time, grid Awards & Festival, Stage Chart, jadwal tur) |
| `fandom.html` | Fandom (9 fitur: polling mingguan/bulanan/tahunan, prediksi awards, klasemen, ulasan album, silsilah agensi, PWMA 2027, TikTok) |
| `style.css` | SEMUA CSS (3 tema: terang / gelap / otomatis) |
| `script.js` | Logika & render semua halaman + **Mesin Data Musim 2027** |
| `data-artists.js` | Master data artis (40 grup + 30 solo/rookie), katalog lagu, silsilah agensi (TREE), tren lagu, TikTok viral |
| `data-awards.js` | 41st Golden Disc Awards 2027 (kategori & nominasi resmi), pool Polling Tahunan, 33 kategori PWMA, polling mingguan & bulanan |
| `data-events.js` | Acara besar 2026–2027 (SBS Gayo, Grand Launch, Penutupan Voting GDA, GDA 2027 Hanoi, SMA, HMA, Coachella), Stage Chart, kalender Musim, tur |

## Memuat data per halaman (loading tetap ringan)

- `index.html`, `artis.html`, `charts.html`, `events.html` →
  `data-artists.js` + `data-events.js` + `script.js`
- `fandom.html` → `data-artists.js` + `data-awards.js` + `data-events.js` + `script.js`
- File data selalu berada SEBELUM `script.js` di tiap halaman.

## MESIN DATA OTOMATIS (baru — di dalam script.js)

Semua angka metrik dihitung otomatis setiap halaman dibuka — cukup upload,
website menjalankan sendiri datanya:

1. **Sebelum Grand Launch (1 Jan 2027, 00.00 WIB)** — status awal bersih &
   netral: semua metrik 0, kartu artis "—", milestone "Menunggu data Musim
   2027", grafik Beranda menampilkan pesan *Menunggu Grand Launch*. Tanpa
   angka dummy.
2. **Setelah Grand Launch** — metrik bertumbuh otomatis tiap jam & hari:
   stream/views per lagu & artis (YouTube · Spotify · MelOn), Top 10 Lonjakan
   (peringkat ulang otomatis + badge %), polling cepat & suara dasar polling
   mingguan/bulanan (reset otomatis tiap Senin / awal bulan), TikTok viral,
   grafik live Beranda (1 Hari · 1 Minggu · 1 Bulan · 6 Bulan · 1 Tahun ·
   Semua) lengkap dengan persentase pertumbuhan.
3. **Konsisten antarhalaman** — angka deterministik (hash lagu + artis +
   hari) → nilai sama persis di Beranda, Artis, Charts, Events, Fandom dan
   di setiap refresh; kurva hype rilisan (puncak ~2 minggu pertama) dan lagu
   yang rilis di tengah musim otomatis "menyala" sejak tanggal rilisnya.
4. **Klasemen poin & bot prediksi** — semua pemain (termasuk bot) mulai dari
   0 poin; begitu hasil resmi awards diisi (`win`/`wins` + `demo: true` di
   `data-awards.js` via panel `fandom.html#admin`), poin semua pemain dihitung
   otomatis mengikuti aturan resmi (+100 Daesang · +10 Bonsang · 🔥 +100
   Jackpot 10/10 · +25 Rookie · +50 Most Popular).
5. **GDA 2027 (41st Golden Disc Awards)** — 9–10 Jan 2027 · Vietnam
   Exposition Center (VEC), Hanoi · MC Sung Si-kyung & Mun Ka-young · 55
   nominasi resmi (20 Digital Song + 20 Album + 15 Rookie + Most Popular) ·
   status **Upcoming — belum ada pemenang**; tebakan terbuka sampai −1 jam
   sebelum acara.

## Cara edit

- **Ganti data artis / lagu / silsilah / TikTok** → `data-artists.js`.
- **Ganti nominasi & kategori awards (GDA 2027, PWMA, polling)** → `data-awards.js`.
- **Ganti jadwal acara / stage / tur / kalender** → `data-events.js`.
- **Ganti desain** → `style.css`. **Ganti perilaku/render/mesin data** → `script.js`.
- Nama artis pada data-awards.js & data-events.js harus sama persis dengan
  `name` di data-artists.js agar Fokus Artis & silsilah terhubung antar halaman.
- **Tidak perlu lagi edit angka metrik** — mesin mengisinya otomatis.

## Deploy ke Vercel (situs kamu: pulsewave-kpop.vercel.app)

1. Buka dashboard Vercel → proyek *pulsewave-kpop*.
2. Upload/replace semua 10 file ini (drag & drop folder, atau push ke repo
   yang terhubung) → Deploy.
3. Selesai — situs live memakai mesin data otomatis. Tidak ada langkah
   build; semua file statis.

## Status Musim 2027 (Grand Launch 1 Jan 2027)

- Seluruh metrik (stream, views, suara, poin) dimulai **bersih dari 0** —
  tanpa angka dummy; **terisi otomatis seiring berjalannya musim** oleh mesin
  data (lihat bagian di atas).
- Acara pembuka tahun di kalender: SBS Gayo Daejeon 2026 (24–25 Des) ·
  1 Jan Grand Launch & PWMA 2027 · 3 Jan penutupan voting Most Popular
  Artist (CHOEAEDOL) · 9–10 Jan GDA 2027 Hanoi.

## Catatan teknis

- Jalankan lokal: `python3 -m http.server 3000` → `http://localhost:3000/index.html`.
- Tema tersimpan di `localStorage.pulsewave-theme`; fokus artis di
  `localStorage.selectedArtist`.
- Fitur Fandom: Kartu Prediksi PNG, Fan Pass PNG, backup `PW1.` base64,
  panel helper `fandom.html#admin` tetap berfungsi seperti sebelumnya.
- Mesin data bekerja tanpa backend/API — murni JS deterministik di browser.

## Sinkronisasi Data YouTube Asli (Opsional · Ala BM Tracker)

Selain mesin simulasi di browser, repositori ini kini menyertakan:
- `data-yt-live.json`: skema data video YouTube per artis (`MV`, `PF`, `MS`, `DP`, `CV`, `DC`, `BE`, `views`, `dayDelta`, `likes`, `subscribers`).
- `scripts/update-yt-stats.mjs`: skrip Node.js tanpa dependency eksternal untuk mengambil statistik nyata dari YouTube Data API v3.
- `.github/workflows/update-yt-stats.yml`: GitHub Action harian (`00:00 UTC` / `07:00 WIB`) yang memperbarui `data-yt-live.json` lalu commit otomatis ke repo agar Vercel langsung redeploy.

**Cara mengaktifkan:**
1. Buat API Key **YouTube Data API v3** di Google Cloud Console.
2. Di repositori GitHub Anda, buka **Settings → Secrets and variables → Actions → New repository secret**, beri nama `YT_API_KEY`.
3. Isi `channelId` dan daftar `videoId` di `data-yt-live.json`, lalu jalankan workflow **Update YouTube Stats** di tab **Actions**.

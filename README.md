# K-POP PULSE

Website dashboard data K-Pop — pantau karier **BABYMONSTER**, **TREASURE**, dan **HEARTS2HEARTS** (YouTube, Spotify, Instagram, Circle Chart, Billboard Global 200) dalam satu tempat.

> Angka YouTube tampil **REAL dan berjalan otomatis**: views per video, subscriber, dan total views kanal diambil langsung dari YouTube (API publik) oleh kolektor GitHub Actions tiap 3 jam. Angka Spotify/Instagram/Circle/Billboard masih kurasi berkala (sumber: vidIQ, kworb.net, Chartmetric, HypeAuditor, Hanteo/Circle, Billboard).

## Halaman

- **Beranda (`index.html`)** — hero dengan tema diagonal terang/gelap, preview dashboard (tren views, trending MV, estimasi milestone), ringkasan data tahun ini (YouTube, MelOn, Spotify — 3 artis per platform, klik ke halaman artis), bagian fitur, CTA, dan footer.
- **Stats (`stats.html`)** — stats karier ringkas: pemilih artis, 9 kartu metrik, dan kartu profil artis 3 platform — klik kartu untuk halaman lengkap artis.
- **Artis (`artist.html?artist=<id>`)** — halaman totals ala tracker: blok TOTALS 3 platform, grafik YouTube & Spotify (Week/Month/Year/All), strip album, milestone, katalog video lengkap (MV/PV/DP dengan filter tag), lagu & album Spotify (klik lagu → halaman detail), dan chart MelOn.
- **Detail Video (`video.html?g=<grup>&v=<slug>`)** — kurva pertumbuhan views & likes harian dengan tooltip, rentang waktu, milestone, prediksi "melampaui", dan versi terkait.
- **Detail Lagu (`song.html?g=<grup>&s=<slug>`)** — kurva pertumbuhan streaming, milestone streaming (100 rb s/d 1 miliar), prediksi melampaui lagu se-artis, entri MelOn, dan versi video resmi lagu yang sama.

## Fitur

- **Theme toggle** — mode terang/gelap di kanan atas navbar; pilihan tersimpan di `localStorage` dan mengikuti preferensi sistem saat kunjungan pertama.
- **Fokus 3 grup** — seluruh konten hanya menampilkan BABYMONSTER, TREASURE, dan Hearts2Hearts.
- **Katalog resmi saja** — katalog YouTube hanya memuat MV, Performance Video, dan Dance Practice; rekaman Music Show tidak dipantau.
- **Data real berjalan otomatis** — lihat bagian [Pipeline Data Real](#pipeline-data-real) di bawah.
- **Data terpusat** — semua angka halaman Stats dan kartu dashboard Beranda diambil dari `js/data.js`; memperbarui angka cukup mengedit satu file.

## Struktur Proyek

```
kpop-pulse/
├── index.html                      # Halaman Beranda
├── stats.html                      # Halaman Stats Karier
├── artist.html                     # Halaman totals artis (3 platform)
├── video.html                      # Halaman detail video
├── song.html                       # Halaman detail lagu
├── css/
│   ├── style.css                   # Styling utama (termasuk mode gelap)
│   ├── pulse-new.css               # Dropdown, kartu artis, halaman detail
│   └── pages.css                   # Events / Performance / Milestones / FAQ / Ketentuan
├── js/
│   ├── data.js                     # Data fallback offline (angka, video YT, lagu/album Spotify, milestone)
│   ├── tracker.js                  # Pustaka bersama: gabungan 3 artis, kurva harian, canvas chart
│   ├── live.js                     # Layer data real: stats.json + video-ids.json + views live + ticker
│   ├── main.js                     # Beranda: tema, menu, toast, counter, ringkasan 3 platform
│   ├── stats.js                    # Stats ringkas: dropdown + kartu profil 3 platform
│   ├── artist.js                   # Halaman artis: totals, grafik, katalog, lagu, album, MelOn
│   ├── video.js                    # Detail video: stat box, grafik, milestone, prediksi
│   └── song.js                     # Detail lagu: stat box, grafik streaming, milestone, versi
├── data/
│   ├── stats.json                  # Angka terbaru (diperbarui kolektor otomatis)
│   └── video-ids.json              # Peta video ID resmi katalog
├── scripts/
│   ├── collect_stats.py            # Kolektor data real (dipakai lokal & GitHub Actions)
│   └── sync_baseline.py            # Sinkron baseline js/data.js dengan stats.json
├── .github/workflows/
│   └── update-stats.yml            # Jadwal otomatis tiap 3 jam
└── assets/
    └── favicon.svg                 # Ikon situs
```

## Memperbarui Data

Edit `js/data.js`, lalu regenerasi `data/stats.json` agar keduanya konsisten:

```bash
node scripts/gen-stats-json.mjs   # jalankan dari folder induk project
```

- Metrik bernilai angka → `{ value: 1234567 }` (ditampilkan dengan animasi hitung, format otomatis id-ID).
- Metrik berbentuk teks → `{ display: "3,59 jt+" }`.
- Tabel YouTube per grup ada di `groups.<id>.yt` (`videos` dengan `cat: mv/pv/dp`, `daily`, `total`) dan estimasi milestone di `yt.milestones`.
- Lagu & album Spotify per grup ada di `groups.<id>.spotify` (`songs`, `albums`, `milestones`).
- Kartu trending MV, chip MelOn/Spotify, ringkasan harian, dan milestone Beranda juga diambil dari bagian `beranda` pada file yang sama.

## Pipeline Data Real

Situs ini statis (GitHub Pages) tetapi datanya **berjalan seperti website sungguhan**. Alurnya:

```
GitHub Actions (tiap 3 jam)
  └─ scripts/collect_stats.py
       ├─ cari & verifikasi video ID resmi  → YouTube oEmbed (judul + channel resmi)
       ├─ views real-time seluruh katalog   → YouTube Data API (dengan key)
       │                                      atau API publik Return YouTube Dislike
       ├─ subscriber & total views kanal    → YouTube Data API (dengan key)
       │                                      atau halaman resmi YouTube per grup
       ├─ streaming lagu/album + followers  → Spotify Web API (dengan client)
       └─ tulis data/stats.json + data/video-ids.json → commit otomatis
              └─ GitHub Pages deploy ulang → semua halaman tampil angka baru

Pengunjung membuka situs
  └─ js/live.js
       ├─ muat data/stats.json (hasil kolektor) → menimpa fallback js/data.js
       ├─ muat data/video-ids.json (peta ID resmi)
       ├─ views LIVE 3 MV utama dari API publik (cache 10 menit)
       ├─ TICKER real-time — angka MV utama bertambah tiap detik
       │  (interpolasi rate harian antar pembaruan)
       └─ halaman terbuka terus → penyegaran otomatis tiap 5 menit
```

- **Verifikasi berlapis** — setiap video ID diverifikasi judulnya via oEmbed, wajib dari channel resmi (BABYMONSTER / TREASURE / Hearts2Hearts / SMTOWN), dan angkanya diuji kewajaran (pelindung dari video fan/re-upload).
- **Estimasi harian otomatis** — selisih views/streaming antar-run kolektor dihitung menjadi `daily` per item.
- **Milestone ikut hidup** — target views (mis. SHOCK → 150 jt) dihitung dari angka real terbaru.
- **Jalankan kolektor manual** kapan saja: `python3 scripts/collect_stats.py` (opsi `--full` untuk pencarian ulang seluruh katalog).
- **Metrik Instagram/Circle/Billboard** tetap kurasi manual di `data/stats.json` karena butuh OAuth atau memblokir bot.

## Pasang API Key (opsional, tapi disarankan)

Kolektor sudah berjalan tanpa key, tetapi dengan key resmi angka menjadi **paling akurat & paling stabil**:

| Secret | Isi | Efek |
| --- | --- | --- |
| `YOUTUBE_API_KEY` | API key dari [Google Cloud Console](https://console.cloud.google.com/) (aktifkan **YouTube Data API v3**) | Views seluruh katalog + subscriber + total views kanal via API resmi |
| `SPOTIFY_CLIENT_ID` | Client ID dari [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) | Pengikut artis + playcount lagu & album |
| `SPOTIFY_CLIENT_SECRET` | Client Secret Spotify yang sama | (berpasangan dengan Client ID) |

Cara pasang di repo:

1. Buka **Settings → Secrets and variables → Actions → New repository secret**.
2. Tambahkan ketiga secret pada tabel di atas (nama persis sama).
3. Buka tab **Actions → Update data real → Run workflow** untuk menjalankan kolektor sekali.
4. Selesai — setiap 3 jam angka diperbarui otomatis, dan situs menampilkannya dalam hitungan menit setelahnya.

Tanpa key, situs tetap berjalan memakai sumber publik + kurasi — hanya saja kualitas pembaruan sedikit di bawah mode API.

## Menjalankan Secara Lokal

Cukup buka `index.html` di browser, atau jalankan server lokal:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Publikasi dengan GitHub Pages

1. Buka **Settings → Pages** di repositori ini.
2. Pada *Build and deployment*, pilih Source: **Deploy from a branch**.
3. Pilih branch **main** dan folder **/ (root)**, lalu klik **Save**.
4. Situs akan tayang di: `https://<username>.github.io/<nama-repo>/`

## Roadmap

- [x] Beranda — ringkasan 3 platform × 3 artis (klik ke halaman artis)
- [x] Stats Karier — kartu profil 3 platform
- [x] Halaman Artis — totals, grafik, katalog MV/PV/DP, lagu, album, MelOn
- [x] Detail Video — kurva views & likes ala tracker
- [x] Detail Lagu — kurva streaming, milestone, versi
- [x] Performance & Shows
- [x] Milestones
- [x] Events
- [x] Pipeline data real otomatis (GitHub Actions, tanpa API key)

## Teknologi

HTML5, CSS3, dan JavaScript murni (vanilla) — tanpa framework, tanpa dependensi, siap di-hosting di GitHub Pages.

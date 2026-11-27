# K-POP PULSE

Website dashboard data K-Pop — pantau karier **BABYMONSTER**, **TREASURE**, dan **HEARTS2HEARTS** (YouTube, Spotify, Instagram, Circle Chart, Billboard Global 200) dalam satu tempat.

> Angka dikumpulkan dari sumber publik (vidIQ, kworb.net, Chartmetric, HypeAuditor, Hanteo/Circle, Billboard) dan diperbarui otomatis — views MV live via API publik, statistik karier lewat `data/stats.json`.

## Halaman

- **Beranda (`index.html`)** — hero dengan tema diagonal terang/gelap, preview dashboard (views live MV, estimasi milestone), ringkasan data harian (YouTube, MelOn, Spotify), bagian fitur, CTA, dan footer.
- **Stats (`stats.html`)** — stats karier lengkap per grup: 9 metrik (YouTube views & subscriber, total streaming & pengikut & pendengar bulanan Spotify, pengikut Instagram, penjualan album, penonton konser, puncak Billboard Global 200) dengan pemilih grup.

## Fitur

- **Theme toggle** — mode terang/gelap di kanan atas navbar; pilihan tersimpan di `localStorage` dan mengikuti preferensi sistem saat kunjungan pertama.
- **Fokus 3 grup** — seluruh konten hanya menampilkan BABYMONSTER, TREASURE, dan Hearts2Hearts.
- **Data otomatis** — views MV diambil LIVE dari API publik (Return YouTube Dislike, tanpa key); angka karier dimuat dari `data/stats.json` yang bisa diperbarui manual atau via GitHub Actions.

## Struktur Proyek

```
kpop-pulse/
├── index.html                      # Halaman Beranda
├── stats.html                      # Halaman Stats Karier
├── css/
│   └── style.css                   # Seluruh styling (termasuk mode gelap & halaman stats)
├── js/
│   ├── data.js                     # Data fallback offline (angka, trending, milestone)
│   ├── live.js                     # Layer data otomatis: stats.json + API views live
│   ├── main.js                     # Interaksi: tema, menu, toast, animasi, counter, chart
│   └── stats.js                    # Render kartu statistik per grup
├── data/
│   └── stats.json                  # Kurasi terbaru / hasil kolektor (menimpa data.js)
├── .github/workflows/
│   └── update-stats.yml            # Kolektor otomatis opsional (GitHub Actions)
└── assets/
    └── favicon.svg                 # Ikon situs
```

## Memperbarui Data

Dua cara, pilih yang paling mudah:

1. **`js/data.js`** — fallback offline, selalu ada.
2. **`data/stats.json`** — ditimpa otomatis saat situs dibuka. Format metrik sama:
   - Metrik bernilai angka → `{ "value": 1234567 }` (animasi hitung, format id-ID).
   - Metrik berbentuk teks → `{ "display": "3,59 jt+" }`.

## API Otomatis

Situs ini statis (GitHub Pages), sehingga kunci API tidak boleh ditulis di file publik. Yang sudah aktif dan jalur lanjutannya:

1. **Views MV — LIVE, sudah aktif** — Beranda mengambil jumlah views DRIP, SHOCK, dan ICONIC HEART secara langsung dari API publik [Return YouTube Dislike](https://returnyoutubedislikeapi.com) (tanpa key, CORS terbuka). Hasil disimpan di `localStorage` (TTL 10 menit) agar hemat kuota.
2. **data/stats.json — lapisan kurasi** — `js/live.js` memuat file ini saat situs dibuka dan menimpa angka di `js/data.js` bila ada. Memperbarui angka karier cukup mengedit `data/stats.json`.
3. **Kolektor otomatis — siap pakai** — `.github/workflows/update-stats.yml` tersedia (jalankan manual dari tab *Actions*, atau aktifkan `schedule` per jam). Tambahkan secret `YOUTUBE_API_KEY` (YouTube Data API v3), lalu workflow menulis ulang `data/stats.json` dan commit otomatis — persis seperti situs referensi yang "merekam data tiap jam oleh GitHub Actions". Spotify/Instagram/MelOn membutuhkan OAuth atau diblokir; keduanya tetap lewat kurasi berkala di `stats.json`.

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

- [x] Beranda
- [x] Stats Karier
- [ ] YouTube Stats
- [ ] Spotify Charts
- [ ] Performance & Shows
- [ ] Milestones
- [ ] Events
- [x] Kolektor otomatis opsional (GitHub Actions)

## Teknologi

HTML5, CSS3, dan JavaScript murni (vanilla) — tanpa framework, tanpa dependensi, siap di-hosting di GitHub Pages.

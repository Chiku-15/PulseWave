# K-POP PULSE

Website dashboard data K-Pop — pantau karier **BABYMONSTER**, **TREASURE**, dan **HEARTS2HEARTS** (YouTube, Spotify, Instagram, Circle Chart, Billboard Global 200) dalam satu tempat.

> Angka yang tampil dikumpulkan dari sumber publik (vidIQ, kworb.net, Chartmetric, HypeAuditor, Hanteo/Circle, Billboard) dan diperbarui berkala melalui satu berkas data terpusat.

## Halaman

- **Beranda (`index.html`)** — hero dengan tema diagonal terang/gelap, preview dashboard (tren views, trending MV, estimasi milestone), ringkasan data harian (YouTube, MelOn, Spotify), bagian fitur, CTA, dan footer.
- **Stats (`stats.html`)** — stats karier lengkap per grup: 9 metrik (YouTube views & subscriber, total streaming & pengikut & pendengar bulanan Spotify, pengikut Instagram, penjualan album, penonton konser, puncak Billboard Global 200) dengan pemilih grup.

## Fitur

- **Theme toggle** — mode terang/gelap di kanan atas navbar; pilihan tersimpan di `localStorage` dan mengikuti preferensi sistem saat kunjungan pertama.
- **Fokus 3 grup** — seluruh konten hanya menampilkan BABYMONSTER, TREASURE, dan Hearts2Hearts.
- **Data terpusat** — semua angka halaman Stats dan kartu dashboard Beranda diambil dari `js/data.js`; memperbarui angka cukup mengedit satu file.

## Struktur Proyek

```
kpop-pulse/
├── index.html          # Halaman Beranda
├── stats.html          # Halaman Stats Karier
├── css/
│   └── style.css       # Seluruh styling (termasuk mode gelap & halaman stats)
├── js/
│   ├── data.js         # Pusat data situs (angka, trending, milestone)
│   ├── main.js         # Interaksi: tema, menu, toast, animasi, counter, chart
│   └── stats.js        # Render kartu statistik per grup
└── assets/
    └── favicon.svg     # Ikon situs
```

## Memperbarui Data

Edit `js/data.js`:

- Metrik bernilai angka → `{ value: 1234567 }` (ditampilkan dengan animasi hitung, format otomatis id-ID).
- Metrik berbentuk teks → `{ display: "3,59 jt+" }`.
- Kartu trending MV, chip MelOn/Spotify, ringkasan harian, dan milestone Beranda juga diambil dari bagian `beranda` pada file yang sama.

## Rencana API Otomatis

Situs ini statis (GitHub Pages), sehingga kunci API tidak boleh ditulis di file publik. Dua jalur yang disiapkan:

1. **Manual** — edit `js/data.js` (cara saat ini).
2. **Otomatis (nanti)** — GitHub Actions terjadwal memanggil YouTube Data API v3 + Spotify Web API, lalu menulis ulang `js/data.js` / JSON dan commit otomatis. Kunci API disimpan sebagai *repository secrets*, tidak pernah masuk kode publik.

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
- [ ] Integrasi API otomatis (GitHub Actions + YouTube/Spotify API)

## Teknologi

HTML5, CSS3, dan JavaScript murni (vanilla) — tanpa framework, tanpa dependensi, siap di-hosting di GitHub Pages.

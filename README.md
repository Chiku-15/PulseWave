# K-POP PULSE

Website dashboard data K-Pop — pantau YouTube Views, performa panggung, Spotify Charts, dan milestone idol favoritmu dalam satu tempat.

> Seluruh angka yang tampil saat ini merupakan **data demo** untuk keperluan tampilan.

## Halaman Saat Ini

- **Beranda (`index.html`)** — hero dengan tema diagonal terang/gelap, preview dashboard (tren views, trending MV, estimasi milestone), ringkasan data harian (YouTube, MelOn, Spotify), bagian fitur, CTA, dan footer.

## Struktur Proyek

```
kpop-pulse/
├── index.html          # Halaman Beranda
├── css/
│   └── style.css       # Seluruh styling
├── js/
│   └── main.js         # Interaksi: menu, toast, animasi, counter, chart
└── assets/
    └── favicon.svg     # Ikon situs
```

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
4. Situs akan tayang di: `https://<username>.github.io/kpop-pulse/`

## Roadmap

- [x] Beranda
- [ ] YouTube Stats
- [ ] Spotify Charts
- [ ] Performance & Shows
- [ ] Milestones
- [ ] Events

## Teknologi

HTML5, CSS3, dan JavaScript murni (vanilla) — tanpa framework, tanpa dependensi, siap di-hosting di GitHub Pages.

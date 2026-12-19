# Panduan Auto-Update PulseWave (YouTube + Siap Spotify)

Website **PulseWave** sudah dilengkapi **GitHub Actions** di `.github/workflows/update-stats.yml` yang berjalan otomatis setiap hari pukul **08:00 WIB** dan menyimpan data terbaru ke `data/live-stats.json`.

## Langkah 1 — Aktifkan Auto-Update YouTube (Gratis)
1. Buka **Google Cloud Console** → buat project baru → aktifkan **YouTube Data API v3**.
2. Di menu **Credentials**, buat **API Key**.
3. Buka repositori GitHub **Chiku-15/PulseWave** → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:
   - Name: `YOUTUBE_API_KEY`
   - Secret: *(tempel API Key YouTube kamu)*
4. Buka tab **Actions** → pilih **Auto-Update PulseWave Stats (YouTube & Spotify)** → klik **Run workflow** untuk tes pertama kali.

## Langkah 2 — Tambah Spotify Nanti (Kapan Saja)
Skrip `scripts/update_stats.py` sudah siap untuk Spotify tanpa perlu ubah kode. Saat nanti ingin menambah Spotify, cukup buat app di **Spotify Developer Dashboard**, lalu tambahkan 3 Secret ini di GitHub:
- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `SPOTIFY_ARTIST_ID` (contoh untuk TREASURE bisa diambil dari URL `open.spotify.com/artist/<ID_INI>`)

Setelah ditambahkan, GitHub Actions akan otomatis menarik **followers**, **popularity**, dan **top 10 tracks** Spotify ke `data/live-stats.json`.

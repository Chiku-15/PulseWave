// =========================================================
// PULSEWAVE — AUTO LIVE STATS LOADER (YouTube + Spotify Ready)
// Membaca ./data/live-stats.json (di-update otomatis oleh GitHub Actions)
// tanpa mengganggu data fallback di data/treasure.js.
// =========================================================
(function () {
  function fmtId(n) {
    return Number(n || 0).toLocaleString('id-ID');
  }
  function fmtShort(n, suffixB, suffixM) {
    const v = Number(n || 0);
    if (v >= 1e9) return (v / 1e9).toFixed(2).replace('.', ',') + (suffixB || 'B');
    if (v >= 1e6) return (v / 1e6).toFixed(2).replace('.', ',') + (suffixM || ' jt');
    return fmtId(v);
  }

  async function applyLiveStats() {
    try {
      const res = await fetch('./data/live-stats.json?ts=' + Math.floor(Date.now() / 60000), { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      window.PULSEWAVE_LIVE_STATS = data;

      const yt = data.youtube;
      if (yt && yt.enabled && yt.totalViews > 0) {
        const heroEl = document.getElementById('liveTotalViewsHero');
        if (heroEl) heroEl.textContent = fmtId(yt.totalViews);

        const shortEl = document.getElementById('liveTotalViewsShort');
        if (shortEl) shortEl.textContent = fmtShort(yt.totalViews, 'B', ' jt');

        const exactEl = document.getElementById('liveTotalViewsExact');
        if (exactEl) exactEl.textContent = fmtId(yt.totalViews) + ' tayangan';

        const cardEl = document.getElementById('liveTotalViewsCard');
        if (cardEl) cardEl.textContent = fmtId(yt.totalViews);

        const subShort = document.getElementById('liveSubsShort');
        if (subShort && yt.subscribers > 0) subShort.textContent = fmtShort(yt.subscribers, 'B', ' jt');

        const subExact = document.getElementById('liveSubsExact');
        if (subExact && yt.subscribers > 0) subExact.textContent = fmtId(yt.subscribers) + ' pelanggan';

        const vidEl = document.getElementById('liveVideoCount');
        if (vidEl && yt.videoCount > 0) vidEl.textContent = fmtId(yt.videoCount);
      }

      const updBadge = document.getElementById('liveUpdatedBadge');
      if (updBadge && data.updatedAtWib) {
        updBadge.textContent = '● Auto-Update: ' + data.updatedAtWib;
      }
    } catch (e) {
      // Tetap gunakan fallback statis dari data/treasure.js
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyLiveStats);
  } else {
    applyLiveStats();
  }
})();

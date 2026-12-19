// =========================================================
// PULSEWAVE — AUTO LIVE STATS LOADER (YouTube + Delta + Recent Videos)
// Membaca ./data/live-stats.json (update otomatis 00:00 & 12:00 KST)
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
    if (v >= 1e3) return (v / 1e3).toFixed(1).replace('.', ',') + ' rb';
    return fmtId(v);
  }
  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function fmtDateId(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return String(iso).slice(0, 10);
    }
  }

  function renderRecentVideos(videos, updatedLabel) {
    const wrap = document.getElementById('liveRecentVideosList');
    const sub = document.getElementById('liveRecentVideosSub');
    if (!wrap) return;

    if (!Array.isArray(videos) || !videos.length) {
      wrap.innerHTML = `
        <div class="col-span-full rounded-2xl p-4 bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          Daftar video terbaru akan terisi otomatis saat jadwal GitHub Actions berikutnya berjalan (<strong>00:00 &amp; 12:00 KST</strong>).
        </div>`;
      return;
    }

    if (sub && updatedLabel) {
      sub.textContent = 'Diperbarui otomatis dari YouTube @treasure · ' + updatedLabel;
    }

    wrap.innerHTML = videos.slice(0, 6).map(v => {
      const id = escHtml(v.id);
      const title = escHtml(v.title || 'Video YouTube');
      const thumb = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
      const href = `https://www.youtube.com/watch?v=${id}`;
      return `
        <a href="${href}" target="_blank" rel="noopener noreferrer" class="group rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 hover:border-purple-500/60 transition flex flex-col">
          <div class="aspect-video w-full overflow-hidden bg-slate-900">
            <img src="${thumb}" alt="${title}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
          </div>
          <div class="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
            <div class="text-xs font-bold leading-snug line-clamp-2 group-hover:text-purple-500 transition">${title}</div>
            <div class="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <span>${fmtDateId(v.publishedAt)}</span>
              <span class="font-mono font-bold text-slate-700 dark:text-slate-200">${fmtShort(v.views)} views</span>
            </div>
          </div>
        </a>`;
    }).join('');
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

        // Delta kenaikan nyata sejak update sebelumnya
        const deltaBadge = document.getElementById('liveViewsDeltaBadge');
        if (deltaBadge) {
          if (typeof yt.deltaViews === 'number' && yt.deltaViews > 0) {
            const hrs = yt.deltaHours ? ` (${yt.deltaHours} jam)` : ' (update terakhir)';
            deltaBadge.textContent = `↑ +${fmtId(yt.deltaViews)} views${hrs}`;
            deltaBadge.title = `Kenaikan nyata dibandingkan snapshot sebelumnya (${fmtId(yt.prevTotalViews)} views).`;
          }
        }

        const subsDeltaBadge = document.getElementById('liveSubsDeltaBadge');
        if (subsDeltaBadge && typeof yt.deltaSubscribers === 'number' && yt.deltaSubscribers !== 0) {
          const sign = yt.deltaSubscribers > 0 ? '+' : '';
          subsDeltaBadge.textContent = `${sign}${fmtId(yt.deltaSubscribers)} subs terakhir`;
        }

        renderRecentVideos(yt.recentVideos, data.updatedAtKst || data.updatedAtWib || '');
      }

      const updBadge = document.getElementById('liveUpdatedBadge');
      if (updBadge && (data.updatedAtKst || data.updatedAtWib)) {
        updBadge.textContent = '● Auto-Update: ' + (data.updatedAtWib || data.updatedAtKst);
        if (data.updatedAtKst) updBadge.title = 'Jadwal: 00:00 & 12:00 KST (22:00 & 10:00 WIB) • Terakhir: ' + data.updatedAtKst;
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

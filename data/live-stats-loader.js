// =========================================================
// PULSEWAVE — AUTO LIVE STATS LOADER (YouTube MV / PV / DP + Delta)
// Membaca ./data/live-stats.json (update otomatis 00:00 & 12:00 KST)
// Hanya menampilkan 3 kategori video: MV, Performance Video (PV), & Dance Practice (DP).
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

  function classifyCategory(v) {
    if (v && (v.category === 'MV' || v.category === 'PV' || v.category === 'DP')) return v.category;
    const t = String((v && v.title) || '').toLowerCase();
    if (/\b(clip|clips|cut|teaser|making|behind|reaction|shorts?|trailer|highlight|countdown|preview|vlog|episode|t-log|treasure map|sampler|concept|visual film|mood film|moving poster|jacket|poster|self cam|coming soon)\b|#shorts/.test(t)) return null;
    if (/dance\s*practice|practice\s*video|choreography\s*video/.test(t)) return 'DP';
    if (/dance\s*performance|performance\s*video|\bp\/v\b|\bpv\b|\bperformance\b/.test(t)) return 'PV';
    if (/\bm\/v\b|\bmv\b|music\s*video/.test(t)) return 'MV';
    return null;
  }

  function catMeta(cat) {
    if (cat === 'MV') return { label: 'MV', cls: 'bg-rose-500/15 text-rose-500 border-rose-500/30' };
    if (cat === 'PV') return { label: 'Performance', cls: 'bg-purple-500/15 text-purple-400 border-purple-500/30' };
    return { label: 'Dance Practice', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/30' };
  }

  function renderRecentVideos(videos, updatedLabel) {
    const wrap = document.getElementById('liveRecentVideosList');
    const sub = document.getElementById('liveRecentVideosSub');
    if (!wrap) return;

    const filtered = (Array.isArray(videos) ? videos : [])
      .filter(v => !v.durationSec || v.durationSec >= 120)
      .map(v => ({ ...v, _cat: classifyCategory(v) }))
      .filter(v => v._cat);

    if (!filtered.length) {
      wrap.innerHTML = `
        <div class="col-span-full rounded-2xl p-4 bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          Daftar video terbaru (<strong>MV, Performance Video, &amp; Dance Practice</strong>) akan terisi otomatis saat jadwal GitHub Actions berikutnya berjalan (<strong>00:00 &amp; 12:00 KST</strong>).
        </div>`;
      return;
    }

    if (sub && updatedLabel) {
      sub.textContent = 'Hanya MV, Performance Video & Dance Practice · Update otomatis ' + updatedLabel;
    }

    wrap.innerHTML = filtered.slice(0, 6).map(v => {
      const id = escHtml(v.id);
      const title = escHtml(v.title || 'Video YouTube');
      const thumb = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
      const href = `https://www.youtube.com/watch?v=${id}`;
      const meta = catMeta(v._cat);
      return `
        <a href="${href}" target="_blank" rel="noopener noreferrer" class="group rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 hover:border-purple-500/60 transition flex flex-col">
          <div class="relative aspect-video w-full overflow-hidden bg-slate-900">
            <img src="${thumb}" alt="${title}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold border backdrop-blur-sm bg-slate-950/75 ${meta.cls}">${meta.label}</span>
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

        const deltaBadge = document.getElementById('liveViewsDeltaBadge');
        if (deltaBadge && typeof yt.deltaViews === 'number' && yt.deltaViews > 0) {
          const hrs = yt.deltaHours ? ` (${yt.deltaHours} jam)` : ' (update terakhir)';
          deltaBadge.textContent = `↑ +${fmtId(yt.deltaViews)} views${hrs}`;
          deltaBadge.title = `Kenaikan nyata dibandingkan snapshot sebelumnya (${fmtId(yt.prevTotalViews)} views).`;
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

// =========================================================
// PULSEWAVE — AUTO LIVE STATS LOADER (YouTube MV / PV / DP + Delta + Compare Table)
// Membaca ./data/live-stats.json (update otomatis 00:00 & 12:00 KST)
// Menampilkan loading skeleton sebelum fetch selesai agar thumbnail resmi YT tidak kedip huruf.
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
      return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Seoul' });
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
    if (cat === 'MV') return { label: 'MV', cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30', icon: '🎬' };
    if (cat === 'PV') return { label: 'Performance', cls: 'bg-purple-500/15 text-purple-300 border-purple-500/30', icon: '💃' };
    return { label: 'Dance Practice', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30', icon: '🕺' };
  }

  function getTreasureSongs() {
    const pw = window.PULSEWAVE_DATA || {};
    if (pw.artists && pw.artists.treasure && Array.isArray(pw.artists.treasure.songs)) {
      return pw.artists.treasure.songs;
    }
    if (Array.isArray(pw.TREASURE_SONGS)) return pw.TREASURE_SONGS;
    return [];
  }

  function renderRecentVideosSkeleton() {
    const wrap = document.getElementById('liveRecentVideosList');
    if (!wrap) return;
    wrap.innerHTML = [1, 2, 3].map(() => `
      <div class="rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 animate-pulse flex flex-col">
        <div class="aspect-video w-full bg-slate-200 dark:bg-slate-800/80"></div>
        <div class="p-3 space-y-2">
          <div class="h-3.5 w-4/5 rounded bg-slate-200 dark:bg-slate-800"></div>
          <div class="flex justify-between">
            <div class="h-2.5 w-16 rounded bg-slate-200 dark:bg-slate-800"></div>
            <div class="h-2.5 w-20 rounded bg-slate-200 dark:bg-slate-800"></div>
          </div>
        </div>
      </div>`).join('');
  }


  function applyOfficialStages(stages) {
    if (!stages || typeof stages !== 'object') return;
    const pw = window.PULSEWAVE_DATA || {};
    const list = (pw.artists && pw.artists.treasure && Array.isArray(pw.artists.treasure.stageFestivalCards))
      ? pw.artists.treasure.stageFestivalCards
      : (Array.isArray(window.STAGE_FESTIVAL_CARDS) ? window.STAGE_FESTIVAL_CARDS : []);
    let changed = false;
    list.forEach(card => {
      const st = stages[card.id];
      if (!st || !st.totalViews || st.totalViews <= 0) return;
      card.treasureNote = `${fmtId(st.totalViews)} views live · ${st.videoCount} video resmi`;
      card.liveStageVideos = st.videos || [];
      changed = true;
    });
    if (changed && typeof window.renderStageFestivalGrid === 'function') {
      try { window.renderStageFestivalGrid(); } catch (e) {}
    }
  }

  function populateThumbMap(videos) {
    const map = window.PULSEWAVE_YT_THUMB_MAP || {};
    const GENERIC_PARENS = new Set(['performance video', 'dance practice', 'dance performance', 'mv', 'pv', 'dp', 'pf', 'm/v', 'p/v', 'live']);
    (Array.isArray(videos) ? videos : []).forEach(v => {
      if (!v || !v.id) return;
      const rawTitle = String(v.title || '');
      const lower = rawTitle.toLowerCase().trim();
      const cat = classifyCategory(v) || '';
      if (lower) map[lower] = v.id;
      if (cat && lower) map[`${cat}|${lower}`] = v.id;
      const quoted = rawTitle.match(/'([^']+)'/);
      if (quoted && quoted[1] && cat) {
        const qClean = quoted[1].toLowerCase().trim();
        if (!map[`${cat}|${qClean}`]) map[`${cat}|${qClean}`] = v.id;
        const coreQ = qClean.replace(/\([^)]*\)/g, '').trim();
        if (coreQ && !map[`${cat}|${coreQ}`]) map[`${cat}|${coreQ}`] = v.id;
        const parenMatch = qClean.match(/\(([^)]+)\)/);
        if (parenMatch && parenMatch[1]) {
          const pk = parenMatch[1].trim();
          if (pk && !GENERIC_PARENS.has(pk) && pk.length >= 3 && !map[`${cat}|${pk}`]) {
            map[`${cat}|${pk}`] = v.id;
          }
        }
      }
    });
    window.PULSEWAVE_YT_THUMB_MAP = map;
    if (typeof window.renderSongTableAndMilestones === 'function') {
      try {
        window.renderSongTableAndMilestones();
      } catch (e) {}
    }
  }

  function updateMilestoneBanner(totalViews) {
    const target = 5000000000; // 5 Miliar views
    const bar = document.getElementById('milestoneViewsProgressBar');
    const pctEl = document.getElementById('milestoneViewsPct');
    const leftEl = document.getElementById('milestoneViewsLeft');
    if (!bar && !pctEl && !leftEl) return;

    const current = Number(totalViews || 0);
    if (current <= 0) return;
    const pct = Math.min(100, (current / target) * 100);
    const remain = Math.max(0, target - current);

    if (bar) bar.style.width = pct.toFixed(2) + '%';
    if (pctEl) pctEl.textContent = pct.toFixed(2).replace('.', ',') + '%';
    if (leftEl) {
      if (remain > 0) {
        leftEl.innerHTML = `Saat ini <strong>${fmtId(current)}</strong> views · kurang <strong>${fmtId(remain)}</strong> tayangan lagi menuju rekor <strong>5.000.000.000 (5B)</strong> views kanal resmi @treasure.`;
      } else {
        leftEl.innerHTML = `Selamat! Kanal resmi @treasure telah menembus <strong>${fmtId(current)}</strong> tayangan (melampaui target 5 Miliar)!`;
      }
    }
  }

  function renderRecentVideos(videos, updatedLabel) {
    const wrap = document.getElementById('liveRecentVideosList');
    const sub = document.getElementById('liveRecentVideosSub');
    if (!wrap) return;

    const liveFiltered = (Array.isArray(videos) ? videos : [])
      .filter(v => !v.durationSec || v.durationSec >= 120)
      .map(v => ({ ...v, _cat: classifyCategory(v) }))
      .filter(v => v._cat);

    if (liveFiltered.length > 0) {
      if (sub && updatedLabel) {
        sub.textContent = 'Hanya MV, Performance Video & Dance Practice · Update otomatis ' + updatedLabel;
      }
      wrap.innerHTML = liveFiltered.slice(0, 3).map(v => {
        const id = escHtml(v.id);
        const title = escHtml(v.title || 'Video YouTube');
        const thumbPrimary = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
        const thumbFallback = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
        const href = `https://www.youtube.com/watch?v=${id}`;
        const meta = catMeta(v._cat);
        return `
          <a href="${href}" target="_blank" rel="noopener noreferrer" class="group rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 hover:border-purple-500/60 transition flex flex-col">
            <div class="relative aspect-video w-full overflow-hidden bg-slate-900">
              <img src="${thumbPrimary}" onerror="this.onerror=null;this.src='${thumbFallback}';" alt="${title}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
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
      return;
    }

    // Fallback aman hanya jika fetch live-stats.json gagal / kosong
    const fallbackSongs = getTreasureSongs()
      .filter(s => s && (s.type === 'MV' || s.type === 'PV' || s.type === 'DP'))
      .slice()
      .sort((a, b) => String(b.releaseIso || '').localeCompare(String(a.releaseIso || '')))
      .slice(0, 3);

    if (!fallbackSongs.length) {
      wrap.innerHTML = `
        <div class="col-span-full rounded-2xl p-4 bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          Daftar video terbaru (<strong>MV, Performance Video, &amp; Dance Practice</strong>) sedang dimuat.
        </div>`;
      return;
    }

    if (sub) {
      sub.textContent = 'Menampilkan rilis MV, Performance Video & Dance Practice terbaru dari katalog resmi TREASURE';
    }

    wrap.innerHTML = fallbackSongs.map(s => {
      const title = escHtml(s.title || s.shortTitle || 'TREASURE Video');
      const meta = catMeta(s.type);
      const grad = escHtml(s.thumbGrad || 'from-purple-500 to-pink-500');
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(s.title || ('TREASURE ' + s.shortTitle))}`;
      return `
        <a href="${searchUrl}" target="_blank" rel="noopener noreferrer" class="group rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 hover:border-purple-500/60 transition flex flex-col">
          <div class="relative aspect-video w-full overflow-hidden bg-gradient-to-br ${grad} flex flex-col items-center justify-center p-3 text-center">
            <span class="text-2xl mb-1 drop-shadow">${meta.icon}</span>
            <span class="text-sm font-black text-white drop-shadow line-clamp-1">${escHtml(s.shortTitle || s.title)}</span>
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold border backdrop-blur-sm bg-slate-950/65 ${meta.cls}">${meta.label}</span>
          </div>
          <div class="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
            <div class="text-xs font-bold leading-snug line-clamp-2 group-hover:text-purple-500 transition">${title}</div>
            <div class="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <span>${escHtml(s.releaseDate || String(s.year || ''))}</span>
              <span class="font-mono font-bold text-slate-700 dark:text-slate-200">${fmtShort(s.ytViews)} views</span>
            </div>
          </div>
        </a>`;
    }).join('');
  }

  function matchScope(agency, scope, isActive) {
    const a = String(agency || '').toLowerCase();
    if (scope === 'active') return isActive;
    if (scope === 'all') return true;
    if (scope === 'yg') return a.includes('yg');
    if (scope === 'hybe') return a.includes('hybe');
    if (scope === 'sm') return a.includes('sm');
    if (scope === 'jyp') return a.includes('jyp');
    return true;
  }

  function renderCompareTable(liveData) {
    const tbody = document.getElementById('compareTableBody');
    const sortEl = document.getElementById('compareScopeSelect');
    const yearEl = document.getElementById('compareYearSelect');
    if (!tbody || !yearEl) return;

    const sortMode = (sortEl && sortEl.value) || 'newest';
    const yearFilter = yearEl.value || 'all';
    const songs = getTreasureSongs();
    const sp = (liveData && liveData.spotify) || {};

    const eraMap = {};
    songs.forEach(s => {
      const y = String(s.year || '');
      if (!y) return;
      if (!eraMap[y]) {
        eraMap[y] = { year: y, views: 0, count: 0, topSong: null };
      }
      const v = Number(s.ytViews || 0);
      eraMap[y].views += v;
      eraMap[y].count += 1;
      if (!eraMap[y].topSong || v > Number(eraMap[y].topSong.ytViews || 0)) {
        eraMap[y].topSong = s;
      }
    });

    let rows = Object.values(eraMap).filter(r => yearFilter === 'all' || r.year === yearFilter);
    if (sortMode === 'views') rows.sort((a, b) => b.views - a.views);
    else if (sortMode === 'releases') rows.sort((a, b) => b.count - a.count || Number(b.year) - Number(a.year));
    else rows.sort((a, b) => Number(b.year) - Number(a.year));

    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-slate-400">Belum ada data rilis untuk era yang dipilih.</td></tr>';
      return;
    }

    tbody.innerHTML = rows.map((r, idx) => {
      const avg = r.count > 0 ? Math.round(r.views / r.count) : 0;
      const topTitle = r.topSong ? (r.topSong.shortTitle || r.topSong.title || '-') : '-';
      const topType = r.topSong ? (r.topSong.type || 'MV') : '';
      return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition ${idx === 0 ? 'bg-purple-500/5' : ''}">
        <td class="py-2.5 px-2 font-mono font-bold text-slate-400">${idx + 1}</td>
        <td class="py-2.5 px-2">
          <div class="font-extrabold flex items-center gap-1.5">
            <span>💎</span>Era ${escHtml(r.year)}
          </div>
          <div class="text-[10px] text-slate-400">TREASURE · Katalog Resmi</div>
        </td>
        <td class="py-2.5 px-2">
          <div class="font-semibold text-slate-800 dark:text-slate-100">${escHtml(topTitle)}</div>
          <div class="text-[10px] text-slate-400">${escHtml(topType)}${r.topSong ? ' · ' + fmtShort(r.topSong.ytViews) + ' views' : ''}</div>
        </td>
        <td class="py-2.5 px-2 text-right font-mono font-extrabold text-slate-900 dark:text-white">${fmtId(r.views)}</td>
        <td class="py-2.5 px-2 text-right font-mono font-semibold text-slate-600 dark:text-slate-300">${fmtShort(avg)}</td>
        <td class="py-2.5 px-2 text-right font-mono">
          ${sp.enabled ? '<span class="text-emerald-500 font-bold">Aktif</span>' : '<span class="text-[11px] text-slate-400">Segera hadir</span>'}
        </td>
        <td class="py-2.5 px-2 text-right font-mono font-bold">${r.count} video</td>
      </tr>`;
    }).join('');
  }

  function wireCompareControls() {
    const scopeEl = document.getElementById('compareScopeSelect');
    const yearEl = document.getElementById('compareYearSelect');
    if (scopeEl && !scopeEl._pwBound) {
      scopeEl._pwBound = true;
      scopeEl.addEventListener('change', () => renderCompareTable(window.PULSEWAVE_LIVE_STATS || null));
    }
    if (yearEl && !yearEl._pwBound) {
      yearEl._pwBound = true;
      yearEl.addEventListener('change', () => renderCompareTable(window.PULSEWAVE_LIVE_STATS || null));
    }
    const copyBtn = document.getElementById('copyDailyReportBtn');
    if (copyBtn && !copyBtn._pwBound) {
      copyBtn._pwBound = true;
      copyBtn.addEventListener('click', () => {
        const live = window.PULSEWAVE_LIVE_STATS || {};
        const yt = live.youtube || {};
        const hist = Array.isArray(window.PULSEWAVE_DAILY_HISTORY) ? window.PULSEWAVE_DAILY_HISTORY.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))) : [];
        const latest = hist[0] || {};
        const prev = hist[1] || null;
        const totalV = Number(yt.totalViews || latest.totalViews || 0);
        const subs = Number(yt.subscribers || latest.subscribers || 0);
        let gainVal = null;
        if (typeof latest.dailyGainViews === 'number' && latest.dailyGainViews > 0) gainVal = latest.dailyGainViews;
        else if (prev && latest.totalViews && prev.totalViews) gainVal = Math.max(0, Number(latest.totalViews) - Number(prev.totalViews));
        else if (typeof yt.viewsDelta === 'number' && yt.viewsDelta > 0) gainVal = yt.viewsDelta;

        const dateLabel = latest.date || new Date().toISOString().slice(0, 10);
        const pct5b = totalV > 0 ? Math.min(100, (totalV / 5000000000) * 100).toFixed(2).replace('.', ',') : '0,00';
        const lines = [
          `📊 Laporan Harian YouTube TREASURE (${dateLabel})`,
          `• Total Views: ${fmtId(totalV)} (${pct5b}% menuju 5B)`,
          gainVal !== null ? `• Kenaikan Harian: +${fmtId(gainVal)} views` : `• Kenaikan Harian: Menunggu snapshot hari berikutnya`,
          `• Subscribers: ${fmtShort(subs)} (${fmtId(subs)})`,
          `• Cek statistik lengkap: https://pulsewave-kpop.vercel.app/`,
          `#TREASURE #트레저 #TEUME #PulseWave`,
        ];
        const reportText = lines.join('\n');
        const onSuccess = () => {
          const orig = copyBtn.innerHTML;
          copyBtn.innerHTML = '<span>✅</span><span>Tersalin!</span>';
          setTimeout(() => { copyBtn.innerHTML = orig; }, 2200);
          if (typeof window.showToast === 'function') {
            window.showToast('Laporan harian berhasil disalin! Siap di-share ke X/Twitter.');
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(reportText).then(onSuccess).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = reportText;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta);
            onSuccess();
          });
        } else {
          const ta = document.createElement('textarea');
          ta.value = reportText;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(ta);
          onSuccess();
        }
      });
    }
  }

  function renderDailyDiffSummary(sortedRows) {
    const wrap = document.getElementById('dailyDiffSummary');
    if (!wrap) return;
    if (!sortedRows.length) {
      wrap.innerHTML = '';
      return;
    }

    const today = sortedRows[0];
    const yesterday = sortedRows.length >= 2 ? sortedRows[1] : null;

    if (!yesterday) {
      wrap.innerHTML = `
        <div class="rounded-2xl p-3 bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
          <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hari Ini (${escHtml(today.date || '-')})</div>
          <div class="font-mono font-extrabold text-sm mt-0.5">${fmtId(today.totalViews)} views</div>
          <div class="text-[10px] text-slate-400 mt-0.5">Snapshot hari dasar tersimpan</div>
        </div>
        <div class="rounded-2xl p-3 bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
          <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Kemarin</div>
          <div class="font-mono font-bold text-sm text-slate-400 mt-0.5">Menunggu data besok</div>
          <div class="text-[10px] text-slate-400 mt-0.5">Otomatis 00:00 &amp; 12:00 KST</div>
        </div>
        <div class="rounded-2xl p-3 bg-purple-500/5 border border-purple-500/20">
          <div class="text-[10px] font-bold uppercase tracking-wider text-purple-400">Selisih Harian (Hari Ini − Kemarin)</div>
          <div class="font-mono font-bold text-xs text-purple-300 mt-1">Aktif otomatis mulai hari ke-2</div>
          <div class="text-[10px] text-slate-400 mt-0.5">Kolom kenaikan akan terisi +views &amp; +subs</div>
        </div>`;
      return;
    }

    const diffViews = Number(today.totalViews || 0) - Number(yesterday.totalViews || 0);
    const diffSubs = Number(today.subscribers || 0) - Number(yesterday.subscribers || 0);
    const signV = diffViews >= 0 ? '+' : '';
    const signS = diffSubs >= 0 ? '+' : '';

    wrap.innerHTML = `
      <div class="rounded-2xl p-3 bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
        <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hari Ini (${escHtml(today.date || '-')})</div>
        <div class="font-mono font-extrabold text-sm mt-0.5">${fmtId(today.totalViews)} views</div>
        <div class="text-[10px] text-slate-400 mt-0.5">${fmtShort(today.subscribers)} subscribers</div>
      </div>
      <div class="rounded-2xl p-3 bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
        <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Kemarin (${escHtml(yesterday.date || '-')})</div>
        <div class="font-mono font-bold text-sm text-slate-600 dark:text-slate-300 mt-0.5">${fmtId(yesterday.totalViews)} views</div>
        <div class="text-[10px] text-slate-400 mt-0.5">${fmtShort(yesterday.subscribers)} subscribers</div>
      </div>
      <div class="rounded-2xl p-3 bg-emerald-500/10 border border-emerald-500/25">
        <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-500">Selisih (Hari Ini − Kemarin)</div>
        <div class="font-mono font-extrabold text-sm text-emerald-500 mt-0.5">${diffViews >= 0 ? '↑ ' : '↓ '}${signV}${fmtId(diffViews)} views</div>
        <div class="text-[10px] text-emerald-600 dark:text-emerald-300 mt-0.5">${signS}${fmtId(diffSubs)} subscribers</div>
      </div>`;
  }

  async function loadDailyHistory() {
    const tbody = document.getElementById('liveDailyHistoryBody');
    const badge = document.getElementById('liveHistoryCountBadge');
    if (!tbody) return;
    try {
      const res = await fetch('./data/daily-history.json?ts=' + Math.floor(Date.now() / 60000), { cache: 'no-store' });
      if (!res.ok) return;
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) return;
      window.PULSEWAVE_DAILY_HISTORY = rows;
      if (badge) badge.textContent = `${rows.length} hari tercatat`;

      const sorted = rows.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      renderDailyDiffSummary(sorted);

      const latest = sorted.slice(0, 14);
      tbody.innerHTML = latest.map((r, idx) => {
        const prevRow = sorted[idx + 1] || null;
        const dailyGain = (typeof r.dailyGainViews === 'number' && r.dailyGainViews > 0)
          ? r.dailyGainViews
          : (prevRow && r.totalViews && prevRow.totalViews ? Math.max(0, Number(r.totalViews) - Number(prevRow.totalViews)) : null);
        const prevGain = (prevRow && typeof prevRow.dailyGainViews === 'number' && prevRow.dailyGainViews > 0)
          ? prevRow.dailyGainViews
          : null;
        const deltaMomentum = (dailyGain !== null && prevGain !== null) ? (dailyGain - prevGain) : null;
        const deltaHtml = deltaMomentum === null
          ? '<span class="text-slate-400">—</span>'
          : (deltaMomentum >= 0
              ? `<span class="text-emerald-500 font-bold">↑ +${fmtId(deltaMomentum)}</span>`
              : `<span class="text-rose-400 font-bold">↓ ${fmtId(deltaMomentum)}</span>`);

        
      // Update label Terakhir diperbarui: HH:MM WIB di samping tombol Salin Laporan Harian
      const syncEl = document.getElementById('liveHistoryLastSynced');
      if (syncEl) {
        const _ls = (typeof window !== 'undefined' && window.PULSEWAVE_LIVE_STATS) ? window.PULSEWAVE_LIVE_STATS : null;
        let label = 'Terakhir diperbarui: —';
        if (_ls && (_ls.lastUpdated || _ls.updatedAtWib)) {
          label = `Terakhir diperbarui: ${_ls.lastUpdated || _ls.updatedAtWib}`;
        } else if (_ls && _ls.updatedAtUtc) {
          const parsed = new Date(_ls.updatedAtUtc);
          if (!Number.isNaN(parsed.getTime())) {
            const fmtWib = new Intl.DateTimeFormat('id-ID', {
              timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit', hour12: false
            }).format(parsed);
            label = `Terakhir diperbarui: ${fmtWib} WIB`;
          }
        } else if ((_ls && _ls.updatedAtKst) || (r && r.updatedAtKst)) {
          label = `Terakhir diperbarui: ${(_ls && _ls.updatedAtKst) || r.updatedAtKst}`;
        }
        syncEl.textContent = label;
      }

        return `
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition">
          <td class="py-2.5 px-2 font-mono font-bold whitespace-nowrap">${escHtml(r.date || '')}</td>
          <td class="py-2.5 px-2 text-right font-mono text-slate-700 dark:text-slate-200 whitespace-nowrap">${fmtId(r.totalViews)}</td>
          <td class="py-2.5 px-2 text-right font-mono whitespace-nowrap ${dailyGain === null ? 'text-slate-400' : (dailyGain > 0 ? 'text-emerald-500 font-extrabold' : 'text-amber-500 dark:text-amber-400 font-semibold text-[11px]')}">
            ${dailyGain === null ? 'Hari dasar' : (dailyGain > 0 ? '+' + fmtId(dailyGain) : 'Menunggu pembaruan API')}
          </td>
          <td class="py-2.5 px-2 text-right font-mono whitespace-nowrap">${deltaHtml}</td>
          <td class="py-2.5 px-2 text-right font-mono whitespace-nowrap">${fmtShort(r.subscribers)}</td>
          <td class="py-2.5 px-2 text-right font-mono whitespace-nowrap">${fmtId(r.videoCount)}</td>
          <td class="py-2.5 px-2 text-right font-mono text-slate-400 whitespace-nowrap">
            ${typeof r.spotifyFollowers === 'number' ? fmtShort(r.spotifyFollowers) : 'Segera'}
          </td>
        </tr>`;
      }).join('');
    } catch (e) {}
  }

  async function applyLiveStats() {
    wireCompareControls();
    renderRecentVideosSkeleton();
    renderCompareTable(null);
    loadDailyHistory();

    try {
      const res = await fetch('./data/live-stats.json?ts=' + Math.floor(Date.now() / 60000), { cache: 'no-store' });
      if (!res.ok) {
        renderRecentVideos([], '');
        return;
      }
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

        updateMilestoneBanner(yt.totalViews);

        const subShort = document.getElementById('liveSubsShort');
        if (subShort && yt.subscribers > 0) subShort.textContent = fmtShort(yt.subscribers, 'B', ' jt');

        const subExact = document.getElementById('liveSubsExact');
        if (subExact && yt.subscribers > 0) subExact.textContent = fmtId(yt.subscribers) + ' pelanggan';

        const vidEl = document.getElementById('liveVideoCount');
        if (vidEl && yt.videoCount > 0) vidEl.textContent = fmtId(yt.videoCount);

        const arsipViewsEl = document.getElementById('arsipLiveViewsBadge');
        if (arsipViewsEl && yt.totalViews > 0) {
          arsipViewsEl.textContent = 'YouTube: ' + fmtShort(yt.totalViews, 'B', ' jt') + ' Views';
          arsipViewsEl.title = fmtId(yt.totalViews) + ' total tayangan resmi @treasure';
        }
        const arsipSubsEl = document.getElementById('arsipLiveSubsBadge');
        if (arsipSubsEl && yt.subscribers > 0) {
          arsipSubsEl.textContent = 'Subs: ' + fmtShort(yt.subscribers, 'B', ' jt');
          arsipSubsEl.title = fmtId(yt.subscribers) + ' pelanggan resmi @treasure';
        }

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

        if (yt.avatarUrl) {
          const dropEmoji = document.getElementById('artistDropEmoji');
          if (dropEmoji && !dropEmoji.querySelector('img')) {
            dropEmoji.innerHTML = `<img src="${escHtml(yt.avatarUrl)}" alt="TREASURE" class="w-4 h-4 rounded-full object-cover inline-block" />`;
          }
        }
        if (yt.videoThumbMap && typeof yt.videoThumbMap === 'object') { window.PULSEWAVE_YT_THUMB_MAP = Object.assign({}, window.PULSEWAVE_YT_THUMB_MAP || {}, yt.videoThumbMap); } populateThumbMap(yt.recentVideos);
        renderRecentVideos(yt.recentVideos, data.updatedAtKst || data.updatedAtWib || '');
      } else {
        renderRecentVideos([], '');
      }

      applyOfficialStages(data.stages);
      renderCompareTable(data);
      if (typeof window.renderCountryStreamingSection === 'function') {
        try { window.renderCountryStreamingSection(); } catch (e) {}
      }
      if (typeof window.renderPwmaSummaryCard === 'function') {
        try { window.renderPwmaSummaryCard(); } catch (e) {}
      }
      if (typeof window.renderPwmaCategories === 'function') {
        try { window.renderPwmaCategories(); } catch (e) {}
      }

      const updBadge = document.getElementById('liveUpdatedBadge');
      if (updBadge && (data.updatedAtKst || data.updatedAtWib)) {
        updBadge.textContent = '● Auto-Update: ' + (data.updatedAtWib || data.updatedAtKst);
        if (data.updatedAtKst) updBadge.title = 'Jadwal: 00:00 & 12:00 KST (22:00 & 10:00 WIB) • Terakhir: ' + data.updatedAtKst;
      }
    } catch (e) {
      renderRecentVideos([], '');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyLiveStats);
  } else {
    applyLiveStats();
  }
})();

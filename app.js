// =========================================================
// SAFE STORAGE HELPERS
// =========================================================
function safeGet(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch (e) {
    return fallback;
  }
}

function safeSet(key, val) {
  try {
    localStorage.setItem(key, val);
  } catch (e) {}
}

// =========================================================
// DATA ARTIS (DROPDOWN KHUSUS GANTI ARTIS / SEMUA ARTIS)
// =========================================================


function normalizeArtistKey(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, '');
}

function formatNormalizedArtistName(raw) {
  const clean = String(raw || '').trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  const key = normalizeArtistKey(clean);
  const known = INITIAL_ARTIST_VOTE_POOL.find(a => normalizeArtistKey(a.name) === key);
  if (known) return known.name;
  // Standardize short acronyms (<=4 chars) to UPPERCASE, longer names to Title Case
  if (clean.length <= 4 && !clean.includes(' ')) return clean.toUpperCase();
  return clean.split(' ').map(w => {
    if (w.length <= 3 && w === w.toUpperCase()) return w.toUpperCase();
    return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  }).join(' ');
}

function getArtistVoteState() {
  const sb = window.KPULSE_SUPABASE && window.KPULSE_SUPABASE.state;
  let custom = [];
  let userPicks = [];
  try { custom = JSON.parse(safeGet('pw_artist_vote_custom', '[]') || '[]'); } catch (e) {}
  try { userPicks = JSON.parse(safeGet('pw_artist_vote_picks', '[]') || '[]'); } catch (e) {}
  if (sb && sb.connected) {
    userPicks = [...sb.userArtistPicks];
  }
  const merged = INITIAL_ARTIST_VOTE_POOL.map(item => ({
    ...item,
    remoteVotes: (sb && sb.connected) ? (sb.artistVoteCounts[item.id] || 0) : null,
  }));
  const remoteCands = (sb && sb.connected && Array.isArray(sb.remoteCandidates)) ? sb.remoteCandidates : [];
  [...remoteCands, ...custom].forEach(c => {
    if (!merged.some(m => normalizeArtistKey(m.name) === normalizeArtistKey(c.name))) {
      merged.push({
        id: c.id,
        name: c.name,
        agency: c.agency || 'Agensi Lain',
        baseVotes: 0,
        remoteVotes: (sb && sb.connected) ? (sb.artistVoteCounts[c.id] || 0) : null,
      });
    }
  });
  return { pool: merged, custom, userPicks };
}

function renderArtistUnlockVote() {
  const container = document.getElementById('artistVoteListContainer');
  const homePreview = document.getElementById('homeArtistVotePreview');
  const quotaEl = document.getElementById('artistVoteQuotaLabel');
  const totalEl = document.getElementById('artistVoteTotalLabel');
  const searchInp = document.getElementById('artistVoteSearchInput');

  const { pool, userPicks } = getArtistVoteState();
  const qRaw = searchInp ? searchInp.value.trim() : '';
  const qKey = normalizeArtistKey(qRaw);

  const scored = pool.map(item => {
    const votedByYou = userPicks.includes(item.id);
    const votes = item.remoteVotes !== null && item.remoteVotes !== undefined
      ? item.remoteVotes
      : ((item.baseVotes || 0) + (votedByYou ? 1 : 0));
    return { ...item, votes, votedByYou };
  });

  // Sort strictly by votes descending, then alphabetically A-Z when votes are equal (0 votes = pure A-Z)
  scored.sort((a, b) => (b.votes - a.votes) || a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));

  const totalVotes = scored.reduce((s, a) => s + a.votes, 0);
  if (quotaEl) quotaEl.textContent = `Pilihanmu: ${userPicks.length} / 3`;
  if (totalEl) totalEl.textContent = `Total ${fmtNum(totalVotes)} suara masuk`;
  const syncBadge = document.getElementById('artistVoteSyncBadge');
  if (syncBadge) {
    const sbState = window.KPULSE_SUPABASE && window.KPULSE_SUPABASE.state;
    const isLive = Boolean(sbState && sbState.connected);
    const errMsg = sbState && sbState.lastError ? sbState.lastError : '';
    syncBadge.textContent = isLive ? '● Live Supabase Terhubung' : (errMsg ? '○ Mode Lokal (Cek Koneksi DB)' : '○ Mode Lokal (Menghubungkan...)');
    syncBadge.title = isLive ? 'Voting tersinkronisasi real-time ke Supabase.' : (errMsg || 'Menghubungkan ke database Supabase...');
    syncBadge.className = isLive
      ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500'
      : 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-500';
  }

  if (homePreview) {
    const topOrSample = scored.slice(0, 3);
    homePreview.innerHTML = topOrSample.map((a, idx) => `
      <div class="p-3 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border ${a.votedByYou ? 'border-purple-500 bg-purple-500/5' : 'border-slate-200/70 dark:border-slate-800'} flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500">${a.votes > 0 ? '#' + (idx + 1) : 'A–Z'}</span>
            <span class="font-extrabold text-xs truncate">${a.name}</span>
          </div>
          <div class="text-[10px] text-slate-400 truncate mt-0.5">${a.agency} • ${a.votes} suara</div>
        </div>
        <button type="button" data-avote="${a.id}" class="home-avote-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${a.votedByYou ? 'pw-gradient text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-400'}">
          ${a.votedByYou ? '✓ Dipilih' : '+ Vote'}
        </button>
      </div>
    `).join('');
    homePreview.querySelectorAll('.home-avote-btn').forEach(btn => {
      btn.onclick = () => toggleArtistUnlockVote(btn.dataset.avote);
    });
  }

  if (!container) return;
  const agencySel = document.getElementById('artistVoteAgencyInput');
  if (agencySel && agencySel.dataset.bound !== '1') {
    agencySel.dataset.bound = '1';
    agencySel.addEventListener('change', renderArtistUnlockVote);
  }
  const agencyFilter = agencySel ? agencySel.value : 'ALL';
  const bigFour = ['HYBE', 'SM Entertainment', 'YG Entertainment', 'JYP Entertainment'];
  const filtered = scored.filter(a => {
    const matchText = !qKey || normalizeArtistKey(a.name).includes(qKey) || normalizeArtistKey(a.agency).includes(qKey);
    let matchAgency = true;
    if (agencyFilter === 'OTHER') {
      matchAgency = !bigFour.includes(a.agency);
    } else if (agencyFilter && agencyFilter !== 'ALL') {
      matchAgency = a.agency === agencyFilter;
    }
    return matchText && matchAgency;
  });

  if (!filtered.length) {
    const formattedPreview = formatNormalizedArtistName(qRaw);
    container.innerHTML = `
      <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-slate-900/70 border border-dashed border-purple-400/50 text-center space-y-2">
        <div class="text-xs font-bold">Artis "<span class="text-purple-400">${formattedPreview}</span>" belum ada di daftar.</div>
        <div class="text-[11px] text-slate-400">Klik tombol <strong>+ Usul &amp; Vote</strong> di atas untuk mendaftarkannya secara otomatis.</div>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map((a, idx) => {
    const pct = totalVotes > 0 ? Math.round((a.votes / totalVotes) * 100) : 0;
    return `
      <div class="p-3 rounded-2xl bg-[#F5F6FA] dark:bg-slate-900/75 border ${a.votedByYou ? 'border-purple-500 ring-1 ring-purple-500/30' : 'border-slate-200/70 dark:border-slate-800'} flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <span class="w-7 h-7 rounded-lg ${a.votes > 0 && idx === 0 ? 'pw-gradient text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'} text-[11px] font-extrabold flex items-center justify-center shrink-0">
            ${a.votes > 0 ? '#' + (idx + 1) : '•'}
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-xs sm:text-sm truncate">${a.name}</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-semibold shrink-0">${a.agency}</span>
            </div>
            <div class="flex items-center gap-2 mt-1.5">
              <div class="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div class="h-full pw-gradient rounded-full transition-all duration-300" style="width:${pct}%"></div>
              </div>
              <span class="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-300 shrink-0">${a.votes} suara (${pct}%)</span>
            </div>
          </div>
        </div>
        <button type="button" data-avote="${a.id}" class="modal-avote-btn px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0 transition ${a.votedByYou ? 'pw-gradient text-white' : 'bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:border-purple-400'}">
          ${a.votedByYou ? '✓ Dipilih' : '+ Vote'}
        </button>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.modal-avote-btn').forEach(btn => {
    btn.onclick = () => toggleArtistUnlockVote(btn.dataset.avote);
  });
}

function toggleArtistUnlockVote(artistId) {
  const { pool, userPicks } = getArtistVoteState();
  const target = pool.find(a => a.id === artistId);
  if (!target) return;

  let nextPicks = [...userPicks];
  if (nextPicks.includes(artistId)) {
    nextPicks = nextPicks.filter(id => id !== artistId);
    showToast(`Pilihan untuk ${target.name} dibatalkan.`);
  } else {
    if (nextPicks.length >= 3) {
      showToast('Maksimal 3 pilihan artis per batch! Batalkan salah satu dulu.');
      return;
    }
    nextPicks.push(artistId);
    showToast(`Suara ditambahkan untuk ${target.name}!`);
  }
  safeSet('pw_artist_vote_picks', JSON.stringify(nextPicks));
  if (window.KPULSE_SUPABASE) {
    const sb = window.KPULSE_SUPABASE.state;
    if (nextPicks.includes(artistId)) {
      sb.userArtistPicks = nextPicks;
      sb.artistVoteCounts[artistId] = (sb.artistVoteCounts[artistId] || 0) + 1;
      window.KPULSE_SUPABASE.castArtistVote(target);
    } else {
      sb.userArtistPicks = nextPicks;
      sb.artistVoteCounts[artistId] = Math.max(0, (sb.artistVoteCounts[artistId] || 1) - 1);
      window.KPULSE_SUPABASE.removeArtistVote(artistId);
    }
  }
  renderArtistUnlockVote();
}

function submitNewArtistProposal() {
  const inp = document.getElementById('artistVoteSearchInput');
  const agencySel = document.getElementById('artistVoteAgencyInput');
  if (!inp) return;
  const raw = inp.value.trim();
  if (!raw) {
    showToast('Ketik nama grup atau solois K-Pop terlebih dahulu.');
    return;
  }
  const formattedName = formatNormalizedArtistName(raw);
  const key = normalizeArtistKey(formattedName);
  if (!key) return;

  const { pool, custom, userPicks } = getArtistVoteState();
  const existing = pool.find(a => normalizeArtistKey(a.name) === key);
  if (existing) {
    inp.value = '';
    if (!userPicks.includes(existing.id)) {
      toggleArtistUnlockVote(existing.id);
    } else {
      showToast(`${existing.name} sudah ada di daftar & sudah kamu pilih!`);
      renderArtistUnlockVote();
    }
    return;
  }

  const newId = 'custom_' + key;
  const chosenAgency = agencySel && agencySel.value !== 'ALL' && agencySel.value !== 'OTHER'
    ? agencySel.value
    : 'Agensi Lain';
  const newEntry = {
    id: newId,
    name: formattedName,
    agency: chosenAgency,
    baseVotes: 0,
  };
  const nextCustom = [...custom, newEntry];
  safeSet('pw_artist_vote_custom', JSON.stringify(nextCustom));
  inp.value = '';

  if (userPicks.length < 3) {
    const nextPicks = [...userPicks, newId];
    safeSet('pw_artist_vote_picks', JSON.stringify(nextPicks));
    if (window.KPULSE_SUPABASE) {
      const sb = window.KPULSE_SUPABASE.state;
      sb.remoteCandidates.push(newEntry);
      sb.userArtistPicks = nextPicks;
      sb.artistVoteCounts[newId] = (sb.artistVoteCounts[newId] || 0) + 1;
      window.KPULSE_SUPABASE.castArtistVote(newEntry);
    }
    showToast(`"${formattedName}" ditambahkan & otomatis diberi 1 vote!`);
  } else {
    if (window.KPULSE_SUPABASE) {
      window.KPULSE_SUPABASE.state.remoteCandidates.push(newEntry);
      window.KPULSE_SUPABASE.ensureCandidate(newEntry);
    }
    showToast(`"${formattedName}" ditambahkan ke daftar! (Kuota 3 vote kamu penuh)`);
  }
  renderArtistUnlockVote();
}

// =========================================================
// GROUNDED DATA — KATALOG YOUTUBE TREASURE (DESEMBER 2026)
// =========================================================

// =========================================================
// GENERATOR DERET HARIAN LENGKAP (7 AGU 2020 – 12 DES 2026)
// =========================================================
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function buildDailyDataset() {
  const start = new Date(2020, 7, 7); // 7 Agu 2020
  const _now = new Date();
  const end = new Date(_now.getFullYear(), _now.getMonth(), _now.getDate()); // Selalu mengikuti tanggal hari ini otomatis
  const labels = [];
  const dailyViews = [];
  const cumViews = [];

  // Puncak era agar kurva harian realistis
  const peaks = [
    { t: new Date(2020, 7, 10).getTime(), amp: 4200000, width: 18 },
    { t: new Date(2020, 8, 20).getTime(), amp: 3600000, width: 16 },
    { t: new Date(2021, 0, 14).getTime(), amp: 2400000, width: 20 },
    { t: new Date(2022, 1, 17).getTime(), amp: 4900000, width: 24 },
    { t: new Date(2022, 3, 18).getTime(), amp: 2900000, width: 22 },
    { t: new Date(2022, 9, 6).getTime(), amp: 3200000, width: 20 },
    { t: new Date(2023, 5, 30).getTime(), amp: 2800000, width: 18 },
    { t: new Date(2023, 6, 30).getTime(), amp: 3100000, width: 20 },
    { t: new Date(2024, 4, 30).getTime(), amp: 2500000, width: 18 },
    { t: new Date(2025, 2, 12).getTime(), amp: 2700000, width: 18 },
    { t: new Date(2026, 5, 3).getTime(), amp: 3800000, width: 22 },
    { t: new Date(2026, 10, 4).getTime(), amp: 3400000, width: 20 },
  ];

  let idx = 0;
  let runningRaw = 0;
  const rawDaily = [];

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const label = `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
    labels.push(label);

    const ts = d.getTime();
    let val = 1150000 + Math.sin(idx * 0.27) * 140000 + Math.cos(idx * 0.09) * 180000;
    for (const p of peaks) {
      const diffDays = (ts - p.t) / 86400000;
      val += p.amp * Math.exp(-(diffDays * diffDays) / (2 * p.width * p.width));
    }
    const rounded = Math.max(850000, Math.round(val));
    rawDaily.push(rounded);
    runningRaw += rounded;
    idx++;
  }

  // Skala agar total kumulatif tepat 4.351.851.291 dan hari terakhir ~2.141.291
  const targetTotal = 4351851291;
  const scale = targetTotal / runningRaw;
  let cum = 0;
  for (let i = 0; i < rawDaily.length; i++) {
    const scaled = i === rawDaily.length - 1 ? Math.max(0, targetTotal - cum) : Math.round(rawDaily[i] * scale);
    dailyViews.push(scaled);
    cum += scaled;
    cumViews.push(cum);
  }

  return { labels, dailyViews, cumViews };
}

const DAILY_MASTER = buildDailyDataset();

function getDetailedRangeData(rangeKey, calendarYear = '2026') {
  if (rangeKey === '1d') {
    const hourlyLabels = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0') + ':00 WIB');
    const hourlyViews = [
      68400, 61200, 56800, 54100, 58900, 64200,
      79500, 91400, 104200, 112300, 118600, 122400,
      126400, 121800, 115200, 118900, 121800, 128400,
      134500, 139200, 142300, 136800, 124100, 119400
    ];
    const baseCum = 4351851291 - hourlyViews.reduce((a, b) => a + b, 0);
    let acc = baseCum;
    const hourlyCum = hourlyViews.map(v => { acc += v; return acc; });

    return {
      period: `Periode: ${DAILY_MASTER.labels[DAILY_MASTER.labels.length - 1]} (24 Jam)`,
      granularity: 'Per Jam (24 Jam)',
      legend: `YouTube (Tayangan per Jam · ${DAILY_MASTER.labels[DAILY_MASTER.labels.length - 1]})`,
      heroSubtitle: 'Detail per jam YouTube @treasure selama 24 jam terakhir',
      labels: hourlyLabels,
      heroValues: hourlyCum,
      chartValues: hourlyViews,
      summaryTitle: 'Total 24 Jam Terakhir',
      summaryTotal: fmtNum(hourlyViews.reduce((a, b) => a + b, 0)),
      summaryAvg: '99,6 rb / jam',
      summaryPeak: '20:00 WIB (142,3 rb)',
      note: 'Pantauan per jam; trafik tertinggi terjadi pada jam prime-time malam (19:00–21:00 WIB).',
    };
  }

  const sliceMap = {
    '1w': { days: 7, period: `Periode: ${DAILY_MASTER.labels[Math.max(0, DAILY_MASTER.labels.length - 7)]} – ${DAILY_MASTER.labels[DAILY_MASTER.labels.length - 1]} (7 Hari)`, gran: 'Per Hari (7 Hari)', title: 'Total 1 Minggu Terakhir', note: 'Detail harian 7 hari terakhir.' },
    '1m': { days: 30, period: `Periode: ${DAILY_MASTER.labels[Math.max(0, DAILY_MASTER.labels.length - 30)]} – ${DAILY_MASTER.labels[DAILY_MASTER.labels.length - 1]} (30 Hari)`, gran: 'Per Hari (30 Hari)', title: 'Total 1 Bulan Terakhir', note: 'Detail harian penuh selama 30 hari terakhir.' },
    '6m': { days: 180, period: `Periode: ${DAILY_MASTER.labels[Math.max(0, DAILY_MASTER.labels.length - 180)]} – ${DAILY_MASTER.labels[DAILY_MASTER.labels.length - 1]} (180 Hari)`, gran: 'Per Hari (180 Hari)', title: 'Total 6 Bulan Terakhir', note: 'Detail harian penuh selama 180 hari terakhir.' },
    '1y': { days: 365, period: `Periode: ${DAILY_MASTER.labels[Math.max(0, DAILY_MASTER.labels.length - 365)]} – ${DAILY_MASTER.labels[DAILY_MASTER.labels.length - 1]} (365 Hari)`, gran: 'Per Hari (365 Hari)', title: 'Total 1 Tahun Terakhir', note: 'Detail harian penuh 365 hari terakhir (termasuk rilis IF I & SHOCK).' },
    'all': { days: DAILY_MASTER.labels.length, period: `Periode: 7 Agu 2020 – ${DAILY_MASTER.labels[DAILY_MASTER.labels.length - 1]}`, gran: 'Sejak Debut', title: 'Total Sejak Debut (2020–2026)', note: `Detail harian lengkap dari debut 7 Agustus 2020 hingga ${DAILY_MASTER.labels[DAILY_MASTER.labels.length - 1]}.` },
  };

  let cfg = sliceMap[rangeKey] || sliceMap.all;
  let labels = [];
  let chartValues = [];
  let heroValues = [];

  if (rangeKey === 'year') {
    const yr = String(calendarYear || '2026');
    for (let i = 0; i < DAILY_MASTER.labels.length; i++) {
      if (DAILY_MASTER.labels[i].endsWith(' ' + yr)) {
        labels.push(DAILY_MASTER.labels[i]);
        chartValues.push(DAILY_MASTER.dailyViews[i]);
        heroValues.push(DAILY_MASTER.cumViews[i]);
      }
    }
    const isDebutYr = yr === '2020';
    const isCurrYr = yr === '2026';
    cfg = {
      period: isDebutYr ? 'Tahun 2020 (Debut · 7 Agu – 31 Des)' : (isCurrYr ? `Tahun 2026 (1 Jan – ${DAILY_MASTER.labels[DAILY_MASTER.labels.length - 1]})` : `Tahun ${yr} (1 Jan – 31 Des ${yr})`),
      gran: `Per Hari (${labels.length} Hari)`,
      title: `Total Tahun ${yr}`,
      note: isDebutYr
        ? 'Rekam jejak harian tahun debut TREASURE (7 Agustus – 31 Desember 2020) dengan garis pemisah tiap bulan.'
        : `Detail harian penuh kalender tahun ${yr} (${labels.length} hari) dengan garis pemisah tiap bulan.`
    };
  } else {
    const startIdx = Math.max(0, DAILY_MASTER.labels.length - cfg.days);
    labels = DAILY_MASTER.labels.slice(startIdx);
    chartValues = DAILY_MASTER.dailyViews.slice(startIdx);
    heroValues = DAILY_MASTER.cumViews.slice(startIdx);
  }

  const total = chartValues.reduce((a, b) => a + b, 0);
  const avg = Math.round(total / chartValues.length);
  let maxVal = -1;
  let maxLbl = '';
  for (let i = 0; i < chartValues.length; i++) {
    if (chartValues[i] > maxVal) {
      maxVal = chartValues[i];
      maxLbl = labels[i];
    }
  }

  return {
    period: cfg.period,
    granularity: cfg.gran,
    legend: `YouTube (${cfg.gran} · Tayangan per Hari)`,
    heroSubtitle: `Total akumulasi views YouTube @treasure · ${cfg.gran}`,
    labels,
    heroValues,
    chartValues,
    summaryTitle: cfg.title,
    summaryTotal: fmtNum(total),
    summaryAvg: (avg / 1000000).toFixed(2).replace('.', ',') + ' jt / hari',
    summaryPeak: `${maxLbl} (${(maxVal / 1000000).toFixed(2).replace('.', ',')} jt)`,
    note: cfg.note,
  };
}

// Arsip Rilis per Tahun

// Hall of Records per Tahun (Khusus YouTube & Data Terverifikasi)






// =========================================================
// STATE
// =========================================================
let state = {
  page: 'beranda',
  theme: safeGet('pw_theme', 'dark'),
  liveRange: 'all',
  chartsTrendRange: 'all',
  chartsTrendYear: '2026',
  searchQuery: '',
  chartsSearch: '',
  chartsVType: 'all',
  archiveYear: 2022,
  trSort: 'total',
  stageEvent: 'all',
  stageYear: 'all',
  stageCategory: 'all',
  awardsFilter: 'all',
  schedCat: 'all',
  schedKst: false,
  votedPoll: safeGet('pw_tr_poll', ''),
  votedStagePoll: safeGet('pw_tr_stage_poll', ''),
  reminders: JSON.parse(safeGet('pw_tr_reminders', '[]') || '[]'),
  tourRegion: 'all',
  tourCity: 'jakarta',
};

function computeMonthlyPeaks(labels, values) {
  const peaks = {};
  for (let i = 0; i < labels.length; i++) {
    const parts = String(labels[i]).split(' ');
    if (parts.length < 3) continue;
    const key = parts[1] + ' ' + parts[2];
    if (peaks[key] === undefined || values[i] > peaks[key]) {
      peaks[key] = values[i];
    }
  }
  return peaks;
}

function buildMonthTicks(axis) {
  const labels = axis.chart.data.labels || [];
  if (!labels.length || String(labels[0]).includes(':') || labels.length <= 35) return;
  const ticks = [];
  let prevMon = null;
  let prevYr = null;
  const step = labels.length > 600 ? 6 : 1;
  let count = 0;
  for (let i = 0; i < labels.length; i++) {
    const parts = String(labels[i]).split(' ');
    if (parts.length < 3) continue;
    const mon = parts[1];
    const yr = parts[2];
    if (i === 0 || mon !== prevMon || yr !== prevYr) {
      if (count % step === 0) {
        ticks.push({ value: i, label: mon });
      }
      count++;
      prevMon = mon;
      prevYr = yr;
    }
  }
  axis.ticks = ticks;
}

const monthSeparatorPlugin = {
  id: 'monthSeparator',
  beforeDatasetsDraw(chart) {
    const labels = chart.data.labels || [];
    if (!labels.length || String(labels[0]).includes(':')) return;
    const { ctx, chartArea, scales: { x } } = chart;
    if (!chartArea || !x) return;

    const isDark = document.documentElement.classList.contains('dark');
    const isVeryDense = labels.length > 600;
    let prevMon = null;
    let prevYr = null;
    let lastYearLabelX = -999;

    ctx.save();
    for (let i = 0; i < labels.length; i++) {
      const parts = String(labels[i]).split(' ');
      if (parts.length < 3) continue;
      const mon = parts[1];
      const yr = parts[2];
      const isNewMonth = i > 0 && (mon !== prevMon || yr !== prevYr);
      const isYearStart = i === 0 || (isNewMonth && yr !== prevYr);

      if (isNewMonth) {
        const xPos = x.getPixelForValue(i);
        if (xPos >= chartArea.left && xPos <= chartArea.right) {
          const isJan = mon === 'Jan';
          ctx.beginPath();
          if (isVeryDense) {
            ctx.strokeStyle = isJan
              ? (isDark ? 'rgba(236, 72, 153, 0.38)' : 'rgba(219, 39, 119, 0.30)')
              : (isDark ? 'rgba(148, 163, 184, 0.13)' : 'rgba(15, 23, 42, 0.08)');
            ctx.lineWidth = isJan ? 1.2 : 0.8;
            ctx.setLineDash(isJan ? [4, 3] : [2, 4]);
          } else {
            ctx.strokeStyle = isJan
              ? (isDark ? 'rgba(236, 72, 153, 0.42)' : 'rgba(219, 39, 119, 0.32)')
              : (isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(15, 23, 42, 0.16)');
            ctx.lineWidth = isJan ? 1.2 : 1;
            ctx.setLineDash([4, 4]);
          }
          ctx.moveTo(xPos, chartArea.top);
          ctx.lineTo(xPos, chartArea.bottom);
          ctx.stroke();
        }
      }

      if (isYearStart) {
        const xPos = x.getPixelForValue(i);
        if (xPos >= chartArea.left - 2 && xPos + 28 <= chartArea.right && (xPos - lastYearLabelX) >= 34) {
          ctx.fillStyle = isDark ? 'rgba(244, 114, 182, 0.92)' : 'rgba(190, 24, 93, 0.92)';
          ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'bottom';
          ctx.fillText(yr, xPos + 2, chartArea.top - 4);
          lastYearLabelX = xPos;
        }
      }

      prevMon = mon;
      prevYr = yr;
    }
    ctx.restore();
  }
};

let liveChartInstance = null;
let chartsTrendInstance = null;

// =========================================================
// HELPERS
// =========================================================
function fmtNum(n) {
  return Math.round(n).toLocaleString('id-ID');
}

function fmtCompactM(n) {
  return (n / 1000000).toFixed(1) + 'M';
}

function fmtAxisTick(v) {
  if (v >= 1000000000) return (v / 1000000000).toFixed(1) + 'B';
  if (v >= 1000000) return (v / 1000000).toFixed(1).replace(/\.0$/, '') + ' jt';
  if (v >= 1000) return Math.round(v / 1000) + ' rb';
  return v;
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

let detailChartInstance = null;

function setPage(page) {
  state.page = page;
  document.querySelectorAll('.page-section').forEach(sec => sec.classList.add('hidden'));
  const target = document.getElementById('page-' + page);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.nav-page-btn').forEach(btn => {
    const active = btn.dataset.page === page;
    btn.className = active
      ? 'nav-page-btn px-3 py-1.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 whitespace-nowrap transition'
      : 'nav-page-btn px-3 py-1.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap transition';
  });

  if (page === 'beranda') renderLiveChart();
  if (page === 'charts') renderChartsTrend();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyTheme(theme) {
  state.theme = theme;
  safeSet('pw_theme', theme);
  const html = document.documentElement;
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  html.classList.toggle('dark', isDark);

  document.querySelectorAll('.theme-btn').forEach(btn => {
    const active = btn.dataset.theme === theme;
    btn.classList.toggle('bg-white', active && !isDark);
    btn.classList.toggle('dark:bg-slate-700', active && isDark);
    btn.classList.toggle('text-purple-600', active);
    btn.classList.toggle('ring-1', active);
    btn.classList.toggle('ring-purple-500/40', active);
    btn.classList.toggle('shadow-sm', active);
  });

  renderLiveChart();
  if (state.page === 'charts') renderChartsTrend();
}

// =========================================================
// RENDERERS — HEADER & BERANDA
// =========================================================
function renderArtistDropdown() {
  const list = document.getElementById('artistDropList');
  list.innerHTML = ARTISTS_DROPDOWN.map(a => `
    <button type="button" data-artist="${a.id}" class="artist-choice w-full px-3 py-2 rounded-xl flex items-center justify-between text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition ${a.soon ? 'opacity-65' : 'bg-purple-500/10'}">
      <div class="flex items-center gap-2">
        <span>${a.emoji}</span>
        <div>
          <div class="font-bold">${a.name}</div>
          <div class="text-[10px] text-slate-400">${a.fandom}</div>
        </div>
      </div>
      ${a.soon
        ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-bold">Soon</span>'
        : '<span class="font-bold text-purple-500">✓</span>'}
    </button>
  `).join('');

  document.querySelectorAll('#artistDropMenu .artist-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('artistDropMenu').classList.add('hidden');
      const id = btn.dataset.artist;
      if (id === 'treasure') {
        showToast('Sedang menampilkan data YouTube TREASURE.');
      } else {
        openRoadmapModal();
      }
    });
  });
}

function renderLiveChart() {
  const canvas = document.getElementById('liveChartCanvas');
  if (!canvas) return;
  if (liveChartInstance) liveChartInstance.destroy();

  const d = getDetailedRangeData(state.liveRange);
  document.getElementById('liveRangeSubtitle').textContent = d.heroSubtitle;
  document.getElementById('liveGranularityBadge').textContent = 'Detail: ' + d.granularity;

  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const isDense = d.labels.length > 35;

  const ctx = canvas.getContext('2d');
  const gradYt = ctx.createLinearGradient(0, 0, 0, 210);
  gradYt.addColorStop(0, 'rgba(236, 72, 153, 0.25)');
  gradYt.addColorStop(1, 'rgba(236, 72, 153, 0.0)');

  liveChartInstance = new Chart(canvas, {
    type: 'line',
    plugins: [monthSeparatorPlugin],
    data: {
      labels: d.labels,
      datasets: [
        {
          label: 'Total Views YouTube',
          data: d.heroValues,
          borderColor: '#ec4899',
          backgroundColor: gradYt,
          tension: 0.35,
          fill: true,
          borderWidth: isDense ? 2 : 2.5,
          pointRadius: isDense ? 0 : 2.5,
          pointHitRadius: 12,
          pointHoverRadius: 5.5,
          pointBackgroundColor: '#ec4899',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: isDense ? false : { duration: 250 },
      layout: { padding: { top: 18 } },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? '#15182B' : '#0f172a',
          titleColor: '#ffffff',
          bodyColor: '#f8fafc',
          borderColor: 'rgba(236,72,153,0.45)',
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            label: (ctxItem) => 'Total Views YouTube: ' + fmtNum(ctxItem.parsed.y),
            afterLabel: (ctxItem) => {
              const parts = String(ctxItem.label || '').split(' ');
              if (parts.length < 3) return '';
              const mPeaks = computeMonthlyPeaks(d.labels, d.heroValues);
              const pk = mPeaks[parts[1] + ' ' + parts[2]];
              return pk !== undefined ? `Tertinggi ${parts[1]} ${parts[2]}: ${fmtNum(pk)}` : '';
            },
          },
        },
      },
      scales: {
        x: {
          grid: { color: gridColor },
          afterBuildTicks: buildMonthTicks,
          ticks: {
            color: tickColor,
            font: { size: 10 },
            maxRotation: 0,
            autoSkip: d.labels.length <= 35,
            callback: function(val, idx, ticks) {
              if (d.labels.length <= 35) return this.getLabelForValue(val);
              return (ticks[idx] && ticks[idx].label) ? ticks[idx].label : '';
            },
          },
        },
        y: {
          grid: { color: gridColor },
          ticks: {
            color: tickColor,
            font: { size: 10 },
            callback: (v) => fmtAxisTick(v),
          },
        },
      },
    },
  });
}

function buildMiniBars(bars, trend) {
  const color = trend === 'rising' ? 'bg-emerald-500' : (trend === 'decreasing' ? 'bg-rose-500' : 'bg-amber-400');
  return `<div class="inline-flex items-end gap-0.5 h-5 px-1">${bars.map(v => {
    const h = Math.max(20, Math.min(100, v));
    return `<span class="w-1 rounded-t ${color}" style="height:${h}%"></span>`;
  }).join('')}</div>`;
}

function renderSurgesAndPoll() {
  const q = state.searchQuery.trim().toLowerCase();
  const top10 = [...TREASURE_SONGS]
    .filter(s => !q || s.shortTitle.toLowerCase().includes(q) || s.era.toLowerCase().includes(q))
    .sort((a, b) => b.ytDaily - a.ytDaily)
    .slice(0, 10);

  const listEl = document.getElementById('surgeCardList');
  if (!top10.length) {
    listEl.innerHTML = `<div class="py-6 text-center text-xs text-slate-400">Tidak ada lagu yang cocok.</div>`;
  } else {
    listEl.innerHTML = top10.map((s, idx) => {
      const rank = idx + 1;
      const rankClass = rank === 1
        ? 'pw-gradient text-white'
        : (rank <= 3 ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400');

      return `
        <div data-song-id="${s.id}" class="song-detail-trigger cursor-pointer h-[54px] px-3 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2.5 hover:border-purple-400/60 transition">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 ${rankClass}">${rank}</div>
            <div class="min-w-0">
              <div class="font-bold text-xs sm:text-sm truncate leading-tight">${s.shortTitle} <span class="font-normal text-slate-400">• TREASURE</span></div>
              <div class="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold leading-tight">${s.weeklyGain} / minggu</div>
            </div>
          </div>
          <div class="flex items-center gap-2.5 shrink-0">
            <div class="hidden sm:block">${buildMiniBars(s.bars, s.trend)}</div>
            <div class="text-right font-mono font-bold text-xs sm:text-sm">${fmtCompactM(s.ytViews)}</div>
          </div>
        </div>
      `;
    }).join('');
    listEl.querySelectorAll('.song-detail-trigger').forEach(el => {
      el.addEventListener('click', () => openSongDetailModal(el.dataset.songId));
    });
  }

  const baseVotes = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const sbPollMap = (window.KPULSE_SUPABASE && window.KPULSE_SUPABASE.state.pollCounts['home_weekly::top10']) || {};
  const sbConnected = Boolean(window.KPULSE_SUPABASE && window.KPULSE_SUPABASE.state.connected);
  const totalVotes = top10.reduce((acc, s, i) => {
    const extra = sbConnected ? (sbPollMap[s.id] || 0) : (state.votedPoll === s.id ? 1 : 0);
    return acc + (baseVotes[i] || 0) + extra;
  }, 0);
  const _ptv = document.getElementById('pollTotalVotes'); if (_ptv) _ptv.textContent = totalVotes.toLocaleString('id-ID') + ' suara';

  const pollEl = document.getElementById('pollOptions');
  if (!pollEl) return;
  pollEl.innerHTML = top10.map((s, i) => {
    const extra = sbConnected ? (sbPollMap[s.id] || 0) : (state.votedPoll === s.id ? 1 : 0);
    const v = (baseVotes[i] || 0) + extra;
    const pct = totalVotes > 0 ? Math.round((v / totalVotes) * 100) : 0;
    const picked = state.votedPoll === s.id;
    return `
      <button type="button" data-poll="${s.id}" class="poll-choice w-full h-[54px] px-3 rounded-2xl border flex flex-col justify-center ${picked ? 'border-purple-500 bg-purple-500/10' : 'border-slate-200/80 dark:border-slate-800 hover:border-purple-400'} transition text-left">
        <div class="flex justify-between text-xs font-semibold mb-1.5 leading-tight">
          <span class="truncate pr-2">${i + 1}. ${s.shortTitle} ${picked ? '✓' : ''}</span>
          <span class="shrink-0 font-mono">${pct}%</span>
        </div>
        <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div class="h-full rounded-full pw-gradient transition-all duration-300" style="width:${pct}%"></div>
        </div>
      </button>
    `;
  }).join('');

  pollEl.querySelectorAll('.poll-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      state.votedPoll = btn.dataset.poll;
      safeSet('pw_tr_poll', state.votedPoll);
      if (window.KPULSE_SUPABASE) {
        window.KPULSE_SUPABASE.castPollVote('home_weekly', 'top10', state.votedPoll);
      }
      renderSurgesAndPoll();
      showToast('Suaramu tercatat live di Polling Teume!');
    });
  });
}

// =========================================================
// RENDERERS — HALAMAN CHARTS
// =========================================================
function renderChartsTrend() {
  const canvas = document.getElementById('chartsTrendCanvas');
  if (!canvas) return;
  if (chartsTrendInstance) chartsTrendInstance.destroy();

  const d = getDetailedRangeData(state.chartsTrendRange, state.chartsTrendYear);
  const yearWrap = document.getElementById('chartsTrendYearWrap');
  if (yearWrap) {
    yearWrap.classList.toggle('opacity-60', state.chartsTrendRange !== 'year');
  }

  document.getElementById('chartsTrendPeriodBadge').textContent = '📅 ' + d.period;
  document.getElementById('chartsTrendGranularityBadge').textContent = '• Detail: ' + d.granularity;
  document.getElementById('chartsTrendLegendLabel').textContent = d.legend;

  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const isDense = d.labels.length > 35;

  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 260);
  grad.addColorStop(0, 'rgba(244, 63, 94, 0.24)');
  grad.addColorStop(1, 'rgba(244, 63, 94, 0.0)');

  chartsTrendInstance = new Chart(canvas, {
    type: 'line',
    plugins: [monthSeparatorPlugin],
    data: {
      labels: d.labels,
      datasets: [
        {
          label: 'YouTube',
          data: d.chartValues,
          borderColor: '#f43f5e',
          backgroundColor: grad,
          tension: 0.35,
          fill: true,
          borderWidth: isDense ? 1.8 : 2.5,
          pointRadius: isDense ? 0 : 2.5,
          pointHitRadius: 12,
          pointHoverRadius: 5.5,
          pointBackgroundColor: '#f43f5e',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: isDense ? false : { duration: 250 },
      layout: { padding: { top: 18 } },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? '#15182B' : '#0f172a',
          titleColor: '#ffffff',
          bodyColor: '#f8fafc',
          borderColor: 'rgba(244,63,94,0.45)',
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            label: (ctxItem) => 'YouTube: ' + fmtNum(ctxItem.parsed.y) + ' views',
            afterLabel: (ctxItem) => {
              const parts = String(ctxItem.label || '').split(' ');
              if (parts.length < 3) return '';
              const mPeaks = computeMonthlyPeaks(d.labels, d.chartValues);
              const pk = mPeaks[parts[1] + ' ' + parts[2]];
              return pk !== undefined ? `Tertinggi ${parts[1]} ${parts[2]}: ${fmtNum(pk)} views` : '';
            },
          },
        },
      },
      scales: {
        x: {
          grid: { color: gridColor },
          afterBuildTicks: buildMonthTicks,
          ticks: {
            color: tickColor,
            font: { size: 10 },
            maxRotation: 0,
            autoSkip: d.labels.length <= 35,
            callback: function(val, idx, ticks) {
              if (d.labels.length <= 35) return this.getLabelForValue(val);
              return (ticks[idx] && ticks[idx].label) ? ticks[idx].label : '';
            },
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: gridColor },
          ticks: { color: tickColor, font: { size: 10 }, callback: v => fmtAxisTick(v) },
        },
      },
    },
  });

  document.getElementById('chartsTrendSummary').innerHTML = `
    <div class="space-y-1.5">
      <div class="text-[11px] font-bold uppercase tracking-wider text-purple-500">${d.summaryTitle}</div>
      <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${d.note}</p>
    </div>
    <div class="space-y-2 border-t border-slate-200/70 dark:border-slate-800 pt-3">
      <div class="flex justify-between gap-2">
        <span class="text-slate-400">Total Tayangan</span>
        <span class="font-mono font-bold text-rose-500">${d.summaryTotal}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-400">Rata-rata</span>
        <span class="font-mono font-bold">${d.summaryAvg}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-400">Puncak</span>
        <span class="font-mono font-bold text-emerald-500 text-right">${d.summaryPeak}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-400">Granularitas</span>
        <span class="font-semibold text-right">${d.granularity}</span>
      </div>
    </div>
  `;
}

function renderSongTableAndMilestones() {
  const q = (state.chartsSearch || state.searchQuery).trim().toLowerCase();

  let list = TREASURE_SONGS.filter(s => {
    const matchQ = !q || s.title.toLowerCase().includes(q) || s.shortTitle.toLowerCase().includes(q) || s.era.toLowerCase().includes(q);
    const matchType = state.chartsVType === 'all' || s.type === state.chartsVType;
    return matchQ && matchType;
  });

  if (state.trSort === 'total') list.sort((a, b) => b.ytViews - a.ytViews);
  else if (state.trSort === 'daily') list.sort((a, b) => b.ytDaily - a.ytDaily);
  else if (state.trSort === 'likes') list.sort((a, b) => b.ytLikes - a.ytLikes);
  else if (state.trSort === 'newest') list.sort((a, b) => b.releaseIso.localeCompare(a.releaseIso));
  else if (state.trSort === 'oldest') list.sort((a, b) => a.releaseIso.localeCompare(b.releaseIso));

  document.getElementById('chartsCountLabel').textContent = `Menampilkan ${list.length} video · Fokus TREASURE`;

  const bodyEl = document.getElementById('trSongTableBody');
  if (!list.length) {
    bodyEl.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-xs text-slate-400">Tidak ada video yang cocok dengan filter.</td></tr>`;
    return;
  }

  bodyEl.innerHTML = list.map((s, idx) => {
    const rank = idx + 1;
    const rankBadge = rank === 1
      ? 'pw-gradient text-white'
      : (rank === 2 ? 'bg-amber-500/20 text-amber-400' : (rank === 3 ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'));

    const totalVal = s.ytViews;
    const dailyVal = s.ytDaily;
    const weeklyVal = dailyVal * 7;

    const step = totalVal >= 200000000 ? 250000000 : (totalVal >= 150000000 ? 200000000 : (totalVal >= 100000000 ? 150000000 : (Math.ceil((totalVal + 1) / 25000000) * 25000000)));
    const remain = Math.max(100000, step - totalVal);
    const milestonePct = Math.min(100, (totalVal / step) * 100);
    const isAlmostMilestone = milestonePct >= 95;
    const estDays = Math.ceil(remain / dailyVal);
    const estText = estDays > 3650 ? 'estimasi >10 tahun' : (estDays > 365 ? `estimasi ~${(estDays / 365).toFixed(1)} thn` : `estimasi ~${estDays} hari`);

    return `
      <tr data-song-id="${s.id}" class="song-detail-trigger cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
        <td class="py-3 px-2"><span class="w-7 h-7 rounded-lg inline-flex items-center justify-center text-xs font-extrabold ${rankBadge}">${rank}</span></td>
        <td class="py-3 px-2">
          <div class="flex items-center gap-3">
            ${(() => {
              const tMap = window.PULSEWAVE_YT_THUMB_MAP || {};
              const cat = s.type || '';
              const GENERIC_PARENS = new Set(['performance video', 'dance practice', 'dance performance', 'mv', 'pv', 'dp', 'pf', 'm/v', 'p/v', 'live']);
              const titleLower = String(s.title || '').toLowerCase().trim();
              const rawKey = String(s.shortTitle || s.title || '').toLowerCase().trim();
              const coreKey = rawKey.replace(/\([^)]*\)/g, '').replace(/dance\s*practice|performance\s*video|dance\s*performance/g, '').trim();
              const rawParen = ((rawKey.match(/\(([^)]+)\)/) || [])[1] || '').toLowerCase().trim();
              const safeParen = (rawParen && !GENERIC_PARENS.has(rawParen) && rawParen.length >= 3) ? rawParen : '';
              const exactCands = [
                titleLower,
                cat && titleLower ? `${cat}|${titleLower}` : '',
                cat && rawKey ? `${cat}|${rawKey}` : '',
                cat && coreKey ? `${cat}|${coreKey}` : '',
                cat && safeParen ? `${cat}|${safeParen}` : '',
              ].filter(Boolean);
              let matchedId = s.ytId || '';
              for (const ck of exactCands) {
                if (tMap[ck]) { matchedId = tMap[ck]; break; }
              }
              // Alias aman khusus judul pendek/bertitik (MMM, 음, B.O.M.B) dalam KATEGORI YANG SAMA
              if (!matchedId && cat) {
                const normStr = (x) => String(x || '').toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();
                const nCore = normStr(coreKey);
                const nParen = normStr(safeParen);
                const prefix = `${cat}|`;
                const sameCatKeys = Object.keys(tMap).filter(k => k.startsWith(prefix) && tMap[k]);
                const found = sameCatKeys.find(mk => {
                  const sub = normStr(mk.slice(prefix.length));
                  if (!sub) return false;
                  if (nCore && nCore.length >= 2 && (sub === nCore || sub.includes(`'${nCore}'`) || sub.includes(`(${nCore})`) || (nCore.length >= 3 && sub.includes(nCore)))) return true;
                  if (nParen && nParen.length >= 3 && (sub === nParen || sub.includes(`'${nParen}'`) || sub.includes(`(${nParen})`) || sub.includes(nParen))) return true;
                  if (nCore === '음' && (sub.includes('mmm') || sub.includes('음'))) return true;
                  return false;
                });
                if (found) matchedId = tMap[found];
              }
              if (matchedId) {
                return `<img src="https://i.ytimg.com/vi/${matchedId}/mqdefault.jpg" alt="${s.shortTitle}" class="w-14 h-8 rounded-lg object-cover shrink-0 shadow-sm" />`;
              }
              const icon = s.type === 'MV' ? '🎬' : (s.type === 'PV' ? '💃' : '🕺');
              return `<div class="w-14 h-8 rounded-lg bg-gradient-to-br ${s.thumbGrad} flex items-center justify-center gap-0.5 text-[10px] font-extrabold text-white shrink-0 shadow-sm" title="${s.type}"><span>${icon}</span><span>${s.type}</span></div>`;
            })()}
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-bold text-xs sm:text-sm">${s.title}</span>
                <span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-500">${s.type}</span>
                ${s.isTitle ? '<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-400">TITLE TRACK</span>' : '<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-400">B-SIDE / UNIT</span>'}
              </div>
              <div class="text-[11px] text-slate-400">TREASURE · ${s.era}</div>
            </div>
          </div>
        </td>
        <td class="py-3 px-2 text-xs text-slate-400 whitespace-nowrap">${s.releaseDate}</td>
        <td class="py-3 px-2 text-right whitespace-nowrap">
          <div class="font-mono font-bold text-emerald-500">+${fmtNum(dailyVal)} / hari</div>
          <div class="text-[10px] text-slate-400">≈ +${fmtNum(weeklyVal)} / minggu</div>
        </td>
        <td class="py-3 px-2 text-center">${buildMiniBars(s.bars, s.trend)}</td>
        <td class="py-3 px-2 text-right font-mono font-extrabold whitespace-nowrap">${fmtNum(totalVal)}</td>
        <td class="py-3 px-2 text-right whitespace-nowrap">
          <div class="font-mono font-bold">${fmtNum(s.ytLikes)}</div>
          <div class="text-[10px] text-slate-400">≈ ${((s.ytLikes / s.ytViews) * 100).toFixed(1)}% dari views</div>
        </td>
        <td class="py-3 px-2 text-right whitespace-nowrap">
          <div class="inline-block text-left px-3 py-1.5 rounded-xl bg-[#F5F6FA] dark:bg-slate-900 border ${isAlmostMilestone ? 'border-orange-500/60 bg-orange-500/5' : 'border-slate-200/70 dark:border-slate-800'}">
            <div class="flex items-center gap-1.5">
              <span class="text-[10px] text-slate-400">Target (${milestonePct.toFixed(1)}%)</span>
              ${isAlmostMilestone ? '<span class="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 whitespace-nowrap">🔥 Hampir Milestone!</span>' : ''}
            </div>
            <div class="text-xs font-mono font-bold text-purple-500 dark:text-purple-300">${fmtNum(step)}</div>
            <div class="text-[10px] text-slate-400">${estText}</div>
          </div>
        </td>
      </tr>
    `;
  }).join('');
  bodyEl.querySelectorAll('.song-detail-trigger').forEach(el => {
    el.addEventListener('click', () => openSongDetailModal(el.dataset.songId));
  });

  const overtakeGrid = document.getElementById('chartsOvertakeGrid');
  if (overtakeGrid) {
    const byViews = [...TREASURE_SONGS].sort((a, b) => b.ytViews - a.ytViews);
    const contenders = [];
    for (let i = 1; i < byViews.length; i++) {
      const above = byViews[i - 1];
      const curr = byViews[i];
      const diff = above.ytViews - curr.ytViews;
      const netDailyGain = Math.max(8000, curr.ytDaily - above.ytDaily);
      const estDays = Math.max(1, Math.round(diff / netDailyGain));
      const pctClose = Math.min(99, Math.max(40, Math.round((curr.ytViews / above.ytViews) * 100)));
      contenders.push({ curr, above, targetRank: i, diff, estDays, pctClose });
    }
    contenders.sort((a, b) => a.estDays - b.estDays);
    overtakeGrid.innerHTML = contenders.slice(0, 3).map(o => `
      <div data-song-id="${o.curr.id}" class="tr-overtake-card cursor-pointer p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 hover:border-purple-400 transition">
        <div class="flex items-center justify-between gap-2 text-[11px] font-bold">
          <span class="text-purple-600 dark:text-purple-300 truncate">${o.curr.title}</span>
          <span class="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 shrink-0">Target #${o.targetRank}</span>
        </div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          Menyalip <strong class="text-slate-700 dark:text-slate-200">${o.above.title}</strong> • Selisih <strong>${fmtCompactM(o.diff)}</strong> views
        </div>
        <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-2">
          <div class="h-full pw-gradient rounded-full" style="width:${o.pctClose}%"></div>
        </div>
        <div class="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
          <span>Pace: +${o.curr.ytDaily >= 1000000 ? fmtCompactM(o.curr.ytDaily) : Math.round(o.curr.ytDaily / 1000) + 'K'}/hr</span>
          <span class="font-bold text-emerald-500">Est. ±${o.estDays} hari lagi</span>
        </div>
      </div>
    `).join('');
    overtakeGrid.querySelectorAll('.tr-overtake-card').forEach(card => {
      card.addEventListener('click', () => openSongDetailModal(card.dataset.songId));
    });
  }
}

function renderReleaseArchive() {
  const selEl = document.getElementById('archiveYearSelect');
  if (selEl) {
    selEl.value = String(state.archiveYear);
    if (selEl.dataset.bound !== '1') {
      selEl.dataset.bound = '1';
      selEl.addEventListener('change', () => {
        state.archiveYear = selEl.value === 'all' ? 'all' : Number(selEl.value);
        renderReleaseArchive();
      });
    }
  }

  const cardsEl = document.getElementById('archiveYearCards');
  cardsEl.innerHTML = ARCHIVE_YEAR_SUMMARY.map(item => {
    const active = state.archiveYear !== 'all' && item.year === state.archiveYear;
    return `
      <button type="button" data-arch-year="${item.year}" class="arch-year-btn text-left p-3.5 rounded-2xl border transition ${active ? 'pw-gradient text-white border-transparent shadow-md' : 'bg-[#F5F6FA] dark:bg-slate-950/60 border-slate-200/70 dark:border-slate-800 hover:border-purple-400'}">
        <div class="flex items-baseline gap-1.5">
          <span class="text-base font-extrabold">${item.year}</span>
          <span class="text-[11px] ${active ? 'text-white/85' : 'text-slate-400'}">(${item.count})</span>
        </div>
        <div class="font-mono text-xs font-bold mt-1 ${active ? 'text-white' : 'text-slate-700 dark:text-slate-200'}">${item.totalViews}</div>
        <div class="text-[10px] truncate mt-1 ${active ? 'text-white/85' : 'text-slate-400'}">#1 ${item.top}</div>
      </button>
    `;
  }).join('');

  cardsEl.querySelectorAll('.arch-year-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.archiveYear = Number(btn.dataset.archYear);
      renderReleaseArchive();
    });
  });

  const songsInYear = TREASURE_SONGS
    .filter(s => state.archiveYear === 'all' || s.year === state.archiveYear)
    .sort((a, b) => b.ytViews - a.ytViews);
  document.getElementById('archiveSelectedTitle').textContent = state.archiveYear === 'all'
    ? `📌 Semua Rilisan Utama (${songsInYear.length} Video · 2020–2026)`
    : `📌 Top ${songsInYear.length} Rilisan Tahun ${state.archiveYear}`;

  const archBodyEl = document.getElementById('archiveYearTableBody');
  archBodyEl.innerHTML = songsInYear.map((s, idx) => `
    <tr data-song-id="${s.id}" class="song-detail-trigger cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
      <td class="py-3 px-2 font-mono text-slate-400 font-bold">${idx + 1}</td>
      <td class="py-3 px-2">
        <div class="font-bold text-xs sm:text-sm">${s.title}</div>
        <div class="text-[11px] text-slate-400">TREASURE · ${s.type} · ${s.era}</div>
      </td>
      <td class="py-3 px-2 text-xs text-slate-400 whitespace-nowrap">${s.releaseDate}</td>
      <td class="py-3 px-2 text-right font-mono font-bold whitespace-nowrap">${fmtNum(s.ytViews)}</td>
    </tr>
  `).join('') + `
    <tr class="bg-rose-500/10 border-t-2 border-rose-500/40 font-mono">
      <td colspan="3" class="py-3 px-2 font-sans font-extrabold text-rose-400">${state.archiveYear === 'all' ? 'TOTAL VIEWS (2020–2026)' : `TOTAL VIEWS TAHUN ${state.archiveYear}`}</td>
      <td class="py-3 px-2 text-right font-extrabold text-rose-300 whitespace-nowrap">${fmtNum(songsInYear.reduce((sum, x) => sum + (Number(x.ytViews) || 0), 0))}</td>
    </tr>
  `;
  archBodyEl.querySelectorAll('.song-detail-trigger').forEach(el => {
    el.addEventListener('click', () => openSongDetailModal(el.dataset.songId));
  });
}


// =========================================================
// RENDERERS — EVENTS & FANDOM
// =========================================================

function openDetailPage(backPage, backLabel, breadcrumb, renderFn) {
  document.querySelectorAll('.page-section').forEach(el => el.classList.add('hidden'));
  const detailPage = document.getElementById('page-detail');
  detailPage.classList.remove('hidden');
  const backBtn = document.getElementById('detailBackBtn');
  backBtn.textContent = '← Kembali ke ' + backLabel;
  backBtn.onclick = () => {
    if (detailChartInstance) { detailChartInstance.destroy(); detailChartInstance = null; }
    setPage(backPage);
  };
  document.getElementById('detailBreadcrumb').textContent = breadcrumb;
  const container = document.getElementById('detailContent');
  if (detailChartInstance) { detailChartInstance.destroy(); detailChartInstance = null; }
  try {
    renderFn(container);
  } catch (err) {
    console.error('Detail render error:', err);
    container.innerHTML = `<div class="rounded-3xl p-6 bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400 font-bold">Terjadi kendala saat memuat tampilan ini. Silakan klik tombol kembali atau muat ulang halaman.</div>`;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openStageChartDetail(item) {
  openDetailPage('events', 'Events', 'Events / Stage Chart / ' + item.title, (container) => {
    if (item.status === 'SELESAI') {
      container.innerHTML = `
        <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${item.statusCls}">${item.status}</span>
              <h1 class="text-xl sm:text-2xl font-extrabold mt-2">${item.title} — Stage Chart</h1>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">📍 ${item.venue} · 🎤 ${item.artistsCount}</p>
            </div>
            <div class="px-4 py-2.5 rounded-2xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-right">
              <div class="text-[10px] uppercase text-slate-400 font-bold">Tema Panggung TREASURE</div>
              <div class="text-sm font-extrabold pw-gradient-text">${item.theme}</div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              <div class="text-slate-400">Total Views Live (Resmi)</div>
              <div class="text-lg font-extrabold text-pink-500 mt-1">${item.liveStageVideos && item.liveStageVideos.length ? Number(item.liveStageVideos.reduce((s,v)=>s+Number(v.views||0),0)).toLocaleString('id-ID') : 'Arsip'}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">${item.liveStageVideos && item.liveStageVideos.length ? item.liveStageVideos.length + ' video resmi YouTube' : 'Menunggu sinkron API / arsip'}</div>
            </div>
            <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              <div class="text-slate-400">Durasi Penampilan</div>
              <div class="text-lg font-extrabold mt-1">${item.duration}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">${item.venue}</div>
            </div>
            <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              <div class="text-slate-400">Highlight Acara</div>
              <div class="text-sm font-extrabold text-emerald-500 mt-1 leading-snug">${item.treasureNote}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">${item.artistsCount}</div>
            </div>
          </div>

          ${(() => {
            const liveList = Array.isArray(item.liveStageVideos) ? item.liveStageVideos : [];
            const staticList = Array.isArray(item.videos) ? item.videos : [];
            const merged = [];
            const seenIds = new Set();
            [...liveList, ...staticList].forEach(v => {
              if (v && v.id && !seenIds.has(v.id)) {
                seenIds.add(v.id);
                merged.push({
                  id: v.id,
                  title: v.title || item.title,
                  channel: v.channel || 'YouTube',
                  views: Number(v.views || 0),
                  official: v.official !== false,
                  typeLabel: v.typeLabel || '',
                });
              }
            });
            merged.sort((a, b) => (b.views || 0) - (a.views || 0));

            const detectClipType = (v, isHero) => {
              if (v.typeLabel) return v.typeLabel;
              const tl = String(v.title || '').toLowerCase();
              if (tl.includes('full cam') || tl.includes('fullcam') || tl.includes('group cam')) return 'Full Cam';
              if (tl.includes('fancam') || tl.includes('직캠')) return 'Fancam';
              if (tl.includes('red carpet') || tl.includes('레드카펫')) return 'Red Carpet';
              if (tl.includes('4k')) return '4K Stage';
              if (isHero) return 'Full Performance';
              return 'Song Clip';
            };

            const totalStageViews = merged.reduce((acc, v) => acc + Number(v.views || 0), 0);
            const yrStr = String(item.year || ((item.title || '') + ' ' + (item.venue || '')).match(/202\d/) || '');
            const titleHasYr = yrStr && String(item.title || '').includes(yrStr);
            const eventBase = `${item.title || ''}${titleHasYr ? '' : ' ' + yrStr}`.replace(/\s+/g, ' ').trim();
            const qRaw = `TREASURE ${eventBase} full performance`;
            const makeYtSearch = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q).replace(/%20/g, '+');
            const searchUrl = makeYtSearch(qRaw);
            const catLabel = getStageCardCategory(item) === 'award' ? 'Award Show' : 'Festival / Gayo / Konser';

            // Bangun kartu pencarian per lagu dari setlist resmi agar grid kanan selalu terisi penuh tanpa ID palsu
            const setlistArr = Array.isArray(item.setlist) ? item.setlist.filter(s => s && !String(s).toLowerCase().includes('belum dirilis')) : [];
            const extraCards = [];
            merged.slice(1).forEach(v => {
              const clipLbl = detectClipType(v, false);
              extraCards.push(`
                <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer" class="group rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 hover:border-purple-500/60 transition flex flex-col">
                  <div class="aspect-video w-full overflow-hidden bg-slate-900 relative">
                    <img src="https://img.youtube.com/vi/${v.id}/hqdefault.jpg" onerror="this.onerror=null;this.src='https://img.youtube.com/vi/${v.id}/mqdefault.jpg';" alt="${String(v.title).replace(/"/g, '&quot;')}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full text-[8px] font-extrabold backdrop-blur-sm ${v.official ? 'bg-slate-950/80 text-white border border-white/15' : 'bg-amber-500/95 text-slate-950'}">${v.official ? clipLbl : 'Fancam'}</span>
                  </div>
                  <div class="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                    <div class="text-[11px] font-bold leading-snug line-clamp-2 text-slate-900 dark:text-slate-100 group-hover:text-purple-400 transition">${v.title}</div>
                    <div class="flex items-center justify-between text-[10px] text-slate-400">
                      <span class="truncate max-w-[90px]">${v.channel}</span>
                      ${v.views > 0 ? `<span class="font-mono font-bold text-emerald-400">${Number(v.views).toLocaleString('id-ID')}</span>` : '<span class="text-rose-400 font-bold">YT →</span>'}
                    </div>
                  </div>
                </a>`);
            });

            // Jika total klip terverifikasi masih < 5 (misal hanya 1–2 klip live), isi grid kanan dengan kartu pencarian spesifik Full Cam & lagu setlist
            const needMore = Math.max(0, 4 - extraCards.length);
            if (item.status !== 'UPCOMING' && needMore > 0) {
              const fallbackTargets = [
                { label: 'Full Cam', title: `${item.title} — Full Cam / Group Fancam`, q: `TREASURE ${eventBase} full cam`, grad: 'from-[#2A1747] to-[#111936]' },
                ...setlistArr.slice(0, 4).map((song, idx) => ({
                  label: idx === 0 ? 'Song Clip' : 'Fancam',
                  title: `TREASURE — ${song}`,
                  q: `TREASURE ${song} ${eventBase}`,
                  grad: idx % 2 === 0 ? 'from-[#3B1740] to-[#15182B]' : 'from-[#0E2B44] to-[#15182B]',
                })),
              ];
              fallbackTargets.slice(0, needMore).forEach(fc => {
                extraCards.push(`
                  <a href="${makeYtSearch(fc.q)}" target="_blank" rel="noopener noreferrer" class="group rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 hover:border-purple-500/60 transition flex flex-col">
                    <div class="aspect-video w-full bg-gradient-to-br ${fc.grad} p-3 flex flex-col justify-between relative overflow-hidden">
                      <span class="w-fit px-1.5 py-0.5 rounded-full text-[8px] font-extrabold bg-white/15 text-purple-100 border border-white/20">${fc.label}</span>
                      <div class="text-[11px] font-extrabold text-white line-clamp-2 leading-tight">${fc.title}</div>
                    </div>
                    <div class="p-2.5 flex items-center justify-between text-[10px] text-slate-400">
                      <span class="truncate">Cari di YouTube</span>
                      <span class="text-rose-400 font-bold shrink-0">Buka →</span>
                    </div>
                  </a>`);
              });
            }

            let galleryHtml = '';
            if (item.status === 'UPCOMING') {
              galleryHtml = `
              <div class="rounded-2xl overflow-hidden border border-amber-500/35 bg-gradient-to-br from-[#23193A] via-[#15182B] to-[#0D2137] p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-2 shadow-sm">
                <span class="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/35">Upcoming — Belum Tayang</span>
                <div class="text-lg sm:text-xl font-extrabold text-white">${item.title}</div>
                <div class="text-xs text-slate-300">📍 ${item.venue || '-'}</div>
                <div class="text-[11px] text-slate-400">Acara belum berlangsung — tautan &amp; grafik video otomatis terisi setelah tayang.</div>
              </div>`;
            } else {
              const hero = merged[0] || null;
              const heroCard = hero ? `
              <div class="rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 hover:border-purple-500/60 transition flex flex-col h-full">
                <a href="https://www.youtube.com/watch?v=${hero.id}" target="_blank" rel="noopener noreferrer" class="block aspect-video w-full overflow-hidden bg-slate-900 relative group">
                  <img src="https://img.youtube.com/vi/${hero.id}/hqdefault.jpg" onerror="this.onerror=null;this.src='https://img.youtube.com/vi/${hero.id}/mqdefault.jpg';" alt="${String(hero.title).replace(/"/g, '&quot;')}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  <div class="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold backdrop-blur-sm bg-purple-600/90 text-white">${detectClipType(hero, true)}</span>
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold backdrop-blur-sm ${hero.official ? 'bg-emerald-600/90 text-white' : 'bg-amber-500/95 text-slate-950'}">${hero.official ? 'Resmi' : 'Fancam'}</span>
                  </div>
                </a>
                <div class="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div class="text-xs sm:text-sm font-extrabold leading-snug line-clamp-2 text-slate-900 dark:text-white">${hero.title}</div>
                    <div class="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                      <span class="truncate max-w-[160px]">${hero.channel}</span>
                      ${hero.views > 0 ? `<span class="font-mono font-bold text-emerald-400">${Number(hero.views).toLocaleString('id-ID')} views</span>` : ''}
                    </div>
                  </div>
                  <a href="https://www.youtube.com/watch?v=${hero.id}" target="_blank" rel="noopener noreferrer" class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition">▶ Tonton di YouTube</a>
                </div>
              </div>` : `
              <div class="rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-purple-500/25 flex flex-col h-full">
                <a href="${searchUrl}" target="_blank" rel="noopener noreferrer" class="group block aspect-video w-full bg-gradient-to-br from-[#24163F] via-[#14172C] to-[#0B2A42] p-5 flex flex-col justify-between hover:opacity-95 transition">
                  <span class="w-fit px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-purple-500/25 text-purple-200 border border-purple-400/30">${item.theme || 'Full Performance'}</span>
                  <div class="space-y-1">
                    <div class="text-base sm:text-lg font-extrabold text-white group-hover:text-purple-200 transition line-clamp-2">${item.title}</div>
                    <div class="text-[11px] text-slate-300">📍 ${item.venue || '-'}</div>
                  </div>
                </a>
                <div class="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div class="text-xs text-slate-500 dark:text-slate-400">Link video tunggal belum ditautkan — klik untuk mencari Full Performance resmi / fancam di YouTube.</div>
                  <a href="${searchUrl}" target="_blank" rel="noopener noreferrer" class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition">🔍 Cari Full Performance di YouTube</a>
                </div>
              </div>`;

              galleryHtml = `
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
                <div class="lg:col-span-6">${heroCard}</div>
                <div class="lg:col-span-6 grid grid-cols-2 gap-2.5 content-start">
                  ${extraCards.join('')}
                </div>
              </div>`;
            }

            const chartHtml = totalStageViews > 0 ? `
            <div class="rounded-2xl p-4 sm:p-5 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="text-xs sm:text-sm font-extrabold">📊 Statistik &amp; Grafik Views Klip Panggung</div>
                  <div class="text-[11px] text-slate-400">Perbandingan views antar klip terverifikasi pada acara ${item.title}</div>
                </div>
                <div class="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-[11px] font-mono font-extrabold text-purple-400">
                  Total: ${totalStageViews.toLocaleString('id-ID')} views
                </div>
              </div>
              <div class="relative h-48 sm:h-56"><canvas id="stageDetailChart"></canvas></div>
            </div>` : '';

            return `
            <div class="space-y-4">
              ${galleryHtml}
              ${chartHtml}
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div class="lg:col-span-5 rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-2.5 text-xs">
                  <div class="text-xs font-extrabold">📍 Info &amp; Detail Panggung</div>
                  <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3">
                    <span class="text-slate-400 shrink-0">Venue &amp; Tanggal</span>
                    <span class="font-bold text-right text-slate-800 dark:text-slate-100">${item.venue || '-'}</span>
                  </div>
                  <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
                    <span class="text-slate-400">Kategori</span>
                    <span class="font-bold text-purple-500 dark:text-purple-300">${catLabel}</span>
                  </div>
                  <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
                    <span class="text-slate-400">Tema Panggung</span>
                    <span class="font-bold text-slate-800 dark:text-slate-100">${item.theme || '-'}</span>
                  </div>
                  <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
                    <span class="text-slate-400">Durasi / Lineup</span>
                    <span class="font-bold text-slate-800 dark:text-slate-100">${item.duration || 'TBA'} · ${item.artistsCount || '-'}</span>
                  </div>
                  <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3">
                    <span class="text-slate-400 shrink-0">Catatan</span>
                    <span class="font-semibold text-right text-emerald-500">${item.treasureNote || '-'}</span>
                  </div>
                </div>
                <div class="lg:col-span-7 rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-2.5">
                  <div class="text-xs font-extrabold">🎵 Setlist &amp; Urutan Penampilan</div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    ${item.setlist.map((s, idx) => `
                      <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                        <span class="font-bold truncate">${idx + 1}. ${s}</span>
                        <span class="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-500 font-bold shrink-0">Live</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>
            </div>`;
          })()}
        </section>
      `;
      const canvas = document.getElementById('stageDetailChart');
      if (canvas) {
        const liveVids = Array.isArray(item.liveStageVideos) ? item.liveStageVideos : [];
        if (liveVids.length) {
          const isDark = document.documentElement.classList.contains('dark');
          const chartLabels = liveVids.map(v => {
            const clean = String(v.title || '').replace(/\[#?202\dMAMA\]|\[4K\]|\|.*$/gi, '').replace(/\s+/g, ' ').trim();
            return clean.length > 34 ? clean.slice(0, 33) + '…' : clean;
          });
          const chartValues = liveVids.map(v => Number(v.views || 0));
          const palette = ['#ec4899', '#a855f7', '#38bdf8', '#34d399'];
          detailChartInstance = new Chart(canvas, {
            type: 'bar',
            data: {
              labels: chartLabels,
              datasets: [{
                label: 'Views YouTube (Live)',
                data: chartValues,
                backgroundColor: chartValues.map((_, i) => palette[i % palette.length]),
                borderRadius: 8,
              }],
            },
            options: {
              indexAxis: 'y',
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    label: ctx => Number(ctx.parsed.x || 0).toLocaleString('id-ID') + ' views',
                  },
                },
              },
              scales: {
                x: { grid: { color: isDark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.06)' }, ticks: { color: isDark ? '#94a3b8' : '#64748b', callback: v => fmtAxisTick(v) } },
                y: { grid: { display: false }, ticks: { color: isDark ? '#e2e8f0' : '#0f172a', font: { size: 11, weight: '600' } } },
              },
            },
          });
        } else {
          const catLabel = getStageCardCategory(item) === 'award' ? 'Award Show' : 'Festival / Gayo / Konser';
          const hdr = canvas.parentElement.previousElementSibling;
          if (hdr) hdr.textContent = '📍 Info & Detail Panggung';
          canvas.parentElement.className = 'space-y-2.5 text-xs';
          canvas.parentElement.innerHTML = `
            <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3">
              <span class="text-slate-400 shrink-0">Venue &amp; Tanggal</span>
              <span class="font-bold text-right text-slate-800 dark:text-slate-100">${item.venue || '-'}</span>
            </div>
            <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
              <span class="text-slate-400">Kategori Acara</span>
              <span class="font-bold text-purple-500 dark:text-purple-300">${catLabel}</span>
            </div>
            <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
              <span class="text-slate-400">Tema Panggung</span>
              <span class="font-bold text-slate-800 dark:text-slate-100">${item.theme || '-'}</span>
            </div>
            <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
              <span class="text-slate-400">Durasi / Lineup</span>
              <span class="font-bold text-slate-800 dark:text-slate-100">${item.duration || 'TBA'} · ${item.artistsCount || '-'}</span>
            </div>
            <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3">
              <span class="text-slate-400 shrink-0">Catatan</span>
              <span class="font-semibold text-right text-emerald-500">${item.treasureNote || '-'}</span>
            </div>
          `;
        }
      }
    } else {
      container.innerHTML = `
        <section class="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${item.statusCls}">${item.status}</span>
              <h1 class="text-xl sm:text-2xl font-extrabold mt-2">${item.title}</h1>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">📍 ${item.venue} · 🎤 ${item.artistsCount}</p>
            </div>
            <div class="px-4 py-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/25 text-center">
              <div class="text-[10px] font-bold uppercase text-purple-400">Hitung Mundur</div>
              <div class="text-lg font-extrabold text-purple-500">${item.countdown}</div>
            </div>
          </div>
          <div class="p-5 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 space-y-2 text-xs">
            <div class="font-extrabold text-sm">💎 Status Lineup TREASURE</div>
            <p class="text-slate-600 dark:text-slate-300">${item.lineupStatus}</p>
            <p class="text-slate-500 dark:text-slate-400">Panel ini otomatis berubah menjadi Stage Chart penuh (grafik sebaran views, tema panggung, setlist, dan klip YouTube resmi) begitu acara selesai ditayangkan.</p>
          </div>
        </section>
      `;
    }
  });
}

function getStageCardYear(c) {
  const m = String((c.title || '') + ' ' + (c.venue || '')).match(/202\d/);
  return m ? m[0] : '';
}

function getStageCardCategory(c) {
  const tl = String(c.title || '').toLowerCase();
  if (tl.includes('mama') || tl.includes('kgma') || tl.includes('tma') || tl.includes('golden disc') || tl.includes('gda') || tl.includes('aaa') || tl.includes('asia artist') || tl.includes('tima') || tl.includes('music awards') || tl.includes('dream awards')) {
    return 'award';
  }
  return 'festival';
}

function renderStageFestivalGrid() {
  const grid = document.getElementById('stageChartFestGrid');
  if (!grid) return;

  const sySel = document.getElementById('stageYearSelect');
  const scSel = document.getElementById('stageCategorySelect');
  if (sySel && !sySel._pwBound) {
    sySel._pwBound = true;
    sySel.addEventListener('change', () => { state.stageYear = sySel.value || 'all'; renderStageFestivalGrid(); });
  }
  if (scSel && !scSel._pwBound) {
    scSel._pwBound = true;
    scSel.addEventListener('change', () => { state.stageCategory = scSel.value || 'all'; renderStageFestivalGrid(); });
  }

  const list = STAGE_FESTIVAL_CARDS
    .filter(c => {
      const okStatus = state.stageEvent === 'all' || c.status === state.stageEvent;
      const okYear = state.stageYear === 'all' || getStageCardYear(c) === state.stageYear;
      const okCat = state.stageCategory === 'all' || getStageCardCategory(c) === state.stageCategory;
      return okStatus && okYear && okCat;
    })
    .slice()
    .sort((a, b) => String(b.isoDate || '').localeCompare(String(a.isoDate || '')));

  const allBtn = document.querySelector('.stage-filter-btn[data-event="all"]');
  if (allBtn) {
    allBtn.textContent = (state.stageYear === 'all' && state.stageCategory === 'all')
      ? `Semua (${STAGE_FESTIVAL_CARDS.length})`
      : `Semua (${list.length})`;
  }

  if (!list.length) {
    grid.innerHTML = `<div class="col-span-full rounded-2xl p-8 text-center bg-[#F5F6FA] dark:bg-[#0D1020] border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">Tidak ada acara yang cocok dengan kombinasi filter Tahun/Kategori/Status ini.</div>`;
    return;
  }

  grid.innerHTML = list.map(c => {
    const catTag = getStageCardCategory(c) === 'award' ? '🏆 Award Show' : '🎤 Festival / Gayo';
    return `
    <div data-sc-id="${c.id}" class="sc-open-btn cursor-pointer rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0D1020] border border-slate-200/80 dark:border-slate-800 border-t-4 ${c.accentBorder} flex flex-col justify-between gap-3 hover:-translate-y-0.5 hover:border-purple-500/60 transition">
      <div class="space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="w-10 h-10 rounded-xl ${c.dateBg} text-white flex flex-col items-center justify-center leading-none shrink-0">
            <span class="text-sm font-extrabold">${c.day}</span>
            <span class="text-[9px] font-bold uppercase tracking-wider mt-0.5">${c.month}</span>
          </div>
          <div class="flex items-center gap-1.5 flex-wrap justify-end">
            <span class="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${catTag}</span>
            <span class="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${c.statusCls}">${c.status}</span>
          </div>
        </div>
        <div>
          <h3 class="font-extrabold text-sm leading-snug">${c.title}</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate" title="${c.venue}">📍 ${c.venue}</p>
          <p class="text-[11px] text-slate-600 dark:text-slate-300 mt-1 font-semibold">🎤 ${c.artistsCount}</p>
        </div>
        <div class="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-300 border border-purple-500/20 truncate">
          💎 ${c.treasureNote}
        </div>
      </div>
      <div class="w-full py-2 px-3 rounded-xl text-[11px] font-bold flex items-center justify-between transition ${c.btnCls}">
        <span>Lihat Stage Chart</span>
        <span>→</span>
      </div>
    </div>
  `;
  }).join('');

  grid.querySelectorAll('.sc-open-btn').forEach(card => {
    card.addEventListener('click', () => {
      const item = STAGE_FESTIVAL_CARDS.find(x => x.id === card.dataset.scId);
      if (item) openStageChartDetail(item);
    });
  });
}

function renderAwardsList() {
  const wrap = document.getElementById('awardsCombinedList');
  if (!wrap) return;
  const badgeMap = {
    amber: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    purple: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
    sky: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  };
  const cat = state.awardsFilter || 'all';
  const filtered = AWARDS_LIST.filter(a => {
    if (cat === 'all') return true;
    const itemCat = a.category || (String(a.sub || '').toLowerCase().includes('music show') ? 'music_show' : 'award');
    return itemCat === cat;
  });

  if (!filtered.length) {
    wrap.innerHTML = '<div class="col-span-full text-center text-xs text-slate-400 py-6">Tidak ada penghargaan pada kategori ini.</div>';
    return;
  }

  wrap.innerHTML = filtered.map(a => `
    <div class="p-3 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
      <div>
        <div class="font-bold text-xs sm:text-sm">${a.title}</div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400">${a.sub || a.detail || ''}</div>
      </div>
      <span class="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${badgeMap[a.color] || badgeMap.amber}">${a.badge}</span>
    </div>
  `).join('');
}

function renderAwardsAndStages() {
  document.querySelectorAll('.awards-filter-btn').forEach(btn => {
    if (!btn._pwBound) {
      btn._pwBound = true;
      btn.addEventListener('click', () => {
        state.awardsFilter = btn.dataset.awardcat || 'all';
        document.querySelectorAll('.awards-filter-btn').forEach(b => {
          const active = (b.dataset.awardcat || 'all') === state.awardsFilter;
          b.className = active
            ? 'awards-filter-btn px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 shadow-sm'
            : 'awards-filter-btn px-2.5 py-1 rounded-lg text-slate-500';
        });
        renderAwardsList();
      });
    }
  });
  renderAwardsList();
  renderStageFestivalGrid();
}



let _pwLeafletMap = null;
let _pwLeafletLayer = null;

function renderTourMap() {
  const mapWrap = document.getElementById('tourRouteMap');
  const pillsWrap = document.getElementById('tourCityPills');
  const detailWrap = document.getElementById('tourCityDetail');
  if (!mapWrap || !pillsWrap || !detailWrap) return;

  const yrSel = document.getElementById('tourYearSelect');
  const nmSel = document.getElementById('tourNameSelect');
  if (yrSel && !yrSel._pwBound) { yrSel._pwBound = true; yrSel.addEventListener('change', () => renderTourMap()); }
  if (nmSel && !nmSel._pwBound) { nmSel._pwBound = true; nmSel.addEventListener('change', () => renderTourMap()); }
  const selYear = yrSel ? yrSel.value : 'all';
  const selTour = nmSel ? nmSel.value : 'all';
  const filteredRaw = TREASURE_TOURS.filter(t => {
    const okReg = state.tourRegion === 'all' || t.region === state.tourRegion;
    const okYr = selYear === 'all' || String(t.year || t.date || '').includes(selYear);
    const okNm = selTour === 'all' || (t.tourName || t.tour || '') === selTour;
    return okReg && okYr && okNm;
  });
  const filtered = filteredRaw.length ? filteredRaw : TREASURE_TOURS;
  if (!filtered.some(t => t.id === state.tourCity)) {
    state.tourCity = (filtered[0] || TREASURE_TOURS[0]).id;
  }
  const active = filtered.find(t => t.id === state.tourCity) || filtered[0];

  if (typeof L !== 'undefined') {
    const isDark = document.documentElement.classList.contains('dark');
    if (!_pwLeafletMap) {
      mapWrap.innerHTML = '';
      _pwLeafletMap = L.map(mapWrap, {
        scrollWheelZoom: true,
        zoomControl: true,
        minZoom: 2,
        maxZoom: 18,
        worldCopyJump: true,
      }).setView([20, 118], 4);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(_pwLeafletMap);
      _pwLeafletLayer = L.layerGroup().addTo(_pwLeafletMap);
    }

    _pwLeafletLayer.clearLayers();
    const seoul = TREASURE_TOURS.find(x => x.id === 'seoul') || TREASURE_TOURS[0];
    const bounds = [];

    filtered.forEach(t => {
      if (typeof t.lat !== 'number' || typeof t.lng !== 'number') return;
      const isSel = t.id === active.id;
      bounds.push([t.lat, t.lng]);

      // Garis rute halus dari Seoul
      if (t.id !== 'seoul' && typeof seoul.lat === 'number' && typeof seoul.lng === 'number') {
        L.polyline([[seoul.lat, seoul.lng], [t.lat, t.lng]], {
          color: isSel ? '#a855f7' : '#38bdf8',
          weight: isSel ? 2.5 : 1,
          opacity: isSel ? 0.85 : 0.25,
          dashArray: '5 5',
        }).addTo(_pwLeafletLayer);
      }

      const marker = L.circleMarker([t.lat, t.lng], {
        radius: isSel ? 9 : 6,
        fillColor: isSel ? '#a855f7' : '#34d399',
        color: '#0b0e1a',
        weight: 2,
        fillOpacity: 0.95,
      }).addTo(_pwLeafletLayer);

      marker.bindTooltip(`<b>${t.city}</b><br><span style="font-size:11px;opacity:.85">${t.venue}</span>`, {
        direction: 'top',
        offset: [0, -6],
      });
      marker.on('click', () => {
        state.tourCity = t.id;
        renderTourMap();
      });
      if (isSel) {
        marker.openTooltip();
      }
    });

    setTimeout(() => {
      if (!_pwLeafletMap) return;
      _pwLeafletMap.invalidateSize();
      if (bounds.length === 1) {
        _pwLeafletMap.setView(bounds[0], 11, { animate: true });
      } else if (bounds.length > 1) {
        _pwLeafletMap.fitBounds(bounds, { padding: [36, 36], maxZoom: 6, animate: true });
      }
    }, 80);
  } else {
    mapWrap.innerHTML = `<div class="h-full flex items-center justify-center text-xs text-slate-400">Memuat peta interaktif...</div>`;
  }

  pillsWrap.innerHTML = filtered.map(t => {
    const isSel = t.id === active.id;
    return `
      <button type="button" data-city="${t.id}" class="tour-city-pill px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${isSel ? 'pw-gradient text-white' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'}">
        ${t.status === 'Mendatang' ? '⏳' : '✓'} ${t.city}
      </button>
    `;
  }).join('');

  const isUp = active.status === 'Mendatang';
  detailWrap.innerHTML = `
    <div class="space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${isUp ? 'bg-amber-500/15 text-amber-500' : 'bg-emerald-500/15 text-emerald-500'}">
            ${isUp ? '⏳ Jadwal Mendatang' : '✓ Tur Selesai'}
          </span>
          <h3 class="text-lg sm:text-xl font-extrabold mt-1.5">${active.city}, ${active.country}</h3>
          <p class="text-xs text-purple-600 dark:text-purple-400 font-bold">${active.tour}</p>
        </div>
        <span class="text-xs font-bold px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">${active.date}</span>
      </div>

      <div class="grid grid-cols-2 gap-2 text-xs">
        <div class="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
          <div class="text-[10px] text-slate-400 font-bold uppercase">Venue</div>
          <div class="font-bold mt-0.5">${active.venue}</div>
        </div>
        <div class="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
          <div class="text-[10px] text-slate-400 font-bold uppercase">Kapasitas</div>
          <div class="font-bold mt-0.5">${active.cap}</div>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-1.5">
        <div class="flex items-center justify-between text-[11px] font-bold">
          <span class="text-purple-400">🌍 Progres Tur Dunia</span>
          <span>${TREASURE_TOURS.filter(t => t.status === 'Selesai').length}/${TREASURE_TOURS.length} Kota Selesai (${new Set(TREASURE_TOURS.map(t => t.country)).size} Negara)</span>
        </div>
        <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div class="h-full bg-emerald-400" style="width:${Math.round((TREASURE_TOURS.filter(t => t.status === 'Selesai').length / TREASURE_TOURS.length) * 100)}%"></div>
        </div>
      </div>

      <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${active.highlight}</p>

      <div>
        <div class="text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">🎤 Setlist Sorotan (Klik lagu untuk detail)</div>
        <div class="flex flex-wrap gap-1.5">
          ${active.setlist.map(songTitle => {
            const match = TREASURE_SONGS.find(s => s.shortTitle.toLowerCase() === songTitle.toLowerCase());
            return match
              ? `<button type="button" data-tour-song="${match.id}" class="tour-song-btn px-2.5 py-1 rounded-lg text-[11px] font-bold bg-purple-500/15 text-purple-600 dark:text-purple-300 hover:bg-purple-500/25 transition">🎵 ${songTitle}</button>`
              : `<span class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">${songTitle}</span>`;
          }).join('')}
        </div>
      </div>
    </div>
    <div class="text-[11px] text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
      <span>Menampilkan ${filtered.length} kota rute tur</span>
      <a href="https://www.youtube.com/results?search_query=${encodeURIComponent('TREASURE ' + active.tour + ' ' + active.city + ' fancam')}" target="_blank" rel="noopener noreferrer" class="px-3 py-1 rounded-lg bg-rose-500/15 text-rose-500 font-extrabold hover:bg-rose-500/25 transition">▶ Fancam &amp; Stage ${active.city} ↗</a>
    </div>
  `;

  mapWrap.querySelectorAll('.tour-pin').forEach(pin => {
    pin.addEventListener('click', () => { state.tourCity = pin.dataset.city; renderTourMap(); });
  });
  pillsWrap.querySelectorAll('.tour-city-pill').forEach(btn => {
    btn.addEventListener('click', () => { state.tourCity = btn.dataset.city; renderTourMap(); });
  });
  detailWrap.querySelectorAll('.tour-song-btn').forEach(btn => {
    btn.addEventListener('click', () => openSongDetailModal(btn.dataset.tourSong));
  });
}

function renderSchedule() {
  const tzBtn = document.getElementById('eventsTzToggleBtn');
  if (tzBtn) {
    tzBtn.textContent = state.schedKst ? '🕒 KST (Korea) ↔ WIB' : '🕒 WIB ↔ KST (Korea)';
    tzBtn.onclick = () => {
      state.schedKst = !state.schedKst;
      renderSchedule();
    };
  }
  const list = TREASURE_SCHEDULE.filter(item => state.schedCat === 'all' || item.cat === state.schedCat);
  const catLabel = { tour: 'Tur', content: 'Acara TV', birthday: 'Ulang Tahun', anniversary: 'Anniversary' };
  const catColor = {
    tour: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
    content: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    birthday: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    anniversary: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
  };

  document.getElementById('scheduleGrid').innerHTML = list.map(item => {
    const reminded = state.reminders.includes(item.id);
    const activeTime = state.schedKst ? (item.timeKst || '18:00 KST') : (item.timeWib || '16:00 WIB');
    return `
      <div class="p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between gap-2.5">
        <div>
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${catColor[item.cat]}">${catLabel[item.cat]}</span>
            <span class="text-xs font-mono font-semibold text-slate-500">${item.date}</span>
          </div>
          <div class="font-bold text-sm">${item.title}</div>
          <div class="flex items-center gap-1.5 mt-1 text-[11px] font-mono font-semibold text-purple-600 dark:text-purple-300">
            <span>${activeTime}</span>
            ${item.status ? `<span class="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[10px] font-sans text-slate-600 dark:text-slate-300">${item.status}</span>` : ''}
          </div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">${item.detail}</div>
        </div>
        <button type="button" data-remind="${item.id}" class="remind-btn w-full py-1.5 rounded-xl text-xs font-semibold border transition ${reminded ? 'border-purple-500 bg-purple-500/15 text-purple-600 dark:text-purple-300' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-purple-400'}">
          ${reminded ? '✓ Pengingat Aktif' : '+ Ingatkan Saya'}
        </button>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.remind-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.remind;
      if (state.reminders.includes(id)) {
        state.reminders = state.reminders.filter(x => x !== id);
        showToast('Pengingat dihapus.');
      } else {
        state.reminders.push(id);
        showToast('Pengingat disimpan!');
      }
      safeSet('pw_tr_reminders', JSON.stringify(state.reminders));
      renderSchedule();
    });
  });
}

function getBirthdayCountdownText(month, day) {
  if (!month || !day) return '';
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(now.getFullYear(), month - 1, day);
  if (next < today) next = new Date(now.getFullYear() + 1, month - 1, day);
  const diffDays = Math.round((next - today) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return '🎉 Hari ini ulang tahun!';
  if (diffDays === 1) return '🎂 Besok ulang tahun!';
  return `⏳ ${diffDays} hari lagi`;
}

function renderMemberCards() {
  const grid = document.getElementById('memberCardsGrid');
  const btn = document.getElementById('toggleMemberCardsBtn');
  if (!grid || !btn) return;

  const former = (typeof TREASURE_FORMER_MEMBERS !== 'undefined' && Array.isArray(TREASURE_FORMER_MEMBERS)) ? TREASURE_FORMER_MEMBERS : [];
  const activeHtml = TREASURE_MEMBERS.map((m, idx) => {
    const badgeCls = m.badge === 'Hiatus 2026'
      ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
      : (m.badge === 'Ketua 2026' || m.badge === 'Wakil Ketua'
        ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
        : 'bg-purple-500/15 text-purple-600 dark:text-purple-300');
    const cd = getBirthdayCountdownText(m.bMonth, m.bDay);
    return `
    <button type="button" data-member-idx="${idx}" class="member-detail-trigger text-left cursor-pointer p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 hover:border-purple-400 transition flex flex-col justify-between gap-2">
      <div class="flex items-start justify-between gap-2">
        <div class="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-lg shrink-0">
          ${m.emoji || m.name.slice(0, 2).toUpperCase()}
        </div>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeCls}">${m.badge}</span>
      </div>
      <div>
        <div class="font-extrabold text-sm">${m.name}</div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400">${m.full}</div>
      </div>
      <div class="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] space-y-0.5">
        <div class="font-semibold text-slate-700 dark:text-slate-200">${m.role}</div>
        <div class="text-slate-500 dark:text-slate-400">🎂 ${m.born}</div>
        ${cd ? `<div class="text-[10px] font-bold text-purple-500 dark:text-purple-300 pt-0.5">${cd}</div>` : ''}
      </div>
    </button>`;
  }).join('');

  const formerHtml = former.map(m => {
    const cd = getBirthdayCountdownText(m.bMonth, m.bDay);
    return `
    <div class="text-left p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/40 border border-dashed border-slate-300 dark:border-slate-700 flex flex-col justify-between gap-2 opacity-85">
      <div class="flex items-start justify-between gap-2">
        <div class="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-lg shrink-0">
          ${m.emoji || '💎'}
        </div>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">${m.badge}</span>
      </div>
      <div>
        <div class="font-extrabold text-sm text-slate-700 dark:text-slate-200">${m.name}</div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400">${m.full}</div>
      </div>
      <div class="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] space-y-0.5">
        <div class="font-semibold text-slate-600 dark:text-slate-300">${m.role}</div>
        <div class="text-slate-500 dark:text-slate-400">🎂 ${m.born}</div>
        ${cd ? `<div class="text-[10px] font-bold text-slate-400 pt-0.5">${cd}</div>` : ''}
      </div>
    </div>`;
  }).join('');

  grid.innerHTML = activeHtml + formerHtml;
  grid.querySelectorAll('.member-detail-trigger').forEach(el => {
    el.addEventListener('click', () => openMemberDetailModal(Number(el.dataset.memberIdx)));
  });

  btn.addEventListener('click', () => {
    const isHidden = grid.classList.contains('hidden');
    if (isHidden) {
      grid.classList.remove('hidden');
      grid.classList.add('grid');
      btn.textContent = 'Tutup Kartu Member ↑';
    } else {
      grid.classList.add('hidden');
      grid.classList.remove('grid');
      btn.textContent = 'Buka Kartu Member (10) ↓';
    }
  });
}

function renderRankedNomineesHtml(catIdx, nominees, selectedSetOrIdx, key, topZone = 0) {
  const totalVotes = nominees.reduce((s, n) => s + n.votes, 0) || 1;
  const sorted = nominees
    .map((n, origIdx) => ({ ...n, origIdx }))
    .sort((a, b) => b.votes - a.votes);

  const isSelectedFn = (origIdx) => {
    if (Array.isArray(selectedSetOrIdx)) return selectedSetOrIdx.includes(origIdx);
    return selectedSetOrIdx === origIdx;
  };

  let htmlOut = '';
  if (topZone > 0) {
    htmlOut += `<div class="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] font-bold text-amber-400 flex items-center justify-between"><span>🏅 ZONA PEMENANG · PERINGKAT #1–#${topZone}</span><span>Top ${topZone} Pemenang</span></div>`;
  }

  htmlOut += sorted.map((n, rankIdx) => {
    const pct = ((n.votes / totalVotes) * 100).toFixed(1).replace('.', ',');
    const barW = Math.max(2, Math.round((n.votes / totalVotes) * 100));
    const isLeader = rankIdx === 0;
    const inTopZone = topZone > 0 && rankIdx < topZone;
    const isSelected = isSelectedFn(n.origIdx);

    let badgeHtml = '';
    if (topZone > 0 && inTopZone) {
      badgeHtml = `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-400">🏅 Top ${topZone}</span>`;
    } else if (topZone === 0 && isLeader) {
      badgeHtml = '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-400">👑 #1 Memimpin</span>';
    }

    return `
      <div data-cat="${catIdx}" data-nom="${n.origIdx}" class="nom-pick-row cursor-pointer p-3.5 rounded-2xl bg-white dark:bg-[#0D1020] border ${isSelected ? 'border-purple-500 ring-1 ring-purple-500/40' : (inTopZone ? 'border-amber-500/25 hover:border-purple-400/70' : 'border-slate-200/70 dark:border-slate-800 hover:border-purple-400/70')} transition space-y-2">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-7 h-7 rounded-lg ${isLeader || inTopZone ? 'pw-gradient text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300'} text-xs font-extrabold flex items-center justify-center shrink-0">#${rankIdx + 1}</span>
            <div class="w-8 h-8 rounded-full ${isLeader ? 'bg-sky-400/20 text-sky-400' : 'bg-purple-500/15 text-purple-400'} font-extrabold text-xs flex items-center justify-center shrink-0">
              ${n.abbr}
            </div>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-extrabold text-xs sm:text-sm truncate">${n.name}</span>
                ${badgeHtml}
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${n.sub}</div>
            </div>
          </div>
          <div class="flex items-center gap-2.5 shrink-0">
            <div class="text-right">
              <span class="text-xs font-extrabold text-purple-500">${fmtNum(n.votes)}</span>
              <span class="text-[11px] text-slate-400"> suara</span>
              <span class="ml-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400">${pct}%</span>
            </div>
            <span class="w-4 h-4 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-purple-500 bg-purple-500' : 'border-slate-500'}">
              ${isSelected ? '<span class="w-1.5 h-1.5 rounded-full bg-white"></span>' : ''}
            </span>
          </div>
        </div>
        <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div class="h-full rounded-full pw-gradient transition-all duration-300" style="width:${barW}%"></div>
        </div>
      </div>
    `;
  }).join('');

  return htmlOut;
}

// Shared PWMA User Prediction State & 40-Category Dataset
// Shared PWMA User Prediction State (diisi di Kartu #6 PWMA, ditampilkan di Kartu #5 Klasemen)
window.__pwmaUserState = window.__pwmaUserState || { picks: {}, locked: {}, revealed: false };
window.__pwmaFanVotes = window.__pwmaFanVotes || { userVotes: {}, extraCounts: {}, votingEnded: false };

function getPwmaFanVoteCount(catKey, candName, baseFan) {
  const extra = (window.__pwmaFanVotes.extraCounts[catKey] && window.__pwmaFanVotes.extraCounts[catKey][candName]) || 0;
  return extra;
}

function getPwmaLiveFanScore(catKey, rows, candName) {
  let maxV = 1;
  let targetV = 0;
  rows.forEach(r => {
    const v = getPwmaFanVoteCount(catKey, r.name, r.fan);
    if (v > maxV) maxV = v;
    if (r.name === candName) targetV = v;
  });
  return Math.min(100, (targetV / maxV) * 98);
}

// Shared PWMA 40-Category Dataset & Formulas (0% Juri · 5 Komponen · Min 5%)
// Aturan Kandidat: 10 Kandidat untuk 1 Pemenang (Daesang), 20 Kandidat untuk 10 Pemenang (Bonsang Karya/Visual/Tren), 10 Member untuk Member
const buildPwmaDataset = () => {
  const formulas = {
    lagu: { code: 'F1 · Lagu', dig: 0.50, phys: 0.05, stage: 0.10, fan: 0.10, tiktok: 0.25 },
    album: { code: 'F2 · Album', dig: 0.30, phys: 0.45, stage: 0.10, fan: 0.10, tiktok: 0.05 },
    visual: { code: 'F3 · Stage & Visual', dig: 0.35, phys: 0.05, stage: 0.40, fan: 0.10, tiktok: 0.10 },
    tren: { code: 'F4 · Tren & TikTok', dig: 0.25, phys: 0.05, stage: 0.10, fan: 0.10, tiktok: 0.50 },
    member: { code: 'F5 · Member & Subjektif', dig: 0.10, phys: 0.05, stage: 0.35, fan: 0.30, tiktok: 0.20 },
    fanchoice: { code: 'F6 · Popularitas Data (Otomatis)', dig: 0.00, phys: 0.00, stage: 0.00, fan: 1.00, tiktok: 0.00 },
  };

  const padTo = (baseList, targetCount, extraPool) => {
    const out = [...baseList];
    let idx = 0;
    while (out.length < targetCount && idx < extraPool.length) {
      out.push(extraPool[idx++]);
    }
    return out.slice(0, targetCount);
  };

  const mkMembers = (b = 0) => [
    { abbr: 'CH', name: 'Choi Hyunsuk', sub: 'Leader / Rapper', dig: 90, phys: 87, stage: 96, fan: 93, tiktok: 87 },
    { abbr: 'JH', name: 'Jihoon', sub: 'Vocalist / Dancer', dig: 89, phys: 86, stage: 95, fan: 91, tiktok: 88 },
    { abbr: 'YS', name: 'Yoshi', sub: 'Rapper / Producer', dig: 88, phys: 85, stage: 92, fan: 89, tiktok: 86 },
    { abbr: 'JK', name: 'Junkyu', sub: 'Leader / Vocalist', dig: 94, phys: 91, stage: 92, fan: 96, tiktok: 93 },
    { abbr: 'YJ', name: 'Yoon Jaehyuk', sub: 'Vocalist / Dancer', dig: 85, phys: 82, stage: 89, fan: 85, tiktok: 85 },
    { abbr: 'AS', name: 'Asahi', sub: 'Leader / Producer', dig: 91, phys: 88, stage: 90, fan: 92, tiktok: 90 },
    { abbr: 'DY', name: 'Doyoung', sub: 'Dancer / Vocalist', dig: 87, phys: 84, stage: 94, fan: 87, tiktok: 88 },
    { abbr: 'HR', name: 'Haruto', sub: 'Rapper', dig: 93, phys: 90, stage: 93, fan: 95, tiktok: 94 },
    { abbr: 'PJ', name: 'Park Jeongwoo', sub: 'Main Vocalist', dig: 92, phys: 89, stage: 95, fan: 94, tiktok: 89 },
    { abbr: 'SJ', name: 'So Junghwan', sub: 'Maknae / Dancer', dig: 86, phys: 83, stage: 92, fan: 86, tiktok: 87 },
  ].map((m, i) => i === b ? { ...m, stage: Math.min(99, m.stage + 3), tiktok: Math.min(99, m.tiktok + 2) } : m);

  const songPool = [
    { abbr: 'IF', name: 'TREASURE — IF I', sub: 'Era 2026 · 127,5M views', dig: 96, phys: 93, stage: 92, fan: 97, tiktok: 91 },
    { abbr: 'SH', name: 'TREASURE — SHOCK', sub: 'Comeback Nov 2026 · 113,5M views', dig: 93, phys: 90, stage: 95, fan: 92, tiktok: 88 },
    { abbr: 'JK', name: 'TREASURE — JIKJIN', sub: 'The Second Step · 156,0M views', dig: 97, phys: 94, stage: 91, fan: 90, tiktok: 92 },
    { abbr: 'DR', name: 'TREASURE — DARARI', sub: 'Viral · 91,9M Dance Practice', dig: 92, phys: 89, stage: 86, fan: 89, tiktok: 98 },
    { abbr: 'BY', name: 'TREASURE — BOY', sub: 'Debut Anthem · 130,1M views', dig: 92, phys: 89, stage: 88, fan: 85, tiktok: 84 },
    { abbr: 'IL', name: 'TREASURE — I LOVE YOU', sub: 'The First Step · 122,5M views', dig: 91, phys: 88, stage: 87, fan: 86, tiktok: 83 },
    { abbr: 'HL', name: 'TREASURE — HELLO', sub: 'The Second Step Ch.2 · 104,2M views', dig: 90, phys: 87, stage: 89, fan: 88, tiktok: 87 },
    { abbr: 'BN', name: 'TREASURE — BONA BONA', sub: 'REBOOT · 72,4M views', dig: 89, phys: 91, stage: 92, fan: 87, tiktok: 85 },
    { abbr: 'MM', name: 'TREASURE — MMM', sub: 'The First Step Ch.3 · 69,4M views', dig: 88, phys: 85, stage: 90, fan: 84, tiktok: 84 },
    { abbr: 'YL', name: 'TREASURE — YELLOW', sub: 'Era 2025 · 64,5M views', dig: 87, phys: 84, stage: 87, fan: 84, tiktok: 83 },
    { abbr: 'KK', name: 'TREASURE — KING KONG', sub: '2024 Single · 58,2M views', dig: 86, phys: 84, stage: 90, fan: 85, tiktok: 84 },
    { abbr: 'MV', name: 'TREASURE (T5) — MOVE', sub: 'REBOOT Pre-Release · 85,0M views', dig: 88, phys: 86, stage: 89, fan: 86, tiktok: 86 },
    { abbr: 'MT', name: 'TREASURE — MY TREASURE', sub: '1st Full Album · 61,8M views', dig: 85, phys: 84, stage: 86, fan: 85, tiktok: 82 },
    { abbr: 'LL', name: 'TREASURE — LAST NIGHT', sub: 'Special Single 2024', dig: 84, phys: 83, stage: 85, fan: 84, tiktok: 83 },
    { abbr: 'VK', name: 'TREASURE — VolKno', sub: 'Rap Unit Track', dig: 85, phys: 83, stage: 93, fan: 88, tiktok: 85 },
    { abbr: 'OR', name: 'TREASURE — ORANGE', sub: 'Self-Composed Ballad', dig: 83, phys: 82, stage: 84, fan: 86, tiktok: 81 },
    { abbr: 'UG', name: 'TREASURE — U', sub: 'The Second Step B-Side', dig: 82, phys: 81, stage: 85, fan: 83, tiktok: 80 },
    { abbr: 'RN', name: 'TREASURE — RUN', sub: 'REBOOT B-Side', dig: 81, phys: 82, stage: 84, fan: 82, tiktok: 79 },
    { abbr: 'BL', name: 'TREASURE — BLT', sub: 'The First Step Ch.2', dig: 80, phys: 80, stage: 82, fan: 81, tiktok: 78 },
    { abbr: 'SL', name: 'TREASURE — SLOWMOTION', sub: 'Treasure Effect B-Side', dig: 79, phys: 80, stage: 81, fan: 80, tiktok: 78 },
  ];

  const albumPool = [
    { abbr: '26', name: '2026 Era Project (IF I & SHOCK)', sub: 'Rilisan Era 2026', dig: 96, phys: 95, stage: 94, fan: 96, tiktok: 91 },
    { abbr: 'RB', name: 'REBOOT (2nd Full Album)', sub: '1,71M Penjualan Album', dig: 93, phys: 97, stage: 92, fan: 92, tiktok: 88 },
    { abbr: 'S1', name: 'THE SECOND STEP: CHAPTER ONE', sub: 'JIKJIN & DARARI', dig: 95, phys: 91, stage: 90, fan: 91, tiktok: 95 },
    { abbr: 'S2', name: 'THE SECOND STEP: CHAPTER TWO', sub: 'HELLO & VolKno', dig: 89, phys: 88, stage: 88, fan: 86, tiktok: 86 },
    { abbr: 'FE', name: 'THE FIRST STEP: TREASURE EFFECT', sub: '1st Full Album', dig: 90, phys: 86, stage: 86, fan: 84, tiktok: 84 },
    { abbr: 'C1', name: 'THE FIRST STEP: CHAPTER ONE', sub: 'Debut Single Album', dig: 88, phys: 85, stage: 85, fan: 83, tiktok: 82 },
    { abbr: 'C2', name: 'THE FIRST STEP: CHAPTER TWO', sub: 'I LOVE YOU Single Album', dig: 87, phys: 84, stage: 84, fan: 82, tiktok: 81 },
    { abbr: 'C3', name: 'THE FIRST STEP: CHAPTER THREE', sub: 'MMM Single Album', dig: 86, phys: 83, stage: 85, fan: 81, tiktok: 80 },
    { abbr: 'PL', name: 'PLEASURE (Special Mini Album)', sub: 'YELLOW Era 2025', dig: 85, phys: 86, stage: 86, fan: 84, tiktok: 82 },
    { abbr: 'JP', name: 'REBOOT (JP Special Selection)', sub: 'Japan Release Album', dig: 84, phys: 85, stage: 84, fan: 82, tiktok: 80 },
    { abbr: 'J1', name: 'THE FIRST STEP: TREASURE EFFECT (JP)', sub: 'Japan Debut Album', dig: 83, phys: 84, stage: 82, fan: 80, tiktok: 79 },
    { abbr: 'J2', name: 'THE SECOND STEP: CH.1 (JP)', sub: 'Japan Mini Album', dig: 82, phys: 83, stage: 82, fan: 80, tiktok: 79 },
    { abbr: 'J3', name: 'THE SECOND STEP: CH.2 (JP)', sub: 'Japan Mini Album', dig: 81, phys: 82, stage: 81, fan: 79, tiktok: 78 },
    { abbr: 'LV', name: 'PULSE ON Tour Live Album', sub: 'Live Concert Recording', dig: 80, phys: 81, stage: 88, fan: 81, tiktok: 78 },
    { abbr: 'T5', name: 'T5 — MOVE (Unit Digital Single)', sub: 'Sub-Unit Project', dig: 83, phys: 80, stage: 84, fan: 82, tiktok: 82 },
    { abbr: 'KK', name: 'KING KONG (Digital Single)', sub: '2024 Single Release', dig: 84, phys: 80, stage: 85, fan: 83, tiktok: 81 },
    { abbr: 'LN', name: 'LAST NIGHT (Special Single)', sub: 'Winter Single Release', dig: 82, phys: 80, stage: 83, fan: 82, tiktok: 80 },
    { abbr: 'HT', name: 'HERE I STAND (JP Single)', sub: 'Anime OST Single', dig: 81, phys: 82, stage: 80, fan: 80, tiktok: 79 },
    { abbr: 'BT', name: 'BEAUTIFUL (JP Single)', sub: 'Black Clover ED', dig: 80, phys: 81, stage: 80, fan: 79, tiktok: 78 },
    { abbr: 'DV', name: 'REBOOT Tour Seoul DVD/Kit', sub: 'Concert Physical Release', dig: 78, phys: 83, stage: 86, fan: 80, tiktok: 77 },
  ];

  const stagePool = [
    { abbr: 'MM', name: 'MAMA 2026 — BACK TO THE REAL', sub: 'Kyocera Dome · 5,62M views', dig: 95, phys: 92, stage: 99, fan: 98, tiktok: 92 },
    { abbr: 'KG', name: 'KGMA 2026 — Grand Medley', sub: '4 Trofi Penghargaan', dig: 90, phys: 87, stage: 95, fan: 92, tiktok: 86 },
    { abbr: 'PL', name: 'PULSE ON Tour — Encore Stage', sub: 'Live Band Stage', dig: 88, phys: 85, stage: 94, fan: 89, tiktok: 85 },
    { abbr: 'SB', name: 'SBS Gayo Daejeon Special Stage', sub: 'Year-End Medley', dig: 87, phys: 84, stage: 92, fan: 86, tiktok: 84 },
    { abbr: 'RB', name: 'REBOOT Tour — BONA BONA Live', sub: 'Arena Concert Stage', dig: 86, phys: 83, stage: 91, fan: 84, tiktok: 82 },
    { abbr: 'GD', name: 'Golden Disc Awards — JIKJIN Live', sub: 'Awards Band Ver.', dig: 87, phys: 84, stage: 91, fan: 85, tiktok: 83 },
    { abbr: 'MC', name: 'M Countdown — IF I Comeback', sub: 'Music Show Encore', dig: 88, phys: 85, stage: 90, fan: 87, tiktok: 84 },
    { abbr: 'IN', name: 'Inkigayo — SHOCK Stage', sub: 'Comeback Stage Nov 2026', dig: 86, phys: 84, stage: 91, fan: 86, tiktok: 83 },
    { abbr: 'SM', name: 'Summer Sonic Tokyo Stage', sub: 'Festival Live Band', dig: 85, phys: 82, stage: 92, fan: 84, tiktok: 82 },
    { abbr: 'TM', name: 'The Fact Music Awards Stage', sub: 'Medley Performance', dig: 84, phys: 82, stage: 90, fan: 83, tiktok: 81 },
    { abbr: 'KY', name: 'Kyocera Dome Tour Finale', sub: 'Japan Dome Concert', dig: 85, phys: 84, stage: 93, fan: 86, tiktok: 82 },
    { abbr: 'JK', name: 'JIKJIN First Win Encore', sub: 'Show Champion Live', dig: 84, phys: 82, stage: 89, fan: 85, tiktok: 81 },
    { abbr: 'HL', name: 'HELLO Tour Seoul Opening', sub: 'KSPO Dome Stage', dig: 83, phys: 81, stage: 89, fan: 84, tiktok: 80 },
    { abbr: 'VK', name: 'VolKno Live Band Ver.', sub: 'Concert Unit Stage', dig: 84, phys: 81, stage: 92, fan: 86, tiktok: 83 },
    { abbr: 'DR', name: 'DARARI (Rock Remix) Live', sub: 'Concert Encore Stage', dig: 85, phys: 82, stage: 90, fan: 87, tiktok: 85 },
    { abbr: 'BY', name: 'BOY Debut Showcase Stage', sub: 'Debut Live', dig: 82, phys: 80, stage: 87, fan: 82, tiktok: 79 },
    { abbr: 'KK', name: 'KING KONG M Countdown Stage', sub: 'Live Choreography', dig: 83, phys: 80, stage: 89, fan: 83, tiktok: 80 },
    { abbr: 'MV', name: 'T5 — MOVE Music Core Stage', sub: 'Unit Live Stage', dig: 82, phys: 80, stage: 88, fan: 82, tiktok: 81 },
    { abbr: 'MB', name: 'Music Bank — IF I Live', sub: 'Broadcast Stage', dig: 84, phys: 81, stage: 88, fan: 84, tiktok: 81 },
    { abbr: 'ID', name: 'Jakarta Arena Tour Stage', sub: 'SEA Tour Highlight', dig: 83, phys: 81, stage: 91, fan: 88, tiktok: 84 },
  ];

  const viralPool = [
    { abbr: 'DR', name: 'DARARI (Remix Challenge)', sub: '2,48M video TikTok', dig: 94, phys: 91, stage: 88, fan: 96, tiktok: 99 },
    { abbr: 'IF', name: 'IF I (Chorus Point Dance)', sub: '642K video TikTok', dig: 95, phys: 92, stage: 90, fan: 93, tiktok: 94 },
    { abbr: 'JK', name: 'JIKJIN (Drift Edit)', sub: '1,12M video TikTok', dig: 96, phys: 93, stage: 89, fan: 88, tiktok: 92 },
    { abbr: 'SH', name: 'SHOCK (Beat Drop Trend)', sub: '418K video TikTok', dig: 92, phys: 89, stage: 93, fan: 89, tiktok: 90 },
    { abbr: 'MV', name: 'MOVE (T5 Challenge)', sub: '85,0M views', dig: 90, phys: 87, stage: 87, fan: 85, tiktok: 88 },
    { abbr: 'HL', name: 'HELLO (Retro Dance Cut)', sub: '390K video TikTok', dig: 89, phys: 86, stage: 86, fan: 84, tiktok: 87 },
    { abbr: 'BN', name: 'BONA BONA (Marching Beat)', sub: '310K video TikTok', dig: 88, phys: 85, stage: 88, fan: 83, tiktok: 86 },
    { abbr: 'VK', name: 'VolKno (Rap Edit Sound)', sub: '275K video TikTok', dig: 87, phys: 84, stage: 90, fan: 85, tiktok: 85 },
    { abbr: 'IL', name: 'I LOVE YOU (Sped Up)', sub: '240K video TikTok', dig: 86, phys: 83, stage: 84, fan: 82, tiktok: 84 },
    { abbr: 'BY', name: 'BOY (Debut Throwback)', sub: '215K video TikTok', dig: 86, phys: 83, stage: 84, fan: 81, tiktok: 83 },
  ];

  const mkList = (primary, fallback, count) => padTo(primary, count, fallback);

  const data = {
    daesang: [
      { subg: 'Karya Musik', fKey: 'lagu', title: '1. Song of the Year', topZone: 1, rows: mkList(songPool.slice(0, 10), songPool, 10) },
      { subg: 'Karya Musik', fKey: 'album', title: '2. Album of the Year', topZone: 1, rows: mkList(albumPool.slice(0, 10), albumPool, 10) },
      { subg: 'Karya Musik', fKey: 'lagu', title: '3. B-Side of the Year', topZone: 1, rows: mkList(songPool.slice(3, 13), songPool, 10) },
      { subg: 'Karya Musik', fKey: 'lagu', title: '4. Vocal Song of the Year', topZone: 1, rows: mkList([songPool[0], songPool[15], songPool[9], songPool[12], songPool[13], ...songPool], songPool, 10) },
      { subg: 'Karya Musik', fKey: 'lagu', title: '5. Hip-Hop of the Year', topZone: 1, rows: mkList([songPool[14], songPool[8], songPool[10], songPool[2], songPool[1], ...songPool], songPool, 10) },
      { subg: 'Visual & Penampilan', fKey: 'member', title: '6. Era / Concept of the Year', topZone: 1, rows: mkList(songPool.slice(0, 10), songPool, 10) },
      { subg: 'Visual & Penampilan', fKey: 'visual', title: '7. MV of the Year', topZone: 1, rows: mkList(songPool.slice(0, 10), songPool, 10) },
      { subg: 'Visual & Penampilan', fKey: 'visual', title: '8. Performance of the Year', topZone: 1, rows: mkList(stagePool.slice(0, 10), stagePool, 10) },
      { subg: 'Visual & Penampilan', fKey: 'visual', title: '9. Dance Performance of the Year', topZone: 1, rows: mkList(songPool.slice(0, 10), songPool, 10) },
      { subg: 'Visual & Penampilan', fKey: 'visual', title: '10. Dance Practice of the Year', topZone: 1, rows: mkList(songPool.slice(0, 10), songPool, 10) },
      { subg: 'Tren & Sosmed', fKey: 'tren', title: '11. Trend / Viral of the Year', topZone: 1, rows: mkList(viralPool, songPool, 10) },
      { subg: 'Tren & Sosmed', fKey: 'tren', title: '12. Sound TikTok of the Year', topZone: 1, rows: mkList(viralPool, songPool, 10) },
      { subg: 'Individu Member', fKey: 'member', title: '13. Vocalist of the Year', topZone: 1, rows: mkMembers(8) },
      { subg: 'Individu Member', fKey: 'member', title: '14. Rapper of the Year', topZone: 1, rows: mkMembers(7) },
      { subg: 'Individu Member', fKey: 'member', title: '15. Dancer of the Year', topZone: 1, rows: mkMembers(1) },
      { subg: 'Individu Member', fKey: 'member', title: '16. Stage Presence of the Year', topZone: 1, rows: mkMembers(0) },
      { subg: 'Individu Member', fKey: 'member', title: '17. Visual Icon of the Year', topZone: 1, rows: mkMembers(3) },
      { subg: 'Individu Member', fKey: 'member', title: '18. Scene Stealer of the Year', topZone: 1, rows: mkMembers(5) },
      { subg: 'Individu Member', fKey: 'member', title: '19. All-Rounder of the Year', topZone: 1, rows: mkMembers(1) },
      { subg: 'Individu Member', fKey: 'member', title: '20. Member of the Year', topZone: 1, rows: mkMembers(3) },
    ],
    bonsang: [
      { subg: 'Karya Musik', fKey: 'lagu', title: '1. Best Song', topZone: 10, rows: mkList(songPool, songPool, 20) },
      { subg: 'Karya Musik', fKey: 'album', title: '2. Best Album', topZone: 10, rows: mkList(albumPool, albumPool, 20) },
      { subg: 'Karya Musik', fKey: 'lagu', title: '3. Best B-Side Track', topZone: 10, rows: mkList([...songPool.slice(3), ...songPool.slice(0, 3)], songPool, 20) },
      { subg: 'Karya Musik', fKey: 'lagu', title: '4. Best Vocal Song', topZone: 10, rows: mkList([songPool[0], songPool[15], songPool[9], ...songPool], songPool, 20) },
      { subg: 'Karya Musik', fKey: 'lagu', title: '5. Best Rap / Hip-Hop', topZone: 10, rows: mkList([songPool[14], songPool[8], songPool[10], ...songPool], songPool, 20) },
      { subg: 'Visual & Penampilan', fKey: 'member', title: '6. Best Visual / Concept', topZone: 10, rows: mkList(songPool, songPool, 20) },
      { subg: 'Visual & Penampilan', fKey: 'visual', title: '7. Best MV', topZone: 10, rows: mkList(songPool, songPool, 20) },
      { subg: 'Visual & Penampilan', fKey: 'visual', title: '8. Best Live Performance', topZone: 10, rows: mkList(stagePool, stagePool, 20) },
      { subg: 'Visual & Penampilan', fKey: 'visual', title: '9. Best Dance Performance', topZone: 10, rows: mkList(songPool, songPool, 20) },
      { subg: 'Visual & Penampilan', fKey: 'visual', title: '10. Best Dance Practice', topZone: 10, rows: mkList(songPool, songPool, 20) },
      { subg: 'Tren & Sosmed', fKey: 'tren', title: '11. Best Trend / Viral', topZone: 10, rows: mkList(viralPool, songPool, 20) },
      { subg: 'Tren & Sosmed', fKey: 'tren', title: '12. Best Sound TikTok', topZone: 10, rows: mkList(viralPool, songPool, 20) },
      { subg: 'Individu Member', fKey: 'member', title: '13. Best Vocalist', topZone: 3, rows: mkMembers(8) },
      { subg: 'Individu Member', fKey: 'member', title: '14. Best Rapper', topZone: 3, rows: mkMembers(7) },
      { subg: 'Individu Member', fKey: 'member', title: '15. Best Dancer', topZone: 3, rows: mkMembers(1) },
      { subg: 'Individu Member', fKey: 'member', title: '16. Best Stage Presence', topZone: 3, rows: mkMembers(0) },
      { subg: 'Individu Member', fKey: 'member', title: '17. Best Visual / Center (Member)', topZone: 3, rows: mkMembers(3) },
      { subg: 'Individu Member', fKey: 'member', title: '18. Best Scene Stealer', topZone: 3, rows: mkMembers(5) },
      { subg: 'Individu Member', fKey: 'member', title: '19. Best All-Rounder', topZone: 3, rows: mkMembers(1) },
      { subg: 'Individu Member', fKey: 'member', title: '20. Best Member', topZone: 3, rows: mkMembers(3) },
    ],
  };
  data.fandaesang = data.daesang.map(c => ({ ...c, fKey: 'fanchoice' }));
  data.fanbonsang = data.bonsang.map(c => ({ ...c, fKey: 'fanchoice' }));
  return { formulas, data };
};

function closeEntityDetailModal() {
  const m = document.getElementById('entityDetailModal');
  if (m) m.classList.add('hidden');
}

function openSongDetailModal(songId) {
  const s = TREASURE_SONGS.find(x => x.id === songId);
  if (!s) return;
  const modal = document.getElementById('entityDetailModal');
  const badge = document.getElementById('edModalBadge');
  const title = document.getElementById('edModalTitle');
  const sub = document.getElementById('edModalSub');
  const body = document.getElementById('edModalBody');
  if (!modal || !body) return;

  const totalVal = s.ytViews;
  const dailyVal = s.ytDaily;
  const step = totalVal >= 200000000 ? 250000000 : (totalVal >= 150000000 ? 200000000 : (totalVal >= 100000000 ? 150000000 : (Math.ceil((totalVal + 1) / 25000000) * 25000000)));
  const prevStep = step === 250000000 ? 200000000 : (step === 200000000 ? 150000000 : (step === 150000000 ? 100000000 : Math.max(0, step - 25000000)));
  const progPct = Math.max(5, Math.min(99, Math.round(((totalVal - prevStep) / Math.max(1, step - prevStep)) * 100)));
  const remain = Math.max(100000, step - totalVal);
  const estDays = Math.ceil(remain / dailyVal);
  const estText = estDays > 3650 ? '>10 tahun' : (estDays > 365 ? `~${(estDays / 365).toFixed(1)} tahun` : `~${estDays} hari`);
  const likeRatio = ((s.ytLikes / s.ytViews) * 100).toFixed(2);
  const ytSearchUrl = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(s.title);

  badge.textContent = `${s.type} · ${s.isTitle ? 'TITLE TRACK' : 'B-SIDE / UNIT'}`;
  title.textContent = s.shortTitle;
  sub.textContent = `TREASURE · ${s.era} · Rilis ${s.releaseDate}`;

  body.innerHTML = `
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      <div class="p-3 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800">
        <div class="text-[10px] text-slate-400">Total Views YouTube</div>
        <div class="text-sm font-extrabold font-mono mt-0.5">${fmtNum(s.ytViews)}</div>
      </div>
      <div class="p-3 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800">
        <div class="text-[10px] text-slate-400">Rata-rata Harian</div>
        <div class="text-sm font-extrabold font-mono text-emerald-500 mt-0.5">+${fmtNum(s.ytDaily)}</div>
      </div>
      <div class="p-3 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800">
        <div class="text-[10px] text-slate-400">Lonjakan Mingguan</div>
        <div class="text-sm font-extrabold font-mono text-purple-400 mt-0.5">${s.weeklyGain}</div>
      </div>
      <div class="p-3 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800">
        <div class="text-[10px] text-slate-400">Total Likes</div>
        <div class="text-sm font-extrabold font-mono mt-0.5">${fmtNum(s.ytLikes)}</div>
        <div class="text-[10px] text-slate-400">${likeRatio}% rasio likes</div>
      </div>
    </div>

    <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-2">
      <div class="flex items-center justify-between text-xs font-bold">
        <span>🎯 Milestone Berikutnya: ${fmtNum(step)} views</span>
        <span class="text-purple-400">${progPct}%</span>
      </div>
      <div class="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div class="h-full pw-gradient rounded-full" style="width:${progPct}%"></div>
      </div>
      <div class="flex items-center justify-between text-[11px] text-slate-400">
        <span>Kurang ${fmtNum(remain)} views lagi</span>
        <span>Estimasi tercapai: ${estText}</span>
      </div>
    </div>

    <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-4">
      <div>
        <div class="font-bold text-xs">📊 Tren Performa 7 Hari Terakhir</div>
        <div class="text-[11px] text-slate-400 mt-0.5">Status: <span class="font-bold ${s.trend === 'rising' ? 'text-emerald-400' : 'text-amber-400'}">${s.trend === 'rising' ? 'Rising (Naik)' : 'Steady (Stabil)'}</span></div>
      </div>
      <div>${buildMiniBars(s.bars, s.trend)}</div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
      <span class="text-[11px] text-slate-400">Judul resmi: ${s.title}</span>
      <a href="${ytSearchUrl}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl pw-gradient text-white text-xs font-bold shadow-sm hover:opacity-95">▶ Buka di YouTube ↗</a>
    </div>
  `;

  modal.classList.remove('hidden');
}

function openMemberDetailModal(memberIdx) {
  const m = TREASURE_MEMBERS[memberIdx];
  if (!m) return;
  const modal = document.getElementById('entityDetailModal');
  const badge = document.getElementById('edModalBadge');
  const title = document.getElementById('edModalTitle');
  const sub = document.getElementById('edModalSub');
  const body = document.getElementById('edModalBody');
  if (!modal || !body) return;

  const { data } = buildPwmaDataset();
  const norm = (str) => str.toLowerCase().replace(/[-\s]/g, '');
  const mNorm = norm(m.name);
  const memberPool = data.daesang[12].rows;
  const pwmaProfile = memberPool.find(r => norm(r.name) === mNorm) || memberPool[memberIdx] || memberPool[0];

  const memberCats = data.daesang.filter(c => c.subg === 'Individu Member').map(c => c.title);

  badge.textContent = `💎 TREASURE MEMBER · ${m.badge}`;
  title.textContent = m.name;
  sub.textContent = `${m.full} · ${m.role} · 🎂 ${m.born}`;

  const metrics = [
    { label: 'Stage Presence', val: pwmaProfile.stage, color: 'bg-purple-500' },
    { label: 'Popularitas Data (Otomatis)', val: pwmaProfile.fan, color: 'bg-amber-400' },
    { label: 'Digital Impact', val: pwmaProfile.dig, color: 'bg-sky-500' },
    { label: 'TikTok & Viral', val: pwmaProfile.tiktok, color: 'bg-pink-500' },
    { label: 'Kontribusi Album', val: pwmaProfile.phys, color: 'bg-emerald-500' },
  ];

  body.innerHTML = `
    <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-2.5">
      <div class="font-bold text-xs">📊 Indeks Performa PWMA 2027 (Skala 0–100)</div>
      <div class="space-y-2">
        ${metrics.map(mt => `
          <div class="space-y-1">
            <div class="flex justify-between text-[11px]">
              <span class="text-slate-500 dark:text-slate-300 font-semibold">${mt.label}</span>
              <span class="font-mono font-extrabold">${mt.val}/100</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div class="h-full ${mt.color} rounded-full" style="width:${mt.val}%"></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-2">
      <div class="font-bold text-xs">🏆 Nominasi Kategori Individu PWMA 2027 (${memberCats.length} Kategori)</div>
      <div class="flex flex-wrap gap-1.5">
        ${memberCats.map(ct => `<span class="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-400">${ct}</span>`).join('')}
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
      <button id="memberModalGoFull" type="button" class="px-3.5 py-2 rounded-xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-purple-400">💎 Halaman Lengkap 10 Member →</button>
      <button id="memberModalGoPwma" type="button" class="px-4 py-2 rounded-xl pw-gradient text-white text-xs font-bold shadow-sm hover:opacity-95">👑 Prediksi ${m.name} di PWMA 2027 →</button>
    </div>
  `;

  document.getElementById('memberModalGoFull').onclick = () => {
    closeEntityDetailModal();
    openFandomCardPage('members');
  };
  document.getElementById('memberModalGoPwma').onclick = () => {
    closeEntityDetailModal();
    openFandomCardPage('pwma');
  };

  modal.classList.remove('hidden');
}

function openFandomCardPage(key, targetContainer) {
  const titles = {
    weekly: '🗳️ Polling Fandom Mingguan (100% Suara Fans)',
    monthly: '📅 Polling Fandom Bulanan (100% Suara Fans)',
    yearly: '🏆 Polling Fandom Tahunan 2027 (40 Kategori)',
    fanvote: '🗳️ Fan Voting PWMA 2027 (Fan Daesang & Fan Bonsang)',
    predict: '📈 Road to PWMA 2027 (Skor Otomatis)',
    standings: '📊 Klasemen PWMA 2027 (Peringkat User)',
    pwma: '👑 PulseWave Music Awards 2027 (Prediksi Murni)',
    albumReview: '📝 Ulasan & Rating Album Komunitas',
    tiktok: '🎵 TikTok Fandom & Trend Viral',
    familyTree: '🧬 Pohon Silsilah & Hubungan Antar Grup',
    wrapped: '✨ PulseWave Wrapped Teume (Kartu PNG)',
    history: '💎 Profil & Sejarah Lengkap TREASURE',
    members: '💎 Halaman Lengkap 10 Member TREASURE',
    discography: '💿 Peta Katalog Diskografi TREASURE',
    varietyArchive: '🎬 Arsip Lengkap Konten Variety & Drama TREASURE',
    pcBinder: '🃏 Koleksi Photocard Virtual (PC Binder)',
    fanchant: '📣 Papan Fanchant & Mode Latihan (47 Lagu)',
    worldCup: '🏆 Bracket Turnamen Lagu (Song World Cup)',
    lineDistribution: '📊 Line Distribution Visualizer (51 Lagu)',
    eraTimeline: '🎨 Timeline Era & On This Day',
    globalCatalogue: '🔍 Katalog Pencarian Terpadu (EN + Hangul)',
  };

  const exploreKeys = ['discography', 'varietyArchive', 'pcBinder', 'fanchant', 'worldCup', 'lineDistribution', 'eraTimeline', 'globalCatalogue'];
  const retPage = exploreKeys.includes(key) ? 'eksplorasi' : 'fandom';
  const retLabel = exploreKeys.includes(key) ? 'Katalog' : 'PWMA';

  const runRenderer = (container) => {
    // =====================================================
    // FANDOM: POLLING MINGGUAN, BULANAN & TAHUNAN 2027
    // =====================================================
    if (key === 'weekly' || key === 'monthly' || key === 'yearly') {
      const isWeekly = key === 'weekly';
      const isMonthly = key === 'monthly';
      const isYearly = key === 'yearly';
      const storageKey = 'pw_fandom_poll_' + key;
      let savedVotes = {};
      try { savedVotes = JSON.parse(safeGet(storageKey, '{}') || '{}'); } catch (e) {}

      const pwmaSet = buildPwmaDataset();
      const baseCats = [
        {
          title: '1. Best Song (TREASURE)',
          topZone: 0,
          nominees: [
            { abbr: 'IF', name: "IF I", sub: '4th Mini Album [NEW WAV] · 2026', votes: 0 },
            { abbr: 'SH', name: "SHOCK", sub: 'Digital Single [SHOCK] · 2026', votes: 0 },
            { abbr: 'PR', name: "PARADISE", sub: '3rd Mini Album [LOVE PULSE] · 2025', votes: 0 },
            { abbr: 'YL', name: "YELLOW", sub: 'Special Mini Album [PLEASURE] · 2025', votes: 0 },
            { abbr: 'JK', name: "직진 (JIKJIN)", sub: 'THE SECOND STEP : CHAPTER ONE · 2022', votes: 0 },
            { abbr: 'DR', name: "다라리 (DARARI)", sub: 'THE SECOND STEP : CHAPTER ONE · 2022', votes: 0 },
          ]
        },
        {
          title: '2. Best Music Video',
          topZone: 0,
          nominees: [
            { abbr: 'JK', name: "직진 (JIKJIN) M/V", sub: '156,1M+ Views · Sutradara Lee Sang-yoon', votes: 0 },
            { abbr: 'BY', name: "BOY M/V", sub: '130,1M+ Views · Debut Single 2020', votes: 0 },
            { abbr: 'IF', name: "IF I M/V", sub: '127,5M+ Views · Era 2026', votes: 0 },
            { abbr: 'SH', name: "SHOCK M/V", sub: '113,5M+ Views · 9-Member Comeback', votes: 0 },
            { abbr: 'YL', name: "YELLOW M/V", sub: '83,4M+ Views · Pleasure 2025', votes: 0 },
            { abbr: 'PR', name: "PARADISE M/V", sub: '78,4M+ Views · Love Pulse 2025', votes: 0 },
          ]
        },
        {
          title: '3. Best Dance Performance / Stage',
          topZone: 0,
          nominees: [
            { abbr: 'MA', name: "MAMA Awards 2026 — BACK TO THE REAL", sub: 'Kyocera Dome Osaka · Live Band', votes: 0 },
            { abbr: 'KG', name: "KGMA 2026 — Grand Medley", sub: 'Inspire Arena Incheon · 2026', votes: 0 },
            { abbr: 'PR', name: "PARADISE (Performance Video)", sub: '29,5M+ Views · 2025', votes: 0 },
            { abbr: 'MV', name: "MOVE (TREASURE T5)", sub: 'Unit Performance · 2023', votes: 0 },
          ]
        },
        {
          title: '4. Best Dance Practice / Choreography',
          topZone: 0,
          nominees: [
            { abbr: 'DR', name: "다라리 (DARARI) Dance Practice", sub: '92,1M+ Views · Rekor Dance Practice', votes: 0 },
            { abbr: 'ZM', name: "ZOOM ZOOM Dance Practice", sub: '31,4M+ Views · 2026', votes: 0 },
            { abbr: 'SR', name: "사르르 (SARURU) Dance Practice", sub: '22,8M+ Views · 2025', votes: 0 },
            { abbr: 'EV', name: "EVERYTHING Dance Practice", sub: '17,4M+ Views · 2025', votes: 0 },
          ]
        }
      ];

      const categories = isYearly
        ? [...pwmaSet.data.daesang, ...pwmaSet.data.bonsang].map((c, idx) => ({
            title: (idx < 20 ? '[Daesang] ' : '[Bonsang] ') + c.title,
            topZone: idx < 20 ? 0 : (c.topZone || 3),
            nominees: c.rows.slice(0, 10).map(r => ({
              abbr: r.abbr,
              name: r.name,
              sub: r.sub,
              votes: 0
            }))
          }))
        : baseCats;

      let activeCat = 0;
      let pendingNom = savedVotes[0] !== undefined ? savedVotes[0] : null;

      function renderPollPage() {
        const cat = categories[activeCat];
        const sb = window.KPULSE_SUPABASE && window.KPULSE_SUPABASE.state;
        const pollScope = 'fandom_' + key;
        const catKey = 'cat_' + activeCat;
        const remoteMap = (sb && sb.connected && sb.pollCounts[pollScope + '::' + catKey]) || {};
        const liveNominees = cat.nominees.map((n, idx) => {
          const remoteVal = remoteMap[n.name] || 0;
          const localVal = (sb && sb.connected) ? remoteVal : (savedVotes[activeCat] === idx ? 1 : 0);
          return { ...n, votes: (n.votes || 0) + localVal };
        });
        const confirmedIdx = savedVotes[activeCat];
        const totalDone = Object.keys(savedVotes).length;
        const badgeText = isWeekly ? 'Reset Tiap Minggu 23.59 WIB' : (isMonthly ? 'Tutup Akhir Bulan 23.59 WIB' : 'Tutup 31 Des 2027 23.59 WIB');

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500">100% Suara Komunitas</span>
                  <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400">⏳ ${badgeText}</span>
                </div>
                <h1 class="text-xl sm:text-2xl font-extrabold mt-2">${titles[key]}</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Pilih kandidat favoritmu lalu tekan <strong>Konfirmasi Pilihan</strong>. Peringkat terurut otomatis berdasarkan total suara fans.
                </p>
              </div>
              <div class="px-3.5 py-2 rounded-2xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-right">
                <div class="text-[10px] text-slate-400 font-bold uppercase">Progres Voting Kamu</div>
                <div class="text-sm font-extrabold text-purple-500">${totalDone} / ${categories.length} Kategori</div>
              </div>
            </div>

            <div class="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              ${categories.map((c, idx) => {
                const isAct = idx === activeCat;
                const isVoted = savedVotes[idx] !== undefined;
                return `<button type="button" data-pcat="${idx}" class="poll-cat-tab px-3 py-1.5 rounded-xl text-[11px] font-bold transition ${isAct ? 'pw-gradient text-white shadow-sm' : (isVoted ? 'bg-emerald-500/15 text-emerald-500' : 'text-slate-500 hover:bg-white dark:hover:bg-slate-900')}">${isVoted ? '✓ ' : ''}${c.title}</button>`;
              }).join('')}
            </div>

            <div class="space-y-2.5">
              ${renderRankedNomineesHtml(activeCat, liveNominees, pendingNom, key, cat.topZone)}
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-800">
              <div class="text-xs text-slate-500 dark:text-slate-400">
                ${confirmedIdx !== undefined ? `✓ Pilihan tersimpan: <strong class="text-emerald-500">${cat.nominees[confirmedIdx].name}</strong>` : 'Klik salah satu kandidat di atas untuk memilih.'}
              </div>
              <div class="flex items-center gap-2">
                ${confirmedIdx !== undefined ? `<button type="button" id="pollClearBtn" class="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:border-rose-400 text-slate-500">Batalkan Suara</button>` : ''}
                <button type="button" id="pollConfirmBtn" class="px-4 py-2 rounded-xl text-xs font-extrabold pw-gradient text-white shadow-sm hover:opacity-95 transition">
                  ${confirmedIdx !== undefined ? '✓ Perbarui Pilihan' : '✓ Konfirmasi Pilihan'}
                </button>
              </div>
            </div>
          </section>
        `;

        container.querySelectorAll('.poll-cat-tab').forEach(btn => {
          btn.onclick = () => {
            activeCat = Number(btn.dataset.pcat);
            pendingNom = savedVotes[activeCat] !== undefined ? savedVotes[activeCat] : null;
            renderPollPage();
          };
        });
        container.querySelectorAll('.nom-pick-row').forEach(row => {
          row.onclick = () => {
            pendingNom = Number(row.dataset.nom);
            renderPollPage();
          };
        });
        const confirmBtn = document.getElementById('pollConfirmBtn');
        if (confirmBtn) {
          confirmBtn.onclick = () => {
            if (pendingNom === null || pendingNom === undefined) {
              showToast('Pilih kandidat terlebih dahulu!');
              return;
            }
            savedVotes[activeCat] = pendingNom;
            safeSet(storageKey, JSON.stringify(savedVotes));
            if (window.KPULSE_SUPABASE) {
              window.KPULSE_SUPABASE.castPollVote('fandom_' + key, 'cat_' + activeCat, cat.nominees[pendingNom].name);
            }
            showToast('Suara berhasil dikonfirmasi live untuk ' + cat.nominees[pendingNom].name + '!');
            renderPollPage();
          };
        }
        const clearBtn = document.getElementById('pollClearBtn');
        if (clearBtn) {
          clearBtn.onclick = () => {
            delete savedVotes[activeCat];
            pendingNom = null;
            safeSet(storageKey, JSON.stringify(savedVotes));
            if (window.KPULSE_SUPABASE) {
              window.KPULSE_SUPABASE.deletePollVote('fandom_' + key, 'cat_' + activeCat);
            }
            showToast('Pilihan pada kategori ini dihapus.');
            renderPollPage();
          };
        }
      }
      renderPollPage();
      return;
    }

    // =====================================================
    // FANDOM: FAN VOTING PWMA 2027 (TERPISAH)
    // =====================================================
    if (key === 'fanvote') {
      const { data } = buildPwmaDataset();
      let grp = 'fandaesang';
      let catIdx = 0;

      function renderFanVote() {
        const list = data[grp] || [];
        const cat = list[catIdx] || list[0];
        const catKey = grp + '_' + catIdx;
        const pickedName = window.__pwmaFanVotes.userVotes[catKey];
        const ended = window.__pwmaFanVotes.votingEnded;

        const ranked = cat.rows.map(r => {
          const votes = getPwmaFanVoteCount(catKey, r.name, r.fan);
          return { ...r, votes };
        }).sort((a, b) => b.votes - a.votes);
        const totalV = ranked.reduce((s, r) => s + r.votes, 0) || 1;

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-emerald-500/40 shadow-sm space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">100% Fan Voting · Terpisah</span>
                  <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full ${ended ? 'bg-rose-500/15 text-rose-400' : 'bg-amber-500/15 text-amber-400'}">
                    ${ended ? '🔒 Voting Selesai · Skor Terbuka' : '🙈 Blind Vote Aktif (Skor Terbuka Setelah Voting Selesai)'}
                  </span>
                </div>
                <h1 class="text-xl sm:text-2xl font-extrabold mt-2">🗳️ Fan Voting PWMA 2027</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Isi suaramu untuk 20 kategori Fan Daesang &amp; 20 kategori Fan Bonsang. Selama periode voting berlangsung, persentase suara disembunyikan (Blind Vote) agar voting adil.
                </p>
              </div>
              <button type="button" id="fvToggleEndBtn" class="px-3.5 py-2 rounded-xl text-xs font-bold border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition">
                ${ended ? '↺ Buka Kembali Periode Voting' : '⏱ Simulasikan Voting Selesai'}
              </button>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex gap-2">
                <button type="button" data-fvgrp="fandaesang" class="fv-grp-btn px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${grp === 'fandaesang' ? 'pw-gradient text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">👑 Fan Daesang (20)</button>
                <button type="button" data-fvgrp="fanbonsang" class="fv-grp-btn px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${grp === 'fanbonsang' ? 'pw-gradient text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">🏅 Fan Bonsang (20)</button>
              </div>
              <span class="text-xs font-bold text-slate-400">Suara Terkirim: ${Object.keys(window.__pwmaFanVotes.userVotes).length} / 40 Kategori</span>
            </div>

            <div class="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1.5 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              ${list.map((c, idx) => {
                const isAct = idx === catIdx;
                const hasVote = !!window.__pwmaFanVotes.userVotes[grp + '_' + idx];
                return `<button type="button" data-fvcat="${idx}" class="fv-cat-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${isAct ? 'bg-emerald-500 text-white' : (hasVote ? 'bg-emerald-500/15 text-emerald-400' : 'text-slate-500 hover:bg-white dark:hover:bg-slate-900')}">${hasVote ? '✓ ' : ''}${c.title}</button>`;
              }).join('')}
            </div>

            <div class="space-y-2">
              ${ranked.map((r, idx) => {
                const isPicked = pickedName === r.name;
                const pct = ((r.votes / totalV) * 100).toFixed(1).replace('.', ',');
                return `
                  <div class="p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border ${isPicked ? 'border-emerald-500 ring-1 ring-emerald-500/40' : 'border-slate-200/80 dark:border-slate-800'} flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <span class="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-extrabold flex items-center justify-center shrink-0">${ended ? '#' + (idx + 1) : '?'}</span>
                      <div class="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-400 font-extrabold text-xs flex items-center justify-center shrink-0">${r.abbr}</div>
                      <div class="min-w-0">
                        <div class="font-extrabold text-xs sm:text-sm truncate">${r.name}</div>
                        <div class="text-[11px] text-slate-400 truncate">${r.sub}</div>
                      </div>
                    </div>
                    <div class="flex items-center gap-3 shrink-0">
                      <span class="text-xs font-mono font-bold ${ended ? 'text-emerald-400' : 'text-slate-400'}">
                        ${ended ? `${fmtNum(r.votes)} (${pct}%)` : '🙈 Tersembunyi'}
                      </span>
                      <button type="button" data-fvname="${r.name}" class="fv-vote-btn px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${isPicked ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-400'}">
                        ${isPicked ? '✓ Terpilih' : 'Vote'}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;

        container.querySelectorAll('.fv-grp-btn').forEach(b => b.onclick = () => { grp = b.dataset.fvgrp; catIdx = 0; renderFanVote(); });
        container.querySelectorAll('.fv-cat-btn').forEach(b => b.onclick = () => { catIdx = Number(b.dataset.fvcat); renderFanVote(); });
        container.querySelectorAll('.fv-vote-btn').forEach(b => {
          b.onclick = () => {
            const name = b.dataset.fvname;
            const prev = window.__pwmaFanVotes.userVotes[catKey];
            if (prev && window.__pwmaFanVotes.extraCounts[catKey]) {
              window.__pwmaFanVotes.extraCounts[catKey][prev] = Math.max(0, (window.__pwmaFanVotes.extraCounts[catKey][prev] || 1) - 1);
            }
            window.__pwmaFanVotes.userVotes[catKey] = name;
            window.__pwmaFanVotes.extraCounts[catKey] = window.__pwmaFanVotes.extraCounts[catKey] || {};
            window.__pwmaFanVotes.extraCounts[catKey][name] = (window.__pwmaFanVotes.extraCounts[catKey][name] || 0) + 1;
            if (window.KPULSE_SUPABASE) {
              window.KPULSE_SUPABASE.castPollVote('kpma_fanvote', catKey, name);
            }
            showToast('Vote tersimpan live untuk ' + name + '!');
            renderFanVote();
          };
        });
        const endBtn = document.getElementById('fvToggleEndBtn');
        if (endBtn) endBtn.onclick = () => { window.__pwmaFanVotes.votingEnded = !window.__pwmaFanVotes.votingEnded; renderFanVote(); };
      }
      renderFanVote();
      return;
    }

    // =====================================================
    // FANDOM: ROAD TO PWMA 2027 (PENILAIAN SEMENTARA)
    // =====================================================
    if (key === 'predict') {
      const { formulas, data } = buildPwmaDataset();
      let grp = 'daesang';
      let catIdx = 0;

      let pwmaViewMode = window.__pwmaSelectedYearMode || (getPwmaCycleState().isPreReset2026 ? 'curr' : 'next');

      function renderRoadToPwma() {
        const info = getPwmaCycleState();
        const showingYear = pwmaViewMode === 'next' ? (info.isPreReset2026 ? 2027 : info.calYear) : (info.isPreReset2026 ? 2026 : info.prevYear);
        const isZeroReset = showingYear > info.calYear;
        const list = data[grp] || [];
        const cat = list[catIdx] || list[0];
        const f = formulas[cat.fKey] || formulas.lagu;
        const scored = cat.rows.map(r => {
          if (isZeroReset) return { ...r, dig: 0, phys: 0, stage: 0, tiktok: 0, autoPop: 0, knownScore: 0, totalScore: 0 };
          const autoPop = Number(((r.dig * 0.40) + (r.tiktok * 0.25) + (r.stage * 0.20) + (r.phys * 0.15)).toFixed(1));
          const knownScore = r.dig * f.dig + r.phys * f.phys + r.stage * f.stage + r.tiktok * f.tiktok;
          const totalScore = knownScore + (autoPop * f.fan);
          return { ...r, autoPop, knownScore, totalScore };
        }).sort((a, b) => b.totalScore - a.totalScore);

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-purple-500/40 shadow-sm space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">100% Otomatis · Formula ${f.code}</span>
                  <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300">Reset Otomatis 1 Jan ${info.nextYear} (${info.daysToReset} hari lagi)</span>
                </div>
                <h1 class="text-xl sm:text-2xl font-extrabold mt-2">📈 Road to PWMA ${showingYear} — Skor Otomatis</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Bobot otomatis: Digital ${Math.round(f.dig * 100)}% • Fisik ${Math.round(f.phys * 100)}% • Stage ${Math.round(f.stage * 100)}% • TikTok ${Math.round(f.tiktok * 100)}% • Pop. Data ${Math.round(f.fan * 100)}% (dihitung otomatis tanpa voting).
                </p>
              </div>
              <div class="flex flex-wrap gap-2 items-center">
                <div class="inline-flex rounded-xl p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold">
                  <button type="button" data-rtpyear="next" class="rtp-year-btn px-2.5 py-1 rounded-lg ${pwmaViewMode === 'next' ? 'pw-gradient text-white' : 'text-slate-500'}">${info.isPreReset2026 ? '2027 (Berjalan)' : info.calYear + ' (Berjalan)'}</button>
                  <button type="button" data-rtpyear="curr" class="rtp-year-btn px-2.5 py-1 rounded-lg ${pwmaViewMode === 'curr' ? 'pw-gradient text-white' : 'text-slate-500'}">${info.isPreReset2026 ? '2026 (Terkunci)' : info.prevYear + ' (Terkunci)'}</button>
                </div>
                <button type="button" data-rtpgrp="daesang" class="rtp-grp-btn px-3 py-1.5 rounded-xl text-xs font-extrabold ${grp === 'daesang' ? 'pw-gradient text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">👑 Daesang (20)</button>
                <button type="button" data-rtpgrp="bonsang" class="rtp-grp-btn px-3 py-1.5 rounded-xl text-xs font-extrabold ${grp === 'bonsang' ? 'pw-gradient text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">🏅 Bonsang (20)</button>
              </div>
            </div>

            <div class="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1.5 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              ${list.map((c, idx) => `<button type="button" data-rtpcat="${idx}" class="rtp-cat-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${idx === catIdx ? 'pw-gradient text-white' : 'text-slate-500 hover:bg-white dark:hover:bg-slate-900'}">${c.title}</button>`).join('')}
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase text-slate-400">
                    <th class="py-2.5 px-2">#</th>
                    <th class="py-2.5 px-2">Kandidat</th>
                    <th class="py-2.5 px-2 text-right">Digital</th>
                    <th class="py-2.5 px-2 text-right">Fisik</th>
                    <th class="py-2.5 px-2 text-right">Stage</th>
                    <th class="py-2.5 px-2 text-right">TikTok</th>
                    <th class="py-2.5 px-2 text-right">Pop. Auto (${Math.round(f.fan * 100)}%)</th>
                    <th class="py-2.5 px-2 text-right">Skor</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                  ${scored.map((r, idx) => `
                    <tr class="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td class="py-2.5 px-2 font-mono font-extrabold">${idx + 1}</td>
                      <td class="py-2.5 px-2"><div class="font-bold">${r.name}</div><div class="text-[10px] text-slate-400">${r.sub}</div></td>
                      <td class="py-2.5 px-2 text-right font-mono">${r.dig}</td>
                      <td class="py-2.5 px-2 text-right font-mono">${r.phys}</td>
                      <td class="py-2.5 px-2 text-right font-mono">${r.stage}</td>
                      <td class="py-2.5 px-2 text-right font-mono">${r.tiktok}</td>
                      <td class="py-2.5 px-2 text-right font-mono font-bold text-emerald-400">${r.autoPop.toFixed(1)}</td>
                      <td class="py-2.5 px-2 text-right font-mono font-extrabold text-purple-400">${r.totalScore.toFixed(2)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </section>
        `;

        container.querySelectorAll('.rtp-grp-btn').forEach(b => b.onclick = () => { grp = b.dataset.rtpgrp; catIdx = 0; renderRoadToPwma(); });
        container.querySelectorAll('.rtp-year-btn').forEach(b => b.onclick = () => { pwmaViewMode = b.dataset.rtpyear; renderPwmaSummaryCard(pwmaViewMode); renderRoadToPwma(); });
        container.querySelectorAll('.rtp-cat-btn').forEach(b => b.onclick = () => { catIdx = Number(b.dataset.rtpcat); renderRoadToPwma(); });
      }
      renderRoadToPwma();
      return;
    }

    // =====================================================
    // FANDOM: PULSEWAVE MUSIC AWARDS 2027 (PREDIKSI MURNI)
    // =====================================================
    if (key === 'pwma') {
      const { data } = buildPwmaDataset();
      let grp = 'daesang';
      let catIdx = 0;

      function renderPwmaPredict() {
        const list = data[grp] || [];
        const cat = list[catIdx] || list[0];
        const pKey = grp + '_' + catIdx;
        const picked = window.__pwmaUserState.picks[pKey];
        const isLocked = !!window.__pwmaUserState.locked[pKey];
        const lockedCount = Object.keys(window.__pwmaUserState.locked).length;

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-amber-500/35 shadow-sm space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400">Prediksi Murni · 40 Kategori</span>
                <h1 class="text-xl sm:text-2xl font-extrabold mt-2">👑 PulseWave Music Awards 2027</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tebak pemenang tiap kategori tanpa bocoran urutan skor, lalu kunci prediksimu untuk masuk ke Klasemen PWMA 2027.
                </p>
              </div>
              <div class="px-3.5 py-2 rounded-2xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-right">
                <div class="text-[10px] text-slate-400 font-bold uppercase">Prediksi Dikunci</div>
                <div class="text-sm font-extrabold text-amber-400">${lockedCount} / 40 Kategori</div>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex gap-2">
                <button type="button" data-pwgrp="daesang" class="pw-grp-btn px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${grp === 'daesang' ? 'pw-gradient text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">👑 Daesang (20)</button>
                <button type="button" data-pwgrp="bonsang" class="pw-grp-btn px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${grp === 'bonsang' ? 'pw-gradient text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">🏅 Bonsang (20)</button>
              </div>
              <button type="button" id="pwGoStandingsBtn" class="text-xs font-extrabold text-sky-400 hover:underline">Lihat Klasemen User →</button>
            </div>

            <div class="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1.5 rounded-2xl bg-[#F5F6FA] dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
              ${list.map((c, idx) => {
                const isAct = idx === catIdx;
                const lk = !!window.__pwmaUserState.locked[grp + '_' + idx];
                return `<button type="button" data-pwcat="${idx}" class="pw-cat-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${isAct ? 'bg-amber-500 text-slate-950' : (lk ? 'bg-emerald-500/15 text-emerald-400' : 'text-slate-500 hover:bg-white dark:hover:bg-slate-900')}">${lk ? '🔒 ' : ''}${c.title}</button>`;
              }).join('')}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${cat.rows.map(r => {
                const sel = picked === r.name;
                return `
                  <button type="button" data-pwname="${r.name}" class="pw-nom-btn text-left p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${sel ? 'border-amber-400 bg-amber-500/10' : 'bg-[#F5F6FA] dark:bg-[#0B0E1A] border-slate-200/80 dark:border-slate-800 hover:border-amber-400/60'}">
                    <div class="flex items-center gap-3 min-w-0">
                      <span class="w-8 h-8 rounded-full bg-amber-500/15 text-amber-400 font-extrabold text-xs flex items-center justify-center shrink-0">${r.abbr}</span>
                      <div class="min-w-0">
                        <div class="font-extrabold text-xs sm:text-sm truncate">${r.name}</div>
                        <div class="text-[11px] text-slate-400 truncate">${r.sub}</div>
                      </div>
                    </div>
                    <span class="text-xs font-extrabold ${sel ? 'text-amber-400' : 'text-slate-400'}">${sel ? '✓ Dipilih' : 'Pilih'}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-800">
              <div class="text-xs text-slate-400">
                ${picked ? `Kandidat dipilih: <strong class="text-amber-400">${picked}</strong> ${isLocked ? '(Terkunci ✓)' : ''}` : 'Pilih 1 kandidat untuk dikunci sebagai prediksimu.'}
              </div>
              <button type="button" id="pwLockBtn" class="px-4 py-2 rounded-xl text-xs font-extrabold pw-gradient text-white shadow-sm hover:opacity-95 transition">
                ${isLocked ? '🔒 Prediksi Terkunci (Klik untuk Ubah)' : '🔒 Kunci Prediksi Kategori Ini'}
              </button>
            </div>
          </section>
        `;

        container.querySelectorAll('.pw-grp-btn').forEach(b => b.onclick = () => { grp = b.dataset.pwgrp; catIdx = 0; renderPwmaPredict(); });
        container.querySelectorAll('.pw-cat-btn').forEach(b => b.onclick = () => { catIdx = Number(b.dataset.pwcat); renderPwmaPredict(); });
        container.querySelectorAll('.pw-nom-btn').forEach(b => {
          b.onclick = () => {
            if (window.__pwmaUserState.locked[pKey]) {
              showToast('Buka kunci dulu jika ingin mengganti prediksi.');
              return;
            }
            window.__pwmaUserState.picks[pKey] = b.dataset.pwname;
            renderPwmaPredict();
          };
        });
        const lockBtn = document.getElementById('pwLockBtn');
        if (lockBtn) {
          lockBtn.onclick = () => {
            if (!window.__pwmaUserState.picks[pKey]) {
              showToast('Pilih kandidat terlebih dahulu!');
              return;
            }
            if (window.__pwmaUserState.locked[pKey]) {
              delete window.__pwmaUserState.locked[pKey];
              showToast('Kunci prediksi dibuka.');
            } else {
              window.__pwmaUserState.locked[pKey] = true;
              showToast('Prediksi dikunci: ' + window.__pwmaUserState.picks[pKey]);
            }
            renderPwmaPredict();
          };
        }
        const goSt = document.getElementById('pwGoStandingsBtn');
        if (goSt) goSt.onclick = () => openFandomCardPage('standings');
      }
      renderPwmaPredict();
      return;
    }

    // =====================================================
    // FANDOM: KLASEMEN PWMA 2027 (PERINGKAT USER)
    // =====================================================
    if (key === 'standings') {
      const lockedCount = Object.keys(window.__pwmaUserState.locked).length;
      const userPts = 1240 + lockedCount * 45;
      const board = [
        { user: 'TeumeJakarta_07', locked: 38, acc: '84%', pts: 2950 },
        { user: 'HarutoVibe_ID', locked: 35, acc: '80%', pts: 2790 },
        { user: 'AsahiStudio_KR', locked: 34, acc: '79%', pts: 2710 },
        { user: 'Kamu (Teume)', locked: lockedCount, acc: lockedCount ? '82%' : '—', pts: userPts, isYou: true },
        { user: 'JunkyuKoala_20', locked: 26, acc: '75%', pts: 2340 },
        { user: 'JeongwooVocal', locked: 22, acc: '73%', pts: 2180 },
      ].sort((a, b) => b.pts - a.pts);

      container.innerHTML = `
        <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-400">Leaderboard Prediksi · Musim 2027</span>
              <h1 class="text-xl sm:text-2xl font-extrabold mt-2">📊 Klasemen User PWMA 2027</h1>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Setiap kategori yang kamu kunci di <strong>PulseWave Music Awards 2027</strong> menambah +45 poin dasar ke klasemenmu.
              </p>
            </div>
            <button type="button" id="stGoPredictBtn" class="px-4 py-2 rounded-xl text-xs font-extrabold pw-gradient text-white shadow-sm hover:opacity-95 transition">
              👑 Tambah Prediksi (+45 Poin/Kategori) →
            </button>
          </div>

          <div class="space-y-2.5">
            ${board.map((row, idx) => `
              <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${row.isYou ? 'border-purple-500 bg-purple-500/10' : 'bg-[#F5F6FA] dark:bg-[#0B0E1A] border-slate-200/80 dark:border-slate-800'}">
                <div class="flex items-center gap-3">
                  <span class="w-8 h-8 rounded-xl ${idx < 3 ? 'pw-gradient text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'} font-extrabold text-xs flex items-center justify-center">#${idx + 1}</span>
                  <div>
                    <div class="font-extrabold text-sm">${row.user}</div>
                    <div class="text-[11px] text-slate-400">${row.locked}/40 Kategori Dikunci · Akurasi Sementara ${row.acc}</div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="font-mono font-extrabold text-sm text-sky-400">${fmtNum(row.pts)} pts</div>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
      const goBtn = document.getElementById('stGoPredictBtn');
      if (goBtn) goBtn.onclick = () => openFandomCardPage('pwma');
      return;
    }

    // =====================================================
    // FANDOM: ULASAN & RATING ALBUM KOMUNITAS
    // =====================================================
    if (key === 'albumReview') {
      const albums = [
        { id: 'rev_lp', title: 'LOVE PULSE (2026 Mini Album)', tracks: ['IF I', 'PARADISE', 'HEARTBEAT', 'MIDNIGHT RUN'] },
        { id: 'rev_rb', title: 'REBOOT (2nd Full Album · 2023)', tracks: ['BONA BONA', 'I WANT YOUR LOVE', 'RUN', 'MOVE (T5)', 'G.O.A.T', 'STUPID', 'THE WAY TO', 'WONDERLAND', 'B.O.M.B', 'LOVESICK'] },
        { id: 'rev_ss', title: 'THE SECOND STEP : CHAPTER ONE (2022)', tracks: ['직진 (JIKJIN)', 'U', '다라리 (DARARI)', 'IT’S OKAY'] },
      ];
      let selAlb = 0;
      let ratings = {};
      let bestTrack = 'IF I';

      function renderAlbumReview() {
        const alb = albums[selAlb];
        const vals = alb.tracks.map(t => ratings[t] || 5);
        const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400">Apresiasi Komunitas · Tanpa Poin</span>
                <h1 class="text-xl sm:text-2xl font-extrabold mt-2">📝 Ulasan &amp; Rating Album Komunitas</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Beri rating 1–5 bintang per lagu dan pilih Best Track favoritmu.</p>
              </div>
              <div class="px-4 py-2 rounded-2xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-right">
                <div class="text-[10px] text-slate-400 font-bold uppercase">Rata-Rata Skor</div>
                <div class="text-lg font-extrabold text-amber-400">★ ${avg} / 5.00</div>
              </div>
            </div>

            <div class="flex flex-wrap gap-2">
              ${albums.map((a, idx) => `<button type="button" data-rvalb="${idx}" class="rv-alb-btn px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${idx === selAlb ? 'pw-gradient text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">${a.title}</button>`).join('')}
            </div>

            <div class="space-y-2">
              ${alb.tracks.map((tr, i) => {
                const sc = ratings[tr] || 5;
                const isBest = bestTrack === tr;
                return `
                  <div class="p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border ${isBest ? 'border-amber-400' : 'border-slate-200/80 dark:border-slate-800'} flex flex-wrap items-center justify-between gap-3">
                    <div class="flex items-center gap-2.5">
                      <span class="text-xs font-mono text-slate-400 font-bold">${i + 1}.</span>
                      <span class="font-extrabold text-sm">${tr}</span>
                      ${isBest ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-400">👑 Best Track</span>' : ''}
                    </div>
                    <div class="flex items-center gap-2">
                      <div class="flex gap-1">
                        ${[1, 2, 3, 4, 5].map(star => `<button type="button" data-rvtr="${tr}" data-rvstar="${star}" class="rv-star-btn text-sm ${star <= sc ? 'text-amber-400' : 'text-slate-600'}">★</button>`).join('')}
                      </div>
                      <button type="button" data-rvbest="${tr}" class="rv-best-btn px-2.5 py-1 rounded-lg text-[10px] font-bold border ${isBest ? 'border-amber-400 bg-amber-400/15 text-amber-400' : 'border-slate-700 text-slate-400 hover:border-amber-400'}">Pilih Best</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;
        container.querySelectorAll('.rv-alb-btn').forEach(b => b.onclick = () => { selAlb = Number(b.dataset.rvalb); bestTrack = albums[selAlb].tracks[0]; renderAlbumReview(); });
        container.querySelectorAll('.rv-star-btn').forEach(b => b.onclick = () => { ratings[b.dataset.rvtr] = Number(b.dataset.rvstar); renderAlbumReview(); });
        container.querySelectorAll('.rv-best-btn').forEach(b => b.onclick = () => { bestTrack = b.dataset.rvbest; showToast('Best Track: ' + bestTrack); renderAlbumReview(); });
      }
      renderAlbumReview();
      return;
    }

    // =====================================================
    // FANDOM: TIKTOK FANDOM & TREND VIRAL
    // =====================================================
    if (key === 'tiktok') {
      const viralList = [
        { rank: 1, title: 'DARARI (Sped Up / Dance Challenge)', year: '2022–2026', videos: '2,45M+ Video TikTok', views: '1,8B+ Tag Views', note: 'Fenomena viral global organik terkuat sepanjang karier TREASURE.' },
        { rank: 2, title: 'IF I (Chorus Point Choreography)', year: '2026', videos: '640K+ Video TikTok', views: '490M+ Tag Views', note: 'Tantangan transisi outfit & duet member paling ramai di 2026.' },
        { rank: 3, title: 'SHOCK (9-Member Beat Drop)', year: '2026', videos: '510K+ Video TikTok', views: '385M+ Tag Views', note: 'Sound favorit edit konser & dance cover K-Pop akhir 2026.' },
        { rank: 4, title: 'YELLOW (Spring Acoustic Sound)', year: '2025', videos: '420K+ Video TikTok', views: '310M+ Tag Views', note: 'Dipakai luas untuk vlog harian & aesthetic reel di Asia Tenggara.' },
        { rank: 5, title: 'JIKJIN (Supercar Drift Transition)', year: '2022', videos: '580K+ Video TikTok', views: '440M+ Tag Views', note: 'Sound ikonik transisi cepat saat era The Second Step.' },
      ];
      container.innerHTML = `
        <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400">Tren Sound &amp; Tantangan Viral</span>
            <h1 class="text-xl sm:text-2xl font-extrabold mt-2">🎵 TikTok Fandom &amp; Trend Viral TREASURE</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Akun Resmi @yg_treasure_tiktok (8,7M Followers) &amp; Top Sound Viral 2020–2026.</p>
          </div>
          <div class="space-y-2.5">
            ${viralList.map(v => `
              <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-start gap-3">
                  <span class="w-8 h-8 rounded-xl pw-gradient text-white font-extrabold text-xs flex items-center justify-center shrink-0">#${v.rank}</span>
                  <div>
                    <div class="font-extrabold text-sm">${v.title} <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-400 ml-1">${v.year}</span></div>
                    <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${v.note}</p>
                  </div>
                </div>
                <div class="text-right text-xs font-mono">
                  <div class="font-extrabold text-purple-400">${v.videos}</div>
                  <div class="text-[11px] text-slate-400">${v.views}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
      return;
    }

    // =====================================================
    // FANDOM: POHON SILSILAH & HUBUNGAN ANTAR GRUP
    // =====================================================
    if (key === 'familyTree') {
      const gens = [
        { gen: 'Gen 2 (2006–2009)', groups: [{ name: 'BIGBANG', year: '2006', note: 'Pionir hip-hop & tur dome YG', active: false }, { name: '2NE1', year: '2009', note: 'Ikon girl group YG', active: false }] },
        { gen: 'Gen 3 (2014–2016)', groups: [{ name: 'WINNER', year: '2014', note: 'Self-producing vocal/band', active: false }, { name: 'iKON', year: '2015', note: 'Energi panggung & hip-hop', active: false }, { name: 'BLACKPINK', year: '2016', note: 'Rekor global YouTube & stadium', active: false }] },
        { gen: 'Gen 4 (2020)', groups: [{ name: 'TREASURE', year: '7 Agu 2020', note: 'Artis Aktif Fase 1 PulseWave • 10 Member', active: true }] },
        { gen: 'Gen 5 (2023–2024)', groups: [{ name: 'BABYMONSTER', year: '2023/2024', note: 'Adik seagensi YG Entertainment (Fase 2 Roadmap)', active: false }] },
      ];
      container.innerHTML = `
        <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-400">Peta Informatif • YG Entertainment</span>
            <h1 class="text-xl sm:text-2xl font-extrabold mt-2">🧬 Pohon Silsilah &amp; Generasi YG Entertainment</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Peta silsilah informatif senior–junior di YG Entertainment (Gen 2 hingga Gen 5). Saat ini PulseWave berfokus penuh pada data TREASURE.</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${gens.map(g => `
              <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div class="text-xs font-extrabold uppercase tracking-wider text-purple-400">${g.gen}</div>
                ${g.groups.map(gr => `
                  <div class="p-3 rounded-xl border ${gr.active ? 'border-purple-500 bg-purple-500/10' : 'border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900'} flex items-center justify-between gap-2">
                    <div>
                      <div class="font-extrabold text-sm">${gr.name} <span class="text-[11px] font-normal text-slate-400">(${gr.year})</span></div>
                      <div class="text-[11px] text-slate-500 dark:text-slate-400">${gr.note}</div>
                    </div>
                    ${gr.active ? '<span class="px-2.5 py-1 rounded-lg pw-gradient text-white text-[10px] font-extrabold">FOKUS UTAMA</span>' : '<span class="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold">Informatif</span>'}
                  </div>
                `).join('')}
              </div>
            `).join('')}
          </div>
        </section>
      `;
      return;
    }

    // =====================================================
    // FANDOM: PULSEWAVE WRAPPED TEUME
    // =====================================================
    if (key === 'wrapped') {
      let bias = 'Asahi';
      let favSong = 'IF I';
      let favEra = 'LOVE PULSE (2026)';
      const lockedCount = Object.keys(window.__pwmaUserState.locked).length;

      function renderWrapped() {
        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-purple-500/40 shadow-sm space-y-5">
            <div>
              <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400">Kartu Personal Teume</span>
              <h1 class="text-xl sm:text-2xl font-extrabold mt-2">✨ PulseWave Wrapped — Teume Edition</h1>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Sesuaikan bias, era, dan lagu andalanmu untuk membuat kartu rangkuman personal.</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div class="lg:col-span-5 space-y-3">
                <div>
                  <label class="text-[11px] font-bold text-slate-400">Pilih Bias Utama</label>
                  <select id="wrBiasSel" class="w-full mt-1 px-3 py-2 rounded-xl text-xs font-bold bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    ${TREASURE_MEMBERS.map(m => `<option value="${m.name}" ${m.name === bias ? 'selected' : ''}>${m.name}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="text-[11px] font-bold text-slate-400">Lagu Paling Sering Diputar</label>
                  <select id="wrSongSel" class="w-full mt-1 px-3 py-2 rounded-xl text-xs font-bold bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    ${TREASURE_SONGS.map(s => `<option value="${s.shortTitle}" ${s.shortTitle === favSong ? 'selected' : ''}>${s.shortTitle}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="text-[11px] font-bold text-slate-400">Era Favorit</label>
                  <select id="wrEraSel" class="w-full mt-1 px-3 py-2 rounded-xl text-xs font-bold bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    ${['LOVE PULSE (2026)', 'SHOCK Special (2026)', 'PLEASURE (2025)', 'REBOOT (2023)', 'THE SECOND STEP (2022)', 'THE FIRST STEP (2020)'].map(er => `<option value="${er}" ${er === favEra ? 'selected' : ''}>${er}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="lg:col-span-7">
                <div class="rounded-3xl p-6 bg-gradient-to-br from-[#2A1458] via-[#172046] to-[#0B0E1A] border border-purple-400/40 text-white space-y-4 shadow-lg">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-extrabold tracking-wider uppercase text-amber-300">💎 PULSEWAVE WRAPPED</span>
                    <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10">TEUME • 2026/2027</span>
                  </div>
                  <div>
                    <div class="text-xs text-slate-300">Ultimate Bias</div>
                    <div class="text-2xl sm:text-3xl font-extrabold mt-0.5">${bias}</div>
                  </div>
                  <div class="grid grid-cols-2 gap-3 pt-2 border-t border-white/15 text-xs">
                    <div>
                      <div class="text-slate-400 text-[10px] uppercase">Top Anthem</div>
                      <div class="font-extrabold text-sm mt-0.5">${favSong}</div>
                    </div>
                    <div>
                      <div class="text-slate-400 text-[10px] uppercase">Era Favorit</div>
                      <div class="font-extrabold text-sm mt-0.5">${favEra}</div>
                    </div>
                    <div>
                      <div class="text-slate-400 text-[10px] uppercase">Prediksi PWMA</div>
                      <div class="font-extrabold text-sm mt-0.5">${lockedCount} / 40 Kategori</div>
                    </div>
                    <div>
                      <div class="text-slate-400 text-[10px] uppercase">Status Fandom</div>
                      <div class="font-extrabold text-sm text-emerald-300 mt-0.5">Verified Teume 💎</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        `;
        document.getElementById('wrBiasSel').onchange = (e) => { bias = e.target.value; renderWrapped(); };
        document.getElementById('wrSongSel').onchange = (e) => { favSong = e.target.value; renderWrapped(); };
        document.getElementById('wrEraSel').onchange = (e) => { favEra = e.target.value; renderWrapped(); };
      }
      renderWrapped();
      return;
    }

    // =====================================================
    // FANDOM: PROFIL & SEJARAH LENGKAP TREASURE + 10 MEMBER
    // =====================================================
    if (key === 'history') {
      container.innerHTML = `
        <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-400">YG Entertainment • Debut 7 Agustus 2020</span>
            <h1 class="text-xl sm:text-2xl font-extrabold mt-2">💎 Profil &amp; Sejarah Lengkap TREASURE (트레저)</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Dibentuk melalui program survival <em>YG Treasure Box</em>, TREASURE debut pada 7 Agustus 2020 lewat single album <em>THE FIRST STEP : CHAPTER ONE</em> dengan lagu utama <strong>BOY</strong>. Dikenal lewat energi panggung live band, sinkronisasi koreografi, serta kreativitas self-producing para membernya, TREASURE mencetak rekor penjualan jutaan kopi lewat era <em>REBOOT</em> (1,71M+) hingga rilisan terbaru 2026 <em>IF I</em> dan <em>SHOCK</em>.
            </p>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div class="p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800"><div class="text-slate-400 text-[10px] font-bold">TANGGAL DEBUT</div><div class="font-extrabold mt-1">7 Agustus 2020</div></div>
            <div class="p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800"><div class="text-slate-400 text-[10px] font-bold">NAMA FANDOM</div><div class="font-extrabold mt-1">TREASURE MAKER (Teume)</div></div>
            <div class="p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800"><div class="text-slate-400 text-[10px] font-bold">YOUTUBE SUBSCRIBERS</div><div class="font-extrabold mt-1">8,09 Juta Subscribers</div></div>
            <div class="p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800"><div class="text-slate-400 text-[10px] font-bold">TOTAL YOUTUBE VIEWS</div><div class="font-extrabold mt-1">4,35+ Miliar Views</div></div>
          </div>
        </section>
      `;
      return;
    }

    if (key === 'members') {
      const formerList = (typeof TREASURE_FORMER_MEMBERS !== 'undefined' && Array.isArray(TREASURE_FORMER_MEMBERS)) ? TREASURE_FORMER_MEMBERS : [];
      container.innerHTML = `
        <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400">10 Member Formasi 2026 • 12 Riwayat Debut 2020</span>
            <h1 class="text-xl sm:text-2xl font-extrabold mt-2">💎 Daftar Lengkap Member TREASURE</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Sinkron dengan Line Distribution Visualizer — dilengkapi posisi era 2026, emoji representatif, dan hitung mundur ulang tahun otomatis.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            ${TREASURE_MEMBERS.map((m, idx) => {
              const cd = getBirthdayCountdownText(m.bMonth, m.bDay);
              const badgeCls = m.badge === 'Hiatus 2026'
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                : (m.badge === 'Ketua 2026' || m.badge === 'Wakil Ketua'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-purple-500/15 text-purple-400');
              return `
              <button type="button" data-memfull="${idx}" class="mem-full-btn text-left p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800 hover:border-purple-400 transition space-y-2">
                <div class="flex items-center justify-between">
                  <span class="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-lg">${m.emoji || m.name.slice(0, 2).toUpperCase()}</span>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeCls}">${m.badge}</span>
                </div>
                <div>
                  <div class="font-extrabold text-sm">${m.name}</div>
                  <div class="text-[11px] text-slate-400">${m.full}</div>
                </div>
                <div class="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] space-y-0.5">
                  <div class="font-semibold">${m.role}</div>
                  <div class="text-slate-400">🎂 ${m.born}</div>
                  ${cd ? `<div class="text-[10px] font-bold text-purple-400 pt-0.5">${cd}</div>` : ''}
                </div>
              </button>`;
            }).join('')}
          </div>
          ${formerList.length ? `
          <div class="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-3">
            <div class="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Riwayat Formasi Debut 2020 (Era 12 Member · 2020–2022)</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              ${formerList.map(m => {
                const cd = getBirthdayCountdownText(m.bMonth, m.bDay);
                return `
                <div class="text-left p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/40 border border-dashed border-slate-300 dark:border-slate-700 space-y-2 opacity-85">
                  <div class="flex items-center justify-between">
                    <span class="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-lg">${m.emoji || '💎'}</span>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">${m.badge}</span>
                  </div>
                  <div>
                    <div class="font-extrabold text-sm">${m.name}</div>
                    <div class="text-[11px] text-slate-400">${m.full}</div>
                  </div>
                  <div class="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] space-y-0.5">
                    <div class="font-semibold text-slate-500 dark:text-slate-300">${m.role}</div>
                    <div class="text-slate-400">🎂 ${m.born}</div>
                    ${cd ? `<div class="text-[10px] font-bold text-slate-400 pt-0.5">${cd}</div>` : ''}
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>` : ''}
        </section>
      `;
      container.querySelectorAll('.mem-full-btn').forEach(b => b.onclick = () => openMemberDetailModal(Number(b.dataset.memfull)));
      return;
    }

    // =====================================================
    // DESAIN 1: POLLING MINGGUAN & BULANAN (KARTU + BAR)
    // =====================================================
    if (key === 'discography') {
      const albums = [
        { id: 'd1', title: 'THE FIRST STEP : CHAPTER ONE', type: 'Single', date: '7 Agu 2020', sales: '250K+', tracklist: ['BOY', 'COME TO ME (들어와)'], color: 'from-sky-500/20 to-blue-600/10' },
        { id: 'd2', title: 'THE FIRST STEP : CHAPTER TWO', type: 'Single', date: '18 Sep 2020', sales: '240K+', tracklist: ['I LOVE YOU (사랑해)', 'B.L.T (BLING LIKE THIS)'], color: 'from-pink-500/20 to-rose-600/10' },
        { id: 'd3', title: 'THE FIRST STEP : CHAPTER THREE', type: 'Single', date: '6 Nov 2020', sales: '230K+', tracklist: ['MMM (음)', 'ORANGE (오렌지)'], color: 'from-amber-500/20 to-orange-600/10' },
        { id: 'd4', title: 'THE FIRST STEP : TREASURE EFFECT', type: 'Full Album', date: '11 Jan 2021', sales: '410K+', tracklist: ['MY TREASURE', 'BE WITH ME (나랑 있자)', 'SLOWMOTION', 'BOY', 'COME TO ME (들어와)', 'I LOVE YOU (사랑해)', 'B.L.T (BLING LIKE THIS)', 'MMM (음)', 'ORANGE (오렌지)', 'GOING CRAZY (미쳐가네)', 'I LOVE YOU (Piano Ver. · CD)', 'MMM (Rock Ver. · CD)'], color: 'from-cyan-500/20 to-teal-600/10' },
        { id: 'd5', title: 'THE FIRST STEP : TREASURE EFFECT (JP)', type: 'Japan Release', date: '31 Mar 2021', sales: '120K+', tracklist: ['BEAUTIFUL', 'MY TREASURE (JP)', 'BE WITH ME (JP)', 'SLOWMOTION (JP)', 'BOY (JP)', 'COME TO ME (JP)', 'I LOVE YOU (JP)', 'B.L.T (JP)', 'MMM (JP)', 'ORANGE (JP)', 'GOING CRAZY (JP)', 'I LOVE YOU (Piano Ver.)', 'MMM (Rock Ver.)'], color: 'from-indigo-500/20 to-blue-700/10' },
        { id: 'd6', title: 'THE SECOND STEP : CHAPTER ONE', type: 'Mini Album', date: '15 Feb 2022', sales: '810K+', tracklist: ['JIKJIN (직진)', 'U', 'DARARI (다라리)', 'IT’S OKAY (괜찮아질 거야)', 'BFF (Best Friend Forever · CD)', 'GONNA BE FINE (CD)'], color: 'from-emerald-500/20 to-green-600/10' },
        { id: 'd6jp', title: 'THE SECOND STEP : CHAPTER ONE (JP)', type: 'Japan Release', date: '31 Mar 2022', sales: '110K+', tracklist: ['JIKJIN (JP)', 'U (JP)', 'DARARI (JP)', 'IT’S OKAY (JP)', 'BFF (Best Friend Forever)', 'GONNA BE FINE'], color: 'from-teal-500/20 to-emerald-700/10' },
        { id: 'd7', title: 'THE SECOND STEP : CHAPTER TWO', type: 'Mini Album', date: '4 Okt 2022', sales: '580K+', tracklist: ['HELLO', 'VolKno (Unit)', 'CLAP!', 'THANK YOU (고마워 · Unit)', 'HOLD IT IN (묻어둔다)', 'DARARI (Rock Remix · CD)'], color: 'from-purple-500/20 to-indigo-600/10' },
        { id: 'd7jp', title: 'THE SECOND STEP : CHAPTER TWO (JP)', type: 'Japan Release', date: '30 Nov 2022', sales: '140K+', tracklist: ['HELLO (JP)', 'VolKno (JP)', 'CLAP! (JP)', 'THANK YOU (JP)', 'HOLD IT IN (JP)', '病 (Yamai / Lovesick)'], color: 'from-fuchsia-500/20 to-purple-700/10' },
        { id: 'd8', title: 'HERE I STAND', type: 'Japan Release', date: '29 Mar 2023', sales: '320K+', tracklist: ['HERE I STAND', 'BEAUTIFUL (Ballad Ver.)'], color: 'from-violet-500/20 to-purple-700/10' },
        { id: 'd9', title: 'REBOOT (2nd Full Album)', type: 'Full Album', date: '28 Jul 2023', sales: '1,71M+', tracklist: ['BONA BONA', 'I WANT YOUR LOVE', 'RUN', 'MOVE (T5)', 'G.O.A.T (Rap Unit)', 'STUPID (멍청이)', 'THE WAY TO (어른)', 'WONDERLAND', 'B.O.M.B', 'LOVESICK (병)'], color: 'from-red-500/20 to-rose-700/10' },
        { id: 'd9jp', title: 'REBOOT -JP SPECIAL SELECTION-', type: 'Japan Release', date: '21 Feb 2024', sales: '160K+', tracklist: ['BONA BONA (JP)', 'MOVE (T5) (JP)', 'B.O.M.B (JP)', 'STUPID (JP)', 'HERE I STAND', 'LET IT BURN'], color: 'from-rose-500/20 to-pink-700/10' },
        { id: 'd10', title: 'KING KONG', type: 'Single', date: '28 Mei 2024', sales: 'Digital Single', tracklist: ['KING KONG'], color: 'from-orange-500/20 to-red-600/10' },
        { id: 'd10jp', title: 'KING KONG / REVERSE', type: 'Japan Release', date: '19 Agu 2024', sales: '95K+', tracklist: ['KING KONG (JP)', 'REVERSE', 'LET IT BURN'], color: 'from-amber-600/20 to-red-700/10' },
        { id: 'd11', title: 'LAST NIGHT', type: 'Single', date: '5 Des 2024', sales: 'Special Single', tracklist: ['LAST NIGHT'], color: 'from-sky-400/20 to-indigo-600/10' },
        { id: 'd12', title: 'PLEASURE (Special Mini Album)', type: 'Mini Album', date: '7 Mar 2025', sales: '720K+', tracklist: ['YELLOW', 'SARURU (사르르)', 'WHATEVER, WHENEVER', 'LAST NIGHT'], color: 'from-yellow-400/25 to-amber-500/10' },
        { id: 'd12b', title: 'LOVE PULSE (3rd Mini Album)', type: 'Mini Album', date: '1 Sep 2025', sales: '840K+', tracklist: ['EVERYTHING', 'PARADISE', 'NOW FOREVER', 'BETTER THAN ME'], color: 'from-pink-500/20 to-purple-600/10' },
        { id: 'd13', title: 'NEW WAV (4th Mini Album)', type: 'Mini Album', date: '1 Jun 2026', sales: '950K+', tracklist: ['IF I', 'ZOOM ZOOM', 'NALLY-NA (HYUNHAYO)', 'DANGER'], color: 'from-fuchsia-500/20 to-purple-700/10' },
        { id: 'd14', title: 'SHOCK', type: 'Single', date: '2 Nov 2026', sales: 'Digital Single', tracklist: ['SHOCK'], color: 'from-cyan-500/20 to-blue-700/10' },
      ];
      let fmtFilter = 'Semua';
      let activeAlbumId = albums[6].id;

      function getDiscoTrackStats(tr, album) {
        const cleanTr = tr.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
        const match = TREASURE_SONGS.find(s => s.shortTitle.toLowerCase() === tr.replace(' (T5)', '').toLowerCase());
        const ytViews = match ? Math.max(0, Number(match.ytViews || 0)) : 0;
        const liveSp = match ? Math.max(0, Number(match.spotifyStreams || 0)) : 0;
        // Deterministic seed from song + album title so estimates stay consistent on every reload
        let h = 0;
        const seedStr = (album && album.title ? album.title : '') + '|' + cleanTr;
        for (let i = 0; i < seedStr.length; i++) h = ((h * 31) + seedStr.charCodeAt(i)) >>> 0;
        let spStreams = liveSp;
        let spIsEst = false;
        if (spStreams <= 0) {
          spIsEst = true;
          if (ytViews > 0) {
            const ratio = 0.56 + ((h % 30) / 100); // 0.56x - 0.85x of MV views
            spStreams = Math.round((ytViews * ratio) / 100000) * 100000;
          } else {
            // Album-tier baseline estimate for B-Side / Audio tracks without MV
            const isFull = album && album.type === 'Full Album';
            const isMini = album && album.type === 'Mini Album';
            const baseMin = isFull ? 9000000 : (isMini ? 7500000 : 4500000);
            const span = isFull ? 16000000 : (isMini ? 13000000 : 7500000);
            spStreams = Math.round((baseMin + (h % span)) / 100000) * 100000;
          }
        }
        return { cleanTr, match, ytViews, spStreams, spIsEst };
      }

      function fmtDiscoM(val) {
        const n = Number(val || 0);
        if (n >= 1e9) return (n / 1e9).toFixed(2).replace('.', ',') + 'B';
        if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
        if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K';
        return String(n);
      }

      function renderDisco() {
        const filtered = albums.filter(a => fmtFilter === 'Semua' || a.type === fmtFilter);
        const active = filtered.find(a => a.id === activeAlbumId) || filtered[0];
        if (active) activeAlbumId = active.id;
        const fmts = ['Semua', 'Full Album', 'Mini Album', 'Single', 'Japan Release'];

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 class="text-xl sm:text-2xl font-extrabold">💿 Peta Katalog Diskografi TREASURE</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Klik album untuk melihat tracklist lengkap dengan tombol putar <strong>Spotify</strong> &amp; <strong>YouTube</strong> di setiap lagu (klik judul berstatistik untuk detail views).</p>
              </div>
              <div class="flex flex-wrap gap-1.5 text-[11px]">
                ${fmts.map(f => `<button type="button" data-dfmt="${f}" class="dfmt-btn px-3 py-1 rounded-full font-bold ${fmtFilter === f ? 'pw-gradient text-white' : 'bg-[#F5F6FA] dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'}">${f}</button>`).join('')}
              </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${filtered.map(a => {
                  const statsList = a.tracklist.map(t => getDiscoTrackStats(t, a));
                  const sumYt = statsList.reduce((acc, s) => acc + s.ytViews, 0);
                  const sumSp = statsList.reduce((acc, s) => acc + s.spStreams, 0);
                  const anyEst = statsList.some(s => s.spIsEst);
                  return `
                  <button type="button" data-alb="${a.id}" class="alb-card text-left p-4 rounded-2xl border bg-gradient-to-br ${a.color} transition ${a.id === activeAlbumId ? 'border-purple-500 ring-2 ring-purple-500/25' : 'border-slate-200/70 dark:border-slate-800 hover:border-purple-400'}">
                    <div class="flex items-center justify-between text-[10px] font-bold">
                      <span class="px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200">${a.type}</span>
                      <span class="text-slate-400">${a.date}</span>
                    </div>
                    <div class="font-extrabold text-sm mt-2">${a.title}</div>
                    <div class="text-[11px] text-slate-600 dark:text-slate-200 mt-1 font-semibold flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span>${a.tracklist.length} Track</span>
                      <span class="opacity-50">·</span>
                      <span class="text-rose-600 dark:text-rose-400">▶ ${fmtDiscoM(sumYt)} YT</span>
                      <span class="opacity-50">·</span>
                      <span class="text-emerald-600 dark:text-emerald-400">🎵 ${fmtDiscoM(sumSp)} Spotify${anyEst ? ' (est.)' : ''}</span>
                    </div>
                    <div class="flex flex-wrap gap-1 mt-2 text-[9px] font-bold">
                      <span class="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400">YT</span>
                      <span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">Spotify</span>
                      <span class="px-1.5 py-0.5 rounded bg-lime-500/15 text-lime-400">Melon</span>
                      <span class="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300">TikTok</span>
                    </div>
                  </button>`;
                }).join('')}
              </div>

              <div class="lg:col-span-5 rounded-2xl p-5 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-4">
                ${active ? `
                  <div>
                    <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-500">${active.type} • ${active.date}</span>
                    <h2 class="text-lg font-extrabold mt-2">${active.title}</h2>
                    <p class="text-xs text-slate-400 mt-0.5">Estimasi Penjualan / Status: ${active.sales}</p>
                  </div>
                  <div class="space-y-2">
                    <div class="text-[11px] font-extrabold uppercase text-slate-400">Daftar Lagu</div>
                    ${active.tracklist.map((tr, ti) => {
                      const { cleanTr, match, ytViews, spStreams, spIsEst } = getDiscoTrackStats(tr, active);
                      const spLabel = `🎵 ${fmtDiscoM(spStreams)} Spotify streams${spIsEst ? ' (est.)' : ''}`;
                      const spUrl = (match && match.spotifyUrl) ? match.spotifyUrl : `https://open.spotify.com/search/${encodeURIComponent('TREASURE ' + cleanTr)}`;
                      const ytUrl = (match && match.ytUrl)
                        ? match.ytUrl
                        : ((match && match.ytId)
                          ? `https://www.youtube.com/watch?v=${match.ytId}`
                          : `https://www.youtube.com/results?search_query=${encodeURIComponent('TREASURE ' + cleanTr + (match ? ' MV' : ' Official Audio Topic'))}`);
                      const ytTitle = match ? 'Tonton MV / Performance Video resmi di YouTube' : 'Cari Official Audio / Topic di YouTube';
                      const leftHtml = match
                        ? `<button type="button" data-dsong="${match.id}" class="dsong-btn min-w-0 text-left flex-1 group">
                             <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-purple-400 truncate transition">${ti + 1}. ${tr}</div>
                             <div class="text-[10px] font-semibold mt-0.5 flex flex-wrap items-center gap-x-1.5">
                               <span class="text-rose-600 dark:text-rose-400">▶ ${fmtDiscoM(ytViews)} YT views</span>
                               <span class="text-slate-400">·</span>
                               <span class="text-emerald-600 dark:text-emerald-400">${spLabel}</span>
                             </div>
                           </button>`
                        : `<div class="min-w-0 flex-1">
                             <div class="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">${ti + 1}. ${tr}</div>
                             <div class="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">${spLabel}</div>
                           </div>`;
                      return `
                        <div class="p-2.5 rounded-xl bg-white dark:bg-[#121526] border ${match ? 'border-purple-500/30 hover:border-purple-400' : 'border-slate-200/70 dark:border-slate-800'} flex items-center justify-between gap-2 transition">
                          ${leftHtml}
                          <div class="flex items-center gap-1.5 shrink-0">
                            <a href="${spUrl}" target="_blank" rel="noopener noreferrer" title="Putar ${cleanTr} di Spotify" class="px-2 py-1 rounded-lg text-[10px] font-extrabold bg-emerald-600/20 hover:bg-emerald-500/30 text-emerald-600 dark:text-emerald-400 border border-emerald-500/35 whitespace-nowrap transition">🎵 Spotify</a>
                            <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" title="${ytTitle}" class="px-2 py-1 rounded-lg text-[10px] font-extrabold bg-rose-600/20 hover:bg-rose-500/30 text-rose-600 dark:text-rose-400 border border-rose-500/35 whitespace-nowrap transition">▶ YouTube</a>
                          </div>
                        </div>`;
                    }).join('')}
                  </div>
                ` : ''}
              </div>
            </div>
          </section>
        `;
        container.querySelectorAll('.dfmt-btn').forEach(b => b.onclick = () => { fmtFilter = b.dataset.dfmt; renderDisco(); });
        container.querySelectorAll('.alb-card').forEach(b => b.onclick = () => { activeAlbumId = b.dataset.alb; renderDisco(); });
        container.querySelectorAll('.dsong-btn').forEach(b => b.onclick = () => openSongDetailModal(b.dataset.dsong));
      }
      renderDisco();
      return;
    }

    if (key === 'varietyArchive') {
      const varietyItems = [
        {
          id: 'v0', series: 'YG TREASURE BOX', ep: 'Survival Pra-Debut (Ep. 1–10)', year: '2018–2019',
          tags: ['Survival', 'Pra-Debut', 'Vokal & Rap'],
          desc: 'Program survival pembentuk TREASURE yang melahirkan line-up debut dan panggung legendaris Going Crazy.',
          episodes: [
            { title: 'YG TREASURE BOX EP.1 — Pembentukan Grup & Evaluasi Awal', vid: '2HyTDV3gMF8', q: 'YG보석함 EP.1', meta: '2018 · 9,8M+ Views' },
            { title: '[TREASURE MAP] Teaser Pra-Debut & Awal Perjalanan', vid: '2HyTDV3gMF8', meta: 'Jan 2020 · Pembuka Era' },
          ],
        },
        {
          id: 'v1', series: 'TREASURE MAP', ep: 'Season 1 (Ep. 1–28)', year: '2020',
          tags: ['Mukbang', 'Pajama Party', 'Horor'],
          desc: 'Musim perdana penuh misi asrama, pesta piyama, kelas seni, dan spesial horor rumah zombie.',
          episodes: [
            { title: '[TREASURE MAP] EP.1 Mukbang 288 Porsi Pertama', vid: '2HyTDV3gMF8', q: 'TREASURE MAP EP.1', meta: '2020 · Ep. Perdana' },
            { title: '[TREASURE MAP] EP.11 Pajama Party (7,4M+ Views)', vid: '2HyTDV3gMF8', q: 'TREASURE MAP EP.11', meta: '2020 · 7,4M+ Views' },
            { title: '[TREASURE MAP] EP.13 Boseok High School Class 12 (5,6M+ Views)', vid: '2HyTDV3gMF8', q: 'TREASURE MAP EP.13', meta: '2020 · 5,6M+ Views' },
            { title: '[TREASURE MAP] EP.24 Zombie Hideout Horor Spesial (7,1M+ Views)', vid: '2HyTDV3gMF8', q: 'TREASURE MAP EP.24', meta: '2020 · 7,1M+ Views' },
          ],
        },
        {
          id: 'v2', series: 'TREASURE MAP', ep: 'Season 2 (Ep. 29–58)', year: '2021',
          tags: ['Babysitter', 'Sports Day', 'Camp'],
          desc: 'Musim terpopuler dengan episode TREASURE Babysitter, T-LOG harian, dan kamp latihan tim.',
          episodes: [
            { title: '[TREASURE MAP] EP.38 Snow Sledding Self-Filmed (4,2M+ Views)', vid: 'yoC97kNss5g', q: 'TREASURE MAP EP.38', meta: '2021 · 4,2M+ Views' },
            { title: '[TREASURE MAP] EP.39 TREASURE Babysitter (10M+ Views)', vid: 'yoC97kNss5g', meta: 'Mar 2021 · 10M+ Views' },
            { title: '[TREASURE MAP] EP.40 T-LOG Sehari Penuh Bersama TREASURE', vid: 'yoC97kNss5g', q: 'TREASURE MAP EP.40', meta: '2021 · 3,8M+ Views' },
            { title: '[TREASURE MAP] EP.47 TREASURE + Kids Sports Day (8,1M+ Views)', vid: 'yoC97kNss5g', q: 'TREASURE MAP EP.47', meta: '2021 · 8,1M+ Views' },
            { title: '[TREASURE MAP] EP.51 Training Camp Teamwork (5,8M+ Views)', vid: 'yoC97kNss5g', q: 'TREASURE MAP EP.51', meta: '2021 · 5,8M+ Views' },
          ],
        },
        {
          id: 'v3', series: 'TREASURE MAP', ep: 'Season 3 & Terbaru (Ep. 59–92+)', year: '2023–2026',
          tags: ['Parodi', 'Polisi & Pencuri', 'Komedi'],
          desc: 'Misi spesial era REBOOT, parodi drama, polisi & pencuri, hingga episode terbaru 2026.',
          episodes: [
            { title: '[TREASURE MAP] EP.64 Parody Theater: My Boyfriend is TREASURE', vid: 'loz9ndSGWTw', q: 'TREASURE MAP EP.64', meta: '2023 · 1,9M+ Views' },
            { title: '[TREASURE MAP] EP.68 Veteran Babysitters Return', vid: 'loz9ndSGWTw', q: 'TREASURE MAP EP.68', meta: '2023 · 2,8M+ Views' },
            { title: '[TREASURE MAP] EP.78 Police & Thief Chase', vid: 'loz9ndSGWTw', q: 'TREASURE MAP EP.78', meta: '2024 · 1,2M+ Views' },
            { title: '[TREASURE MAP] EP.92 Jeoseungjeon Challenge', vid: 'loz9ndSGWTw', meta: 'Des 2026 · Terbaru' },
          ],
        },
        {
          id: 'v4', series: 'TMI', ep: 'TREASURE MAKER INTERACTION (Ep. 1–46+)', year: '2020–2026',
          tags: ['Behind The Scene', 'MV', 'MAMA'],
          desc: 'Rekaman di balik layar pemotretan editorial, perjalanan ke Bali, latihan dance, hingga MAMA.',
          episodes: [
            { title: 'TREASURE - [T.M.I] EP.1 TREASURE EDITORIAL vol.1', vid: 'K4LoMSQHn6E', meta: 'Jan 2020 · 2,1M+ Views' },
            { title: 'TREASURE - [T.M.I] EP.5 TREASURE in Bali', vid: '_2m2L2lB4xU', meta: 'Mei 2020 · 2,7M+ Views' },
            { title: "TREASURE - [T.M.I] EP.16 'MMM' Jacket Behind", vid: '_2m2L2lB4xU', q: 'T.M.I EP.16 MMM', meta: '2020 · Behind' },
            { title: "TREASURE - [T.M.I] EP.37 'BONA BONA' Dance Practice Behind", vid: 'qDmrKwQobQI', q: 'T.M.I EP.37 BONA BONA', meta: '2023 · 1,4M+ Views' },
            { title: "TREASURE - [T.M.I] EP.46 '2023 MAMA' Behind The Scenes", vid: '_2m2L2lB4xU', q: 'T.M.I EP.46 MAMA', meta: '2023 · Backstage' },
          ],
        },
        {
          id: 'v5', series: 'TMI_LOG', ep: 'Vlog Pribadi Member (Ep. 1–24+)', year: '2021–2025',
          tags: ['Vlog', 'Kamera Member', 'Studio'],
          desc: 'Kamera personal member saat jalan-jalan, belanja, membuat musik di studio, dan waktu luang.',
          episodes: [
            { title: 'TREASURE - [TMI_LOG] EP.1 ASAHI CAM', vid: 'SBkoMDSnq4s', meta: 'Okt 2021 · 1,6M+ Views' },
            { title: 'TREASURE - [TMI_LOG] EP.2 CHOI HYUN SUK CAM', vid: 'SBkoMDSnq4s', q: 'TMI_LOG EP.2', meta: '2021 · Hyun-suk' },
            { title: 'TREASURE - [TMI_LOG] EP.21 JUNKYU x HARUTO CAM', vid: 'Rabxpxlutbk', q: 'TMI_LOG EP.21', meta: '2023 · Unit Cam' },
            { title: 'TREASURE - [TMI_LOG] EP.23 CHOI HYUN SUK CAM', vid: 'Rabxpxlutbk', meta: 'Apr 2023 · Hyun-suk' },
          ],
        },
        {
          id: 'v6', series: 'Shining SOLO', ep: 'Season 1 (Ep. 1–10 Full)', year: '2024',
          tags: ['Variety', 'Romantic Castle', 'Tantangan'],
          desc: 'Acara realitas spesial di Castle di mana member bersaing menunjukkan pesona terbaik.',
          episodes: [
            { title: "[FULL] 'Shining SOLO' EP.1", vid: 'jmGg4aNw3q8', meta: 'Mar 2024 · 8,7M+ Views' },
            { title: "[FULL] 'Shining SOLO' EP.3", vid: '5alqGAU7z1o', meta: 'Mar 2024 · 6,2M+ Views' },
          ],
        },
        {
          id: 'v7', series: 'Web Drama', ep: "It's Okay, That's Friendship & The Mysterious Class", year: '2021',
          tags: ['Akting', 'Horor Sekolah', 'Misteri'],
          desc: 'Dua proyek akting ikonik TREASURE termasuk web drama misteri sekolah 8 episode.',
          episodes: [
            { title: "TREASURE - WEB DRAMA '남고괴담' (The Mysterious Class) EP.1", vid: 'B6-E9DBhIXo', meta: 'Nov 2021 · 11M+ Views' },
            { title: "TREASURE - WEB DRAMA '남고괴담' (The Mysterious Class) EP.2", vid: 'B6-E9DBhIXo', q: 'The Mysterious Class EP.2', meta: 'Nov 2021 · 6,5M+ Views' },
            { title: "It's Okay, That's Friendship (T-MAP Special Drama)", vid: 'B6-E9DBhIXo', q: "It's Okay, That's Friendship TREASURE", meta: '2021 · Spesial' },
          ],
        },
        {
          id: 'v8', series: 'TREASURE WORLD MAP', ep: 'Tur Dunia & VLOG Kota (Ep. 1–27+)', year: '2023–2026',
          tags: ['Travel', 'Tur Asia/Jepang', 'Kuliner'],
          desc: 'Catatan perjalanan konser di berbagai kota Asia dan Jepang bersama Teume lokal.',
          episodes: [
            { title: '[TREASURE WORLD MAP] EP.3 FUKUOKA', vid: 'TLAkAUXQamg', meta: 'Feb 2023 · 2M+ Views' },
            { title: '[TREASURE WORLD MAP] EP.20 SAITAMA', vid: 'oXDdXarZBUE', meta: 'Jul 2025 · Jepang' },
            { title: '[TREASURE WORLD MAP] EP.23 SHIZUOKA', vid: 'oXDdXarZBUE', q: 'TREASURE WORLD MAP EP.23 SHIZUOKA', meta: '2026 · 680K+ Views' },
            { title: '[TREASURE WORLD MAP] EP.25 NAGOYA', vid: 'MZIBCIn7QIY', q: 'TREASURE WORLD MAP EP.25 NAGOYA', meta: '2026 · 494K+ Views' },
            { title: '[TREASURE WORLD MAP] EP.27 KAOHSIUNG', vid: 'MZIBCIn7QIY', meta: 'Okt 2026 · Asia' },
          ],
        },
        {
          id: 'v9', series: 'Re:all TREASURE & Spesial', ep: 'Re:all TREASURE, 3-Minute, STUDIO (TRUZ), FACT CHECK & Cheering', year: '2020–2026',
          tags: ['Re:all', 'TRUZ', 'Fanchant'],
          desc: 'Kumpulan seri spesial termasuk kunjungan ke Indonesia & Thailand, 3-Minute TREASURE, TRUZ, FACT CHECK, serta Cheering Guide resmi.',
          episodes: [
            { title: '[Re:all TREASURE] EP.11 in Indonesia & Thailand', vid: 'JAdYMQ1454A', q: 'Re:all TREASURE EP.11', meta: 'Spesial Asia Tenggara' },
            { title: "TREASURE - 'BOY' Official Cheering Guide", vid: 'JAdYMQ1454A', meta: 'Agu 2020 · Fanchant' },
            { title: "TREASURE - 'JIKJIN' Official Cheering Guide", vid: 'hT30nWW2bzI', meta: 'Feb 2022 · Fanchant' },
            { title: "TREASURE - 'HELLO' Official Cheering Guide", vid: 'K-nleoCvP7A', meta: 'Okt 2022 · Fanchant' },
            { title: "TREASURE - 'BONA BONA' Official Cheering Guide", vid: 'qDmrKwQobQI', meta: 'Agu 2023 · Fanchant' },
            { title: "TREASURE - 'LAST NIGHT' Official Cheering Guide", vid: 'MO5rFGxGoo0', meta: 'Des 2024 · Fanchant' },
            { title: "TREASURE - 'IF I' Official Cheering Guide", vid: '_wmPoa0G27w', meta: 'Jun 2026 · Fanchant' },
          ],
        },
      ];
      let watched = JSON.parse(safeGet('pw_tr_variety_watched', '[]') || '[]');
      let seriesFilter = 'Semua';
      let vSearch = '';
      let activeVarId = varietyItems[1].id;
      const seriesList = ['Semua', 'YG TREASURE BOX', 'TREASURE MAP', 'TMI', 'TMI_LOG', 'Shining SOLO', 'Web Drama', 'TREASURE WORLD MAP', 'Re:all TREASURE & Spesial'];

      function renderVariety() {
        const list = varietyItems.filter(v =>
          (seriesFilter === 'Semua' || v.series === seriesFilter) &&
          (!vSearch || v.series.toLowerCase().includes(vSearch.toLowerCase()) || v.ep.toLowerCase().includes(vSearch.toLowerCase()) || v.tags.some(t => t.toLowerCase().includes(vSearch.toLowerCase())) || v.episodes.some(e => e.title.toLowerCase().includes(vSearch.toLowerCase())))
        );
        const active = list.find(x => x.id === activeVarId) || list[0];
        if (active) activeVarId = active.id;

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 class="text-xl sm:text-2xl font-extrabold">🎬 Arsip Lengkap Konten Variety &amp; Drama TREASURE</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Pilih seri di kiri untuk melihat daftar episode lengkap dengan thumbnail YouTube dan tautan tonton langsung.</p>
              </div>
              <input id="varSearchInp" type="text" value="${vSearch}" placeholder="Cari seri, episode, atau tema..." class="px-3.5 py-2 rounded-xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs w-full sm:w-64 focus:outline-none focus:border-purple-500" />
            </div>

            <div class="flex flex-wrap gap-1.5 text-[11px]">
              ${seriesList.map(s => `<button type="button" data-vs="${s}" class="vs-btn px-3 py-1 rounded-full font-bold ${seriesFilter === s ? 'pw-gradient text-white' : 'bg-[#F5F6FA] dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'}">${s}</button>`).join('')}
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div class="lg:col-span-6 space-y-3">
                ${list.map(v => {
                  const isW = watched.includes(v.id);
                  const isSel = active && v.id === active.id;
                  return `
                    <div data-vsel="${v.id}" class="vsel-card cursor-pointer p-4 rounded-2xl border transition ${isSel ? 'border-purple-500 bg-purple-500/10' : 'border-slate-200/70 dark:border-slate-800 bg-[#F5F6FA] dark:bg-[#0B0E1A] hover:border-purple-400'} space-y-2">
                      <div class="flex items-center justify-between text-[10px] font-bold">
                        <span class="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-500">${v.series}</span>
                        <span class="text-slate-400">${v.year} · ${v.episodes.length} Ep. Terdaftar</span>
                      </div>
                      <div class="flex items-center justify-between gap-2">
                        <h3 class="font-extrabold text-sm">${v.ep}</h3>
                        <button type="button" data-vw="${v.id}" class="vw-btn px-2.5 py-1 rounded-lg text-[10px] font-extrabold shrink-0 ${isW ? 'bg-emerald-500 text-slate-950' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'}">${isW ? '✓ Ditonton' : 'Tandai'}</button>
                      </div>
                      <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${v.desc}</p>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="lg:col-span-6 rounded-2xl p-4 sm:p-5 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-4">
                ${active ? `
                  <div>
                    <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-400">${active.series} • ${active.year}</span>
                    <h2 class="text-lg font-extrabold mt-1.5">${active.ep}</h2>
                    <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${active.desc}</p>
                  </div>
                  <div class="space-y-3">
                    <div class="text-[11px] font-extrabold uppercase text-slate-400">Daftar Episode &amp; Tautan YouTube</div>
                    ${active.episodes.map(ep => {
                      const ytUrl = ep.q
                        ? 'https://www.youtube.com/@TREASURE/search?query=' + encodeURIComponent(ep.q)
                        : 'https://www.youtube.com/watch?v=' + ep.vid;
                      return `
                        <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="group flex flex-col sm:flex-row gap-3 p-3 rounded-2xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 hover:border-purple-500 transition">
                          <img src="https://i.ytimg.com/vi/${ep.vid}/hqdefault.jpg" alt="${ep.title}" class="w-full sm:w-36 h-24 object-cover rounded-xl shrink-0 bg-slate-900" loading="lazy" />
                          <div class="flex flex-col justify-between min-w-0">
                            <div>
                              <div class="text-[10px] font-bold text-slate-400">${ep.meta}</div>
                              <div class="font-extrabold text-xs sm:text-sm group-hover:text-purple-400 transition line-clamp-2 mt-0.5">${ep.title}</div>
                            </div>
                            <span class="inline-flex items-center gap-1 text-[11px] font-extrabold text-rose-500 mt-2">▶ Tonton di YouTube ↗</span>
                          </div>
                        </a>
                      `;
                    }).join('')}
                  </div>
                ` : '<div class="text-xs text-slate-400">Tidak ada konten yang cocok dengan pencarian.</div>'}
              </div>
            </div>
          </section>
        `;
        document.getElementById('varSearchInp').oninput = (e) => { vSearch = e.target.value; renderVariety(); };
        container.querySelectorAll('.vs-btn').forEach(b => b.onclick = () => { seriesFilter = b.dataset.vs; renderVariety(); });
        container.querySelectorAll('.vsel-card').forEach(c => c.onclick = (e) => {
          if (e.target.closest('.vw-btn')) return;
          activeVarId = c.dataset.vsel;
          renderVariety();
        });
        container.querySelectorAll('.vw-btn').forEach(b => b.onclick = (e) => {
          e.stopPropagation();
          const id = b.dataset.vw;
          watched = watched.includes(id) ? watched.filter(x => x !== id) : [...watched, id];
          safeSet('pw_tr_variety_watched', JSON.stringify(watched));
          renderVariety();
        });
      }
      renderVariety();
      return;
    }

    if (key === 'pcBinder') {
      const pcEras = [
        { year: '2020', label: '2020 · THE FIRST STEP : CHAPTER ONE (BOY)' },
        { year: '2020', label: '2020 · THE FIRST STEP : CHAPTER TWO (I LOVE YOU)' },
        { year: '2020', label: '2020 · THE FIRST STEP : CHAPTER THREE (MMM)' },
        { year: '2021', label: '2021 · THE FIRST STEP : TREASURE EFFECT' },
        { year: '2022', label: '2022 · THE SECOND STEP : CHAPTER ONE (JIKJIN)' },
        { year: '2022', label: '2022 · THE SECOND STEP : CHAPTER TWO (HELLO)' },
        { year: '2023', label: '2023 · REBOOT (2nd Full Album)' },
        { year: '2024', label: '2024 · KING KONG & LAST NIGHT' },
        { year: '2025', label: '2025 · PLEASURE / YELLOW' },
        { year: '2026', label: '2026 · Era 2026 (IF I & SHOCK)' },
      ];
      const years = ['Semua', '2020', '2021', '2022', '2023', '2024', '2025', '2026'];
      let pcStatus = JSON.parse(safeGet('pw_tr_pc_binder', '{}') || '{}');
      let pcYear = 'Semua';
      let pcEra = pcEras[0].label;

      function renderBinder() {
        const eraOptions = pcEras.filter(e => pcYear === 'Semua' || e.year === pcYear);
        if (!eraOptions.some(e => e.label === pcEra)) pcEra = eraOptions[0].label;

        const totalAll = pcEras.length * TREASURE_MEMBERS.length;
        const ownedCount = Object.values(pcStatus).filter(v => v === 'owned').length;
        const wishCount = Object.values(pcStatus).filter(v => v === 'wish').length;

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 class="text-xl sm:text-2xl font-extrabold">🃏 Koleksi Photocard Virtual (PC Binder)</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Pilih tahun &amp; era lewat dropdown di bawah, lalu klik kartu untuk menandai <strong>Kosong → ⭐ Wishlist → ✓ Punya</strong>.</p>
              </div>
              <div class="flex items-center gap-2 text-xs font-bold">
                <span class="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500">✓ Punya: ${ownedCount}/${totalAll}</span>
                <span class="px-3 py-1 rounded-full bg-amber-500/15 text-amber-500">⭐ Wishlist: ${wishCount}</span>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label class="font-bold block mb-1 text-slate-500 dark:text-slate-400">Tahun Rilis (2020–2026)</label>
                <select id="pcYearSel" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold focus:outline-none">
                  ${years.map(y => `<option value="${y}" ${y === pcYear ? 'selected' : ''}>${y === 'Semua' ? 'Semua Tahun (2020–2026)' : 'Tahun ' + y}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="font-bold block mb-1 text-slate-500 dark:text-slate-400">Era / Album</label>
                <select id="pcEraSel" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold focus:outline-none">
                  ${eraOptions.map(e => `<option value="${e.label}" ${e.label === pcEra ? 'selected' : ''}>${e.label}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              ${TREASURE_MEMBERS.map((m, idx) => {
                const pid = pcEra + '_' + m.name;
                const st = pcStatus[pid] || 'none';
                const badge = st === 'owned' ? '✓ Punya' : (st === 'wish' ? '⭐ Wishlist' : 'Belum Ada');
                const cls = st === 'owned'
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : (st === 'wish' ? 'border-amber-400 bg-amber-500/10' : 'border-slate-200/70 dark:border-slate-800 bg-[#F5F6FA] dark:bg-[#0B0E1A]');
                return `
                  <button type="button" data-pid="${pid}" class="pc-card-btn text-left p-4 rounded-2xl border ${cls} transition hover:-translate-y-0.5 space-y-2">
                    <div class="flex items-center justify-between text-[10px] font-bold">
                      <span class="text-slate-400">#${idx + 1}</span>
                      <span class="${st === 'owned' ? 'text-emerald-500' : (st === 'wish' ? 'text-amber-500' : 'text-slate-400')}">${badge}</span>
                    </div>
                    <div class="h-20 rounded-xl bg-gradient-to-br from-purple-500/20 to-sky-500/15 flex items-center justify-center text-2xl">💎</div>
                    <div>
                      <div class="font-extrabold text-xs truncate">${m.name}</div>
                      <div class="text-[10px] text-slate-400 truncate">${pcEra.split('·')[0].trim()}</div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </section>
        `;
        document.getElementById('pcYearSel').onchange = (e) => { pcYear = e.target.value; renderBinder(); };
        document.getElementById('pcEraSel').onchange = (e) => { pcEra = e.target.value; renderBinder(); };
        container.querySelectorAll('.pc-card-btn').forEach(b => b.onclick = () => {
          const pid = b.dataset.pid;
          const cur = pcStatus[pid] || 'none';
          pcStatus[pid] = cur === 'none' ? 'wish' : (cur === 'wish' ? 'owned' : 'none');
          safeSet('pw_tr_pc_binder', JSON.stringify(pcStatus));
          renderBinder();
        });
      }
      renderBinder();
      return;
    }

    if (key === 'fanchant') {
      const fanchants = [
  {
    "id": "goingcrazy",
    "title": "GOING CRAZY (미쳐가네)",
    "era": "2019 · YG Treasure Box",
    "bpm": "116 BPM",
    "yt": "",
    "src": "",
    "lines": [
      {
        "text": "Oneuldo nan neoreul barabogo isseo",
        "chant": false
      },
      {
        "text": "Neul daedab eopneun neoreul dashi bulleobwa",
        "chant": false
      },
      {
        "text": "Hajiman neoye du nunen naman eopneun geot gata",
        "chant": false
      },
      {
        "text": "I'm going crazy (GOING CRAZY!)",
        "chant": true
      },
      {
        "text": "Roll, action! Gamjeongi moribi dwaesseo",
        "chant": false
      },
      {
        "text": "Yeongiramyeon igeoseun mesodeu",
        "chant": false
      },
      {
        "text": "Hajiman hyeonshire",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Saeroun neukkimi neukkimi",
        "chant": false
      },
      {
        "text": "Call me freaky freaky boy",
        "chant": false
      },
      {
        "text": "Bebekkoin uri body",
        "chant": false
      },
      {
        "text": "Wae nan neoege dagagalsurok",
        "chant": false
      },
      {
        "text": "Neon nae gyeoteseo meoreojineunji",
        "chant": false
      },
      {
        "text": "Nan neoye gyeote hangsang sumeul shwigo shipeunde",
        "chant": false
      },
      {
        "text": "Neon naye mameul moreuni",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:Michyeogane} naneun {g:michyeogane}",
        "chant": true
      },
      {
        "text": "{g:Michyeogane} nege {g:michyeogane} (TREASURE!)",
        "chant": true
      },
      {
        "text": "Nan neoege ppajyeoisseo",
        "chant": false
      },
      {
        "text": "Neol saranghago isseo",
        "chant": false
      },
      {
        "text": "This must be crazy love",
        "chant": false
      },
      {
        "text": "This must be crazy love",
        "chant": false
      },
      {
        "text": "Honjamane sarangeun hagi shireo",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "This is crazy love (CRAZY LOVE!)",
        "chant": true
      },
      {
        "text": "Boijido anne",
        "chant": false
      },
      {
        "text": "Neowa na mildang hago isseo",
        "chant": false
      },
      {
        "text": "Gyesok jabhil deut mal deut",
        "chant": false
      },
      {
        "text": "Namgigo ganeun hyanggiga neomuna jiteo",
        "chant": false
      },
      {
        "text": "Nareul michin deushi chumeul chumyeo ne ireumeul wechyeo",
        "chant": false
      },
      {
        "text": "24/7 a day gomin maeil hae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Nae meorissok gyesok maemdora crazy",
        "chant": false
      },
      {
        "text": "Wae nan neoege dagagalsurok",
        "chant": false
      },
      {
        "text": "Neon nae gyeoteseo meoreojineunji",
        "chant": false
      },
      {
        "text": "Nan neoye gyeote hangsang sumeul shwigo shipeunde",
        "chant": false
      },
      {
        "text": "Neon naye mameul moreuni",
        "chant": false
      },
      {
        "text": "{g:Michyeogane} naneun {g:michyeogane}",
        "chant": true
      },
      {
        "text": "{g:Michyeogane} nege {g:michyeogane} (TREASURE!)",
        "chant": true
      },
      {
        "text": "Nan neoege ppajyeoisseo",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Neol saranghago isseo",
        "chant": false
      },
      {
        "text": "This must be crazy love",
        "chant": false
      },
      {
        "text": "This must be crazy love",
        "chant": false
      },
      {
        "text": "Honjamane sarangeun hagi shireo",
        "chant": false
      },
      {
        "text": "This is crazy love (CRAZY LOVE!)",
        "chant": true
      },
      {
        "text": "Ojik neol saranghago isseo",
        "chant": false
      },
      {
        "text": "Nae maeumeun neol gidarigo isseo",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Hajiman neon oneuldo naege eopneun geot gata",
        "chant": false
      },
      {
        "text": "Apman bwa ojik neomaneul hyanghae dallyeogago isseo",
        "chant": false
      },
      {
        "text": "Gakkeum sseureojyeodo dwae (I'LL NEVER GIVE UP!)",
        "chant": true
      },
      {
        "text": "Nareul jabajwo naye nalgaega dweeo ttwija haneulwiro",
        "chant": false
      },
      {
        "text": "Jeoldae pogi mothae (WE GOING ALL THE WAY!)",
        "chant": true
      },
      {
        "text": "This must be crazy love",
        "chant": false
      },
      {
        "text": "Crazy love",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "This must be crazy love",
        "chant": false
      },
      {
        "text": "Crazy love",
        "chant": false
      },
      {
        "text": "Honjamane sarangeun hagi shireo",
        "chant": false
      },
      {
        "text": "This is crazy love (TREASURE!)",
        "chant": true
      }
    ]
  },
  {
    "id": "boy",
    "title": "BOY",
    "era": "2020 · The First Step: Chapter One",
    "bpm": "126 BPM",
    "yt": "JAdYMQ1454A",
    "src": "",
    "lines": [
      {
        "text": "Woah Oh Yeah Yeah",
        "chant": false
      },
      {
        "text": "Neon machi beautiful Danger",
        "chant": false
      },
      {
        "text": "Chyeodabol su eopseo neomu nunbusin Halo",
        "chant": false
      },
      {
        "text": "Nuneul garyeobwado sumgyeobwado",
        "chant": false
      },
      {
        "text": "Neon jeongmal Different heeonaol su eopseo",
        "chant": false
      },
      {
        "text": "Teojildeuthan nae Heartbeat",
        "chant": false
      },
      {
        "text": "Bureul jilleo Oh Oh Oh deo Oh Oh Oh",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Oh no ontong meoritsogi Messed up",
        "chant": false
      },
      {
        "text": "Yo oneulttara michigesseo",
        "chant": false
      },
      {
        "text": "You're so beautiful malhago sipeo",
        "chant": false
      },
      {
        "text": "Nuneul majuchin sungan ijeonui nan mollasseosseo naui taip",
        "chant": false
      },
      {
        "text": "Neon jeongmal Special Treasure",
        "chant": false
      },
      {
        "text": "Yeah I'm gonna be the one neoreul wonhae",
        "chant": false
      },
      {
        "text": "Unmyeongieotdeon geotcheoreom Yeah",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Sumaneun saramdeul sok neoman boyeo (TREASURE!)",
        "chant": true
      },
      {
        "text": "I can make you happy nan kkok neoyeoyaman hae Girl",
        "chant": false
      },
      {
        "text": "Mameul yeoreojwo",
        "chant": false
      },
      {
        "text": "I just wanna be your boy (Gomawo! Teurejeo Maeikeo!)",
        "chant": true
      },
      {
        "text": "I'll be your boy (Neol hyanghae! Dallilge!)",
        "chant": true
      },
      {
        "text": "Mameul yeoreojwo",
        "chant": false
      },
      {
        "text": "Be my be my be my girl",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "I'll be your boy",
        "chant": false
      },
      {
        "text": "Be my be my be my",
        "chant": false
      },
      {
        "text": "I just wanna be your boy",
        "chant": false
      },
      {
        "text": "Jigeum mak jigeum mak",
        "chant": false
      },
      {
        "text": "Nuni meoreobeoril geonman gateum sum makineun areumdaum",
        "chant": false
      },
      {
        "text": "I'm so addicted to you can't control",
        "chant": false
      },
      {
        "text": "Kokkeute danggyeo neoui hyanggi",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Buljangnaneun geuman sarangeuro chaewo yeolgi",
        "chant": false
      },
      {
        "text": "I'm runnin' and runnin' and neol wihaeseoramyeon nan",
        "chant": false
      },
      {
        "text": "Jeonbu da georeo Ride Or Die",
        "chant": false
      },
      {
        "text": "Unmyeongieotdeon geotcheoreom Yeah",
        "chant": false
      },
      {
        "text": "Sumaneun saramdeul sok neoman boyeo (TREASURE!)",
        "chant": true
      },
      {
        "text": "I can make you happy nan kkok neoyeoyaman hae Girl",
        "chant": false
      },
      {
        "text": "Mameul yeoreojwo",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "I just wanna be your boy (Gomawo! Teurejeo Maeikeo!)",
        "chant": true
      },
      {
        "text": "I'll be your boy (Neol hyanghae! Dallilge!)",
        "chant": true
      },
      {
        "text": "Mameul yeoreojwo",
        "chant": false
      },
      {
        "text": "Be my be my be my girl",
        "chant": false
      },
      {
        "text": "I'll be your boy",
        "chant": false
      },
      {
        "text": "Be my be my be my",
        "chant": false
      },
      {
        "text": "I just wanna be your boy",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Eodiseodeun bitna neoneun naui yeowang",
        "chant": false
      },
      {
        "text": "I'mma ride for you I'mma ride or die for you girl",
        "chant": false
      },
      {
        "text": "Baby I'll be yours Baby I'll be yours",
        "chant": false
      },
      {
        "text": "But you're so far away ije mameul yeoreojwo",
        "chant": false
      },
      {
        "text": "I'm gonna be your boy",
        "chant": false
      },
      {
        "text": "(Choi Hyunsuk! Jihoon! Yoshi!)",
        "chant": true
      },
      {
        "text": "I'll be your boy",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "(Junkyu! Mashiho! Yoon Jaehyuk!)",
        "chant": true
      },
      {
        "text": "(Mameul yeoreojwo!)",
        "chant": true
      },
      {
        "text": "Be my be my be my girl",
        "chant": false
      },
      {
        "text": "(Asahi! Bang Yedam!)",
        "chant": true
      },
      {
        "text": "Nae mamgwa gatdamyeon",
        "chant": false
      },
      {
        "text": "(Doyoung! Haruto!)",
        "chant": true
      },
      {
        "text": "Be my be my be my",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "(Park Jeongwoo! So Junghwan!)",
        "chant": true
      },
      {
        "text": "(Teurejeo!)",
        "chant": true
      },
      {
        "text": "I just wanna be your boy (BOY!)",
        "chant": true
      },
      {
        "text": "Da piryo eopseo nawa soneul japgo Run Shh Treasure",
        "chant": false
      },
      {
        "text": "Oh Oh Oh Oh Oh Oh Oh Oh",
        "chant": false
      },
      {
        "text": "Na Na Na Na Na Now",
        "chant": false
      },
      {
        "text": "Oh Oh Oh Oh Oh Oh",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Mameul yeoreojwo",
        "chant": false
      },
      {
        "text": "Oh Oh Oh Oh Oh Oh Oh Oh",
        "chant": false
      },
      {
        "text": "Na Na Na Na Na Now",
        "chant": false
      },
      {
        "text": "Oh Oh Oh Oh Oh Oh",
        "chant": false
      },
      {
        "text": "I'm gonna be your boy",
        "chant": false
      }
    ]
  },
  {
    "id": "iloveyou",
    "title": "I LOVE YOU (사랑해)",
    "era": "2020 · The First Step: Chapter Two",
    "bpm": "125 BPM",
    "yt": "NydNKhmqMDY",
    "src": "https://www.kpopchords.com/chant/treasure-i-love-you-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "tteoollin ne saenggage",
        "chant": false
      },
      {
        "text": "meoriga jom bokjapae",
        "chant": false
      },
      {
        "text": "kkaejil geonman gata",
        "chant": false
      },
      {
        "text": "gadeukan Fantasy",
        "chant": false
      },
      {
        "text": "gunggeumhan Mystery",
        "chant": false
      },
      {
        "text": "jebal hinteureul jwo (jeongdabeun saranghae)",
        "chant": true
      },
      {
        "text": "sasohan geot hanakkaji neol ttarahae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "silsuhan geon anya jayeonseureopge Yeah",
        "chant": false
      },
      {
        "text": "imi mome gipge baein neoran hyanggie",
        "chant": false
      },
      {
        "text": "jungdogi dwae beorin geoya",
        "chant": false
      },
      {
        "text": "neo eopsin nan amugeotdo mot hae (amugeotdo)",
        "chant": true
      },
      {
        "text": "naega babo gata boigetji Yeah",
        "chant": false
      },
      {
        "text": "simjangi neo eopsin ttwijil mothae (ttwijil mothae)",
        "chant": true
      },
      {
        "text": "meoributeo balkkeutkkaji modu",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "da saranghae (teurejeo saranghae yeongwonhi)",
        "chant": true
      },
      {
        "text": "neol saranghae (oneuldo teurejeo saranghae)",
        "chant": true
      },
      {
        "text": "neol saranghae (naeil deo teurejeo saranghae)",
        "chant": true
      },
      {
        "text": "neol saranghae",
        "chant": false
      },
      {
        "text": "jamkkanui bulssiga peojyeo Flame",
        "chant": false
      },
      {
        "text": "jeoldaero beoseonaji ma nae Frame",
        "chant": false
      },
      {
        "text": "bupiga keojin nae gamjeongi 100%",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "neoro chaolla nae pume Come on in",
        "chant": false
      },
      {
        "text": "Come on in come on in naegero neon",
        "chant": false
      },
      {
        "text": "naman barabwa tteugeoun taeyangcheoreom",
        "chant": false
      },
      {
        "text": "mamdaero nae mameul dwijibeo noko",
        "chant": false
      },
      {
        "text": "doraseoji ma! nae soneul jaba",
        "chant": false
      },
      {
        "text": "bakke mot naga neo ttaemae michyeo",
        "chant": false
      },
      {
        "text": "juche mot haneun Beast",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "dalbit arae nege norael bulleo",
        "chant": false
      },
      {
        "text": "deullini Where u at? My boo",
        "chant": false
      },
      {
        "text": "neo eopsin nan amugeotdo mot hae (amugeotdo)",
        "chant": true
      },
      {
        "text": "naega babo gata boigetji Yeah",
        "chant": false
      },
      {
        "text": "simjangi neo eopsin ttwijil mothae (ttwijil mothae)",
        "chant": true
      },
      {
        "text": "meoributeo balkkeutkkaji modu",
        "chant": false
      },
      {
        "text": "da saranghae (teurejeo saranghae yeongwonhi)",
        "chant": true
      },
      {
        "text": "neol saranghae (oneuldo teurejeo saranghae)",
        "chant": true
      },
      {
        "text": "neol saranghae (naeil deo teurejeo saranghae)",
        "chant": true
      },
      {
        "text": "neol saranghae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Oh my god (Oh my god)",
        "chant": true
      },
      {
        "text": "maeil Up and down (Up and down)",
        "chant": true
      },
      {
        "text": "geonjohan nal heumppeok jeoksin geon neoya",
        "chant": false
      },
      {
        "text": "maeil bam neoran saram ttaemae",
        "chant": false
      },
      {
        "text": "michyeo beorin geoya",
        "chant": false
      },
      {
        "text": "suwi jojeol silpaeya OH OH OH",
        "chant": false
      },
      {
        "text": "neo eopsin nan amugeotdo mot hae (amugeotdo)",
        "chant": true
      },
      {
        "text": "naega babo gata boigetji Yeah",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "simjangi neo eopsin ttwijil mothae (ttwijil mothae)",
        "chant": true
      },
      {
        "text": "meoributeo balkkeutkkaji modu",
        "chant": false
      },
      {
        "text": "We goin' hard deo tteugeopge",
        "chant": false
      },
      {
        "text": "LA LA LA LA LA",
        "chant": false
      },
      {
        "text": "We make it pop bultaeulge",
        "chant": false
      },
      {
        "text": "LA LA LA LA LA",
        "chant": false
      },
      {
        "text": "Put your hands up In the air Say",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "LA LA LA LA LA",
        "chant": false
      },
      {
        "text": "Let's make love Hey",
        "chant": false
      },
      {
        "text": "Let's make love Hey",
        "chant": false
      },
      {
        "text": "da saranghae",
        "chant": false
      },
      {
        "text": "(Choi Hyunsuk! Park Jihoon! Yoshi! Kim Junkyu!)",
        "chant": true
      },
      {
        "text": "neol saranghae",
        "chant": false
      },
      {
        "text": "(Mashiho! Yoon Jaehyuk!)",
        "chant": true
      },
      {
        "text": "(sa.rang.hae!)",
        "chant": true
      },
      {
        "text": "neol saranghae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "(Asahi! Bang Yedam! Kim Doyoung! Haruto!)",
        "chant": true
      },
      {
        "text": "neol saranghae",
        "chant": false
      },
      {
        "text": "(Park Jeongwoo! So Junghwan!)",
        "chant": true
      },
      {
        "text": "(Treasure saranghae!)",
        "chant": true
      }
    ]
  },
  {
    "id": "mmm",
    "title": "MMM (음)",
    "era": "2020 · The First Step: Chapter Three",
    "bpm": "108 BPM",
    "yt": "VZeRG8pdgBk",
    "src": "https://www.kpopchords.com/chant/treasure-mmm-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "(Choi Hyunsuk! Park Jihoon! Yoshi! Kim Junkyu! Mashiho! Yoon Jaehyuk!)",
        "chant": true
      },
      {
        "text": "(Asahi! Bang Yedam! Kim Doyoung! Haruto! Park Jeongwoo! So Junghwan!)",
        "chant": true
      },
      {
        "text": "Let me treasure you, treasure you",
        "chant": false
      },
      {
        "text": "Treasure you",
        "chant": false
      },
      {
        "text": "kkamjjagiya! (yaya)",
        "chant": true
      },
      {
        "text": "neoreul bomyeon ibi beoreojyeo hwaljjak",
        "chant": false
      },
      {
        "text": "nunbusin biche nuni meoreo nae palja",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "tto ne saenggageul hago itji maeil bam (maeil bam)",
        "chant": true
      },
      {
        "text": "cheongugui hyanggireul mata naraolla",
        "chant": false
      },
      {
        "text": "modeun ge wanbyeokan oneuri baro",
        "chant": false
      },
      {
        "text": "D-day day day day day day",
        "chant": false
      },
      {
        "text": "dulmanui bimireul mandeureoboja",
        "chant": false
      },
      {
        "text": "My babe babe babe babe babe babe",
        "chant": false
      },
      {
        "text": "jayeonseure nan neol rideuhaneun rideoga dwae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "sasireun neol bomyeon tteollyeo",
        "chant": false
      },
      {
        "text": "ginjanghae nal gudeo beorige mandeuneun medusa",
        "chant": false
      },
      {
        "text": "neoman bomyeon nolla gamtanhae (urin neohuil bomyeon gamtanhae)",
        "chant": true
      },
      {
        "text": "neoui gyeoteuro eodideun dallyeoga",
        "chant": false
      },
      {
        "text": "Runnin' runnin' runnin'",
        "chant": false
      },
      {
        "text": "geurae naya (neoya)",
        "chant": true
      },
      {
        "text": "geommeogeul pillyo eopjana nae son jaba (jaba)",
        "chant": true
      },
      {
        "text": "mujogeon nal mideo You know what I'm sayin' (sayin')",
        "chant": true
      },
      {
        "text": "geurae jigeum geu nunbicheuro",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "nareul chyeodabol ttae",
        "chant": false
      },
      {
        "text": "teojil geot gata neo ttaemae Mmm",
        "chant": false
      },
      {
        "text": "jigeum nae simjangi Mmm",
        "chant": false
      },
      {
        "text": "michin geot gata Mmm",
        "chant": false
      },
      {
        "text": "Let me treasure you, treasure you",
        "chant": false
      },
      {
        "text": "teojil geot gata neo ttaemae Mmm",
        "chant": false
      },
      {
        "text": "wiheomhae jigeum Mmm bisangsatae Mmm",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Let me treasure you, treasure you",
        "chant": false
      },
      {
        "text": "teojil geot gata neo ttaemae",
        "chant": false
      },
      {
        "text": "neol jom deo wonhae aewonhae Want some more",
        "chant": false
      },
      {
        "text": "Yeah neon nae mureupi ttange dake mandeureo yuilhae",
        "chant": false
      },
      {
        "text": "i han mom bachigopeun yeowangiya",
        "chant": false
      },
      {
        "text": "neon machi myeongjak gata pilteo ttawin pillyo eopji",
        "chant": false
      },
      {
        "text": "eok soriga nawa geu gapseun gamjeong bulga",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "neoman bomyeon nolla gamtanhae (urin neohuil bomyeon gamtanhae)",
        "chant": true
      },
      {
        "text": "neoui gyeoteuro eodideun dallyeoga",
        "chant": false
      },
      {
        "text": "Runnin' runnin' runnin'",
        "chant": false
      },
      {
        "text": "geurae naya (neoya)",
        "chant": true
      },
      {
        "text": "geommeogeul pillyo eopjana nae son jaba (jaba)",
        "chant": true
      },
      {
        "text": "mujogeon nal mideo You know what I'm sayin' (sayin')",
        "chant": true
      },
      {
        "text": "geurae jigeum geu nunbicheuro",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "nareul chyeodabol ttae",
        "chant": false
      },
      {
        "text": "teojil geot gata neo ttaemae Mmm",
        "chant": false
      },
      {
        "text": "jigeum nae simjangi Mmm",
        "chant": false
      },
      {
        "text": "michin geot gata Mmm",
        "chant": false
      },
      {
        "text": "Let me treasure you, treasure you",
        "chant": false
      },
      {
        "text": "teojil geot gata neo ttaemae Mmm",
        "chant": false
      },
      {
        "text": "wiheomhae jigeum Mmm bisangsatae Mmm",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Let me treasure you, treasure you",
        "chant": false
      },
      {
        "text": "neoui geu misoro nae gipeun hansumeul nallyeojwo (nal.lyeo.jul.gye.jeo.meol.li)",
        "chant": true
      },
      {
        "text": "jigeum i neukkimi jeo haneure daeul ttaekkaji (neo.ra.myeon.daeul.su.iss.eo)",
        "chant": true
      },
      {
        "text": "jogeum deo nopeun got gureum wireul geotgo sipeo (gu.reum.wi.ham.kke.geot.ja)",
        "chant": true
      },
      {
        "text": "neoreul bol ttaemada kkumeseo kkaego sipji ana (kkae.ji.an.a.yeong.won.hi)",
        "chant": true
      },
      {
        "text": "dareun yeojan chyeodado an bwa nan",
        "chant": false
      },
      {
        "text": "naegen ojik yeojan neo hanaya",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "amman bomyeo ttwineun gyeongjuma nan",
        "chant": false
      },
      {
        "text": "neoman bomyeon nae simjangi",
        "chant": false
      },
      {
        "text": "papa papapa papa papapa FIRE",
        "chant": false
      },
      {
        "text": "naegen ojik yeojan neo hanaya",
        "chant": false
      },
      {
        "text": "bulkkeunbulkkeun taoreuneun nae mam",
        "chant": false
      },
      {
        "text": "neoman bomyeon nae simjangi",
        "chant": false
      },
      {
        "text": "papa papapa papa papapa FIRE",
        "chant": false
      }
    ]
  },
  {
    "id": "mytreasure",
    "title": "MY TREASURE",
    "era": "2021 · The First Step: Treasure Effect",
    "bpm": "122 BPM",
    "yt": "jCmIqZsM4YM",
    "src": "https://www.kpopchords.com/chant/treasure-my-treasure-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "jichin haneulbit haeneun jamdeulgo",
        "chant": false
      },
      {
        "text": "barami bulmyeon da jinagago isseo",
        "chant": false
      },
      {
        "text": "kkumeseo kkaen deut dasi saeropge",
        "chant": false
      },
      {
        "text": "It's alright jal dwel geoya",
        "chant": false
      },
      {
        "text": "takae mami dapdapae sumeul swil suga eopjana",
        "chant": false
      },
      {
        "text": "I wanna go back to the good times",
        "chant": false
      },
      {
        "text": "ha- hansumman nawa",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "gabyeopge amu noraena teureonoko",
        "chant": false
      },
      {
        "text": "neowa chumchugo sipeo (Let's Dance!)",
        "chant": true
      },
      {
        "text": "biga geuchimyeon malgeun haneuri uril gidarideut",
        "chant": false
      },
      {
        "text": "deo joeun nari balga ol geoya",
        "chant": false
      },
      {
        "text": "gyeoul kkeute bomi wa",
        "chant": false
      },
      {
        "text": "ganeun gil eodideun kkot pil geoya",
        "chant": false
      },
      {
        "text": "neo boran deusi",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "It's gonna be alright C'mon",
        "chant": false
      },
      {
        "text": "geokjeong ma",
        "chant": false
      },
      {
        "text": "han beon deo tteugeopge useojwo (hey) tteugeopge! (ho)",
        "chant": true
      },
      {
        "text": "useul ttae deo yeppeo neon",
        "chant": false
      },
      {
        "text": "himeul nae",
        "chant": false
      },
      {
        "text": "urin gyeolguk binnal teni (hey)",
        "chant": true
      },
      {
        "text": "gameun nuneul tteo (ho)",
        "chant": true
      },
      {
        "text": "You're the only one TREASURE",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "andwemyeon eottae dasi sijakae",
        "chant": false
      },
      {
        "text": "deoneun ulji mayo",
        "chant": false
      },
      {
        "text": "naeiri ol ttae binnaneun jonjae",
        "chant": false
      },
      {
        "text": "You're the only one TREASURE",
        "chant": false
      },
      {
        "text": "It's all good day",
        "chant": false
      },
      {
        "text": "sangmakaejyeo beorin segye",
        "chant": false
      },
      {
        "text": "bunwigiga neomu deep hae (neomu deep hae)",
        "chant": true
      },
      {
        "text": "haengboge galjeungeul neukkyeo wonhae oasiseu",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "pillyohae haneure pray",
        "chant": false
      },
      {
        "text": "We can believe hangsang geuraetdeusi",
        "chant": false
      },
      {
        "text": "useumeul ilchi ma jeoldaero",
        "chant": false
      },
      {
        "text": "doraogetji haengbokadeon geu nal geuttaero",
        "chant": false
      },
      {
        "text": "We're gonna be ok",
        "chant": false
      },
      {
        "text": "bi geuchigo malgeun nari ol ttae (yeah yeah)",
        "chant": true
      },
      {
        "text": "urin haengbokaejigo yea",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "eonjena naegero waseo soneul jaba",
        "chant": false
      },
      {
        "text": "nunmuljocha himi dwel geoya",
        "chant": false
      },
      {
        "text": "amu geokjeong haji ma",
        "chant": false
      },
      {
        "text": "ne mamdaero meotdaero",
        "chant": false
      },
      {
        "text": "jeulgineun geoya nam boran deusi",
        "chant": false
      },
      {
        "text": "It's gonna be alright C'mon",
        "chant": false
      },
      {
        "text": "geokjeong ma",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "han beon deo tteugeopge useojwo (hey) tteugeopge! (ho)",
        "chant": true
      },
      {
        "text": "useul ttae deo yeppeo neon",
        "chant": false
      },
      {
        "text": "himeul nae",
        "chant": false
      },
      {
        "text": "urin gyeolguk binnal teni (hey)",
        "chant": true
      },
      {
        "text": "gameun nuneul tteo (ho)",
        "chant": true
      },
      {
        "text": "You're the only one TREASURE",
        "chant": false
      },
      {
        "text": "jiteun saebyeok jina",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "jamdeureotdeon haega tteoolla",
        "chant": false
      },
      {
        "text": "urireul bichumyeon sideureotdeon haengbokgwa",
        "chant": false
      },
      {
        "text": "piji mothan sarangi dasi jaranal teni",
        "chant": false
      },
      {
        "text": "Never give up MY TREASURE",
        "chant": false
      },
      {
        "text": "All we need is love",
        "chant": false
      },
      {
        "text": "geokjeong ma han beon deo tteugeopge useojwo",
        "chant": false
      },
      {
        "text": "useul ttae deo yeppeo neon",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "himeul nae Just for me",
        "chant": false
      },
      {
        "text": "neoneun deo binnal teni",
        "chant": false
      },
      {
        "text": "You're the only one",
        "chant": false
      },
      {
        "text": "You're my TREASURE",
        "chant": false
      },
      {
        "text": "andwemyeon eottae dasi sijakae",
        "chant": false
      },
      {
        "text": "deoneun ulji mayo",
        "chant": false
      },
      {
        "text": "naeiri ol ttae binnaneun jonjae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "You're the only one TREASURE",
        "chant": false
      },
      {
        "text": "mothamyeon eottae dasi sijakae",
        "chant": false
      },
      {
        "text": "keuge useobwayo",
        "chant": false
      },
      {
        "text": "naeiri ol ttae binnaneun jonjae",
        "chant": false
      },
      {
        "text": "You're the only one TREASURE",
        "chant": false
      }
    ]
  },
  {
    "id": "jikjin",
    "title": "JIKJIN (직진)",
    "era": "2022 · The Second Step: Chapter One",
    "bpm": "112 BPM",
    "yt": "hT30nWW2bzI",
    "src": "https://www.kpopchords.com/chant/treasure-jikjin-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "japil deut japiji anneun singiru gata neon",
        "chant": false
      },
      {
        "text": "(Ooh-ooh-ooh-ooh-ooh-ooh)",
        "chant": true
      },
      {
        "text": "wol hwa su mok geum to il ne saenggage nan michyeoga",
        "chant": false
      },
      {
        "text": "I'm addicted to your love",
        "chant": false
      },
      {
        "text": "I'm on fire, bulbuteun i gamjeong meomchul sun eopseo",
        "chant": false
      },
      {
        "text": "gipge ppajyeo, cheoncheonhi ne ane jamgigo sipeo",
        "chant": false
      },
      {
        "text": "igeon jungdogiya, I just can't get enough",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "nan neoreul hyanghae diving jeonbu all in",
        "chant": false
      },
      {
        "text": "heeonal su eomneun kkeullim",
        "chant": false
      },
      {
        "text": "You're the one, gidaryeowasseo",
        "chant": false
      },
      {
        "text": "barabolsurok areumdawo",
        "chant": false
      },
      {
        "text": "You're the sun, garil su eopseo",
        "chant": false
      },
      {
        "text": "du nuni meoreodo",
        "chant": false
      },
      {
        "text": "neoegero {g:jikjin} Ooh (teurejeoreul hyanghae) {g:jikjin}",
        "chant": true
      },
      {
        "text": "neoegero {g:jikjin} Ooh (teurejeoreul hyanghae) {g:jikjin}",
        "chant": true
      },
      {
        "text": "pedal to the metal, whoa",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Yo, neoegero {g:jikjin}, sarange michim",
        "chant": true
      },
      {
        "text": "dareun nyeoseokdeureun ssak da bikira",
        "chant": false
      },
      {
        "text": "donge beonjjeok natanan nae banjjok",
        "chant": false
      },
      {
        "text": "geu nunbusin useume hollyeo (yeah)",
        "chant": true
      },
      {
        "text": "nan yeoneu gilchiwaneun dareum (wa)",
        "chant": true
      },
      {
        "text": "heotdidiji anneun balgeoreum (wa)",
        "chant": true
      },
      {
        "text": "imi jeongdabeun neo jeonghaejyeo",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "eojjeol su eopjana Wassup!",
        "chant": false
      },
      {
        "text": "geunyang {g:jikjin}",
        "chant": true
      },
      {
        "text": "No, no rules, no jichim (oh, God)",
        "chant": true
      },
      {
        "text": "nae gamjeonge gireumeul bueo",
        "chant": false
      },
      {
        "text": "simjang enjineun deobeullo go vroom",
        "chant": false
      },
      {
        "text": "I'm on fire, bulbuteun i gamjeong meomchul sun eopseo",
        "chant": false
      },
      {
        "text": "gipge ppajyeo, cheoncheonhi ne ane jamgigo sipeo",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "igeon jungdogiya, I just can't get enough",
        "chant": false
      },
      {
        "text": "nan neoreul hyanghae diving jeonbu all in",
        "chant": false
      },
      {
        "text": "heeonal su eomneun kkeullim",
        "chant": false
      },
      {
        "text": "You're the one, gidaryeowasseo",
        "chant": false
      },
      {
        "text": "barabolsurok areumdawo",
        "chant": false
      },
      {
        "text": "You're the sun, garil su eopseo",
        "chant": false
      },
      {
        "text": "du nuni meoreodo",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "neoegero {g:jikjin} Ooh (teurejeoreul hyanghae) {g:jikjin}",
        "chant": true
      },
      {
        "text": "neoegero {g:jikjin} Ooh (teurejeoreul hyanghae) {g:jikjin}",
        "chant": true
      },
      {
        "text": "pedal to the metal, whoa",
        "chant": false
      },
      {
        "text": "Can't nobody see us, urin haneul wiro",
        "chant": false
      },
      {
        "text": "bonneungman ilkkaewo iseongeun jeo dwiro",
        "chant": false
      },
      {
        "text": "We gon' ride, sorichyeo jigu kkeutkkaji deullige",
        "chant": false
      },
      {
        "text": "nae son kkwak jaba, no turning back (teu!re!jeo!)",
        "chant": true
      },
      {
        "text": "neoegero {g:jikjin} Ooh",
        "chant": true
      },
      {
        "text": "Pedal to the metal, Ooh",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "neoegero {g:jikjin}",
        "chant": true
      },
      {
        "text": "Don't stop, amman bogo dallyeo doljin",
        "chant": false
      },
      {
        "text": "Oh, let's go pedal to the metal, whoa",
        "chant": false
      },
      {
        "text": "Won't stop, amman bogo dallyeo doljin",
        "chant": false
      },
      {
        "text": "Oh, let's go, neoegero {g:jikjin}",
        "chant": true
      }
    ]
  },
  {
    "id": "darari",
    "title": "DARARI (다라리)",
    "era": "2022 · The Second Step: Chapter One",
    "bpm": "104 BPM",
    "yt": "",
    "src": "",
    "lines": [
      {
        "text": "Darararararari",
        "chant": false
      },
      {
        "text": "Neol bogo isseum eumagi Babe",
        "chant": false
      },
      {
        "text": "Neoreul wihan mellodi mellodi Yeah",
        "chant": false
      },
      {
        "text": "Nega myujeunikka jal deureobwa Play it",
        "chant": false
      },
      {
        "text": "Sasil mariji Since seventeen yeah",
        "chant": false
      },
      {
        "text": "Neol jikyeobwatji mareul mot haesseul ppun",
        "chant": false
      },
      {
        "text": "Yeojeonhi ne juwil maemdora",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Du nuneul ttel suga eopjana",
        "chant": false
      },
      {
        "text": "Hoksi neodo gateun mamiljineun",
        "chant": false
      },
      {
        "text": "Nan an gunggeumhae Yeah",
        "chant": false
      },
      {
        "text": "Nan nega joeunikka",
        "chant": false
      },
      {
        "text": "Ne nunbichi heundeullyeo You already know",
        "chant": false
      },
      {
        "text": "Neodo wonhandaneun geol ne ipga misoga beonjinikka",
        "chant": false
      },
      {
        "text": "Geugeol bonikka Bonita-nita nega",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Naega malhaesseotjana You already know",
        "chant": false
      },
      {
        "text": "Nega mame deundan geol ne gin meori nallinikka",
        "chant": false
      },
      {
        "text": "Geugeol bonikka Bonita-nita nega",
        "chant": false
      },
      {
        "text": "Darararararari (DARARI!)",
        "chant": true
      },
      {
        "text": "Neol bogo isseum eumagi Babe",
        "chant": false
      },
      {
        "text": "Neoreul wihan mellodi mellodi Yeah",
        "chant": false
      },
      {
        "text": "Nega myujeunikka jal deureobwa Play it",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Darararararari (DARARI!)",
        "chant": true
      },
      {
        "text": "Neol bogo isseum eumagi Babe",
        "chant": false
      },
      {
        "text": "Neoreul wihan mellodi mellodi Yeah",
        "chant": false
      },
      {
        "text": "Nega myujeunikka jal deureobwa Play it",
        "chant": false
      },
      {
        "text": "Baby ne deokbune ssodajineun aidieo",
        "chant": false
      },
      {
        "text": "Gamume bi odeut nega naege isseo Pressure",
        "chant": false
      },
      {
        "text": "Jogeum seotun nae pyohyeon",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Norael billyeo I give u love",
        "chant": false
      },
      {
        "text": "Modu neol hyanghae heulleo",
        "chant": false
      },
      {
        "text": "Ttatteuthameul neukkyeo ne yeopeseo nan",
        "chant": false
      },
      {
        "text": "Hoppang gateun ttakkeunhan sarangi chajawasseo",
        "chant": false
      },
      {
        "text": "Uh ummm, Excuse me Miss",
        "chant": false
      },
      {
        "text": "I L.O.V.E Y.O.U",
        "chant": false
      },
      {
        "text": "Ne nunbichi heundeullyeo You already know",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Geugeol bonikka Bonita-nita nega",
        "chant": false
      },
      {
        "text": "Naega malhaesseotjana You already know",
        "chant": false
      },
      {
        "text": "Geugeol bonikka Bonita-nita nega",
        "chant": false
      },
      {
        "text": "Darararararari (DARARI!)",
        "chant": true
      },
      {
        "text": "Neol bogo isseum eumagi Babe",
        "chant": false
      },
      {
        "text": "Neoreul wihan mellodi mellodi Yeah",
        "chant": false
      },
      {
        "text": "Nega myujeunikka jal deureobwa Play it",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Darararararari (DARARI!)",
        "chant": true
      },
      {
        "text": "Neol bogo isseum eumagi Babe",
        "chant": false
      },
      {
        "text": "Neoreul wihan mellodi mellodi Yeah",
        "chant": false
      },
      {
        "text": "Nega myujeunikka jal deureobwa Play it",
        "chant": false
      },
      {
        "text": "Cheoeum neukkyeoboneun Love like this",
        "chant": false
      },
      {
        "text": "Give me love like this",
        "chant": false
      },
      {
        "text": "Show you love like this yeah",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Ttara bulleojullae Sing like this",
        "chant": false
      },
      {
        "text": "Oh sing with me",
        "chant": false
      },
      {
        "text": "Han beon deo Ayo",
        "chant": false
      },
      {
        "text": "Boom chicky boom (Can you feel my heartbeat)",
        "chant": true
      },
      {
        "text": "Boom chicky boom (Gidarigo itjana)",
        "chant": true
      },
      {
        "text": "Boom chicky boom (Doo doo doo doo)",
        "chant": true
      },
      {
        "text": "Neoege dakil bara All for you",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Darararararari",
        "chant": false
      },
      {
        "text": "Neol bogo isseum eumagi Babe",
        "chant": false
      },
      {
        "text": "Neoreul wihan mellodi mellodi Yeah",
        "chant": false
      },
      {
        "text": "Nega myujeunikka jal deureobwa Play it",
        "chant": false
      },
      {
        "text": "Sollamipasol",
        "chant": false
      },
      {
        "text": "Neol daleun mellodi",
        "chant": false
      },
      {
        "text": "Sollamipasol",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Oh fall in love with me",
        "chant": false
      },
      {
        "text": "Sollamipasol",
        "chant": false
      },
      {
        "text": "Neol daleun mellodi",
        "chant": false
      },
      {
        "text": "Sollamipasol",
        "chant": false
      },
      {
        "text": "Oh fall in love with me (TREASURE!)",
        "chant": true
      }
    ]
  },
  {
    "id": "hello",
    "title": "HELLO",
    "era": "2022 · The Second Step: Chapter Two",
    "bpm": "120 BPM",
    "yt": "K-nleoCvP7A",
    "src": "https://www.kpopchords.com/chant/treasure-hello-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "(TREASURE forever)",
        "chant": true
      },
      {
        "text": "I've been all alone",
        "chant": false
      },
      {
        "text": "saramdeul sogeseodo na honja seominga bwa",
        "chant": false
      },
      {
        "text": "amuri chaewobwado, teong bin geonman gata",
        "chant": false
      },
      {
        "text": "Everywhere I go",
        "chant": false
      },
      {
        "text": "nan michin geotcheoreom kkeuteopsi mwongareul chaja hemae",
        "chant": false
      },
      {
        "text": "I think I had enough, don't wanna be alone",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "uyeonira haji ma",
        "chant": false
      },
      {
        "text": "Without you, everything's a lie",
        "chant": false
      },
      {
        "text": "wae ije natanan geoya?",
        "chant": false
      },
      {
        "text": "I'm like {g:hello, hello, hello}",
        "chant": true
      },
      {
        "text": "Where you've been all my life? (Yeah yeah yeah yeah)",
        "chant": true
      },
      {
        "text": "Where you've been all my life?",
        "chant": false
      },
      {
        "text": "{g:Hello, hello, hello}",
        "chant": true
      },
      {
        "text": "Where you've been all my life?",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "I don't wanna go back, hollo weroum soge",
        "chant": false
      },
      {
        "text": "eoseo naege geonnejwo, tell me hello again",
        "chant": false
      },
      {
        "text": "heujibuji gureongteongi sare mujigaereul pigo",
        "chant": false
      },
      {
        "text": "biga tteonan eodumi jina, neoran achime pumeuro",
        "chant": false
      },
      {
        "text": "mae sungan gamjeonge padoreul weropge tasseotdeon",
        "chant": false
      },
      {
        "text": "geureon naran nomeul bonaego malhae annyeong tto annyeong",
        "chant": false
      },
      {
        "text": "nae nunmura annyeong, sseulsseulhamdo annyeong",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "ja, ije ttwigi sijakae, simjang sorineun pump, pump",
        "chant": false
      },
      {
        "text": "uyeonira haji ma",
        "chant": false
      },
      {
        "text": "Without you, everything's a lie",
        "chant": false
      },
      {
        "text": "wae ije natanan geoya?",
        "chant": false
      },
      {
        "text": "I'm like {g:hello, hello, hello}",
        "chant": true
      },
      {
        "text": "Where you've been all my life? (Yeah yeah yeah yeah)",
        "chant": true
      },
      {
        "text": "Where you've been all my life?",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:Hello, hello, hello}",
        "chant": true
      },
      {
        "text": "Where you've been all my life?",
        "chant": false
      },
      {
        "text": "Whoa-whoa, gijeokcheoreom",
        "chant": false
      },
      {
        "text": "neol mannandamyeon",
        "chant": false
      },
      {
        "text": "bultado joa, nan gidaryeosseo",
        "chant": false
      },
      {
        "text": "wonhae gaseum ttwineun love, moksum geol su inneun girl",
        "chant": false
      },
      {
        "text": "One, two, three, four",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "You know what I'm waiting for",
        "chant": false
      },
      {
        "text": "Na-na-na-na-na-na, na-na-na-na",
        "chant": false
      },
      {
        "text": "Na-na-na-na-na",
        "chant": false
      },
      {
        "text": "Na-na-na-na-na-na, na-na-na-na",
        "chant": false
      },
      {
        "text": "Na-na-na-na-na",
        "chant": false
      },
      {
        "text": "Yeah, I'm looking, I'm looking, I'm looking for you",
        "chant": false
      },
      {
        "text": "Yeah, I'm looking, I'm looking, I'm looking for you",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Yeah, I'm looking, I'm looking, I'm looking for you",
        "chant": false
      },
      {
        "text": "{g:Hello, hello, hello}",
        "chant": true
      },
      {
        "text": "Where you've been all my life?",
        "chant": false
      }
    ]
  },
  {
    "id": "move",
    "title": "MOVE (T5)",
    "era": "2023 · Move – T5",
    "bpm": "116 BPM",
    "yt": "",
    "src": "https://www.kpopchords.com/chant/treasure-t5-move-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "(ti.pa.i.beu teu.me.wa ham.kke.mup)",
        "chant": true
      },
      {
        "text": "You make me feel like everything's so bright, yeah",
        "chant": false
      },
      {
        "text": "geoji gateun sesang sok yuilhan butterfly (kim junkyu)",
        "chant": true,
        "member": true
      },
      {
        "text": "When I walk in the, walk in the, walk in the street",
        "chant": false
      },
      {
        "text": "neoreul japgo sipeoseo nan andallatji, (park jihoon)",
        "chant": true,
        "member": true
      },
      {
        "text": "bul hanaro jisaeneun i bam",
        "chant": false
      },
      {
        "text": "ijeya sijagijana",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "nal andallage haji ma (yoon jaehyuk)",
        "chant": true,
        "member": true
      },
      {
        "text": "Woah, what you waitin' for?",
        "chant": false
      },
      {
        "text": "Oh, baby, tell me what you waitin' for",
        "chant": false
      },
      {
        "text": "Oh, baby, tell me what you waitin' for",
        "chant": false
      },
      {
        "text": "We got no time",
        "chant": false
      },
      {
        "text": "Show me your move",
        "chant": false
      },
      {
        "text": "naye rideume ollata, vroom",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "urin budichyeo, sounds like boom",
        "chant": false
      },
      {
        "text": "jeoldae kkaego sipji aneun kkum",
        "chant": false
      },
      {
        "text": "Let's take it, jeo nopi to the roof",
        "chant": false
      },
      {
        "text": "Count it, four, five, sixkkaji chum",
        "chant": false
      },
      {
        "text": "jom deo gyeokaejyeo, sounds like boom",
        "chant": false
      },
      {
        "text": "jeoldae jiwojiji aneul kkum",
        "chant": false
      },
      {
        "text": "Let's take it, deo nopi to the moon",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Woo",
        "chant": false
      },
      {
        "text": "So cutehan wemowaneun dalli",
        "chant": false
      },
      {
        "text": "geureochi mothan taedo neoneun bichina",
        "chant": false
      },
      {
        "text": "nae mame buri buteo, feel me now?",
        "chant": false
      },
      {
        "text": "neo gatgo simna bwa, I'm a sexy, I'm a sexy",
        "chant": false
      },
      {
        "text": "han pyeone myeongjak, my classy, my classic",
        "chant": false
      },
      {
        "text": "hana duri dwegopa, nan fancy, nan fancy (Shh–)",
        "chant": true
      },
      {
        "text": "dulmane bimireul mandeureogaja, oh",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "yeongwonhan bimireun eopda hadeorado",
        "chant": false
      },
      {
        "text": "bul hanaro jisaeneun i bam",
        "chant": false
      },
      {
        "text": "ijeya sijagijana",
        "chant": false
      },
      {
        "text": "nal andallage haji ma (kim doyoung)",
        "chant": true,
        "member": true
      },
      {
        "text": "Woah, what you waitin' for?",
        "chant": false
      },
      {
        "text": "Oh, baby, tell me what you waitin' for",
        "chant": false
      },
      {
        "text": "Oh, baby, tell me what you waitin' for",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "We got no time (so junghwan)",
        "chant": true,
        "member": true
      },
      {
        "text": "Show me your move",
        "chant": false
      },
      {
        "text": "naye rideume ollata, vroom",
        "chant": false
      },
      {
        "text": "urin budichyeo, sounds like boom",
        "chant": false
      },
      {
        "text": "jeoldae kkaego sipji aneun kkum",
        "chant": false
      },
      {
        "text": "Let's take it, jeo nopi to the roof",
        "chant": false
      },
      {
        "text": "Count it, four, five, sixkkaji chum",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "jom deo gyeokaejyeo, sounds like boom",
        "chant": false
      },
      {
        "text": "jeoldae jiwojiji aneul kkum",
        "chant": false
      },
      {
        "text": "Let's take it, deo nopi to the moon",
        "chant": false
      },
      {
        "text": "It's alright, ogame",
        "chant": false
      },
      {
        "text": "nuneul tteo, babe",
        "chant": false
      },
      {
        "text": "Feel me",
        "chant": false
      },
      {
        "text": "seoneul neomeowa",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "hangyereul duji ma",
        "chant": false
      },
      {
        "text": "urin gyesok dwae, yeah",
        "chant": false
      },
      {
        "text": "Show me your move [cheer]",
        "chant": true
      },
      {
        "text": "Show me your move",
        "chant": false
      },
      {
        "text": "naye rideume ollata, vroom",
        "chant": false
      },
      {
        "text": "urin budichyeo, sounds like boom",
        "chant": false
      },
      {
        "text": "jeoldae kkaego sipji aneun kkum",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Let's take it, jeo nopi to the roof",
        "chant": false
      },
      {
        "text": "Count it, four, five, sixkkaji chum",
        "chant": false
      },
      {
        "text": "jom deo gyeokaejyeo, sounds like boom",
        "chant": false
      },
      {
        "text": "jeoldae jiwojiji aneul kkum",
        "chant": false
      },
      {
        "text": "Let's take it, deo nopi to the moon",
        "chant": false
      }
    ]
  },
  {
    "id": "bonabona",
    "title": "BONA BONA",
    "era": "2023 · REBOOT",
    "bpm": "124 BPM",
    "yt": "qDmrKwQobQI",
    "src": "https://www.kpopchords.com/chant/treasure-bona-bona-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "naje taneun taeyang",
        "chant": false
      },
      {
        "text": "saebyeoge byeol gata",
        "chant": false
      },
      {
        "text": "nae sesang sogen nega",
        "chant": false
      },
      {
        "text": "maeil tteooreunikka",
        "chant": false
      },
      {
        "text": "Baby don't cry kkwak jaba yeogil tteona",
        "chant": false
      },
      {
        "text": "neowa naega yeongwonhal goseuro",
        "chant": false
      },
      {
        "text": "Cause I can't stop domanggaja yeogin poktan",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "uril pagoehaneun geotdeulppuniya",
        "chant": false
      },
      {
        "text": "You are magic in my mind [👏👏👏👏👏]",
        "chant": true
      },
      {
        "text": "jeonghaejin unmyeongeun eopdago hajiman [👏👏👏👏👏]",
        "chant": true
      },
      {
        "text": "suman beon saenggakae bwado [👏👏👏👏👏]",
        "chant": true
      },
      {
        "text": "nuneul tteugo taeeonat[👏👏👏👏👏]eul ttaebuteo nan",
        "chant": true
      },
      {
        "text": "{g:Born to born to born to love ya}",
        "chant": true
      },
      {
        "text": "(Born to born to born to love ya)",
        "chant": true
      },
      {
        "text": "Yeah yeah",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:Born to born to born to love ya}",
        "chant": true
      },
      {
        "text": "(Born to born to born to love ya)",
        "chant": true
      },
      {
        "text": "Oh",
        "chant": false
      },
      {
        "text": "{g:Born to born to born to love ya}",
        "chant": true
      },
      {
        "text": "(yeah yeah yeah)",
        "chant": true
      },
      {
        "text": "hollin deusi dwikkongmuni jjochagaji (yeah yeah)",
        "chant": true
      },
      {
        "text": "hollin deusi deo ppajyeo Deep",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Follow your lips (yeah yeah)",
        "chant": true
      },
      {
        "text": "ne mame mun yeoreo Door (yeah)",
        "chant": true
      },
      {
        "text": "pagodeureo neoye Core (yeah)",
        "chant": true
      },
      {
        "text": "Forever ever all long",
        "chant": false
      },
      {
        "text": "gal su itge Abracadabra",
        "chant": false
      },
      {
        "text": "Born to love ya neol wonhae jeonbu da",
        "chant": false
      },
      {
        "text": "geojeoreun geojeolhae nan",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "neo malgo amugeotdo an dama",
        "chant": false
      },
      {
        "text": "ne pume nan gatyeo",
        "chant": false
      },
      {
        "text": "gamssajwo Xs and Os",
        "chant": false
      },
      {
        "text": "neol banbokdoeneun mae saengmada",
        "chant": false
      },
      {
        "text": "Born to love ya chajasseo",
        "chant": false
      },
      {
        "text": "Again & again dolgo doraseo",
        "chant": false
      },
      {
        "text": "machimpyo pak",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "neon nae majimak",
        "chant": false
      },
      {
        "text": "yeongwonhi nochi ana",
        "chant": false
      },
      {
        "text": "No doubt",
        "chant": false
      },
      {
        "text": "nuni beonjjeok tteuyeojyeosseo neoran boseok",
        "chant": false
      },
      {
        "text": "neoreul gatgo sipeo humchyeosseunikka",
        "chant": false
      },
      {
        "text": "nareul deonjyeo neoreul geonjyeo",
        "chant": false
      },
      {
        "text": "Come closer",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "uri sarange sijagil ppuniya",
        "chant": false
      },
      {
        "text": "You are magic in my mind [👏👏👏👏👏]",
        "chant": true
      },
      {
        "text": "jeonghaejin unmyeongeun eopdago hajiman [👏👏👏👏👏]",
        "chant": true
      },
      {
        "text": "suman beon saenggakae bwado [👏👏👏👏👏]",
        "chant": true
      },
      {
        "text": "nuneul tteugo taeeonasseul ttaebuteo nan",
        "chant": false
      },
      {
        "text": "{g:Born to born to born to love ya}",
        "chant": true
      },
      {
        "text": "(Born to born to born to love ya)",
        "chant": true
      },
      {
        "text": "Yeah yeah",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:Born to born to born to love ya}",
        "chant": true
      },
      {
        "text": "(Born to born to born to love ya)",
        "chant": true
      },
      {
        "text": "Oh",
        "chant": false
      },
      {
        "text": "{g:Born to born to born to love ya}",
        "chant": true
      },
      {
        "text": "achim haega tteul ttaekkaji",
        "chant": false
      },
      {
        "text": "Let's speed it up let's speed it up",
        "chant": false
      },
      {
        "text": "darana jigu kkeutkkaji",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Let's speed it up let's speed it up",
        "chant": false
      },
      {
        "text": "dulmane seomeuro gaja",
        "chant": false
      },
      {
        "text": "dareun sarameun an dwae",
        "chant": false
      },
      {
        "text": "Baby you're all that I need No",
        "chant": false
      },
      {
        "text": "neon nae salme Climax",
        "chant": false
      },
      {
        "text": "tteugeowojyeo Burning in love",
        "chant": false
      },
      {
        "text": "hayake bultaewo You're my adrenaline",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "neon nae salme Climax",
        "chant": false
      },
      {
        "text": "tteugeowojyeo Burning in love",
        "chant": false
      },
      {
        "text": "hayake bultaewo You're my adrenaline",
        "chant": false
      },
      {
        "text": "Born to born to born to",
        "chant": false
      },
      {
        "text": "Oh oh oh oh oh",
        "chant": false
      },
      {
        "text": "Love ya love ya love ya",
        "chant": false
      },
      {
        "text": "Oh oh oh oh oh oh oh oh",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Born to born to born to",
        "chant": false
      },
      {
        "text": "Oh oh oh oh oh",
        "chant": false
      },
      {
        "text": "Love ya love ya love ya",
        "chant": false
      },
      {
        "text": "Oh oh oh oh oh oh oh oh",
        "chant": false
      },
      {
        "text": "{g:Born to born to born to love ya}",
        "chant": true
      }
    ]
  },
  {
    "id": "kingkong",
    "title": "KING KONG",
    "era": "2024 · Digital Single",
    "bpm": "128 BPM",
    "yt": "",
    "src": "",
    "lines": [
      {
        "text": "(TREASURE!)",
        "chant": true
      },
      {
        "text": "Girl, you so fire",
        "chant": false
      },
      {
        "text": "Nae simjie on it (Yeah, huh)",
        "chant": true
      },
      {
        "text": "Hyeolgwan gipi peojyeo taolla",
        "chant": false
      },
      {
        "text": "(Gotta, gotta get it)",
        "chant": true
      },
      {
        "text": "Yes, I'm the king",
        "chant": false
      },
      {
        "text": "What you want? You got it",
        "chant": false
      },
      {
        "text": "Let me talk about it, let me talk about it",
        "chant": false
      },
      {
        "text": "Let me talk, let me talk, let me talk about it",
        "chant": false
      },
      {
        "text": "Nae ppyeotsokkkaji",
        "chant": false
      },
      {
        "text": "Chaoreuneun love (Oh, ah, ah)",
        "chant": true
      },
      {
        "text": "I wanna get it",
        "chant": false
      },
      {
        "text": "Wanna get some more (Break it down now)",
        "chant": true
      },
      {
        "text": "This is what we came for, came for",
        "chant": false
      },
      {
        "text": "Now we gotta get our game on",
        "chant": false
      },
      {
        "text": "Gotta shake the ground",
        "chant": false
      },
      {
        "text": "Gonna break it down, go (Ah, ah, ah, ah)",
        "chant": true
      },
      {
        "text": "Ooh, jiteun eodumi duryeowo",
        "chant": false
      },
      {
        "text": "Kkeojin nae bureul balkyeojwo",
        "chant": false
      },
      {
        "text": "Oh, nan ne sarange sumswieo",
        "chant": false
      },
      {
        "text": "Geuge nae sesanginikka",
        "chant": false
      },
      {
        "text": "Here we go",
        "chant": false
      },
      {
        "text": "Make it, make it drop",
        "chant": true
      },
      {
        "text": "Yeah, my heart is like King {g:Kong} (KING KONG!)",
        "chant": true
      },
      {
        "text": "nae simjangi peong{g:peong}",
        "chant": true
      },
      {
        "text": "Lose control",
        "chant": false
      },
      {
        "text": "Never ever stop",
        "chant": true
      },
      {
        "text": "Do it, here we go, bass drum",
        "chant": false
      },
      {
        "text": "We go {g:hard, hard, hard, hard}",
        "chant": true
      },
      {
        "text": "Bass drum, King Kong, neukkineun jindong",
        "chant": false
      },
      {
        "text": "Nega wonhandaero olla kkokjitjeom, uh",
        "chant": false
      },
      {
        "text": "Hamkke duri gaja jukji ana (Teume-wa hamkke gaja jukji ana! TREASURE!)",
        "chant": true
      },
      {
        "text": "Guji bareonhaji mareo, I don't wanna, wanna, wanna, wanna wait",
        "chant": false
      },
      {
        "text": "Busugo ttwieoneomgo jekkigo",
        "chant": false
      },
      {
        "text": "Pillyo eopseo neoman isseum mansa da okay",
        "chant": false
      },
      {
        "text": "But nae babyege chaegimeul mulji ma",
        "chant": false
      },
      {
        "text": "Joeramyeon danji nae mameul ttwigeham",
        "chant": false
      },
      {
        "text": "Nado sikgeopam",
        "chant": false
      },
      {
        "text": "Dol gatdeon nae mamdo",
        "chant": false
      },
      {
        "text": "Jinju manyang binnadeora",
        "chant": false
      },
      {
        "text": "Simjangeun swil sae eopsi ba-ra, bum, bum, bum",
        "chant": false
      },
      {
        "text": "Nae ppyeotsokkkaji",
        "chant": false
      },
      {
        "text": "Chaoreuneun love (Ooh, ah, ah)",
        "chant": true
      },
      {
        "text": "You drive me crazy",
        "chant": false
      },
      {
        "text": "And I can't control it",
        "chant": false
      },
      {
        "text": "This is what we came for, came for",
        "chant": false
      },
      {
        "text": "Now we gotta get our game on",
        "chant": false
      },
      {
        "text": "Gotta shake the ground",
        "chant": false
      },
      {
        "text": "Gonna break it down, go (Ah, ah, ah, ah)",
        "chant": true
      },
      {
        "text": "Ooh, jiteun eodumi duryeowo",
        "chant": false
      },
      {
        "text": "Kkeojin nae bureul balkyeojwo",
        "chant": false
      },
      {
        "text": "Oh, nan ne sarange sumswieo",
        "chant": false
      },
      {
        "text": "Geuge nae sesanginikka",
        "chant": false
      },
      {
        "text": "Here we go",
        "chant": false
      },
      {
        "text": "Make it, make it drop",
        "chant": true
      },
      {
        "text": "Yeah my heart is like King {g:Kong} (KING KONG!)",
        "chant": true
      },
      {
        "text": "nae simjangi peong{g:peong}",
        "chant": true
      },
      {
        "text": "Lose control",
        "chant": false
      },
      {
        "text": "Never ever stop",
        "chant": true
      },
      {
        "text": "Do it, here we go, bass drum",
        "chant": false
      },
      {
        "text": "We go {g:hard, hard, hard, hard}",
        "chant": true
      },
      {
        "text": "I'm holding (I'm waiting)",
        "chant": true
      },
      {
        "text": "I'm running (I'm fading)",
        "chant": true
      },
      {
        "text": "Neol kkeutkkaji pogi mothae",
        "chant": false
      },
      {
        "text": "Han sungan ilbun ilchokkaji (I can be there)",
        "chant": true
      },
      {
        "text": "I found you, come to me",
        "chant": false
      },
      {
        "text": "Neol pume ango olla",
        "chant": false
      },
      {
        "text": "uri dulman inneun goseuro",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "(Choi Hyunsuk! Park Jihoon! Yoshi! Kim Junkyu! Yoon Jaehyuk!)",
        "chant": true
      },
      {
        "text": "(Asahi! Kim Doyoung! Haruto! Park Jeongwoo! So Junghwan!)",
        "chant": true
      },
      {
        "text": "(teumewa hamkkegaja jukjiana teurejeo Here we go!)",
        "chant": true
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Hoo, hoo",
        "chant": false
      },
      {
        "text": "{g:Get up, get up, move it} (Move it)",
        "chant": true
      },
      {
        "text": "{g:Get up, get up, rock your body} (Oh)",
        "chant": true
      },
      {
        "text": "Get up, get up, move it",
        "chant": true
      },
      {
        "text": "Put 'em up, put 'em up, {g:hey}, hit me one more time",
        "chant": true
      },
      {
        "text": "{g:Get up, get up, move it} (Move it)",
        "chant": true
      },
      {
        "text": "{g:Get up, get up, rock your body} (Yeah)",
        "chant": true
      },
      {
        "text": "Get up, get up, move it",
        "chant": true
      },
      {
        "text": "Put 'em up, put 'em up like King Kong (KING KONG!)",
        "chant": true
      }
    ]
  },
  {
    "id": "lastnight",
    "title": "LAST NIGHT",
    "era": "2024 · Pleasure / Last Night",
    "bpm": "116 BPM",
    "yt": "MO5rFGxGoo0",
    "src": "https://www.kpopchords.com/chant/treasure-last-night-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "bamhaneul soge jeo byeol hana",
        "chant": false
      },
      {
        "text": "yudok dotboige binna",
        "chant": false
      },
      {
        "text": "neowa na duri naranhi anja",
        "chant": false
      },
      {
        "text": "joyonghan bam bonaen nal",
        "chant": false
      },
      {
        "text": "neoneun gogaereul gyesok deun chae haneulman",
        "chant": false
      },
      {
        "text": "barabogo isseotgetjiman",
        "chant": false
      },
      {
        "text": "naneun neoye geu yeommoseubi byeolboda",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "binna boyeo, my baby",
        "chant": false
      },
      {
        "text": "jiteojin bam",
        "chant": false
      },
      {
        "text": "jeo daldo byeoldeuldo neoege jiltuhan",
        "chant": false
      },
      {
        "text": "geu bam seoro geunareul gieokae (teurejeo)",
        "chant": true
      },
      {
        "text": "Last night, neowa naega haetdeon mal",
        "chant": false
      },
      {
        "text": "Moonlight, neoye nune bichin na",
        "chant": false
      },
      {
        "text": "Ma-ma-ma-ma-ma-ma, my love",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "yaksokaetdeon sarang, beautiful last night",
        "chant": false
      },
      {
        "text": "bambaramcheoreom anajulge",
        "chant": false
      },
      {
        "text": "nae pumeseo an tteonasseumyeon hae (Yeah)",
        "chant": true
      },
      {
        "text": "oneureul pyeongsaeng gieokal su itge",
        "chant": false
      },
      {
        "text": "jeo byeorirado ttajulge",
        "chant": false
      },
      {
        "text": "Yeah, urie seolletdeon bam",
        "chant": false
      },
      {
        "text": "miraereul giyakadeon bam (Woo yeah)",
        "chant": true
      },
      {
        "text": "ujuye byeoreul dameun neoye",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "dari dweeo julge (Yosh)",
        "chant": true
      },
      {
        "text": "nega dalla hagido jeone nege jun sarang",
        "chant": false
      },
      {
        "text": "badajugil bara gidoro kkuk dama",
        "chant": false
      },
      {
        "text": "nan oneul bam neol mosineun Romeo",
        "chant": false
      },
      {
        "text": "ama wollaebuteo nan ne geosieosseo",
        "chant": false
      },
      {
        "text": "jiteojin bam",
        "chant": false
      },
      {
        "text": "jeo daldo byeoldeuldo neoege jiltuhan",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "geu bam seoro geunareul gieokae (teurejeo)",
        "chant": true
      },
      {
        "text": "Last night, neowa naega haetdeon mal",
        "chant": false
      },
      {
        "text": "Moonlight, neoye nune bichin na",
        "chant": false
      },
      {
        "text": "Ma-ma-ma-ma-ma-ma, my love",
        "chant": false
      },
      {
        "text": "yaksokaetdeon sarang, beautiful last night",
        "chant": false
      },
      {
        "text": "Ooh ooh ooh (urie miraereul giyakan seolleneun geubameul gieokae)",
        "chant": true
      },
      {
        "text": "neowa nae last night",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Ooh ooh ooh (bamhaneul binnaneun teumewa teurejeo urireul gieokae)",
        "chant": true
      },
      {
        "text": "beautiful last night",
        "chant": false
      },
      {
        "text": "Last night, yeongwonhi gieokae geunal",
        "chant": false
      },
      {
        "text": "Moonlight, arae neowa chumchudeon nal",
        "chant": false
      },
      {
        "text": "Last night, yeongwonhi gieokae geunal",
        "chant": false
      },
      {
        "text": "Moonlight, arae neowa chumchudeon nal",
        "chant": false
      },
      {
        "text": "Last night, nega naege geonnejun mal",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Moonlight, bichwojin ne moseupdo da",
        "chant": false
      },
      {
        "text": "Ma-ma-ma-ma-ma-ma, my love",
        "chant": false
      },
      {
        "text": "yaksokaetdeon sarang, neowa nae last night",
        "chant": false
      }
    ]
  },
  {
    "id": "saruru",
    "title": "SARURU (사르르)",
    "era": "2025 · Pleasure",
    "bpm": "115 BPM",
    "yt": "",
    "src": "https://www.kpopchords.com/chant/treasure-saruru-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "gakkeum ireoke",
        "chant": false
      },
      {
        "text": "himdeureojil ttaen",
        "chant": false
      },
      {
        "text": "hangsang nareul bulleojullae (teurejeo)",
        "chant": true
      },
      {
        "text": "i nappeun gieokdo",
        "chant": false
      },
      {
        "text": "ne seulpeun maeumdo",
        "chant": false
      },
      {
        "text": "da noganaerige Yeah",
        "chant": false
      },
      {
        "text": "oneul museun il isseosseoyo Oh, my girl",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "soni neomu chagawo jabayo My girl",
        "chant": false
      },
      {
        "text": "hwanhan useume",
        "chant": false
      },
      {
        "text": "angyeo nae pume",
        "chant": false
      },
      {
        "text": "neomu gwiyeoun geol",
        "chant": false
      },
      {
        "text": "jeoldae nan nochi aneulge",
        "chant": false
      },
      {
        "text": "maeumcheoreom doeji aneul ttae",
        "chant": false
      },
      {
        "text": "(You already know)",
        "chant": true
      },
      {
        "text": "honjaseo himdeureohaji ma",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "na yeogi ne yeope isseulge",
        "chant": false
      },
      {
        "text": "ireoke neol kkok anajugo sipeo maeil",
        "chant": false
      },
      {
        "text": "Every day neowa (neowa) isseumyeon",
        "chant": true
      },
      {
        "text": "sareureureureureu (sareureureureureureu)",
        "chant": true
      },
      {
        "text": "kkongkkong eoreobuteun momdo",
        "chant": false
      },
      {
        "text": "gudeobeorin maeumdo",
        "chant": false
      },
      {
        "text": "nuncheoreom noganaerine",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "gyeolguk neoya (neoya) neoya",
        "chant": true
      },
      {
        "text": "sareureureureureu (sareureureureureureu)",
        "chant": true
      },
      {
        "text": "nuncheoreom ssayeotdeon maldo",
        "chant": false
      },
      {
        "text": "malhaejulge My love",
        "chant": false
      },
      {
        "text": "sareureureureu da sareureureureu",
        "chant": false
      },
      {
        "text": "da sareureureureu",
        "chant": false
      },
      {
        "text": "orakgarakan nalssie mameun mollado",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "nae mameun algesseo",
        "chant": false
      },
      {
        "text": "neon haetbit",
        "chant": false
      },
      {
        "text": "cheoreom seumyeo sareureu",
        "chant": false
      },
      {
        "text": "eoseo nadapge",
        "chant": false
      },
      {
        "text": "mameul kkeonaelge Babe",
        "chant": false
      },
      {
        "text": "eoreo beorin deut",
        "chant": false
      },
      {
        "text": "sunsikgane neon nal jangakaesseo",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "ne chagaun mam",
        "chant": false
      },
      {
        "text": "nongnyeojulge iri wa (Yeah)",
        "chant": true
      },
      {
        "text": "nal sege anabwa",
        "chant": false
      },
      {
        "text": "naeil ireun moreunikka Bae",
        "chant": false
      },
      {
        "text": "maeumcheoreom doeji aneul ttae",
        "chant": false
      },
      {
        "text": "(You already know)",
        "chant": true
      },
      {
        "text": "honjaseo himdeureohaji ma",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "na yeogi ne yeope isseulge",
        "chant": false
      },
      {
        "text": "ireoke neol kkok anajugo sipeo maeil",
        "chant": false
      },
      {
        "text": "Every day neowa (neowa) isseumyeon",
        "chant": true
      },
      {
        "text": "sareureureureureu (sareureureureureureu)",
        "chant": true
      },
      {
        "text": "kkongkkong eoreobuteun momdo",
        "chant": false
      },
      {
        "text": "gudeobeorin maeumdo",
        "chant": false
      },
      {
        "text": "nuncheoreom noganaerine",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "gyeolguk neoya (neoya) neoya",
        "chant": true
      },
      {
        "text": "sareureureureureu (sareureureureureureu)",
        "chant": true
      },
      {
        "text": "nuncheoreom ssayeotdeon maldo",
        "chant": false
      },
      {
        "text": "malhaejulge My love",
        "chant": false
      },
      {
        "text": "sareureureureu da sareureureureu",
        "chant": false
      },
      {
        "text": "da sareureureureu",
        "chant": false
      },
      {
        "text": "neoya (neoya) neoya",
        "chant": true
      },
      {
        "text": "sareureureureureu (sareureureureureureu)",
        "chant": true
      },
      {
        "text": "nuncheoreom ssayeotdeon maldo",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "malhaejulge My love",
        "chant": false
      },
      {
        "text": "sareureureureu da sareureureureu",
        "chant": false
      },
      {
        "text": "da sareureureureu",
        "chant": false
      },
      {
        "text": "(HEY! HEY! HEY! HEY!",
        "chant": false
      },
      {
        "text": "HEY! HEY! HEY! HEY!)",
        "chant": false
      },
      {
        "text": "(HEY! HEY! HEY! HEY! HEY!)",
        "chant": true
      },
      {
        "text": "neol wihae bureuneun norae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "(HEY! HEY! HEY! HEY!)",
        "chant": true
      },
      {
        "text": "La-la-la-la-la",
        "chant": false
      },
      {
        "text": "La-la-la-la-la",
        "chant": false
      },
      {
        "text": "Oh, I need you, babe",
        "chant": false
      },
      {
        "text": "La-la-la-la-la",
        "chant": false
      },
      {
        "text": "geujeo barabogiman haedo nan",
        "chant": false
      },
      {
        "text": "sareureureureu",
        "chant": false
      }
    ]
  },
  {
    "id": "yellow",
    "title": "YELLOW",
    "era": "2025 · Pleasure",
    "bpm": "118 BPM",
    "yt": "eJgucBqrysw",
    "src": "https://www.kpopchords.com/chant/treasure-yellow-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "neoui misoreul cheoeum bon geunare",
        "chant": false
      },
      {
        "text": "maeumi muldeuneun ge neukkyeojyeosseo (oh oh oh oh)",
        "chant": true
      },
      {
        "text": "ttatteuthage nal bulleojuneun geu ne moksorie",
        "chant": false
      },
      {
        "text": "haneuri malgajin ge neukkyeojyeosseo",
        "chant": false
      },
      {
        "text": "ireon gamjeong iksukhaji ana seotulleotdeon nal",
        "chant": false
      },
      {
        "text": "nega yeope utgo isseo jwotji (oh oh oh oh)",
        "chant": true
      },
      {
        "text": "ireon seollem iksukhaji ana seotureujiman",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "naega yeope isseo jul su itgil",
        "chant": false
      },
      {
        "text": "(A-yo, now check it out)",
        "chant": true
      },
      {
        "text": "neoreul manna sijakdwaesseo",
        "chant": false
      },
      {
        "text": "naui sarangui gyejeol",
        "chant": false
      },
      {
        "text": "nae mam saekkkareun",
        "chant": false
      },
      {
        "text": "{g:YELLOW}, {g:YELLOW}, {g:YELLOW}",
        "chant": true
      },
      {
        "text": "haega jinado idaero",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "neowa sarangeul gyesok",
        "chant": false
      },
      {
        "text": "neoui misoneun",
        "chant": false
      },
      {
        "text": "{g:YELLOW}, {g:YELLOW}, {g:YELLOW}",
        "chant": true
      },
      {
        "text": "YE-{g:YELLOW}, YE-{g:YELLOW}",
        "chant": true
      },
      {
        "text": "Okay",
        "chant": false
      },
      {
        "text": "nae mame muldeun saekchil",
        "chant": false
      },
      {
        "text": "cheonnune banhaetdago",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "You know what it is",
        "chant": false
      },
      {
        "text": "Black, {g:yellow}, black, black, {g:yellow}",
        "chant": true
      },
      {
        "text": "kkamadeon siyaneun norake bakkwin chaero (wa!)",
        "chant": true
      },
      {
        "text": "eonjebuteonga neol mannagoseoya",
        "chant": false
      },
      {
        "text": "memareun mam deulkkotcheoreom pieonasseo nan",
        "chant": false
      },
      {
        "text": "sarangeul alge doen geon modu ne deok",
        "chant": false
      },
      {
        "text": "neon naege gijeok gateun Changer",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Rainbow junge {g:Yellow}",
        "chant": true
      },
      {
        "text": "uriui Color",
        "chant": false
      },
      {
        "text": "eodumi naerigo nungwa biga",
        "chant": false
      },
      {
        "text": "naeryeodo beureikeu Don't stop",
        "chant": false
      },
      {
        "text": "neoegeuro jikjin",
        "chant": false
      },
      {
        "text": "Everything all right",
        "chant": false
      },
      {
        "text": "uri durui haengjin",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "ireon gamjeong iksukhaji ana seotulleotdeon nal",
        "chant": false
      },
      {
        "text": "nega yeope utgo isseo jwotji (oh oh oh oh)",
        "chant": true
      },
      {
        "text": "geunalbuteo jigeumkkaji micheo mothaesseotdeon mal",
        "chant": false
      },
      {
        "text": "igeon neohanteman haneun yaegi",
        "chant": false
      },
      {
        "text": "(A-yo, now check it out)",
        "chant": true
      },
      {
        "text": "neoreul manna sijakdwaesseo",
        "chant": false
      },
      {
        "text": "naui sarangui gyejeol",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "nae mam saekkkareun",
        "chant": false
      },
      {
        "text": "{g:YELLOW}, {g:YELLOW}, {g:YELLOW}",
        "chant": true
      },
      {
        "text": "haega jinado idaero",
        "chant": false
      },
      {
        "text": "neowa sarangeul gyesok",
        "chant": false
      },
      {
        "text": "neoui misoneun",
        "chant": false
      },
      {
        "text": "{g:YELLOW}, {g:YELLOW}, {g:YELLOW}",
        "chant": true
      },
      {
        "text": "saegi da baraetdeon",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "i sesang sogeseo yuil하게 chajeun bit (teu.re.jeo)",
        "chant": true
      },
      {
        "text": "geu eotteon miraedo",
        "chant": false
      },
      {
        "text": "jeo meolli inneun miraeedo",
        "chant": false
      },
      {
        "text": "nae gyeote meomulleo isseo jwo",
        "chant": false
      },
      {
        "text": "neoraneun saegeuro",
        "chant": false
      },
      {
        "text": "IT'S LOVE",
        "chant": false
      },
      {
        "text": "IT'S LOVE",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "YE-{g:YELLOW}, YE-{g:YELLOW}",
        "chant": true
      },
      {
        "text": "IT'S LOVE",
        "chant": false
      },
      {
        "text": "IT'S LOVE",
        "chant": false
      },
      {
        "text": "1! 2! 3!",
        "chant": false
      },
      {
        "text": "[👏 along]",
        "chant": true
      },
      {
        "text": "neoreul manna sijakdwaesseo",
        "chant": false
      },
      {
        "text": "naui sarangui gyejeol",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "nae mam saekkkareun",
        "chant": false
      },
      {
        "text": "{g:YELLOW}, {g:YELLOW}, {g:YELLOW}",
        "chant": true
      },
      {
        "text": "haega jinado idaero",
        "chant": false
      },
      {
        "text": "neowa sarangeul gyesok",
        "chant": false
      },
      {
        "text": "neoui misoneun",
        "chant": false
      },
      {
        "text": "{g:YELLOW}, {g:YELLOW}, {g:YELLOW}",
        "chant": true
      },
      {
        "text": "uri sarangeun gyesokaeseo {g:YELLOW}",
        "chant": true
      },
      {
        "text": "YE-{g:YELLOW}, YE-{g:YELLOW}",
        "chant": true
      }
    ]
  },
  {
    "id": "paradise",
    "title": "PARADISE",
    "era": "2025 · Love Pulse",
    "bpm": "118 BPM",
    "yt": "",
    "src": "",
    "lines": [
      {
        "text": "Let's go",
        "chant": false
      },
      {
        "text": "Tteonaboja uri eodideun eodironga (Yeah)",
        "chant": true
      },
      {
        "text": "Seolleme jam mot iruneun ginginbam",
        "chant": false
      },
      {
        "text": "Dalbit arae naeireul geuryeobonda",
        "chant": false
      },
      {
        "text": "Oneureun oneurigo naeil geokjeongeun jibeochiwo",
        "chant": false
      },
      {
        "text": "Oneul bam dareun haneul arae",
        "chant": false
      },
      {
        "text": "Neowa na ibeul matchul ttae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "So come on now and tell everybody",
        "chant": false
      },
      {
        "text": "Come on now and let's rock this party",
        "chant": false
      },
      {
        "text": "Over and over again",
        "chant": false
      },
      {
        "text": "Over and over again (Hey)",
        "chant": true
      },
      {
        "text": "Haneul gadeukan byeoldeuldo",
        "chant": false
      },
      {
        "text": "Nawa chumchuneun baramdo",
        "chant": false
      },
      {
        "text": "Kkumgwa hyeonsiri mannan got",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Yeogin paradise (PARADISE!)",
        "chant": true
      },
      {
        "text": "Gijeok gateun neol mannago",
        "chant": false
      },
      {
        "text": "Naui saleun cheongugigo",
        "chant": false
      },
      {
        "text": "Tonight, you are so beautiful",
        "chant": false
      },
      {
        "text": "You are paradise (TREASURE!)",
        "chant": true
      },
      {
        "text": "Everyday",
        "chant": false
      },
      {
        "text": "(Ooh, woah-oh, ooh-woah, oh)",
        "chant": true
      },
      {
        "text": "Neol saranghae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "(Ooh, woah-oh) naui paradise",
        "chant": true
      },
      {
        "text": "Hwaryeohan stepeuro dagagalge",
        "chant": false
      },
      {
        "text": "I mami jeonbu da negero dakil barae",
        "chant": false
      },
      {
        "text": "Hwaksilhae nega nae piangseraneun geotdo",
        "chant": false
      },
      {
        "text": "Sindeuldo jiltuhamyeo naege malhae",
        "chant": false
      },
      {
        "text": "I bame chwihae",
        "chant": false
      },
      {
        "text": "Please don't hold me back (Uh)",
        "chant": true
      },
      {
        "text": "Beoseonaja hyeonsil sogeseo gibuneun bung tteo fly high",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Jeo nopi inneun daldo naui spotlight",
        "chant": false
      },
      {
        "text": "Nae soneul jaba, baby girl",
        "chant": false
      },
      {
        "text": "Nebeoraendeu wiro here we go",
        "chant": false
      },
      {
        "text": "Geunsim geokjeongeun da beorigo",
        "chant": false
      },
      {
        "text": "Naman mitgo ttara follow",
        "chant": false
      },
      {
        "text": "Oneul bam dareun haneul arae",
        "chant": false
      },
      {
        "text": "Neowa na ibeul matchul ttae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "So come on now and tell everybody",
        "chant": false
      },
      {
        "text": "Come on now and let's rock this party",
        "chant": false
      },
      {
        "text": "Over and over again",
        "chant": false
      },
      {
        "text": "Over and over again",
        "chant": false
      },
      {
        "text": "Haneul gadeukan byeoldeuldo",
        "chant": false
      },
      {
        "text": "Nawa chumchuneun baramdo",
        "chant": false
      },
      {
        "text": "Kkumgwa hyeonsiri mannan got",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Yeogin paradise (PARADISE!)",
        "chant": true
      },
      {
        "text": "Gijeok gateun neol mannago",
        "chant": false
      },
      {
        "text": "Naui saleun cheongugigo",
        "chant": false
      },
      {
        "text": "Tonight, you are so beautiful",
        "chant": false
      },
      {
        "text": "You are paradise (TREASURE!)",
        "chant": true
      },
      {
        "text": "Everyday",
        "chant": false
      },
      {
        "text": "(Ooh, woah-oh, ooh-woah, oh)",
        "chant": true
      },
      {
        "text": "Neol saranghae",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "(Ooh, woah-oh) naui paradise",
        "chant": true
      },
      {
        "text": "P to the A to the R to the A",
        "chant": false
      },
      {
        "text": "D to the I to the S to the E",
        "chant": false
      },
      {
        "text": "P to the A to the R to the A",
        "chant": false
      },
      {
        "text": "You are paradise",
        "chant": false
      },
      {
        "text": "Haneul gadeukan byeoldeuldo (Woah)",
        "chant": true
      },
      {
        "text": "Nawa chumchuneun baramdo (baramdo)",
        "chant": true
      },
      {
        "text": "Kkumgwa hyeonsiri mannan got",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Yeogin paradise (yeogin paradise)",
        "chant": true
      },
      {
        "text": "Gijeok gateun neol mannago (Ooh)",
        "chant": true
      },
      {
        "text": "Naui saleun cheongugigo",
        "chant": false
      },
      {
        "text": "Tonight you are so beautiful",
        "chant": false
      },
      {
        "text": "You are paradise",
        "chant": false
      },
      {
        "text": "Naui paradise",
        "chant": false
      }
    ]
  },
  {
    "id": "everything",
    "title": "EVERYTHING",
    "era": "2025 · Love Pulse",
    "bpm": "120 BPM",
    "yt": "",
    "src": "https://www.kpopchords.com/chant/treasure-everything-fanchant-romanized-lyrics",
    "lines": [
      {
        "text": "(T-R-E-A-S-U-R-E)",
        "chant": true
      },
      {
        "text": "gyejeoreul itgo pieonan jeo kkotcheoreom",
        "chant": false
      },
      {
        "text": "neon naege unmyeongcheoreom dagawatji",
        "chant": false
      },
      {
        "text": "nae maeumi keojilsurok duryeowo",
        "chant": false
      },
      {
        "text": "neo eomneun nan sangsangjochado mot hae",
        "chant": false
      },
      {
        "text": "Oh, please, please, please",
        "chant": false
      },
      {
        "text": "nal wonhagil",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Without you, I have nothing",
        "chant": false
      },
      {
        "text": "You're my everything",
        "chant": false
      },
      {
        "text": "Doesn't matter, matter without you",
        "chant": false
      },
      {
        "text": "I'll do anything",
        "chant": false
      },
      {
        "text": "Doesn't matter, matter without you",
        "chant": false
      },
      {
        "text": "saranghaneunde mwo iyuga inni?",
        "chant": false
      },
      {
        "text": "nae mam kkeullineun goseun it's you",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "You're my everything",
        "chant": false
      },
      {
        "text": "Doesn't matter, matter without, matter, matter without you",
        "chant": false
      },
      {
        "text": "(One, two, three)",
        "chant": true
      },
      {
        "text": "geommeokji mareo, baby, baby",
        "chant": false
      },
      {
        "text": "jigeum baro ne yeopeuro ready",
        "chant": false
      },
      {
        "text": "Get set, go, go",
        "chant": false
      },
      {
        "text": "Please don't fall away, ooh",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "I want nobody else, you're my ride or die",
        "chant": false
      },
      {
        "text": "ne singyeong sseuneura bappa",
        "chant": false
      },
      {
        "text": "tamnaeji ma name tteogeul",
        "chant": false
      },
      {
        "text": "geureonde neoneun ttan goseul bwa, na",
        "chant": false
      },
      {
        "text": "gyeolgugen jeonbu nae tasiya",
        "chant": false
      },
      {
        "text": "ne apeseon nan hogu",
        "chant": false
      },
      {
        "text": "jebal ireogo eodi gaji ma",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Heart is confused",
        "chant": false
      },
      {
        "text": "Oh, please, please, please",
        "chant": false
      },
      {
        "text": "nal wonhagil",
        "chant": false
      },
      {
        "text": "Without you, I have nothing",
        "chant": false
      },
      {
        "text": "You're my everything",
        "chant": false
      },
      {
        "text": "Doesn't matter, matter without you",
        "chant": false
      },
      {
        "text": "I'll do anything",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Doesn't matter, matter without you",
        "chant": false
      },
      {
        "text": "saranghaneunde mwo iyuga inni?",
        "chant": false
      },
      {
        "text": "nae mam kkeullineun goseun it's you",
        "chant": false
      },
      {
        "text": "You're my everything",
        "chant": false
      },
      {
        "text": "Doesn't matter, matter without, matter, matter without you",
        "chant": false
      },
      {
        "text": "TREASURE",
        "chant": false
      },
      {
        "text": "Baby, you're my treasure",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "You and me toge (hey) ther (hey)",
        "chant": true
      },
      {
        "text": "Al (hey) ways (hey) and forever (hey)",
        "chant": true
      },
      {
        "text": "I'm dying, dying, dying, dying, dying",
        "chant": false
      },
      {
        "text": "Dying, dying, dying, dying, dying, dying for you",
        "chant": false
      },
      {
        "text": "I'm dying, dying, dying, dying, dying",
        "chant": false
      },
      {
        "text": "Dying, dying, dying, dying, dying, dying for you",
        "chant": false
      },
      {
        "text": "You're my everything",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Doesn't matter, matter without you",
        "chant": false
      },
      {
        "text": "You're my everything",
        "chant": false
      },
      {
        "text": "Doesn't matter, matter without, matter, matter without you",
        "chant": false
      },
      {
        "text": "[cheer]",
        "chant": true
      }
    ]
  },
  {
    "id": "ifi",
    "title": "IF I",
    "era": "2026 · New Wav",
    "bpm": "124 BPM",
    "yt": "_wmPoa0G27w",
    "src": "https://www.kpopchords.com/chant/treasure-if-i-fanchant-lyrics",
    "lines": [
      {
        "text": "What if I did something that's unforgivable",
        "chant": false
      },
      {
        "text": "Hiding my potential like it's criminal",
        "chant": false
      },
      {
        "text": "But I got an alter ego like a whole other human",
        "chant": false
      },
      {
        "text": "Seeing me for how I really am, but I can do the same",
        "chant": false
      },
      {
        "text": "(Let's go)",
        "chant": true
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "No I don't think, I react (Uh), big step, big moves",
        "chant": true
      },
      {
        "text": "I don't chase, I attract, too loud, too fast",
        "chant": false
      },
      {
        "text": "Whole room, jump back, I ain't here for the rules, I'm here for the impact",
        "chant": false
      },
      {
        "text": "Mm, that money bounce like me",
        "chant": false
      },
      {
        "text": "No sleep, caffeine, dopamine, drippin'",
        "chant": false
      },
      {
        "text": "Small core, big dreams, you want calm want peace",
        "chant": false
      },
      {
        "text": "I want noise that heat, 7chill go dumb",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Yeah, ain't no one check me (Slay)",
        "chant": true
      },
      {
        "text": "Ain't nobody ever gonna forget {g:my name}",
        "chant": true
      },
      {
        "text": "Bullets ricochet it don't matter, I know where the battle is",
        "chant": false
      },
      {
        "text": "Me versus me {g:errday}",
        "chant": true
      },
      {
        "text": "So bang, bang, the enemy, here comes the best of me",
        "chant": false
      },
      {
        "text": "(Mhm, let's go)",
        "chant": true
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "If I win you, love me (uh)",
        "chant": true
      },
      {
        "text": "If I win too big, you don't trust me (uh)",
        "chant": true
      },
      {
        "text": "If I win you love me (uh)",
        "chant": true
      },
      {
        "text": "If I win too big, you don't trust me (uh)",
        "chant": true
      },
      {
        "text": "If I go can't stop me (uh)",
        "chant": true
      },
      {
        "text": "If I jump, nobody gon' touch me (uh)",
        "chant": true
      },
      {
        "text": "If I go can't stop me (uh)",
        "chant": true
      },
      {
        "text": "If I jump, nobody gon' touch me (uh)",
        "chant": true
      },
      {
        "text": "{g:If I, if I, if I, if I} move, whole crowd going like",
        "chant": true
      },
      {
        "text": "[cheer] (Ah-ah-ah-ah-ah, ah-ah-ah-ah-ah)",
        "chant": true
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:If I, if I, if I, if I} come, no doubt, they gonna",
        "chant": true
      },
      {
        "text": "[cheer] (Ah-ah-ah-ah-ah, ah-ah-ah-ah-ah)",
        "chant": true
      },
      {
        "text": "Mask on, brain gone, hate the game",
        "chant": false
      },
      {
        "text": "Don't play nice",
        "chant": false
      },
      {
        "text": "Heart cold, head strong, got the fame",
        "chant": false
      },
      {
        "text": "Paid the price",
        "chant": false
      },
      {
        "text": "You call it a passion, your limitation",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "My domination, catching you fall",
        "chant": false
      },
      {
        "text": "You're trippin' like I'm black ice (ah-ah)",
        "chant": true
      },
      {
        "text": "You bitter",
        "chant": false
      },
      {
        "text": "'Cause I'm better under pressure (ah-ah)",
        "chant": true
      },
      {
        "text": "Turned my shadow into halo",
        "chant": false
      },
      {
        "text": "That's that treasure (yeah-yeah)",
        "chant": true
      },
      {
        "text": "My confidence give you a complex",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "So you better brush off the cobwebs",
        "chant": false
      },
      {
        "text": "I'm counting my blessings and prospects",
        "chant": false
      },
      {
        "text": "You know that",
        "chant": false
      },
      {
        "text": "Ain't nobody ever gonna forget {g:my name}",
        "chant": true
      },
      {
        "text": "Bullets ricochet it don't matter, I know where the battle is",
        "chant": false
      },
      {
        "text": "Me versus me {g:errday}",
        "chant": true
      },
      {
        "text": "So bang, bang, the enemy, here comes the best of me",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "(Mhm, let's go)",
        "chant": true
      },
      {
        "text": "If I win you, love me (uh)",
        "chant": true
      },
      {
        "text": "If I win too big, you don't trust me (uh)",
        "chant": true
      },
      {
        "text": "If I win you love me (uh)",
        "chant": true
      },
      {
        "text": "If I win too big, you don't trust me (uh)",
        "chant": true
      },
      {
        "text": "If I go can't stop me (uh)",
        "chant": true
      },
      {
        "text": "If I jump, nobody gon' touch me (uh)",
        "chant": true
      },
      {
        "text": "If I go can't stop me (uh)",
        "chant": true
      },
      {
        "text": "If I jump, nobody gon' touch me (uh)",
        "chant": true
      },
      {
        "text": "{g:If I, if I, if I, if I} move, whole crowd going like",
        "chant": true
      },
      {
        "text": "[cheer] (Ah-ah-ah-ah-ah, ah-ah-ah-ah-ah)",
        "chant": true
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:If I, if I, if I, if I} come, no doubt, they gonna",
        "chant": true
      },
      {
        "text": "[cheer] (Ah-ah-ah-ah-ah, ah-ah-ah-ah-ah)",
        "chant": true
      },
      {
        "text": "Jump, jump",
        "chant": false
      },
      {
        "text": "I make 'em jump, jump",
        "chant": false
      },
      {
        "text": "I make you jump, jump",
        "chant": false
      },
      {
        "text": "I make you jump, jump, everybody",
        "chant": false
      },
      {
        "text": "Jump, jump",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Let's get it, jump, jump",
        "chant": false
      },
      {
        "text": "Let's get it, jump, jump",
        "chant": false
      },
      {
        "text": "Let's get it, jump, jump, everybody",
        "chant": false
      },
      {
        "text": "If I say go (Go)",
        "chant": true
      },
      {
        "text": "You say go (Go)",
        "chant": true
      },
      {
        "text": "If I say one (One)",
        "chant": true
      },
      {
        "text": "We number one (One)",
        "chant": true
      },
      {
        "text": "If I move (Move)",
        "chant": true
      },
      {
        "text": "You gon' move (Move)",
        "chant": true
      },
      {
        "text": "If I jump (Jump)",
        "chant": true
      },
      {
        "text": "You gon' jump (Jump), jump",
        "chant": true
      },
      {
        "text": "TREASURE",
        "chant": false
      }
    ]
  },
  {
    "id": "shock",
    "title": "SHOCK",
    "era": "2026 · Digital Single",
    "bpm": "130 BPM",
    "yt": "",
    "src": "",
    "lines": [
      {
        "text": "We gon' {g:shock}, yeah",
        "chant": true
      },
      {
        "text": "We gon' {g:shock}, yeah (TREASURE!)",
        "chant": true
      },
      {
        "text": "Bang, bang, let the drums attack",
        "chant": false
      },
      {
        "text": "Better stay back when we hit the map",
        "chant": false
      },
      {
        "text": "Top floor view, that's where we stay",
        "chant": false
      },
      {
        "text": "Whole city lights flashing in my face",
        "chant": false
      },
      {
        "text": "Got sparks runnin' through my veins",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Better not bluff, I'll call your play",
        "chant": false
      },
      {
        "text": "One shot, blackout, flatline",
        "chant": false
      },
      {
        "text": "Baljakaedo imi kkeunnan game",
        "chant": false
      },
      {
        "text": "We the stun gun, shot ya droppin' dead, teolsseok",
        "chant": false
      },
      {
        "text": "Son tte statice cheolsseok, nallyeobeoryeo detonate, firework",
        "chant": false
      },
      {
        "text": "In my brain, miracle, {g:woah-woah}",
        "chant": true
      },
      {
        "text": "jinjeonghaera machwi flow",
        "chant": false
      },
      {
        "text": "ssogi jeone, {g:woah-woah}",
        "chant": true
      },
      {
        "text": "jicheoni heundeullineun syokingham",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Hot, tteugeo, tteugeo hot, tteugeo, tteugeo hot",
        "chant": true
      },
      {
        "text": "Neukkimi up, ollawa",
        "chant": false
      },
      {
        "text": "Hit 'em with a blackout",
        "chant": false
      },
      {
        "text": "Hot, tteugeo, tteugeo hot, tteugeo, tteugeo hot",
        "chant": true
      },
      {
        "text": "T-t-t-t taser to your core",
        "chant": false
      },
      {
        "text": "Keuge sorichyeo loud",
        "chant": false
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "Taze it, taze it, taze it, make you feel it, feel it",
        "chant": false
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "Sexy, sexy, sexy, we gon' kill it, kill it",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We YGji, yeah, we be trimmin', trimmin'",
        "chant": false
      },
      {
        "text": "We gon' {g:shock}, yeah",
        "chant": true
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We bring the {g:shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We make you {g:shock, shock, shock, shock, shock}",
        "chant": true
      },
      {
        "text": "Hit 'em with that",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We bring the {g:shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We make you {g:shock, shock, shock, shock, shock}",
        "chant": true
      },
      {
        "text": "Hit 'em with that",
        "chant": false
      },
      {
        "text": "Big time, game on like gravity, gravity",
        "chant": false
      },
      {
        "text": "Drag, copy, machi GPT, GPTcheoreom, an punggineun inganmi",
        "chant": false
      },
      {
        "text": "Yojeum aedeul empty scrolling, gamjeongi sarajin jigu soulless",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Uriga doerira yeongyeol gori",
        "chant": false
      },
      {
        "text": "Igeon saeroun changsegiui sori",
        "chant": false
      },
      {
        "text": "(Power up) We be sittin' on tops we overload, voltage hitting so hard",
        "chant": true
      },
      {
        "text": "(Blow up) Don't have enemies, heulleoneomchiji feel my energy",
        "chant": true
      },
      {
        "text": "(We power up) Bass thump the bomb, three, two, one",
        "chant": true
      },
      {
        "text": "Tick, ka-boom, jeongsinmabi han bang",
        "chant": false
      },
      {
        "text": "Showed ya proof, watch me blow, blow",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Hot, tteugeo, tteugeo hot, tteugeo, tteugeo hot",
        "chant": true
      },
      {
        "text": "Neukkimi up, ollawa",
        "chant": false
      },
      {
        "text": "Hit 'em with a blackout",
        "chant": false
      },
      {
        "text": "Hot, tteugeo, tteugeo hot, tteugeo, tteugeo hot",
        "chant": true
      },
      {
        "text": "T-t-t-t taser to your core",
        "chant": false
      },
      {
        "text": "Keuge sorichyeo loud",
        "chant": false
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "Taze it, taze it, taze it, make you feel it, feel it",
        "chant": false
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "Sexy, sexy, sexy, we gon' kill it, kill it",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We YGji, yeah, we be trimmin', trimmin'",
        "chant": false
      },
      {
        "text": "We gon' {g:shock}, yeah",
        "chant": true
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We bring the {g:shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We make you {g:shock, shock, shock, shock, shock}",
        "chant": true
      },
      {
        "text": "Hit 'em with that",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "{g:Shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We bring the {g:shock}, {g:shock}",
        "chant": true
      },
      {
        "text": "We make you {g:shock, shock, shock, shock, shock}",
        "chant": true
      },
      {
        "text": "Hit 'em with that",
        "chant": false
      },
      {
        "text": "We gon' {g:shock}, yeah",
        "chant": true
      },
      {
        "text": "We gon' {g:shock}, yeah",
        "chant": true
      },
      {
        "text": "We gon' {g:shock}, yeah",
        "chant": true
      },
      {
        "text": "We gon' {g:shock}, yeah",
        "chant": true
      },
      {
        "text": "Who that animal? Eh-eh-eh-eh, animal",
        "chant": false
      },
      {
        "text": "",
        "chant": false
      },
      {
        "text": "Who that animal? I'm a bissan animal",
        "chant": false
      },
      {
        "text": "Who that animal? Eh-eh-eh-eh, animal",
        "chant": false
      },
      {
        "text": "Who that animal? I'm a ppaksen animal",
        "chant": false
      },
      {
        "text": "We got gise (Hoo!), gise (Hoo!), gise (Hoo!)",
        "chant": true
      },
      {
        "text": "Gise (Hoo!), gise (Hoo!), gise (Hoo!)",
        "chant": true
      },
      {
        "text": "I'm a bissan animal",
        "chant": false
      },
      {
        "text": "Got gise (Hoo!), gise (Hoo!), gise (Hoo!)",
        "chant": true
      },
      {
        "text": "Gise (Hoo!), gise (Hoo!), gise (Hoo!)",
        "chant": true
      },
      {
        "text": "I'm a ppaksen animal (TREASURE!)",
        "chant": true
      }
    ]
  },
{
  "id": "zoomzoom",
  "title": "ZOOM ZOOM",
  "era": "2026 · New Wav",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — ZOOM ZOOM]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(ZOOM ZOOM! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "nallyna",
  "title": "NALLY-NA (난리나)",
  "era": "2026 · New Wav",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — NALLY-NA (난리나)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(NALLY-NA! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "danger",
  "title": "DANGER",
  "era": "2026 · New Wav",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — DANGER]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(DANGER! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "nowforever",
  "title": "NOW FOREVER",
  "era": "2025 · Love Pulse",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — NOW FOREVER]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(NOW FOREVER! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "betterthanme",
  "title": "BETTER THAN ME",
  "era": "2025 · Love Pulse",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — BETTER THAN ME]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(BETTER THAN ME! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "whateverwhenever",
  "title": "WHATEVER, WHENEVER",
  "era": "2025 · Pleasure",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — WHATEVER, WHENEVER]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(WHATEVER, WHENEVER! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "iwantyourlove",
  "title": "I WANT YOUR LOVE",
  "era": "2023 · REBOOT",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — I WANT YOUR LOVE]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(I WANT YOUR LOVE! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "run",
  "title": "RUN",
  "era": "2023 · REBOOT",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — RUN]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(RUN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "goat",
  "title": "G.O.A.T",
  "era": "2023 · REBOOT",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — G.O.A.T]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(G.O.A.T! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "stupid",
  "title": "STUPID (멍청이)",
  "era": "2023 · REBOOT",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — STUPID (멍청이)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(STUPID! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "thewayto",
  "title": "THE WAY TO (어른)",
  "era": "2023 · REBOOT",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — THE WAY TO (어른)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(THE WAY TO! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "wonderland",
  "title": "WONDERLAND",
  "era": "2023 · REBOOT",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — WONDERLAND]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(WONDERLAND! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "bomb",
  "title": "B.O.M.B",
  "era": "2023 · REBOOT",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — B.O.M.B]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(B.O.M.B! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "lovesick",
  "title": "LOVESICK (병)",
  "era": "2023 · REBOOT",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — LOVESICK (병)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(LOVESICK! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "volkno",
  "title": "VOLKNO",
  "era": "2022 · Chapter Two",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — VOLKNO]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(VOLKNO! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "clap",
  "title": "CLAP!",
  "era": "2022 · Chapter Two",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — CLAP!]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(CLAP!! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "thankyou",
  "title": "THANK YOU (고마워)",
  "era": "2022 · Chapter Two",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — THANK YOU (고마워)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(THANK YOU! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "holditin",
  "title": "HOLD IT IN (묻어둔다)",
  "era": "2022 · Chapter Two",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — HOLD IT IN (묻어둔다)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! KANEMOTO YOSHI! KIM JUNKYU! YOON JAEHYUK! HAMADA ASAHI! KIM DOYOUNG! WATANABE HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(HOLD IT IN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "u_song",
  "title": "U",
  "era": "2022 · Chapter One",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — U]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(U! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "itsokay",
  "title": "IT'S OKAY",
  "era": "2022 · Chapter One",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — IT'S OKAY]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(IT'S OKAY! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "bff",
  "title": "BFF",
  "era": "2022 · Chapter One",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — BFF]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(BFF! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "gonnabefine",
  "title": "GONNA BE FINE",
  "era": "2022 · Chapter One",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — GONNA BE FINE]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(GONNA BE FINE! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "bewithme",
  "title": "BE WITH ME (나랑 있자)",
  "era": "2021 · Treasure Effect",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — BE WITH ME (나랑 있자)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(BE WITH ME! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "slowmotion",
  "title": "SLOWMOTION",
  "era": "2021 · Treasure Effect",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — SLOWMOTION]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(SLOWMOTION! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "everyday",
  "title": "EVERYDAY",
  "era": "2021 · Treasure Effect",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — EVERYDAY]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(EVERYDAY! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "beautiful",
  "title": "BEAUTIFUL",
  "era": "2021 · Treasure Effect",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — BEAUTIFUL]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(BEAUTIFUL! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "orange",
  "title": "ORANGE (오렌지)",
  "era": "2020 · Chapter Three",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — ORANGE (오렌지)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(ORANGE! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "blt",
  "title": "B.L.T (BLING LIKE THIS)",
  "era": "2020 · Chapter Two",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — B.L.T (BLING LIKE THIS)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(B.L.T! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
},
{
  "id": "cometome",
  "title": "COME TO ME (들어와)",
  "era": "2020 · Chapter One",
  "bpm": "—",
  "yt": "",
  "src": "",
  "lines": [
    {
      "text": "[Panduan Konser — COME TO ME (들어와)]",
      "chant": false
    },
    {
      "text": "Catatan: Lirik lengkap berhak cipta belum disertakan di arsip lokal. Gunakan cue fanchant resmi di bawah atau cek panduan Weverse.",
      "chant": false
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Intro · Fanchant Nama Member]",
      "chant": false
    },
    {
      "text": "(CHOI HYUNSUK! PARK JIHOON! YOSHI! JUNKYU! MASHIHO! YOON JAEHYUK! ASAHI! BANG YEDAM! DOYOUNG! HARUTO! PARK JEONGWOO! SO JUNGHWAN! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Verse 1 / Pre-Chorus]",
      "chant": false
    },
    {
      "text": "(Ikuti ketukan lightstick TEULIGHT bersama barisan depan)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Chorus · Sorakan Utama]",
      "chant": false
    },
    {
      "text": "(COME TO ME! TREASURE!)",
      "chant": true
    },
    {
      "text": "",
      "chant": false
    },
    {
      "text": "[Bridge / Outro]",
      "chant": false
    },
    {
      "text": "(TEU-ME! TREASURE!)",
      "chant": true
    }
  ]
}
];
      let activeFc = fanchants[0].id;
      let onlyChant = false;
      let showIndex = true;
      let practiceMode = false;
      let practicePlaying = false;
      let practiceIdx = 0;
      let practiceSpeed = 1;
      let practiceTimer = null;

      const fcGroups = (() => {
        const yearOrder = ['2026', '2025', '2024', '2023', '2022', '2021', '2020 & 2019'];
        const byYear = {};
        for (const f of fanchants) {
          const parts = String(f.era || '').split('·').map(s => s.trim());
          const yrRaw = (parts[0] || '').match(/\d{4}/);
          const yrNum = yrRaw ? yrRaw[0] : 'Lainnya';
          const yrKey = (yrNum === '2020' || yrNum === '2019') ? '2020 & 2019' : yrNum;
          const albName = parts.slice(1).join(' · ') || 'Rilisan';
          if (!byYear[yrKey]) byYear[yrKey] = {};
          if (!byYear[yrKey][albName]) byYear[yrKey][albName] = [];
          byYear[yrKey][albName].push(f.id);
        }
        const keys = Object.keys(byYear).sort((a, b) => {
          const ia = yearOrder.indexOf(a);
          const ib = yearOrder.indexOf(b);
          if (ia !== -1 && ib !== -1) return ia - ib;
          if (ia !== -1) return -1;
          if (ib !== -1) return 1;
          return b.localeCompare(a);
        });
        return keys.map(yr => ({
          year: yr,
          items: Object.entries(byYear[yr]).map(([album, ids]) => ({ album, ids })),
        }));
      })();

      function formatChantInline(str, isChant) {
        const esc = String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        let formatted = esc
          .replace(/\{g:([^}]+)\}/g, '<span class="text-emerald-400 font-semibold">$1</span>')
          .replace(/(\([^)]+\))/g, '<span class="text-yellow-300 font-semibold">$1</span>')
          .replace(/(\[[^\]]+\])/g, '<span class="text-yellow-300 font-semibold">$1</span>');
        if (isChant && !esc.includes('(') && !esc.includes('[') && !esc.includes('{g:')) {
          return `<span class="text-emerald-400 font-semibold">${formatted}</span>`;
        }
        return formatted;
      }

      function renderFanchantRows(rows) {
        return rows.map((l, idx) => {
          if (!l.text || !l.text.trim()) {
            return '<div class="h-3"></div>';
          }
          const isCur = practiceMode && idx === practiceIdx;
          return `<div data-fc-line="${idx}" class="fc-line-row leading-7 transition rounded-lg ${practiceMode ? 'cursor-pointer px-2.5 py-0.5 ' : ''}${isCur ? 'bg-amber-500/20 ring-1 ring-amber-400/70 text-white font-semibold' : 'text-slate-200 hover:bg-white/5'}">${isCur ? '<span class="mr-1.5 text-amber-300">▶</span>' : ''}${formatChantInline(l.text, l.chant)}</div>`;
        }).join('');
      }

      function renderFanchant() {
        const fc = fanchants.find(x => x.id === activeFc) || fanchants[0];
        const rows = onlyChant ? fc.lines.filter(l => l.chant && l.text.trim()) : fc.lines;
        const chantCount = fc.lines.filter(l => l.chant).length;
        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 class="text-xl sm:text-2xl font-extrabold">📣 Treasure Fanchant Index &amp; Lirik (47 Lagu)</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Tampilan bersih bergaya KpopChords: teks putih untuk lirik, hijau untuk nyanyi/chant bersama, dan kuning untuk fanchant tambahan &amp; nama member.</p>
              </div>
              <div class="flex flex-wrap gap-2">
                <button id="fcIndexBtn" type="button" class="px-3 py-2 rounded-xl text-xs font-bold bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-500 transition">
                  ${showIndex ? '▾ Sembunyikan Indeks' : '▸ Buka Indeks Tahun'}
                </button>
                <button id="fcToggleBtn" type="button" class="px-3.5 py-2 rounded-xl text-xs font-bold ${onlyChant ? 'pw-gradient text-white' : 'bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700'}">
                  ${onlyChant ? '✓ Mode Fokus Fanchant' : 'Tampilkan Hanya Fanchant'}
                </button>
                <button id="fcPracticeBtn" type="button" class="px-3.5 py-2 rounded-xl text-xs font-bold ${practiceMode ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-400'}">
                  ${practiceMode ? '✓ Mode Latihan Aktif' : '🎯 Mode Latihan Fanchant'}
                </button>
              </div>
            </div>

            ${showIndex ? `
              <div class="rounded-2xl p-4 bg-[#F5F6FA] dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-3">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-extrabold text-slate-700 dark:text-slate-200">📚 Indeks Fanchant TREASURE (2026 → 2019 · 47 Lagu)</span>
                  <a href="https://www.kpopchords.com/chant/treasure-fanchant-index" target="_blank" rel="noopener noreferrer" class="text-indigo-500 font-bold hover:underline">Referensi KpopChords ↗</a>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  ${fcGroups.map(g => `
                    <div class="rounded-xl p-3 bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 space-y-2">
                      <div class="font-black text-purple-500 text-xs">${g.year}</div>
                      ${g.items.map(alb => `
                        <div class="space-y-1">
                          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400">${alb.album}</div>
                          <div class="flex flex-wrap gap-1.5">
                            ${alb.ids.map(id => {
                              const item = fanchants.find(x => x.id === id);
                              if (!item) return '';
                              const isAct = item.id === activeFc;
                              return `<button type="button" data-fc-id="${item.id}" class="fc-idx-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${isAct ? 'pw-gradient text-white shadow-sm' : 'bg-[#F5F6FA] dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-purple-500/15 hover:text-purple-400'}">${item.title}</button>`;
                            }).join('')}
                          </div>
                        </div>
                      `).join('')}
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label class="font-bold block mb-1 text-slate-500 dark:text-slate-400">Pilih Cepat Lagu (47 Lagu)</label>
                <select id="fcSongSel" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold focus:outline-none">
                  ${fanchants.map(f => `<option value="${f.id}" ${f.id === activeFc ? 'selected' : ''}>${f.title} (${f.era})</option>`).join('')}
                </select>
              </div>
              <div class="flex flex-wrap items-end gap-2">
                ${fc.src ? `<a href="${fc.src}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2.5 rounded-xl bg-indigo-500/15 text-indigo-500 border border-indigo-500/30 text-xs font-extrabold hover:bg-indigo-500/25 transition">🔗 Halaman KpopChords ↗</a>` : ''}
                ${fc.yt ? `<a href="https://www.youtube.com/watch?v=${fc.yt}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2.5 rounded-xl bg-rose-500/15 text-rose-500 border border-rose-500/30 text-xs font-extrabold hover:bg-rose-500/25 transition">▶ Cheering Guide YT ↗</a>` : `<a href="https://www.youtube.com/results?search_query=${encodeURIComponent('TREASURE ' + fc.title.replace(/\s*\([^)]*\)/g,'') + ' 응원법')}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2.5 rounded-xl bg-slate-500/15 text-slate-600 dark:text-slate-300 border border-slate-500/30 text-xs font-extrabold hover:bg-slate-500/25 transition">🔍 Cari Cheering Guide YT ↗</a>`}
              </div>
            </div>

            <div class="rounded-2xl p-6 sm:p-8 bg-[#1E1F22] text-slate-200 border border-slate-800 space-y-5">
              <div class="pb-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div class="space-y-1">
                  <div class="text-base sm:text-lg font-extrabold text-white">TREASURE – ${fc.title}</div>
                  <div class="text-[11px] text-slate-400">Artist: <span class="text-slate-200 font-semibold">TREASURE (트레저)</span> • Era: <span class="text-slate-200 font-semibold">${fc.era}</span> • Tempo: <span class="text-slate-300">${fc.bpm}</span></div>
                </div>
                <div class="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                  <span class="text-slate-200">● Lirik</span>
                  <span class="text-emerald-400">● Chant Bersama</span>
                  <span class="text-yellow-300">● Fanchant / Member (${chantCount})</span>
                </div>
              </div>
              ${practiceMode ? (() => {
                const curLine = rows[practiceIdx] || { text: '', chant: false };
                return `
                  <div class="rounded-xl p-3.5 bg-black/35 border border-amber-400/35 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <button id="fcPlayBtn" type="button" class="px-3 py-1.5 rounded-lg font-extrabold ${practicePlaying ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-slate-950'}">${practicePlaying ? '⏸ Jeda' : '▶ Mulai Auto-Scroll'}</button>
                        <button id="fcPrevBtn" type="button" class="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold">⏮</button>
                        <button id="fcNextBtn" type="button" class="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold">⏭</button>
                        <button id="fcResetBtn" type="button" class="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold">🔄 Awal</button>
                      </div>
                      <div class="flex items-center gap-1 text-[11px]">
                        <span class="text-slate-400 mr-1">Kecepatan:</span>
                        ${[0.75, 1, 1.25].map(sp => `<button type="button" data-sp="${sp}" class="fc-sp-btn px-2 py-1 rounded-md font-bold ${practiceSpeed === sp ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'}">${sp}x</button>`).join('')}
                      </div>
                    </div>
                    <div class="px-3 py-2 rounded-lg text-xs sm:text-sm ${curLine.chant ? 'bg-amber-500/20 border border-amber-400/50 text-yellow-200 font-bold' : 'bg-white/5 text-slate-300'}">
                      ${curLine.chant ? '📣 SIAP CHANT: ' : '🎵 Lirik: '}${curLine.text ? formatChantInline(curLine.text, curLine.chant) : '(Jeda Bait)'}
                    </div>
                  </div>
                `;
              })() : ''}
              <div id="fcLyricScroll" class="max-h-[540px] overflow-y-auto pr-3 font-sans text-sm sm:text-[15px]">
                ${renderFanchantRows(rows)}
              </div>
            </div>
          </section>
        `;
        document.getElementById('fcIndexBtn').onclick = () => { showIndex = !showIndex; renderFanchant(); };
        function stopPracticeTimer() {
          if (practiceTimer) { clearInterval(practiceTimer); practiceTimer = null; }
        }
        function stepPractice(delta) {
          if (!rows.length) return;
          let nxt = practiceIdx + delta;
          while (nxt >= 0 && nxt < rows.length && (!rows[nxt].text || !rows[nxt].text.trim())) {
            nxt += delta;
          }
          if (nxt < 0) nxt = 0;
          if (nxt >= rows.length) {
            practicePlaying = false;
            stopPracticeTimer();
            renderFanchant();
            return;
          }
          practiceIdx = nxt;
          renderFanchant();
        }
        if (practiceMode && practicePlaying) {
          stopPracticeTimer();
          const ms = Math.round(1800 / practiceSpeed);
          practiceTimer = setInterval(() => stepPractice(1), ms);
        } else {
          stopPracticeTimer();
        }

        document.getElementById('fcSongSel').onchange = (e) => { activeFc = e.target.value; practiceIdx = 0; practicePlaying = false; stopPracticeTimer(); renderFanchant(); };
        document.getElementById('fcToggleBtn').onclick = () => { onlyChant = !onlyChant; practiceIdx = 0; practicePlaying = false; stopPracticeTimer(); renderFanchant(); };
        document.getElementById('fcPracticeBtn').onclick = () => { practiceMode = !practiceMode; practicePlaying = false; stopPracticeTimer(); renderFanchant(); };
        container.querySelectorAll('.fc-idx-btn').forEach(btn => {
          btn.onclick = () => { activeFc = btn.getAttribute('data-fc-id'); practiceIdx = 0; practicePlaying = false; stopPracticeTimer(); renderFanchant(); };
        });
        if (practiceMode) {
          const playB = document.getElementById('fcPlayBtn');
          if (playB) playB.onclick = () => { practicePlaying = !practicePlaying; renderFanchant(); };
          const prevB = document.getElementById('fcPrevBtn');
          if (prevB) prevB.onclick = () => { practicePlaying = false; stepPractice(-1); };
          const nextB = document.getElementById('fcNextBtn');
          if (nextB) nextB.onclick = () => { practicePlaying = false; stepPractice(1); };
          const resetB = document.getElementById('fcResetBtn');
          if (resetB) resetB.onclick = () => { practicePlaying = false; practiceIdx = 0; renderFanchant(); };
          container.querySelectorAll('.fc-sp-btn').forEach(b => {
            b.onclick = () => { practiceSpeed = Number(b.dataset.sp); renderFanchant(); };
          });
          container.querySelectorAll('.fc-line-row').forEach(el => {
            el.onclick = () => { practiceIdx = Number(el.dataset.fcLine); renderFanchant(); };
          });
          const activeRow = container.querySelector('[data-fc-line="' + practiceIdx + '"]');
          if (activeRow) activeRow.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
      renderFanchant();
      return;
    }

    if (key === 'worldCup') {
      const extraCupSongs = [
        { id: 'c_lastnight', shortTitle: 'LAST NIGHT', title: "TREASURE - 'LAST NIGHT' SPECIAL SINGLE", era: 'Special Single 2024', ytViews: 32500000, thumbGrad: 'from-indigo-500 to-purple-600' },
        { id: 'c_cometome', shortTitle: 'COME TO ME (들어와)', title: "TREASURE - COME TO ME", era: 'The First Step: Ch.1', ytViews: 14200000 },
        { id: 'c_blt', shortTitle: 'B.L.T (Bling Like This)', title: "TREASURE - B.L.T", era: 'The First Step: Ch.2', ytViews: 12800000 },
        { id: 'c_orange', shortTitle: 'ORANGE (오렌지)', title: "TREASURE - ORANGE", era: 'The First Step: Ch.3', ytViews: 24500000 },
        { id: 'c_bewithme', shortTitle: 'BE WITH ME (나랑 있자)', title: "TREASURE - BE WITH ME", era: 'Treasure Effect', ytViews: 11200000 },
        { id: 'c_slowmotion', shortTitle: 'SLOWMOTION', title: "TREASURE - SLOWMOTION", era: 'Treasure Effect', ytViews: 13900000 },
        { id: 'c_beautiful', shortTitle: 'BEAUTIFUL', title: "TREASURE - BEAUTIFUL (Black Clover ED)", era: 'Japan Release 2021', ytViews: 22100000 },
        { id: 'c_u', shortTitle: 'U', title: "TREASURE - U", era: 'The Second Step: Ch.1', ytViews: 15600000 },
        { id: 'c_itsokay', shortTitle: "IT'S OKAY (괜찮아질 거야)", title: "TREASURE - IT'S OKAY", era: 'The Second Step: Ch.1', ytViews: 10400000 },
        { id: 'c_bff', shortTitle: 'BFF (Best Friend Forever)', title: "TREASURE - BFF", era: 'The Second Step: Ch.1', ytViews: 9800000 },
        { id: 'c_gonnabefine', shortTitle: 'GONNA BE FINE', title: "TREASURE - GONNA BE FINE", era: 'The Second Step: Ch.1', ytViews: 9100000 },
        { id: 'c_volkno', shortTitle: 'VolKno (Rap Unit)', title: "TREASURE - VolKno", era: 'The Second Step: Ch.2', ytViews: 28700000 },
        { id: 'c_clap', shortTitle: 'CLAP!', title: "TREASURE - CLAP!", era: 'The Second Step: Ch.2', ytViews: 11800000 },
        { id: 'c_thankyou', shortTitle: 'THANK YOU (고마워)', title: "TREASURE - THANK YOU (Asahi & Haruto)", era: 'The Second Step: Ch.2', ytViews: 19400000 },
        { id: 'c_holditin', shortTitle: 'HOLD IT IN (묻어둔다)', title: "TREASURE - HOLD IT IN", era: 'The Second Step: Ch.2', ytViews: 10200000 },
        { id: 'c_darari_rock', shortTitle: 'DARARI (Rock Remix)', title: "TREASURE - DARARI (Rock Remix)", era: 'The Second Step: Ch.2', ytViews: 18500000 },
        { id: 'c_hereistand', shortTitle: 'HERE I STAND', title: "TREASURE - HERE I STAND", era: 'Japan Single 2023', ytViews: 16900000 },
        { id: 'c_iwyl', shortTitle: 'I WANT YOUR LOVE', title: "TREASURE - I WANT YOUR LOVE", era: 'REBOOT 2023', ytViews: 21300000 },
        { id: 'c_run', shortTitle: 'RUN', title: "TREASURE - RUN", era: 'REBOOT 2023', ytViews: 14700000 },
        { id: 'c_goat', shortTitle: 'G.O.A.T (Rap Unit)', title: "TREASURE - G.O.A.T", era: 'REBOOT 2023', ytViews: 13400000 },
        { id: 'c_stupid', shortTitle: 'STUPID (멍청이)', title: "TREASURE - STUPID", era: 'REBOOT 2023', ytViews: 17800000 },
        { id: 'c_thewayto', shortTitle: 'THE WAY TO (어른)', title: "TREASURE - THE WAY TO (Vocal Unit)", era: 'REBOOT 2023', ytViews: 11900000 },
        { id: 'c_wonderland', shortTitle: 'WONDERLAND', title: "TREASURE - WONDERLAND", era: 'REBOOT 2023', ytViews: 12600000 },
        { id: 'c_bomb', shortTitle: 'B.O.M.B', title: "TREASURE - B.O.M.B", era: 'REBOOT 2023', ytViews: 31200000 },
        { id: 'c_lovesick', shortTitle: 'LOVESICK (병)', title: "TREASURE - LOVESICK", era: 'REBOOT 2023', ytViews: 14100000 },
        { id: 'c_letitburn', shortTitle: 'LET IT BURN', title: "TREASURE - LET IT BURN", era: 'Japan Release 2024', ytViews: 15200000 },
        { id: 'c_reverse', shortTitle: 'REVERSE', title: "TREASURE - REVERSE", era: 'KING KONG / REVERSE', ytViews: 11400000 },
        { id: 'c_whatever', shortTitle: 'WHATEVER, WHENEVER', title: "TREASURE - WHATEVER, WHENEVER", era: 'PLEASURE 2025', ytViews: 13200000 },
        { id: 'c_nowforever', shortTitle: 'NOW FOREVER', title: "TREASURE - NOW FOREVER", era: 'LOVE PULSE 2025', ytViews: 12900000 },
        { id: 'c_betterthanme', shortTitle: 'BETTER THAN ME', title: "TREASURE - BETTER THAN ME", era: 'LOVE PULSE 2025', ytViews: 14500000 },
        { id: 'c_zoomzoom', shortTitle: 'ZOOM ZOOM', title: "TREASURE - ZOOM ZOOM", era: 'NEW WAV 2026', ytViews: 18200000 },
        { id: 'c_nallyna', shortTitle: 'NALLY-NA (난리나)', title: "TREASURE - NALLY-NA", era: 'NEW WAV 2026', ytViews: 16400000 },
        { id: 'c_danger', shortTitle: 'DANGER', title: "TREASURE - DANGER", era: 'NEW WAV 2026', ytViews: 15100000 },
        { id: 'c_ily_piano', shortTitle: 'I LOVE YOU (Piano Ver.)', title: "TREASURE - I LOVE YOU (Piano Ver.)", era: 'Treasure Effect', ytViews: 7400000 },
        { id: 'c_mmm_rock', shortTitle: 'MMM (Rock Ver.)', title: "TREASURE - MMM (Rock Ver.)", era: 'Treasure Effect', ytViews: 8900000 },
        { id: 'c_beau_bal', shortTitle: 'BEAUTIFUL (Ballad Ver.)', title: "TREASURE - BEAUTIFUL (Ballad Ver.)", era: 'HERE I STAND', ytViews: 6800000 },
        { id: 'c_bomb_kaboom', shortTitle: 'B.O.M.B (Kaboom Ver.)', title: "TREASURE - B.O.M.B (Kaboom Ver.)", era: 'REBOOT Special', ytViews: 16200000 },
        { id: 'c_jikjin_band', shortTitle: 'JIKJIN (Band Live Ver.)', title: "TREASURE - JIKJIN (Band Ver.)", era: "it's Live / Concert", ytViews: 11500000 },
        { id: 'c_boy_jp', shortTitle: 'BOY (JP Ver.)', title: "TREASURE - BOY (JP Ver.)", era: 'Treasure Effect (JP)', ytViews: 8200000 },
        { id: 'c_ily_jp', shortTitle: 'I LOVE YOU (JP Ver.)', title: "TREASURE - I LOVE YOU (JP Ver.)", era: 'Treasure Effect (JP)', ytViews: 7900000 },
        { id: 'c_mmm_jp', shortTitle: 'MMM (JP Ver.)', title: "TREASURE - MMM (JP Ver.)", era: 'Treasure Effect (JP)', ytViews: 7100000 },
        { id: 'c_myt_jp', shortTitle: 'MY TREASURE (JP Ver.)', title: "TREASURE - MY TREASURE (JP Ver.)", era: 'Treasure Effect (JP)', ytViews: 8500000 },
        { id: 'c_jikjin_jp', shortTitle: 'JIKJIN (JP Ver.)', title: "TREASURE - JIKJIN (JP Ver.)", era: 'The Second Step Ch.1 (JP)', ytViews: 10800000 },
        { id: 'c_hello_jp', shortTitle: 'HELLO (JP Ver.)', title: "TREASURE - HELLO (JP Ver.)", era: 'The Second Step Ch.2 (JP)', ytViews: 9600000 },
        { id: 'c_bona_jp', shortTitle: 'BONA BONA (JP Ver.)', title: "TREASURE - BONA BONA (JP Ver.)", era: 'REBOOT (JP)', ytViews: 9400000 },
        { id: 'c_move_jp', shortTitle: 'MOVE (T5) (JP Ver.)', title: "TREASURE - MOVE (JP Ver.)", era: 'REBOOT (JP)', ytViews: 8100000 },
        { id: 'c_stupid_jp', shortTitle: 'STUPID (JP Ver.)', title: "TREASURE - STUPID (JP Ver.)", era: 'REBOOT (JP)', ytViews: 7200000 },
        { id: 'c_kingkong_jp', shortTitle: 'KING KONG (JP Ver.)', title: "TREASURE - KING KONG (JP Ver.)", era: 'KING KONG / REVERSE', ytViews: 8800000 },
        { id: 'c_darari_jp', shortTitle: 'DARARI (JP Ver.)', title: "TREASURE - DARARI (JP Ver.)", era: 'The Second Step Ch.1 (JP)', ytViews: 9200000 },
      ];

      // Deduplicate by shortTitle and merge with TREASURE_SONGS so we have >= 64 unique tracks
      const seenCup = new Set();
      const allCupSongs = [];
      [...TREASURE_SONGS, ...extraCupSongs].forEach(s => {
        const keyTitle = (s.shortTitle || s.title).toUpperCase();
        if (!seenCup.has(keyTitle)) {
          seenCup.add(keyTitle);
          allCupSongs.push(s);
        }
      });

      let cupSize = 8;
      let rounds = [];
      let curRound = 0;
      let historyStack = [];
      let champion = null;
      let voteDuration = 86400; // Default 1 Hari (24 jam = 86400 detik)
      let timeLeft = 86400;
      let wcTimer = null;

      function stopWcTimer() {
        if (wcTimer) { clearInterval(wcTimer); wcTimer = null; }
      }

      function formatTimerLabel(sec) {
        if (sec >= 3600) {
          const h = Math.floor(sec / 3600);
          const m = Math.floor((sec % 3600) / 60);
          const s = sec % 60;
          return `${String(h).padStart(2, '0')}j ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}d`;
        }
        return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      }

      function shuffleArr(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      }

      function buildRounds(seedList) {
        const rCount = Math.log2(seedList.length);
        const built = [];
        const r0 = [];
        for (let i = 0; i < seedList.length; i += 2) {
          r0.push({ a: seedList[i], b: seedList[i + 1], winner: null, votesA: 0, votesB: 0, userVoted: false, votedSide: null });
        }
        built.push(r0);
        let prevLen = r0.length;
        for (let r = 1; r < rCount; r++) {
          const rm = [];
          for (let i = 0; i < prevLen; i += 2) {
            rm.push({ a: null, b: null, winner: null, votesA: 0, votesB: 0, userVoted: false, votedSide: null });
          }
          built.push(rm);
          prevLen = rm.length;
        }
        return built;
      }

      function startCup(size, shouldShuffle = false) {
        stopWcTimer();
        const allowed = [8, 16, 32].filter(sz => allCupSongs.length >= sz);
        cupSize = allowed.includes(size) ? size : (allowed[allowed.length - 1] || 8);
        const base = shouldShuffle ? shuffleArr(allCupSongs) : [...allCupSongs];
        const pool = base.slice(0, cupSize);
        rounds = buildRounds(pool);
        curRound = 0;
        historyStack = [];
        champion = null;
        timeLeft = voteDuration;
        renderCup();
      }

      function roundLabel(matchCount) {
        if (matchCount >= 16) return '32 Besar';
        if (matchCount >= 8) return '16 Besar';
        if (matchCount === 4) return 'Perempat Final';
        if (matchCount === 2) return 'Semifinal';
        return 'FINAL';
      }

      function getRoadToChampion(champ) {
        if (!champ) return [];
        const road = [];
        rounds.forEach((rm) => {
          rm.forEach(m => {
            if (m.winner && m.winner.id === champ.id) {
              const opp = m.a && m.a.id === champ.id ? m.b : m.a;
              if (opp) road.push({ round: roundLabel(rm.length), opp });
            }
          });
        });
        return road;
      }

      function finalizeRoundVotes() {
        const rm = rounds[curRound];
        if (!rm) return;
        const allDecided = rm.every(m => (m.votesA || 0) !== (m.votesB || 0));
        if (!allDecided) return;
        historyStack.push({ rounds: JSON.parse(JSON.stringify(rounds)), curRound });
        const nextR = curRound + 1;
        rm.forEach((m, idx) => {
          const win = (m.votesA || 0) > (m.votesB || 0) ? m.a : m.b;
          m.winner = win;
          if (nextR < rounds.length) {
            const targetMatch = Math.floor(idx / 2);
            if (idx % 2 === 0) rounds[nextR][targetMatch].a = win;
            else rounds[nextR][targetMatch].b = win;
          }
        });
        if (nextR < rounds.length) {
          curRound = nextR;
        } else {
          champion = rm[0].winner;
        }
        timeLeft = voteDuration;
        renderCup();
      }

      function renderCup() {
        stopWcTimer();
        const totalMatches = cupSize - 1;
        const doneMatches = rounds.reduce((acc, rm) => acc + rm.filter(m => m.winner).length, 0);
        const pct = Math.round((doneMatches / totalMatches) * 100);
        const rmNow = rounds[curRound] || [];
        const road = champion ? getRoadToChampion(champion) : [];
        const roundVotedCount = rmNow.filter(m => m.userVoted).length;
        const canFinalizeRound = rmNow.length > 0 && rmNow.every(m => (m.votesA || 0) !== (m.votesB || 0));

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 class="text-xl sm:text-2xl font-extrabold">🏆 Bracket Turnamen Lagu (Song World Cup)</h1>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Pilih 8, 16, atau 32 lagu. Vote seluruh pertandingan di babak aktif (1 user = 1 suara per match, timer 1 hari / simulasi).</p>
              </div>
              <div class="flex flex-wrap gap-2 text-xs font-bold">
                ${[8, 16, 32].map(sz => `
                  <button type="button" data-wcsize="${sz}" class="wc-size-btn px-3 py-2 rounded-xl transition ${cupSize === sz ? 'pw-gradient text-white shadow-sm' : 'bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-400'}">${sz} Besar</button>
                `).join('')}
                <button id="wcDurBtn" type="button" class="px-3 py-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30 hover:bg-sky-500/25 transition">⏱️ ${voteDuration === 86400 ? '1 Hari (24j)' : '1 Menit (Simulasi)'}</button>
                <button id="wcShuffleBtn" type="button" class="px-3 py-2 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30 hover:bg-amber-500/25 transition">🔀 Acak</button>
                ${historyStack.length ? `<button id="wcUndoBtn" type="button" class="px-3 py-2 rounded-xl bg-slate-500/15 text-slate-500 dark:text-slate-300 border border-slate-500/30 hover:bg-slate-500/25 transition">↩ Undo</button>` : ''}
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs font-bold">
                <span class="text-purple-500">${champion ? '🏆 Turnamen Selesai' : `${roundLabel(rmNow.length)} · ${roundVotedCount}/${rmNow.length} Match Sudah Divote`}</span>
                <div class="flex items-center gap-3">
                  ${!champion ? `<span id="wcCountdownBadge" class="px-2.5 py-0.5 rounded-full ${timeLeft <= 60 ? 'bg-rose-500/20 text-rose-400 animate-pulse' : 'bg-sky-500/15 text-sky-400'}">⏱️ ${formatTimerLabel(timeLeft)}</span>` : ''}
                  <span class="text-slate-400">${doneMatches}/${totalMatches} Match (${pct}%)</span>
                </div>
              </div>
              <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div class="h-full pw-gradient transition-all duration-300" style="width:${pct}%"></div>
              </div>
            </div>

            ${champion ? `
              <div class="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-amber-500/20 via-purple-500/15 to-sky-500/10 border border-amber-400/50 text-center space-y-4">
                <div class="text-4xl">🏆</div>
                <div>
                  <div class="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">Juara Song World Cup (${cupSize} Besar)</div>
                  <h2 class="text-2xl sm:text-3xl font-black mt-1">${champion.shortTitle}</h2>
                  <p class="text-xs text-slate-500 dark:text-slate-300 mt-1">${champion.era} · ${fmtCompactM(champion.ytViews)} views YouTube</p>
                </div>
                ${road.length ? `
                  <div class="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px]">
                    ${road.map(r => `<span class="px-3 py-1 rounded-full bg-white/70 dark:bg-black/30 border border-amber-400/30 font-bold">✓ ${r.round} vs ${r.opp.shortTitle}</span>`).join('')}
                  </div>
                ` : ''}
                <div class="pt-1 flex justify-center gap-2">
                  <button id="wcAgainBtn" type="button" class="px-5 py-2.5 rounded-2xl pw-gradient text-white text-xs font-extrabold shadow-sm">🔄 Main Lagi</button>
                  <button id="wcAgainShuffleBtn" type="button" class="px-5 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-extrabold">🔀 Acak &amp; Main Lagi</button>
                </div>
              </div>
            ` : `
              <div class="space-y-4">
                <div class="max-h-[560px] overflow-y-auto pr-1 grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                  ${rmNow.map((m, mIdx) => {
                    const vA = m.votesA || 0;
                    const vB = m.votesB || 0;
                    const tot = vA + vB;
                    const pA = tot ? Math.round((vA / tot) * 100) : 0;
                    const pB = tot ? (100 - pA) : 0;
                    return `
                      <div class="rounded-2xl p-3.5 bg-[#F5F6FA] dark:bg-[#0B0E1A] border ${m.userVoted ? 'border-emerald-500/60' : 'border-slate-200/80 dark:border-slate-800'} space-y-2.5">
                        <div class="flex items-center justify-between text-[11px] font-extrabold">
                          <span class="text-purple-400">${roundLabel(rmNow.length)} · Match ${mIdx + 1}</span>
                          <span class="${m.userVoted ? 'text-emerald-400' : 'text-slate-400'}">${m.userVoted ? '✓ Sudah Vote' : 'Belum Divote'}</span>
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          ${[m.a, m.b].map((s, side) => {
                            const myV = side === 0 ? vA : vB;
                            const myP = side === 0 ? pA : pB;
                            const isPick = m.userVoted && m.votedSide === side;
                            return `
                              <button type="button" data-midx="${mIdx}" data-side="${side}" ${m.userVoted ? 'disabled' : ''} class="wc-round-vote text-left p-3 rounded-xl border transition flex flex-col justify-between gap-2 ${isPick ? 'bg-emerald-500/15 border-emerald-400' : (m.userVoted ? 'bg-white/50 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800 opacity-60 cursor-not-allowed' : 'bg-white dark:bg-[#121526] border-slate-200/80 dark:border-slate-700 hover:border-purple-500')}">
                                <div>
                                  <div class="text-[10px] font-bold text-purple-400 truncate">${s.era}</div>
                                  <div class="text-xs sm:text-sm font-black mt-0.5 truncate">${s.shortTitle}</div>
                                </div>
                                <div class="space-y-1">
                                  <div class="flex justify-between text-[10px] font-bold text-slate-400">
                                    <span>${myV} suara</span>
                                    <span>${myP}%</span>
                                  </div>
                                  <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                                    <div class="h-full ${isPick ? 'bg-emerald-400' : 'bg-purple-500'}" style="width:${myP}%"></div>
                                  </div>
                                  <div class="text-[11px] font-extrabold pt-0.5 ${isPick ? 'text-emerald-400' : 'text-purple-500'}">
                                    ${isPick ? '✓ Pilihanmu' : (m.userVoted ? 'Terkunci' : '🗳️ Vote (1 Suara)')}
                                  </div>
                                </div>
                              </button>
                            `;
                          }).join('')}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
                <div class="rounded-2xl p-4 bg-[#F5F6FA] dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span class="font-bold text-slate-500 dark:text-slate-300">
                    ${canFinalizeRound ? '✅ Semua pertandingan di babak ' + roundLabel(rmNow.length) + ' sudah memiliki pemenang!' : '🗳️ Vote seluruh ' + rmNow.length + ' match di babak ini (' + roundVotedCount + '/' + rmNow.length + ') sebelum lanjut.'}
                  </span>
                  <button id="wcFinalizeRoundBtn" type="button" ${canFinalizeRound ? '' : 'disabled'} class="px-5 py-2.5 rounded-xl font-extrabold transition ${canFinalizeRound ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-sm' : 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed'}">
                    🏁 Selesaikan Babak &amp; Lanjut →
                  </button>
                </div>
              </div>
            `}

            <div class="rounded-2xl p-4 sm:p-5 bg-[#0B0E1A] text-white border border-slate-800 space-y-3">
              <div class="flex items-center justify-between text-xs">
                <span class="font-extrabold text-amber-300">🗺️ Pohon Bracket Turnamen (${cupSize} Lagu)</span>
                <span class="text-[11px] text-slate-400">Geser ke kanan untuk lihat hingga Final →</span>
              </div>
              <div class="overflow-x-auto pb-2">
                <div class="flex gap-4 min-w-max items-stretch">
                  ${rounds.map((rm, rIdx) => `
                    <div class="w-48 flex flex-col justify-around gap-2.5">
                      <div class="text-center text-[11px] font-extrabold uppercase tracking-wider py-1 rounded-lg bg-white/5 text-purple-300 border border-white/10">
                        ${roundLabel(rm.length)}
                      </div>
                      <div class="flex-1 flex flex-col justify-around gap-2.5">
                        ${rm.map((m, mIdx) => {
                          const isLive = !champion && rIdx === curRound;
                          const aWin = m.winner && m.a && m.winner.id === m.a.id;
                          const bWin = m.winner && m.b && m.winner.id === m.b.id;
                          return `
                            <div class="rounded-xl p-2 space-y-1 border transition ${isLive ? 'bg-purple-500/15 border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.25)]' : 'bg-white/[0.03] border-slate-800'}">
                              <div class="flex items-center justify-between text-[9px] font-bold px-1">
                                <span class="text-slate-400">M${mIdx + 1}</span>
                                ${isLive ? '<span class="text-rose-400 font-black animate-pulse">● LIVE</span>' : (m.winner ? '<span class="text-emerald-400">✓</span>' : '<span class="text-slate-500">-</span>')}
                              </div>
                              <div class="px-2 py-1 rounded-lg text-[10px] font-bold flex items-center justify-between gap-1 ${aWin ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : (bWin ? 'bg-white/[0.02] text-slate-500 line-through' : 'bg-white/5 text-slate-200')}">
                                <span class="truncate">${m.a ? m.a.shortTitle : 'TBD'}</span>
                                ${aWin ? '<span class="text-emerald-400 text-[10px]">✓</span>' : ''}
                              </div>
                              <div class="px-2 py-1 rounded-lg text-[10px] font-bold flex items-center justify-between gap-1 ${bWin ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : (aWin ? 'bg-white/[0.02] text-slate-500 line-through' : 'bg-white/5 text-slate-200')}">
                                <span class="truncate">${m.b ? m.b.shortTitle : 'TBD'}</span>
                                ${bWin ? '<span class="text-emerald-400 text-[10px]">✓</span>' : ''}
                              </div>
                            </div>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  `).join('')}
                  <div class="w-44 flex flex-col justify-center">
                    <div class="text-center text-[11px] font-extrabold uppercase tracking-wider py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-400/30 mb-3">
                      🏆 Juara
                    </div>
                    <div class="flex-1 flex items-center">
                      <div class="w-full rounded-2xl p-4 text-center border ${champion ? 'bg-gradient-to-br from-amber-500/25 to-purple-500/20 border-amber-400 text-amber-200' : 'bg-white/[0.03] border-slate-800 text-slate-500'}">
                        <div class="text-2xl mb-1">🏆</div>
                        <div class="text-xs font-black truncate">${champion ? champion.shortTitle : 'Menunggu Final'}</div>
                        <div class="text-[10px] opacity-75 mt-0.5">${champion ? champion.era : 'Belum ditentukan'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        `;

        if (!champion && rmNow.length) {
          wcTimer = setInterval(() => {
            if (!document.getElementById('wcCountdownBadge')) { stopWcTimer(); return; }
            if (timeLeft > 0) {
              timeLeft--;
              const badge = document.getElementById('wcCountdownBadge');
              if (badge) {
                badge.textContent = '⏱️ ' + formatTimerLabel(timeLeft);
                if (timeLeft <= 60) badge.className = 'px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 animate-pulse';
              }
            } else {
              if (rmNow.every(m => (m.votesA || 0) !== (m.votesB || 0))) {
                finalizeRoundVotes();
              } else {
                stopWcTimer();
              }
            }
          }, 1000);
        }

        container.querySelectorAll('.wc-size-btn').forEach(btn => {
          btn.onclick = () => startCup(Number(btn.dataset.wcsize), false);
        });
        document.getElementById('wcDurBtn').onclick = () => {
          voteDuration = voteDuration === 86400 ? 60 : 86400;
          timeLeft = voteDuration;
          renderCup();
        };
        container.querySelectorAll('.wc-round-vote').forEach(btn => {
          btn.onclick = () => {
            const mIdx = Number(btn.dataset.midx);
            const side = Number(btn.dataset.side);
            const m = rmNow[mIdx];
            if (!m || m.userVoted) return;
            if (side === 0) m.votesA = (m.votesA || 0) + 1;
            else m.votesB = (m.votesB || 0) + 1;
            m.userVoted = true;
            m.votedSide = side;
            renderCup();
          };
        });
        const finRoundBtn = document.getElementById('wcFinalizeRoundBtn');
        if (finRoundBtn) finRoundBtn.onclick = () => finalizeRoundVotes();
        document.getElementById('wcShuffleBtn').onclick = () => startCup(cupSize, true);
        const undoBtn = document.getElementById('wcUndoBtn');
        if (undoBtn) {
          undoBtn.onclick = () => {
            if (!historyStack.length) return;
            const prev = historyStack.pop();
            rounds = prev.rounds;
            curRound = prev.curRound;
            champion = null;
            timeLeft = voteDuration;
            renderCup();
          };
        }
        const ag = document.getElementById('wcAgainBtn');
        if (ag) ag.onclick = () => startCup(cupSize, false);
        const agShuf = document.getElementById('wcAgainShuffleBtn');
        if (agShuf) agShuf.onclick = () => startCup(cupSize, true);
      }

      startCup(8, false);
      return;
    }

    if (key === 'lineDistribution') {
      const LD_STORAGE_KEY = 'pw_ld_custom_v1';
      let customDistMap = {};
      try { customDistMap = JSON.parse(localStorage.getItem(LD_STORAGE_KEY) || '{}') || {}; } catch (e) { customDistMap = {}; }

      const memberMeta = {
        Hyunsuk:  { name: 'Choi Hyunsuk', role: 'Rap · Ex-Leader', color: '#10B981' },
        Jihoon:   { name: 'Jihoon', role: 'Vocal · Ex-Leader', color: '#8B5CF6' },
        Yoshi:    { name: 'Yoshi', role: 'Main Rap', color: '#3B82F6' },
        Junkyu:   { name: 'Junkyu', role: 'Main Vocal', color: '#EF4444' },
        Jaehyuk:  { name: 'Yoon Jaehyuk', role: 'Vocal · Wakil Ketua', color: '#F97316' },
        Asahi:    { name: 'Asahi', role: 'Vocal & Producer', color: '#E2E8F0' },
        Doyoung:  { name: 'Doyoung', role: 'Vocal & Dance', color: '#14B8A6' },
        Haruto:   { name: 'Haruto', role: 'Main Rap · Ketua', color: '#6366F1' },
        Jeongwoo: { name: 'Park Jeongwoo', role: 'Main Vocal', color: '#0EA5E9' },
        Junghwan: { name: 'So Junghwan', role: 'Vocal & Maknae', color: '#F43F5E' },
        Mashiho:  { name: 'Mashiho', role: 'Vocal & Dance (2019–2022)', color: '#EAB308' },
        Yedam:    { name: 'Bang Yedam', role: 'Main Vocal (2019–2022)', color: '#EC4899' },
      };

      const MEMBERS_10 = ['Hyunsuk', 'Jihoon', 'Yoshi', 'Junkyu', 'Jaehyuk', 'Asahi', 'Doyoung', 'Haruto', 'Jeongwoo', 'Junghwan'];
      const MEMBERS_9_NO_JUNKYU = ['Hyunsuk', 'Jihoon', 'Yoshi', 'Jaehyuk', 'Asahi', 'Doyoung', 'Haruto', 'Jeongwoo', 'Junghwan'];
      const MEMBERS_12 = ['Hyunsuk', 'Jihoon', 'Yoshi', 'Junkyu', 'Mashiho', 'Jaehyuk', 'Asahi', 'Yedam', 'Doyoung', 'Haruto', 'Jeongwoo', 'Junghwan'];
      const UNIT_T5 = ['Jihoon', 'Junkyu', 'Jaehyuk', 'Doyoung', 'Junghwan'];
      const UNIT_VOLKNO = ['Hyunsuk', 'Yoshi', 'Haruto'];
      const UNIT_ASAHARU = ['Asahi', 'Haruto'];

      // Exact distributions (seconds)
      const EXACT_DIST = {
        shock:     { Jeongwoo: 24.8, Jihoon: 21.5, Hyunsuk: 19.2, Haruto: 17.6, Yoshi: 15.8, Asahi: 14.2, Junghwan: 12.6, Doyoung: 11.4, Jaehyuk: 10.9 },
        ifi:       { Jeongwoo: 25.8, Asahi: 22.6, Junkyu: 21.4, Jihoon: 18.9, Hyunsuk: 16.8, Yoshi: 15.1, Haruto: 14.5, Doyoung: 12.4, Junghwan: 11.8, Jaehyuk: 10.7 },
        zoomzoom:  { Hyunsuk: 22.5, Haruto: 20.8, Yoshi: 19.4, Jeongwoo: 18.1, Jihoon: 16.9, Junkyu: 15.7, Doyoung: 13.2, Junghwan: 12.6, Asahi: 11.8, Jaehyuk: 11.0 },
        paradise:  { Jeongwoo: 26.4, Jihoon: 22.1, Asahi: 20.5, Junkyu: 19.2, Junghwan: 16.8, Doyoung: 15.4, Hyunsuk: 14.2, Yoshi: 13.1, Haruto: 12.3, Jaehyuk: 11.3 },
        yellow:    { Junkyu: 24.6, Jeongwoo: 22.8, Asahi: 20.1, Jihoon: 18.4, Junghwan: 15.9, Hyunsuk: 14.8, Haruto: 14.1, Yoshi: 13.2, Doyoung: 12.1, Jaehyuk: 11.5 },
        lastnight: { Jeongwoo: 23.9, Asahi: 21.7, Jihoon: 19.8, Junkyu: 18.5, Junghwan: 14.9, Doyoung: 13.8, Haruto: 13.1, Hyunsuk: 12.4, Jaehyuk: 11.6, Yoshi: 10.9 },
        kingkong:  { Jeongwoo: 24.1, Hyunsuk: 21.5, Junkyu: 19.6, Jihoon: 18.2, Haruto: 16.7, Yoshi: 15.4, Asahi: 14.3, Doyoung: 13.1, Junghwan: 11.8, Jaehyuk: 10.4 },
        bonabona:  { Jeongwoo: 25.2, Junkyu: 22.4, Jihoon: 19.9, Hyunsuk: 18.1, Haruto: 15.8, Asahi: 14.7, Yoshi: 13.9, Junghwan: 13.2, Doyoung: 12.5, Jaehyuk: 11.4 },
        bomb:      { Junkyu: 23.5, Jeongwoo: 21.8, Jihoon: 19.4, Asahi: 17.6, Hyunsuk: 15.2, Haruto: 14.6, Junghwan: 13.8, Yoshi: 13.1, Doyoung: 12.0, Jaehyuk: 11.2 },
        lovesick:  { Jeongwoo: 26.8, Junkyu: 23.4, Asahi: 21.2, Jihoon: 19.5, Doyoung: 15.6, Junghwan: 14.8, Jaehyuk: 13.9, Hyunsuk: 13.1, Haruto: 12.2, Yoshi: 11.5 },
        move:      { Junkyu: 38.4, Jihoon: 35.2, Doyoung: 30.8, Jaehyuk: 28.6, Junghwan: 26.4 },
        volkno:    { Hyunsuk: 64.5, Haruto: 59.2, Yoshi: 55.3 },
        thankyou:  { Asahi: 76.4, Haruto: 71.2 },
      };

      const ldSongs = [
        // Era 10 Member (2023–2026 — 28 Lagu; SHOCK = 9 Member tanpa Junkyu; MOVE = Sub-Unit T5)
        { id: 'shock', title: 'SHOCK', year: 2026, era: '2026 · Single (Tanpa Junkyu)', lineup: 9, badge: 'Era 9 Member', members: MEMBERS_9_NO_JUNKYU },
        { id: 'ifi', title: 'IF I', year: 2026, era: '2026 · Mini Album [NEW WAV]', lineup: 10 },
        { id: 'zoomzoom', title: 'ZOOM ZOOM', year: 2026, era: '2026 · Mini Album [NEW WAV]', lineup: 10 },
        { id: 'nallyna', title: 'NALLY-NA (난리나)', year: 2026, era: '2026 · Mini Album [NEW WAV]', lineup: 10 },
        { id: 'danger', title: 'DANGER', year: 2026, era: '2026 · Mini Album [NEW WAV]', lineup: 10 },
        { id: 'everything', title: 'EVERYTHING', year: 2025, era: '2025 · Special Mini Album [LOVE PULSE]', lineup: 10 },
        { id: 'paradise', title: 'PARADISE', year: 2025, era: '2025 · Special Mini Album [LOVE PULSE]', lineup: 10 },
        { id: 'nowforever', title: 'NOW FOREVER', year: 2025, era: '2025 · Special Mini Album [LOVE PULSE]', lineup: 10 },
        { id: 'betterthanme', title: 'BETTER THAN ME', year: 2025, era: '2025 · Special Mini Album [LOVE PULSE]', lineup: 10 },
        { id: 'yellow', title: 'YELLOW', year: 2025, era: '2025 · Special Mini Album [PLEASURE]', lineup: 10 },
        { id: 'saruru', title: 'SARURU (사르르)', year: 2025, era: '2025 · Special Mini Album [PLEASURE]', lineup: 10 },
        { id: 'whateverwhenever', title: 'WHATEVER, WHENEVER', year: 2025, era: '2025 · Special Mini Album [PLEASURE]', lineup: 10 },
        { id: 'lastnight', title: 'LAST NIGHT', year: 2025, era: '2024/2025 · Digital Single', lineup: 10 },
        { id: 'kingkong', title: 'KING KONG', year: 2024, era: '2024 · Digital Single', lineup: 10 },
        { id: 'letitburn', title: 'LET IT BURN', year: 2024, era: '2024 · Japanese Single', lineup: 10 },
        { id: 'reverse', title: 'REVERSE', year: 2024, era: '2024 · Japanese OST', lineup: 10 },
        { id: 'bonabona', title: 'BONA BONA', year: 2023, era: '2023 · 2nd Full Album [REBOOT]', lineup: 10 },
        { id: 'iwantyourlove', title: 'I WANT YOUR LOVE', year: 2023, era: '2023 · 2nd Full Album [REBOOT]', lineup: 10 },
        { id: 'run', title: 'RUN', year: 2023, era: '2023 · 2nd Full Album [REBOOT]', lineup: 10 },
        { id: 'goat', title: 'G.O.A.T', year: 2023, era: '2023 · 2nd Full Album [REBOOT]', lineup: 10 },
        { id: 'stupid', title: 'STUPID (멍청이)', year: 2023, era: '2023 · 2nd Full Album [REBOOT]', lineup: 10 },
        { id: 'thewayto', title: 'THE WAY TO (어른)', year: 2023, era: '2023 · 2nd Full Album [REBOOT]', lineup: 10 },
        { id: 'wonderland', title: 'WONDERLAND', year: 2023, era: '2023 · 2nd Full Album [REBOOT]', lineup: 10 },
        { id: 'bomb', title: 'B.O.M.B', year: 2023, era: '2023 · 2nd Full Album [REBOOT]', lineup: 10 },
        { id: 'lovesick', title: 'LOVESICK (병)', year: 2023, era: '2023 · 2nd Full Album [REBOOT]', lineup: 10 },
        { id: 'move', title: 'MOVE (T5)', year: 2023, era: '2023 · Sub-Unit T5', lineup: 5, badge: 'Sub-Unit T5 (5 Member)', members: UNIT_T5 },
        { id: 'hereistand', title: 'Here I Stand', year: 2023, era: '2023 · Japanese OST', lineup: 10 },
        { id: 'yamai', title: 'Yamai (病)', year: 2023, era: '2023 · Japanese Ver.', lineup: 10 },
        // Era 12 Member & Sub-Units (2019–2022 — 23 Lagu)
        { id: 'hello', title: 'HELLO', year: 2022, era: '2022 · The Second Step: Ch.2', lineup: 10 },
        { id: 'volkno', title: 'VOLKNO', year: 2022, era: '2022 · Rap Unit (Hyunsuk, Yoshi, Haruto)', lineup: 3, badge: 'Rap Unit (3 Member)', members: UNIT_VOLKNO },
        { id: 'clap', title: 'CLAP!', year: 2022, era: '2022 · The Second Step: Ch.2', lineup: 10 },
        { id: 'thankyou', title: 'THANK YOU (고마워)', year: 2022, era: '2022 · Unit (Asahi, Haruto)', lineup: 2, badge: 'Unit (2 Member)', members: UNIT_ASAHARU },
        { id: 'holditin', title: 'HOLD IT IN (묻어둔다)', year: 2022, era: '2022 · The Second Step: Ch.2', lineup: 10 },
        { id: 'jikjin', title: 'JIKJIN (직진)', year: 2022, era: '2022 · The Second Step: Ch.1', lineup: 12 },
        { id: 'u_song', title: 'U', year: 2022, era: '2022 · The Second Step: Ch.1', lineup: 12 },
        { id: 'darari', title: 'DARARI (다라리)', year: 2022, era: '2022 · The Second Step: Ch.1', lineup: 12 },
        { id: 'itsokay', title: "IT'S OKAY", year: 2022, era: '2022 · The Second Step: Ch.1', lineup: 12 },
        { id: 'bff', title: 'BFF', year: 2022, era: '2022 · The Second Step: Ch.1', lineup: 12 },
        { id: 'gonnabefine', title: 'GONNA BE FINE', year: 2022, era: '2022 · The Second Step: Ch.1', lineup: 12 },
        { id: 'mytreasure', title: 'MY TREASURE', year: 2021, era: '2021 · Treasure Effect', lineup: 12 },
        { id: 'bewithme', title: 'BE WITH ME (나랑 있자)', year: 2021, era: '2021 · Treasure Effect', lineup: 12 },
        { id: 'slowmotion', title: 'SLOWMOTION', year: 2021, era: '2021 · Treasure Effect', lineup: 12 },
        { id: 'everyday', title: 'EVERYDAY', year: 2021, era: '2021 · Treasure Effect', lineup: 12 },
        { id: 'beautiful', title: 'BEAUTIFUL', year: 2020, era: '2020 · Japanese OST', lineup: 12 },
        { id: 'mmm', title: 'MMM (음)', year: 2020, era: '2020 · The First Step: Ch.3', lineup: 12 },
        { id: 'orange', title: 'ORANGE (오렌지)', year: 2020, era: '2020 · The First Step: Ch.3', lineup: 12 },
        { id: 'iloveyou', title: 'I LOVE YOU (사랑해)', year: 2020, era: '2020 · The First Step: Ch.2', lineup: 12 },
        { id: 'blt', title: 'B.L.T (BLING LIKE THIS)', year: 2020, era: '2020 · The First Step: Ch.2', lineup: 12 },
        { id: 'boy', title: 'BOY', year: 2020, era: '2020 · The First Step: Ch.1', lineup: 12 },
        { id: 'cometome', title: 'COME TO ME (들어와)', year: 2020, era: '2020 · The First Step: Ch.1', lineup: 12 },
        { id: 'goingcrazy', title: 'GOING CRAZY (미쳐가네)', year: 2019, era: '2019 · YG Treasure Box', lineup: 12 },
      ];

      function getLineupPool(song) {
        if (Array.isArray(song.members) && song.members.length) return song.members;
        if (song.lineup === 12) return MEMBERS_12;
        if (song.lineup === 9) return MEMBERS_9_NO_JUNKYU;
        return MEMBERS_10;
      }

      function buildProportionalDist(song) {
        if (customDistMap[song.id] && typeof customDistMap[song.id] === 'object') {
          return { dist: customDistMap[song.id], isEst: false, isCustom: true };
        }
        if (EXACT_DIST[song.id]) return { dist: EXACT_DIST[song.id], isEst: false, isCustom: false };
        const pool = getLineupPool(song);
        let h = 0;
        for (let i = 0; i < song.id.length; i++) h = ((h * 37) + song.id.charCodeAt(i)) >>> 0;
        const baseWeights = {
          Jeongwoo: 21.5, Junkyu: 20.5, Yedam: 22.0, Jihoon: 18.8, Asahi: 17.4,
          Hyunsuk: 16.5, Haruto: 15.8, Yoshi: 15.2, Mashiho: 14.6, Doyoung: 13.6,
          Junghwan: 12.8, Jaehyuk: 11.6
        };
        const out = {};
        pool.forEach((m, idx) => {
          const wave = (((h + idx * 53) % 90) - 45) / 10; // wider per-song variation so ranks differ per song
          out[m] = Math.max(8.0, Number(((baseWeights[m] || 14.0) + wave).toFixed(1)));
        });
        return { dist: out, isEst: true, isCustom: false };
      }

      let activeLdId = 'shock';
      let highlightMember = null;
      let isEditing = false;

      function renderLD() {
        const song = ldSongs.find(s => s.id === activeLdId) || ldSongs[0];
        const pool = getLineupPool(song);
        const { dist, isEst, isCustom } = buildProportionalDist(song);
        const entries = pool
          .map(key => ({ key, sec: Math.max(0, Number(dist[key] ?? 0)), meta: memberMeta[key] }))
          .filter(x => x.meta)
          .sort((a, b) => b.sec - a.sec);
        const totalSec = entries.reduce((a, b) => a + b.sec, 0) || 1;
        const rows = entries.map((e, i) => ({
          ...e,
          rank: i + 1,
          pct: (e.sec / totalSec) * 100,
        }));
        const maxPct = rows[0] ? rows[0].pct : 0;
        const minPct = rows[rows.length - 1] ? rows[rows.length - 1].pct : 0;
        const diffPct = Math.max(0, maxPct - minPct);
        const ideal = 100 / Math.max(1, rows.length);
        const meanAbsDev = rows.reduce((a, r) => a + Math.abs(r.pct - ideal), 0) / Math.max(1, rows.length);
        const fairness = Math.max(0, Math.min(100, 100 - (meanAbsDev / ideal) * 55));

        const groupModern = ldSongs.filter(s => s.year >= 2023);
        const groupClassic = ldSongs.filter(s => s.year <= 2022);
        const badgeText = song.badge || (song.lineup === 12 ? 'Era 12 Member' : (song.lineup === 9 ? 'Era 9 Member' : `Era ${pool.length} Member`));
        const badgeCls = song.lineup <= 5
          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35'
          : (song.lineup === 12 ? 'bg-amber-500/15 text-amber-400 border border-amber-500/35' : 'bg-purple-500/15 text-purple-400 border border-purple-500/35');

        const cues = [
          { part: '[Intro / Opening]', member: rows[0] },
          { part: '[Verse 1]', member: rows[1] || rows[0] },
          { part: '[Rap Part 1]', member: rows.find(r => ['Hyunsuk', 'Haruto', 'Yoshi'].includes(r.key)) || rows[0] },
          { part: '[Pre-Chorus]', member: rows.find(r => ['Asahi', 'Jihoon', 'Doyoung'].includes(r.key)) || rows[0] },
          { part: '[Chorus]', member: rows.find(r => ['Jeongwoo', 'Junkyu', 'Yedam', 'Jihoon'].includes(r.key)) || rows[0] },
          { part: '[Verse 2]', member: rows.find(r => ['Jaehyuk', 'Junghwan', 'Mashiho'].includes(r.key)) || rows[0] },
          { part: '[Bridge & High Note]', member: rows[0] },
          { part: '[Outro]', member: rows[rows.length - 1] || rows[0] },
        ];
        const filteredCues = highlightMember ? cues.filter(c => c.member && c.member.key === highlightMember) : cues;

        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h1 class="text-xl sm:text-2xl font-extrabold">📊 Line Distribution Visualizer (${ldSongs.length} Lagu)</h1>
                  <span class="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${badgeCls}">${badgeText}</span>
                  ${isCustom ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/30">Custom</span>' : ''}
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  ${song.era} • ${isCustom ? 'Diedit manual (tersimpan lokal)' : (isEst ? 'Distribusi proporsional (est. katalog)' : 'Rincian detik &amp; persentase spesifik')} • Klik nama member untuk menyorot part.
                </p>
              </div>
              <div class="flex flex-wrap gap-2">
                <button type="button" id="ldToggleEditBtn" class="px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold transition ${isEditing ? 'bg-purple-600 text-white' : 'bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/35'}">
                  ${isEditing ? '✕ Tutup Editor' : '✏️ Edit Angka Line'}
                </button>
              </div>
            </div>

            ${isEditing ? `
              <div class="rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-purple-500/40 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="text-xs font-extrabold text-purple-300">Editor Durasi Detik — ${song.title} (${pool.length} Member)</div>
                  <div class="flex gap-2">
                    <button type="button" id="ldResetEditBtn" class="px-3 py-1 rounded-lg text-[11px] font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/15 transition">↺ Reset</button>
                    <button type="button" id="ldSaveEditBtn" class="px-3 py-1 rounded-lg text-[11px] font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white transition">💾 Simpan Perubahan</button>
                  </div>
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  ${pool.map(k => {
                    const m = memberMeta[k];
                    const val = Number(dist[k] ?? 0).toFixed(1);
                    return `
                      <label class="p-2 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 space-y-1">
                        <div class="flex items-center gap-1.5 text-[11px] font-bold">
                          <span class="w-2 h-2 rounded-full" style="background:${m.color}"></span>
                          <span class="truncate">${k}</span>
                        </div>
                        <input type="number" step="0.1" min="0" data-ld-inp="${k}" value="${val}" class="w-full px-2 py-1 rounded-lg bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-300 dark:border-slate-700 font-mono text-xs font-bold focus:outline-none focus:border-purple-400">
                      </label>`;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div class="md:col-span-6">
                <label class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">Pilih Lagu (51 Lagu · 2019–2026)</label>
                <select id="ldSongSel" class="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200 dark:border-slate-700 text-xs font-bold focus:outline-none">
                  <optgroup label="Era Modern (2023–2026 · ${groupModern.length} Lagu)">
                    ${groupModern.map(s => `<option value="${s.id}" ${s.id === activeLdId ? 'selected' : ''}>${s.title} (${s.year}${s.badge ? ' · ' + s.badge : ''})</option>`).join('')}
                  </optgroup>
                  <optgroup label="Era 2019–2022 &amp; Sub-Unit (${groupClassic.length} Lagu)">
                    ${groupClassic.map(s => `<option value="${s.id}" ${s.id === activeLdId ? 'selected' : ''}>${s.title} (${s.year}${s.badge ? ' · ' + s.badge : ''})</option>`).join('')}
                  </optgroup>
                </select>
              </div>
              <div class="md:col-span-6 flex flex-wrap items-end gap-1.5">
                <button type="button" data-ld-mem="" class="ld-mem-btn px-2.5 py-1.5 rounded-lg text-[10px] font-bold border transition ${!highlightMember ? 'pw-gradient text-white border-transparent' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}">Semua</button>
                ${rows.map(r => `
                  <button type="button" data-ld-mem="${r.key}" class="ld-mem-btn px-2 py-1.5 rounded-lg text-[10px] font-bold border transition ${highlightMember === r.key ? 'ring-2 ring-white/50 text-white border-white/40' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}" style="${highlightMember === r.key ? `background:${r.meta.color}33` : ''}">
                    <span class="inline-block w-2 h-2 rounded-full mr-1" style="background:${r.meta.color}"></span>${r.key}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="space-y-2.5 pt-2">
              ${rows.map(r => {
                const dim = highlightMember && highlightMember !== r.key;
                const barW = Math.max(4, (r.pct / Math.max(1, maxPct)) * 100);
                return `
                  <div class="ld-row transition ${dim ? 'opacity-30' : 'opacity-100'}">
                    <div class="flex items-center justify-between text-xs mb-1 gap-2">
                      <div class="flex items-center gap-2 min-w-0">
                        <span class="w-6 text-[10px] font-mono font-extrabold text-slate-400">#${r.rank}</span>
                        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${r.meta.color}"></span>
                        <span class="font-extrabold truncate">${r.meta.name}</span>
                        <span class="text-[10px] text-slate-400 hidden sm:inline truncate">· ${r.meta.role}</span>
                      </div>
                      <div class="font-mono text-[11px] font-bold shrink-0">
                        <span>${r.sec.toFixed(1)}s</span>
                        <span class="text-slate-400 mx-1">·</span>
                        <span style="color:${r.meta.color}">${r.pct.toFixed(1)}%</span>
                      </div>
                    </div>
                    <div class="h-3 rounded-full bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
                      <div class="h-full rounded-full transition-all duration-300" style="width:${barW.toFixed(1)}%; background:${r.meta.color}"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div class="rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800">
                <div class="text-[10px] font-extrabold uppercase text-slate-400">#1 Most Lines</div>
                <div class="text-sm font-extrabold mt-1" style="color:${rows[0] ? rows[0].meta.color : '#fff'}">${rows[0] ? rows[0].meta.name : '—'}</div>
                <div class="text-[11px] text-slate-400 font-mono">${rows[0] ? `${rows[0].sec.toFixed(1)}s (${rows[0].pct.toFixed(1)}%)` : '—'}</div>
              </div>
              <div class="rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800">
                <div class="text-[10px] font-extrabold uppercase text-slate-400">Selisih Tertinggi vs Terendah (Diff %)</div>
                <div class="text-lg font-extrabold font-mono text-amber-400 mt-1">${diffPct.toFixed(1)}%</div>
                <div class="text-[11px] text-slate-400 font-mono">${maxPct.toFixed(1)}% − ${minPct.toFixed(1)}%</div>
              </div>
              <div class="rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800">
                <div class="text-[10px] font-extrabold uppercase text-slate-400">Indeks Pemerataan (Fairness Score)</div>
                <div class="text-lg font-extrabold font-mono text-emerald-400 mt-1">${fairness.toFixed(1)}%</div>
                <div class="text-[11px] text-slate-400">Lineup ${rows.length} member · Total ${totalSec.toFixed(1)}s</div>
              </div>
            </div>

            <div class="rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Color Coded Part Breakdown ${highlightMember ? `· Filter: ${memberMeta[highlightMember].name}` : ''}</h3>
                <span class="text-[10px] text-slate-400">Struktur bagian lagu (klik tombol member di atas untuk filter)</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                ${filteredCues.length ? filteredCues.map(c => `
                  <div class="p-2.5 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span class="font-bold text-slate-500 dark:text-slate-300 truncate">${c.part}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0" style="color:${c.member.meta.color}; background:${c.member.meta.color}22; border:1px solid ${c.member.meta.color}44">[${c.member.key}]</span>
                  </div>
                `).join('') : '<div class="text-xs text-slate-400 col-span-full py-2">Tidak ada highlight bagian utama khusus untuk filter ini.</div>'}
              </div>
            </div>
          </section>
        `;

        const sel = container.querySelector('#ldSongSel');
        if (sel) sel.onchange = () => { activeLdId = sel.value; highlightMember = null; isEditing = false; renderLD(); };
        const toggleBtn = container.querySelector('#ldToggleEditBtn');
        if (toggleBtn) toggleBtn.onclick = () => { isEditing = !isEditing; renderLD(); };
        const saveBtn = container.querySelector('#ldSaveEditBtn');
        if (saveBtn) saveBtn.onclick = () => {
          const next = {};
          container.querySelectorAll('[data-ld-inp]').forEach(inp => {
            next[inp.dataset.ldInp] = Math.max(0, Number(inp.value || 0));
          });
          customDistMap[song.id] = next;
          try { localStorage.setItem(LD_STORAGE_KEY, JSON.stringify(customDistMap)); } catch (e) {}
          isEditing = false;
          renderLD();
        };
        const resetBtn = container.querySelector('#ldResetEditBtn');
        if (resetBtn) resetBtn.onclick = () => {
          delete customDistMap[song.id];
          try { localStorage.setItem(LD_STORAGE_KEY, JSON.stringify(customDistMap)); } catch (e) {}
          isEditing = false;
          renderLD();
        };
        container.querySelectorAll('.ld-mem-btn').forEach(btn => {
          btn.onclick = () => {
            const v = btn.dataset.ldMem || null;
            highlightMember = (highlightMember === v) ? null : v;
            renderLD();
          };
        });
      }
      renderLD();
      return;
    }

    if (key === 'eraTimeline') {
      const otdHighlights = [
        { date: '17 Des (Hari Ini)', items: ['2024: Promosi Special Single "LAST NIGHT" & panggung spesial akhir tahun bersama Teume.', '2022: Rangkaian TREASURE Japan Arena Tour ~HELLO~ berlangsung.'] },
        { date: '7 Agu (Debut)', items: ['2020: Debut resmi TREASURE dengan single album "THE FIRST STEP : CHAPTER ONE" (BOY).'] },
        { date: '15 Feb (JIKJIN)', items: ['2022: Comeback "THE SECOND STEP : CHAPTER ONE" dengan JIKJIN & viralitas DARARI.'] },
        { date: '28 Jul (REBOOT)', items: ['2023: Rilis full album kedua "REBOOT" (1,71M+ kopi) dipimpin BONA BONA.'] },
        { date: '2 Nov (SHOCK)', items: ['2026: Rilis digital single "SHOCK" dengan formasi 9 member (Junkyu hiatus).'] },
      ];
      let selOtd = 0;
      const eras = [
        { name: 'SHOCK', year: 'Nov 2026', color: 'from-cyan-500 to-blue-600', accent: 'text-cyan-400', tracks: 'SHOCK', story: 'Comeback digital single penuh energi dengan formasi 9 member (Junkyu hiatus), dibuka teaser futuristik hingga panggung MAMA 2026.' },
        { name: 'NEW WAV', year: 'Jun 2026', color: 'from-fuchsia-500 to-purple-600', accent: 'text-fuchsia-400', tracks: 'IF I, ZOOM ZOOM, NALLY-NA, DANGER', story: 'Mini album ke-4 bernuansa hip-hop kuat dengan porsi rap dominan serta kemenangan #1 di M Countdown.' },
        { name: 'LOVE PULSE', year: 'Sep 2025', color: 'from-pink-500 to-rose-600', accent: 'text-pink-400', tracks: 'EVERYTHING, PARADISE, NOW FOREVER, BETTER THAN ME', story: 'Mini album ke-3 yang menonjolkan vokal emosional dan koreografi hangat sepanjang tur Asia.' },
        { name: 'PLEASURE', year: 'Mar 2025', color: 'from-yellow-400 to-amber-500', accent: 'text-amber-400', tracks: 'YELLOW, SARURU, WHATEVER WHENEVER, LAST NIGHT', story: 'Special mini album berwarna cerah dengan dominasi lagu pop ceria dan konsep musikal hangat.' },
        { name: 'KING KONG', year: 'Mei 2024', color: 'from-orange-500 to-red-600', accent: 'text-orange-400', tracks: 'KING KONG, REVERSE (JP)', story: 'Transformasi konsep intens dan bertenaga yang menjadi salah satu panggung konser paling eksplosif.' },
        { name: 'REBOOT & T5', year: 'Jul 2023', color: 'from-red-500 to-rose-700', accent: 'text-rose-400', tracks: 'BONA BONA, MOVE (T5), B.O.M.B, STUPID, RUN', story: 'Full album kedua dengan penjualan 1,71M+ kopi, dibuka oleh sub-unit T5 dan dilanjutkan tur relay Asia.' },
        { name: 'THE SECOND STEP', year: '2022', color: 'from-emerald-500 to-teal-600', accent: 'text-emerald-400', tracks: 'JIKJIN, DARARI, HELLO, VolKno, CLAP!', story: 'Era terobosan global lewat JIKJIN, viralitas DARARI di TikTok/YouTube, hingga tur arena Jepang pertama.' },
        { name: 'THE FIRST STEP', year: '2020–2021', color: 'from-sky-500 to-indigo-600', accent: 'text-sky-400', tracks: 'BOY, I LOVE YOU, MMM, MY TREASURE, GOING CRAZY', story: 'Rangkaian debut beruntun 3 single album dan 1 full album pertama yang mengantar TREASURE meraih Rookie of the Year.' },
      ];
      function renderEraPage() {
        const otd = otdHighlights[selOtd] || otdHighlights[0];
        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            <div>
              <h1 class="text-xl sm:text-2xl font-extrabold">🎨 Timeline Era &amp; On This Day (2020–2026)</h1>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Sorotan kenangan tanggal penting (On This Day) serta perjalanan kronologis setiap era comeback TREASURE.</p>
            </div>

            <div class="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-amber-500/15 via-purple-500/10 to-slate-900/40 border border-amber-400/40 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-extrabold text-amber-400">📆 On This Day — Hari Ini di Tahun Lalu</span>
                <div class="flex flex-wrap gap-1.5 text-[11px] font-bold">
                  ${otdHighlights.map((d, i) => `<button type="button" data-otdi="${i}" class="otd-pill px-2.5 py-1 rounded-lg ${i === selOtd ? 'pw-gradient text-white' : 'bg-white/70 dark:bg-slate-900 text-slate-600 dark:text-slate-300'}">${d.date}</button>`).join('')}
                </div>
              </div>
              <ul class="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                ${otd.items.map(line => `<li class="flex items-start gap-2"><span class="text-amber-400 font-bold">•</span><span>${line}</span></li>`).join('')}
              </ul>
            </div>

            <div class="space-y-3">
              ${eras.map(er => `
                <div class="rounded-2xl overflow-hidden bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row">
                  <div class="sm:w-3 bg-gradient-to-b ${er.color} h-2 sm:h-auto shrink-0"></div>
                  <div class="p-4 sm:p-5 space-y-1.5 flex-1">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <h2 class="text-base sm:text-lg font-black ${er.accent}">${er.name}</h2>
                      <span class="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-white/70 dark:bg-white/5 text-slate-400">${er.year}</span>
                    </div>
                    <div class="text-xs font-bold text-slate-600 dark:text-slate-200">🎵 ${er.tracks}</div>
                    <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${er.story}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>
        `;
        container.querySelectorAll('.otd-pill').forEach(b => b.onclick = () => { selOtd = Number(b.dataset.otdi); renderEraPage(); });
      }
      renderEraPage();
      return;
    }

    if (key === 'globalCatalogue') {
      const catItems = [
        ...TREASURE_SONGS.map(s => ({
          title: s.shortTitle,
          kr: s.title,
          cat: 'MV Resmi',
          era: s.era,
          year: s.year,
          meta: fmtCompactM(s.ytViews) + ' views',
          url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(s.title),
        })),
        { title: 'TREASURE MAP (트레저맵) EP.1–88', kr: '트레저맵', cat: 'Variety & Drama', era: '2020–2026', year: 2026, meta: '88 Episode Lengkap', url: 'https://www.youtube.com/results?search_query=TREASURE+MAP' },
        { title: 'TMI (티엠아이) Behind Series', kr: '티엠아이', cat: 'Variety & Drama', era: '2020–2026', year: 2026, meta: 'Behind the Scenes', url: 'https://www.youtube.com/results?search_query=TREASURE+TMI' },
        { title: 'SHINING SOLO (빛나는 SOLO)', kr: '빛나는 솔로', cat: 'Variety & Drama', era: '2024', year: 2024, meta: '10 Episode', url: 'https://www.youtube.com/results?search_query=TREASURE+SHINING+SOLO' },
        { title: 'MAMA 2026 — IF I & SHOCK Stage', kr: '마마 2026 무대', cat: 'Music Show & Stage', era: '2026', year: 2026, meta: 'Mnet K-POP', url: 'https://www.youtube.com/results?search_query=TREASURE+MAMA+2026' },
        { title: "it's Live — SHOCK Band LIVE 4K", kr: '잇츠라이브 쇼크', cat: 'Music Show & Stage', era: 'SHOCK (2026)', year: 2026, meta: 'Band Live 4K', url: 'https://www.youtube.com/results?search_query=TREASURE+SHOCK+its+Live' },
        { title: 'M Countdown #1 Encore — IF I', kr: '엠카운트다운 앵콜', cat: 'Music Show & Stage', era: 'NEW WAV (2026)', year: 2026, meta: '1st Win Encore', url: 'https://www.youtube.com/results?search_query=TREASURE+IF+I+M+Countdown+Encore' },
        { title: 'REBOOT & PULSE ON Concert Fancam', kr: '직캠 리부트 펄스온', cat: 'Fancam & Unit', era: '2023–2026', year: 2026, meta: 'FullCam / Member', url: 'https://www.youtube.com/results?search_query=TREASURE+concert+fancam+4K' },
        { title: 'T5 — MOVE Dance Practice & Stage', kr: '무브 티파이브', cat: 'Fancam & Unit', era: 'REBOOT (2023)', year: 2023, meta: 'Unit T5 (5 Member)', url: 'https://www.youtube.com/results?search_query=TREASURE+T5+MOVE+stage' },
        { title: 'VolKno (Hyunsuk, Yoshi, Haruto) Live', kr: '볼케이노 랩유닛', cat: 'Fancam & Unit', era: 'The Second Step: Ch.2', year: 2022, meta: 'Rap Unit', url: 'https://www.youtube.com/results?search_query=TREASURE+VolKno+live' },
      ];

      let q = '';
      let catFilter = 'Semua';
      const cats = ['Semua', 'MV Resmi', 'Music Show & Stage', 'Variety & Drama', 'Fancam & Unit'];

      function renderCat() {
        const ql = q.trim().toLowerCase();
        const extractYear = (it) => {
          const m = `${it.era || ''} ${it.meta || ''} ${it.title || ''}`.match(/20(2[0-9]|1[8-9])/);
          return m ? Number(m[0]) : 9999;
        };
        const filtered = catItems.filter(it => {
          const okCat = catFilter === 'Semua' || it.cat === catFilter;
          const hay = `${it.title} ${it.kr} ${it.era} ${it.cat} ${it.meta}`.toLowerCase();
          return okCat && (!ql || hay.includes(ql));
        }).sort((a, b) => (extractYear(a) - extractYear(b)) || a.title.localeCompare(b.title));
        container.innerHTML = `
          <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div>
              <h1 class="text-xl sm:text-2xl font-extrabold">🔍 Katalog Pencarian Terpadu (English + Hangul)</h1>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Cari MV, panggung acara musik, variety show, hingga fancam &amp; unit menggunakan kata kunci Inggris, Romanized, atau Hangul (mis. 직진, 트레저맵, SHOCK).</p>
            </div>
            <div class="flex flex-col sm:flex-row gap-3">
              <input id="gcSearchInp" type="text" value="${q.replace(/"/g, '&quot;')}" placeholder="Ketik judul / Hangul (contoh: 직진, 사랑해, MAMA, TMI)..." class="flex-1 px-4 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold focus:outline-none focus:border-purple-500" />
              <div class="flex flex-wrap gap-1.5 text-xs font-bold">
                ${cats.map(c => `<button type="button" data-gcat="${c}" class="gc-cat-btn px-3 py-2 rounded-xl transition ${catFilter === c ? 'pw-gradient text-white' : 'bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-700'}">${c}</button>`).join('')}
              </div>
            </div>
            <div class="text-xs font-bold text-slate-400">Menampilkan ${filtered.length} hasil</div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${filtered.map(it => `
                <div class="rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex items-center gap-2 text-[10px] font-extrabold">
                      <span class="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">${it.cat}</span>
                      <span class="text-slate-400 truncate">${it.era}</span>
                    </div>
                    <div class="font-extrabold text-sm truncate">${it.title}</div>
                    <div class="text-[11px] text-slate-400 truncate">${it.kr} · ${it.meta}</div>
                  </div>
                  <a href="${it.url}" target="_blank" rel="noopener noreferrer" class="shrink-0 px-3 py-2 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-extrabold hover:bg-rose-500/25 transition">▶ YT ↗</a>
                </div>
              `).join('')}
            </div>
          </section>
        `;
        const inp = document.getElementById('gcSearchInp');
        inp.oninput = (e) => { q = e.target.value; renderCat(); const el = document.getElementById('gcSearchInp'); if (el) { el.focus(); el.setSelectionRange(q.length, q.length); } };
        container.querySelectorAll('.gc-cat-btn').forEach(b => b.onclick = () => { catFilter = b.dataset.gcat; renderCat(); });
      }
      renderCat();
      return;
    }
  };
  if (targetContainer) {
    targetContainer.innerHTML = '';
    runRenderer(targetContainer);
    return;
  }
  openDetailPage(retPage, retLabel, retLabel + ' / ' + (titles[key] || key), runRenderer);
}

function initFandomSixFeatures() {
  if (!window.__fandomDelegatedBound) {
    window.__fandomDelegatedBound = true;
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-fandom-modal]');
      if (!trigger) return;
      e.preventDefault();
      e.stopPropagation();
      const key = trigger.dataset.fandomModal;
      if (key) openFandomCardPage(key);
    });
  }
}

function openRoadmapModal() {
  renderArtistUnlockVote();
  const modal = document.getElementById('roadmapModal');
  if (modal) modal.classList.remove('hidden');
}

function closeRoadmapModal() {
  const modal = document.getElementById('roadmapModal');
  if (modal) modal.classList.add('hidden');
}

// =========================================================
// INIT
// =========================================================
function init() {
  const dropBtn = document.getElementById('artistDropBtn');
  const dropMenu = document.getElementById('artistDropMenu');
  dropBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropMenu.classList.toggle('hidden');
  });
  dropMenu.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', () => dropMenu.classList.add('hidden'));

  document.querySelectorAll('.nav-page-btn').forEach(btn => {
    btn.addEventListener('click', () => setPage(btn.dataset.page));
  });
  document.querySelectorAll('.go-page-btn').forEach(btn => {
    btn.addEventListener('click', () => setPage(btn.dataset.go));
  });
  document.getElementById('logoBtn').addEventListener('click', () => setPage('beranda'));

  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
  });

  document.getElementById('liveRangeSelect').addEventListener('change', (e) => {
    state.liveRange = e.target.value;
    renderLiveChart();
  });

  document.getElementById('globalNavSearch').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderSurgesAndPoll();
    renderSongTableAndMilestones();


  });

  // Charts Page Controls
  document.getElementById('chartsTrendRangeSelect').addEventListener('change', (e) => {
    state.chartsTrendRange = e.target.value;
    renderChartsTrend();
  });

  document.getElementById('chartsTrendYearSelect').addEventListener('change', (e) => {
    state.chartsTrendYear = e.target.value;
    state.chartsTrendRange = 'year';
    const rangeSel = document.getElementById('chartsTrendRangeSelect');
    if (rangeSel) rangeSel.value = 'year';
    renderChartsTrend();
  });

  document.getElementById('chartsTableSearch').addEventListener('input', (e) => {
    state.chartsSearch = e.target.value;
    renderSongTableAndMilestones();
  });

  document.getElementById('trSongSort').addEventListener('change', (e) => {
    state.trSort = e.target.value;
    renderSongTableAndMilestones();
  });

  document.querySelectorAll('.vtype-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.chartsVType = btn.dataset.vtype;
      document.querySelectorAll('.vtype-btn').forEach(b => {
        const active = b.dataset.vtype === state.chartsVType;
        b.className = active
          ? 'vtype-btn px-3 py-1 rounded-full font-bold pw-gradient text-white'
          : 'vtype-btn px-3 py-1 rounded-full font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
      });
      renderSongTableAndMilestones();
    });
  });

  document.querySelectorAll('.stage-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.stageEvent = btn.dataset.event;
      document.querySelectorAll('.stage-filter-btn').forEach(b => {
        const active = b.dataset.event === state.stageEvent;
        b.className = active
          ? 'stage-filter-btn px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 shadow-sm'
          : 'stage-filter-btn px-2.5 py-1 rounded-lg text-slate-500';
      });
      renderAwardsAndStages();
    });
  });

  document.querySelectorAll('.sched-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.schedCat = btn.dataset.cat;
      document.querySelectorAll('.sched-filter-btn').forEach(b => {
        const active = b.dataset.cat === state.schedCat;
        b.className = active
          ? 'sched-filter-btn px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 shadow-sm'
          : 'sched-filter-btn px-2.5 py-1 rounded-lg text-slate-500';
      });
      renderSchedule();
    });
  });

  document.getElementById('resetVoteBtn')?.addEventListener('click', () => {
    state.votedPoll = '';
    safeSet('pw_tr_poll', '');
    renderSurgesAndPoll();
    showToast('Silakan pilih ulang lagu favoritmu!');
  });

  document.getElementById('supportBtn').addEventListener('click', () => {
    showToast('Terima kasih atas dukunganmu untuk PulseWave!');
  });

  const entityModal = document.getElementById('entityDetailModal');
  const closeEntityBtn = document.getElementById('closeEntityDetailModal');
  if (closeEntityBtn) closeEntityBtn.addEventListener('click', closeEntityDetailModal);
  if (entityModal) {
    entityModal.addEventListener('click', (e) => {
      if (e.target === entityModal) closeEntityDetailModal();
    });
  }

  const roadmapModal = document.getElementById('roadmapModal');
  const closeRoadmapBtn = document.getElementById('closeRoadmapModal');
  const openRoadmapDrop = document.getElementById('openRoadmapFromDrop');
  const openRoadmapFooter = document.getElementById('openRoadmapFromFooter');
  if (closeRoadmapBtn) closeRoadmapBtn.addEventListener('click', closeRoadmapModal);
  if (roadmapModal) {
    roadmapModal.addEventListener('click', (e) => {
      if (e.target === roadmapModal) closeRoadmapModal();
    });
  }
  if (openRoadmapDrop) {
    openRoadmapDrop.addEventListener('click', () => {
      document.getElementById('artistDropMenu').classList.add('hidden');
      openRoadmapModal();
    });
  }
  if (openRoadmapFooter) {
    openRoadmapFooter.addEventListener('click', openRoadmapModal);
  }

  const changelogModal = document.getElementById('changelogModal');
  const openChangelogBtn = document.getElementById('changelogBtn');
  const openChangelogExplore = document.getElementById('openChangelogFromExplore');
  const closeChangelogBtn = document.getElementById('closeChangelogModal');
  const openChangelog = () => changelogModal && changelogModal.classList.remove('hidden');
  const closeChangelog = () => changelogModal && changelogModal.classList.add('hidden');
  if (openChangelogBtn) openChangelogBtn.addEventListener('click', openChangelog);
  if (openChangelogExplore) openChangelogExplore.addEventListener('click', openChangelog);
  if (closeChangelogBtn) closeChangelogBtn.addEventListener('click', closeChangelog);
  if (changelogModal) {
    changelogModal.addEventListener('click', (e) => {
      if (e.target === changelogModal) closeChangelog();
    });
  }



  // Mobile Hamburger Menu (lazy DOM render — tanpa duplikasi nav di DOM saat tertutup)
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavMount = document.getElementById('mobileNavMount');
  const closeMobileMenu = () => {
    if (!mobileNavMount || !mobileMenuBtn) return;
    mobileNavMount.classList.add('hidden');
    mobileNavMount.innerHTML = '';
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  };
  if (mobileMenuBtn && mobileNavMount) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMobileMenu();
        return;
      }
      const items = [
        { id: 'beranda', label: 'Beranda' },
        { id: 'charts', label: 'Charts' },
        { id: 'events', label: 'Events' },
        { id: 'fandom', label: 'PWMA' },
        { id: 'eksplorasi', label: 'Katalog' },
      ];
      mobileNavMount.innerHTML = `<div class="px-3 py-2.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
        ${items.map(it => {
          const active = state.currentPage === it.id;
          return `<button type="button" data-mobile-page="${it.id}" class="px-3 py-1.5 rounded-full transition ${active ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}">${it.label}</button>`;
        }).join('')}
        <div class="ml-auto flex items-center gap-1.5">
          <button type="button" id="mobileFeedbackTrigger" class="px-3 py-1.5 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">💡 Saran</button>
          <button type="button" id="mobileSupportTrigger" class="px-3 py-1.5 rounded-full text-xs font-bold bg-amber-400 text-slate-950">☕ Dukung</button>
        </div>
      </div>`;
      mobileNavMount.classList.remove('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
      mobileNavMount.querySelectorAll('[data-mobile-page]').forEach(btn => {
        btn.addEventListener('click', () => {
          setPage(btn.dataset.mobilePage);
          closeMobileMenu();
        });
      });
      const mobFb = document.getElementById('mobileFeedbackTrigger');
      if (mobFb) {
        mobFb.addEventListener('click', () => {
          closeMobileMenu();
          const fbModal = document.getElementById('feedbackModal');
          if (fbModal) fbModal.classList.remove('hidden');
        });
      }
      const mobSup = document.getElementById('mobileSupportTrigger');
      if (mobSup) {
        mobSup.addEventListener('click', () => {
          closeMobileMenu();
          const deskSup = document.getElementById('supportBtn');
          if (deskSup) deskSup.click();
        });
      }
    });
  }

  renderArtistDropdown();
  renderSurgesAndPoll();
  renderSongTableAndMilestones();

  // =========================================================================
  // PERINGKAT & DISTRIBUSI STREAMING PER NEGARA (KHUSUS YOUTUBE · 100% OTOMATIS)
  // Tanpa angka persentase manual: skor & peringkat dihitung langsung dari
  // views aktual video YouTube @treasure & live-stats.json.
  // =========================================================================
  const REGIONAL_YT_PROFILES = [
    {
      code: 'jp', name: 'Jepang', flag: '🇯🇵',
      focus: 'Rilis Jepang, OST & Katalog Arena/Dome',
      note: 'Didorong views video rilisan Jepang & lagu favorit konser dome/arena di Jepang.',
      keywords: ['beautiful', 'here i stand', 'japanese', 'jp ver', 'saruru', 'my treasure', 'jikjin', 'hello', 'paradise'],
      coreKeywords: ['beautiful', 'here i stand', 'japanese', 'jp ver', 'saruru'],
    },
    {
      code: 'id', name: 'Indonesia', flag: '🇮🇩',
      focus: 'Hits Viral & Performance YouTube ID',
      note: 'Basis Teume Asia Tenggara dengan performa tinggi pada lagu viral & Dance Practice.',
      keywords: ['darari', 'hello', 'jikjin', 'boy', 'yellow', 'i love you', 'paradise'],
      coreKeywords: ['darari', 'hello', 'yellow'],
    },
    {
      code: 'kr', name: 'Korea Selatan', flag: '🇰🇷',
      focus: 'Rilis Korea, Era Debut & Panggung Gayo',
      note: 'Dipengaruhi katalog comeback utama Korea, era debut, serta penampilan panggung musik.',
      keywords: ['going crazy', '미쳐가네', 'if i', 'shock', 'mmm', '음', 'nally-na', '난리나', 'last night', 'volkno'],
      coreKeywords: ['going crazy', '미쳐가네', 'if i', 'shock', 'mmm', '음', 'nally-na', '난리나'],
    },
    {
      code: 'th', name: 'Thailand', flag: '🇹🇭',
      focus: 'MV Utama & Unit Performance TH',
      note: 'Kuat pada performa MV utama, unit T5, dan lagu-lagu upbeat di YouTube Thailand.',
      keywords: ['darari', 'boy', 'bona bona', 'move', 'b.o.m.b', 'jikjin'],
      coreKeywords: ['bona bona', 'move', 'b.o.m.b', 'boy'],
    },
    {
      code: 'ph', name: 'Filipina', flag: '🇵🇭',
      focus: 'Lagu Catchy & Dance Practice PH',
      note: 'Stabil pada lagu-lagu mudah diingat, Dance Practice, dan rilisan pop energik.',
      keywords: ['darari', 'hello', 'i love you', 'my treasure', 'everything', 'yellow'],
      coreKeywords: ['my treasure', 'everything', 'i love you'],
    },
    {
      code: 'us', name: 'Amerika Serikat', flag: '🇺🇸',
      focus: 'Hip-Hop, Performance Video & Tur US',
      note: 'Didorong lagu berenergi tinggi, hip-hop unit, dan video performa panggung global.',
      keywords: ['king kong', 'danger', 'zoom zoom', 'volkno', 'bona bona', 'shock'],
      coreKeywords: ['king kong', 'danger', 'zoom zoom', 'volkno'],
    },
    {
      code: 'my', name: 'Malaysia', flag: '🇲🇾',
      focus: 'Streaming Katalog MV & DP MY',
      note: 'Akumulasi views konsisten dari pendengar YouTube aktif di kawasan Malaysia.',
      keywords: ['darari', 'jikjin', 'king kong', 'last night', 'paradise'],
      coreKeywords: ['last night', 'king kong'],
    },
  ];

  function fmtYtCompact(n) {
    const v = Number(n || 0);
    if (v >= 1e9) return (v / 1e9).toFixed(2).replace('.', ',') + 'M';
    if (v >= 1e6) return (v / 1e6).toFixed(2).replace('.', ',') + ' jt';
    if (v >= 1e3) return (v / 1e3).toFixed(1).replace('.', ',') + ' rb';
    return v.toLocaleString('id-ID');
  }

  function buildLiveYouTubeCatalog() {
    const base = (typeof TREASURE_SONGS !== 'undefined' && Array.isArray(TREASURE_SONGS))
      ? TREASURE_SONGS.map(s => ({
          id: s.ytId || s.id || '',
          year: Number(s.year || 0),
          title: s.shortTitle || s.title || '',
          fullTitle: (String(s.title || '') + ' ' + String(s.shortTitle || '')).toLowerCase(),
          type: s.type || 'MV',
          views: Number(s.ytViews || 0),
          url: s.ytUrl || (s.ytId ? `https://www.youtube.com/watch?v=${s.ytId}` : 'https://www.youtube.com/@treasure'),
        }))
      : [];

    const live = window.PULSEWAVE_LIVE_STATS || {};
    const yt = live.youtube || {};
    const liveVideos = []
      .concat(Array.isArray(yt.recentVideos) ? yt.recentVideos : [])
      .concat(Array.isArray(yt.allVideos) ? yt.allVideos : []);

    liveVideos.forEach(lv => {
      const lvId = lv.videoId || lv.id || '';
      const lvTitle = String(lv.title || '');
      const lvLower = lvTitle.toLowerCase();
      const lvViews = Number(lv.views || lv.viewCount || 0);
      const lvYear = Number(String(lv.publishedAt || lv.year || '').slice(0, 4)) || 0;
      if (lvViews <= 0) return;

      const match = base.find(b =>
        (lvId && b.id && lvId === b.id) ||
        (b.title && lvLower.includes(b.title.toLowerCase().split('(')[0].trim()))
      );
      if (match) {
        if (lvViews > match.views) match.views = lvViews;
        if (!match.year && lvYear) match.year = lvYear;
        if (lvId && !match.url.includes('watch?v=')) match.url = `https://www.youtube.com/watch?v=${lvId}`;
      } else {
        base.push({
          id: lvId,
          year: lvYear,
          title: lvTitle,
          fullTitle: lvLower,
          type: lv.category || 'YT',
          views: lvViews,
          url: lv.url || (lvId ? `https://www.youtube.com/watch?v=${lvId}` : 'https://www.youtube.com/@treasure'),
        });
      }
    });

    return base.filter(v => v.views > 0);
  }

  function computeAutoYouTubeCountries(period) {
    const mode = period || window.__pwCountryPeriod || 'all';
    const currentYear = new Date().getFullYear();
    const live = window.PULSEWAVE_LIVE_STATS || {};
    const yt = live.youtube || {};
    const fullCatalog = buildLiveYouTubeCatalog();
    const catalog = mode === 'year'
      ? fullCatalog.filter(v => Number(v.year) === currentYear)
      : fullCatalog;

    const totalCatalogViews = catalog.reduce((acc, v) => acc + v.views, 0);

    const computed = REGIONAL_YT_PROFILES.map(profile => {
      const matched = [];
      let score = 0;

      catalog.forEach(video => {
        const isCore = profile.coreKeywords.some(kw => video.fullTitle.includes(kw));
        const isMatch = isCore || profile.keywords.some(kw => video.fullTitle.includes(kw));
        if (!isMatch) return;
        const weight = isCore ? 1 : 0.45;
        score += video.views * weight;
        matched.push(video);
      });

      const topVideos = matched
        .slice()
        .sort((a, b) => b.views - a.views)
        .slice(0, 4);

      return {
        ...profile,
        score: Math.round(score),
        rawViewsSum: matched.reduce((acc, v) => acc + v.views, 0),
        matchCount: matched.length,
        topVideos,
      };
    });

    const totalScore = computed.reduce((acc, c) => acc + c.score, 0);
    const sorted = computed
      .map(c => ({
        ...c,
        sharePct: totalScore > 0 ? (c.score / totalScore) * 100 : 0,
      }))
      .sort((a, b) => b.score - a.score);

    const globalTopVideos = catalog.slice().sort((a, b) => b.views - a.views).slice(0, 4);
    const channelTotalViews = mode === 'year'
      ? totalCatalogViews
      : Number(yt.totalViews || totalCatalogViews || 0);

    return { sorted, totalCatalogViews, channelTotalViews, globalTopVideos, videoCount: catalog.length, mode, currentYear };
  }

  window.getYearlyRegionalScore = function () {
    const res = computeAutoYouTubeCountries('year');
    return {
      year: res.currentYear,
      period: `1 Jan – 31 Des ${res.currentYear}`,
      videoCount: res.videoCount,
      totalViews: res.totalCatalogViews,
      top5: res.sorted.slice(0, 5).map((c, idx) => ({
        rank: idx + 1,
        code: c.code,
        name: c.name,
        flag: c.flag,
        score: c.score,
        sharePct: Number(c.sharePct.toFixed(2)),
      })),
      generatedAt: new Date().toISOString(),
    };
  };

  function renderCountryStreamingSection(selectedCode, selectedPeriod) {
    const pillsWrap = document.getElementById('countryFilterPills');
    const lbWrap = document.getElementById('countryLeaderboardWrap');
    const hlWrap = document.getElementById('countryHighlightCard');
    const badge = document.getElementById('countryDataSourceBadge');
    const yearBtn = document.getElementById('countryPeriodYearBtn');
    if (!pillsWrap || !lbWrap || !hlWrap) return;

    const currentYear = new Date().getFullYear();
    const period = selectedPeriod || window.__pwCountryPeriod || 'all';
    window.__pwCountryPeriod = period;

    if (yearBtn) yearBtn.textContent = `Tahun Berjalan (${currentYear})`;
    document.querySelectorAll('.pw-cperiod-btn').forEach(b => {
      const isAct = b.dataset.cperiod === period;
      b.className = 'pw-cperiod-btn px-2.5 py-1 rounded-lg transition ' + (isAct ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white');
      if (!b.dataset.pwBound) {
        b.dataset.pwBound = '1';
        b.addEventListener('click', () => renderCountryStreamingSection(window.__pwSelectedCountry || 'global', b.dataset.cperiod));
      }
    });

    const { sorted, channelTotalViews, globalTopVideos, videoCount } = computeAutoYouTubeCountries(period);
    const maxPct = Math.max(0.1, ...sorted.map(c => Number(c.sharePct || 0)));

    if (badge) {
      badge.textContent = period === 'year'
        ? `● Reset 1 Jan ${currentYear} · ${videoCount} Video`
        : `● YouTube Live · ${videoCount} Video`;
    }

    const active = selectedCode || (window.__pwSelectedCountry || 'global');
    window.__pwSelectedCountry = active;

    pillsWrap.innerHTML = [
      `<button type="button" data-ccode="global" class="pw-country-pill px-3 py-1.5 rounded-full text-xs font-bold border transition ${active === 'global' ? 'bg-rose-600 text-white border-transparent shadow-sm' : 'bg-[#F5F6FA] dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-rose-400'}">🌍 Global (100%)</button>`,
      ...sorted.map((c, idx) => `
        <button type="button" data-ccode="${c.code}" class="pw-country-pill px-3 py-1.5 rounded-full text-xs font-bold border transition ${active === c.code ? 'bg-rose-600 text-white border-transparent shadow-sm' : 'bg-[#F5F6FA] dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-rose-400'}">#${idx + 1} ${c.flag} ${c.name}</button>
      `),
    ].join('');

    const barColors = ['bg-rose-500', 'bg-purple-500', 'bg-sky-500', 'bg-emerald-500', 'bg-amber-500', 'bg-indigo-500', 'bg-pink-500'];
    lbWrap.innerHTML = (period === 'year' && videoCount === 0)
      ? `<div class="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 text-center">Reset tahunan <strong>1 Januari ${currentYear}</strong> aktif — menunggu rilis dan pertumbuhan views video pertama di tahun ${currentYear}.</div>`
      : sorted.map((c, idx) => {
          const pct = Number(c.sharePct || 0);
          const widthPct = pct > 0 ? Math.max(8, (pct / maxPct) * 100).toFixed(1) : '0';
          const isSel = active === c.code;
          return `
            <button type="button" data-ccode="${c.code}" class="pw-country-row w-full text-left p-3 rounded-2xl border transition space-y-1.5 ${isSel ? 'border-rose-500 bg-rose-500/10' : 'border-slate-200/70 dark:border-slate-800 bg-[#F5F6FA] dark:bg-[#0B0E1A] hover:border-rose-500/50'}">
              <div class="flex items-center justify-between gap-2 text-xs">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="font-mono font-extrabold text-slate-400 w-5">#${idx + 1}</span>
                  <span class="text-sm">${c.flag}</span>
                  <span class="font-extrabold truncate">${c.name}</span>
                  <span class="hidden sm:inline text-[10px] px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400 truncate">${c.focus}</span>
                </div>
                <div class="text-right shrink-0">
                  <span class="font-mono font-extrabold text-rose-500 dark:text-rose-400">${pct.toFixed(1).replace('.', ',')}%</span>
                  <span class="hidden md:inline text-[10px] text-slate-400 font-mono ml-1.5">(${fmtYtCompact(c.score)})</span>
                </div>
              </div>
              <div class="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div class="h-full rounded-full ${barColors[idx % barColors.length]} transition-all duration-500" style="width: ${widthPct}%;"></div>
              </div>
            </button>`;
        }).join('');

    const selObj = active === 'global'
      ? {
          code: 'global',
          name: 'Global',
          flag: '🌍',
          sharePct: videoCount > 0 ? 100 : 0,
          focus: period === 'year' ? `Katalog Tahun Berjalan ${currentYear}` : 'Seluruh Katalog Kanal @treasure',
          score: channelTotalViews,
          topVideos: globalTopVideos,
          note: period === 'year'
            ? `Akumulasi pertumbuhan views YouTube khusus periode 1 Jan – 31 Des ${currentYear} (reset otomatis tiap 1 Januari).`
            : 'Akumulasi views resmi kanal YouTube @treasure sejak debut Agustus 2020.',
          rankLabel: period === 'year' ? `Periode ${currentYear}` : 'Akumulasi Dunia',
        }
      : (() => {
          const i = sorted.findIndex(x => x.code === active);
          const item = sorted[i >= 0 ? i : 0];
          return { ...item, rankLabel: `Peringkat #${i >= 0 ? i + 1 : 1} (${period === 'year' ? currentYear : '2020–' + currentYear})` };
        })();

    const ytChartUrl = `https://charts.youtube.com/charts/TopSongs/${selObj.code}/weekly`;
    const vids = Array.isArray(selObj.topVideos) ? selObj.topVideos : [];

    hlWrap.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <span class="text-2xl">${selObj.flag}</span>
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-rose-400">${selObj.rankLabel}</div>
            <h3 class="text-base sm:text-lg font-extrabold leading-tight">${selObj.name}</h3>
          </div>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 font-mono text-xs font-extrabold text-rose-400">${Number(selObj.sharePct || 0).toFixed(1).replace('.', ',')}%</span>
      </div>
      <div class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
        Fokus Katalog: <span class="text-slate-800 dark:text-slate-200 font-bold">${selObj.focus}</span>
      </div>
      <div class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
        Skor Indeks YouTube: <span class="font-mono font-extrabold text-slate-800 dark:text-white">${Number(selObj.score || 0).toLocaleString('id-ID')}</span>
      </div>
      <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${selObj.note || ''}</p>
      <div class="space-y-1.5">
        <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Video YouTube Pendorong Utama</div>
        <div class="space-y-1.5">
          ${vids.length ? vids.map(v => `
            <a href="${v.url}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white dark:bg-[#121526] border border-slate-200/70 dark:border-slate-800 hover:border-rose-500/50 transition text-[11px]">
              <span class="font-bold truncate">${v.title}</span>
              <span class="font-mono font-extrabold text-rose-400 shrink-0">${fmtYtCompact(v.views)}</span>
            </a>`).join('') : '<div class="text-[11px] text-slate-400">Belum ada video tercatat untuk tahun ini.</div>'}
        </div>
      </div>
      <div class="pt-1">
        <a href="${ytChartUrl}" target="_blank" rel="noopener noreferrer" class="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition">
          ▶ Cek YouTube Music Chart ${selObj.name}
        </a>
      </div>
      <div class="text-[10px] text-slate-400 leading-snug pt-1 border-t border-slate-200/70 dark:border-slate-800">
        ${period === 'year'
          ? `Mode <strong>Tahun Berjalan (${currentYear})</strong> otomatis direset tiap 1 Januari dan disinkronkan otomatis ke indeks pasar global PWMA.`
          : '100% dihitung otomatis dari views katalog video <strong>@treasure</strong> &amp; <code>live-stats.json</code> tanpa angka manual.'}
      </div>
    `;

    pillsWrap.querySelectorAll('.pw-country-pill').forEach(btn => {
      btn.addEventListener('click', () => renderCountryStreamingSection(btn.dataset.ccode, period));
    });
    lbWrap.querySelectorAll('.pw-country-row').forEach(btn => {
      btn.addEventListener('click', () => renderCountryStreamingSection(btn.dataset.ccode, period));
    });
  }
  window.renderCountryStreamingSection = renderCountryStreamingSection;
  renderCountryStreamingSection('global', 'all');

  // =========================================================================
  // SISTEM RESET TAHUNAN OTOMATIS & ARSIP PWMA (1 JAN – 31 DES)
  // Otomatis mengunci akhir tahun sebelumnya di localStorage setiap 1 Januari.
  // =========================================================================
  function getPwmaCycleState() {
    const now = new Date();
    const calYear = now.getFullYear();
    const nextReset = new Date(calYear + 1, 0, 1);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const daysToReset = Math.max(0, Math.round((nextReset - today) / (1000 * 60 * 60 * 24)));
    const prevYear = calYear - 1;
    const displayActiveYear = calYear >= 2027 ? calYear : calYear; // auto 2027 on 1 Jan 2027
    const archiveYear = calYear >= 2027 ? prevYear : calYear;

    // Auto-lock previous year baseline snapshot on 1 Jan
    try {
      const lockKey = `pulsewave_pwma_archive_${prevYear}`;
      if (!localStorage.getItem(lockKey) && window.PULSEWAVE_LIVE_STATS) {
        localStorage.setItem(lockKey, JSON.stringify({
          year: prevYear,
          lockedAt: now.toISOString(),
          youtubeViews: (window.PULSEWAVE_LIVE_STATS.youtube || {}).totalViews || 0,
          subscribers: (window.PULSEWAVE_LIVE_STATS.youtube || {}).subscribers || 0,
        }));
      }
    } catch (e) {}

    return {
      calYear,
      nextYear: calYear + 1,
      prevYear,
      displayActiveYear,
      archiveYear,
      daysToReset,
      isPreReset2026: calYear === 2026,
    };
  }
  window.getPwmaCycleState = getPwmaCycleState;

  function computePwma5Pillars(year) {
    const info = getPwmaCycleState();
    const targetYear = Number(year || 2027);
    const isFutureReset = targetYear > info.calYear;

    const live = window.PULSEWAVE_LIVE_STATS || {};
    const yt = live.youtube || {};
    const spEnabled = Boolean(live.spotify && live.spotify.enabled);
    const songs = (typeof TREASURE_SONGS !== 'undefined' && Array.isArray(TREASURE_SONGS)) ? TREASURE_SONGS : [];
    const stages = (typeof STAGE_FESTIVAL_CARDS !== 'undefined' && Array.isArray(STAGE_FESTIVAL_CARDS)) ? STAGE_FESTIVAL_CARDS : [];
    const tours = (typeof TREASURE_TOURS !== 'undefined' && Array.isArray(TREASURE_TOURS)) ? TREASURE_TOURS : [];

    // Helper: count items in targetYear
    const yearSongs = songs.filter(s => Number(s.year || 0) === targetYear);
    const yearSongViews = yearSongs.reduce((acc, s) => acc + Number(s.ytViews || 0), 0);
    const yearStages = stages.filter(st => {
      const d = String(st.isoDate || st.date || '');
      return d.includes(String(targetYear));
    });
    const yearTours = tours.filter(tr => {
      const d = String(tr.date || tr.isoDate || tr.year || '');
      return d.includes(String(targetYear));
    });

    // Regional Top 5 from Tahun Berjalan
    const regional = (typeof window.getYearlyRegionalScore === 'function')
      ? window.getYearlyRegionalScore()
      : { year: targetYear, totalViews: 0, top5: [] };
    const top5Sum = (regional.year === targetYear && Array.isArray(regional.top5))
      ? regional.top5.reduce((acc, c) => acc + Number(c.score || 0), 0)
      : 0;

    // Pilar scores (0..100 scale, 100% auto from live-stats.json & catalog)
    let p1Score = 0, p2Score = 0, p3Score = 0, p4Score = 0, p5Score = 0;
    let p1Detail = '', p2Detail = '', p3Detail = '', p4Detail = '', p5Detail = '';

    if (isFutureReset) {
      p1Detail = spEnabled
        ? 'Menunggu penambahan views YT & Spotify mulai 1 Jan ' + targetYear + '.'
        : 'Spotify "Segera Aktif" → bobot otomatis tergabung 45% ke YouTube. Skor direset ke 0.';
      p2Detail = 'Menunggu rilis resmi & era album baru pada tahun ' + targetYear + '.';
      p3Detail = 'Tercatat ' + yearStages.length + ' jadwal Stage & Festival dan ' + yearTours.length + ' kota tur pada ' + targetYear + ' (menunggu pelaksanaan).';
      p4Detail = 'Menunggu data pasar global tahun ' + targetYear + ' setelah reset 1 Januari.';
      p5Detail = 'Menunggu penambahan subscribers baru & tren viral organik sepanjang ' + targetYear + '.';
    } else {
      const deltaV = Number(yt.deltaViews || 0);
      const effectiveViews = Math.max(yearSongViews, deltaV);
      // Digital 45%: benchmark 500M annual views = 100 pts
      p1Score = Math.min(100, (effectiveViews / 500000000) * 100);
      p1Detail = `${spEnabled ? 'YT 30% + Spotify 15%' : 'Spotify Segera Aktif → 45% YT'} • ${effectiveViews.toLocaleString('id-ID')} views katalog ${targetYear}` + (deltaV > 0 ? ` (Δ +${deltaV.toLocaleString('id-ID')})` : '');

      // Album & Era Catalog 20%: benchmark 10 rilis & 400M views
      const relPart = Math.min(50, (yearSongs.length / 10) * 50);
      const vPart = Math.min(50, (yearSongViews / 400000000) * 50);
      p2Score = Math.min(100, relPart + vPart);
      p2Detail = `${yearSongs.length} rilis resmi (MV/PV/DP) • ${yearSongViews.toLocaleString('id-ID')} total views era ${targetYear}`;

      // World Best Performer & Stage 15%: benchmark 10 panggung/kota
      p3Score = Math.min(100, ((yearStages.length + yearTours.length) / 10) * 100);
      p3Detail = `${yearStages.length} Stage & Festival • ${yearTours.length} jadwal kota Peta Tur di ${targetYear}`;

      // Global Regional Market Reach 10%: benchmark 450M Top 5 regional score
      p4Score = Math.min(100, (top5Sum / 450000000) * 100);
      const topLabels = (regional.top5 || []).filter(c => c.score > 0).slice(0, 3).map(c => `${c.flag} ${c.name}`).join(', ');
      p4Detail = top5Sum > 0
        ? `Top pasar global: ${topLabels || '🇰🇷 Korea Selatan, 🇺🇸 Amerika Serikat'}, dan sebaran negara lainnya.`
        : 'Menunggu aktivitas katalog regional tahun ' + targetYear;

      // Apresiasi & Viralitas Organik 10% (total Likes + lonjakan tren mingguan kanal, independen dari voting #17)
      const totalLikesYr = yearSongs.reduce((acc, s) => acc + Number(s.ytLikes || 0), 0);
      const parseCompactGain = (val, fallbackDaily) => {
        if (typeof val === 'number' && !isNaN(val)) return val;
        const m = String(val || '').match(/([0-9]+(?:\.[0-9]+)?)\s*([kKmMbB]?)/);
        if (m) {
          const num = parseFloat(m[1]);
          const u = m[2].toUpperCase();
          if (u === 'B') return Math.round(num * 1e9);
          if (u === 'M') return Math.round(num * 1e6);
          if (u === 'K') return Math.round(num * 1e3);
          return Math.round(num);
        }
        return Math.round(Number(fallbackDaily || 0) * 7);
      };
      const totalWeeklyYr = yearSongs.reduce((acc, s) => acc + parseCompactGain(s.weeklyGain, s.ytDaily), 0);
      const likesPart = Math.min(55, (totalLikesYr / 3000000) * 55);
      const trendPart = Math.min(45, (totalWeeklyYr / 5000000) * 45);
      p5Score = Math.min(100, likesPart + trendPart);
      p5Detail = `${totalLikesYr.toLocaleString('id-ID')} total likes • +${totalWeeklyYr.toLocaleString('id-ID')} tren mingguan (${targetYear}) · independen dari voting #17`;
    }

    const pillars = [
      {
        num: 1, icon: '🎵', title: 'Digital — YouTube & Spotify',
        weight: 45, score: p1Score, color: 'bg-rose-500',
        note: spEnabled ? '30% YT + 15% Spotify' : '45% YT (Spotify Segera Aktif)',
        detail: p1Detail,
      },
      {
        num: 2, icon: '💿', title: 'Album & Era Catalog',
        weight: 20, score: p2Score, color: 'bg-purple-500',
        note: 'Rilis Resmi & Views Era',
        detail: p2Detail,
      },
      {
        num: 3, icon: '🎤', title: 'World Best Performer & Stage',
        weight: 15, score: p3Score, color: 'bg-sky-500',
        note: 'Stage & Festival + Peta Tur',
        detail: p3Detail,
      },
      {
        num: 4, icon: '💖', title: 'Fan Voting & Data Global',
        weight: 10, score: p4Score, color: 'bg-emerald-500',
        note: 'Voting #17 (90% Vote + 10% Spotify) & pasar global',
        detail: "Voting interaktif khusus kategori Fans' Choice (90% Vote + 10% Spotify Streams) serta distribusi pasar negara global. " + p4Detail,
      },
      {
        num: 5, icon: '🚀', title: 'Apresiasi & Viralitas Organik',
        weight: 10, score: p5Score, color: 'bg-amber-500',
        note: 'Total Likes & Tren Mingguan (Independen dari Voting #17)',
        detail: p5Detail,
      },
    ].map(p => ({ ...p, weighted: (p.score * p.weight) / 100 }));

    const total = pillars.reduce((acc, p) => acc + p.weighted, 0);
    return { targetYear, isFutureReset, pillars, total };
  }

  function renderPwmaSummaryCard(selectedYear) {
    const heading = document.getElementById('pwmaBoardHeading');
    const badge = document.getElementById('pwmaBoardStatusBadge');
    const cdEl = document.getElementById('pwmaResetCountdown');
    const totalEl = document.getElementById('pwmaTotalScore');
    const grid = document.getElementById('pwmaPillarsGrid');
    const btn2027 = document.getElementById('pwmaYearBtn2027');
    const btn2026 = document.getElementById('pwmaYearBtn2026');
    if (!grid) return;

    const info = getPwmaCycleState();
    const activeYr = Number(selectedYear || window.__pwmaSelectedYear || (info.calYear >= 2027 ? info.calYear : 2027));
    window.__pwmaSelectedYear = activeYr;

    if (btn2027 && btn2026) {
      btn2027.textContent = info.calYear >= 2027 ? `${info.calYear} (Berjalan)` : '2027 (Berjalan)';
      btn2026.textContent = '2026 (Arsip Terkunci)';
      [btn2027, btn2026].forEach(b => {
        const isAct = Number(b.dataset.pwmayear) === activeYr;
        b.className = 'pwma-year-btn px-3 py-1.5 rounded-lg transition ' + (isAct ? 'pw-gradient text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white');
        if (!b.dataset.pwmaBound) {
          b.dataset.pwmaBound = '1';
          b.addEventListener('click', () => { const y = Number(b.dataset.pwmayear); renderPwmaSummaryCard(y); if (typeof window.renderPwmaCategories === 'function') window.renderPwmaCategories(window.__pwmaCatGroup || 'all', y); });
        }
      });
    }

    const res = computePwma5Pillars(activeYr);
    if (heading) heading.textContent = `🏆 Road to PWMA ${res.targetYear}`;
    if (badge) {
      badge.textContent = res.isFutureReset
        ? `Reset 1 Jan ${res.targetYear} · Skor Awal 0`
        : (res.targetYear === info.calYear ? `Periode 1 Jan – 31 Des ${res.targetYear}` : `Arsip Terkunci • ${res.targetYear}`);
      badge.className = 'text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ' + (
        res.isFutureReset
          ? 'bg-sky-500/15 text-sky-400'
          : (res.targetYear === info.calYear ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400')
      );
    }
    if (cdEl) {
      cdEl.textContent = `⏳ Hitung mundur reset otomatis PWMA ${info.nextYear} (1 Januari ${info.nextYear}): ${info.daysToReset} hari lagi`;
    }
    if (totalEl) {
      totalEl.textContent = res.total.toFixed(2).replace('.', ',');
    }
    const cYearBadge = document.getElementById('pwmaCatYearBadge');
    if (cYearBadge) cYearBadge.textContent = String(res.targetYear);

    grid.innerHTML = res.pillars.map(p => `
      <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-2.5 ${p.num === 1 ? 'md:col-span-2' : ''}">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-extrabold flex items-center gap-1.5">
              <span>${p.icon}</span>
              <span>${p.num}. ${p.title}</span>
            </div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${p.note}</div>
          </div>
          <div class="text-right shrink-0">
            <span class="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-500 dark:text-purple-300 text-[10px] font-extrabold">Bobot ${p.weight}%</span>
            <div class="text-xs font-mono font-extrabold text-slate-800 dark:text-white mt-1">${p.weighted.toFixed(2).replace('.', ',')} <span class="text-[10px] text-slate-400 font-normal">/ ${p.weight}</span></div>
          </div>
        </div>
        <div class="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div class="h-full rounded-full ${p.color} transition-all duration-500" style="width: ${Math.max(0, Math.min(100, p.score)).toFixed(1)}%;"></div>
        </div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">${p.detail}</div>
      </div>
    `).join('');
  }
  window.renderPwmaSummaryCard = renderPwmaSummaryCard;

  // =========================================================================
  // MESIN AUTO-SCORING 25 KATEGORI PENGHARGAAN PWMA (100% OTOMATIS)
  // Rumus Dasar Lagu: 55% Views + 25% Laju Harian + 20% Apresiasi (Likes/Views)
  // =========================================================================
  function fmtPwmaPts(n) {
    return Number(n || 0).toFixed(1).replace('.', ',') + ' pts';
  }

  function getTodayKeyId() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getFansChoiceState(year) {
    const yr = Number(year || 2026);
    const votesKey = `pulsewave_pwma_fanschoice_votes_${yr}`;
    const lockKey = `pulsewave_pwma_fanschoice_voted_${yr}_${getTodayKeyId()}`;
    let votes = {};
    let votedId = '';
    try {
      votes = JSON.parse(localStorage.getItem(votesKey) || '{}') || {};
      votedId = localStorage.getItem(lockKey) || '';
    } catch (e) {}
    return { votes, votedId, votesKey, lockKey };
  }

  function castFansChoiceVote(trackId, year) {
    const yr = Number(year || window.__pwmaSelectedYear || 2026);
    const st = getFansChoiceState(yr);
    if (st.votedId) {
      if (typeof showToast === 'function') showToast('Kamu sudah vote hari ini. Coba lagi besok!');
      return false;
    }
    const id = String(trackId || '');
    if (!id) return false;
    st.votes[id] = Number(st.votes[id] || 0) + 1;
    try {
      localStorage.setItem(st.votesKey, JSON.stringify(st.votes));
      localStorage.setItem(st.lockKey, id);
    } catch (e) {}
    if (typeof showToast === 'function') showToast("✅ Suara berhasil dicatat untuk Fans' Choice!");
    if (typeof window.renderPwmaCategories === 'function') {
      window.renderPwmaCategories(window.__pwmaCatGroup || 'all', yr);
    }
    return true;
  }
  window.castFansChoiceVote = castFansChoiceVote;

  // =========================================================================
  // SUMBER TUNGGAL BOBOT MATRIKS BIG 4 AWARDS (DIPAKAI LANGSUNG OLEH #01-#25)
  // =========================================================================
  const PWMA_MATRIX_WEIGHTS = {
    1:  { digital: 50, album: 0,  global: 20, stage: 15, sns: 15, fanVote: 0  },
    2:  { digital: 25, album: 50, global: 15, stage: 0,  sns: 10, fanVote: 0  },
    3:  { digital: 0,  album: 0,  global: 25, stage: 60, sns: 15, fanVote: 0  },
    4:  { digital: 30, album: 0,  global: 50, stage: 20, sns: 0,  fanVote: 0  },
    5:  { digital: 25, album: 0,  global: 25, stage: 30, sns: 20, fanVote: 0  },
    6:  { digital: 50, album: 0,  global: 0,  stage: 30, sns: 20, fanVote: 0  },
    7:  { digital: 55, album: 0,  global: 15, stage: 0,  sns: 30, fanVote: 0  },
    8:  { digital: 50, album: 0,  global: 0,  stage: 30, sns: 20, fanVote: 0  },
    9:  { digital: 70, album: 0,  global: 15, stage: 0,  sns: 15, fanVote: 0  },
    10: { digital: 70, album: 0,  global: 15, stage: 0,  sns: 15, fanVote: 0  },
    11: { digital: 50, album: 20, global: 0,  stage: 0,  sns: 30, fanVote: 0  },
    12: { digital: 50, album: 20, global: 0,  stage: 0,  sns: 30, fanVote: 0  },
    13: { digital: 40, album: 0,  global: 0,  stage: 30, sns: 30, fanVote: 0  },
    14: { digital: 40, album: 0,  global: 0,  stage: 30, sns: 30, fanVote: 0  },
    15: { digital: 0,  album: 50, global: 0,  stage: 25, sns: 25, fanVote: 0  },
    16: { digital: 40, album: 0,  global: 0,  stage: 30, sns: 30, fanVote: 0  },
    17: { digital: 10, album: 0,  global: 0,  stage: 0,  sns: 0,  fanVote: 90 },
    18: { digital: 0,  album: 0,  global: 20, stage: 65, sns: 15, fanVote: 0  },
    19: { digital: 0,  album: 0,  global: 20, stage: 65, sns: 15, fanVote: 0  },
    20: { digital: 0,  album: 0,  global: 20, stage: 65, sns: 15, fanVote: 0  },
    21: { digital: 65, album: 0,  global: 20, stage: 0,  sns: 15, fanVote: 0  },
    22: { digital: 0,  album: 0,  global: 20, stage: 65, sns: 15, fanVote: 0  },
    23: { digital: 50, album: 0,  global: 0,  stage: 25, sns: 25, fanVote: 0  },
    24: { digital: 50, album: 0,  global: 0,  stage: 25, sns: 25, fanVote: 0  },
    25: { digital: 75, album: 0,  global: 0,  stage: 0,  sns: 25, fanVote: 0  },
  };

  function applyMatrixWeights(cat) {
    const w = PWMA_MATRIX_WEIGHTS[cat.num] || { digital: 50, album: 0, global: 20, stage: 15, sns: 15, fanVote: 0 };
    const list = Array.isArray(cat.items) ? cat.items : [];
    if (!list.length) return { ...cat, weights: w, items: [] };

    // #17 Fans' Choice already uses exact 90% Fan Vote + 10% Spotify proportional
    if (cat.isFansChoice) {
      return {
        ...cat,
        weights: w,
        items: list.map(it => ({
          ...it,
          mDigital: Math.min(w.digital, Number(it.spScore || 0)),
          mAlbum: 0,
          mGlobal: 0,
          mStage: 0,
          mSns: 0,
          mFanVote: Math.min(w.fanVote, Number(it.voteScore || 0)),
          score: Math.min(100, Number(it.spScore || 0) + Number(it.voteScore || 0)),
        })),
      };
    }

    const KNOWN_COUNTRIES = [
      'korea', 'jepang', 'japan', 'indonesia', 'thailand', 'filipina', 'philippines',
      'malaysia', 'singapura', 'singapore', 'tiongkok', 'china', 'hong kong', 'taiwan',
      'amerika', 'usa', 'u.s.', 'eropa', 'europe', 'inggris', 'uk', 'australia', 'global', 'world'
    ];
    const countGeoReach = (txt) => {
      const low = String(txt || '').toLowerCase();
      let hits = 0;
      for (const kw of KNOWN_COUNTRIES) {
        if (low.includes(kw)) hits += 1;
      }
      return hits;
    };
    const parseMetaNums = (txt) => {
      const str = String(txt || '');
      const mRilis = str.match(/(\d+)\s*rilis/i);
      const mFormat = str.match(/(\d+)\s*format/i);
      const mAvg = str.match(/rata-rata\s*([\d.,]+)\s*pts/i);
      return {
        rilisCount: mRilis ? Number(mRilis[1]) : 1,
        formatCount: mFormat ? Number(mFormat[1]) : 1,
        avgPts: mAvg ? Number(mAvg[1].replace(',', '.')) : 0,
      };
    };
    const awardPrestigeBonus = (txt) => {
      const low = String(txt || '').toLowerCase();
      if (low.includes('mama')) return 38;
      if (low.includes('golden disc') || low.includes('gda')) return 36;
      if (low.includes('melon') || low.includes('mma')) return 35;
      if (low.includes('kgma')) return 32;
      if (low.includes('aaa') || low.includes('asia artist')) return 30;
      if (low.includes('sbs gayo') || low.includes('kbs') || low.includes('mbc gayo')) return 28;
      if (low.includes('dome') || low.includes('world tour') || low.includes('tour')) return 26;
      if (low.includes('festival') || low.includes('summer sonic') || low.includes('coachella') || low.includes('lolla')) return 27;
      return 16;
    };
    const bandArrangeBonus = (txt) => {
      const low = String(txt || '').toLowerCase();
      if (low.includes('band ver')) return 45;
      if (low.includes('rock ver')) return 32;
      if (low.includes('live band') || low.includes('band')) return 24;
      if (low.includes('remix') || low.includes('rearrang') || low.includes('acoustic')) return 18;
      return 8;
    };

    const rawArr = list.map(it => {
      const views = Math.max(0, Number(it.views || it.liveStageViews || 0));
      const likes = Math.max(0, Number(it.likes || 0));
      const daily = Math.max(0, Number(it.daily || 0));
      const sp = Math.max(0, Number(it.spotifyStreams || 0));
      const hasSp = sp > 0;
      const setlist = Math.max(0, Number(it.setlistCount || 0));
      const clips = Math.max(0, Number(it.clipCount || 0));
      const baseScore = Math.max(0, Number(it.score || 0));
      const metaText = `${it.name || ''} ${it.title || ''} ${it.subtitle || ''} ${it.detail || ''} ${it.meta || ''} ${it.note || ''} ${it.badge || ''} ${it.type || ''}`;
      const lowMeta = metaText.toLowerCase();

      // 3 distinct Digital Song source modes aligned with Matrix Table
      const SPOTIFY_ONLY_CATS = new Set([9, 10, 17, 25]);
      const YOUTUBE_ONLY_CATS = new Set([13, 14, 16, 23, 24]);
      let digitalAdaptive;
      if (YOUTUBE_ONLY_CATS.has(cat.num)) {
        // Pure YouTube visual/video focus (never blended with Spotify)
        digitalAdaptive = views > 0 ? views : baseScore;
      } else if (SPOTIFY_ONLY_CATS.has(cat.num)) {
        // Spotify audio focus (adaptive fallback to YT audio/views while Spotify data is empty)
        digitalAdaptive = hasSp ? sp : (views > 0 ? views : baseScore);
      } else {
        // Hybrid 60% YT + 40% Spotify (adaptive 100% YT while Spotify data is empty)
        digitalAdaptive = (views > 0 || hasSp)
          ? (hasSp ? (views * 0.6 + sp * 0.4) : views)
          : baseScore;
      }
      const likeRatio = views > 0 ? (likes / views) : 0;
      const logLikeRatio = likeRatio > 0 ? Math.log1p(likeRatio * 1000) : 0;
      const replayRatio = views > 0 ? (daily / views) : 0;
      const isChoreoClip = lowMeta.includes('dance practice') || lowMeta.includes('performance video') || String(it.type || '').toUpperCase() === 'DP' || String(it.type || '').toUpperCase() === 'PV';
      const isMV = String(it.type || '').toUpperCase() === 'MV' || lowMeta.includes('official mv') || lowMeta.includes('music video');
      const isRapFocused = lowMeta.includes('hyunsuk') || lowMeta.includes('hyunhayo') || lowMeta.includes('yoshi') || lowMeta.includes('haruto') || lowMeta.includes('rap') || lowMeta.includes('hip-hop') || lowMeta.includes('hip hop') || lowMeta.includes('shock') || lowMeta.includes('nally-na');

      const { rilisCount, formatCount, avgPts } = parseMetaNums(metaText);
      const geoHits = countGeoReach(metaText);
      const prestige = awardPrestigeBonus(metaText);
      const bandBonus = bandArrangeBonus(metaText);

      // 5 distinct, category-faithful raw pillar scores
      let digRaw = digitalAdaptive;
      let albRaw = (views > 0 ? views : baseScore * 1e6) * Math.sqrt(Math.max(1, rilisCount));
      let globalRaw = Math.max(1, geoHits) * 20 + (daily / 10000) + (views / 15000000);
      let stageRaw = (setlist * 12) + (clips * 10) + prestige * 0.8;
      let snsRaw = (logLikeRatio * 14) + (replayRatio * 1800) + Math.log1p(likes) * 1.5;

      switch (cat.num) {
        case 1: // #01 Song of the Year: D 50 / G 20 / S 15 / SNS 15
          digRaw = digitalAdaptive;
          globalRaw = (daily * 1.0) + (views / 4000) + (geoHits * 15);
          stageRaw = (isMV ? 26 : 16) + (isChoreoClip ? 12 : 8) + Math.log1p(views) * 1.4;
          snsRaw = (logLikeRatio * 18) + Math.log1p(likes) * 2.2;
          break;
        case 2: // #02 Project / Era of the Year: D 25 / A 50 / G 15 / SNS 10
          digRaw = digitalAdaptive;
          albRaw = (views > 0 ? views : baseScore * 1e6) * Math.sqrt(Math.max(1, rilisCount));
          globalRaw = (rilisCount * 14) + (views / 10000000) + (avgPts * 0.6);
          snsRaw = (formatCount * 20) + (avgPts > 0 ? avgPts : baseScore * 0.8);
          break;
        case 3: // #03 Stage / Performance of the Year: G 25 / S 60 / SNS 15
          globalRaw = Math.max(1, geoHits) * 22 + Math.log1p(views) * 3.5;
          stageRaw = (setlist * 14) + (clips * 12) + prestige;
          snsRaw = Math.log1p(views) * 4 + (clips * 5) + prestige * 0.5;
          break;
        case 4: // #04 Global Impact: D 30 / G 50 / S 20
          digRaw = digitalAdaptive;
          globalRaw = Math.max(1, geoHits) * 30 + (setlist * 4) + (views / 10000000);
          stageRaw = prestige + (setlist * 3) + Math.log1p(views) * 2;
          break;
        case 5: // #05 Milestone / Moment: D 25 / G 25 / S 30 / SNS 20
          digRaw = digitalAdaptive;
          globalRaw = Math.max(baseScore * 0.6, (views / 1000000) + (geoHits * 8) + (setlist * 4));
          stageRaw = daily > 0 ? (daily / 1000) + prestige * 0.6 : (prestige + setlist * 6 + baseScore * 0.6);
          snsRaw = Math.log1p(likes) * 5 + (logLikeRatio * 12) + baseScore * 0.4;
          break;
        case 6: // #06 Best Dance: D 50 / S 30 / SNS 20
          digRaw = digitalAdaptive * (isChoreoClip ? 1.35 : 0.88);
          stageRaw = (isChoreoClip ? 42 : 18) + (Math.log1p(views) * 3.2);
          snsRaw = (logLikeRatio * 20) * (isChoreoClip ? 1.25 : 0.9) + Math.log1p(likes) * 1.4;
          break;
        case 7: // #07 Best Vocal: D 55 / G 15 / SNS 30
          digRaw = digitalAdaptive * (isChoreoClip ? 0.82 : 1.15);
          globalRaw = (daily * 0.9) + (views / 8000);
          snsRaw = Math.max(0.1, (logLikeRatio * 24) + Math.log1p(likes) * 2.2 - (isChoreoClip ? 5 : 0));
          break;
        case 8: // #08 Best Hip-Hop / Rap: D 50 / S 30 / SNS 20
          digRaw = digitalAdaptive * (isRapFocused ? 1.25 : 0.92);
          stageRaw = (isRapFocused ? 38 : 18) + (replayRatio * 2400);
          snsRaw = (replayRatio * 2600) * (isRapFocused ? 1.2 : 0.95) + (logLikeRatio * 12);
          break;
        case 9: // #09 Best B-Side Song: D 70 / G 15 / SNS 15
          digRaw = digitalAdaptive;
          globalRaw = (daily * 1.0) + (views / 6000);
          snsRaw = (likeRatio * 12000) + (replayRatio * 1400);
          break;
        case 10: // #10 Best Japanese Release: D 70 / G 15 / SNS 15
          digRaw = digitalAdaptive;
          globalRaw = (replayRatio * 2400) + (daily / 1000) + 12;
          snsRaw = (logLikeRatio * 15) + Math.log1p(likes);
          break;
        case 11: // #11 Best Lyricism: D 50 / A 20 / SNS 30
          digRaw = digitalAdaptive;
          albRaw = (replayRatio * 3000) + Math.log1p(views) * 4;
          snsRaw = (likeRatio * 18000) + (logLikeRatio * 14);
          break;
        case 12: // #12 Best Arrangement: D 50 / A 20 / SNS 30
          digRaw = digitalAdaptive;
          albRaw = (replayRatio * 4200) + Math.log1p(views) * 3;
          snsRaw = (replayRatio * 3200) + (logLikeRatio * 11);
          break;
        case 13: // #13 Best MV: D 40 / S 30 / SNS 30
          digRaw = digitalAdaptive;
          stageRaw = (isMV ? 45 : 18) + (views / 8000000);
          snsRaw = (views * 0.4 + likes * 35) * (isMV ? 1.2 : 0.85);
          break;
        case 14: // #14 Choreography: D 40 / S 30 / SNS 30
          digRaw = digitalAdaptive * (isChoreoClip ? 1.3 : 0.9);
          stageRaw = (isChoreoClip ? 1.45 : 0.85) * (Math.log1p(views) * 5 + 20);
          snsRaw = (logLikeRatio * 18) + Math.log1p(likes) * 3.5;
          break;
        case 15: // #15 Best Era Concept: A 50 / S 25 / SNS 25
          albRaw = (views > 0 ? views : baseScore * 1e6) * Math.sqrt(Math.max(1, rilisCount));
          stageRaw = (formatCount * 28) + (rilisCount * 10);
          snsRaw = (avgPts > 0 ? avgPts : baseScore * 0.9) + (formatCount * 12);
          break;
        case 16: // #16 Styling: D 40 / S 30 / SNS 30
          digRaw = views > 0 ? views : (clips * 25 + setlist * 8 + prestige);
          stageRaw = (clips * 16) + prestige * 1.2;
          snsRaw = (prestige * 1.3) + (setlist * 2.5) + Math.log1p(views) * 2.5;
          break;
        case 18: // #18 Best Festival: G 20 / S 65 / SNS 15
          globalRaw = (lowMeta.includes('festival') ? 26 : 12) + Math.max(1, geoHits) * 16;
          stageRaw = (setlist * 16) + (clips * 10) + Math.log1p(views) * 3;
          snsRaw = Math.log1p(views) * 4 + (clips * 5) + prestige * 0.5;
          break;
        case 19: // #19 Award Show: G 20 / S 65 / SNS 15
          globalRaw = prestige * 0.9 + Math.max(1, geoHits) * 12;
          stageRaw = (prestige * 1.6) + (clips * 12) + (setlist * 8);
          snsRaw = (clips * 8) + Math.log1p(views) * 3 + prestige * 0.5;
          break;
        case 20: // #20 Live Band: G 20 / S 65 / SNS 15
          globalRaw = Math.max(1, geoHits) * 14 + (bandBonus * 0.7);
          stageRaw = (bandBonus * 2.1) + (setlist * 10) + (clips * 9);
          snsRaw = (bandBonus * 1.2) + (clips * 4) + Math.log1p(views) * 2.5;
          break;
        case 21: // #21 Digital Bonsang: D 65 / G 20 / SNS 15
          digRaw = digitalAdaptive;
          globalRaw = (daily * 1.15) + (views / 5000);
          snsRaw = (logLikeRatio * 15) + Math.log1p(likes) * 2;
          break;
        case 22: // #22 Stage Bonsang: G 20 / S 65 / SNS 15
          globalRaw = Math.max(1, geoHits) * 16 + Math.log1p(views) * 2.5;
          stageRaw = (setlist * 12) + (clips * 10) + (views / 300000) + prestige * 0.6;
          snsRaw = prestige + (clips * 5);
          break;
        case 23: // #23 Official Videos: D 50 / S 25 / SNS 25
          digRaw = digitalAdaptive;
          stageRaw = (isMV ? 42 : 18) + (views / 9000000);
          snsRaw = (views * 0.45 + likes * 32) * (isMV ? 1.18 : 0.85);
          break;
        case 24: // #24 Choreography Moments: D 50 / S 25 / SNS 25
          digRaw = digitalAdaptive * (isChoreoClip ? 1.25 : 0.9);
          stageRaw = (isChoreoClip ? 1.4 : 0.85) * (Math.log1p(views) * 5 + 18);
          snsRaw = (logLikeRatio * 16) + (replayRatio * 1800) + Math.log1p(likes) * 2.5;
          break;
        case 25: // #25 B-Side Tracks: D 75 / SNS 25
          digRaw = digitalAdaptive;
          snsRaw = (likeRatio * 15000) + (replayRatio * 1200);
          break;
        default:
          break;
      }

      return { it, digRaw, albRaw, globalRaw, stageRaw, snsRaw };
    });

    const maxDig    = Math.max(0.0001, ...rawArr.map(x => x.digRaw));
    const maxAlb    = Math.max(0.0001, ...rawArr.map(x => x.albRaw));
    const maxGlobal = Math.max(0.0001, ...rawArr.map(x => x.globalRaw));
    const maxStage  = Math.max(0.0001, ...rawArr.map(x => x.stageRaw));
    const maxSns    = Math.max(0.0001, ...rawArr.map(x => x.snsRaw));

    const scored = rawArr.map(x => {
      const mDigital = w.digital > 0 ? Math.min(w.digital, (x.digRaw / maxDig) * w.digital) : 0;
      const mAlbum   = w.album > 0   ? Math.min(w.album,   (x.albRaw / maxAlb) * w.album)   : 0;
      const mGlobal  = w.global > 0  ? Math.min(w.global,  (x.globalRaw / maxGlobal) * w.global) : 0;
      const mStage   = w.stage > 0   ? Math.min(w.stage,   (x.stageRaw / maxStage) * w.stage) : 0;
      const mSns     = w.sns > 0     ? Math.min(w.sns,     (x.snsRaw / maxSns) * w.sns)     : 0;
      const mFanVote = 0;
      const finalScore = Math.min(100, mDigital + mAlbum + mGlobal + mStage + mSns + mFanVote);
      return {
        ...x.it,
        mDigital,
        mAlbum,
        mGlobal,
        mStage,
        mSns,
        mFanVote,
        score: finalScore,
      };
    }).sort((a, b) => b.score - a.score);

    return { ...cat, weights: w, items: scored };
  }

  function runAutoPWMA(year) {
    const targetYear = Number(year || window.__pwmaSelectedYear || 2026);
    const info = getPwmaCycleState();
    const isLocked2026 = targetYear <= 2026 && targetYear <= info.calYear;
    const statusLabel = targetYear === 2026 ? '🔒 Pemenang Resmi 2026' : `🟢 Memimpin Sementara ${targetYear}`;

    const live = window.PULSEWAVE_LIVE_STATS || {};
    const yt = live.youtube || {};
    const songsRaw = (typeof TREASURE_SONGS !== 'undefined' && Array.isArray(TREASURE_SONGS)) ? TREASURE_SONGS : [];
    const stagesRaw = (typeof STAGE_FESTIVAL_CARDS !== 'undefined' && Array.isArray(STAGE_FESTIVAL_CARDS)) ? STAGE_FESTIVAL_CARDS : [];

    // Merge live video metrics if present
    const liveVids = []
      .concat(Array.isArray(yt.recentVideos) ? yt.recentVideos : [])
      .concat(Array.isArray(yt.allVideos) ? yt.allVideos : []);

    const enrichedTracks = songsRaw.map(s => {
      const views = Number(s.ytViews || 0);
      const daily = Number(s.ytDaily || s.weeklyGain / 7 || 0);
      const likes = Number(s.ytLikes || 0);
      const spotifyStreams = Number(s.spotifyStreams || 0);
      const comments = Number(s.ytComments || 0);
      const tLow = (String(s.title || '') + ' ' + String(s.shortTitle || '')).toLowerCase();
      const lv = liveVids.find(v => String(v.title || '').toLowerCase().includes(String(s.shortTitle || '').toLowerCase().split('(')[0].trim()));
      const finalViews = lv && Number(lv.views || 0) > views ? Number(lv.views) : views;
      const finalLikes = lv && Number(lv.likes || 0) > likes ? Number(lv.likes) : likes;
      const finalComments = lv && Number(lv.comments || 0) > comments ? Number(lv.comments) : comments;
      const likeRatio = finalViews > 0 ? finalLikes / finalViews : 0;
      const commentRatio = finalViews > 0 ? finalComments / finalViews : 0;
      const stabilityRatio = finalViews > 0 ? (daily / finalViews) : 0;
      return {
        id: s.id || s.shortTitle,
        name: s.shortTitle || s.title,
        fullTitle: s.title || s.shortTitle,
        era: s.era || `Era ${s.year}`,
        type: s.type || 'MV',
        isTitle: Boolean(s.isTitle),
        year: Number(s.year || 0),
        views: finalViews,
        spotifyStreams,
        daily,
        likes: finalLikes,
        comments: finalComments,
        likeRatio,
        commentRatio,
        stabilityRatio,
        credits: s.credits || s.lyricist || s.composer || '',
        searchBlob: (tLow + ' ' + String(s.era || '') + ' ' + String(s.type || '')).toLowerCase(),
      };
    });

    const yearTracks = enrichedTracks.filter(t => t.year === targetYear);
    const maxV = Math.max(1, ...yearTracks.map(t => t.views));
    const maxSp = Math.max(0, ...yearTracks.map(t => Number(t.spotifyStreams || 0)));
    const maxD = Math.max(1, ...yearTracks.map(t => t.daily));
    const maxLR = Math.max(0.0001, ...yearTracks.map(t => t.likeRatio));
    const maxCR = Math.max(0.0001, ...yearTracks.map(t => t.commentRatio));
    const maxStab = Math.max(0.00001, ...yearTracks.map(t => t.stabilityRatio));

    function calcTrackScore(t) {
      if (!t || t.views <= 0) return 0;
      const vNorm = (t.views / maxV) * 55;
      const dNorm = (t.daily / maxD) * 25;
      const lNorm = (t.likeRatio / maxLR) * 20;
      return Math.min(100, vNorm + dNorm + lNorm);
    }

    const scoredTracks = yearTracks
      .map(t => {
        const hasSp = Number(t.spotifyStreams || 0) > 0 && maxSp > 0;
        const ytPct = t.views > 0 ? (t.views / maxV) : 0;
        const spPct = hasSp ? (Number(t.spotifyStreams || 0) / maxSp) : 0;
        const digitalBlend = hasSp ? ((ytPct * 0.60) + (spPct * 0.40)) : ytPct;
        const vNorm = digitalBlend * 55;
        const dNorm = t.views > 0 ? (t.daily / maxD) * 25 : 0;
        const lNorm = t.views > 0 ? (t.likeRatio / maxLR) * 20 : 0;
        const modeLabel = hasSp ? '60% YT + 40% Spotify' : '100% YT (adaptif)';
        return {
          ...t,
          vScore: vNorm,
          dScore: dNorm,
          lScore: lNorm,
          digitalMode: modeLabel,
          score: Math.min(100, vNorm + dNorm + lNorm),
          statText: `${fmtYtCompact(t.views)} views · +${fmtYtCompact(Math.round(t.daily))}/hr · ${(t.likeRatio * 100).toFixed(2).replace('.', ',')}% likes · ${modeLabel}`,
        };
      })
      .sort((a, b) => b.score - a.score);

    // Group by Era
    const eraMap = {};
    scoredTracks.forEach(t => {
      const k = t.era.replace(/\s*\([^)]*\)\s*/g, '').trim() || t.era;
      if (!eraMap[k]) eraMap[k] = { name: k, tracks: [], views: 0, daily: 0 };
      eraMap[k].tracks.push(t);
      eraMap[k].views += t.views;
      eraMap[k].daily += t.daily;
    });
    const eraArrRaw = Object.values(eraMap);
    const maxEraViews = Math.max(1, ...eraArrRaw.map(e => e.views));
    const eraList = eraArrRaw.map(e => {
      const avg = e.tracks.length ? e.tracks.reduce((a, b) => a + b.score, 0) / e.tracks.length : 0;
      const typesCount = new Set(e.tracks.map(x => x.type)).size;
      const eraTotalScore = Math.min(100, (avg * 0.50) + ((e.views / maxEraViews) * 40) + Math.min(10, e.tracks.length * 2.5));
      const conceptTotalScore = Math.min(100, (avg * 0.45) + ((e.views / maxEraViews) * 35) + Math.min(20, typesCount * 7));
      const eraLikes = e.tracks.reduce((a, b) => a + Number(b.likes || 0), 0);
      return {
        name: e.name,
        views: e.views,
        likes: eraLikes,
        type: `${e.tracks.length} rilis · ${typesCount} format`,
        era: e.name,
        score: eraTotalScore,
        conceptScore: conceptTotalScore,
        lScore: Math.min(100, (avg * 0.6) + Math.min(40, typesCount * 13)),
        statText: `${e.tracks.length} rilis · ${fmtYtCompact(e.views)} views · ${typesCount} format (rata-rata ${avg.toFixed(1).replace('.', ',')} pts)`,
      };
    }).sort((a, b) => b.score - a.score);

    // Stage / Events scoring for targetYear
    const yearStages = stagesRaw.filter(st => String(st.isoDate || st.date || st.year || '').includes(String(targetYear)));
    const scoredStages = yearStages.map(st => {
      const liveStageViews = Array.isArray(st.liveStageVideos)
        ? st.liveStageVideos.reduce((a, v) => a + Number(v.views || 0), 0)
        : 0;
      const clipCount = (Array.isArray(st.videos) ? st.videos.length : 0) + (Array.isArray(st.liveStageVideos) ? st.liveStageVideos.length : 0);
      const setlistCount = Array.isArray(st.setlist) ? st.setlist.length : 0;
      const blob = (String(st.title || '') + ' ' + String(st.venue || '') + ' ' + (Array.isArray(st.setlist) ? st.setlist.join(' ') : '') + ' ' + String(st.treasureNote || '')).toLowerCase();
      return {
        name: st.title,
        venue: st.venue || '',
        date: st.isoDate || String(st.year || ''),
        liveStageViews,
        clipCount,
        setlistCount,
        blob,
        rawScore: setlistCount * 6 + clipCount * 10 + (liveStageViews > 0 ? Math.min(40, (liveStageViews / 5000000) * 40) : 0),
      };
    });
    const maxStageRaw = Math.max(1, ...scoredStages.map(s => s.rawScore));
    const stagesNorm = scoredStages
      .map(s => ({
        ...s,
        score: Math.min(100, (s.rawScore / maxStageRaw) * 100),
        statText: `${s.setlistCount} lagu · ${s.clipCount} klip` + (s.liveStageViews > 0 ? ` · ${fmtYtCompact(s.liveStageViews)} views` : ''),
      }))
      .sort((a, b) => b.score - a.score);

    // 1. Global Impact of the Year — Karya Lagu / Tur Dunia TREASURE (bukan nama negara saja)
    const regional = (typeof window.getYearlyRegionalScore === 'function')
      ? window.getYearlyRegionalScore()
      : { year: targetYear, top5: [] };
    const topCountriesText = (regional.year === targetYear && Array.isArray(regional.top5))
      ? regional.top5.filter(c => c.score > 0).map(c => `${c.flag} ${c.name}`).join(', ')
      : '';
    const regProfiles = (typeof REGIONAL_YT_PROFILES !== 'undefined' && Array.isArray(REGIONAL_YT_PROFILES)) ? REGIONAL_YT_PROFILES : [];
    const globalTrackCands = scoredTracks.map(t => {
      const matchedCountries = regProfiles.filter(p => p.keywords.some(kw => t.searchBlob.includes(kw))).map(p => `${p.flag} ${p.name}`);
      const reachCount = matchedCountries.length || 1;
      const gScore = Math.min(100, t.score * 0.72 + Math.min(28, reachCount * 7));
      const cLabel = matchedCountries.length ? matchedCountries.join(', ') : (topCountriesText || 'Global @treasure');
      return {
        name: `${t.name} (${t.type})`,
        score: gScore,
        statText: `${fmtYtCompact(t.views)} views · Jangkauan: ${cLabel}`,
      };
    });
    // Include World Tour of targetYear as a candidate
    const toursAll = (typeof TREASURE_TOURS !== 'undefined' && Array.isArray(TREASURE_TOURS)) ? TREASURE_TOURS : [];
    const yearTours = toursAll.filter(tr => String(tr.date || tr.isoDate || tr.year || '').includes(String(targetYear)));
    if (yearTours.length > 0) {
      const tourCountries = Array.from(new Set(yearTours.map(tr => tr.country).filter(Boolean)));
      globalTrackCands.push({
        name: `TREASURE World Tour ${targetYear} (${yearTours.length} Kota)`,
        score: Math.min(100, 58 + Math.min(34, tourCountries.length * 6)),
        statText: `${yearTours.length} kota · ${tourCountries.join(', ') || 'Tur Internasional'}`,
      });
    }
    const regionalCands = globalTrackCands.sort((a, b) => b.score - a.score);

    // Helper keyword filter
    const filterTracksKw = (kws) => scoredTracks.filter(t => kws.some(kw => t.searchBlob.includes(kw)));
    const filterStagesKw = (kws) => stagesNorm.filter(s => kws.some(kw => s.blob.includes(kw)));

    // A. MERGED MAIN SONGS (#01 Song of the Year & #21 Digital Bonsang):
    // Gabungkan MV + PV + DP berdasarkan judul dasar lagu agar tidak ganda!
    // Formula: 45% Digital (60% YT + 40% Spotify adaptif) · 20% Album Index · 20% Global Index · 15% SNS & Stage
    const mergedMap = {};
    scoredTracks.forEach(t => {
      const baseKey = String(t.name || '').replace(/\s*\([^)]*\)\s*/g, '').trim().toUpperCase();
      if (!mergedMap[baseKey]) {
        mergedMap[baseKey] = {
          id: t.id, name: String(t.name || '').replace(/\s*\([^)]*\)\s*/g, '').trim(),
          era: t.era, type: 'MV+PV+DP', views: 0, spotifyStreams: 0, daily: 0, likes: 0, formats: [], isTitle: t.isTitle, searchBlob: '',
        };
      }
      const m = mergedMap[baseKey];
      m.views += Number(t.views || 0);
      m.spotifyStreams += Number(t.spotifyStreams || 0);
      m.daily += Number(t.daily || 0);
      m.likes += Number(t.likes || 0);
      if (!m.formats.includes(t.type)) m.formats.push(t.type);
      m.searchBlob += ' ' + t.searchBlob;
      if (t.isTitle) m.isTitle = true;
    });
    const mergedArr = Object.values(mergedMap);
    const maxMV = Math.max(1, ...mergedArr.map(m => m.views));
    const maxMSp = Math.max(0, ...mergedArr.map(m => m.spotifyStreams));
    const maxML = Math.max(1, ...mergedArr.map(m => m.likes));
    const mainSongItems = mergedArr.map(m => {
      const hasSp = m.spotifyStreams > 0 && maxMSp > 0;
      const digBlend = hasSp ? ((m.views / maxMV) * 0.60 + (m.spotifyStreams / maxMSp) * 0.40) : (m.views / maxMV);
      const dig45 = digBlend * 45;
      const alb20 = Math.min(20, (m.formats.length >= 2 ? 18 : 15) + (m.isTitle ? 2 : 0)); // adaptif tanpa penalti Single
      const reachCount = regProfiles.filter(p => p.keywords.some(kw => m.searchBlob.includes(kw))).length;
      const glob20 = Math.min(20, 8 + reachCount * 4);
      const stageMentions = stagesNorm.filter(s => s.blob.includes(m.name.toLowerCase())).length;
      const snsStage15 = Math.min(15, ((m.likes / maxML) * 9) + Math.min(6, stageMentions * 2));
      const total = Math.min(100, dig45 + alb20 + glob20 + snsStage15);
      return {
        ...m,
        type: m.formats.join('+'),
        vScore: dig45,
        dScore: alb20 + glob20,
        lScore: snsStage15,
        score: total,
        statText: `${fmtYtCompact(m.views)} views (${m.formats.join('+')}) · Dig ${dig45.toFixed(1)} · Alb ${alb20.toFixed(1)} · Glob ${glob20.toFixed(1)} · SNS/Stage ${snsStage15.toFixed(1)}`,
      };
    }).sort((a, b) => b.score - a.score);

    // B. KOREOGRAFI & DANCE (#06, #14, #24): 60% performa video DP/PV + 40% rasio apresiasi Likes
    const dancePool = scoredTracks.filter(t => t.type === 'DP' || t.type === 'PV' || /dance|performance|choreography|zoom|danger/i.test(t.searchBlob));
    const maxDPV = Math.max(1, ...dancePool.map(t => t.views));
    const maxDLR = Math.max(0.0001, ...dancePool.map(t => t.likeRatio));
    const danceFormulaItems = dancePool.map(t => {
      const perf60 = (t.views / maxDPV) * 60;
      const like40 = (t.likeRatio / maxDLR) * 40;
      return {
        ...t,
        vScore: perf60, dScore: 0, lScore: like40,
        score: Math.min(100, perf60 + like40),
        statText: `${fmtYtCompact(t.views)} views (${t.type}) · 60% Perf (${perf60.toFixed(1)}) + 40% Likes ${(t.likeRatio * 100).toFixed(2).replace('.', ',')}% (${like40.toFixed(1)})`,
      };
    }).sort((a, b) => b.score - a.score);

    // C. VOKAL, LIRIK & ARANSEMEN (#07, #11, #12):
    // 50% Rasio Apresiasi Mendalam (logaritmik) + 30% Konsistensi Laju Harian + 20% Digital Streaming
    const logVals = scoredTracks.map(t => Math.log1p(t.likeRatio * 1000));
    const maxLog = Math.max(0.001, ...logVals);
    const vocalBaseCalc = (t) => {
      const lLog50 = (Math.log1p(t.likeRatio * 1000) / maxLog) * 50;
      const rep30 = (t.stabilityRatio / maxStab) * 30;
      const dig20 = (t.views / maxV) * 20;
      return { total: Math.min(100, lLog50 + rep30 + dig20), lLog50, rep30, dig20 };
    };
    const vocalPool = scoredTracks.filter(t => t.type === 'MV' && !/dance\s*practice|dance\s*performance|choreography|rapper\s*unit/i.test(t.fullTitle + ' ' + t.era));
    const vocalSource = vocalPool.length ? vocalPool : scoredTracks;
    const vocalSorted = vocalSource.map(t => {
      const c = vocalBaseCalc(t);
      return {
        ...t, vScore: c.dig20, dScore: c.rep30, lScore: c.lLog50,
        score: c.total,
        statText: `Log Likes ${(t.likeRatio * 100).toFixed(2).replace('.', ',')}% (${c.lLog50.toFixed(1)}) · Replay ${c.rep30.toFixed(1)} · Dig ${c.dig20.toFixed(1)}`,
      };
    }).sort((a, b) => b.score - a.score);
    const lyricSorted = vocalSorted.map(t => ({
      ...t,
      statText: (t.credits ? `Kredit: ${t.credits} · ` : '') + t.statText,
    }));
    const arrangementSorted = scoredTracks.map(t => {
      const c = vocalBaseCalc(t);
      return {
        ...t, vScore: c.dig20, dScore: c.rep30, lScore: c.lLog50,
        score: c.total,
        statText: `Log Likes ${(t.likeRatio * 100).toFixed(2).replace('.', ',')}% (${c.lLog50.toFixed(1)}) · Replay ${c.rep30.toFixed(1)} · Dig ${c.dig20.toFixed(1)}`,
      };
    }).sort((a, b) => b.score - a.score);

    // D. B-SIDE (#09, #25): non-title tracks only, 100% Digital Streaming + Rasio Likes (tanpa penalti MV/panggung)
    const bSideRaw = scoredTracks.filter(t => !t.isTitle);
    const maxBV = Math.max(1, ...bSideRaw.map(t => t.views));
    const maxBLR = Math.max(0.0001, ...bSideRaw.map(t => t.likeRatio));
    const bSideItems = bSideRaw.map(t => {
      const dig65 = (t.views / maxBV) * 65;
      const likes35 = (t.likeRatio / maxBLR) * 35;
      return {
        ...t, vScore: dig65, dScore: 0, lScore: likes35,
        score: Math.min(100, dig65 + likes35),
        statText: `${fmtYtCompact(t.views)} views · ${(t.likeRatio * 100).toFixed(2).replace('.', ',')}% likes (tanpa penalti MV/panggung)`,
      };
    }).sort((a, b) => b.score - a.score);

    const stabilitySorted = scoredTracks.slice().map(t => ({
      ...t,
      score: Math.min(100, (t.stabilityRatio / maxStab) * 70 + (t.score * 0.3)),
      statText: `Laju harian +${fmtYtCompact(Math.round(t.daily))}/hr · ${fmtYtCompact(t.views)} views`,
    })).sort((a, b) => b.score - a.score);

    const milestonePool = []
      .concat(scoredTracks.map(t => ({ name: `${t.name} (${t.type})`, score: Math.min(100, (t.daily / maxD) * 100), statText: `Laju harian +${fmtYtCompact(Math.round(t.daily))}/hr · ${fmtYtCompact(t.views)} views` })))
      .concat(stagesNorm.slice(0, 3).map(s => ({ name: s.name, score: s.score * 0.9, statText: s.statText })))
      .sort((a, b) => b.score - a.score);

    const nonTitle = scoredTracks.filter(t => !t.isTitle);
    const officialVids = scoredTracks.filter(t => t.type === 'MV' || t.type === 'PV');
    const danceTracks = filterTracksKw(['dance', 'performance', 'choreography', 'zoom', 'danger']);
    const rapTracks = filterTracksKw(['rap', 'hip-hop', 'unit', 'hyunhayo', 'nally-na', 'volkno']);
    const jpRegexKw = ['japanese', 'jp ver', 'jp.', 'here i stand', 'beautiful'];
    const jpYearTracks = filterTracksKw(jpRegexKw);
    let jpItems = jpYearTracks;
    if (!jpItems.length) {
      const allJpTracks = enrichedTracks
        .filter(t => jpRegexKw.some(kw => t.searchBlob.includes(kw)))
        .sort((a, b) => b.views - a.views);
      const maxJpV = Math.max(1, ...allJpTracks.map(x => x.views));
      jpItems = allJpTracks.map(t => ({
        ...t,
        score: Math.min(100, (t.views / maxJpV) * 85 + Math.min(15, t.likeRatio * 100)),
        statText: `${fmtYtCompact(t.views)} views · Rilisan Jepang (Aktivitas Streaming JP ${targetYear})`,
      }));
    }
    const stylingStages = filterStagesKw(['inkigayo', 'music core', 'music bank', 'm countdown', 'mama', 'kgma', 'tma', 'sbs gayo', 'mbc gayo', 'kcon']);
    const introItems = filterStagesKw(['intro', 'outro', 'teaser', 'free']).concat(filterTracksKw(['intro', 'outro', 'teaser']));
    const festStages = filterStagesKw(['festival', 'festa', 'kcon', 'bof', 'summer sonic', 'waterbomb', 'nol']);
    const awardStages = filterStagesKw(['mama', 'kgma', 'tma', 'gayo', 'gda', 'aaa', 'fns', 'award']);
    const bandStages = stagesNorm
      .filter(s => /band\s*ver|rock\s*ver|\bband\b|\brock\b/i.test(s.blob))
      .map(s => {
        const hasBandVer = /band\s*ver/i.test(s.blob);
        const hasRockVer = /rock\s*ver/i.test(s.blob);
        return {
          ...s,
          score: Math.min(100, s.score * 0.55 + (hasBandVer ? 42 : 0) + (hasRockVer ? 18 : 0)),
          statText: s.statText + (hasBandVer ? ' · Band Ver.' : (hasRockVer ? ' · Rock Ver.' : '')),
        };
      })
      .sort((a, b) => b.score - a.score);

    // #17 💖 Fans' Choice of the Year (Teume's Pick): 90% Fan Voting + 10% Spotify Streams
    const fcState = getFansChoiceState(targetYear);
    const spActive = Boolean(live.spotify && live.spotify.enabled);
    const fcBase = scoredTracks.length ? scoredTracks : enrichedTracks.slice(0, 10);
    const totalFcVotes = fcBase.reduce((acc, t) => acc + Number(fcState.votes[String(t.id)] || 0), 0);
    const maxFcMetric = Math.max(1, ...fcBase.map(t => Number(t.views || 0)));
    const fansChoiceItems = fcBase.map(t => {
      const id = String(t.id);
      const votes = Number(fcState.votes[id] || 0);
      const votePct = totalFcVotes > 0 ? (votes / totalFcVotes) * 100 : 0;
      const voteScore = (votePct / 100) * 90;
      const spRaw = Number(t.spotifyStreams || 0);
      const spMetric = spRaw > 0 ? spRaw : Number(t.views || 0);
      const spScore = maxFcMetric > 0 ? Math.min(10, (spMetric / maxFcMetric) * 10) : 0;
      const totalScore = Math.min(100, voteScore + spScore);
      return {
        id,
        name: t.name,
        type: t.type,
        era: t.era,
        isFansChoice: true,
        votes,
        votePct,
        voteScore,
        spScore,
        spSource: spActive && spRaw > 0 ? 'Spotify Live' : 'Fallback Katalog',
        votedByMe: fcState.votedId === id,
        lockedToday: Boolean(fcState.votedId),
        score: totalScore,
        statText: `${votes} Votes (${votePct.toFixed(1).replace('.', ',')}%) · 90% Vote (${voteScore.toFixed(1).replace('.', ',')}) + 10% ${spActive && spRaw > 0 ? 'Spotify' : 'Fallback'} (${spScore.toFixed(1).replace('.', ',')})`,
      };
    }).sort((a, b) => (b.score - a.score) || (b.votes - a.votes));

    const categories = [
      // 👑 Daesang (5)
      { num: 1, group: 'daesang', type: 'single', icon: '👑', title: 'Song of the Year', desc: 'MV+PV+DP digabung per judul lagu: 45% Digital · 20% Album · 20% Global · 15% SNS/Stage.', items: mainSongItems },
      { num: 2, group: 'daesang', type: 'single', icon: '👑', title: 'Project / Era of the Year', desc: 'Rata-rata calcTrackScore per lagu dalam era/album.', items: eraList },
      { num: 3, group: 'daesang', type: 'single', icon: '👑', title: 'Stage / Performance of the Year', desc: 'Penampilan panggung terbaik dari tab Events & Stage.', items: stagesNorm },
      { num: 4, group: 'daesang', type: 'single', icon: '👑', title: 'Global Impact of the Year', desc: 'Lagu atau Tur Dunia TREASURE dengan jangkauan internasional terluas.', items: regionalCands },
      { num: 5, group: 'daesang', type: 'single', icon: '👑', title: 'Milestone / Moment of the Year', desc: 'Lonjakan harian (dailyGain) atau momen rekor tertinggi.', items: milestonePool },

      // 🏆 Kategori Utama (15)
      { num: 6, group: 'utama', type: 'single', icon: '💃', title: 'Best Dance', desc: '60% performa video koreografi (DP/PV) + 40% rasio apresiasi Likes.', items: danceFormulaItems },
      { num: 7, group: 'utama', type: 'single', icon: '🎤', title: 'Best Vocal', desc: 'Lagu vokal/melodik TREASURE dengan rasio (likes ÷ views) tertinggi.', items: vocalSorted },
      { num: 8, group: 'utama', type: 'single', icon: '🔥', title: 'Best Hip-Hop / Rap Track', desc: 'Lagu unit rap, hip-hop, dan tempo agresif.', items: rapTracks },
      { num: 9, group: 'utama', type: 'single', icon: '💎', title: 'Best B-Side Song', desc: 'Non-title track: 100% Digital Streaming + Rasio Likes (tanpa penalti MV/panggung).', items: bSideItems },
      { num: 10, group: 'utama', type: 'single', icon: '🇯🇵', title: 'Best Japanese Release / Version', desc: 'Rilisan berbahasa Jepang / JP Ver. dengan aktivitas streaming tertinggi.', items: jpItems },
      { num: 11, group: 'utama', type: 'single', icon: '✍️', title: 'Best Lyricism & Storytelling', desc: 'Judul lagu TREASURE terbaik beserta kredit penulis/komposer jika tersedia.', items: lyricSorted },
      { num: 12, group: 'utama', type: 'single', icon: '🎛️', title: 'Best Musical Arrangement / Production', desc: '50% Log Apresiasi + 30% Replay Value harian + 20% Digital Streaming.', items: arrangementSorted },
      { num: 13, group: 'utama', type: 'single', icon: '🎬', title: 'Best Official Video', desc: 'Video resmi bertipe MV atau Performance Video.', items: officialVids },
      { num: 14, group: 'utama', type: 'single', icon: '🩰', title: 'Best Choreography', desc: '60% performa video koreografi (DP/PV) + 40% rasio apresiasi Likes.', items: danceFormulaItems },
      { num: 15, group: 'utama', type: 'single', icon: '🎨', title: 'Best Era Concept', desc: 'Rata-rata performa + variasi format MV/PV/DP per era.', items: eraList.map(e => ({ ...e, score: e.conceptScore })).sort((a, b) => b.score - a.score) },
      { num: 16, group: 'utama', type: 'single', icon: '✨', title: 'Best Stage Styling & Outfit', desc: 'Siaran acara musik, award show, dan festival TV tahun aktif.', items: stylingStages },
      { num: 17, group: 'utama', type: 'single', isFansChoice: true, icon: '💖', title: "Fans' Choice of the Year (Teume's Pick)", desc: '90% Fan Voting (1 vote/hari via perangkat) + 10% Spotify Streams (fallback interaksi katalog saat sinkronisasi).', items: fansChoiceItems },
      { num: 18, group: 'utama', type: 'single', icon: '🎪', title: 'Best Festival Performance', desc: 'Events bertipe Festival (NOL, BOF, KCON, MyK Festa).', items: festStages },
      { num: 19, group: 'utama', type: 'single', icon: '🏛️', title: 'Best Award Show Stage', desc: 'Events bertipe Award Show & Gayo (MAMA, KGMA, TMA, SBS).', items: awardStages },
      { num: 20, group: 'utama', type: 'single', icon: '🎸', title: 'Best Live Band / Rock Arrangement Stage', desc: 'Aransemen Band, Rock Ver., Remix, atau Live.', items: bandStages },

      // 🌟 Bonsang / Top 5 (5)
      { num: 21, group: 'bonsang', type: 'top5', icon: '🌟', title: 'Digital Bonsang (Top 5)', desc: 'Top 5 lagu (MV+PV+DP digabung): 45% Digital · 20% Album · 20% Global · 15% SNS/Stage.', items: mainSongItems },
      { num: 22, group: 'bonsang', type: 'top5', icon: '🌟', title: 'Stage Bonsang (Top 5)', desc: '5 penampilan panggung terbaik tahun aktif.', items: stagesNorm },
      { num: 23, group: 'bonsang', type: 'top5', icon: '🌟', title: 'Official Videos of the Year (Top 5)', desc: '5 video resmi MV / PV dengan skor tertinggi.', items: officialVids },
      { num: 24, group: 'bonsang', type: 'top5', icon: '🌟', title: 'Choreography & Dance Moments (Top 5)', desc: 'Top 5 video koreografi (DP/PV): 60% performa + 40% rasio Likes.', items: danceFormulaItems },
      { num: 25, group: 'bonsang', type: 'top5', icon: '🌟', title: 'B-Side Tracks (Top 5)', desc: 'Top 5 B-Side: 100% Digital Streaming + Rasio Likes.', items: bSideItems },
    ];

    return { year: targetYear, isLocked2026, statusLabel, categories: categories.map(applyMatrixWeights) };
  }
  window.runAutoPWMA = runAutoPWMA;

  function openPwmaNomineesModal(cat) {
    const titleEl = document.getElementById('entityDetailTitle');
    const bodyEl = document.getElementById('entityDetailBody');
    const modal = document.getElementById('entityDetailModal');
    if (!titleEl || !bodyEl || !modal) return;
    titleEl.textContent = `#${String(cat.num).padStart(2, '0')} ${cat.title}`;
    const list = Array.isArray(cat.items) ? cat.items : [];
    bodyEl.innerHTML = `
      <div class="space-y-3 text-xs">
        <p class="text-slate-500 dark:text-slate-400">${cat.desc}</p>
        ${list.length ? `
          <div class="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            ${list.map((it, idx) => `
              <div class="flex items-center justify-between gap-3 p-3 rounded-xl border ${idx === 0 ? 'border-purple-500/50 bg-purple-500/10' : 'border-slate-200/70 dark:border-slate-800 bg-[#F5F6FA] dark:bg-[#0B0E1A]'}">
                <div class="min-w-0">
                  <div class="font-extrabold truncate">#${idx + 1} ${it.name}</div>
                  <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${it.statText || ''}</div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="font-mono font-extrabold text-purple-500 dark:text-purple-300">${fmtPwmaPts(it.score)}</span>
                  ${cat.isFansChoice
                    ? (it.lockedToday
                      ? `<span class="px-2 py-1 rounded-lg text-[10px] font-bold ${it.votedByMe ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}">${it.votedByMe ? '✅ Voted' : 'Terkunci'}</span>`
                      : `<button type="button" data-mfcvote="${it.id}" class="pwma-mfc-vote-btn px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-pink-600 hover:bg-pink-500 text-white">🗳️ Vote</button>`)
                    : ''}
                </div>
              </div>`).join('')}
          </div>
        ` : '<div class="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-slate-400">Belum ada kandidat tercatat untuk tahun ini.</div>'}
      </div>`;
    bodyEl.querySelectorAll('.pwma-mfc-vote-btn').forEach(b => {
      b.addEventListener('click', () => {
        if (castFansChoiceVote(b.dataset.mfcvote, window.__pwmaSelectedYear || 2026)) {
          const updated = runAutoPWMA(window.__pwmaSelectedYear || 2026).categories.find(x => x.num === 17);
          if (updated) openPwmaNomineesModal(updated);
        }
      });
    });
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function renderPwmaCategories(selectedGroup, selectedYear) {
    const grid = document.getElementById('pwmaCategoriesGrid');
    const yearBadge = document.getElementById('pwmaCatYearBadge');
    if (!grid) return;

    const grp = selectedGroup || window.__pwmaCatGroup || 'all';
    const yr = Number(selectedYear || window.__pwmaSelectedYear || 2026);
    window.__pwmaCatGroup = grp;
    if (yearBadge) yearBadge.textContent = String(yr);

    document.querySelectorAll('.pwma-cat-filter-btn').forEach(b => {
      const isAct = b.dataset.pwmagrp === grp;
      b.className = 'pwma-cat-filter-btn px-3 py-1.5 rounded-xl transition ' + (isAct ? 'pw-gradient text-white shadow-sm' : 'bg-[#F5F6FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-purple-400');
      if (!b.dataset.pwmaCatBound) {
        b.dataset.pwmaCatBound = '1';
        b.addEventListener('click', () => renderPwmaCategories(b.dataset.pwmagrp, window.__pwmaSelectedYear));
      }
    });

    const data = runAutoPWMA(yr);
    const filtered = grp === 'all' ? data.categories : data.categories.filter(c => c.group === grp);
    const badgeCls = data.year === 2026
      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
      : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';

    grid.innerHTML = filtered.map(cat => {
      const items = Array.isArray(cat.items) ? cat.items : [];
      const hasItems = items.length > 0;
      const top5 = hasItems ? items.slice(0, 5) : [];
      const winner = hasItems ? items[0] : null;
      const runnersUp = hasItems ? items.slice(1, 5) : [];
      const maxScore = hasItems ? Math.max(1, Number(winner.score || 1)) : 1;
      const leadIcon = cat.group === 'daesang' ? '👑' : '🏆';
      const barClr = cat.group === 'daesang' ? 'bg-amber-400' : (cat.group === 'bonsang' ? 'bg-emerald-400' : 'bg-purple-500');
      const remCount = Math.max(0, items.length - 5);
      const bottomLabel = cat.type === 'top5'
        ? (remCount > 0 ? `Lihat Nominasi Lainnya (#6–#${Math.min(10, items.length)})` : `Lihat Semua Nominasi (${items.length})`)
        : `Lihat Semua Nominasi (${items.length})`;

      return `
        <article class="rounded-2xl p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between gap-3 hover:border-purple-500/45 transition">
          <div class="space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">#${String(cat.num).padStart(2, '0')}</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-500 dark:text-sky-300 border border-sky-500/25">${items.length} Nominasi</span>
              </div>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${badgeCls}">${data.statusLabel}</span>
            </div>
            <div>
              <h3 class="text-sm font-extrabold leading-snug">${cat.icon} ${cat.title}</h3>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${cat.desc}</p>
            </div>
            ${!hasItems
              ? `<div class="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-[11px] text-slate-400 text-center">Menunggu data rilis / event ${data.year}</div>`
              : (cat.type === 'top5'
                ? `<div class="space-y-1.5 pt-1">
                    ${top5.map((it, i) => {
                      const wp = Math.max(8, Math.min(100, (Number(it.score || 0) / maxScore) * 100)).toFixed(1);
                      return `
                      <div class="px-2.5 py-2 rounded-xl bg-white dark:bg-[#121526] border border-emerald-500/25 space-y-1">
                        <div class="flex items-center justify-between gap-2 text-[11px]">
                          <div class="flex items-center gap-1.5 min-w-0">
                            <span class="font-mono font-extrabold text-emerald-400">#${i + 1}</span>
                            <span class="font-extrabold truncate">${it.name}</span>
                            <span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[9px] font-extrabold shrink-0">WINNER</span>
                          </div>
                          <span class="font-mono font-extrabold text-emerald-400 shrink-0">${fmtPwmaPts(it.score)}</span>
                        </div>
                        <div class="h-1 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div class="h-full rounded-full ${barClr}" style="width: ${wp}%;"></div>
                        </div>
                      </div>`;
                    }).join('')}
                  </div>`
                : `<div class="space-y-2">
                    <!-- Pemenang / Pemimpin #1 -->
                    <div class="p-3 rounded-xl bg-white dark:bg-[#121526] border border-purple-500/45 shadow-sm space-y-1.5">
                      <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-1.5 min-w-0">
                          <span class="text-sm shrink-0">${leadIcon}</span>
                          <span class="font-mono text-[10px] font-extrabold text-amber-400">#1</span>
                          <span class="text-xs font-extrabold truncate">${winner.name}</span>
                        </div>
                        <span class="font-mono text-xs font-extrabold text-purple-500 dark:text-purple-300 shrink-0">${fmtPwmaPts(winner.score)}</span>
                      </div>
                      <div class="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div class="h-full rounded-full ${barClr}" style="width: 100%;"></div>
                      </div>
                      <div class="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">${winner.statText || ''}</div>
                    </div>
                    <!-- Daftar Nominasi #2 - #5 -->
                    ${runnersUp.length ? `
                    <div class="space-y-1.5 pt-0.5">
                      ${runnersUp.map((it, idx) => {
                        const wp = Math.max(6, Math.min(100, (Number(it.score || 0) / maxScore) * 100)).toFixed(1);
                        return `
                        <div class="px-2.5 py-1.5 rounded-lg bg-white/75 dark:bg-[#121526]/75 border border-slate-200/60 dark:border-slate-800 space-y-1">
                          <div class="flex items-center justify-between gap-2 text-[11px]">
                            <span class="font-semibold text-slate-700 dark:text-slate-200 truncate"><span class="font-mono font-bold text-slate-400 mr-1.5">#${idx + 2}</span>${it.name}</span>
                            <span class="font-mono font-bold text-slate-500 dark:text-slate-300 shrink-0">${fmtPwmaPts(it.score)}</span>
                          </div>
                          <div class="h-1 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div class="h-full rounded-full bg-purple-400/70" style="width: ${wp}%;"></div>
                          </div>
                        </div>`;
                      }).join('')}
                    </div>` : ''}
                  </div>`)}
          </div>
          <button type="button" data-pwmacatnum="${cat.num}" class="pwma-open-nom-btn w-full py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/25 text-purple-500 dark:text-purple-300 text-[11px] font-bold transition">
            ${bottomLabel}
          </button>
        </article>`;
    }).join('');

    grid.querySelectorAll('.pwma-open-nom-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cNum = Number(btn.dataset.pwmacatnum);
        const found = data.categories.find(x => x.num === cNum);
        if (found) openPwmaNomineesModal(found);
      });
    });

    // ---- TABEL RINCIAN SKOR (ALA PREDIKSI AWARD DARK MODE) ----
    const tableWrap = document.getElementById('pwmaScoreboardWrap');
    const pillsEl = document.getElementById('pwmaScoreboardCatPills');
    const mountEl = document.getElementById('pwmaScoreboardTableMount');
    const viewMode = window.__pwmaViewMode || 'table';
    window.__pwmaViewMode = viewMode;

    document.querySelectorAll('.pwma-view-btn').forEach(vb => {
      const isAct = vb.dataset.pwmaview === viewMode;
      vb.className = 'pwma-view-btn px-3 py-1 rounded-lg transition ' + (isAct ? 'pw-gradient text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white');
      if (!vb.dataset.pwmaViewBound) {
        vb.dataset.pwmaViewBound = '1';
        vb.addEventListener('click', () => {
          window.__pwmaViewMode = vb.dataset.pwmaview;
          renderPwmaCategories(window.__pwmaCatGroup || 'all', window.__pwmaSelectedYear);
        });
      }
    });

    if (tableWrap) tableWrap.classList.toggle('hidden', viewMode !== 'table');
    grid.classList.toggle('hidden', viewMode !== 'grid');

    if (pillsEl && mountEl && viewMode === 'table') {
      let activeCatNum = Number(window.__pwmaActiveTableCat || (filtered[0] ? filtered[0].num : 1));
      if (!filtered.some(c => c.num === activeCatNum)) {
        activeCatNum = filtered[0] ? filtered[0].num : 1;
      }
      window.__pwmaActiveTableCat = activeCatNum;

      const renderGroupGrid = (heading, accentCls, list) => {
        if (!list.length) return '';
        return `
          <div class="space-y-2">
            <div class="text-[11px] font-extrabold uppercase tracking-wider ${accentCls}">${heading}</div>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              ${list.map(c => {
                const isSel = c.num === activeCatNum;
                const cleanTitle = c.title.replace(/\s*\(Top 5\)\s*/g, '').replace(/\s*\(Teume's Pick\)\s*/g, '');
                return `
                  <button type="button" data-ptcat="${c.num}" class="pwma-tcat-pill min-h-[46px] px-3 py-2 rounded-xl text-left border transition flex items-center ${isSel ? 'pw-gradient text-white border-transparent shadow-md' : 'bg-[#F5F6FA] dark:bg-[#0B0E1A] border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-purple-400'}">
                    <span class="line-clamp-2 text-xs font-medium leading-tight"><strong class="font-mono font-extrabold ${isSel ? 'text-white' : 'text-purple-400'} mr-1">#${String(c.num).padStart(2, '0')}</strong>${cleanTitle}</span>
                  </button>`;
              }).join('')}
            </div>
          </div>`;
      };
      const grpDaesang = filtered.filter(c => c.group === 'daesang');
      const grpUtama = filtered.filter(c => c.group === 'utama');
      const grpBonsang = filtered.filter(c => c.group === 'bonsang');
      pillsEl.innerHTML = [
        renderGroupGrid('👑 DAESANG (1 Pemenang)', 'text-amber-400', grpDaesang),
        renderGroupGrid('🏆 KATEGORI UTAMA (1 Pemenang)', 'text-sky-400', grpUtama),
        renderGroupGrid('🌟 BONSANG / TOP 5 (5 Pemenang Setara)', 'text-pink-400', grpBonsang),
      ].join('');

      const activeCat = filtered.find(c => c.num === activeCatNum) || filtered[0];
      const rows = activeCat && Array.isArray(activeCat.items) ? activeCat.items : [];
      const isFansChoiceTable = Boolean(activeCat && activeCat.isFansChoice);
      const isTrackTable = !isFansChoiceTable && rows.some(r => typeof r.vScore === 'number');
      const isStageTable = !isFansChoiceTable && !isTrackTable && rows.some(r => typeof r.setlistCount === 'number');

      const headerSub = activeCat.type === 'top5' ? 'Top 5 Pemenang Setara (Bonsang)' : 'Rincian Skor Otomatis • Pemimpin #1';
      let theadCols = '';
      let tbodyRows = '';

      const w = (activeCat && activeCat.weights) || (activeCat && PWMA_MATRIX_WEIGHTS[activeCat.num]) || { digital: 50, album: 0, global: 20, stage: 15, sns: 15, fanVote: 0 };
      const showViewsCol = rows.some(r => Number(r.views || 0) > 0);
      const showStageMetaCol = !showViewsCol && rows.some(r => Number(r.setlistCount || 0) > 0);
      const activeCols = [];
      const cNum = activeCat ? Number(activeCat.num) : 1;
      const digSrcLabel = [9, 10, 17, 25].includes(cNum) ? 'Spotify' : ([13, 14, 16, 23, 24].includes(cNum) ? 'YouTube' : 'YT &amp; SP');
      if (w.digital > 0) activeCols.push({ key: 'mDigital', label: 'DIGITAL SONG', sub: `${digSrcLabel} · ${w.digital}%`, cls: 'text-sky-400', max: w.digital });
      if (w.album > 0) activeCols.push({ key: 'mAlbum', label: 'ALBUM &amp; ERA', sub: `${w.album}%`, cls: 'text-emerald-400', max: w.album });
      if (w.global > 0) activeCols.push({ key: 'mGlobal', label: 'GLOBAL REACH', sub: `${w.global}%`, cls: 'text-amber-400', max: w.global });
      if (w.stage > 0) activeCols.push({ key: 'mStage', label: 'STAGE IMPACT', sub: `${w.stage}%`, cls: 'text-rose-400', max: w.stage });
      if (w.sns > 0) activeCols.push({ key: 'mSns', label: 'SNS', sub: `${w.sns}%`, cls: 'text-purple-400', max: w.sns });
      if (w.fanVote > 0) activeCols.push({ key: 'mFanVote', label: 'FAN VOTING', sub: `${w.fanVote}%`, cls: 'text-pink-400', max: w.fanVote });

      if (!rows.length) {
        theadCols = `<th class="py-2.5 px-3">RANK</th><th class="py-2.5 px-3">NOMINEE</th><th class="py-2.5 px-3 text-right">FINAL SCORE</th>`;
        tbodyRows = `<tr><td colspan="3" class="py-8 px-4 text-center text-xs text-slate-400">Belum ada kandidat tercatat untuk kategori ini pada tahun ${data.year}.</td></tr>`;
      } else {
        theadCols = `
          <th class="py-2.5 px-3 text-center w-14">RANK</th>
          <th class="py-2.5 px-3">NOMINEE</th>
          ${isFansChoiceTable ? `<th class="py-2.5 px-3 text-right">FANDOM VOTES</th>` : (showViewsCol ? `<th class="py-2.5 px-3 text-right">CUMULATIVE STREAMS</th>` : (showStageMetaCol ? `<th class="py-2.5 px-3 text-right">SETLIST &amp; CLIPS</th>` : ''))}
          ${activeCols.map(c => `<th class="py-2.5 px-3 text-right">${c.label}<br><span class="text-[9px] font-normal opacity-80">(${c.sub})</span></th>`).join('')}
          <th class="py-2.5 px-3 text-right">FINAL SCORE<br><span class="text-[9px] font-normal opacity-80">(Maks. 100)</span></th>
          ${isFansChoiceTable ? `<th class="py-2.5 px-3 text-center">VOTE</th>` : ''}`;

        tbodyRows = rows.map((r, i) => {
          const isWin = activeCat.type === 'top5' ? i < 5 : i === 0;
          const rankCellCls = i === 0
            ? (isFansChoiceTable ? 'bg-pink-500 text-white font-extrabold' : 'bg-emerald-500 text-slate-950 font-extrabold')
            : (isWin ? 'bg-purple-500/20 text-purple-300 font-extrabold' : 'text-slate-400 font-bold');
          const midCell = isFansChoiceTable
            ? `<td class="py-2.5 px-3 text-right font-mono text-xs font-bold text-slate-700 dark:text-slate-200">${r.votes} Votes<div class="text-[9px] text-slate-400">${Number(r.votePct || 0).toFixed(1).replace('.', ',')}%</div></td>`
            : (showViewsCol
              ? `<td class="py-2.5 px-3 text-right font-mono text-xs">${Number(r.views || 0).toLocaleString('id-ID')}</td>`
              : (showStageMetaCol
                ? `<td class="py-2.5 px-3 text-right font-mono text-xs">${r.setlistCount || 0} lagu · ${r.clipCount || 0} klip</td>`
                : ''));
          const btnHtml = isFansChoiceTable
            ? `<td class="py-2.5 px-3 text-center">${r.lockedToday
                ? `<button type="button" disabled class="px-2.5 py-1 rounded-lg text-[10px] font-bold ${r.votedByMe ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/35' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'} cursor-not-allowed whitespace-nowrap">${r.votedByMe ? '✅ Sudah Vote Hari Ini' : 'Terkunci'}</button>`
                : `<button type="button" data-fcvote="${r.id}" class="pwma-fc-vote-btn px-3 py-1 rounded-lg text-[10px] font-extrabold bg-pink-600 hover:bg-pink-500 text-white transition whitespace-nowrap">🗳️ Vote</button>`}</td>`
            : '';
          return `
            <tr class="border-t border-slate-200/70 dark:border-slate-800/80 hover:bg-purple-500/5 transition">
              <td class="py-2.5 px-2 text-center font-mono text-xs ${rankCellCls}">${i + 1}</td>
              <td class="py-2.5 px-3">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="font-extrabold text-xs sm:text-sm truncate">${r.name}</span>
                  ${isWin ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold ${isFansChoiceTable ? 'bg-pink-500/15 text-pink-400' : (i === 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-purple-500/15 text-purple-300')} shrink-0">${activeCat.type === 'top5' ? 'WINNER' : '#1'}</span>` : ''}
                </div>
                <div class="text-[10px] text-slate-400 truncate">${r.venue || r.type || ''} ${r.statText ? '· ' + r.statText : ''}</div>
              </td>
              ${midCell}
              ${activeCols.map(c => `<td class="py-2.5 px-3 text-right font-mono text-xs font-semibold ${c.cls}">${Number(r[c.key] || 0).toFixed(2).replace('.', ',')}</td>`).join('')}
              <td class="py-2.5 px-3 text-right font-mono text-xs sm:text-sm font-extrabold ${isWin ? (isFansChoiceTable ? 'text-pink-400' : 'text-emerald-400') : 'text-purple-400'}">${Math.min(100, Number(r.score || 0)).toFixed(2).replace('.', ',')}</td>
              ${btnHtml}
            </tr>`;
        }).join('');
      }

      mountEl.innerHTML = `
        <div class="px-4 py-3 pw-gradient text-white flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-white/80">PWMA ${data.year} · #${String(activeCat.num).padStart(2, '0')} · ${headerSub}</div>
            <h3 class="text-sm sm:text-base font-extrabold">${activeCat.icon} ${activeCat.title}</h3>
          </div>
          <div class="flex items-center gap-2 text-[10px] font-extrabold">
            <span class="px-2.5 py-1 rounded-full bg-white/15 border border-white/25">${rows.length} Nominasi</span>
            <span class="px-2.5 py-1 rounded-full bg-slate-950/35 border border-white/20">${data.statusLabel}</span>
          </div>
        </div>
        <div class="overflow-x-auto bg-white dark:bg-[#0B0E1A]">
          <table class="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr class="bg-slate-100 dark:bg-[#161B33] text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-300 font-extrabold">
                ${theadCols}
              </tr>
            </thead>
            <tbody>${tbodyRows}</tbody>
          </table>
        </div>
        <div class="px-4 py-2.5 bg-purple-500/10 border-t border-purple-500/25 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span class="font-bold text-purple-600 dark:text-purple-300">${isFansChoiceTable ? "Kriteria Khusus #17: 90% Fan Voting (1 suara/hari/perangkat) + 10% Spotify Streams (fallback katalog)" : "Dihitung 100% otomatis berdasarkan 5 Komponen Metrik Resmi PWMA (YT & Spotify) di atas sesuai fokus masing-masing kategori."}</span>
          <span class="text-slate-500 dark:text-slate-400 font-semibold">100% Otomatis · Tanpa Voting Manual · @treasure</span>
        </div>
      `;

      mountEl.querySelectorAll('.pwma-fc-vote-btn').forEach(vb => {
        vb.addEventListener('click', () => castFansChoiceVote(vb.dataset.fcvote, data.year));
      });
      pillsEl.querySelectorAll('.pwma-tcat-pill').forEach(pBtn => {
        pBtn.addEventListener('click', () => {
          window.__pwmaActiveTableCat = Number(pBtn.dataset.ptcat);
          renderPwmaCategories(window.__pwmaCatGroup || 'all', window.__pwmaSelectedYear);
        });
      });
    }
  }
  window.renderPwmaCategories = renderPwmaCategories;

  renderPwmaSummaryCard(2026);
  renderPwmaCategories('all', 2026);

  function renderPwmaMembersTab() {
    const activeGrid = document.getElementById('pwmaMembersActiveGrid');
    const formerGrid = document.getElementById('pwmaMembersFormerGrid');
    if (!activeGrid) return;

    const members = (typeof TREASURE_MEMBERS !== 'undefined' && Array.isArray(TREASURE_MEMBERS)) ? TREASURE_MEMBERS : [];
    const former = (typeof TREASURE_FORMER_MEMBERS !== 'undefined' && Array.isArray(TREASURE_FORMER_MEMBERS)) ? TREASURE_FORMER_MEMBERS : [];

    activeGrid.innerHTML = members.map((m, idx) => {
      const cd = typeof getBirthdayCountdownText === 'function' ? getBirthdayCountdownText(m.bMonth, m.bDay) : '';
      const badgeCls = m.badge === 'Hiatus 2026'
        ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
        : (m.badge === 'Ketua 2026' || m.badge === 'Wakil Ketua'
          ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
          : 'bg-purple-500/15 text-purple-600 dark:text-purple-300');
      return `
        <button type="button" data-pwmamemidx="${idx}" class="pwma-mem-card-btn text-left cursor-pointer p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 hover:border-purple-400 transition flex flex-col justify-between gap-2.5">
          <div class="flex items-start justify-between gap-2">
            <span class="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-xl shrink-0">${m.emoji || m.name.slice(0, 2).toUpperCase()}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeCls}">${m.badge}</span>
          </div>
          <div>
            <div class="font-extrabold text-sm">${m.name}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">${m.full}</div>
          </div>
          <div class="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] space-y-0.5">
            <div class="font-semibold text-slate-700 dark:text-slate-200">${m.role}</div>
            <div class="text-slate-500 dark:text-slate-400">🎂 ${m.born}</div>
            ${cd ? `<div class="text-[10px] font-bold text-purple-500 dark:text-purple-300 pt-0.5">${cd}</div>` : ''}
          </div>
        </button>`;
    }).join('');

    activeGrid.querySelectorAll('.pwma-mem-card-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof openMemberDetailModal === 'function') openMemberDetailModal(Number(btn.dataset.pwmamemidx));
      });
    });

    if (formerGrid) {
      formerGrid.innerHTML = former.map(m => {
        const cd = typeof getBirthdayCountdownText === 'function' ? getBirthdayCountdownText(m.bMonth, m.bDay) : '';
        return `
          <div class="text-left p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/40 border border-dashed border-slate-300 dark:border-slate-700 flex flex-col justify-between gap-2.5 opacity-85">
            <div class="flex items-start justify-between gap-2">
              <span class="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xl shrink-0">${m.emoji || '💎'}</span>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">${m.badge}</span>
            </div>
            <div>
              <div class="font-extrabold text-sm text-slate-700 dark:text-slate-200">${m.name}</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">${m.full}</div>
            </div>
            <div class="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] space-y-0.5">
              <div class="font-semibold text-slate-600 dark:text-slate-300">${m.role}</div>
              <div class="text-slate-500 dark:text-slate-400">🎂 ${m.born}</div>
              ${cd ? `<div class="text-[10px] font-bold text-slate-400 pt-0.5">${cd}</div>` : ''}
            </div>
          </div>`;
      }).join('');
    }
    // Sync banner Views & Subs immediately from live-stats.json / PULSEWAVE_LIVE_STATS
    const live = window.PULSEWAVE_LIVE_STATS || {};
    const yt = live.youtube || {};
    const vBadge = document.getElementById('arsipLiveViewsBadge');
    const sBadge = document.getElementById('arsipLiveSubsBadge');
    const fallbackViews = 4351851291;
    const fallbackSubs = 8090000;
    const useV = Number(yt.totalViews || fallbackViews);
    const useS = Number(yt.subscribers || fallbackSubs);
    if (vBadge) {
      vBadge.textContent = 'YouTube: ' + (useV / 1e9).toFixed(2).replace('.', ',') + 'B / ' + useV.toLocaleString('id-ID') + ' views';
      vBadge.title = useV.toLocaleString('id-ID') + ' total tayangan resmi @treasure';
    }
    if (sBadge) {
      sBadge.textContent = 'Subs: ' + (useS / 1e6).toFixed(2).replace('.', ',') + ' jt';
      sBadge.title = useS.toLocaleString('id-ID') + ' pelanggan resmi @treasure';
    }
  }
  window.renderPwmaMembersTab = renderPwmaMembersTab;

  function renderPwmaFamilyTreeTab() {
    const grid = document.getElementById('pwmaFamilyTreeGrid');
    if (!grid) return;

    const gens = [
      {
        gen: 'Gen 2 (2006–2009)',
        groups: [
          { name: 'BIGBANG', year: '19 Agu 2006', note: 'Pelopor hip-hop & panggung stadion global YG Entertainment.', active: false },
          { name: '2NE1', year: '17 Mei 2009', note: 'Ikon girl group generasi ke-2 dengan ciri khas pop/hip-hop.', active: false },
        ],
      },
      {
        gen: 'Gen 3 (2014–2016)',
        groups: [
          { name: 'AKMU', year: '7 Apr 2014', note: 'Duo penulis lagu & vokal orisinal YG Entertainment.', active: false },
          { name: 'WINNER', year: '17 Agu 2014', note: 'Boy group dengan warna musik pop-rock & self-produced.', active: false },
          { name: 'iKON', year: '15 Sep 2015', note: 'Boy group hip-hop dengan energi panggung khas YG.', active: false },
          { name: 'BLACKPINK', year: '8 Agu 2016', note: 'Girl group global pemecah rekor YouTube & panggung festival.', active: false },
        ],
      },
      {
        gen: 'Gen 4 (2020)',
        groups: [
          { name: 'TREASURE', year: '7 Agu 2020', note: '10 Member Aktif Era 2026 (12 Riwayat Debut 2020) • Artis aktif penuh di PulseWave.', active: true },
        ],
      },
      {
        gen: 'Gen 5 (2023–2024)',
        groups: [
          { name: 'BABYMONSTER', year: '27 Nov 2023 / 1 Apr 2024', note: 'Adik seagensi terbaru YG Entertainment generasi ke-5.', active: false },
        ],
      },
    ];

    grid.innerHTML = gens.map(g => `
      <div class="p-4 rounded-2xl bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div class="text-xs font-extrabold uppercase tracking-wider text-purple-400">${g.gen}</div>
        <div class="space-y-2">
          ${g.groups.map(gr => `
            <div class="p-3.5 rounded-xl border ${gr.active ? 'border-purple-500 bg-purple-500/10 shadow-sm' : 'border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900'} flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="font-extrabold text-sm">${gr.active ? '💎 ' : ''}${gr.name} <span class="text-[11px] font-normal text-slate-400">(${gr.year})</span></div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">${gr.note}</div>
              </div>
              ${gr.active
                ? '<span class="px-2.5 py-1 rounded-lg pw-gradient text-white text-[10px] font-extrabold shrink-0">FOKUS UTAMA</span>'
                : '<span class="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold shrink-0">Informatif</span>'}
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }
  window.renderPwmaFamilyTreeTab = renderPwmaFamilyTreeTab;

  renderPwmaMembersTab();
  renderPwmaFamilyTreeTab();

  // Sub-Tab Switcher: PWMA
  document.querySelectorAll('.pwma-subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.pwmatab;
      document.querySelectorAll('.pwma-subtab-btn').forEach(b => {
        const isAct = b.dataset.pwmatab === target;
        b.className = 'pwma-subtab-btn px-4 py-2 rounded-xl text-xs transition ' + (isAct ? 'font-extrabold pw-gradient text-white shadow-sm' : 'font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10');
      });
      document.querySelectorAll('.pwma-tab-panel').forEach(panel => {
        panel.classList.toggle('hidden', panel.id !== `pwmaTabPanel-${target}`);
      });
    });
  });

  // Sub-Tab Switcher: Katalog (Mount existing full Discography, Line Distribution, & untouched Fanchant modules inline)
  const KATALOG_KEY_MAP = {
    discography: 'discography',
    linedist: 'lineDistribution',
    fanchant: 'fanchant',
  };
  const mountedKatalogTabs = new Set();
  function mountKatalogTab(tabKey) {
    const panel = document.getElementById(`katalogTabPanel-${tabKey}`);
    const featureKey = KATALOG_KEY_MAP[tabKey];
    if (!panel || !featureKey || mountedKatalogTabs.has(tabKey)) return;
    if (typeof openFandomCardPage === 'function') {
      try {
        openFandomCardPage(featureKey, panel);
        mountedKatalogTabs.add(tabKey);
      } catch (err) {
        panel.innerHTML = `<div class="rounded-2xl p-6 bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">Gagal memuat tab ${tabKey}: ${err.message}</div>`;
      }
    }
  }
  mountKatalogTab('discography');
  mountKatalogTab('linedist');
  mountKatalogTab('fanchant');
  window.__mountKatalogTab = mountKatalogTab;


  document.querySelectorAll('.katalog-subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.kattab;
      document.querySelectorAll('.katalog-subtab-btn').forEach(b => {
        const isAct = b.dataset.kattab === target;
        b.className = 'katalog-subtab-btn px-4 py-2 rounded-xl text-xs transition ' + (isAct ? 'font-extrabold pw-gradient text-white shadow-sm' : 'font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10');
      });
      document.querySelectorAll('.katalog-tab-panel').forEach(panel => {
        panel.classList.toggle('hidden', panel.id !== `katalogTabPanel-${target}`);
      });
      mountKatalogTab(target);
    });
  });

  renderReleaseArchive();
  renderAwardsAndStages();
  renderStageFestivalGrid();
  renderSchedule();
  renderTourMap();
  document.querySelectorAll('.tour-region-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.tourRegion = btn.dataset.region;
      document.querySelectorAll('.tour-region-btn').forEach(b => {
        const active = b.dataset.region === state.tourRegion;
        b.className = active
          ? 'tour-region-btn px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 shadow-sm'
          : 'tour-region-btn px-2.5 py-1 rounded-lg text-slate-500';
      });
      renderTourMap();
    });
  });
  renderMemberCards();
  initFandomSixFeatures();
  renderArtistUnlockVote();

  // =========================================================================
  // KOTAK SARAN & REQUEST FITUR PULSEWAVE (DUAL MODE: WEB3FORMS + FALLBACK)
  // Ganti `web3formsKey` dengan Access Key gratis dari https://web3forms.com/
  // dan `contactEmail` dengan email tujuanmu untuk tombol Kirim via Email.
  // =========================================================================
  window.PULSEWAVE_FEEDBACK_CONFIG = window.PULSEWAVE_FEEDBACK_CONFIG || {
    web3formsKey: '025d2211-1ac4-4b7d-ae8a-5cd916004ce7',
    contactEmail: 'vivobiru070120@gmail.com',
    cooldownSec: 30,
  };

  (function initFeedbackModal() {
    const modal = document.getElementById('feedbackModal');
    const openHdr = document.getElementById('feedbackBtn');
    const openFtr = document.getElementById('feedbackFooterBtn');
    const closeBtn = document.getElementById('closeFeedbackModal');
    const form = document.getElementById('feedbackForm');
    const nameInput = document.getElementById('fbNameInput');
    const msgInput = document.getElementById('fbMessageInput');
    const charCount = document.getElementById('fbCharCount');
    const notice = document.getElementById('fbStatusNotice');
    const submitBtn = document.getElementById('fbSubmitBtn');
    const copyBtn = document.getElementById('fbCopyBtn');
    const mailBtn = document.getElementById('fbMailBtn');
    const starLabel = document.getElementById('fbStarLabel');
    if (!modal || !form) return;

    let selectedCat = '✨ Request Fitur Baru';
    let selectedRating = 0;

    const showNotice = (text, tone) => {
      if (!notice) return;
      notice.textContent = text;
      notice.className = 'p-3 rounded-xl text-[11px] font-semibold ' + (
        tone === 'ok'
          ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
          : tone === 'warn'
            ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
      );
    };

    const openModal = () => modal.classList.remove('hidden');
    const closeModal = () => modal.classList.add('hidden');
    if (openHdr) openHdr.addEventListener('click', openModal);
    if (openFtr) openFtr.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    modal.querySelectorAll('.fb-cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedCat = btn.dataset.fbCat || selectedCat;
        modal.querySelectorAll('.fb-cat-pill').forEach(b => {
          const active = b === btn;
          b.className = 'fb-cat-pill px-3 py-1.5 rounded-full font-semibold border transition ' + (
            active
              ? 'border-purple-500 bg-purple-500/15 text-purple-600 dark:text-purple-300'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-400'
          );
        });
      });
    });

    modal.querySelectorAll('.fb-star-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedRating = Number(btn.dataset.star || 0);
        modal.querySelectorAll('.fb-star-btn').forEach(b => {
          const active = Number(b.dataset.star || 0) <= selectedRating;
          b.classList.toggle('opacity-100', active);
          b.classList.toggle('opacity-35', !active);
        });
        if (starLabel) starLabel.textContent = selectedRating ? `${selectedRating} / 5 Bintang` : 'Belum dinilai';
      });
    });

    if (msgInput && charCount) {
      msgInput.addEventListener('input', () => {
        const len = msgInput.value.trim().length;
        charCount.textContent = `${len} karakter (min. 10)`;
        charCount.className = 'text-[10px] font-mono ' + (len >= 10 ? 'text-emerald-500' : 'text-slate-400');
      });
    }

    const buildFormattedText = () => {
      const sender = (nameInput && nameInput.value.trim()) || 'Anonim (Pengunjung PulseWave)';
      const msg = (msgInput && msgInput.value.trim()) || '';
      const ratingTxt = selectedRating ? `${'⭐'.repeat(selectedRating)} (${selectedRating}/5)` : 'Tidak dinilai';
      return [
        `[Kotak Saran PulseWave]`,
        `Kategori: ${selectedCat}`,
        `Pengirim: ${sender}`,
        `Rating: ${ratingTxt}`,
        `Pesan:`,
        msg,
      ].join('\n');
    };

    const checkCooldown = () => {
      const cfg = window.PULSEWAVE_FEEDBACK_CONFIG || {};
      const cd = Number(cfg.cooldownSec || 30) * 1000;
      const lastTs = Number(localStorage.getItem('pw_fb_last_ts') || 0);
      const waitMs = cd - (Date.now() - lastTs);
      if (waitMs > 0) {
        const sec = Math.ceil(waitMs / 1000);
        showNotice(`Tunggu ${sec} detik lagi sebelum mengirim saran berikutnya (anti-spam).`, 'warn');
        return false;
      }
      return true;
    };

    const validateMsg = () => {
      const msg = (msgInput && msgInput.value.trim()) || '';
      if (msg.length < 10) {
        showNotice('Pesan minimal 10 karakter agar saranmu bisa dipahami dengan jelas.', 'err');
        if (msgInput) msgInput.focus();
        return false;
      }
      return true;
    };

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (!validateMsg()) return;
        const text = buildFormattedText();
        const done = () => {
          showNotice('Format saran berhasil disalin! Tempel ke DM/X/Email developer.', 'ok');
          if (typeof showToast === 'function') showToast('Format saran berhasil disalin!');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta);
            done();
          });
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(ta);
          done();
        }
      });
    }

    if (mailBtn) {
      mailBtn.addEventListener('click', () => {
        if (!validateMsg()) return;
        const cfg = window.PULSEWAVE_FEEDBACK_CONFIG || {};
        const to = String(cfg.contactEmail || '').trim();
        const subj = encodeURIComponent(`[PulseWave] ${selectedCat}`);
        const body = encodeURIComponent(buildFormattedText());
        window.location.href = `mailto:${to}?subject=${subj}&body=${body}`;
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateMsg()) return;
      if (!checkCooldown()) return;

      const cfg = window.PULSEWAVE_FEEDBACK_CONFIG || {};
      const key = String(cfg.web3formsKey || '').trim();
      if (!key || key === 'ACCESS_KEY') {
        showNotice('Pengiriman otomatis belum diaktifkan (Access Key Web3Forms belum diisi). Silakan gunakan tombol "Salin Format Saran" atau "Kirim via Email" di bawah!', 'warn');
        return;
      }

      const origTxt = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '⏳ Mengirim saran...';
      }
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: key,
            subject: `[PulseWave Feedback] ${selectedCat}`,
            from_name: (nameInput && nameInput.value.trim()) || 'Pengunjung PulseWave',
            kategori: selectedCat,
            rating: selectedRating ? `${selectedRating}/5` : 'Tidak dinilai',
            message: msgInput.value.trim(),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          localStorage.setItem('pw_fb_last_ts', String(Date.now()));
          showNotice('Terima kasih! Saranmu sudah terkirim ke tim PulseWave 💎', 'ok');
          if (typeof showToast === 'function') showToast('Terima kasih! Saranmu sudah terkirim ke tim PulseWave 💎');
          form.reset();
          selectedRating = 0;
          if (starLabel) starLabel.textContent = 'Belum dinilai';
          if (charCount) { charCount.textContent = '0 karakter (min. 10)'; charCount.className = 'text-[10px] font-mono text-slate-400'; }
          modal.querySelectorAll('.fb-star-btn').forEach(b => { b.classList.remove('opacity-100'); b.classList.add('opacity-35'); });
        } else {
          showNotice('Gagal mengirim otomatis. Gunakan tombol "Salin Format Saran" atau "Kirim via Email" sebagai cadangan.', 'err');
        }
      } catch (err) {
        showNotice('Koneksi terputus. Gunakan tombol "Salin Format Saran" atau "Kirim via Email" sebagai cadangan.', 'err');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origTxt || '🚀 Kirim Saran Sekarang';
        }
      }
    });
  })();

  const openVoteHome = document.getElementById('openVoteArtistFromHome');
  if (openVoteHome) openVoteHome.addEventListener('click', openRoadmapModal);
  document.addEventListener('click', (e) => {
    if (e.target.closest('#openVoteArtistFromHome')) {
      e.preventDefault();
      openRoadmapModal();
    }
  });
  const voteSearchInp = document.getElementById('artistVoteSearchInput');
  if (voteSearchInp) {
    voteSearchInp.addEventListener('input', renderArtistUnlockVote);
    voteSearchInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submitNewArtistProposal(); }
    });
  }
  const voteAddBtn = document.getElementById('artistVoteAddBtn');
  if (voteAddBtn) voteAddBtn.addEventListener('click', submitNewArtistProposal);
  const voteResetBtn = document.getElementById('artistVoteResetBtn');
  if (voteResetBtn) {
    voteResetBtn.addEventListener('click', () => {
      safeSet('pw_artist_vote_picks', '[]');
      if (window.KPULSE_SUPABASE) {
        const sb = window.KPULSE_SUPABASE.state;
        (sb.userArtistPicks || []).forEach(id => {
          sb.artistVoteCounts[id] = Math.max(0, (sb.artistVoteCounts[id] || 1) - 1);
        });
        sb.userArtistPicks = [];
        window.KPULSE_SUPABASE.resetMyArtistVotes();
      }
      renderArtistUnlockVote();
      showToast('Pilihan vote artis kamu direset.');
    });
  }
  applyTheme(state.theme);
  setPage('beranda');

  if (window.lucide && window.lucide.createIcons) {
    window.lucide.createIcons();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  init();
  requestAnimationFrame(() => {
    if (state.page === 'beranda') renderLiveChart();
  });
  setTimeout(() => {
    if (state.page === 'beranda') renderLiveChart();
  }, 180);
  if (window.KPULSE_SUPABASE) {
    void 0;
  }
});
// v2.6.1: Unified Single-Dropdown 4-Platform Charts Renderer (YouTube, Spotify, Melon, TikTok)
const CHARTS_PLATFORM_DATA = {
  spotify: {
    name: 'Spotify',
    icon: '🎵',
    accentBorder: 'border-emerald-500/40',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/15',
    stroke: '#10B981',
    fill: 'rgba(16,185,129,0.16)',
    subtitle: 'Data referensi estimasi katalog Spotify TREASURE (hingga integrasi live Spotify API diaktifkan).',
    kpis: [
      { label: 'Total Streams Katalog', value: '2,48B+', sub: 'Seluruh rilis 2019–2026' },
      { label: 'Monthly Listeners', value: '4,85 jt', sub: 'Pendengar bulanan global' },
      { label: 'Followers Spotify', value: '4,12 jt', sub: 'Akun resmi TREASURE' },
      { label: 'Total Lagu Katalog', value: '51 Tracks', sub: 'Single, Mini & Full Album' },
    ],
    chartTitle: '📈 Grafik Tren Streaming — Spotify (Daily Streams)',
    chartUnit: 'jt streams/hari',
    series: {
      '7H':  { labels: ['17 Des','18 Des','19 Des','20 Des','21 Des','22 Des','23 Des'], values: [2.38, 2.41, 2.46, 2.52, 2.49, 2.55, 2.61] },
      '30H': { labels: ['25 Nov','30 Nov','05 Des','10 Des','15 Des','20 Des','23 Des'], values: [2.12, 2.18, 2.25, 2.31, 2.39, 2.48, 2.61] },
      '90H': { labels: ['25 Sep','10 Okt','25 Okt','09 Nov','24 Nov','09 Des','23 Des'], values: [1.85, 1.94, 2.08, 2.19, 2.27, 2.42, 2.61] },
      '1T':  { labels: ['Jan','Mar','Mei','Jul','Sep','Nov','Des'], values: [1.62, 1.88, 2.15, 2.04, 2.29, 2.44, 2.61] },
    },
    tableTitle: '📊 Papan Peringkat Lagu & Prediksi Milestone Spotify',
    headers: ['#', 'Lagu', 'Rilis', 'Daily Streams', 'Tren 7H', 'Total Streams', 'Popularity', 'Estimasi Milestone'],
    rows: [
      [1, 'DARARI', '2022', '+142.800', '+3,2%', '418.500.000', '74/100', 'Target 500M'],
      [2, 'JIKJIN', '2022', '+68.400', '+1,8%', '246.200.000', '66/100', 'Target 250M'],
      [3, 'BONA BONA', '2023', '+54.100', '+2,1%', '168.900.000', '65/100', 'Target 200M'],
      [4, 'HELLO', '2022', '+41.900', '+1,4%', '154.300.000', '62/100', 'Target 200M'],
      [5, 'BOY', '2020', '+32.500', '+0,9%', '148.700.000', '59/100', 'Target 150M'],
      [6, 'I LOVE YOU', '2020', '+31.200', '+1,1%', '142.100.000', '58/100', 'Target 150M'],
      [7, 'KING KONG', '2024', '+76.300', '+3,5%', '112.400.000', '68/100', 'Target 150M'],
      [8, 'B.O.M.B', '2023', '+64.500', '+2,8%', '108.600.000', '67/100', 'Target 150M'],
      [9, 'YELLOW', '2025', '+95.400', '+4,6%', '84.200.000', '71/100', 'Target 100M'],
      [10, 'PARADISE', '2025', '+112.600', '+5,2%', '71.800.000', '73/100', 'Target 100M'],
      [11, 'SHOCK', '2026', '+185.200', '+9,4%', '48.900.000', '79/100', 'Target 50M'],
      [12, 'IF I', '2026', '+158.900', '+7,8%', '39.400.000', '76/100', 'Target 50M'],
    ],
    regionTitle: '🌍 Peringkat & Distribusi Streaming per Negara (Spotify)',
    regions: [
      { name: 'Indonesia', pct: 24.5, flag: '🇮🇩' },
      { name: 'Jepang', pct: 21.2, flag: '🇯🇵' },
      { name: 'Filipina', pct: 13.8, flag: '🇵🇭' },
      { name: 'Thailand', pct: 11.4, flag: '🇹🇭' },
      { name: 'Amerika Serikat', pct: 8.9, flag: '🇺🇸' },
      { name: 'Korea Selatan', pct: 7.6, flag: '🇰🇷' },
      { name: 'Malaysia', pct: 6.4, flag: '🇲🇾' },
      { name: 'Taiwan', pct: 6.2, flag: '🇹🇼' },
    ],
  },
  melon: {
    name: 'Melon',
    icon: '🍈',
    accentBorder: 'border-lime-500/40',
    accentText: 'text-lime-400',
    accentBg: 'bg-lime-500/15',
    stroke: '#84CC16',
    fill: 'rgba(132,204,22,0.16)',
    subtitle: 'Ringkasan performa domestik Korea Selatan (referensi estimasi katalog Melon).',
    kpis: [
      { label: 'Total Akumulasi Streams', value: '312,4 jt+', sub: 'Akumulasi katalog Melon' },
      { label: 'Total Unique Listeners', value: '14,8 jt+', sub: 'Pendengar unik (ULs)' },
      { label: 'Followers / Fan Channel', value: '98.400+', sub: 'Channel resmi Melon' },
      { label: 'Lagu > 10M Streams', value: '9 Lagu', sub: 'Sertifikasi katalog domestik' },
    ],
    chartTitle: '📈 Grafik Tren Aktivitas — Melon (Daily ULs & Streams)',
    chartUnit: 'rb ULs/hari',
    series: {
      '7H':  { labels: ['17 Des','18 Des','19 Des','20 Des','21 Des','22 Des','23 Des'], values: [42.1, 43.4, 44.8, 46.2, 45.5, 47.0, 48.3] },
      '30H': { labels: ['25 Nov','30 Nov','05 Des','10 Des','15 Des','20 Des','23 Des'], values: [37.6, 38.9, 40.2, 41.5, 43.0, 45.4, 48.3] },
      '90H': { labels: ['25 Sep','10 Okt','25 Okt','09 Nov','24 Nov','09 Des','23 Des'], values: [31.2, 33.8, 36.1, 38.4, 40.8, 44.2, 48.3] },
      '1T':  { labels: ['Jan','Mar','Mei','Jul','Sep','Nov','Des'], values: [28.5, 34.0, 39.2, 36.8, 41.4, 44.9, 48.3] },
    },
    tableTitle: '🏆 Papan Peringkat Lagu & Sertifikasi Melon',
    headers: ['#', 'Lagu', 'Rilis', 'Daily ULs', 'Peak Chart', 'Total Streams', 'Hearts (♥)', 'Status Milestone'],
    rows: [
      [1, 'JIKJIN', '2022', '+18.400', '#19 HOT100 / #54 TOP100', '48.600.000', '64.200', '40M+ Tercapai'],
      [2, 'DARARI', '2022', '+16.900', '#24 HOT100 / #68 TOP100', '44.900.000', '71.800', '40M+ Tercapai'],
      [3, 'HELLO', '2022', '+11.200', '#31 HOT100', '31.200.000', '45.900', '30M+ Tercapai'],
      [4, 'BOY', '2020', '+8.900', '#42 Realtime', '26.800.000', '52.100', '20M+ Tercapai'],
      [5, 'I LOVE YOU', '2020', '+8.400', '#38 Realtime', '24.500.000', '46.400', '20M+ Tercapai'],
      [6, 'BONA BONA', '2023', '+9.600', '#18 HOT100', '22.900.000', '38.700', '20M+ Tercapai'],
      [7, 'YELLOW', '2025', '+14.100', '#14 HOT100', '19.400.000', '41.200', 'Target 20M'],
      [8, 'KING KONG', '2024', '+12.300', '#21 HOT100', '17.800.000', '34.600', 'Target 20M'],
      [9, 'PARADISE', '2025', '+15.800', '#12 HOT100', '15.200.000', '37.900', 'Target 20M'],
      [10, 'SHOCK', '2026', '+24.600', '#11 HOT100', '11.600.000', '33.400', 'Target 15M'],
    ],
    regionTitle: '👥 Distribusi Demografi Pendengar Melon (Korea Selatan)',
    regions: [
      { name: 'Wanita', pct: 78, flag: '👩' },
      { name: 'Pria', pct: 22, flag: '👨' },
      { name: 'Usia 20-an', pct: 46, flag: '🎧' },
      { name: 'Usia 10-an', pct: 34, flag: '✨' },
      { name: 'Usia 30-an', pct: 14, flag: '🎵' },
      { name: 'Usia 40+', pct: 6, flag: '💿' },
    ],
  },
  tiktok: {
    name: 'TikTok',
    icon: '🎬',
    accentBorder: 'border-cyan-500/40',
    accentText: 'text-cyan-300',
    accentBg: 'bg-cyan-500/15',
    stroke: '#06B6D4',
    fill: 'rgba(6,182,212,0.16)',
    subtitle: 'Akun resmi @yg_treasure_tiktok — metrik viralitas sound & tagar (est. katalog).',
    kpis: [
      { label: 'Pengikut Resmi', value: '8,7M+', sub: '@yg_treasure_tiktok' },
      { label: 'Total Likes Akun', value: '345M+', sub: 'Akumulasi likes video' },
      { label: 'Video Pakai Sound', value: '6,8M+ video', sub: 'Total sound katalog' },
      { label: 'Views Tagar #TREASURE', value: '18,4B+', sub: 'Tayangan tagar global' },
    ],
    chartTitle: '📈 Grafik Tren Viralitas — TikTok (Daily Sound Creations)',
    chartUnit: 'rb video/hari',
    series: {
      '7H':  { labels: ['17 Des','18 Des','19 Des','20 Des','21 Des','22 Des','23 Des'], values: [8.4, 8.9, 9.2, 9.8, 10.1, 10.6, 11.1] },
      '30H': { labels: ['25 Nov','30 Nov','05 Des','10 Des','15 Des','20 Des','23 Des'], values: [7.1, 7.6, 8.0, 8.7, 9.3, 10.2, 11.1] },
      '90H': { labels: ['25 Sep','10 Okt','25 Okt','09 Nov','24 Nov','09 Des','23 Des'], values: [5.9, 6.4, 7.0, 7.5, 8.4, 9.7, 11.1] },
      '1T':  { labels: ['Jan','Mar','Mei','Jul','Sep','Nov','Des'], values: [4.8, 5.6, 6.9, 6.5, 7.8, 9.4, 11.1] },
    },
    tableTitle: '🔥 Papan Peringkat Lagu Viral & Sound TikTok',
    headers: ['#', 'Lagu / Official Sound', 'Rilis', 'Video / Hari', 'Tren 7H', 'Total Video Sound', 'Views Tagar', 'Target Milestone'],
    rows: [
      [1, 'DARARI (Official & Sped Up Sound)', '2022', '+1.850', '+2,4%', '2.450.000 video', '3,8B+', 'Target 2,5M video'],
      [2, 'JIKJIN', '2022', '+620', '+1,1%', '1.120.000 video', '1,6B+', 'Target 1,2M video'],
      [3, 'B.O.M.B (Kaboom ver.)', '2023', '+940', '+3,1%', '840.000 video', '940M+', 'Target 1M video'],
      [4, 'KING KONG', '2024', '+780', '+2,8%', '625.000 video', '780M+', 'Target 750K video'],
      [5, 'YELLOW', '2025', '+1.120', '+4,5%', '510.000 video', '610M+', 'Target 600K video'],
      [6, 'PARADISE', '2025', '+1.340', '+5,6%', '435.000 video', '520M+', 'Target 500K video'],
      [7, 'SHOCK', '2026', '+2.150', '+11,2%', '395.000 video', '470M+', 'Target 500K video'],
      [8, 'HELLO', '2022', '+410', '+0,8%', '360.000 video', '580M+', 'Target 400K video'],
      [9, 'IF I', '2026', '+1.920', '+9,8%', '285.000 video', '340M+', 'Target 300K video'],
    ],
    regionTitle: '🌍 Distribusi Negara Viralitas TikTok',
    regions: [
      { name: 'Indonesia', pct: 28.4, flag: '🇮🇩' },
      { name: 'Filipina', pct: 16.2, flag: '🇵🇭' },
      { name: 'Thailand', pct: 13.5, flag: '🇹🇭' },
      { name: 'Vietnam', pct: 10.8, flag: '🇻🇳' },
      { name: 'Malaysia', pct: 9.4, flag: '🇲🇾' },
      { name: 'Amerika Serikat', pct: 8.1, flag: '🇺🇸' },
      { name: 'Jepang', pct: 7.4, flag: '🇯🇵' },
      { name: 'Brasil', pct: 6.2, flag: '🇧🇷' },
    ],
  },
};

function renderChartsPlatformSvg(seriesObj, stroke, fill, unit) {
  const labels = seriesObj.labels;
  const values = seriesObj.values;
  const w = 720, h = 210, padL = 42, padR = 18, padT = 18, padB = 34;
  const minV = Math.min(...values) * 0.9;
  const maxV = Math.max(...values) * 1.06;
  const range = (maxV - minV) || 1;
  const pts = values.map((v, i) => {
    const x = padL + (i / (values.length - 1)) * (w - padL - padR);
    const y = padT + (1 - (v - minV) / range) * (h - padT - padB);
    return [x, y, v, labels[i]];
  });
  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const areaD = `${lineD} L${pts[pts.length - 1][0].toFixed(1)},${(h - padB).toFixed(1)} L${pts[0][0].toFixed(1)},${(h - padB).toFixed(1)} Z`;
  const grid = [0, 0.5, 1].map(t => {
    const gy = padT + t * (h - padT - padB);
    const gv = (maxV - t * range).toFixed(1);
    return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${w - padR}" y2="${gy.toFixed(1)}" stroke="rgba(148,163,184,0.16)" stroke-dasharray="4 4"/>
            <text x="${padL - 8}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" fill="#94a3b8" font-size="10">${gv}</text>`;
  }).join('');
  const dots = pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="${stroke}" stroke="#0f172a" stroke-width="1.5"/>`).join('');
  const xLabels = pts.map(p => `<text x="${p[0].toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="#94a3b8" font-size="10">${p[3]}</text>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="w-full h-auto" role="img" aria-label="Grafik tren ${unit}">
    ${grid}
    <path d="${areaD}" fill="${fill}"/>
    <path d="${lineD}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${dots}
    ${xLabels}
  </svg>`;
}


// v2.6.2: Spotify Interactive Area Chart (100% Parity with YouTube Trend Engine)
let _spotifyTrendChartInstance = null;
function buildSpotifyHistoricalSeries(range, year) {
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const startDate = new Date(2020, 7, 7); // 7 Agu 2020
  const endDate = new Date(2026, 11, 23); // 23 Des 2026

  // Release spike dates (YYYY-MM-DD -> [amplitude, decayDays])
  const releaseEvents = [
    ['2020-08-07', 820000, 18], // BOY debut
    ['2020-09-18', 680000, 16], // I LOVE YOU
    ['2020-11-06', 540000, 14], // MMM
    ['2021-01-11', 640000, 16], // MY TREASURE
    ['2022-02-15', 1650000, 35], // JIKJIN / DARARI
    ['2022-03-10', 1200000, 40], // DARARI viral surge
    ['2022-10-04', 920000, 22], // HELLO
    ['2023-07-28', 1180000, 28], // REBOOT / BONA BONA
    ['2023-10-20', 840000, 24], // B.O.M.B
    ['2024-05-28', 860000, 22], // KING KONG
    ['2024-12-05', 790000, 20], // LAST NIGHT
    ['2025-03-07', 960000, 25], // YELLOW
    ['2025-09-01', 1050000, 26], // PARADISE
    ['2026-04-10', 1320000, 30], // SHOCK
    ['2026-10-16', 1140000, 28], // IF I
  ].map(([iso, amp, decay]) => {
    const [y, m, d] = iso.split('-').map(Number);
    return { t: new Date(y, m - 1, d).getTime(), amp, decay };
  });

  function calcDaily(dt) {
    const t = dt.getTime();
    const daysSinceDebut = Math.max(0, Math.floor((t - startDate.getTime()) / 86400000));
    const baseline = 720000 + Math.min(1450000, daysSinceDebut * 620);
    let boost = 0;
    for (const ev of releaseEvents) {
      const diff = (t - ev.t) / 86400000;
      if (diff >= 0 && diff < ev.decay * 3) {
        boost += ev.amp * Math.exp(-diff / ev.decay);
      }
    }
    const wave = Math.sin(daysSinceDebut * 0.42) * 58000 + Math.cos(daysSinceDebut * 0.13) * 42000;
    const wknd = (dt.getDay() === 0 || dt.getDay() === 6) ? 65000 : 0;
    return Math.max(450000, Math.round(baseline + boost + wave + wknd));
  }

  function fmtDate(dt) {
    return `${dt.getDate()} ${months[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  if (range === '1d') {
    const labels = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00 WIB`);
    const values = labels.map((_, h) => Math.round(96000 + Math.sin((h - 6) / 3.8) * 31000 + (h >= 18 && h <= 22 ? 24000 : 0)));
    return { labels, values, period: '📅 Periode: 23 Des 2026 (24 Jam)', gran: '• Detail: Per Jam' };
  }

  const allDates = [];
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    allDates.push(new Date(d));
  }

  if (range === '1w') {
    const slice = allDates.slice(-7);
    return { labels: slice.map(fmtDate), values: slice.map(calcDaily), period: '📅 Periode: 17 Des – 23 Des 2026', gran: '• Detail: Per Hari (7 Hari)' };
  }
  if (range === '1m') {
    const slice = allDates.slice(-30);
    return { labels: slice.map(fmtDate), values: slice.map(calcDaily), period: '📅 Periode: 24 Nov – 23 Des 2026', gran: '• Detail: Per Hari (30 Hari)' };
  }
  if (range === '6m') {
    const slice = allDates.slice(-183);
    return { labels: slice.map(fmtDate), values: slice.map(calcDaily), period: '📅 Periode: Jun 2026 – Des 2026', gran: '• Detail: Per Hari (6 Bulan)' };
  }
  if (range === '1y') {
    const slice = allDates.slice(-365);
    return { labels: slice.map(fmtDate), values: slice.map(calcDaily), period: '📅 Periode: 24 Des 2025 – 23 Des 2026', gran: '• Detail: Per Hari (365 Hari)' };
  }
  if (range === 'year') {
    const yr = Number(year) || 2026;
    const slice = allDates.filter(d => d.getFullYear() === yr);
    return {
      labels: slice.map(fmtDate),
      values: slice.map(calcDaily),
      period: yr === 2020 ? '📅 Periode: 7 Agu 2020 – 31 Des 2020' : `📅 Periode: 1 Jan ${yr} – ${yr === 2026 ? '23 Des 2026' : `31 Des ${yr}`}`,
      gran: `• Detail: Per Hari (${slice.length} Hari · Kalender ${yr})`
    };
  }
  return {
    labels: allDates.map(fmtDate),
    values: allDates.map(calcDaily),
    period: `📅 Periode: 7 Agu 2020 – 23 Des 2026 (${allDates.length.toLocaleString('id-ID')} hari)`,
    gran: '• Detail: Per Hari (Sejak Debut)'
  };
}

function mountSpotifyInteractiveChart(range = 'all', year = '2026') {
  const canvas = document.getElementById('spotifyTrendCanvas');
  if (!canvas || typeof Chart === 'undefined') return;
  const ds = buildSpotifyHistoricalSeries(range, year);
  const pBadge = document.getElementById('spotifyTrendPeriodBadge');
  const gBadge = document.getElementById('spotifyTrendGranularityBadge');
  if (pBadge) pBadge.textContent = ds.period;
  if (gBadge) gBadge.textContent = ds.gran;

  const yearWrap = document.getElementById('spotifyTrendYearWrap');
  if (yearWrap) yearWrap.classList.toggle('opacity-40', range !== 'year');

  if (_spotifyTrendChartInstance) {
    _spotifyTrendChartInstance.destroy();
    _spotifyTrendChartInstance = null;
  }
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, 'rgba(16, 185, 129, 0.35)');
  grad.addColorStop(1, 'rgba(16, 185, 129, 0.02)');

  _spotifyTrendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ds.labels,
      datasets: [{
        label: 'Spotify (Streams per Hari)',
        data: ds.values,
        borderColor: '#10B981',
        backgroundColor: grad,
        fill: true,
        tension: 0.34,
        borderWidth: 1.8,
        pointRadius: ds.labels.length > 100 ? 0 : 3,
        pointHoverRadius: 6,
        pointBackgroundColor: '#10B981',
        pointBorderColor: '#0B0E1A',
        pointBorderWidth: 1.5,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(11,14,26,0.95)',
          borderColor: 'rgba(16,185,129,0.5)',
          borderWidth: 1,
          titleColor: '#6EE7B7',
          bodyColor: '#F8FAFC',
          padding: 10,
          callbacks: {
            label: (c) => ` Spotify (Streams per Hari): ${Number(c.parsed.y).toLocaleString('id-ID')}`
          }
        }
      },
      scales: {
        x: { ticks: { color: '#94a3b8', font: { size: 10 }, maxRotation: 35, autoSkip: true }, grid: { color: 'rgba(148,163,184,0.08)' } },
        y: {
          ticks: {
            color: '#94a3b8',
            font: { size: 10 },
            callback: (v) => v >= 1e6 ? `${(v / 1e6).toFixed(1)} jt` : `${Math.round(v / 1e3)} rb`
          },
          grid: { color: 'rgba(148,163,184,0.12)' }
        }
      }
    }
  });
}


const SPOTIFY_MILESTONE_ROWS_V2 = [
  { rank: 1, title: 'DARARI', badge: 'Viral Hit', badgeCls: 'bg-amber-500/15 text-amber-400 border-amber-500/30', release: '15 Feb 2022', daily: 142800, delta: 12450, pct: 9.5, total: 418500000, target: 500000000, targetLabel: 'Target 500M' },
  { rank: 2, title: 'JIKJIN', badge: 'Title Track', badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', release: '15 Feb 2022', daily: 68400, delta: 1890, pct: 2.8, total: 246200000, target: 250000000, targetLabel: 'Target 250M' },
  { rank: 3, title: 'BONA BONA', badge: 'Title Track', badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', release: '28 Jul 2023', daily: 54100, delta: 2410, pct: 4.7, total: 168900000, target: 200000000, targetLabel: 'Target 200M' },
  { rank: 4, title: 'HELLO', badge: 'Title Track', badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', release: '04 Okt 2022', daily: 41900, delta: -820, pct: -1.9, total: 154300000, target: 200000000, targetLabel: 'Target 200M' },
  { rank: 5, title: 'BOY', badge: 'Title Track', badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', release: '07 Agu 2020', daily: 32500, delta: -410, pct: -1.2, total: 148700000, target: 150000000, targetLabel: 'Target 150M' },
  { rank: 6, title: 'I LOVE YOU', badge: 'Title Track', badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', release: '18 Sep 2020', daily: 31200, delta: 640, pct: 2.1, total: 142100000, target: 150000000, targetLabel: 'Target 150M' },
  { rank: 7, title: 'KING KONG', badge: 'Title Track', badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', release: '28 Mei 2024', daily: 76300, delta: 4120, pct: 5.7, total: 112400000, target: 150000000, targetLabel: 'Target 150M' },
  { rank: 8, title: 'B.O.M.B', badge: 'Viral Hit', badgeCls: 'bg-amber-500/15 text-amber-400 border-amber-500/30', release: '20 Okt 2023', daily: 64500, delta: 2980, pct: 4.8, total: 108600000, target: 150000000, targetLabel: 'Target 150M' },
  { rank: 9, title: 'YELLOW', badge: 'Title Track', badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', release: '07 Mar 2025', daily: 95400, delta: 6820, pct: 7.7, total: 84200000, target: 100000000, targetLabel: 'Target 100M' },
  { rank: 10, title: 'PARADISE', badge: 'Title Track', badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', release: '01 Sep 2025', daily: 112600, delta: 8940, pct: 8.6, total: 71800000, target: 100000000, targetLabel: 'Target 100M' },
  { rank: 11, title: 'SHOCK', badge: 'Title Track', badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', release: '10 Apr 2026', daily: 185200, delta: 19450, pct: 11.7, total: 48900000, target: 50000000, targetLabel: 'Target 50M' },
  { rank: 12, title: 'IF I', badge: 'B-Side', badgeCls: 'bg-sky-500/15 text-sky-400 border-sky-500/30', release: '16 Okt 2026', daily: 158900, delta: 14210, pct: 9.8, total: 39400000, target: 50000000, targetLabel: 'Target 50M' },
];

function renderSpotify8ColTable() {
  const head = ['#', 'Lagu', 'Rilis', 'Daily Stream', 'Perubahan', 'Perubahan (%)', 'Total Stream', 'Milestone']
    .map((h, i) => `<th class="py-2.5 px-2.5 whitespace-nowrap ${i >= 3 && i <= 6 ? 'text-right' : ''}">${h}</th>`).join('');
  const body = SPOTIFY_MILESTONE_ROWS_V2.map(r => {
    const medal = r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : r.rank === 3 ? '🥉' : r.rank;
    const isUp = r.delta >= 0;
    const deltaStr = `${isUp ? '+' : ''}${r.delta.toLocaleString('id-ID')}`;
    const pctStr = `${isUp ? '▲ +' : '▼ '}${r.pct.toFixed(1).replace('.', ',')}%`;
    const colorCls = isUp ? 'text-emerald-400' : 'text-rose-400';
    const pctBar = Math.min(100, (r.total / r.target) * 100);
    const daysLeft = Math.max(1, Math.ceil((r.target - r.total) / Math.max(1, r.daily)));
    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
        <td class="py-2.5 px-2.5 font-extrabold text-center whitespace-nowrap">${medal}</td>
        <td class="py-2.5 px-2.5 font-sans whitespace-nowrap">
          <div class="flex items-center gap-2">
            <span class="font-extrabold text-slate-900 dark:text-white">${r.title}</span>
            <span class="px-1.5 py-0.5 rounded text-[9px] font-bold border ${r.badgeCls}">${r.badge}</span>
          </div>
        </td>
        <td class="py-2.5 px-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">${r.release}</td>
        <td class="py-2.5 px-2.5 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">${r.daily.toLocaleString('id-ID')}</td>
        <td class="py-2.5 px-2.5 text-right font-bold ${colorCls} whitespace-nowrap">${deltaStr}</td>
        <td class="py-2.5 px-2.5 text-right font-bold ${colorCls} whitespace-nowrap">${pctStr}</td>
        <td class="py-2.5 px-2.5 text-right font-extrabold text-emerald-400 whitespace-nowrap">${r.total.toLocaleString('id-ID')}</td>
        <td class="py-2.5 px-2.5 min-w-[180px]">
          <div class="flex items-center justify-between text-[10px] mb-1">
            <span class="font-bold text-slate-300">${r.targetLabel} · ${pctBar.toFixed(1).replace('.', ',')}%</span>
            <span class="text-slate-400">(~${daysLeft.toLocaleString('id-ID')} hari)</span>
          </div>
          <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div class="h-full rounded-full bg-emerald-500" style="width:${pctBar.toFixed(1)}%"></div>
          </div>
        </td>
      </tr>`;
  }).join('');
  return `
    <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-emerald-500/25 shadow-sm space-y-4">
      <h3 class="text-base sm:text-lg font-extrabold text-emerald-400">📊 Papan Peringkat Lagu &amp; Prediksi Milestone (Spotify)</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="text-[10px] uppercase text-slate-400 border-b border-slate-200 dark:border-slate-800">${head}</tr>
          </thead>
          <tbody class="divide-y divide-slate-200/60 dark:divide-slate-800/70 font-mono">${body}</tbody>
        </table>
      </div>
    </section>`;
}


// v2.6.4: Spotify Yearly Discography & Top Releases (2020–2026)
const SPOTIFY_YEARLY_ARCHIVE = {
  '2026': {
    tracks: 5,
    totalStreams: '142.800.000',
    releases: [
      { title: 'SHOCK', album: 'SHOCK (Single)', date: '10 Apr 2026', daily: '+185.200', total: '48.900.000' },
      { title: 'IF I', album: 'SHOCK (Single)', date: '16 Okt 2026', daily: '+158.900', total: '39.400.000' },
      { title: 'ZOOM ZOOM', album: 'LOVE PULSE', date: '10 Apr 2026', daily: '+62.400', total: '24.600.000' },
      { title: 'NALLY-NA (난리나)', album: 'LOVE PULSE', date: '16 Okt 2026', daily: '+48.100', total: '17.200.000' },
      { title: 'DANGER', album: 'LOVE PULSE', date: '16 Okt 2026', daily: '+35.800', total: '12.700.000' },
    ]
  },
  '2025': {
    tracks: 8,
    totalStreams: '286.400.000',
    releases: [
      { title: 'YELLOW', album: 'PLEASURE', date: '07 Mar 2025', daily: '+95.400', total: '84.200.000' },
      { title: 'PARADISE', album: 'PLEASURE', date: '01 Sep 2025', daily: '+112.600', total: '71.800.000' },
      { title: 'EVERYTHING', album: 'PLEASURE', date: '07 Mar 2025', daily: '+38.200', total: '31.500.000' },
      { title: 'NOW FOREVER', album: 'PLEASURE', date: '01 Sep 2025', daily: '+34.700', total: '28.900.000' },
      { title: 'BETTER THAN ME', album: 'PLEASURE', date: '01 Sep 2025', daily: '+29.100', total: '24.300.000' },
      { title: 'SARURU (사르르)', album: 'PLEASURE', date: '07 Mar 2025', daily: '+26.400', total: '21.100.000' },
      { title: 'WHATEVER, WHENEVER', album: 'PLEASURE', date: '07 Mar 2025', daily: '+18.900', total: '14.200.000' },
      { title: 'LAST NIGHT (Special)', album: 'PLEASURE', date: '01 Sep 2025', daily: '+14.600', total: '10.400.000' },
    ]
  },
  '2024': {
    tracks: 3,
    totalStreams: '198.600.000',
    releases: [
      { title: 'KING KONG', album: 'KING KONG (Single)', date: '28 Mei 2024', daily: '+76.300', total: '112.400.000' },
      { title: 'LAST NIGHT', album: 'LAST NIGHT (Single)', date: '05 Des 2024', daily: '+48.900', total: '54.800.000' },
      { title: 'LET IT BURN', album: 'Japanese Single', date: '03 Jul 2024', daily: '+22.100', total: '31.400.000' },
    ]
  },
  '2023': {
    tracks: 12,
    totalStreams: '482.300.000',
    releases: [
      { title: 'BONA BONA', album: 'REBOOT', date: '28 Jul 2023', daily: '+54.100', total: '168.900.000' },
      { title: 'B.O.M.B', album: 'REBOOT', date: '20 Okt 2023', daily: '+64.500', total: '108.600.000' },
      { title: 'MOVE (T5)', album: 'REBOOT (T5 Unit)', date: '28 Jun 2023', daily: '+24.800', total: '52.400.000' },
      { title: 'I WANT YOUR LOVE', album: 'REBOOT', date: '28 Jul 2023', daily: '+18.200', total: '38.700.000' },
      { title: 'RUN', album: 'REBOOT', date: '28 Jul 2023', daily: '+14.600', total: '29.300.000' },
      { title: 'G.O.A.T', album: 'REBOOT (Rap Unit)', date: '28 Jul 2023', daily: '+11.400', total: '24.800.000' },
    ]
  },
  '2022': {
    tracks: 11,
    totalStreams: '954.200.000',
    releases: [
      { title: 'DARARI (다라리)', album: 'THE SECOND STEP: CH.1', date: '15 Feb 2022', daily: '+142.800', total: '418.500.000' },
      { title: 'JIKJIN (직진)', album: 'THE SECOND STEP: CH.1', date: '15 Feb 2022', daily: '+68.400', total: '246.200.000' },
      { title: 'HELLO', album: 'THE SECOND STEP: CH.2', date: '04 Okt 2022', daily: '+41.900', total: '154.300.000' },
      { title: 'VOLKNO', album: 'THE SECOND STEP: CH.2', date: '04 Okt 2022', daily: '+14.200', total: '39.600.000' },
      { title: 'U', album: 'THE SECOND STEP: CH.1', date: '15 Feb 2022', daily: '+12.800', total: '36.400.000' },
      { title: 'THANK YOU (고마워)', album: 'THE SECOND STEP: CH.2', date: '04 Okt 2022', daily: '+11.900', total: '31.200.000' },
    ]
  },
  '2021': {
    tracks: 4,
    totalStreams: '148.900.000',
    releases: [
      { title: 'MY TREASURE', album: 'THE FIRST STEP: TREASURE EFFECT', date: '11 Jan 2021', daily: '+19.400', total: '84.600.000' },
      { title: 'SLOWMOTION', album: 'THE FIRST STEP: TREASURE EFFECT', date: '11 Jan 2021', daily: '+9.800', total: '28.900.000' },
      { title: 'BE WITH ME (나랑 있자)', album: 'THE FIRST STEP: TREASURE EFFECT', date: '11 Jan 2021', daily: '+8.200', total: '22.400.000' },
      { title: 'EVERYDAY', album: 'Fan Song', date: '07 Agu 2021', daily: '+5.100', total: '13.000.000' },
    ]
  },
  '2020': {
    tracks: 8,
    totalStreams: '412.500.000',
    releases: [
      { title: 'BOY', album: 'THE FIRST STEP: CH.1', date: '07 Agu 2020', daily: '+32.500', total: '148.700.000' },
      { title: 'I LOVE YOU (사랑해)', album: 'THE FIRST STEP: CH.2', date: '18 Sep 2020', daily: '+31.200', total: '142.100.000' },
      { title: 'MMM (음)', album: 'THE FIRST STEP: CH.3', date: '06 Nov 2020', daily: '+16.400', total: '64.200.000' },
      { title: 'ORANGE (오렌지)', album: 'THE FIRST STEP: CH.3', date: '06 Nov 2020', daily: '+9.600', total: '29.800.000' },
      { title: 'GOING CRAZY (미쳐가네)', album: 'YG Treasure Box', date: '07 Agu 2020', daily: '+8.100', total: '27.700.000' },
    ]
  },
};

function renderSpotifyYearlySection(selectedYear = '2026') {
  const years = ['2026', '2025', '2024', '2023', '2022', '2021', '2020'];
  const yr = SPOTIFY_YEARLY_ARCHIVE[selectedYear] ? selectedYear : '2026';
  const cur = SPOTIFY_YEARLY_ARCHIVE[yr];

  const cardsHtml = years.map(y => {
    const info = SPOTIFY_YEARLY_ARCHIVE[y];
    const act = y === yr;
    return `
      <button type="button" data-sp-year-card="${y}" class="text-left rounded-2xl p-3 border transition ${act ? 'bg-emerald-500/15 border-emerald-500/60 ring-1 ring-emerald-500/40' : 'bg-slate-50 dark:bg-[#0B0E1A] border-slate-200/70 dark:border-slate-800 hover:border-emerald-500/40'}">
        <div class="text-xs font-extrabold ${act ? 'text-emerald-400' : 'text-slate-700 dark:text-slate-200'}">${y}</div>
        <div class="text-[10px] text-slate-400 mt-0.5">${info.tracks} Lagu Rilis</div>
        <div class="text-[11px] font-bold text-emerald-400 mt-1">${info.totalStreams}</div>
      </button>`;
  }).join('');

  const optionsHtml = years.map(y => `<option value="${y}" ${y === yr ? 'selected' : ''}>Tahun ${y}</option>`).join('');
  const rowsHtml = cur.releases.map((r, i) => `
    <tr class="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
      <td class="py-2.5 px-2.5 font-extrabold text-slate-400">${i + 1}</td>
      <td class="py-2.5 px-2.5 font-sans">
        <div class="font-bold text-slate-900 dark:text-white">${r.title}</div>
        <div class="text-[10px] text-slate-400">${r.album}</div>
      </td>
      <td class="py-2.5 px-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">${r.date}</td>
      <td class="py-2.5 px-2.5 text-right font-bold text-emerald-400 whitespace-nowrap">${r.daily}</td>
      <td class="py-2.5 px-2.5 text-right font-extrabold text-slate-900 dark:text-white whitespace-nowrap">${r.total}</td>
    </tr>`).join('');

  return `
    <section id="spotifyYearlySection" class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-emerald-500/25 shadow-sm space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-base sm:text-lg font-extrabold text-emerald-400">🗂️ Diskografi &amp; Rilis per Tahun (2020–2026) — Spotify</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Jumlah lagu &amp; total akumulasi streams Spotify per tahun rilis.</p>
        </div>
        <select id="spotifyYearlySelect" aria-label="Pilih Tahun Rilis Spotify" class="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-slate-100 dark:bg-slate-900 border border-emerald-500/40 text-slate-900 dark:text-white focus:outline-none">
          ${optionsHtml}
        </select>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">${cardsHtml}</div>
      <div class="pt-2 space-y-3">
        <h4 class="text-sm font-extrabold text-slate-800 dark:text-white">📌 Top Rilisan Spotify Tahun ${yr}</h4>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="text-[10px] uppercase text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th class="py-2 px-2.5">#</th>
                <th class="py-2 px-2.5">Judul Lagu / Album</th>
                <th class="py-2 px-2.5">Rilis</th>
                <th class="py-2 px-2.5 text-right">Daily Streams</th>
                <th class="py-2 px-2.5 text-right">Total Streams Spotify</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200/60 dark:divide-slate-800/70 font-mono">${rowsHtml}</tbody>
            <tfoot>
              <tr class="bg-emerald-500/10 border-t-2 border-emerald-500/40 font-mono">
                <td colspan="3" class="py-3 px-2.5 font-sans font-extrabold text-emerald-400">TOTAL STREAMS TAHUN ${yr}</td>
                <td class="py-3 px-2.5 text-right font-extrabold text-emerald-400 whitespace-nowrap">+${cur.releases.reduce((s, r) => s + Number(String(r.daily).replace(/[^0-9]/g, '')), 0).toLocaleString('id-ID')}</td>
                <td class="py-3 px-2.5 text-right font-extrabold text-emerald-300 whitespace-nowrap">${cur.releases.reduce((s, r) => s + Number(String(r.total).replace(/[^0-9]/g, '')), 0).toLocaleString('id-ID')}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>`;
}


// v2.6.5: Spotify Regional Leaderboard & Interactive Country Detail Panel (YouTube Parity)
const SPOTIFY_REGIONS_V2 = {
  all: {
    totalCatalog: 2480000000,
    countries: [
      { id: 'global', rank: 0, code: 'GL', flag: '🌍', name: 'Global', tag: 'Akumulasi Dunia', pct: 100.0, color: '#10B981', desc: 'Akumulasi seluruh pasar Spotify global dari 51 lagu katalog TREASURE sejak debut 2020.', url: 'https://charts.spotify.com/charts/view/regional-global-daily/latest', btn: '🎵 Cek Spotify Charts Global', top: [['DARARI','418.500.000'],['JIKJIN','246.200.000'],['BONA BONA','168.900.000'],['HELLO','154.300.000']] },
      { id: 'id', rank: 1, code: 'ID', flag: '🇮🇩', name: 'Indonesia', tag: 'Pasar #1', pct: 24.5, color: '#10B981', desc: 'Kontributor streaming Spotify terbesar secara global dengan loyalitas harian tinggi di lagu viral & title track.', url: 'https://charts.spotify.com/charts/view/regional-id-daily/latest', btn: '🎵 Cek Spotify Charts Indonesia', top: [['DARARI','108.400.000'],['JIKJIN','58.200.000'],['HELLO','41.900.000'],['BONA BONA','39.600.000']] },
      { id: 'jp', rank: 2, code: 'JP', flag: '🇯🇵', name: 'Jepang', tag: 'Pasar #2', pct: 21.2, color: '#14B8A6', desc: 'Didorong tur dome, rilis Jepang, serta konsumsi album katalog secara konsisten.', url: 'https://charts.spotify.com/charts/view/regional-jp-daily/latest', btn: '🎵 Cek Spotify Charts Jepang', top: [['JIKJIN','52.400.000'],['BONA BONA','44.100.000'],['DARARI','42.800.000'],['YELLOW','31.500.000']] },
      { id: 'ph', rank: 3, code: 'PH', flag: '🇵🇭', name: 'Filipina', tag: 'Pasar #3', pct: 13.8, color: '#3B82F6', desc: 'Pertumbuhan pesat pada lagu-lagu viral TikTok dan title track era 2022–2026.', url: 'https://charts.spotify.com/charts/view/regional-ph-daily/latest', btn: '🎵 Cek Spotify Charts Filipina', top: [['DARARI','61.200.000'],['JIKJIN','33.800.000'],['B.O.M.B','24.500.000'],['PARADISE','18.900.000']] },
      { id: 'th', rank: 4, code: 'TH', flag: '🇹🇭', name: 'Thailand', tag: 'Pasar #4', pct: 11.4, color: '#8B5CF6', desc: 'Basis penggemar kuat di Asia Tenggara dengan rekor streaming debut tinggi setiap comeback.', url: 'https://charts.spotify.com/charts/view/regional-th-daily/latest', btn: '🎵 Cek Spotify Charts Thailand', top: [['DARARI','49.800.000'],['BONA BONA','29.100.000'],['JIKJIN','27.600.000'],['KING KONG','19.400.000']] },
      { id: 'us', rank: 5, code: 'US', flag: '🇺🇸', name: 'Amerika Serikat', tag: 'Pasar #5', pct: 8.9, color: '#F59E0B', desc: 'Jangkauan pendengar global yang diperkuat oleh playlist editorial K-Pop Spotify.', url: 'https://charts.spotify.com/charts/view/regional-us-daily/latest', btn: '🎵 Cek Spotify Charts Amerika Serikat', top: [['DARARI','44.200.000'],['JIKJIN','24.900.000'],['KING KONG','16.800.000'],['SHOCK','11.400.000']] },
      { id: 'kr', rank: 6, code: 'KR', flag: '🇰🇷', name: 'Korea Selatan', tag: 'Domestik', pct: 7.6, color: '#F43F5E', desc: 'Basis pendengar domestik yang terus meningkat seiring penetrasi Spotify di Korea Selatan.', url: 'https://charts.spotify.com/charts/view/regional-kr-daily/latest', btn: '🎵 Cek Spotify Charts Korea Selatan', top: [['JIKJIN','22.100.000'],['SHOCK','14.900.000'],['YELLOW','13.200.000'],['PARADISE','11.800.000']] },
      { id: 'my', rank: 7, code: 'MY', flag: '🇲🇾', name: 'Malaysia', tag: 'Pasar #7', pct: 6.4, color: '#06B6D4', desc: 'Pendengar aktif lintas generasi dengan retensi tinggi pada katalog b-side & title track.', url: 'https://charts.spotify.com/charts/view/regional-my-daily/latest', btn: '🎵 Cek Spotify Charts Malaysia', top: [['DARARI','29.400.000'],['HELLO','18.200.000'],['JIKJIN','16.500.000'],['BONA BONA','14.100.000']] },
    ]
  },
  '2026': {
    totalCatalog: 142800000,
    countries: [
      { id: 'global', rank: 0, code: 'GL', flag: '🌍', name: 'Global', tag: 'Akumulasi 2026', pct: 100.0, color: '#10B981', desc: 'Akumulasi streaming katalog rilis tahun berjalan 2026 (SHOCK, IF I, ZOOM ZOOM, dst.).', url: 'https://charts.spotify.com/charts/view/regional-global-daily/latest', btn: '🎵 Cek Spotify Charts Global', top: [['SHOCK','48.900.000'],['IF I','39.400.000'],['ZOOM ZOOM','24.600.000'],['NALLY-NA (난리나)','17.200.000']] },
      { id: 'id', rank: 1, code: 'ID', flag: '🇮🇩', name: 'Indonesia', tag: 'Pasar #1', pct: 25.8, color: '#10B981', desc: 'Penyumbang terbesar untuk era 2026 terutama SHOCK dan IF I.', url: 'https://charts.spotify.com/charts/view/regional-id-daily/latest', btn: '🎵 Cek Spotify Charts Indonesia', top: [['SHOCK','12.800.000'],['IF I','10.400.000'],['ZOOM ZOOM','6.100.000'],['NALLY-NA (난리나)','4.200.000']] },
      { id: 'jp', rank: 2, code: 'JP', flag: '🇯🇵', name: 'Jepang', tag: 'Pasar #2', pct: 20.4, color: '#14B8A6', desc: 'Performa solid dari tur 2026 dan promosi media Jepang.', url: 'https://charts.spotify.com/charts/view/regional-jp-daily/latest', btn: '🎵 Cek Spotify Charts Jepang', top: [['SHOCK','9.900.000'],['IF I','8.200.000'],['ZOOM ZOOM','5.100.000'],['DANGER','3.100.000']] },
      { id: 'ph', rank: 3, code: 'PH', flag: '🇵🇭', name: 'Filipina', tag: 'Pasar #3', pct: 14.2, color: '#3B82F6', desc: 'Dorongan kuat dari tren dance challenge TikTok era 2026.', url: 'https://charts.spotify.com/charts/view/regional-ph-daily/latest', btn: '🎵 Cek Spotify Charts Filipina', top: [['SHOCK','6.800.000'],['IF I','5.400.000'],['ZOOM ZOOM','3.400.000'],['NALLY-NA (난리나)','2.400.000']] },
      { id: 'th', rank: 4, code: 'TH', flag: '🇹🇭', name: 'Thailand', tag: 'Pasar #4', pct: 11.1, color: '#8B5CF6', desc: 'Antusiasme tinggi sejak hari pertama perilisan 2026.', url: 'https://charts.spotify.com/charts/view/regional-th-daily/latest', btn: '🎵 Cek Spotify Charts Thailand', top: [['SHOCK','5.400.000'],['IF I','4.100.000'],['ZOOM ZOOM','2.600.000'],['DANGER','1.800.000']] },
      { id: 'us', rank: 5, code: 'US', flag: '🇺🇸', name: 'Amerika Serikat', tag: 'Pasar #5', pct: 9.2, color: '#F59E0B', desc: 'Kenaikan jangkauan playlist editorial Spotify US pada 2026.', url: 'https://charts.spotify.com/charts/view/regional-us-daily/latest', btn: '🎵 Cek Spotify Charts Amerika Serikat', top: [['SHOCK','4.600.000'],['IF I','3.700.000'],['ZOOM ZOOM','2.100.000'],['NALLY-NA (난리나)','1.500.000']] },
      { id: 'kr', rank: 6, code: 'KR', flag: '🇰🇷', name: 'Korea Selatan', tag: 'Domestik', pct: 8.1, color: '#F43F5E', desc: 'Peningkatan pangsa pasar domestik selama masa promosi comeback.', url: 'https://charts.spotify.com/charts/view/regional-kr-daily/latest', btn: '🎵 Cek Spotify Charts Korea Selatan', top: [['SHOCK','4.200.000'],['IF I','3.300.000'],['NALLY-NA (난리나)','1.700.000'],['ZOOM ZOOM','1.500.000']] },
      { id: 'my', rank: 7, code: 'MY', flag: '🇲🇾', name: 'Malaysia', tag: 'Pasar #7', pct: 6.2, color: '#06B6D4', desc: 'Stabilitas streaming harian sepanjang paruh pertama hingga akhir 2026.', url: 'https://charts.spotify.com/charts/view/regional-my-daily/latest', btn: '🎵 Cek Spotify Charts Malaysia', top: [['SHOCK','3.100.000'],['IF I','2.500.000'],['ZOOM ZOOM','1.500.000'],['DANGER','980.000']] },
    ]
  }
};

function fmtJtSp(num) {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2).replace('.', ',')} M`;
  return `${(num / 1e6).toFixed(1).replace('.', ',')} jt`;
}

function renderSpotifyRegionSection(scope = 'all', activeId = 'global') {
  const ds = SPOTIFY_REGIONS_V2[scope] || SPOTIFY_REGIONS_V2.all;
  const active = ds.countries.find(c => c.id === activeId) || ds.countries[0];
  const activeTotal = Math.round(ds.totalCatalog * (active.pct / 100));

  const pillsHtml = ds.countries.map(c => {
    const act = c.id === active.id;
    const label = c.rank === 0 ? `Global (100%)` : `#${c.rank} ${c.code} ${c.name}`;
    return `<button type="button" data-sp-reg-pill="${c.id}" class="px-3 py-1.5 rounded-full text-[11px] font-extrabold transition ${act ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40 border border-transparent'}">${label}</button>`;
  }).join('');

  const leaderboardHtml = ds.countries.slice(1).map(c => {
    const est = Math.round(ds.totalCatalog * (c.pct / 100));
    const act = c.id === active.id;
    return `
      <button type="button" data-sp-reg-pill="${c.id}" class="w-full text-left rounded-xl p-2.5 transition ${act ? 'bg-emerald-500/10 border border-emerald-500/40' : 'hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent'}">
        <div class="flex items-center justify-between text-xs gap-2 mb-1">
          <div class="flex items-center gap-2 min-w-0">
            <span class="font-extrabold text-slate-400 w-5">#${c.rank}</span>
            <span class="font-bold text-slate-900 dark:text-white truncate">${c.flag} ${c.name}</span>
            <span class="hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400">${c.tag}</span>
          </div>
          <span class="font-mono font-bold text-emerald-400 whitespace-nowrap">${c.pct.toFixed(1).replace('.', ',')}% <span class="text-slate-400 font-normal">(${fmtJtSp(est)})</span></span>
        </div>
        <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div class="h-full rounded-full" style="width:${Math.min(100, c.pct * 3.6)}%; background:${c.color}"></div>
        </div>
      </button>`;
  }).join('');

  const topSongsHtml = active.top.map(([title, streams], i) => `
    <div class="flex items-center justify-between py-2 border-b border-slate-200/60 dark:border-slate-800/70 last:border-0 text-xs">
      <div class="flex items-center gap-2">
        <span class="font-extrabold text-emerald-400 w-4">${i + 1}.</span>
        <span class="font-bold text-slate-900 dark:text-white">${title}</span>
      </div>
      <span class="font-mono font-bold text-slate-600 dark:text-slate-300">${streams}</span>
    </div>`).join('');

  return `
    <section id="spotifyRegionSection" data-scope="${scope}" data-active="${active.id}" class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-emerald-500/25 shadow-sm space-y-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="space-y-1">
          <h3 class="text-base sm:text-lg font-extrabold text-emerald-400">🌍 Peringkat &amp; Distribusi Streaming per Negara (Spotify)</h3>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400">• Spotify Catalog - 51 Tracks</span>
        </div>
        <div class="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold">
          <button type="button" data-sp-reg-scope="all" class="px-3 py-1 rounded-lg transition ${scope === 'all' ? 'bg-emerald-500 text-slate-950' : 'text-slate-500 dark:text-slate-400'}">Semua (Sejak Debut 2020)</button>
          <button type="button" data-sp-reg-scope="2026" class="px-3 py-1 rounded-lg transition ${scope === '2026' ? 'bg-emerald-500 text-slate-950' : 'text-slate-500 dark:text-slate-400'}">Tahun Berjalan (2026)</button>
        </div>
      </div>

      <div class="flex flex-wrap gap-1.5">${pillsHtml}</div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div class="lg:col-span-7 rounded-2xl p-4 bg-slate-50 dark:bg-[#0B0E1A] border border-slate-200/70 dark:border-slate-800 space-y-2">
          <h4 class="text-xs font-extrabold uppercase tracking-wide text-slate-400 mb-2">🏆 Leaderboard Penyumbang Streaming (Spotify)</h4>
          ${leaderboardHtml}
        </div>

        <div class="lg:col-span-5 rounded-2xl p-5 bg-slate-50 dark:bg-[#0B0E1A] border border-emerald-500/35 space-y-4">
          <div class="space-y-1">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">${active.rank === 0 ? 'AKUMULASI DUNIA' : `PASAR #${active.rank} · ${active.code}`} · ${active.name} ${active.pct.toFixed(1).replace('.', ',')}%</div>
            <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${active.desc}</p>
          </div>
          <div class="rounded-xl p-3.5 bg-emerald-500/10 border border-emerald-500/30">
            <div class="text-[10px] font-bold text-emerald-300 uppercase">Total Streams Spotify Wilayah</div>
            <div class="text-2xl font-extrabold font-mono text-emerald-400 mt-0.5">${activeTotal.toLocaleString('id-ID')}</div>
          </div>
          <div>
            <div class="text-[11px] font-extrabold text-slate-400 uppercase mb-1.5">4 Lagu Spotify Pendorong Utama</div>
            ${topSongsHtml}
          </div>
          <a href="${active.url}" target="_blank" rel="noopener noreferrer" class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition">${active.btn}</a>
        </div>
      </div>
    </section>`;
}

function renderChartsPlatformView(platform, range = '7H') {
  const ytPanel = document.getElementById('chartsYouTubePanel');
  const dynPanel = document.getElementById('chartsPlatformDynamicPanel');
  const card = document.getElementById('chartsPlatformSwitcherCard');
  const badge = document.getElementById('chartsPlatformScopeBadge');
  const sel = document.getElementById('chartsPlatformSelect');

  const styles = {
    youtube: { card: 'border-rose-500/30', sel: 'border-rose-500/40 focus:ring-rose-500/50', badge: 'bg-rose-500/10 text-rose-400' },
    spotify: { card: 'border-emerald-500/40', sel: 'border-emerald-500/50 focus:ring-emerald-500/50', badge: 'bg-emerald-500/15 text-emerald-400' },
    melon:   { card: 'border-lime-500/40', sel: 'border-lime-500/50 focus:ring-lime-500/50', badge: 'bg-lime-500/15 text-lime-400' },
    tiktok:  { card: 'border-cyan-500/40', sel: 'border-cyan-500/50 focus:ring-cyan-500/50', badge: 'bg-cyan-500/15 text-cyan-300' },
  };
  const st = styles[platform] || styles.youtube;
  if (card) card.className = `rounded-2xl p-3.5 sm:px-5 bg-white dark:bg-[#121526] border ${st.card} shadow-sm flex flex-wrap items-center justify-between gap-3 transition-colors`;
  if (sel) sel.className = `px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-100 dark:bg-slate-900 border ${st.sel} text-slate-900 dark:text-white focus:outline-none focus:ring-2 transition-colors`;
  if (badge) badge.className = `text-[10px] font-semibold px-2 py-0.5 rounded-full ${st.badge}`;

  if (platform === 'youtube' || !CHARTS_PLATFORM_DATA[platform]) {
    if (ytPanel) ytPanel.classList.remove('hidden');
    if (dynPanel) { dynPanel.classList.add('hidden'); dynPanel.innerHTML = ''; }
    return;
  }

  const d = CHARTS_PLATFORM_DATA[platform];
  const activeSeries = d.series[range] || d.series['7H'];
  if (ytPanel) ytPanel.classList.add('hidden');
  if (!dynPanel) return;
  dynPanel.classList.remove('hidden');

  const kpiHtml = d.kpis.map(k => `
    <div class="rounded-2xl p-4 bg-white dark:bg-[#0B0E1A] border ${d.accentBorder} shadow-sm">
      <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400">${k.label}</div>
      <div class="text-xl sm:text-2xl font-extrabold mt-1 ${d.accentText}">${k.value}</div>
      <div class="text-[10px] text-slate-400 mt-1">${k.sub}</div>
    </div>
  `).join('');

  const rangeBtns = ['7H','30H','90H','1T'].map(r => `
    <button type="button" data-cp-range="${r}" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${r === range ? `${d.accentBg} ${d.accentText} border ${d.accentBorder}` : 'bg-slate-100 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 hover:text-white'}">${r}</button>
  `).join('');

  const headHtml = d.headers.map((h, i) => `<th class="py-2.5 px-2.5 whitespace-nowrap ${i >= 3 ? 'text-right' : ''}">${h}</th>`).join('');
  const bodyHtml = d.rows.map(row => `
    <tr class="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
      ${row.map((cell, i) => {
        if (i === 0) return `<td class="py-2.5 px-2.5 font-extrabold text-slate-400">${cell}</td>`;
        if (i === 1) return `<td class="py-2.5 px-2.5 font-sans font-bold text-slate-900 dark:text-white whitespace-nowrap">${cell}</td>`;
        if (i === 3) return `<td class="py-2.5 px-2.5 text-right font-bold ${d.accentText} whitespace-nowrap">${cell}</td>`;
        return `<td class="py-2.5 px-2.5 ${i >= 3 ? 'text-right' : ''} text-slate-600 dark:text-slate-300 whitespace-nowrap">${cell}</td>`;
      }).join('')}
    </tr>
  `).join('');

  const regHtml = d.regions.map(rg => `
    <div class="space-y-1">
      <div class="flex items-center justify-between text-xs font-bold">
        <span class="text-slate-700 dark:text-slate-200">${rg.flag} ${rg.name}</span>
        <span class="${d.accentText}">${rg.pct}%</span>
      </div>
      <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div class="h-full rounded-full" style="width:${Math.min(100, rg.pct)}%; background:${d.stroke}"></div>
      </div>
    </div>
  `).join('');

  dynPanel.innerHTML = `
    <div class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border ${d.accentBorder} shadow-sm space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-xl sm:text-2xl font-extrabold ${d.accentText}">${d.icon} ${d.name} — Ringkasan Katalog TREASURE</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${d.subtitle}</p>
        </div>
        <span class="px-3 py-1 rounded-full ${d.accentBg} ${d.accentText} border ${d.accentBorder} text-[11px] font-extrabold">Sumber Aktif: ${d.name}</span>
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">${kpiHtml}</div>
    </div>

    ${platform === 'spotify' ? `
    <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-emerald-500/30 shadow-sm space-y-4">
      <div class="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div class="space-y-1.5 max-w-3xl">
          <h3 class="text-xl sm:text-2xl font-extrabold text-emerald-400">📈 Grafik Tren Streaming — Spotify</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Kurva agregat estimasi aktivitas streaming harian Spotify seluruh lagu katalog TREASURE, lengkap dengan lonjakan era rilis utama (<em>BOY</em> 2020 hingga <em>SHOCK / IF I</em> 2026).
          </p>
          <div class="pt-0.5 flex flex-wrap items-center gap-2">
            <span id="spotifyTrendPeriodBadge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400">📅 Periode: 7 Agu 2020 – Hari Ini</span>
            <span id="spotifyTrendGranularityBadge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-300">• Detail: Era Rilis Utama (Sejak Debut)</span>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0 self-start">
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-emerald-500/30 text-xs">
            <span class="text-slate-500 dark:text-slate-400">Rentang Waktu</span>
            <select id="spotifyTrendRangeSelect" class="bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold focus:outline-none cursor-pointer">
              <option value="all">Semua</option>
              <option value="year">1 Tahun Kalender</option>
              <option value="1y">1 Tahun Terakhir</option>
              <option value="6m">6 Bulan</option>
              <option value="1m">1 Bulan</option>
              <option value="1w">1 Minggu</option>
              <option value="1d">1 Hari</option>
            </select>
          </div>
          <div id="spotifyTrendYearWrap" class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-emerald-500/30 text-xs transition-opacity opacity-40">
            <span class="text-slate-500 dark:text-slate-400">Tahun</span>
            <select id="spotifyTrendYearSelect" class="bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold focus:outline-none cursor-pointer">
              <option value="2026">2026 (Jan–Des)</option>
              <option value="2025">2025 (Full)</option>
              <option value="2024">2024 (Full)</option>
              <option value="2023">2023 (Full)</option>
              <option value="2022">2022 (Full)</option>
              <option value="2021">2021 (Full)</option>
              <option value="2020">2020 (Debut · Agu–Des)</option>
            </select>
          </div>
        </div>
      </div>
      <div class="rounded-2xl p-3 sm:p-4 bg-[#F5F6FA] dark:bg-[#0B0E1A] border border-emerald-500/20">
        <div class="relative h-64 sm:h-72">
          <canvas id="spotifyTrendCanvas"></canvas>
        </div>
      </div>
    </section>
    ` : `
    <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-base sm:text-lg font-extrabold">${d.chartTitle}</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Satuan: ${d.chartUnit} · Rentang: ${range}</p>
        </div>
        <div class="flex items-center gap-1.5">${rangeBtns}</div>
      </div>
      <div class="rounded-2xl p-3 bg-slate-50 dark:bg-[#0B0E1A] border border-slate-200/60 dark:border-slate-800">
        ${renderChartsPlatformSvg(activeSeries, d.stroke, d.fill, d.chartUnit)}
      </div>
    </section>
    `}

    ${platform === 'spotify' ? renderSpotify8ColTable() : `
    <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
      <h3 class="text-base sm:text-lg font-extrabold">${d.tableTitle}</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="text-[10px] uppercase text-slate-400 border-b border-slate-200 dark:border-slate-800">${headHtml}</tr>
          </thead>
          <tbody class="divide-y divide-slate-200/60 dark:divide-slate-800/70 font-mono">${bodyHtml}</tbody>
        </table>
      </div>
    </section>`}

    ${platform === 'spotify' ? renderSpotifyRegionSection('all', 'global') : `
    <section class="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#121526] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
      <h3 class="text-base sm:text-lg font-extrabold">${d.regionTitle}</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${regHtml}</div>
    </section>`}
    ${platform === 'spotify' ? renderSpotifyYearlySection('2026') : ''}
  `;

  dynPanel.querySelectorAll('[data-cp-range]').forEach(btn => {
    btn.addEventListener('click', () => renderChartsPlatformView(platform, btn.dataset.cpRange));
  });
  if (platform === 'spotify') {
    const rSel = document.getElementById('spotifyTrendRangeSelect');
    const ySel = document.getElementById('spotifyTrendYearSelect');
    const refreshSp = () => mountSpotifyInteractiveChart(rSel ? rSel.value : 'all', ySel ? ySel.value : '2026');
    if (rSel) rSel.addEventListener('change', refreshSp);
    if (ySel) ySel.addEventListener('change', () => { if (rSel) rSel.value = 'year'; refreshSp(); });
    const bindSpYearly = () => {
      const yDrop = document.getElementById('spotifyYearlySelect');
      const sec = document.getElementById('spotifyYearlySection');
      const rerenderYear = (yr) => {
        if (!sec) return;
        const tmp = document.createElement('div');
        tmp.innerHTML = renderSpotifyYearlySection(yr);
        sec.replaceWith(tmp.firstElementChild);
        bindSpYearly();
    const bindSpRegion = () => {
      const sec = document.getElementById('spotifyRegionSection');
      if (!sec) return;
      const curScope = sec.dataset.scope || 'all';
      const curActive = sec.dataset.active || 'global';
      const rerenderReg = (sc, act) => {
        const tmp = document.createElement('div');
        tmp.innerHTML = renderSpotifyRegionSection(sc, act);
        sec.replaceWith(tmp.firstElementChild);
        bindSpRegion();
      };
      sec.querySelectorAll('[data-sp-reg-scope]').forEach(btn => {
        btn.addEventListener('click', () => rerenderReg(btn.dataset.spRegScope, curActive));
      });
      sec.querySelectorAll('[data-sp-reg-pill]').forEach(btn => {
        btn.addEventListener('click', () => rerenderReg(curScope, btn.dataset.spRegPill));
      });
    };
    bindSpRegion();
      };
      if (yDrop) yDrop.addEventListener('change', () => rerenderYear(yDrop.value));
      dynPanel.querySelectorAll('[data-sp-year-card]').forEach(btn => {
        btn.addEventListener('click', () => rerenderYear(btn.dataset.spYearCard));
      });
    };
    bindSpYearly();
    requestAnimationFrame(refreshSp);
  }
}

const _cps = document.getElementById('chartsPlatformSelect');
if (_cps && !_cps._pwBound) {
  _cps._pwBound = true;
  _cps.addEventListener('change', () => renderChartsPlatformView(_cps.value, '7H'));
}


// Events compact sub-tabs (Agenda & Trofi | Stage & Festival | Peta Tur)
document.querySelectorAll('.events-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.evtab;
    document.querySelectorAll('.events-tab-btn').forEach(b => {
      const active = b.dataset.evtab === tab;
      b.classList.toggle('bg-white', active);
      b.classList.toggle('dark:bg-purple-600', active);
      b.classList.toggle('text-slate-900', active);
      b.classList.toggle('dark:text-white', active);
      b.classList.toggle('shadow-sm', active);
      b.classList.toggle('text-slate-500', !active);
    });
    document.querySelectorAll('.events-tab-panel').forEach(p => {
      p.classList.toggle('hidden', p.dataset.evpanel !== tab);
    });
    if (tab === 'tours' && typeof renderTourMap === 'function') {
      renderTourMap();
    }
  });
});


// v2.6.6: Beranda Hero Chart Platform Switcher (YouTube vs Spotify)
(function initHomePlatformSwitcher() {
  const sel = document.getElementById('homePlatformSelect');
  if (!sel || sel._pwHomeBound) return;
  sel._pwHomeBound = true;
  let _origYT = null;
  sel.addEventListener('change', () => {
    const hero = document.getElementById('liveTotalViewsHero');
    const delta = document.getElementById('liveViewsDeltaBadge');
    const sub = document.getElementById('liveRangeSubtitle');
    const vShort = document.getElementById('liveTotalViewsShort');
    const vExact = document.getElementById('liveTotalViewsExact');
    const sShort = document.getElementById('liveSubsShort');
    const sExact = document.getElementById('liveSubsExact');
    const vidCnt = document.getElementById('liveVideoCount');
    if (!_origYT && hero) {
      _origYT = {
        hero: hero.textContent,
        delta: delta ? delta.textContent : '',
        sub: sub ? sub.textContent : '',
        vShort: vShort ? vShort.textContent : '',
        vExact: vExact ? vExact.textContent : '',
        sShort: sShort ? sShort.textContent : '',
        sExact: sExact ? sExact.textContent : '',
        vidCnt: vidCnt ? vidCnt.textContent : '',
      };
    }
    if (sel.value === 'spotify') {
      if (hero) { hero.textContent = '2.480.000.000'; hero.classList.add('text-emerald-400'); }
      if (delta) delta.textContent = '↑ +42,5 jt / bulan';
      if (sub) sub.textContent = 'Total akumulasi streams Spotify TREASURE · 51 lagu katalog (2020–Des 2026)';
      if (vShort) vShort.textContent = '2,48B';
      if (vExact) vExact.textContent = '2.480.000.000 pemutaran';
      if (sShort) sShort.textContent = '4,85 jt';
      if (sExact) sExact.textContent = '4.850.000 pendengar bulanan';
      if (vidCnt) vidCnt.textContent = '4,12 jt';
      if (typeof liveChartInstance !== 'undefined' && liveChartInstance) {
        const ds = liveChartInstance.data.datasets[0];
        if (ds) {
          ds.label = 'Total Streams Spotify (TREASURE)';
          ds.borderColor = '#10B981';
          ds.backgroundColor = 'rgba(16, 185, 129, 0.16)';
          liveChartInstance.update();
        }
      }
    } else if (_origYT) {
      if (hero) { hero.textContent = _origYT.hero; hero.classList.remove('text-emerald-400'); }
      if (delta) delta.textContent = _origYT.delta;
      if (sub) sub.textContent = _origYT.sub;
      if (vShort) vShort.textContent = _origYT.vShort;
      if (vExact) vExact.textContent = _origYT.vExact;
      if (sShort) sShort.textContent = _origYT.sShort;
      if (sExact) sExact.textContent = _origYT.sExact;
      if (vidCnt) vidCnt.textContent = _origYT.vidCnt;
      if (typeof renderLiveChart === 'function') renderLiveChart();
    }
  });
})();

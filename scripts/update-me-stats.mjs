import fs from "node:fs";
import path from "node:path";

const PROXY_URL = process.env.MELON_PROXY_URL || "";
const INDEX_PATH = path.resolve("data/me/index.json");
const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));

async function fetchMelonChart() {
  const target = "https://www.melon.com/chart/day/index.htm";
  const url = PROXY_URL ? `${PROXY_URL}${encodeURIComponent(target)}` : target;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8"
      }
    });
    if (!res.ok) return null;
    const html = await res.text();
    if (!html.includes("lst50") && !html.includes("lst100")) return null;
    return html;
  } catch {
    return null;
  }
}

async function main() {
  const html = await fetchMelonChart();
  if (!html) {
    console.log("Info: MelOn tidak dapat diakses dari IP runner saat ini (butuh MELON_PROXY_URL Korea). Melewati update MelOn.");
    process.exit(0);
  }
  const nowIso = new Date().toISOString();
  const todayStr = nowIso.slice(0, 10);

  // Parse chart rows if accessible
  const rowRegex = /<tr class="lst(?:50|100)"[^>]*data-song-no="(\d+)"[\s\S]*?<div class="ellipsis rank01">[\s\S]*?<a[^>]*>([^<]+)<\/a>[\s\S]*?<div class="ellipsis rank02">[\s\S]*?<a[^>]*>([^<]+)<\/a>/g;
  const chartEntries = [];
  let m, rank = 1;
  while ((m = rowRegex.exec(html)) !== null) {
    chartEntries.push({
      songId: m[1],
      title: m[2].trim(),
      artist: m[3].trim(),
      dailyRank: rank++
    });
  }

  if (!chartEntries.length) {
    console.log("Info: Struktur chart MelOn tidak terbaca. Melewati update MelOn.");
    process.exit(0);
  }

  for (const [name, meta] of Object.entries(indexData.artists || {})) {
    const filePath = path.resolve(meta.file);
    const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const hits = chartEntries.filter((e) => e.artist.toUpperCase().includes(name.toUpperCase()));
    const byId = new Map((doc.releases || []).map((r) => [r.songId, r]));

    for (const h of hits) {
      const prev = byId.get(h.songId);
      const prevRank = Number(prev?.dailyRank || h.dailyRank);
      byId.set(h.songId, {
        songId: h.songId,
        title: h.title,
        dailyRank: h.dailyRank,
        dailyDelta: prevRank - h.dailyRank,
        top100Peak: Math.min(Number(prev?.top100Peak || 100), h.dailyRank),
        streams: Number(prev?.streams || 0),
        likes: Number(prev?.likes || 0)
      });
    }

    doc.releases = Array.from(byId.values());
    doc.updatedAt = nowIso;
    if (!Array.isArray(doc.history)) doc.history = [];
    doc.history.push({ date: todayStr, chartingCount: hits.length });
    if (doc.history.length > 365) doc.history = doc.history.slice(-365);

    fs.writeFileSync(filePath, JSON.stringify(doc, null, 2) + "\n", "utf8");
    meta.trackCount = doc.releases.length;
  }

  indexData.updatedAt = nowIso;
  fs.writeFileSync(INDEX_PATH, JSON.stringify(indexData, null, 2) + "\n", "utf8");
  console.log(`Updated MelOn chart stats (${chartEntries.length} entries) at ${nowIso}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(0);
});

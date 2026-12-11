import fs from "node:fs";
import path from "node:path";

const PROXY_URL = process.env.MELON_PROXY_URL || "";
const INDEX_PATH = path.resolve("data/me/index.json");
const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));

async function fetchMelonPage(target) {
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

function parseMelonRows(html) {
  if (!html) return [];
  const rowRegex = /<tr class="lst(?:50|100)"[^>]*data-song-no="(\d+)"[\s\S]*?<div class="ellipsis rank01">[\s\S]*?<a[^>]*>([^<]+)<\/a>[\s\S]*?<div class="ellipsis rank02">[\s\S]*?<a[^>]*>([^<]+)<\/a>/g;
  const out = [];
  let m, rank = 1;
  while ((m = rowRegex.exec(html)) !== null) {
    out.push({ songId: m[1], title: m[2].trim(), artist: m[3].trim(), rank: rank++ });
  }
  return out;
}

async function main() {
  const [topHtml, hotHtml, dayHtml] = await Promise.all([
    fetchMelonPage("https://www.melon.com/chart/index.htm"),
    fetchMelonPage("https://www.melon.com/chart/hot100/index.htm"),
    fetchMelonPage("https://www.melon.com/chart/day/index.htm")
  ]);

  const topRows = parseMelonRows(topHtml);
  const hotRows = parseMelonRows(hotHtml);
  const dayRows = parseMelonRows(dayHtml);

  if (!topRows.length && !hotRows.length && !dayRows.length) {
    console.log("Info: MelOn tidak dapat diakses dari IP runner saat ini (butuh MELON_PROXY_URL Korea). Melewati update MelOn.");
    process.exit(0);
  }

  const nowIso = new Date().toISOString();
  const todayStr = nowIso.slice(0, 10);

  for (const [name, meta] of Object.entries(indexData.artists || {})) {
    const filePath = path.resolve(meta.file);
    const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const byId = new Map((doc.releases || []).map((r) => [r.songId, r]));
    const upper = name.toUpperCase();

    const mergeList = (rows, field) => {
      for (const h of rows) {
        if (!h.artist.toUpperCase().includes(upper)) continue;
        const prev = byId.get(h.songId) || { songId: h.songId, title: h.title, top100Rank: 0, hot100Rank: 0, dailyRank: 0, dailyDelta: 0, streams: 0, likes: 0 };
        if (field === "dailyRank") {
          prev.dailyDelta = prev.dailyRank > 0 ? (prev.dailyRank - h.rank) : 0;
        }
        prev[field] = h.rank;
        byId.set(h.songId, prev);
      }
    };

    mergeList(topRows, "top100Rank");
    mergeList(hotRows, "hot100Rank");
    mergeList(dayRows, "dailyRank");

    doc.releases = Array.from(byId.values());
    doc.updatedAt = nowIso;
    fs.writeFileSync(filePath, JSON.stringify(doc, null, 2) + "\n", "utf8");
    meta.trackCount = doc.releases.length;
  }

  indexData.updatedAt = nowIso;
  fs.writeFileSync(INDEX_PATH, JSON.stringify(indexData, null, 2) + "\n", "utf8");
  console.log(`Updated MelOn official charts (Top100:${topRows.length}, Hot100:${hotRows.length}, Daily:${dayRows.length}) at ${nowIso}`);
}

main().catch((err) => {
  console.warn("MelOn update warning:", err.message);
  process.exit(0);
});

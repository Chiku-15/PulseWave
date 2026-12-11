import fs from "node:fs";
import path from "node:path";

const API_KEY = process.env.YT_API_KEY;
if (!API_KEY) {
  console.error("Error: YT_API_KEY environment variable is not set.");
  process.exit(1);
}

const INDEX_PATH = path.resolve("data/yt/index.json");
const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`YouTube API ${res.status}: ${body}`);
  }
  return res.json();
}

function classifyVideoTag(title) {
  const t = String(title || "");
  if (/(teaser|making|behind|reaction|shorts|#shorts|relay|interview|vlog|audio|lyric|fancam|focus|solo\s+dance|highlight|concert|tour|live\s+in|live\s*performance|hello\s+monsters|inkigayo|m\s*countdown|music\s*core|music\s*bank|show!\s*음악중심|인기가요|엠카운트다운|\bcam\b|sketch|commentary|challenge|medley|mashup|vertical|preview|spoiler|countdown|jacket|photoshoot)/i.test(t)) {
    return null;
  }
  if (/(\bm\/v\b|\bmv\b|music\s*video|official\s*video)/i.test(t)) return "MV";
  if (/(dance\s*practice|practice\s*video|choreography|rehearsal|moving\s*ver)/i.test(t)) return "DP";
  if (/(performance\s*video|dance\s*performance|special\s*performance|exclusive\s*performance)/i.test(t)) return "PF";
  return null;
}

function parseDurationSec(iso) {
  const m = String(iso || "").match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return 0;
  return (Number(m[1] || 0) * 3600) + (Number(m[2] || 0) * 60) + Number(m[3] || 0);
}

function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${ss < 10 ? "0" : ""}${ss}`;
}

const MIN_SONG_SEC = 95; /* ~2:35 (mencakup lagu 2:45-3:45 tanpa Shorts/teaser) */
const MAX_SONG_SEC = 360; /* ~4:05 (tanpa vlog/konser panjang) */

async function discoverChannelVideos(uploadsPlaylistId, maxPages = 40) {
  const found = [];
  let pageToken = "";
  for (let p = 0; p < maxPages; p++) {
    const tokenParam = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "";
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${uploadsPlaylistId}${tokenParam}&key=${API_KEY}`;
    const json = await fetchJson(url);
    for (const item of json.items || []) {
      const vid = item.contentDetails?.videoId || item.snippet?.resourceId?.videoId;
      const title = item.snippet?.title || "";
      const tag = classifyVideoTag(title);
      if (vid && tag) {
        found.push({
          videoId: vid,
          title,
          tag,
          channel: item.snippet?.channelTitle || "",
          publishedAt: (item.contentDetails?.videoPublishedAt || item.snippet?.publishedAt || "").slice(0, 10)
        });
      }
    }
    pageToken = json.nextPageToken || "";
    if (!pageToken) break;
  }
  return found;
}

async function main() {
  const artistEntries = Object.entries(indexData.artists || {});
  const artistDocs = new Map();
  const channelIds = [];

  for (const [name, meta] of artistEntries) {
    const filePath = path.resolve(meta.file);
    const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
    artistDocs.set(name, { filePath, doc, meta });
    if (doc.channelId) channelIds.push(doc.channelId);
  }

  // 1) Fetch channel statistics + uploads playlist ID
  const chMap = new Map();
  for (const batch of chunk([...new Set(channelIds)], 50)) {
    const url = `https://www.googleapis.com/youtube/v3/channels?part=statistics,contentDetails&id=${batch.join(",")}&key=${API_KEY}`;
    const json = await fetchJson(url);
    for (const item of json.items || []) {
      chMap.set(item.id, {
        subscribers: Number(item.statistics?.subscriberCount || 0),
        uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads || ""
      });
    }
  }

  // 2) Auto-discover all MV / PF / DP videos from each channel's uploads playlist
  const allVideoIds = [];
  for (const [name, { doc }] of artistDocs.entries()) {
    const chInfo = chMap.get(doc.channelId);
    if (doc.autoDiscover !== false && chInfo?.uploadsPlaylistId) {
      try {
        const discovered = await discoverChannelVideos(chInfo.uploadsPlaylistId);
        const existingById = new Map((doc.releases || []).map((r) => [r.videoId, r]));
        for (const d of discovered) {
          if (!existingById.has(d.videoId)) {
            existingById.set(d.videoId, {
              videoId: d.videoId,
              song: null,
              title: d.title,
              tag: d.tag,
              channel: d.channel,
              publishedAt: d.publishedAt,
              views: 0,
              dayDelta: 0,
              likes: 0
            });
          }
        }
        doc.releases = Array.from(existingById.values());
      } catch (err) {
        console.warn(`Warning: auto-discover failed for ${name}: ${err.message}`);
      }
    }
    for (const rel of doc.releases || []) {
      if (rel.videoId) allVideoIds.push(rel.videoId);
    }
  }

  // 3) Fetch fresh statistics & snippet for all video IDs in batches of 50
  const vidMap = new Map();
  for (const batch of chunk([...new Set(allVideoIds)], 50)) {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet,contentDetails&id=${batch.join(",")}&key=${API_KEY}`;
    const json = await fetchJson(url);
    for (const item of json.items || []) {
      const durationSec = parseDurationSec(item.contentDetails?.duration);
      vidMap.set(item.id, {
        views: Number(item.statistics?.viewCount || 0),
        likes: Number(item.statistics?.likeCount || 0),
        title: item.snippet?.title || "",
        channel: item.snippet?.channelTitle || "",
        publishedAt: (item.snippet?.publishedAt || "").slice(0, 10),
        durationSec,
        duration: durationSec > 0 ? formatDuration(durationSec) : ""
      });
    }
  }

  const nowIso = new Date().toISOString();
  const todayStr = nowIso.slice(0, 10);

  // 4) Update each artist's JSON file & index summary
  for (const [name, { filePath, doc, meta }] of artistDocs.entries()) {
    const chInfo = chMap.get(doc.channelId);
    if (chInfo) doc.subscribers = chInfo.subscribers;

    let totalViews = 0;
    let totalLikes = 0;
    let totalDayDelta = 0;
    let totalViews2026 = 0;
    let totalLikes2026 = 0;
    let videoCount2026 = 0;

    const cleanedReleases = [];
    for (const rel of doc.releases || []) {
      if (rel.videoId && vidMap.has(rel.videoId)) {
        const fresh = vidMap.get(rel.videoId);
        const titleToCheck = fresh.title || rel.title || "";
        const validTag = classifyVideoTag(titleToCheck);
        if (!validTag) continue;
        if (fresh.durationSec > 0 && (fresh.durationSec < MIN_SONG_SEC || fresh.durationSec > MAX_SONG_SEC)) continue;
        const prevViews = Number(rel.views || 0);
        rel.dayDelta = prevViews > 0 ? Math.max(0, fresh.views - prevViews) : 0;
        rel.views = fresh.views;
        rel.likes = fresh.likes;
        rel.tag = validTag;
        if (fresh.duration) rel.duration = fresh.duration;
        if (fresh.durationSec) rel.durationSec = fresh.durationSec;
        if (!rel.title && fresh.title) rel.title = fresh.title;
        if (!rel.channel && fresh.channel) rel.channel = fresh.channel;
        if (!rel.publishedAt && fresh.publishedAt) rel.publishedAt = fresh.publishedAt;
      } else if (rel.title && !classifyVideoTag(rel.title)) {
        continue;
      }
      cleanedReleases.push(rel);
      const rv = Number(rel.views || 0);
      const rl = Number(rel.likes || 0);
      totalViews += rv;
      totalLikes += rl;
      totalDayDelta += Number(rel.dayDelta || 0);
      if ((rel.publishedAt || "") >= "2026-01-01") {
        totalViews2026 += rv;
        totalLikes2026 += rl;
        videoCount2026 += 1;
      }
    }

    doc.releases = cleanedReleases;
    doc.totalViews = totalViews;
    doc.totalLikes = totalLikes;
    doc.totalViews2026 = totalViews2026;
    doc.totalLikes2026 = totalLikes2026;
    doc.videoCount2026 = videoCount2026;
    doc.dayDelta = totalDayDelta;
    doc.updatedAt = nowIso;

    if (!Array.isArray(doc.history)) doc.history = [];
    const lastHist = doc.history[doc.history.length - 1];
    const snap = { date: todayStr, views: totalViews, likes: totalLikes, subscribers: doc.subscribers || 0 };
    if (lastHist && lastHist.date === todayStr) {
      doc.history[doc.history.length - 1] = snap;
    } else {
      doc.history.push(snap);
      if (doc.history.length > 365) doc.history = doc.history.slice(-365);
    }

    fs.writeFileSync(filePath, JSON.stringify(doc, null, 2) + "\n", "utf8");

    meta.subscribers = doc.subscribers || 0;
    meta.totalViews = totalViews;
    meta.totalLikes = totalLikes;
    meta.totalViews2026 = totalViews2026;
    meta.totalLikes2026 = totalLikes2026;
    meta.videoCount2026 = videoCount2026;
    meta.dayDelta = totalDayDelta;
    meta.videoCount = (doc.releases || []).length;
  }

  indexData.updatedAt = nowIso;
  fs.writeFileSync(INDEX_PATH, JSON.stringify(indexData, null, 2) + "\n", "utf8");
  console.log(`Updated ${artistDocs.size} artists (${allVideoIds.length} videos) at ${nowIso}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

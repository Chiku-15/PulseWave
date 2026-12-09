import fs from "node:fs";
import path from "node:path";

const API_KEY = process.env.YT_API_KEY;
if (!API_KEY) {
  console.error("Error: YT_API_KEY environment variable is not set.");
  process.exit(1);
}

const DATA_PATH = path.resolve("data-yt-live.json");
const data = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
const artists = data.artists || {};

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

async function main() {
  const channelIds = [];
  const videoIds = [];

  for (const artist of Object.values(artists)) {
    if (artist.channelId) channelIds.push(artist.channelId);
    for (const rel of artist.releases || []) {
      if (rel.videoId) videoIds.push(rel.videoId);
    }
  }

  const chMap = new Map();
  for (const batch of chunk([...new Set(channelIds)], 50)) {
    const url = `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${batch.join(",")}&key=${API_KEY}`;
    const json = await fetchJson(url);
    for (const item of json.items || []) {
      chMap.set(item.id, Number(item.statistics?.subscriberCount || 0));
    }
  }

  const vidMap = new Map();
  for (const batch of chunk([...new Set(videoIds)], 50)) {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${batch.join(",")}&key=${API_KEY}`;
    const json = await fetchJson(url);
    for (const item of json.items || []) {
      vidMap.set(item.id, {
        views: Number(item.statistics?.viewCount || 0),
        likes: Number(item.statistics?.likeCount || 0),
        title: item.snippet?.title || "",
        channel: item.snippet?.channelTitle || "",
        publishedAt: (item.snippet?.publishedAt || "").slice(0, 10)
      });
    }
  }

  for (const artist of Object.values(artists)) {
    if (artist.channelId && chMap.has(artist.channelId)) {
      artist.subscribers = chMap.get(artist.channelId);
    }
    for (const rel of artist.releases || []) {
      if (!rel.videoId || !vidMap.has(rel.videoId)) continue;
      const fresh = vidMap.get(rel.videoId);
      const prevViews = Number(rel.views || 0);
      rel.dayDelta = prevViews > 0 ? Math.max(0, fresh.views - prevViews) : 0;
      rel.views = fresh.views;
      rel.likes = fresh.likes;
      if (!rel.title && fresh.title) rel.title = fresh.title;
      if (!rel.channel && fresh.channel) rel.channel = fresh.channel;
      if (!rel.publishedAt && fresh.publishedAt) rel.publishedAt = fresh.publishedAt;
    }
  }

  data.updatedAt = new Date().toISOString();
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`Updated ${channelIds.length} channels and ${videoIds.length} videos at ${data.updatedAt}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

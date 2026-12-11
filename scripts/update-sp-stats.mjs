import fs from "node:fs";
import path from "node:path";

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || "";
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || "";
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || "";
const RAPIDAPI_HOST = process.env.RAPIDAPI_SPOTIFY_HOST || "spotify-statistics-and-stream-count.p.rapidapi.com";

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.log("Info: SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET belum disetel di GitHub Secrets. Melewati update Spotify.");
  process.exit(0);
}

const INDEX_PATH = path.resolve("data/sp/index.json");
const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));

async function getSpotifyToken() {
  const creds = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${creds}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials"
  });
  if (!res.ok) throw new Error(`Spotify auth failed ${res.status}: ${await res.text()}`);
  const json = await res.json();
  return json.access_token;
}

async function spGet(endpoint, token) {
  const res = await fetch(`https://api.spotify.com/v1/${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Spotify API ${res.status}: ${await res.text()}`);
  return res.json();
}

let workingAlbumPattern = null;
async function rapidGet(url) {
  const res = await fetch(url, {
    headers: {
      "x-rapidapi-key": RAPIDAPI_KEY,
      "x-rapidapi-host": RAPIDAPI_HOST
    }
  });
  if (!res.ok) return null;
  return res.json();
}

function extractTrackStreamMap(data) {
  const map = new Map();
  const items = data?.tracks?.items || data?.tracks || data?.items || data?.data?.albumUnion?.tracks?.items || [];
  if (!Array.isArray(items)) return map;
  for (const it of items) {
    const t = it.track || it;
    const tid = t.id || (t.uri ? t.uri.split(":").pop() : "");
    const pc = Number(t.streamCount || t.playcount || t.streams || 0);
    if (tid && pc > 0) map.set(tid, pc);
  }
  return map;
}

async function fetchAlbumPlaycounts(albumId) {
  if (!RAPIDAPI_KEY || !albumId) return null;
  const patterns = workingAlbumPattern ? [workingAlbumPattern] : [
    (id) => `https://${RAPIDAPI_HOST}/album/${encodeURIComponent(id)}`,
    (id) => `https://${RAPIDAPI_HOST}/albums/${encodeURIComponent(id)}`,
    (id) => `https://${RAPIDAPI_HOST}/album/${encodeURIComponent(id)}/stats`,
    (id) => `https://${RAPIDAPI_HOST}/albums/${encodeURIComponent(id)}/stats`,
    (id) => `https://${RAPIDAPI_HOST}/album/?id=${encodeURIComponent(id)}`
  ];
  for (const makeUrl of patterns) {
    try {
      const data = await rapidGet(makeUrl(albumId));
      if (!data) continue;
      const map = extractTrackStreamMap(data);
      if (map.size > 0) {
        workingAlbumPattern = makeUrl;
        return map;
      }
    } catch {}
  }
  return null;
}

let workingTrackPattern = null;
async function fetchTrackStreamCount(trackId) {
  if (!RAPIDAPI_KEY || !trackId) return 0;
  const patterns = workingTrackPattern ? [workingTrackPattern] : [
    (id) => `https://${RAPIDAPI_HOST}/track/${encodeURIComponent(id)}`,
    (id) => `https://${RAPIDAPI_HOST}/tracks/${encodeURIComponent(id)}`,
    (id) => `https://${RAPIDAPI_HOST}/track/${encodeURIComponent(id)}/stream-count`,
    (id) => `https://${RAPIDAPI_HOST}/tracks/${encodeURIComponent(id)}/streams`
  ];
  for (const makeUrl of patterns) {
    try {
      const data = await rapidGet(makeUrl(trackId));
      if (!data) continue;
      const pc = Number(data?.streamCount || data?.playcount || data?.streams || 0);
      if (pc > 0) {
        workingTrackPattern = makeUrl;
        return pc;
      }
    } catch {}
  }
  return 0;
}

async function main() {
  const token = await getSpotifyToken();
  const nowIso = new Date().toISOString();
  const todayStr = nowIso.slice(0, 10);

  for (const [name, meta] of Object.entries(indexData.artists || {})) {
    const filePath = path.resolve(meta.file);
    const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));

    if (!doc.spotifyId) {
      const search = await spGet(`search?q=${encodeURIComponent(name)}&type=artist&limit=5`, token);
      const match = (search.artists?.items || []).find(
        (a) => a.name.toLowerCase() === name.toLowerCase()
      ) || search.artists?.items?.[0];
      if (match) doc.spotifyId = match.id;
    }
    if (!doc.spotifyId) continue;

    const artist = await spGet(`artists/${doc.spotifyId}`, token);
    doc.followers = Number(artist.followers?.total || 0);
    doc.popularity = Number(artist.popularity || 0);

    const albumsRes = await spGet(`artists/${doc.spotifyId}/albums?include_groups=album,single&market=US&limit=50`, token);
    const seenTrack = new Map((doc.releases || []).map((r) => [r.trackId, r]));
    const seenTitle = new Set();

    for (const alb of albumsRes.items || []) {
      const tracksRes = await spGet(`albums/${alb.id}/tracks?market=US&limit=50`, token);
      const playMap = await fetchAlbumPlaycounts(alb.id);
      for (const tr of tracksRes.items || []) {
        const norm = tr.name.toLowerCase().replace(/[^a-z0-9]/g, "");
        if (seenTitle.has(norm)) continue;
        seenTitle.add(norm);

        const prev = seenTrack.get(tr.id);
        const realStreams = playMap?.get(tr.id) || (playMap ? 0 : await fetchTrackStreamCount(tr.id));
        const prevStreams = Number(prev?.streams || 0);
        const streams = realStreams > 0 ? realStreams : prevStreams;
        const dayDelta = (realStreams > 0 && prevStreams > 0) ? Math.max(0, realStreams - prevStreams) : Number(prev?.dayDelta || 0);

        seenTrack.set(tr.id, {
          trackId: tr.id,
          title: tr.name,
          album: alb.name,
          type: alb.album_type === "album" ? "album" : "single",
          releasedAt: (alb.release_date || "").slice(0, 10),
          streams,
          dayDelta
        });
      }
    }

    doc.releases = Array.from(seenTrack.values());
    doc.totalStreams = doc.releases.reduce((s, r) => s + Number(r.streams || 0), 0);
    doc.dayDelta = doc.releases.reduce((s, r) => s + Number(r.dayDelta || 0), 0);
    doc.updatedAt = nowIso;

    if (!Array.isArray(doc.history)) doc.history = [];
    const snap = { date: todayStr, followers: doc.followers, streams: doc.totalStreams, popularity: doc.popularity };
    const last = doc.history[doc.history.length - 1];
    if (last && last.date === todayStr) doc.history[doc.history.length - 1] = snap;
    else {
      doc.history.push(snap);
      if (doc.history.length > 365) doc.history = doc.history.slice(-365);
    }

    fs.writeFileSync(filePath, JSON.stringify(doc, null, 2) + "\n", "utf8");

    meta.spotifyId = doc.spotifyId;
    meta.followers = doc.followers;
    meta.totalStreams = doc.totalStreams;
    meta.dayDelta = doc.dayDelta;
    meta.trackCount = doc.releases.length;
  }

  indexData.updatedAt = nowIso;
  fs.writeFileSync(INDEX_PATH, JSON.stringify(indexData, null, 2) + "\n", "utf8");
  console.log(`Updated Spotify stats at ${nowIso}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
